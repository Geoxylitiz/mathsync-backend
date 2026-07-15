import mongoose from 'mongoose';


const Role = {
    ADMIN: 'ADMIN',
    TEACHER: 'TEACHER',
    STUDENT: 'STUDENT'
}

const AccountStatus = {
    PENDING: 'PENDING',
    ACCEPTED: 'ACCEPTED',
    REJECTED: 'REJECTED'
}

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true,
        maxLength: 50
    },
    role: {
        type: String,
        enum: Object.values(Role),
        default: Role.STUDENT,
    },
    accountStatus: {
        type: String,
        enum: Object.values(AccountStatus),
        default: AccountStatus.PENDING,
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
    },
    password: {
        type: String,
        required: true,
        trim: true,
        minLength: [6, 'Password must be at least 6 characters long'],
    },
    refreshToken: {
        type: String,
        default: null
    },
    gradeLevel: {
        type: String,
    }
}, { timestamps: true, });

const User = mongoose.model('User', userSchema);

export default User;