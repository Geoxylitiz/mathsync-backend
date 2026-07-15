import MathLessonTemplate from '../../models/lessons/math.template.model.js'
import Classroom from '../../models/classroom.model.js';


export const createLesson = async (req, res) => {
    try {
        const { title, description, gradeLevel, learningObjectives, lessonContent, learningCompetencies, videoUrl, status, gameUrl, duration } = req.body;


        const newLesson = new MathLessonTemplate({
            title,
            description,
            gradeLevel,
            learningObjectives,
            lessonContent,
            learningCompetencies,
            videoUrl,
            duration,
            status,
            gameUrl,
            createdBy: req.user.id
        });

        await newLesson.save();

        res.status(201).json({
            success: true,
            message: 'Lesson template created successfully',
            data: newLesson
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating lesson template',
            error: error.message
        });
    }
}

export const updateLesson = async (req, res) => {
    try {
        const { title, description, gradeLevel, learningObjectives, lessonContent, learningCompetencies, videoUrl, status, gameUrl, duration } = req.body;

        const updatedLesson = await MathLessonTemplate.findByIdAndUpdate(
            req.params.id,
            {
                title,
                description,
                gradeLevel,
                learningObjectives,
                lessonContent,
                learningCompetencies,
                videoUrl,
                status,
                gameUrl,
                duration
            },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Lesson template updated successfully',
            data: updatedLesson
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating lesson template',
            error: error.message
        });
    }
}


export const getAllLessons = async (req, res) => {
    try {
        const { classId, page = 1, limit = 10, search, status, gradeLevel } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        let filter = {}
        if (classId) {
            const classroom = await Classroom.findById(classId).select('quarters');
            if (classroom && classroom.quarters) {
                const lessonIds = classroom.quarters.flatMap(q => q.lessons || []);
                if (lessonIds.length > 0) {
                    filter._id = { $nin: lessonIds };
                }
            }
        }

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        if (status && status !== 'all') {
            filter.status = status;
        }

        if (gradeLevel && gradeLevel !== 'all') {
            filter.gradeLevel = gradeLevel;
        }

        const total = await MathLessonTemplate.countDocuments(filter);
        const lessons = await MathLessonTemplate.find(filter)
            .select('_id title gradeLevel description duration status createdBy updatedAt')
            .populate('createdBy', 'username name')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        res.status(200).json({
            success: true,
            count: lessons.length,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / limit)
            },
            data: lessons
        });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}


export const getLessonById = async (req, res) => {
    try {
        const lesson = await MathLessonTemplate.findById(req.params.id)
            .populate('createdBy', 'name email')


        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: 'Lesson template not found'
            });
        }

        // Find next and previous lessons (based on createdAt)
        // We look for lessons with the same status (usually 'published') or just any lesson
        const prevLesson = await MathLessonTemplate.findOne({
            createdAt: { $lt: lesson.createdAt },
            status: lesson.status
        }).sort({ createdAt: -1 }).select('_id');

        const nextLesson = await MathLessonTemplate.findOne({
            createdAt: { $gt: lesson.createdAt },
            status: lesson.status
        }).sort({ createdAt: 1 }).select('_id');

        res.status(200).json({
            success: true,
            data: {
                ...lesson.toObject(),
                prevLessonId: prevLesson?._id,
                nextLessonId: nextLesson?._id
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
}

export const deleteLesson = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ success: false, message: 'Lesson id is required' });
        }


        const lesson = await MathLessonTemplate.findByIdAndDelete(id);

        res.status(200).json({ success: true });
    }
    catch (err) {
        next(err);
    }
}


export default {
    createLesson,
    getAllLessons,
    getLessonById,
    updateLesson,
    deleteLesson
}