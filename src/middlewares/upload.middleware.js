import multer from 'multer';
import path from 'path';
import fs from 'fs';


import { fileURLToPath } from 'url'; // Import fileURLToPath
import { dirname } from 'path'; // Import dirname

// Get the directory name of the current module (__dirname equivalent)
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Define the directory where files will be stored
const uploadDir = path.join(__dirname, '..', '..', 'uploads', 'announcements');

// Create the upload directory if it doesn't exist
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage - use memory storage to avoid disk I/O
const storage = multer.memoryStorage();

// Create the multer upload instance
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 100 // Limit file size to 10MB (adjust as needed)
    },
    fileFilter: (req, file, cb) => {
        // Allowed file extensions
        const allowedExtensions = /\.(pdf|docx|pptx|png|jpg|jpeg|mp4|webm|mov|avi|mkv)$/i;
        // Allowed MIME types
        const allowedMimeTypes = [
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
            'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
            'image/png',
            'image/jpeg',
            'video/mp4',
            'video/webm',
            'video/quicktime', // .mov
            'video/x-msvideo', // .avi
            'video/x-matroska' // .mkv
        ];

        const extname = allowedExtensions.test(path.extname(file.originalname));
        const mimetype = allowedMimeTypes.includes(file.mimetype);

        if (extname && mimetype) {
            return cb(null, true);
        } else {
            cb(new Error('Error: Images, PDFs, Docs, and PPTs only!'));
        }
    }
});

export default upload;