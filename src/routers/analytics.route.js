import { Router } from "express";
import { authorizeAdmin } from "../middlewares/auth.middleware.js";
import { getClassroomAnalytics, getDetailedStudentProgress } from "../controllers/analytics.controller.js";

const AnalyticsRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Analytics
 *   description: API for classroom and student analytics
 */

/**
 * @swagger
 * /api/v1/analytics/classroom/{classroomId}:
 *   get:
 *     summary: Get classroom analytics (Admin only)
 *     tags: [Analytics]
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
 *         description: Classroom analytics data
 */
AnalyticsRouter.get('/classroom/:classroomId', authorizeAdmin, getClassroomAnalytics);

/**
 * @swagger
 * /api/v1/analytics/student/{classroomId}/{studentId}:
 *   get:
 *     summary: Get detailed student progress (Admin only)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classroomId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Detailed student progress data
 */
AnalyticsRouter.get('/student/:classroomId/:studentId', authorizeAdmin, getDetailedStudentProgress);

export default AnalyticsRouter;