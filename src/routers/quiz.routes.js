import express from 'express';
import { getAllQuizzesPerClassroom, getQuizById, createQuiz, updateQuiz, deleteQuiz } from '../controllers/quiz.controller.js';
import { authorizeAdmin, authorize } from '../middlewares/auth.middleware.js';


const quizRouter = express.Router();

// Create a new quiz
/**
 * @swagger
 * tags:
 *   name: Quizzes
 *   description: Quiz management
 */

/**
 * @swagger
 * /api/v1/quizzes:
 *   post:
 *     summary: Create a new quiz (Admin only)
 *     tags: [Quizzes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Quiz created
 */
quizRouter.post('/', authorizeAdmin, createQuiz);

/**
 * @swagger
 * /api/v1/quizzes/classroom/{classroomId}:
 *   get:
 *     summary: Get all quizzes for a classroom
 *     tags: [Quizzes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classroomId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of quizzes
 */
quizRouter.get('/classroom/:classroomId', authorize, getAllQuizzesPerClassroom);

/**
 * @swagger
 * /api/v1/quizzes/{id}:
 *   get:
 *     summary: Get quiz by ID
 *     tags: [Quizzes]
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
 *         description: Quiz details
 *   put:
 *     summary: Update a quiz (Admin only)
 *     tags: [Quizzes]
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
 *         description: Quiz updated
 *   delete:
 *     summary: Delete a quiz (Admin only)
 *     tags: [Quizzes]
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
 *         description: Quiz deleted
 */
quizRouter.get('/:id', authorize, getQuizById);
quizRouter.put('/:id', authorizeAdmin, updateQuiz);
quizRouter.delete('/:id', authorizeAdmin, deleteQuiz);

export default quizRouter;
