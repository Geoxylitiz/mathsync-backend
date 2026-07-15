import mongoose from "mongoose";

const gameSubmissionSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User",
    },
    sectionId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "Section",
    },
    classroomId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "Classroom",
    },
    topic: {
        type: String
    },
    lessonId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "MathLessonTemplate",
    },
    lessonName: {
        type: String,
    },
    totalScore: {
        type: Number,
        required: true,
    },
    totalItems: {
        type: Number,
        required: true,
    },
    answers: [
        {
            question: {
                type: String,
            },
            learningOutcomeId: {
                type: String,
            },
            isCorrect: {
                type: Boolean,
            },
        }
    ],
}, {
    timestamps: true,
});

export default mongoose.model("GameSubmission", gameSubmissionSchema);