import Submission from '../../models/submission.model.js';
import Assignment from '../../models/assignment.model.js';
import uploadToCloudinary from '../../helper/cloudinaryHelper.js';
//import fs from "fs";

// teacher — returns only ASSIGNED students merged with their submissions
export const getAllSubmissions = async (req, res) => {
    try {
        const { assignmentId } = req.params;

        if (!assignmentId) {
            return res.status(400).json({ message: 'Assignment ID is required' });
        }

        // Fetch the assignment and populate only the assigned students
        const assignment = await Assignment.findById(assignmentId)
            .select('assigned')
            .populate('assigned', 'username');

        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });
        }

        const assignedStudents = assignment.assigned ?? [];

        // Get all existing submissions for this assignment
        const submissions = await Submission.find({ assignmentId })
            .select('studentId file createdAt grade feedback status')
            .populate('studentId', 'username');

        // Build a lookup map: studentId string -> submission
        const submissionMap = {};
        submissions.forEach(sub => {
            submissionMap[sub.studentId._id.toString()] = sub;
        });

        // Merge: every assigned student gets a row
        const mergedRows = assignedStudents.map(student => {
            const sub = submissionMap[student._id.toString()];
            if (sub) {
                return {
                    _id: sub._id,
                    studentId: sub.studentId,
                    file: sub.file,
                    status: sub.status,
                    createdAt: sub.createdAt,
                    grade: sub.grade ?? null,
                    feedback: sub.feedback ?? null,
                };
            }
            // Placeholder for assigned students who have not submitted yet
            return {
                _id: null,
                studentId: { _id: student._id, username: student.username },
                file: [],
                status: 'not_submitted',
                createdAt: null,
                grade: null,
                feedback: null,
            };
        });

        res.status(200).json(mergedRows);
    } catch (err) {
        res.status(500).json({ message: 'Server error', err: err.message });
    }
}

//get submission by student 

export const getSubmissionByStudent = async (req, res) => {
    try {
        const { assignmentId } = req.params;
        const studentId = req.user._id;

        if (!assignmentId) {
            return res.status(400).json({ message: 'Assignment ID are required' });
        }

        const submission = await Submission.findOne({ assignmentId, studentId })
            .select('file grade feedback status createdAt');

        if (!submission) {
            return res.status(404).json({ message: 'Submission not found' });
        }

        res.status(200).json(submission);
    } catch (err) {
        res.status(500).json({ message: 'Server error', err: err.message });
    }
}


export const createSubmission = async (req, res) => {
    try {
        const {  assignmentId } = req.params;
        const studentId = req.user._id;

        if (!assignmentId) {
            return res.status(400).json({ message: 'Assignment ID are required' });
        }

        const files = req.files
        console.log('Files received:', files.map(f => ({
            originalname: f.originalname,
            mimetype: f.mimetype,
            size: f.size
        })));

        if(!files || files.length === 0) {
            return res.status(400).json({ message: 'Files are required' });
        }

        const attachments = [];

        if(files && files.length > 0) {
            const uploadedPromise = files.map(file => uploadToCloudinary(file))
            const uploadedFiles = await Promise.all(uploadedPromise);

            uploadedFiles.forEach(result => {
                attachments.push({
                    url: result.url,
                    publicId: result.publicId
                });
            });

            //  for(const file of files) { fs.unlinkSync(file.path) }
        }


        const submission = new Submission({
            assignmentId :assignmentId,
            studentId: studentId,
            file: attachments,
        });

        await submission.save();

        res.status(201).json(submission);
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Server error', err: err.message });
    }
}

//student
export const updateSubmission = async (req, res) => {
    try {
        const { submissionId } = req.params;
        const { keptAttachments } = req.body;


        if (!submissionId) {
            return res.status(400).json({ message: 'submissionId is required' });
        }
        const submission = await Submission.findById(submissionId);

        const files = req.files

        const AttachmentsToKeep = submission.file.filter(att => keptAttachments && keptAttachments.includes(att._id));

        if(AttachmentsToKeep.length + files.length > 3){
            return res.status(400).json({ message: '3 attachments is max per submission' });
        }

        const attachments = [];

        if(files && files.length > 0) {
            const uploadedPromise = files.map(file => uploadToCloudinary(file))
            const uploadedFiles = await Promise.all(uploadedPromise);

            uploadedFiles.forEach(result => {
                attachments.push({
                    url: result.url,
                    publicId: result.publicId
                });
            });

            //  for(const file of files) { fs.unlinkSync(file.path) }
        }

        submission.file = [...AttachmentsToKeep, ...attachments];
        await submission.save();

        res.status(201).json(submission);
    } catch (err) {
        res.status(500).json({ message: 'Server error', err: err.message });
    }
}


//grade student submission — supports grading students who have not submitted (find-or-create)
export const gradeSubmission = async (req, res) => {
    try {
        const { assignmentId } = req.params;
        const { grade, feedback, submissionId, studentId } = req.body;

        if (!assignmentId) {
            return res.status(400).json({ message: 'Assignment ID is required' });
        }

        let submission;

        if (submissionId) {
            // Standard path: existing submission
            submission = await Submission.findById(submissionId);
            if (!submission) {
                return res.status(404).json({ message: 'Submission not found' });
            }
            if (submission.assignmentId.toString() !== assignmentId) {
                return res.status(400).json({ message: 'Submission does not belong to this assignment' });
            }
        } else if (studentId) {
            // No submission yet — find or create an empty one so the teacher can still grade
            submission = await Submission.findOneAndUpdate(
                { assignmentId, studentId },
                { $setOnInsert: { assignmentId, studentId, file: [], status: 'pending' } },
                { upsert: true, new: true }
            );
        } else {
            return res.status(400).json({ message: 'Either submissionId or studentId is required' });
        }

        submission.grade = grade;
        submission.feedback = feedback;
        submission.status = 'graded';

        await submission.save();

        res.status(200).json(submission);
    } catch (err) {
        res.status(500).json({ message: 'Server error', err: err.message });
    }
}

export default {
    getAllSubmissions,
    getSubmissionByStudent,
    createSubmission,
    updateSubmission,
    gradeSubmission
}