import Rubric from '../models/rubric.model.js';

export const createRubric = async (req, res) => {
    try {
       
        const rubricData = {
            ...req.body,
            teacher: req.user._id
        };
        const rubric = new Rubric(rubricData);
        const savedRubric = await rubric.save();
        res.status(201).json({rubric: savedRubric});
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const getRubric = async (req, res) => {
    try {
        const rubric = await Rubric.findById(req.params.id);
        if (!rubric) {
            return res.status(404).json({ message: 'Rubric not found' });
        }
        res.status(200).json(rubric);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getAllRubrics = async (req, res) => {
    try {
        const rubrics = await Rubric.find({teacher: req.user._id});
        res.status(200).json({rubrics: rubrics});
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateRubric = async (req, res) => {
    try {
        const { id } = req.params;
        const updatedRubric = await Rubric.findByIdAndUpdate(
            id,
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!updatedRubric) {
            return res.status(404).json({ message: 'Rubric not found' });
        }
        res.status(200).json(updatedRubric);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteRubric = async (req, res) => {
    try {
        const deletedRubric = await Rubric.findByIdAndDelete(req.params.id);
        if (!deletedRubric) {
            return res.status(404).json({ message: 'Rubric not found' });
        }
        res.status(200).json({ message: 'Rubric deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}


export default {
    createRubric,
    getRubric,
    getAllRubrics,
    updateRubric,
    deleteRubric
}