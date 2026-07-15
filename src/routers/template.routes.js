import express from 'express';
import {createLesson, getAllLessons, getLessonById, updateLesson, deleteLesson} from '../controllers/lessons/template.controller.js';
import { authorizeAdmin, authorize } from '../middlewares/auth.middleware.js';


const lessonRouter = express.Router();


/**
 * @swagger
 * tags:
 *   name: Lessons
 *   description: Lesson template management
 */

/**
 * @swagger
 * /api/v1/lessons:
 *   get:
 *     summary: Get all lesson templates (Admin only)
 *     tags: [Lessons]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of lesson templates
 *   post:
 *     summary: Create a new lesson template (Admin only)
 *     tags: [Lessons]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Lesson template created
 */
lessonRouter.get('/', authorizeAdmin, getAllLessons);
lessonRouter.post('/', authorizeAdmin, createLesson);

/**
 * @swagger
 * /api/v1/lessons/{id}:
 *   get:
 *     summary: Get lesson template by ID
 *     tags: [Lessons]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lesson template details
 *   put:
 *     summary: Update a lesson template (Admin only)
 *     tags: [Lessons]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lesson template updated
 *   delete:
 *     summary: Delete a lesson template (Admin only)
 *     tags: [Lessons]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lesson template deleted
 */
lessonRouter.get('/:id', authorize, getLessonById);
lessonRouter.put('/:id', authorizeAdmin, updateLesson);
lessonRouter.delete('/:id', authorizeAdmin, deleteLesson);

export default lessonRouter;


