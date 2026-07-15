import Quiz from '../models/quiz.model.js';


export const createQuiz = async (req, res) => {
    try{
        const { title, description, classroom_id, question_id, gradeToPass } = req.body;
        const createdBy = req.user._id;

        const newQuiz = new Quiz({
            title,
            description,
            gradeToPass,
            classroomId: classroom_id,
            createdBy: createdBy,
            question_id
        });

        const savedQuiz = await newQuiz.save();

        return res.status(201).json({success: true, message: 'Quiz created successfully', data: savedQuiz});


    }catch(err){
        console.log(err)
        return res.status(400).json({success: false, message: err.message});
    }
}


export const getAllQuizzesPerClassroom = async (req, res) => {
    try{
        const { classroomId } = req.params;
        const quizzes = await Quiz.find({ classroomId }).select('-question_id');

        return res.status(200).json({success: true, quizzes});
    }catch(err){
        return res.status(400).json({success: false, message: err.message});
    }
}

export const getQuizById = async (req, res) => {
    try{
        const quizId = req.params.id;
        const quiz = await Quiz.findById(quizId).populate('question_id');
        return res.status(200).json({success: true, quiz});
    }catch(err){
        return res.status(400).json({success: false, message: err.message});
    }
}


export const updateQuiz = async (req, res) => {
    try{
        const { title, description, classroom_id, question_id, gradeToPass } = req.body;
        const createdBy = req.user._id;
        const quizId = req.params.id;

        const updatedQuizData = await Quiz.findByIdAndUpdate(
            quizId,
         {
            title,
            description,
            gradeToPass,
            classroomId: classroom_id,
            createdBy: createdBy,
            question_id
        });

        return res.status(201).json({success: true, message: 'Quiz updated successfully', data: updatedQuizData});


    }catch(err){
        return res.status(400).json({success: false, message: err.message});
    }
}

export const deleteQuiz = async (req, res) => {
    try{
        const quizId = req.params.id;
        await Quiz.findByIdAndDelete(quizId);

        return res.status(200).json({success: true, message: 'Quiz deleted successfully'});
    }catch(err){
        return res.status(400).json({success: false, message: err.message});
    }
}

export default {
    createQuiz,
    getAllQuizzesPerClassroom,
    getQuizById,
    updateQuiz,
    deleteQuiz
}