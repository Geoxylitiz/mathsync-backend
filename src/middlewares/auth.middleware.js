import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/env.js';
import User from '../models/user.model.js';



export const authorize = async (req, res, next) => {
    try {
        let token;


        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) { return res.status(401).json({ message: 'Unauthorized access' }); }

        const decoded = jwt.verify(token, JWT_SECRET);

        const user = await User.findById(decoded.userId)

        if (!user) { return res.status(401).json({ message: 'Unauthorized access' }); }

        if (user.accountStatus !== 'ACCEPTED' && user.role !== 'ADMIN') {
            return res.status(401).json({ message: `Your account is ${user.accountStatus.toLowerCase()}` });
        }

        req.user = user; // Attach user to request object
        next();

    }
    catch (error) {
        res.status(401).json({ message: 'Unauthorized access', error: error.message });
    }
}

export const authorizeSuperAdmin = async (req, res, next) => {
    try {
        let token;


        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) { return res.status(401).json({ message: 'Unauthorized access' }); }

        const decoded = jwt.verify(token, JWT_SECRET);

        const user = await User.findById(decoded.userId)

        if (!user || user.role !== 'ADMIN') { return res.status(401).json({ message: 'Unauthorized access' }); }

        if (user.accountStatus !== 'ACCEPTED' && user.role !== 'ADMIN') {
            return res.status(401).json({ message: `Your account is ${user.accountStatus.toLowerCase()}` });
        }

        req.user = user; // Attach user to request object
        next();

    }
    catch (error) {
        res.status(401).json({ message: 'Unauthorized access', error: error.message });
    }
}

export const authorizeAdmin = async (req, res, next) => {
    try {
        let token;


        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if (!token) { return res.status(401).json({ message: 'Unauthorized access' }); }


        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user || (user.role !== 'ADMIN' && user.role !== 'TEACHER')) { return res.status(401).json({ message: 'Unauthorized Access' }); }

        if (user.accountStatus !== 'ACCEPTED' && user.role !== 'ADMIN') {
            return res.status(401).json({ message: `Your account is ${user.accountStatus.toLowerCase()}` });
        }

        req.user = user; // Attach user to request object
        next();
    }
    catch (error) {
        res.status(401).json({ message: 'Unauthorized access', error: error.message });
    }
}


export default {
    authorize,
    authorizeAdmin,
    authorizeSuperAdmin
};