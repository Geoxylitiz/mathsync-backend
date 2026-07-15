import mongoose from 'mongoose';
import { DB_URI } from '../config/env.js';

if(!DB_URI) {
    throw new Error('Database URI is not Defined')
}

const connectToDatabase = async () => {
    try{
        await mongoose.connect(DB_URI);
        console.log('Connected to the database successfully');
    }
    catch(error){
        console.error('Error connecting to the database:', error);
        process.exit(1);
    }
}

export default connectToDatabase