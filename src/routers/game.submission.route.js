import { Router } from 'express';
import { submitGame, getSectionGameAnalytics, getClassroomGameAnalytics, getSectionLessonAnalytics, getClassroomLessonAnalytics, getSectionLeaderboard, getClassroomLeaderboard } from '../controllers/game.submission.controller.js';
import { authorize, authorizeAdmin } from '../middlewares/auth.middleware.js';

const gameSubmissionRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Game Submissions
 *   description: Tracking student game submissions
 */

/**
 * @swagger
 * /api/v1/game-submissions:
 *   post:
 *     summary: Submit a game result
 *     tags: [Game Submissions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sectionId
 *               - classroomId
 *               - totalScore
 *               - totalItems
 *             properties:
 *               sectionId:
 *                 type: string
 *               classroomId:
 *                 type: string
 *               totalScore:
 *                 type: number
 *               totalItems:
 *                 type: number
 *               answers:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     question:
 *                       type: string
 *                     learningOutcomeId:
 *                       type: string
 *                     isCorrect:
 *                       type: boolean
 *     responses:
 *       201:
 *         description: Game submission successful
 *       400:
 *         description: Bad request
 */
gameSubmissionRouter.post('/', authorize, submitGame);

/**
 * @swagger
 * /api/v1/game-submissions/analytics/section/{sectionId}:
 *   get:
 *     summary: Get game analytics for a specific section
 *     tags: [Game Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sectionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 */
gameSubmissionRouter.get('/analytics/section/:sectionId', authorizeAdmin, getSectionGameAnalytics);

/**
 * @swagger
 * /api/v1/game-submissions/analytics/classroom/{classroomId}:
 *   get:
 *     summary: Get game analytics for a specific classroom
 *     tags: [Game Submissions]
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
 *         description: Success
 */
gameSubmissionRouter.get('/analytics/classroom/:classroomId', authorizeAdmin, getClassroomGameAnalytics);

/**
 * @swagger
 * /api/v1/game-submissions/analytics/section/{sectionId}/lessons:
 *   get:
 *     summary: Get lesson-level game analytics for a specific section (best score per student per lesson)
 *     tags: [Game Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sectionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 */
gameSubmissionRouter.get('/analytics/section/:sectionId/lessons', authorizeAdmin, getSectionLessonAnalytics);

/**
 * @swagger
 * /api/v1/game-submissions/analytics/classroom/{classroomId}/lessons:
 *   get:
 *     summary: Get lesson-level game analytics for a classroom (best score per student per lesson, all sections)
 *     tags: [Game Submissions]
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
 *         description: Success
 */
gameSubmissionRouter.get('/analytics/classroom/:classroomId/lessons', authorizeAdmin, getClassroomLessonAnalytics);

/**
 * @swagger
 * /api/v1/game-submissions/analytics/section/{sectionId}/leaderboard:
 *   get:
 *     summary: Get leaderboard for a specific section (students ranked by average score)
 *     tags: [Game Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sectionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 */
gameSubmissionRouter.get('/analytics/section/:sectionId/leaderboard', authorize, getSectionLeaderboard);

/**
 * @swagger
 * /api/v1/game-submissions/analytics/classroom/{classroomId}/leaderboard:
 *   get:
 *     summary: Get leaderboard for a classroom (students ranked by average score)
 *     tags: [Game Submissions]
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
 *         description: Success
 */
gameSubmissionRouter.get('/analytics/classroom/:classroomId/leaderboard', authorize, getClassroomLeaderboard);

export default gameSubmissionRouter;
