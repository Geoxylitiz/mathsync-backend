import express from 'express'
import { authorize, authorizeAdmin } from '../../middlewares/auth.middleware.js';
import { getAllScores, addScore, getScoreById, getScoresByClassroom } from '../../controllers/games/addition.controller.js';

const additionRouter = express.Router();

//get all scores for addition game
/**
 * @swagger
 * tags:
 *   name: Games
 *   description: Game scores and activity
 */

/**
 * @swagger
 * /api/v1/games/addition:
 *   get:
 *     summary: Get all addition game scores (Admin only)
 *     tags: [Games]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of addition game scores
 *   post:
 *     summary: Add an addition game score
 *     tags: [Games]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Score added
 */
additionRouter.get('/addition', authorizeAdmin, getAllScores);
additionRouter.post('/addition', authorize, addScore);

/**
 * @swagger
 * /api/v1/games/addition/classroom/{classroomId}:
 *   get:
 *     summary: Get addition scores for a specific classroom (Admin only)
 *     tags: [Games]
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
 *         description: Classroom addition scores
 */
additionRouter.get('/addition/classroom/:classroomId', authorizeAdmin, getScoresByClassroom);

/**
 * @swagger
 * /api/v1/games/addition/{id}:
 *   get:
 *     summary: Get specific addition score
 *     tags: [Games]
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
 *         description: Score details
 */
additionRouter.get('/addition/:id', authorize, getScoreById);

export default additionRouter;