import mongoose from 'mongoose';


const recent_game_Schema = mongoose.Schema({
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref:'User'
    },
    title: {
        type: String,
    },
    points: {
        type: Number
    },
    accuracy:{
        type: Number
    },
    timeStamp: {
        type: Date
    }
})

const RecentGame = mongoose.model('Recent_Games', recent_game_Schema);
export default RecentGame;