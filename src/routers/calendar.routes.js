import express from 'express';
import { authorizeAdmin, authorize } from '../middlewares/auth.middleware.js';
import { getCalendarEvents, getStudentCalendarEvents } from '../controllers/calendar.controller.js';


const calendarRouter = express.Router();

/**
 * @swagger
 * tags:
 *   name: Calendar
 *   description: Calendar event endpoints
 */

/**
 * @swagger
 * /api/v1/calendar:
 *   get:
 *     summary: Get all calendar events (Admin only)
 *     tags: [Calendar]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of calendar events
 */
calendarRouter.get('/', authorizeAdmin, getCalendarEvents);

/**
 * @swagger
 * /api/v1/calendar/student:
 *   get:
 *     summary: Get calendar events for the current student
 *     tags: [Calendar]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of student calendar events
 */
calendarRouter.get('/student', authorize, getStudentCalendarEvents);

export default calendarRouter;