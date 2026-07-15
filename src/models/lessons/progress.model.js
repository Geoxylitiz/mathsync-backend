import mongoose from 'mongoose';


const progressSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    lessonId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MathLessonTemplate'
    },
    clicks:{
        type: Number,
        default: 0
    },
    timeSpent:{
        type: Number,
        default: 0
    },
    scrollDepth: {
        type: Number,
        default: 0
    },
    completed: {
        type: Boolean, 
        default: false
    },
    completedAt:{
        type: Date,
        default: null
    },
    lastAccessed: {
        type: Date,
    }

});

progressSchema.pre('save', function(next) {
  if (this.scrollDepth === 100) {
    this.completed = true;
  }
  next();
});

progressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });
progressSchema.index({ userId: 1, lastAccessed: -1 }); // For recent activity queries
progressSchema.index({ userId: 1, completed: 1 }); // For completed lessons

const Progress = mongoose.model('Progress', progressSchema);
export default Progress;