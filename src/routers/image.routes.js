import express from 'express';
import { uploadImage, uploadVideo } from '../controllers/image.controller.js';
import upload from '../middlewares/upload.middleware.js';
import { authorizeAdmin } from '../middlewares/auth.middleware.js';

const imageRouter = express.Router();




/**
 * @swagger
 * tags:
 *   name: Media
 *   description: Media upload endpoints (images and videos)
 */

/**
 * @swagger
 * /api/v1/images/upload:
 *   post:
 *     summary: Upload an image (Admin only)
 *     tags: [Media]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Image uploaded successfully
 */
imageRouter.post('/upload', authorizeAdmin, upload.single('image'), uploadImage);

/**
 * @swagger
 * /api/v1/images/upload-video:
 *   post:
 *     summary: Upload a video (Admin only)
 *     tags: [Media]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               video:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Video uploaded successfully
 */
imageRouter.post('/upload-video', authorizeAdmin, upload.single('video'), uploadVideo);

export default imageRouter;