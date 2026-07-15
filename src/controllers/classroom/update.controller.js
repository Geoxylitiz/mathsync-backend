import Classroom from '../../models/classroom.model.js';

const isHexColor = (themecolor) => {
    if (!themecolor) {
        return true;
    }
    const hexPattern = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    return hexPattern.test(themecolor);
};


export const updateClassroom = async (req, res) => {
    try {
        const { classId } = req.params;
        const { name, room, themeColor, teacherId } = req.body;

        if (!classId || !name || !themeColor) {
            return res.status(400).json({ message: "Invalid class ID or missing fields" });
        }

        if (!isHexColor(themeColor)) {
            return res.status(400).json({ success: false, message: "Invalid color format" });
        }

        const classroom = await Classroom.findById(classId);

        if (!classroom) {
            return res.status(404).json({ message: "Classroom not found" });
        }

        classroom.name = name;
        classroom.room = room;
        classroom.themeColor = themeColor;

        // Allow Admin to assign a new teacher
        if (teacherId && req.user.role === 'ADMIN') {
            classroom.teacherId = teacherId;
        }

        await classroom.save();

        res.status(200).json({ success: true, message: "Classroom updated successfully", data: classroom });
    } catch (error) {
        console.error("Error updating classroom:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const deleteClassroom = async (req, res) => {
    try {
        const { classId } = req.params;
        if (!classId) {
            return res.status(404).json({ success: false, message: 'Classroom not found' });
        }
        const classroom = await Classroom.findByIdAndDelete(classId);

        if (!classroom) {
            return res.status(404).json({ success: false, message: 'Classroom not found' });
        }


        return res.status(200).json({ success: true, message: 'Classroom deleted successfully' });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Internal server error', error: err.message });
    }
}

export default {
    updateClassroom,
    deleteClassroom
};