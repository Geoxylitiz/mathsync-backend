import Section from '../../models/section.model.js';


export const joinClassroom = async (req, res) => {
    try {
        const { classCode } = req.body;

        if (req.user.role !== 'STUDENT') {
            return res.status(403).json({ message: 'Only students can join classrooms' });
        }

        if (!classCode) {
            return res.status(400).json({ message: 'Class code is required' });
        }

        const section = await Section.findOne({ classCode: classCode });

        if (!section) {
            return res.status(404).json({ message: 'invalid class code' });
        }

        if (section.students.includes(req.user._id)) {
            return res.status(400).json({ message: 'You are already a member of this section' });
        }

        section.students.push(req.user._id);
        await section.save();

        await section.populate('teacherId', 'username email');
        await section.populate('classId', 'name');

        res.status(200).json({ success: true, message: 'Joined section successfully', data: section });
    } catch (error) {
        res.status(500).json({ message: 'Error joining classroom', error: error.message });
    }
}


export default {
    joinClassroom
}