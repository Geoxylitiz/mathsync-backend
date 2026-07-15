import User from '../models/user.model.js';


export const getUsers = async (req, res, next) => {
    try {
        const { status, role } = req.query;
        const query = {};
        if (status) query.accountStatus = status;
        if (role) query.role = role;
        
        const users = await User.find(query).select('-password').sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        next(error);
    }
}


export const getUserById = async (req, res, next) => {
    try {
        const users = await User.findById(req.params.id).select('-password');

        if (!users) {
            const error = new Error('User not found');
            error.status = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        next(error);
    }

}

export const changeName = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) {
            return res.status(400).json({ success: false, message: 'Name is required' });
        }

        const user = await User.findById(req.user._id).select('username');
        user.username = name;
        await user.save();
        return res.status(200).json({ success: true, message: 'Name changed successfully', data: user });
    }
    catch (err) {
        res.status(400).json({ errr: err.message })
    }
}


export const updateUserStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['ACCEPTED', 'REJECTED'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        user.accountStatus = status;
        await user.save();

        res.status(200).json({
            success: true,
            message: `User status updated to ${status}`,
            data: user
        });
    } catch (error) {
        next(error);
    }
}

export default {
    getUsers,
    getUserById,
    changeName,
    updateUserStatus
};


