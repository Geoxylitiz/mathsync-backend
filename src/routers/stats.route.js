import express from 'express';
import { get_stats_and_recentGames, post_recentGame, post_stats, update_stats, get_stats_and_recentGames_byId } from '../controllers/stats.controller.js';
import { authorize, authorizeAdmin  } from '../middlewares/auth.middleware.js';


const statsRouter = express.Router();

/**
 * @swagger
 * tags:
 *   name: Stats
 *   description: User game stats and recent activity
 */

/**
 * @swagger
 * /api/v1/stats:
 *   post:
 *     summary: Post user stats
 *     tags: [Stats]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Stats posted
 *   put:
 *     summary: Update user stats
 *     tags: [Stats]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Stats updated
 *   get:
 *     summary: Get current user's stats and recent games
 *     tags: [Stats]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User stats and recent games
 */
statsRouter.post('/', authorize, post_stats);
statsRouter.put('/', authorize, update_stats);
statsRouter.get('/', authorize, get_stats_and_recentGames);

/**
 * @swagger
 * /api/v1/stats/recentGame:
 *   post:
 *     summary: Post a recent game result
 *     tags: [Stats]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Recent game saved
 */
statsRouter.post('/recentGame', authorize, post_recentGame);

/**
 * @swagger
 * /api/v1/stats/{userId}:
 *   get:
 *     summary: Get stats and recent games for a specific user (Admin only)
 *     tags: [Stats]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User stats and recent games data
 */
statsRouter.get('/:userId', authorizeAdmin, get_stats_and_recentGames_byId);

export default statsRouter;