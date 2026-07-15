import QuizSubmission from "../models/quiz.submission.model.js";


export const submitQuiz = async (req, res) => {
    try{
        const { score} = req.body;
        const userId = req.user.id;
        const quizId = req.params.quizId;

        const newSubmission = new QuizSubmission({
            quizId,
            userId,
            score
        })

        await newSubmission.save();

        return res.status(201).json({success: true, message: 'Quiz submitted successfully', newSubmission});
    }catch(err){
        console.log(err);
        return res.status(400).json({success: false, message: err.message});
    }
}

// for teacher get all submission for a specific quiz
export const getAllSubmissionsByQuiz = async (req, res) => {
    try{
        const { quizId } = req.params;
        const submissions = await QuizSubmission.find({ quizId }).populate('userId', 'username');
        return res.status(200).json({success: true, submissions});
    }catch(err){
        return res.status(400).json({success: false, message: err.message});
    }
}

//for students get his/her submission for a specific quiz
export const getSubmissionByQuizForStudent = async (req, res) => {
    try{
        const { quizId } = req.params;
        const userId = req.user.id;

        const submission = await QuizSubmission.findOne({ quizId, userId });

        return res.status(200).json({success: true, submission});
    }catch(err){
        return res.status(400).json({success: false, message: err.message});
    }
}

export default {
    submitQuiz,
    getAllSubmissionsByQuiz,
    getSubmissionByQuizForStudent
}