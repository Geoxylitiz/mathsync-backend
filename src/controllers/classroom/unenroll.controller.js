import Section from '../../models/section.model.js';
import Classroom from '../../models/classroom.model.js';


export const unenroll = async (req, res) => {
    try {
        const { sectionId } = req.params;

        if (!sectionId) {
            return res.status(400).json({ message: "Invalid section ID" });
        }

        const section = await Section.findById(sectionId);

        if (!section) {
            return res.status(404).json({ message: "Section not found" });
        }

        // Check if the user is enrolled in the section
        const userIndex = section.students.indexOf(req.user._id);
        if (userIndex === -1) {
            return res.status(400).json({ message: "You are not enrolled in this section" });
        }

        // Remove the user from the section's students
        section.students.splice(userIndex, 1);
        await section.save();

        res.status(200).json({ success: true, message: "Unenrolled from section successfully" });
    } catch (error) {
        console.error("Error unenrolling from section:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}


export const removeStudent = async (req, res) => {
    try {
        const { classId, studentId } = req.params;

        if (!classId || !studentId) {
            return res.status(400).json({ message: "Invalid class or student ID" });
        }

        const classroom = await Classroom.findById(classId);

        if (!classroom || classroom.teacherId.toString() !== req.user._id.toString()) {
            return res.status(404).json({ message: "Classroom not found or unauthorized" });
        }

        // Remove student from all sections in this classroom
        await Section.updateMany(
            { classId, students: studentId },
            { $pull: { students: studentId } }
        );

        res.status(200).json({ success: true, message: "Student removed from all sections in classroom successfully" });
    } catch (error) {
        console.error("Error removing student from classroom:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const removeStudentFromSection = async (req, res) => {
    try {
        const { sectionId, studentId } = req.params;

        if (!sectionId || !studentId) {
            return res.status(400).json({ message: "Invalid section or student ID" });
        }

        const section = await Section.findById(sectionId);

        if (!section) {
            return res.status(404).json({ message: "Section not found" });
        }


        // Remove student from section
        await Section.updateOne(
            { _id: sectionId },
            { $pull: { students: studentId } }
        );

        res.status(200).json({ success: true, message: "Student removed from section successfully" });
    } catch (error) {
        console.error("Error removing student from section:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export default {
    unenroll,
    removeStudent,
    removeStudentFromSection
}