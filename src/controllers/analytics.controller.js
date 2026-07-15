import Progress from '../models/lessons/progress.model.js';
import Classroom from '../models/classroom.model.js';
import Submission from'../models/submission.model.js';
import Assignment from '../models/assignment.model.js';
import Quiz from '../models/quiz.model.js';
import QuizSubmission from '../models/quiz.submission.model.js';


export const getClassroomAnalytics = async (req, res) => {
    try {
        const { classroomId } = req.params;

        // Get classroom with populated data
        const classroom = await Classroom.findById(classroomId)
            .populate('lessons', 'title')
            .populate('students', 'username');

        if (!classroom) {
            return res.status(404).json({ message: 'Classroom not found' });
        }

        const totalStudents = classroom.students.length;
        const lessonIds = classroom.lessons.map(l => l._id);
        const studentIds = classroom.students.map(s => s._id);

        // Get all assignments for this classroom
        const assignments = await Assignment.find({ classroom: classroomId })
            .select('title points');

        const assignmentIds = assignments.map(a => a._id);

        // Get all quizzes for this classroom
        const quizzes = await Quiz.find({ classroomId })
            .select('title gradeToPass');

        const quizIds = quizzes.map(q => q._id);

        // Lesson completion rates
        const lessonCompletionRates = await Promise.all(
            classroom.lessons.map(async (lesson) => {
                const progressRecords = await Progress.find({
                    lessonId: lesson._id,
                    userId: { $in: studentIds }
                });

                const completedCount = progressRecords.filter(p => p.completed).length;
                const completionRate = totalStudents > 0 ? (completedCount / totalStudents) * 100 : 0;

                // Calculate average completion time
                const completedRecords = progressRecords.filter(p => p.completed);
                const avgCompletionTime = completedRecords.length > 0
                    ? completedRecords.reduce((sum, p) => sum + p.timeSpent, 0) / completedRecords.length
                    : 0;

                return {
                    lessonId: lesson._id,
                    lessonTitle: lesson.title,
                    completedCount,
                    completionRate: parseFloat(completionRate.toFixed(2)),
                    avgCompletionTime: Math.round(avgCompletionTime)
                };
            })
        );

        // Assignment averages
        const assignmentAverages = await Promise.all(
            assignments.map(async (assignment) => {
                const submissions = await Submission.find({
                    assignmentId: assignment._id,
                    studentId: { $in: studentIds }
                });

                const gradedSubmissions = submissions.filter(s => s.grade !== null && s.grade !== undefined);
                const averageGrade = gradedSubmissions.length > 0
                    ? gradedSubmissions.reduce((sum, s) => sum + s.grade, 0) / gradedSubmissions.length
                    : 0;

                const submissionCount = submissions.length;
                const submissionRate = totalStudents > 0 ? (submissionCount / totalStudents) * 100 : 0;

                return {
                    assignmentId: assignment._id,
                    assignmentTitle: assignment.title,
                    averageGrade: parseFloat(averageGrade.toFixed(2)),
                    submissionCount,
                    submissionRate: parseFloat(submissionRate.toFixed(2))
                };
            })
        );

        // Quiz performance analytics
        const quizPerformance = await Promise.all(
            quizzes.map(async (quiz) => {
                const submissions = await QuizSubmission.find({
                    quizId: quiz._id,
                    userId: { $in: studentIds }
                });

                const submissionCount = submissions.length;
                const submissionRate = totalStudents > 0 ? (submissionCount / totalStudents) * 100 : 0;

                const averageScore = submissionCount > 0
                    ? submissions.reduce((sum, s) => sum + s.score, 0) / submissionCount
                    : 0;

                // Count passed (score >= gradeToPass)
                const passThreshold = quiz.gradeToPass || 70;
                const passedCount = submissions.filter(s => s.score >= passThreshold).length;
                const passRate = submissionCount > 0 ? (passedCount / submissionCount) * 100 : 0;

                return {
                    quizId: quiz._id,
                    quizTitle: quiz.title,
                    submissionCount,
                    submissionRate: parseFloat(submissionRate.toFixed(2)),
                    averageScore: parseFloat(averageScore.toFixed(2)),
                    passThreshold,
                    passedCount,
                    passRate: parseFloat(passRate.toFixed(2))
                };
            })
        );

        // Students at risk (updated to include quiz performance)
        const studentsAtRisk = await Promise.all(
            classroom.students.map(async (student) => {
                const studentProgress = await Progress.find({
                    userId: student._id,
                    lessonId: { $in: lessonIds }
                });

                const incompleteLessons = lessonIds.length - studentProgress.filter(p => p.completed).length;

                const studentSubmissions = await Submission.find({
                    studentId: student._id,
                    assignmentId: { $in: assignmentIds }
                });

                const gradedSubmissions = studentSubmissions.filter(s => s.grade !== null && s.grade !== undefined);
                const averageGrade = gradedSubmissions.length > 0
                    ? gradedSubmissions.reduce((sum, s) => sum + s.grade, 0) / gradedSubmissions.length
                    : 0;

                // Get quiz performance
                const studentQuizSubmissions = await QuizSubmission.find({
                    userId: student._id,
                    quizId: { $in: quizIds }
                });

                const failedQuizzes = studentQuizSubmissions.filter(qs => {
                    const quiz = quizzes.find(q => q._id.toString() === qs.quizId.toString());
                    const passThreshold = quiz?.gradeToPass || 70;
                    return qs.score < passThreshold;
                }).length;

                const lastActivity = studentProgress.length > 0
                    ? studentProgress.reduce((latest, p) =>
                        p.lastAccessed > latest ? p.lastAccessed : latest,
                        studentProgress[0].lastAccessed)
                    : null;

                // Consider at risk if: incomplete lessons > 2 OR average grade < 70 OR failed quizzes > 1
                if (incompleteLessons > 2 || (averageGrade > 0 && averageGrade < 70) || failedQuizzes > 1) {
                    return {
                        studentId: student._id,
                        studentName: student.username,
                        incompleteLessons,
                        averageGrade: parseFloat(averageGrade.toFixed(2)),
                        failedQuizzes,
                        lastActivity
                    };
                }
                return null;
            })
        );

        const filteredStudentsAtRisk = studentsAtRisk.filter(s => s !== null);

        // Completion vs Performance correlation
        const completionVsPerformance = await Promise.all(
            classroom.lessons.map(async (lesson) => {
                const progressRecords = await Progress.find({
                    lessonId: lesson._id,
                    userId: { $in: studentIds },
                    completed: true
                });

                const avgCompletionTime = progressRecords.length > 0
                    ? progressRecords.reduce((sum, p) => sum + p.timeSpent, 0) / progressRecords.length
                    : 0;

                // Find assignments that might correspond to this lesson
                const correspondingAssignments = await Submission.find({
                    assignmentId: { $in: assignmentIds },
                    studentId: { $in: studentIds }
                }).populate('assignmentId');

                const gradedSubmissions = correspondingAssignments.filter(s => s.grade !== null);
                const correspondingAssignmentAvg = gradedSubmissions.length > 0
                    ? gradedSubmissions.reduce((sum, s) => sum + s.grade, 0) / gradedSubmissions.length
                    : 0;

                return {
                    lessonId: lesson._id,
                    lessonTitle: lesson.title,
                    avgCompletionTime: Math.round(avgCompletionTime),
                    correspondingAssignmentAvg: parseFloat(correspondingAssignmentAvg.toFixed(2))
                };
            })
        );

        return res.status(200).json({
            classroomId: classroom._id,
            classroomName: classroom.name,
            totalStudents,
            lessonCompletionRates,
            assignmentAverages,
            quizPerformance,
            studentsAtRisk: filteredStudentsAtRisk,
            completionVsPerformance
        });

    } catch (error) {
        console.error('Error getting classroom analytics:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
}

export const getDetailedStudentProgress = async (req, res) => {
    try {
        const { classroomId, studentId } = req.params;

        // Get classroom with populated lessons
        const classroom = await Classroom.findById(classroomId)
            .populate('lessons', 'title')
            .populate('students', 'username');

        if (!classroom) {
            return res.status(404).json({ message: 'Classroom not found' });
        }

        // Verify student is in classroom
        const student = classroom.students.find(s => s._id.toString() === studentId);
        if (!student) {
            return res.status(404).json({ message: 'Student not found in this classroom' });
        }

        const lessonIds = classroom.lessons.map(l => l._id);
        //const studentIds = classroom.students.map(s => s._id);

        // Get all assignments for this classroom
        const assignments = await Assignment.find({ classroom: classroomId });
        const assignmentIds = assignments.map(a => a._id);

        // Get all quizzes for this classroom
        const quizzes = await Quiz.find({ classroomId });
        const quizIds = quizzes.map(q => q._id);

        // Progress Timeline - Using actual timeSpent and completedAt
        const progressTimeline = await Promise.all(
            classroom.lessons.map(async (lesson) => {
                const progress = await Progress.findOne({
                    userId: studentId,
                    lessonId: lesson._id
                });

                let status = 'not_started';
                let completedAt = null;
                let completionTime = 0;

                if (progress) {
                    if (progress.completed) {
                        status = 'completed';
                        completedAt = progress.completedAt;
                        completionTime = progress.timeSpent;
                    } else if (progress.scrollDepth > 0 || progress.clicks > 0) {
                        status = 'in_progress';
                        completionTime = progress.timeSpent;
                    }
                }

                return {
                    lessonId: lesson._id,
                    lessonTitle: lesson.title,
                    scrollDepth: progress ? progress.scrollDepth : 0,
                    completedAt,
                    completionTime,
                    status
                };
            })
        );

        // Grades Trend (Assignments)
        const studentSubmissions = await Submission.find({
            studentId,
            assignmentId: { $in: assignmentIds }
        })
            .populate('assignmentId', 'title')
            .sort({ createdAt: 1 });

        const gradesTrend = studentSubmissions.map(submission => ({
            assignmentId: submission.assignmentId._id,
            assignmentTitle: submission.assignmentId.title,
            grade: submission.grade || null,
            submittedAt: submission.createdAt,
        }));

        // Quiz Scores Timeline
        const studentQuizSubmissions = await QuizSubmission.find({
            userId: studentId,
            quizId: { $in: quizIds }
        })
            .populate('quizId', 'title gradeToPass')
            .sort({ createdAt: 1 });

        const quizScoresTrend = studentQuizSubmissions.map(submission => {
            const quiz = quizzes.find(q => q._id.toString() === submission.quizId._id.toString());
            const passThreshold = quiz?.gradeToPass || 70;
            const passed = submission.score >= passThreshold;

            return {
                quizId: submission.quizId._id,
                quizTitle: submission.quizId.title,
                score: submission.score,
                passThreshold,
                passed,
                submittedAt: submission.createdAt
            };
        });

        // Performance Stats
        const completedLessons = progressTimeline.filter(p => p.status === 'completed').length;
        const totalLessons = classroom.lessons.length;
        const completionRate = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

        const gradedSubmissions = studentSubmissions.filter(s => s.grade !== null && s.grade !== undefined);
        const averageGrade = gradedSubmissions.length > 0
            ? gradedSubmissions.reduce((sum, s) => sum + s.grade, 0) / gradedSubmissions.length
            : 0;

        // Calculate class averages for comparison
        const allStudentIds = classroom.students.map(s => s._id);

        const allSubmissions = await Submission.find({
            assignmentId: { $in: assignmentIds },
            studentId: { $in: allStudentIds }
        });

        const allGradedSubmissions = allSubmissions.filter(s => s.grade !== null && s.grade !== undefined);
        const classAverageGrade = allGradedSubmissions.length > 0
            ? allGradedSubmissions.reduce((sum, s) => sum + s.grade, 0) / allGradedSubmissions.length
            : 0;

        // Quiz averages
        const studentQuizAverage = studentQuizSubmissions.length > 0
            ? studentQuizSubmissions.reduce((sum, s) => sum + s.score, 0) / studentQuizSubmissions.length
            : 0;

        const allQuizSubmissions = await QuizSubmission.find({
            quizId: { $in: quizIds },
            userId: { $in: allStudentIds }
        });

        const classAverageQuizScore = allQuizSubmissions.length > 0
            ? allQuizSubmissions.reduce((sum, s) => sum + s.score, 0) / allQuizSubmissions.length
            : 0;

        // Get all completed progress for class average
        const allProgress = await Progress.find({
            lessonId: { $in: lessonIds },
            userId: { $in: allStudentIds },
            completed: true
        });

        const classAvgCompletionTime = allProgress.length > 0
            ? allProgress.reduce((sum, p) => sum + p.timeSpent, 0) / allProgress.length
            : 0;

        // Calculate student's average completion time
        const studentCompletedProgress = progressTimeline.filter(p => p.status === 'completed');
        const avgLessonCompletionTime = studentCompletedProgress.length > 0
            ? studentCompletedProgress.reduce((sum, p) => sum + p.completionTime, 0) / studentCompletedProgress.length
            : 0;

        const performanceStats = {
            // Assignment stats
            averageAssignmentGrade: parseFloat(averageGrade.toFixed(2)),
           // classAverageAssignmentGrade: parseFloat(classAverageGrade.toFixed(2)),
            // Quiz stats
            averageQuizScore: parseFloat(studentQuizAverage.toFixed(2)),
           // classAverageQuizScore: parseFloat(classAverageQuizScore.toFixed(2)),
            passedQuizzes: studentQuizSubmissions.filter(s => {
                const quiz = quizzes.find(q => q._id.toString() === s.quizId.toString());
                return s.score >= (quiz?.gradeToPass || 70);
            }).length,
            totalQuizzesTaken: studentQuizSubmissions.length,
            // Lesson stats
            avgLessonCompletionTime: Math.round(avgLessonCompletionTime),
            classAvgCompletionTime: Math.round(classAvgCompletionTime),
            completedLessons,
            totalLessons,
            completionRate: parseFloat(completionRate.toFixed(2))
        };

        // Struggling Areas (Assignments)
        const strugglingAreas = [];
        for (const submission of gradedSubmissions) {
            if (submission.grade !== null) {
                const assignmentSubmissions = allSubmissions.filter(
                    s => s.assignmentId.toString() === submission.assignmentId._id.toString() && s.grade !== null
                );
                const assignmentClassAvg = assignmentSubmissions.length > 0
                    ? assignmentSubmissions.reduce((sum, s) => sum + s.grade, 0) / assignmentSubmissions.length
                    : 0;

                const belowAverageBy = assignmentClassAvg - submission.grade;

                if (belowAverageBy > 10) {
                    strugglingAreas.push({
                        type: 'assignment',
                        assignmentId: submission.assignmentId._id,
                        assignmentTitle: submission.assignmentId.title,
                        grade: submission.grade,
                        classAverage: parseFloat(assignmentClassAvg.toFixed(2)),
                        belowAverageBy: parseFloat(belowAverageBy.toFixed(2))
                    });
                }
            }
        }

        // Struggling Areas (Quizzes)
        for (const submission of studentQuizSubmissions) {
            const quizSubmissions = allQuizSubmissions.filter(
                s => s.quizId.toString() === submission.quizId._id.toString()
            );
            const quizClassAvg = quizSubmissions.length > 0
                ? quizSubmissions.reduce((sum, s) => sum + s.score, 0) / quizSubmissions.length
                : 0;

            const belowAverageBy = quizClassAvg - submission.score;

            if (belowAverageBy > 10) {
                strugglingAreas.push({
                    type: 'quiz',
                    quizId: submission.quizId._id,
                    quizTitle: submission.quizId.title,
                    score: submission.score,
                    classAverage: parseFloat(quizClassAvg.toFixed(2)),
                    belowAverageBy: parseFloat(belowAverageBy.toFixed(2))
                });
            }
        }

        return res.status(200).json({
            studentId: student._id,
            studentName: student.username,
            classroomId: classroom._id,
            progressTimeline,
            gradesTrend,
            quizScoresTrend,
            performanceStats,
            //strugglingAreas
        });

    } catch (error) {
        console.error('Error getting detailed student progress:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
}

export default {
    getClassroomAnalytics,
    getDetailedStudentProgress
}