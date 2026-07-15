import Assignment from '../../models/assignment.model.js';
import uploadToCloudinary from "../../helper/cloudinaryHelper.js";
//import fs from "fs";

export const getAllAssignments = async (req, res) => {
    try {
        const sectionId = req.params.sectionId;
        if (!sectionId) {
            return res.status(400).json({ message: 'Section ID is required' });
        }

        const assignments = await Assignment.find({ section: sectionId })
            .select('title points createdAt dueDate section')
            .populate('section', 'name')
            .sort({ createdAt: -1 });
        res.status(200).json(assignments);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
}

export const getAssignmentsByStudent = async (req, res) => {
    try {
        const { sectionId } = req.params;
        const userId = req.user.id;

        if (!sectionId) {
            return res.status(400).json({ message: 'Section ID is required' });
        }

        // Find assignments in the section where the student is in the 'assigned' array
        const assignments = await Assignment.find({ 
            section: sectionId,
            assigned: userId 
        })
        .select('title points createdAt dueDate section')
        .populate('section', 'name')
        .sort({ createdAt: -1 });

        res.status(200).json(assignments);
    } catch (err) {
        console.error('Error in getAssignmentsByStudent:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
}



export const getAssignmentById = async (req, res) => {
    try {
        const { sectionId, assignmentId } = req.params;
        if (!sectionId || !assignmentId) {
            return res.status(400).json({ message: 'Section ID and Assignment ID are required' });
        }

        const assignment = await Assignment.findOne({ _id: assignmentId, section: sectionId })
            .select('-isPublic  -__v')
            .populate('teacher', 'username')
            .populate('rubric', 'criteria')
            .populate('section', 'name');

        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });
        }

        res.status(200).json(assignment);
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Server error' });
    }
}


export const createAssignment = async (req, res) => {
    try {
        const { sectionId } = req.params;
        if (!sectionId) {
            return res.status(400).json({ message: 'Section ID is required' });
        }

        const { title, instructions, points, dueDate, rubric, assigned } = req.body;
        const files = req.files;

        const allAttachments = [];

        if (files && files.length > 0) {
            // Upload each file to Cloudinary in parallel
            const uploadPromises = files.map(file => uploadToCloudinary(file));
            const uploadedFiles = await Promise.all(uploadPromises);

            // Collect the results
            uploadedFiles.forEach(result => {
                if (result && result.url && result.publicId) {
                    allAttachments.push({
                        url: result.url,
                        publicId: result.publicId
                    });
                }
            });

            // for(const file of files) { fs.unlinkSync(file.path) }

        }

        const newAssignment = new Assignment({
            title,
            instructions,
            attachments: allAttachments,
            points,
            rubric,
            dueDate,
            assigned: assigned,
            section: sectionId,
            teacher: req.user.id
        });

        await newAssignment.save();
        res.status(201).json(newAssignment);
    } catch (err) {
        console.log(err.message)
        res.status(500).json({ message: 'Server error', err: err.message });
    }
}


export const updateAssignment = async (req, res) => {
    try {
        const { assignmentId } = req.params;
        if (!assignmentId) {
            return res.status(400).json({ message: 'Assignment ID is required' });
        }

        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });

        }


        const { title, instructions, points, dueDate, rubric, keptAttachments, assigned } = req.body;
        const files = req.files;

        const attachmentsToKeep = assignment.attachments.filter(att =>
            keptAttachments && keptAttachments.includes(att._id)

        )
        if (attachmentsToKeep.length + files.length > 3) {
            return res.status(400).json({ message: 'You can only upload up to 3 attachments' });
        }

        const allAttachments = [];

        if (files && files.length > 0) {
            const updatePromise = files.map(file => uploadToCloudinary(file));
            const uploadedFiles = await Promise.all(updatePromise)

            uploadedFiles.forEach(result => {
                if (result && result.url && result.publicId) {
                    allAttachments.push({
                        url: result.url,
                        publicId: result.publicId
                    });
                }
            });
            //   for(const file of files) { fs.unlinkSync(file.path) }

        }

        assignment.attachments = [...attachmentsToKeep, ...allAttachments];
        assignment.title = title;
        assignment.instructions = instructions;
        assignment.points = points;
        assignment.dueDate = dueDate;
        assignment.rubric = rubric;
        // Update assigned students if provided
        if (assigned !== undefined) {
            assignment.assigned = Array.isArray(assigned) ? assigned : [assigned];
        }

        await assignment.save();

        res.status(200).json({ success: true, assignment });

    } catch (err) {
        res.status(500).json({ message: 'Server error', err: err.message });
    }
}


export const deleteAssignment = async (req, res) => {
    try {
        const { assignmentId } = req.params;
        if (!assignmentId) {
            return res.status(400).json({ message: 'Assignment ID is required' });
        }
        const assignment = await Assignment.findByIdAndDelete(assignmentId);
        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });
        }
        return res.status(200).json({ message: 'Assignment deleted successfully' });

    } catch (err) {
        next(err);
    }
}





//get duedates only for calendar
export const getDueDates = async (req, res) => {
    try {
        const sectionId = req.params.sectionId;
        if (!sectionId) {
            return res.status(400).json({ message: 'Section ID is required' });
        }

        const assignments = await Assignment.find({ section: sectionId }).select('dueDate title');

        if (!assignments || assignments.length === 0) {
            return res.status(404).json({ message: 'No assignments found for this section' });
        }

        const dueDates = assignments.map(assignment => ({
            title: assignment.title,
            dueDate: assignment.dueDate
        }));

        res.status(200).json(dueDates);
    } catch (err) {
        res.status(500).json({ message: 'Server error', err: err.message });
    }
}



export default {
    getAllAssignments,
    getAssignmentById,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    getDueDates,
    getAssignmentsByStudent
}