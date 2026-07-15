import ImageModel from '../models/image.model.js';
import uploadToCloudinary from '../helper/cloudinaryHelper.js';

export const uploadImage = async (req, res, next) => {
    try {
        const file = req.file; 
        if (!file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        const result = await uploadToCloudinary(file);
        if (!result || !result.url || !result.publicId) {
            return res.status(500).json({ success: false, message: 'Failed to upload image' });
        }

        const image = await ImageModel.create({
            url: result.url,
            publicId: result.publicId,
            uploadedBy: req.user._id
        });

        res.status(201).json({ success: true, image });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
}

export const uploadVideo = async (req, res, next) => {
    try {
        const file = req.file; 
        if (!file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        const result = await uploadToCloudinary(file);
        if (!result || !result.url || !result.publicId) {
            return res.status(500).json({ success: false, message: 'Failed to upload video' });
        }

        const video = await ImageModel.create({
            url: result.url,
            publicId: result.publicId,
            uploadedBy: req.user._id
        });

        res.status(201).json({ success: true, video });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
}

export default {
    uploadImage,
    uploadVideo
}