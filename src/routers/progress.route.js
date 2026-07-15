import express from 'express';
import { authorize, authorizeAdmin } from '../middlewares/auth.middleware.js';
import { createOrUpdateProgress, getProgress, getAllStudentProgress, batchUpdateProgress } from '../controllers/lessons/progress.controller.js';
//import arcjetMiddleware from '../middlewares/arcjet.middleware.js';
const progressRouter = express.Router();


//in progress
//progressRouter.get('/', );

//student in progress
//progressRouter.post('/', );

//teacher and students specific
/**
 * @swagger
 * tags:
 *   name: Progress
 *   description: Lesson progress tracking
 */

/**
 * @swagger
 * /api/v1/progress/{userId}/{lessonId}:
 *   get:
 *     summary: Get progress for a specific user and lesson
 *     tags: [Progress]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Progress data
 */
progressRouter.get('/:userId/:lessonId', authorize, getProgress);

//teacher student all progress per classroom
/**
 * @swagger
 * /api/v1/progress/classroom/{classId}/{userId}:
 *   get:
 *     summary: Get all progress for a student in a classroom (Admin only)
 *     tags: [Progress]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of progress data
 */
progressRouter.get('/classroom/:classId/:userId', authorizeAdmin, getAllStudentProgress);



// PROGRESSES FETCHING AND BATCH UPDATE

/**
 * @swagger
 * /api/v1/progress/batch:
 *   post:
 *     summary: Batch update progress
 *     tags: [Progress]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Progress updated in batch
 */
progressRouter.post('/batch', authorize, batchUpdateProgress )


/**
 * @swagger
 * /api/v1/progress/{lessonId}:
 *   put:
 *     summary: Create or update progress for a lesson
 *     tags: [Progress]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Progress updated
 */
progressRouter.put('/:lessonId', authorize, createOrUpdateProgress);

export default progressRouter;