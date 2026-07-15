import Section from '../../models/section.model.js';
import Classroom from '../../models/classroom.model.js';
// import Assignment from '../../models/assignment.model.js';
// import GameSubmission from '../../models/game.submission.model.js';

function generateRandomString() {
    const allLetters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let result = '';
    for (let i = 0; i < 8; i++) {
        result += allLetters.charAt(Math.floor(Math.random() * allLetters.length));
    }
    return result;
}

export const createSection = async (req, res) => {
    try {
        const { classId } = req.params;
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Section name is required' });
        }

        const classroom = await Classroom.findById(classId);
        if (!classroom) {
            return res.status(404).json({ message: 'Classroom not found' });
        }

        // if (classroom.teacherId.toString() !== req.user._id.toString()) {
        //     return res.status(403).json({ message: 'Unauthorized to add sections to this classroom' });
        // }

        let classCode = generateRandomString();
        let existingSection = await Section.findOne({ classCode });
        while (existingSection) {
            classCode = generateRandomString();
            existingSection = await Section.findOne({ classCode });
        }

        const section = await Section.create({
            name,
            classCode,
            classId,
            teacherId: req.user._id
        });

        res.status(201).json({ success: true, message: 'Section created successfully', data: section });
    } catch (error) {
        res.status(500).json({ message: 'Error creating section', error: error.message });
    }
};

export const getSections = async (req, res) => {
    try {
        const { classId } = req.params;

        const sections = await Section.find({ classId })
            .populate('teacherId', 'username email')
            .populate('students', 'username email');

        res.status(200).json({ success: true, data: sections });
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving sections', error: error.message });
    }
};

export const deleteSection = async (req, res) => {
    try {
        const { sectionId } = req.params;

        const section = await Section.findById(sectionId);
        if (!section) {
            return res.status(404).json({ message: 'Section not found' });
        }

        // if (section.teacherId.toString() !== req.user._id.toString()) {
        //     return res.status(403).json({ message: 'Unauthorized' });
        // }

        // Delete associated assignments
        // await Assignment.deleteMany({ section: sectionId });

        // // Delete associated game submissions
        // await GameSubmission.deleteMany({ sectionId: sectionId });

        await Section.findByIdAndDelete(sectionId);

        res.status(200).json({ success: true, message: 'Section and associated data deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting section', error: error.message });
    }
};

export const getSectionStudents = async (req, res) => {
    try {
        const { sectionId } = req.params;

        const section = await Section.findById(sectionId)
            .populate('students', 'username email');

        if (!section) {
            return res.status(404).json({ message: 'Section not found' });
        }

        res.status(200).json({ success: true, students: section.students });
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving section students', error: error.message });
    }
};

export const getSectionById = async (req, res) => {
    try {
        const { sectionId } = req.params;
        const section = await Section.findById(sectionId);
        if (!section) {
            return res.status(404).json({ message: 'Section not found' });
        }
        res.status(200).json({ success: true, section });
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving section', error: error.message });
    }
};

export default {
    createSection,
    getSections,
    deleteSection,
    getSectionStudents,
    getSectionById
};
