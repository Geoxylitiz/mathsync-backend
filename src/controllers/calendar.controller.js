import Classroom from '../models/classroom.model.js';
import Assignment from '../models/assignment.model.js';
import { get } from 'http';

export const getCalendarEvents = async (req, res) => {
    try{
        const userId = req.user.id;
        const classrooms = await Classroom.find({ teacherId: userId}).select('_id');
        const classIds = classrooms.map(c => c._id);
        const assignments = await Assignment.find({ classroom: { $in: classIds } }).select('title dueDate classroom').populate('classroom', 'name');
        res.status(200).json(assignments);

    }catch(err){
        res.status(500).json({ message: 'error fetching calendar'});
    }
}

export const getStudentCalendarEvents = async (req, res) => {
    try{
         const userId = req.user.id;
        const classrooms = await Classroom.find({ students: userId}).select('_id');
        const classIds = classrooms.map(c => c._id);
        const assignments = await Assignment.find({ classroom: { $in: classIds } }).select('title dueDate classroom').populate('classroom', 'name');
        res.status(200).json(assignments);

    }catch(err){
        res.status(500).json({ message: 'error fetching calendar'});
    }
}


export default {
    getCalendarEvents,
    getStudentCalendarEvents
}