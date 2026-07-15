import GameSubmission from "../models/game.submission.model.js";
import Classroom from "../models/classroom.model.js";
import Section from "../models/section.model.js";

export const submitGame = async (req, res) => {
    try {
        const { sectionId, classroomId, topic, lessonId, lessonName, totalScore, totalItems, answers } = req.body;
        const studentId = req.user.id;

        const newSubmission = new GameSubmission({
            studentId,
            sectionId,
            classroomId,
            topic,
            lessonId,
            lessonName,
            totalScore,
            totalItems,
            answers
        });

        await newSubmission.save();

        return res.status(201).json({
            success: true,
            message: 'Game submission successful',
            newSubmission
        });
    } catch (err) {
        console.error(err);
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

const PASS_THRESHOLD = 0.75;

const calculateAnalytics = (submissions, learningOutcomesMap = {}) => {
    let totalScore = 0;
    let totalItems = 0;
    let passCount = 0;
    let failCount = 0;
    const passedStudentsObj = {};
    const failedStudentsObj = {};
    const loStats = {};
    const questionStats = {};
    const timelineStats = {};

    submissions.forEach(sub => {
        totalScore += sub.totalScore;
        totalItems += sub.totalItems;

        // Timeline Tracker
        if (sub.createdAt) {
            const dateStr = new Date(sub.createdAt).toISOString().split('T')[0];
            if (!timelineStats[dateStr]) {
                timelineStats[dateStr] = {
                    date: dateStr,
                    totalScore: 0,
                    totalItems: 0,
                    submissions: 0
                };
            }
            timelineStats[dateStr].totalScore += sub.totalScore;
            timelineStats[dateStr].totalItems += sub.totalItems;
            timelineStats[dateStr].submissions++;
        }

        // Info for student tracking
        const studentInfo = typeof sub.studentId === 'object' && sub.studentId !== null
            ? { _id: sub.studentId._id, username: sub.studentId.username, avatar: sub.studentId.avatar }
            : null;
        const sid = studentInfo ? studentInfo._id.toString() : null;

        // Pass/Fail per game play
        const playRate = sub.totalItems > 0 ? sub.totalScore / sub.totalItems : 0;
        if (playRate >= PASS_THRESHOLD) {
            passCount++;
            if (sid) {
                passedStudentsObj[sid] = studentInfo;
                delete failedStudentsObj[sid];
            }
        } else {
            failCount++;
            if (sid && !passedStudentsObj[sid]) {
                failedStudentsObj[sid] = studentInfo;
            }
        }

        sub.answers.forEach(ans => {
            const loInfo = ans.learningOutcomeId ? (learningOutcomesMap[ans.learningOutcomeId] || { text: "Unknown Outcome" }) : { text: "Unknown Outcome" };

            // Learning Outcome Stats
            if (ans.learningOutcomeId) {
                if (!loStats[ans.learningOutcomeId]) {
                    loStats[ans.learningOutcomeId] = {
                        id: ans.learningOutcomeId,
                        text: loInfo.text,
                        quarter: loInfo.quarter,
                        correct: 0,
                        total: 0
                    };
                }
                loStats[ans.learningOutcomeId].total++;
                if (ans.isCorrect) loStats[ans.learningOutcomeId].correct++;
            }

            // Question Stats (Hardest Question)
            if (ans.question) {
                if (!questionStats[ans.question]) {
                    questionStats[ans.question] = {
                        question: ans.question,
                        quarter: loInfo.quarter,
                        correct: 0,
                        total: 0,
                        passedStudents: {},
                        failedStudents: {}
                    };
                }
                questionStats[ans.question].total++;
                if (ans.isCorrect) {
                    questionStats[ans.question].correct++;
                    if (sid) {
                        questionStats[ans.question].passedStudents[sid] = studentInfo;
                        delete questionStats[ans.question].failedStudents[sid];
                    }
                } else {
                    if (sid && !questionStats[ans.question].passedStudents[sid]) {
                        questionStats[ans.question].failedStudents[sid] = studentInfo;
                    }
                }
            }
        });
    });

    const masteryByLO = Object.values(loStats).map(stat => ({
        ...stat,
        masteryPercentage: stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0
    }));

    const questionDifficulty = Object.values(questionStats).map(stat => {
        const qStat = {
            ...stat,
            correctRate: stat.total > 0 ? (stat.correct / stat.total) : 0,
            passedBy: Object.values(stat.passedStudents),
            failedBy: Object.values(stat.failedStudents)
        };
        delete qStat.passedStudents;
        delete qStat.failedStudents;
        return qStat;
    }).sort((a, b) => a.correctRate - b.correctRate); // Ascending: hardest first

    // Easiest question: highest correctRate (descending)
    const easiestQuestion = questionDifficulty.length > 0
        ? questionDifficulty[questionDifficulty.length - 1]
        : null;

    const timeline = Object.values(timelineStats).map(day => ({
        date: day.date,
        averageScore: day.totalItems > 0 ? Math.round((day.totalScore / day.totalItems) * 100) : 0,
        submissions: day.submissions
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    const totalPlays = submissions.length;

    return {
        averageScore: totalItems > 0 ? Math.round((totalScore / totalItems) * 100) : 0,
        totalSubmissions: totalPlays,
        passCount,
        failCount,
        passRate: totalPlays > 0 ? Math.round((passCount / totalPlays) * 100) : 0,
        passedStudents: Object.values(passedStudentsObj),
        failedStudents: Object.values(failedStudentsObj),
        masteryByLO,
        hardestQuestions: questionDifficulty.slice(0, 5), // Top 5 hardest
        easiestQuestion,                                   // Single easiest question
        allQuestions: questionDifficulty,                  // All questions
        timeline
    };
};

export const getSectionGameAnalytics = async (req, res) => {
    try {
        const { sectionId } = req.params;
        const submissions = await GameSubmission.find({ sectionId })
            .populate("studentId", "username email avatar")
            .populate("lessonId", "title");

        if (submissions.length === 0) {
            return res.json({ success: true, data: null });
        }

        const classroomId = submissions[0].classroomId;
        const classroom = await Classroom.findById(classroomId);

        const loMap = {};
        if (classroom) {
            classroom.quarters.forEach(q => {
                q.learningOutcomes.forEach(lo => {
                    loMap[lo._id.toString()] = { text: lo.text, quarter: q.quarter };
                });
            });
        }

        const stats = calculateAnalytics(submissions, loMap);

        const studentStatsMap = {};
        submissions.forEach(sub => {
            const sid = sub.studentId._id.toString();
            if (!studentStatsMap[sid]) {
                studentStatsMap[sid] = {
                    student: sub.studentId,
                    score: 0,
                    items: 0,
                    submissions: 0,
                    passCount: 0,
                    failCount: 0,
                    loCorrect: {},
                    loTotal: {},
                    questionStats: {},
                    quarterlyStats: {},
                    allSubmissions: []
                };
            }
            studentStatsMap[sid].score += sub.totalScore;
            studentStatsMap[sid].items += sub.totalItems;
            studentStatsMap[sid].submissions++;

            // Determine quarter for this submission
            let subQuarter = null;
            sub.answers.forEach(ans => {
                if (ans.learningOutcomeId && loMap[ans.learningOutcomeId]) {
                    subQuarter = loMap[ans.learningOutcomeId].quarter;
                }
            });

            // Track individual submission
            studentStatsMap[sid].allSubmissions.push({
                lessonName: sub.lessonName || sub.lessonId?.title || 'Unknown Lesson',
                totalScore: sub.totalScore,
                totalItems: sub.totalItems,
                percentage: sub.totalItems > 0 ? Math.round((sub.totalScore / sub.totalItems) * 100) : 0,
                submittedAt: sub.createdAt,
                quarter: subQuarter
            });

            // Per-play pass/fail for this student
            const playRate = sub.totalItems > 0 ? sub.totalScore / sub.totalItems : 0;
            const isPass = playRate >= PASS_THRESHOLD;
            if (isPass) studentStatsMap[sid].passCount++;
            else studentStatsMap[sid].failCount++;

            if (subQuarter) {
                if (!studentStatsMap[sid].quarterlyStats[subQuarter]) {
                    studentStatsMap[sid].quarterlyStats[subQuarter] = { passCount: 0, failCount: 0 };
                }
                if (isPass) studentStatsMap[sid].quarterlyStats[subQuarter].passCount++;
                else studentStatsMap[sid].quarterlyStats[subQuarter].failCount++;
            }

            sub.answers.forEach(ans => {
                // Learning Outcome Tracking
                if (ans.learningOutcomeId) {
                    studentStatsMap[sid].loTotal[ans.learningOutcomeId] = (studentStatsMap[sid].loTotal[ans.learningOutcomeId] || 0) + 1;
                    if (ans.isCorrect) {
                        studentStatsMap[sid].loCorrect[ans.learningOutcomeId] = (studentStatsMap[sid].loCorrect[ans.learningOutcomeId] || 0) + 1;
                    }
                }

                // Question Tracking (for Hardest Questions per student)
                if (ans.question) {
                    const loInfo = ans.learningOutcomeId ? (loMap[ans.learningOutcomeId] || { text: "Unknown Outcome" }) : { text: "Unknown Outcome" };
                    if (!studentStatsMap[sid].questionStats[ans.question]) {
                        studentStatsMap[sid].questionStats[ans.question] = {
                            question: ans.question,
                            quarter: loInfo.quarter,
                            correct: 0,
                            total: 0
                        };
                    }
                    studentStatsMap[sid].questionStats[ans.question].total++;
                    if (ans.isCorrect) {
                        studentStatsMap[sid].questionStats[ans.question].correct++;
                    }
                }
            });
        });

        const studentAnalytics = Object.values(studentStatsMap).map(s => {
            // Calculate LO Mastery
            const studentLOs = Object.keys(s.loTotal).map(loId => {
                const loInfo = loMap[loId] || { text: "Unknown Outcome" };
                const correctCount = s.loCorrect[loId] || 0;
                return {
                    id: loId,
                    text: loInfo.text,
                    quarter: loInfo.quarter,
                    masteryPercentage: Math.round((correctCount / s.loTotal[loId]) * 100),
                    total: s.loTotal[loId],
                    correct: correctCount
                };
            });

            // Calculate Hardest & Easiest Questions per student
            const sortedByDifficulty = Object.values(s.questionStats).map(stat => ({
                ...stat,
                correctRate: stat.total > 0 ? (stat.correct / stat.total) : 0
            })).sort((a, b) => a.correctRate - b.correctRate); // Ascending: hardest first

            const hardestQuestions = sortedByDifficulty.slice(0, 5); // top 5 hardest
            const easiestQuestion = sortedByDifficulty.length > 0
                ? sortedByDifficulty[sortedByDifficulty.length - 1]
                : null;

            // Format quarterly pass/fail data
            const quarterlyPassFail = Object.keys(s.quarterlyStats).map(q => ({
                quarter: Number(q),
                passCount: s.quarterlyStats[q].passCount,
                failCount: s.quarterlyStats[q].failCount
            }));

            return {
                student: s.student,
                averageScore: Math.round((s.score / s.items) * 100),
                totalSubmissions: s.submissions,
                passCount: s.passCount,
                failCount: s.failCount,
                passRate: s.submissions > 0 ? Math.round((s.passCount / s.submissions) * 100) : 0,
                learningOutcomes: studentLOs,
                hardestQuestions,
                easiestQuestion,
                quarterlyPassFail,
                submissions: s.allSubmissions
            };
        });

        return res.json({
            success: true,
            data: {
                ...stats,
                studentAnalytics
            }
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ success: false, message: err.message });
    }
};

export const getClassroomGameAnalytics = async (req, res) => {
    try {
        const { classroomId } = req.params;
        const submissions = await GameSubmission.find({ classroomId })
            .populate("studentId", "username email avatar")
            .populate("sectionId", "name")
            .populate("lessonId", "title");

        if (submissions.length === 0) {
            return res.json({ success: true, data: null });
        }

        const classroom = await Classroom.findById(classroomId);
        const loMap = {};
        if (classroom) {
            classroom.quarters.forEach(q => {
                q.learningOutcomes.forEach(lo => {
                    loMap[lo._id.toString()] = { text: lo.text, quarter: q.quarter };
                });
            });
        }

        const stats = calculateAnalytics(submissions, loMap);

        // Build per-student stats classroom-wide, capturing section info
        const studentStatsMap = {};
        submissions.forEach(sub => {
            const sid = sub.studentId._id.toString();
            const sectionName = sub.sectionId?.name || null;
            const sectionId = sub.sectionId?._id?.toString() || null;

            if (!studentStatsMap[sid]) {
                studentStatsMap[sid] = {
                    student: sub.studentId,
                    sectionName,
                    sectionId,
                    score: 0,
                    items: 0,
                    submissions: 0,
                    passCount: 0,
                    failCount: 0,
                    allSubmissions: []
                };
            }
            studentStatsMap[sid].score += sub.totalScore;
            studentStatsMap[sid].items += sub.totalItems;
            studentStatsMap[sid].submissions++;

            // Determine quarter for this submission (classroom context)
            let subQuarter = null;
            sub.answers?.forEach(ans => {
                if (ans.learningOutcomeId && loMap[ans.learningOutcomeId]) {
                    subQuarter = loMap[ans.learningOutcomeId].quarter;
                }
            });

            // Track individual submission
            studentStatsMap[sid].allSubmissions.push({
                lessonName: sub.lessonName || sub.lessonId?.title || 'Unknown Lesson',
                totalScore: sub.totalScore,
                totalItems: sub.totalItems,
                percentage: sub.totalItems > 0 ? Math.round((sub.totalScore / sub.totalItems) * 100) : 0,
                submittedAt: sub.createdAt,
                quarter: subQuarter
            });

            const playRate = sub.totalItems > 0 ? sub.totalScore / sub.totalItems : 0;
            if (playRate >= PASS_THRESHOLD) studentStatsMap[sid].passCount++;
            else studentStatsMap[sid].failCount++;
        });

        const studentAnalytics = Object.values(studentStatsMap).map(s => ({
            student: s.student,
            sectionName: s.sectionName,
            sectionId: s.sectionId,
            averageScore: s.items > 0 ? Math.round((s.score / s.items) * 100) : 0,
            totalSubmissions: s.submissions,
            passCount: s.passCount,
            failCount: s.failCount,
            passRate: s.submissions > 0 ? Math.round((s.passCount / s.submissions) * 100) : 0,
            submissions: s.allSubmissions
        }));

        return res.json({
            success: true,
            data: {
                ...stats,
                studentAnalytics
            }
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: err.message });
    }
};

/**
 * Helper: given an array of raw submissions (with studentId populated),
 * groups them by lessonName and returns each student's BEST score per lesson.
 */
const buildLessonData = (submissions, sectionLookup = {}) => {
    // Group submissions by resolved lesson name.
    // Priority: lessonId.title (populated) > lessonName string > 'Unknown Lesson'
    const lessonMap = {};

    submissions.forEach(sub => {
        let lessonName;
        if (sub.lessonId && typeof sub.lessonId === 'object' && sub.lessonId.title) {
            // lessonId was populated — use its title
            lessonName = sub.lessonId.title;
        } else if (sub.lessonName) {
            // No populated lessonId but a plain lessonName string exists
            lessonName = sub.lessonName;
        } else {
            lessonName = 'Unknown Lesson';
        }

        if (!lessonMap[lessonName]) {
            lessonMap[lessonName] = {}; // keyed by studentId string
        }

        const studentInfo = sub.studentId;
        const sid = studentInfo?._id?.toString();
        if (!sid) return;

        const percentage = sub.totalItems > 0
            ? Math.round((sub.totalScore / sub.totalItems) * 100)
            : 0;

        const sectionId = sub.sectionId?.toString();
        const sectionName = sectionLookup[sectionId] || null;

        const existing = lessonMap[lessonName][sid];
        if (!existing || percentage > existing.percentage) {
            lessonMap[lessonName][sid] = {
                studentId: sid,
                username: studentInfo.username,
                avatar: studentInfo.avatar || null,
                score: sub.totalScore,
                totalItems: sub.totalItems,
                percentage,
                submittedAt: sub.createdAt,
                sectionId,
                sectionName
            };
        }
    });

    // Convert to array form with aggregate stats
    return Object.entries(lessonMap).map(([lessonName, studentsMap]) => {
        const students = Object.values(studentsMap);
        const avgScore = students.length > 0
            ? Math.round(students.reduce((acc, s) => acc + s.percentage, 0) / students.length)
            : 0;
        return {
            lessonName,
            totalStudents: students.length,
            averageScore: avgScore,
            students
        };
    }).sort((a, b) => a.lessonName.localeCompare(b.lessonName));
};

export const getSectionLessonAnalytics = async (req, res) => {
    try {
        const { sectionId } = req.params;
        const submissions = await GameSubmission
            .find({ sectionId })
            .populate('studentId', 'username email avatar')
            .populate('lessonId', 'title'); // populate so buildLessonData can use lessonId.title

        if (submissions.length === 0) {
            return res.json({ success: true, data: [] });
        }

        const lessons = buildLessonData(submissions, {});

        return res.json({ success: true, data: lessons });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: err.message });
    }
};

export const getClassroomLessonAnalytics = async (req, res) => {
    try {
        const { classroomId } = req.params;
        const submissions = await GameSubmission
            .find({ classroomId })
            .populate('studentId', 'username email avatar')
            .populate('sectionId', 'name')
            .populate('lessonId', 'title'); // populate so buildLessonData can use lessonId.title

        if (submissions.length === 0) {
            return res.json({ success: true, data: [], sections: [] });
        }

        // Build a lookup: sectionId -> sectionName
        const sectionLookup = {};
        const sectionsSet = {};
        submissions.forEach(sub => {
            if (sub.sectionId) {
                const sid = sub.sectionId._id?.toString();
                const sName = sub.sectionId.name;
                if (sid && sName) {
                    sectionLookup[sid] = sName;
                    sectionsSet[sid] = sName;
                }
            }
        });

        // Re-map submissions so sectionId is just the string id for the helper
        const mapped = submissions.map(sub => ({
            ...sub.toObject(),
            sectionId: sub.sectionId?._id?.toString(),
        }));

        const lessons = buildLessonData(mapped, sectionLookup);

        const sections = Object.entries(sectionsSet).map(([id, name]) => ({ id, name }));

        return res.json({ success: true, data: lessons, sections });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: err.message });
    }
};

/**
 * Get leaderboard for a section — students ranked by average score
 */
export const getSectionLeaderboard = async (req, res) => {
    try {
        const { sectionId } = req.params;
        const submissions = await GameSubmission
            .find({ sectionId })
            .populate('studentId', 'username email avatar');

        if (submissions.length === 0) {
            return res.json({ success: true, data: [] });
        }

        const studentMap = {};
        submissions.forEach(sub => {
            const sid = sub.studentId?._id?.toString();
            if (!sid) return;
            if (!studentMap[sid]) {
                studentMap[sid] = {
                    student: {
                        _id: sub.studentId._id,
                        username: sub.studentId.username,
                        avatar: sub.studentId.avatar || null
                    },
                    totalScore: 0,
                    totalItems: 0,
                    submissions: 0,
                    passCount: 0
                };
            }
            studentMap[sid].totalScore += sub.totalScore;
            studentMap[sid].totalItems += sub.totalItems;
            studentMap[sid].submissions++;
            const rate = sub.totalItems > 0 ? sub.totalScore / sub.totalItems : 0;
            if (rate >= PASS_THRESHOLD) studentMap[sid].passCount++;
        });

        const leaderboard = Object.values(studentMap)
            .map(s => ({
                student: s.student,
                averageScore: s.totalItems > 0 ? Math.round((s.totalScore / s.totalItems) * 100) : 0,
                totalSubmissions: s.submissions,
                passRate: s.submissions > 0 ? Math.round((s.passCount / s.submissions) * 100) : 0
            }))
            .sort((a, b) => b.averageScore - a.averageScore)
            .map((entry, index) => ({ ...entry, rank: index + 1 }));

        return res.json({ success: true, data: leaderboard });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: err.message });
    }
};

