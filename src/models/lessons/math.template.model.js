import mongoose from 'mongoose';


const mathLessonTemplateSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Lesson title is required'],
        trim: true,
        maxLength: 200
    },
    description: {
        type: String,
        trim: true,
        maxLength: 1000
    },
    gradeLevel: {
        type: Number,
        required: true,
        min: 1,
        max: 6
    },
    learningObjectives: [{
        type: String,
        trim: true,
    }],
    lessonContent: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    learningCompetencies: [{
        type: String,
        trim: true
    }],
    videoUrl: {
        type: String,
        trim: true
    },
    duration: {
        type: Number,
        min: 1,
        default: 30
    },
    status: {
        type: String,
        validate: {
            validator: function (value) {
                return ['draft', 'published', 'archived'].includes(value);
            },
            message: props => `${props.value} is not a valid status!`
        },
        default: 'draft'
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isPublic: {
        type: Boolean,
        default: false
    },
    gameUrl: {
        type: String
    }
}, { timestamps: true });


const MathLessonTemplate = mongoose.model('MathLessonTemplate', mathLessonTemplateSchema);
export default MathLessonTemplate;