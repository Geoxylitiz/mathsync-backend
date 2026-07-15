import mongoose from 'mongoose';


const statSchema = mongoose.Schema({
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref:'User'
    },
    totalScore:{
        type: Number,
    },
    accuracy:{
        type: Number
    },
    games_played:{
        type: Number
    },
    day_streak:{
        type: Number
    },
    addition:{
        type: Number
    },
    subtraction:{
        type: Number
    },
    multiplication:{
        type: Number
    },
    division:{
        type: Number
    }


})

const Stats = mongoose.model('Stats', statSchema);
export default Stats