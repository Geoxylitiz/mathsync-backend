import mongoose from 'mongoose';


const questionSchema = new mongoose.Schema({
    questionText: {
        type: String,
        required: true
    },
    category:{
        type: String,
        required: true
    },
    options: [{
        type: String,
        required: true
    }],
    correctIndex:{
        type: Number,
        required: true
    },
    videoURL: {
        type: String,
    },
    explanation: {
        type: String,
    }
}, {timestamps: true});

const Question = mongoose.model('Question', questionSchema);

export default Question;