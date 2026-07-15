import express from 'express';
import {createAnnouncement, getAnnouncement, deleteAnnouncement, editAnnouncement} from '../controllers/classroom/announce.controller.js';
import upload from '../middlewares/upload.middleware.js'; 
import { authorizeAdmin, authorize } from '../middlewares/auth.middleware.js';

const announcementRouter = express.Router();

// Use upload.array('attachments', 10) to handle multiple files with the field name 'attachments'
// The '10' is the maximum number of files allowed. Adjust as needed.
// If you only expect one file, use upload.single('attachment')
/**
 * @swagger
 * tags:
 *   name: Announcements
 *   description: Classroom announcements
 */

/**
 * @swagger
 * /api/v1/announcements/{classId}:
 *   post:
 *     summary: Create an announcement (Admin only)
 *     tags: [Announcements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               content:
 *                 type: string
 *               attachments:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Announcement created
 *   get:
 *     summary: Get announcements for a classroom
 *     tags: [Announcements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of announcements
 */
announcementRouter.post('/:classId', authorizeAdmin ,upload.array('attachments', 3), createAnnouncement);
announcementRouter.get('/:classId',  authorize, getAnnouncement)

/**
 * @swagger
 * /api/v1/announcements/{announcementId}:
 *   delete:
 *     summary: Delete an announcement (Admin only)
 *     tags: [Announcements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: announcementId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Announcement deleted
 *   put:
 *     summary: Edit an announcement (Admin only)
 *     tags: [Announcements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: announcementId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               content:
 *                 type: string
 *               attachments:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Announcement updated
 */
announcementRouter.delete('/:announcementId', authorizeAdmin, deleteAnnouncement)
announcementRouter.put('/:announcementId', authorizeAdmin, upload.array('attachments', 3), editAnnouncement); // Assuming you want to reuse the createAnnouncement logic for editing

// Add other routes...
// router.put('/:classId/announcements/:announcementId', announceController.editAnnouncement);
// router.delete('/:classId/announcements/:announcementId', announceController.deleteAnnouncement);


export default announcementRouter;