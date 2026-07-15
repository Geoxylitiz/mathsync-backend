import Classroom from '../../models/classroom.model.js';
import User from '../../models/user.model.js';
import Section from '../../models/section.model.js';



export const getClassrooms = async (req, res) => {
   try {
      const userId = req.user._id;

      const user = await User.findById(userId).select('role');
      let classes;
      if (user.role == 'STUDENT') {
         // Find sections student is in
         const sections = await Section.find({ students: userId }).populate({
            path: 'classId'
         });
         classes = sections.map(section => {
            const cls = section.classId.toObject();
            cls.section = {
               _id: section._id,
               name: section.name,
               classCode: section.classCode
            };
            return cls;
         });
      } else if (user.role == 'TEACHER') {
         classes = await Classroom.find({ teacherId: userId });
      } else {

         classes = await Classroom.find({});
      }

      res.status(200).json({ success: true, message: 'Classrooms retrieved successfully', data: classes });


   }
   catch (error) {
      console.log(error)
      res.status(500).json({ success: false, message: 'Error getting classroom', error: error.message });
   }
}



export const getClassroomById = async (req, res) => {
   try {
      const { id } = req.params;
      const userId = req.user._id;


      const classroom = await Classroom.findById(id)
         .populate('teacherId', 'username')


      if (!classroom) {
         return res.status(404).json({ success: false, message: 'Classroom not found' });
      }

      // Check access via sections if student
      // let hasAccess = classroom.teacherId._id.toString() === userId.toString();

      // if (!hasAccess) {
      //    const studentInSection = await Section.findOne({ classId: id, students: userId });
      //    if (studentInSection) {
      //       hasAccess = true;
      //    }
      // }

      // if (!hasAccess) {
      //    return res.status(403).json({
      //       success: false,
      //       message: 'You do not have access to this class'
      //    });
      // }

      const sections = await Section.find({ classId: id }).populate('students', 'username');

      res.status(200).json({ success: true, message: 'Classroom retrieved successfully', data: { ...classroom.toObject(), sections } });

   }
   catch (error) {
      res.status(500).json({ success: false, message: 'Error getting classroom', error: error.message });
   }
}


export default {
   getClassrooms,
   getClassroomById
}