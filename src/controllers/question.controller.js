import Question from '../models/questions.model.js';


export const getAllQuestions = async (req, res) => {
    try{
        const page = parseInt(req.query.page) || 1;
        const category = req.query.category;
        const limit = 10;
        const skip = (page - 1) * limit;

        const filter = category ? { category} :  {};

        const questions = await Question.find(filter)
            .skip(skip)
            .limit(limit);

        const total = await Question.countDocuments(filter);

        return res.status(200).json({
            success: true, 
            questions,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalQuestions: total
            }
        });
    }catch(err){
        return res.status(400).json({success: false, message: err.message});
    }
}

export const getRandomQuestions = async ( req, res) => {
    try{

        const questions = await Question.aggregate([
            {$match: {videoURL: {$ne: null}}},
            {$sample: { size: 10}}]);

        return res.status(200).json({success: true, questions});

    }catch(err){
        return res.status(400).json({success: false, message: err.message});
    }
}

export const getQuestionById = async (req, res) => {
    try{
        if(!req.params.id){
            return res.status(400).json({success: false, message: 'Question ID is required'});
        }
        const question = await Question.findById(req.params.id);

        return res.status(200).json({success: true, question});
    }catch(err){
        return res.status(400).json({success: false, message: err.message})
    }
}

// export const findByCategory = async (req, res) => {
//     try{
//         const {category} = req.params
//         const questions = await Question.find({category: category});

//         return res.status(200).json({success: true, questions});
//     }catch(err) {
//         return res.status(400).json({success: false, message: err.message});
//     }
// }

export const createQuestion = async(req, res) => {
    try{
        const {questionText, options, category, correctIndex, videoURL, explanation} = req.body;

        if(!questionText || !options || !category || correctIndex === null || correctIndex === undefined){
            return res.status(400).json({success: false, message: 'all fields are required'});
        }
        const newQuestion = new Question({
            questionText,
            options,
            category,
            correctIndex,
            videoURL,
            explanation
        })
        await newQuestion.save();

        res.status(201).json({
            success: true,
            message: 'Question added!',
            data: newQuestion
        });

    }catch(err){
        return res.status(400).json({success: false, message: err.message});
    }
}

export const updateQuestion = async(req, res) => {
    try{
        const {id} = req.params;
        if(!id) {
            return res.status(400).json({success: false, message: 'Question ID is required' });
        }

        const {questionText, options, category, correctIndex, videoURL, explanation} = req.body;

        const updatedQuestion = await Question.findByIdAndUpdate(
            id, 
            {
                questionText,
                options,
                category,
                correctIndex,
                videoURL,
                explanation
            },
            {new: true, runValidators: true}
        );
            
            res.status(200).json({
                success: true,
                message: 'Question updated!',
                data: updatedQuestion
            });


    }catch(err){
        return res.status(400).json({success: false, message: err.message});
    }
}


export const deleteQuestion = async(req, res) => {
    try{
        const {id} = req.params;
        if(!id) {
            return res.status(400).json({success: false, message: 'Question ID is required' });
        }
        await Question.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            message: 'Question deleted!'
        });
    }catch(err){
        return res.status(400).json({success: false, message: err.message});
    }
}

export default {
    getAllQuestions,
    getRandomQuestions,
    getQuestionById,
   // findByCategory,
    createQuestion,
    updateQuestion,
    deleteQuestion
}