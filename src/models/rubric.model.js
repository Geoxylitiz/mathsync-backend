import mongoose from 'mongoose';


const rubricSchema = new mongoose.Schema({
    criteria:[{
        title: {
            type:String,
            required: true
        },
        description:{
            type: String
        },
        levels: [{
            title:{
                type: String,
            },
            description:{
                type: String
            },
            score:{
                type: Number,
            }
        }]
    }],
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
})


const Rubric = mongoose.model('Rubric', rubricSchema);
export default Rubric;