import mongoose from 'mongoose';


const announcementSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true
  },
  attachments: [{
    url: String,
    publicId: String,
  }],
  classroom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Classroom',
    required: true
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
}, {
  timestamps: true
});

const Announcement = mongoose.model('Announcement', announcementSchema);
export default Announcement