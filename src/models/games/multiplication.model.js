import mongoose from "mongoose"; 


const multiplicationSchema = new mongoose.Schema({
    score:{
        type: Number,
        required: true,
        default: 0,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {timestamps: true});

const MultiplicationGame = mongoose.model("multiplicationGame", multiplicationSchema);

export default MultiplicationGame;