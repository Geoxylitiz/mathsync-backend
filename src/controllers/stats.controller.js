import Stats from '../models/stats.model.js';
import RecentGame from '../models/recent_game.model.js';
import { get } from 'http';


export const post_stats = async (req, res) => {
    try{

        const {totalScore, accuracy, games_played, day_streak, addition, subtraction, multiplication, division} = req.body;
        const userId = req.user.id;

       const stats = await Stats.create([{
        userId,
        totalScore,
        accuracy,
        games_played,
        day_streak,
        addition,
        subtraction,
        multiplication,
        division
       }])
     

       return res.status(201).json({
        success: true,
        message: stats
       })

    }catch(err){
        return res.status(500).json({
            success: false,
            message: 'Server Error'
        })
    }
}

export const update_stats = async (req, res) => { {
    try{
        const {totalScore, accuracy, games_played, day_streak, addition, subtraction, multiplication, division} = req.body;
        const userId = req.user.id;
         const stats = await Stats.findOneAndUpdate(
            {userId},
            {
                $inc: {totalScore: totalScore},
                accuracy,
                games_played,
                day_streak, 
                addition,
                subtraction,
                multiplication,
                division
            },
            {new: true}
         );
       
            return res.status(200).json({
            success: true,
            message: stats
           })
    }catch(err){
        return res.status(500).json({
            success: false,
            message: 'Server Error'
        })
    }
   
}}

export const get_stats_and_recentGames = async (req, res) => {
    try{
        const userId = req.user.id;
        const stats = await Stats.findOne({userId});
        const recentGames = await RecentGame.find({userId}).sort({createdAt: -1}).limit(10);
        return res.status(200).json({
            success: true,
            recentGames,
            stats
        })
    }catch(err){

        return res.status(500).json({
            success: false,
            message: 'Server Error'
        })
    }
}

export const get_stats_and_recentGames_byId = async (req, res) => {
    try{
        const userId = req.params.userId;
        const stats = await Stats.findOne({userId});
        const recentGames = await RecentGame.find({userId}).sort({createdAt: -1}).limit(10);
        return res.status(200).json({
            success: true,
            recentGames,
            stats
        })
    }catch(err){
        return res.status(500).json({
            success: false,
            message: 'Server Error'
        })
    }
}


export const post_recentGame = async (req, res) => {
    try{
        const {title, points, accuracy, timeStamp} = req.body;
        const userId = req.user.id;
        const recentGame = await RecentGame.create({
            userId,
            title,
            points,
            accuracy,
            timeStamp
        });
        return res.status(201).json({
            success: true,
            message: recentGame
        })
    }catch(err){
        return res.status(500).json({
            success: false,
            message: 'Server Error'
        })
    }
}

export default {
    post_stats, 
    update_stats, 
    get_stats_and_recentGames,
     post_recentGame,
     get_stats_and_recentGames_byId
};