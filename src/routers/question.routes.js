import express from 'express';
import { getQuestionById, getAllQuestions, createQuestion, updateQuestion, deleteQuestion, getRandomQuestions } from '../controllers/question.controller.js';
import { authorizeAdmin, authorize } from '../middlewares/auth.middleware.js';

const questionRouter = express.Router();


//questionRouter.get('/category/:category',authorize, findByCategory);
/**
 * @swagger
 * tags:
 *   name: Questions
 *   description: Question bank management
 */

/**
 * @swagger
 * /api/v1/questions/random:
 *   get:
 *     summary: Get random questions
 *     tags: [Questions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of random questions
 */
questionRouter.get('/random', authorize, getRandomQuestions)

/**
 * @swagger
 * /api/v1/questions:
 *   get:
 *     summary: Get all questions
 *     tags: [Questions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of questions
 *   post:
 *     summary: Create a new question (Admin only)
 *     tags: [Questions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Question created
 */
questionRouter.get('/', authorize, getAllQuestions);
questionRouter.post('/', authorizeAdmin, createQuestion);

/**
 * @swagger
 * /api/v1/questions/{id}:
 *   get:
 *     summary: Get question by ID
 *     tags: [Questions]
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
 *         description: Question details
 *   put:
 *     summary: Update a question (Admin only)
 *     tags: [Questions]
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
 *         description: Question updated
 *   delete:
 *     summary: Delete a question (Admin only)
 *     tags: [Questions]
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
 *         description: Question deleted
 */
questionRouter.get('/:id', authorize, getQuestionById);
questionRouter.put('/:id', authorizeAdmin, updateQuestion);
questionRouter.delete('/:id', authorizeAdmin, deleteQuestion);

export default questionRouter;