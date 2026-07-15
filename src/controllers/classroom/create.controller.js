import Classroom from '../../models/classroom.model.js';

// function generateRandomString() {
//   const allLetters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
//   let result = '';
//   for (let i = 0; i < 8; i++) {
//     result += allLetters.charAt(Math.floor(Math.random() * allLetters.length));
//   }

//   return result;
// }

const isHexColor = (themecolor) => {
  if (!themecolor) {
    return true;
  }
  const hexPattern = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
  return hexPattern.test(themecolor);
};



export const createClassroom = async (req, res) => {
  try {
    const { name, room, themeColor, teacherId } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'name of the class is required' });
    }

    if (!isHexColor(themeColor)) {
      return res.status(400).json({ success: false, message: "INVALID HEX COLOR" });
    }

    // Admins can create a class for another teacher.
    // If not admin, the teacher is the user creating the class.
    const assignedTeacherId = (teacherId && req.user.role === 'ADMIN') ? teacherId : req.user._id;

    const classroom = await Classroom.create({
      name,
      room,
      themeColor,
      teacherId: assignedTeacherId
    })

    res.status(201).json({ success: true, message: 'Classroom created successfully', data: classroom });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Error creating classroom', error: error.message });
  }
}


export default {
  createClassroom
}