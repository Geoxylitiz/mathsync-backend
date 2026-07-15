import AdditionGame from '../../models/games/addition.model.js';
import Classroom from '../../models/classroom.model.js';

export const getAllScores = async (req, res) => {
    try {
        const scores = await AdditionGame.find().populate('user', 'username');
        if (!scores || scores.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No scores found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Scores fetched successfully',
            data: scores
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: 'Error fetching scores',
            error: error.message
        });
    }
}

export const addScore = async (req, res) => {
    try {
        const { score } = req.body;

        if(!score) {
            return res.status(400).json({
                message: 'Student ID and score are required'
            });
        }
        const newScore = await AdditionGame.create({
            user: req.user._id,
            score: score
        })
        
        res.status(201).json({
            message: 'Score added successfully',
            data: newScore
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error adding score',
            error: error.message
        });
    }
}

export const getScoreById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({
                message: 'Score ID is required'
            });
        }
        const score = await AdditionGame.find({ user: id }).populate('user', 'username');
        if (!score || score.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Score not found'
            });
        }
        res.status(200).json({
            message: 'Score fetched successfully',
            data: score
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching score',
            error: error.message
        });
    }
}
// lahat ng studyante at scores nila sa classroom
export const getScoresByClassroom = async (req, res) => {
    try {
        const { classroomId } = req.params;
        if (!classroomId) {
            return res.status(400).json({
                message: 'Classroom ID is required'
            });
        }

        const classroom = await Classroom.findById(classroomId).populate('students');
        if (!classroom) {
            return res.status(404).json({
                success: false,
                message: 'Classroom not found'
            });
        }

        const scores = await AdditionGame.find({ user: { $in: classroom.students } }).populate('user', 'username');
        
        res.status(200).json({
            success: true,
            message: 'Scores fetched successfully',
            data: scores
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching scores',
            error: error.message
        });
    }
}

export default {
    getAllScores,
    addScore,
    getScoreById,
    getScoresByClassroom
};