/**
 * Get leaderboard for a classroom — students ranked by average score (classroom-wide)
 */
export const getClassroomLeaderboard = async (req, res) => {
    try {
        const { classroomId } = req.params;
        const submissions = await GameSubmission
            .find({ classroomId })
            .populate('studentId', 'username email avatar')
            .populate('sectionId', 'name');

        if (submissions.length === 0) {
            return res.json({ success: true, data: [] });
        }

        const studentMap = {};
        submissions.forEach(sub => {
            const sid = sub.studentId?._id?.toString();
            if (!sid) return;
            if (!studentMap[sid]) {
                studentMap[sid] = {
                    student: {
                        _id: sub.studentId._id,
                        username: sub.studentId.username,
                        avatar: sub.studentId.avatar || null
                    },
                    sectionName: sub.sectionId?.name || null,
                    sectionId: sub.sectionId?._id?.toString() || null,
                    totalScore: 0,
                    totalItems: 0,
                    submissions: 0,
                    passCount: 0
                };
            }
            studentMap[sid].totalScore += sub.totalScore;
            studentMap[sid].totalItems += sub.totalItems;
            studentMap[sid].submissions++;
            const rate = sub.totalItems > 0 ? sub.totalScore / sub.totalItems : 0;
            if (rate >= PASS_THRESHOLD) studentMap[sid].passCount++;
        });

        const leaderboard = Object.values(studentMap)
            .map(s => ({
                student: s.student,
                sectionName: s.sectionName,
                sectionId: s.sectionId,
                averageScore: s.totalItems > 0 ? Math.round((s.totalScore / s.totalItems) * 100) : 0,
                totalSubmissions: s.submissions,
                passRate: s.submissions > 0 ? Math.round((s.passCount / s.submissions) * 100) : 0
            }))
            .sort((a, b) => b.averageScore - a.averageScore)
            .map((entry, index) => ({ ...entry, rank: index + 1 }));

        return res.json({ success: true, data: leaderboard });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: err.message });
    }
};

export default {
    submitGame,
    getSectionGameAnalytics,
    getClassroomGameAnalytics,
    getSectionLessonAnalytics,
    getClassroomLessonAnalytics,
    getSectionLeaderboard,
    getClassroomLeaderboard
};
