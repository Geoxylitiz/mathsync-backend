import cloudinary from "../config/cloudinary.js";
import { Readable } from 'stream';

const uploadToCloudinary = async (file) => {
    try {
        let resourceType = "auto"; 

        if (file.mimetype.startsWith('image/')) {
            resourceType = 'image';
        } else if (file.mimetype.startsWith('video/')) {
            resourceType = 'video';
        } else {
            resourceType = 'raw';
        }

        // Extract file extension from original filename
        const fileExtension = file.originalname.split('.').pop();

        // Create a readable stream from the buffer
        const stream = Readable.from(file.buffer);

        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                { 
                    resource_type: resourceType,
                    format: fileExtension,  
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve({
                            url: result.secure_url,
                            publicId: file.originalname,
                        });
                    }
                }
            );

            stream.pipe(uploadStream);
        });
    } catch (error) {
        console.error("Error uploading to Cloudinary:", error);
        throw error;
    }
}

export default uploadToCloudinary;