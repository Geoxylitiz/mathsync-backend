import mongoose from "mongoose"; 


const additionSchema = new mongoose.Schema({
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

const AdditionGame = mongoose.model("AdditionGame", additionSchema);

export default AdditionGame;