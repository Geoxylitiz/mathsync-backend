import User from '../models/user.model.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET, JWT_EXPIRATION, REFRESH_TOKEN_EXPIRATION, REFRESH_TOKEN_SECRET } from '../config/env.js';



const generateTokens = (userId) => {
    const accessToken = jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRATION });
    const refreshToken = jwt.sign({ userId }, REFRESH_TOKEN_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRATION });
    return { accessToken, refreshToken };
};


export const signUp = async (req, res, next) => {
    try {
        const { username, email, password, role, gradeLevel } = req.body;
        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return res.status(409).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUsers = await User.create([{
            username,
            email,
            password: hashedPassword,
            role,
            gradeLevel
        }]);
        //const session = await User.startSession(); //removed session

        res.status(201).json({
            success: true,
            message: 'User registered successfully. Please wait for an administrator to approve your account.',
            data: {
                user: newUsers[0]
            }
        })

        //await session.commitTransaction(); //removed
        //session.endSession(); //removed
    } catch (error) {
        //await session.abortTransaction(); //removed
        //session.endSession(); //removed
        next(error);
    }
}




export const signIn = async (req, res, next) => {
    try {

        const { email, password } = req.body;
        const user = await User.findOne({ email });

        const validPassword = user && await bcrypt.compare(password, user.password);
        if (!user || !validPassword) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        if (user.accountStatus !== 'ACCEPTED' && user.role !== 'ADMIN') {
            return res.status(401).json({ message: `Your account is ${user.accountStatus.toLowerCase()}. Please contact an administrator.` });
        }

        const { accessToken, refreshToken } = generateTokens(user._id);
        user.refreshToken = refreshToken;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'User signed in successfully',
            accessToken,
            refreshToken,
            user
        });


    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}



export const changePassword = async (req, res, next) => {
    try {
        const { oldPassword, newPassword } = req.body;


        if (!oldPassword || !newPassword) {
            return res.status(400).json({ success: false, message: 'Old password and new password are required' });
        }

        const user = await User.findById(req.user._id).select('password');

        const isMatch = await bcrypt.compare(oldPassword, user.password);

        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Old password is incorrect' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        res.status(200).json({ success: true, message: 'Password changed successfully', data: user });


    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
}



export const signOut = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        // Find user and remove refresh token
        await User.findOneAndUpdate(
            { refreshToken },
            { refreshToken: null }
        );

        res.status(200).json({ success: true, message: 'User signed out successfully' });
    } catch (error) {
        next(error);
    }
};

export const refreshToken = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(401).json({ message: 'Refresh token is required' });
        }

        // Verify refresh token
        const decoded = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);


        // Find user with matching refresh token
        const user = await User.findOne({
            _id: decoded.userId,
            refreshToken: refreshToken
        });

        if (!user) {
            return res.status(401).json({ message: 'Invalid refresh token' });
        }

        // Generate new tokens
        const { accessToken: newAccessToken, refreshToken: newRefreshToken } = generateTokens(user._id);

        // Update refresh token in database
        user.refreshToken = newRefreshToken;
        await user.save();

        res.status(200).json({
            success: true,
            data: {
                accessToken: newAccessToken,
                refreshToken: newRefreshToken
            }
        });
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return res.status(401).json({ message: 'Refresh token expired' });
        }
        next(error);
    }
};


export default {
    signUp,
    signIn,
    signOut,
    changePassword,
    refreshToken
};