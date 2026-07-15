import {config} from 'dotenv';


config({path:`.env.${process.env.NODE_ENV || 'development'}.local`});

export const { PORT, 
    NODE_ENV, 
    DB_URI,
    JWT_SECRET,
    JWT_EXPIRATION,
    REFRESH_TOKEN_SECRET,
    REFRESH_TOKEN_EXPIRATION,
    ARCJET_KEY,
    ARCJET_ENV,
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
    FRONTEND_URL,
 } = process.env;