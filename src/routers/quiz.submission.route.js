import {Router } from 'express';
import { submitQuiz, getAllSubmissionsByQuiz, getSubmissionByQuizForStudent } from '../controllers/quiz.submission.controller.js';
import { authorize, authorizeAdmin } from '../middlewares/auth.middleware.js';


const quizSubmissionRouter = Router();


/**
 * @swagger
 * tags:
 *   name: Quiz Submissions
 *   description: Tracking student quiz submissions
 */

/**
 * @swagger
 * /api/v1/quiz-submissions/{quizId}:
 *   post:
 *     summary: Submit a quiz
 *     tags: [Quiz Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: quizId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Quiz submitted successfully
 *   get:
 *     summary: Get all submissions for a quiz (Admin only)
 *     tags: [Quiz Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: quizId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of quiz submissions
 */
quizSubmissionRouter.post('/:quizId', authorize,submitQuiz);
quizSubmissionRouter.get('/:quizId', authorizeAdmin, getAllSubmissionsByQuiz);

/**
 * @swagger
 * /api/v1/quiz-submissions/{quizId}/student:
 *   get:
 *     summary: Get current student's submission for a quiz
 *     tags: [Quiz Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: quizId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Student's quiz submission
 */
quizSubmissionRouter.get('/:quizId/student', authorize, getSubmissionByQuizForStudent);

export default quizSubmissionRouter;