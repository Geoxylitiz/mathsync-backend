import Classroom from '../../models/classroom.model.js';
import Section from '../../models/section.model.js';


export const getLessons = async (req, res) => {
    try {
        const { classId } = req.params;

        if (!classId) {
            return res.status(400).json({ message: "Invalid class ID" });
        }

        const classroom = await Classroom.findById(classId).populate('quarters.lessons', 'title description gradeLevel duration status');

        if (!classroom) {
            return res.status(404).json({ message: "Classroom not found" });
        }

        res.status(200).json({ success: true, quarters: classroom.quarters });
    } catch (error) {
        console.error("Error fetching quarters/lessons:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const getLessonsBySection = async (req, res) => {
    try {
        const { sectionId } = req.params;

        if (!sectionId) {
            return res.status(400).json({ message: "Invalid section ID" });
        }

        const section = await Section.findById(sectionId).populate({
            path: 'classId',
            populate: { path: 'quarters.lessons' }
        });

        if (!section || !section.classId) {
            return res.status(404).json({ message: "Section or classroom not found" });
        }

        res.status(200).json({ success: true, quarters: section.classId.quarters });
    } catch (error) {
        console.error("Error fetching lessons by section:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}


export const addLesson = async (req, res) => {
    try {
        const { classId, quarter } = req.params;
        const { lessons } = req.body;

        if (!classId || !quarter || !lessons) {
            return res.status(400).json({ message: "Invalid class, quarter, or lesson ID" });
        }

        const classroom = await Classroom.findById(classId);

        // if (!classroom || classroom.teacherId.toString() !== req.user._id.toString()) {
        //     return res.status(404).json({ message: "Classroom not found" });
        // }

        const targetQuarter = classroom.quarters.find(q => q.quarter === parseInt(quarter));
        if (!targetQuarter) {
            return res.status(404).json({ message: "Quarter not found" });
        }

        lessons.map(index => targetQuarter.lessons.push(index));
        await classroom.save();

        res.status(200).json({ success: true, message: "Lesson added successfully", quarters: classroom.quarters });
    } catch (error) {
        console.error("Error adding lesson:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const removeLesson = async (req, res) => {
    try {
        const { classId, quarter, lessonId } = req.params;

        if (!classId || !quarter || !lessonId) {
            return res.status(400).json({ message: "Invalid class, quarter, or lesson ID" });
        }

        const classroom = await Classroom.findById(classId);

        if (!classroom) {
            return res.status(404).json({ message: "Classroom not found" });
        }

        const targetQuarter = classroom.quarters.find(q => q.quarter === parseInt(quarter));
        if (!targetQuarter) {
            return res.status(404).json({ message: "Quarter not found" });
        }

        if (!targetQuarter.lessons.includes(lessonId)) {
            return res.status(404).json({ message: "Lesson not found in this quarter" });
        }

        targetQuarter.lessons = targetQuarter.lessons.filter(lesson => lesson.toString() !== lessonId);
        await classroom.save();

        res.status(200).json({ success: true, message: "Lesson removed successfully", quarters: classroom.quarters });
    } catch (error) {
        console.error("Error removing lesson:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const addOutcome = async (req, res) => {
    try {
        const { classId, quarter } = req.params;
        const { outcome } = req.body;

        if (!classId || !quarter || !outcome) {
            return res.status(400).json({ message: "Invalid parameters" });
        }

        const classroom = await Classroom.findById(classId);

        // if (!classroom || classroom.teacherId.toString() !== req.user._id.toString()) {
        //     return res.status(404).json({ message: "Classroom not found" });
        // }

        const targetQuarter = classroom.quarters.find(q => q.quarter === parseInt(quarter));
        if (!targetQuarter) {
            return res.status(404).json({ message: "Quarter not found" });
        }

        targetQuarter.learningOutcomes.push(outcome);
        await classroom.save();

        res.status(200).json({ success: true, message: "Outcome added successfully", quarters: classroom.quarters });
    } catch (error) {
        console.error("Error adding outcome:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const removeOutcome = async (req, res) => {
    try {
        const { classId, quarter, outcomeIndex } = req.params;

        if (!classId || !quarter || outcomeIndex === undefined) {
            return res.status(400).json({ message: "Invalid parameters" });
        }

        const classroom = await Classroom.findById(classId);

        // if (!classroom || classroom.teacherId.toString() !== req.user._id.toString()) {
        //     return res.status(404).json({ message: "Classroom not found" });
        // }

        const targetQuarter = classroom.quarters.find(q => q.quarter === parseInt(quarter));
        if (!targetQuarter) {
            return res.status(404).json({ message: "Quarter not found" });
        }

        targetQuarter.learningOutcomes.splice(parseInt(outcomeIndex), 1);
        await classroom.save();

        res.status(200).json({ success: true, message: "Outcome removed successfully", quarters: classroom.quarters });
    } catch (error) {
        console.error("Error removing outcome:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export default {
    getLessons,
    getLessonsBySection,
    addLesson,
    removeLesson,
    addOutcome,
    removeOutcome
}