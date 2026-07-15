import mongoose from 'mongoose';


const AssignmentSchema = new mongoose.Schema({
    title:{
        type: String,
        required: true,
        trim:true
    },
    instructions:{
        type: String,
        trim: true
    },
    attachments: [{
        url: String,
        publicId: String,
    }],
    points:{
        type: Number,
        default: 0
    },
    rubric:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Rubric'
    },
    dueDate: {
        type: Date,
    },
    assigned: [{
       type: mongoose.Schema.Types.ObjectId,
       ref: 'User'
    }],
    section: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Section',
        required: true
    },
    isPublic: {
        type: Boolean,
        default: true
    },
    teacher:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    }
}, { timestamps: true} );

const Assignment = mongoose.model('Assignment', AssignmentSchema);

export default Assignment;
