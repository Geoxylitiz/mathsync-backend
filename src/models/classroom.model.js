import mongoose from 'mongoose';


const learningOutcomeSchema = new mongoose.Schema({
    text: { type: String, trim: true },
}, { _id: true }); // _id: true is default, just being explicit


const quarterSchema = new mongoose.Schema({
    quarter: {
        type: Number,
        required: true,
        enum: [1, 2, 3, 4]
    },

    learningOutcomes: [learningOutcomeSchema],

    lessons: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MathLessonTemplate'
    }]
}, { _id: true });


const classroomSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Classroom name is required'],
        trim: true,
        maxLength: 100
    },
    room: {
        type: String,
        trim: true,
        maxLength: 50,
    },
    themeColor: {
        type: String,
        default: '#FFFFFF'
    },
    quarters: {
        type: [quarterSchema],
        default: () => [
            { quarter: 1, learningOutcomes: [], lessons: [] },
            { quarter: 2, learningOutcomes: [], lessons: [] },
            { quarter: 3, learningOutcomes: [], lessons: [] },
            { quarter: 4, learningOutcomes: [], lessons: [] }
        ]
    },
    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
}, { timestamps: true });

// classroomSchema.index({ classCode: 1 });
// classroomSchema.index({ teacherId: 1 });

const Classroom = mongoose.model('Classroom', classroomSchema);

export default Classroom;