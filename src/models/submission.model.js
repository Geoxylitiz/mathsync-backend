import mongoose from 'mongoose';


const SubmissionSchema = new mongoose.Schema({
    assignmentId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Assignment',
        required: true
    },
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    file: [{
        url: String,
        publicId: String,
    }],
    grade:{
        type: Number,
    },
    feedback: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ['pending', 'graded', 'late'],
        default: 'pending'
    }

}, { timestamps: true });

const Submission = mongoose.model('Submission', SubmissionSchema);

export default Submission;