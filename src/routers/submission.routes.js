import express from 'express';
import { getAllSubmissions, createSubmission, updateSubmission, getSubmissionByStudent, gradeSubmission } from '../controllers/classroom/submission.controller.js';
import upload from '../middlewares/upload.middleware.js';
import { authorize, authorizeAdmin } from '../middlewares/auth.middleware.js';

const submissionRouter = express.Router();


/**
 * @swagger
 * tags:
 *   name: Submissions
 *   description: Assignment submission and grading
 */

/**
 * @swagger
 * /api/v1/submissions/assignments/{assignmentId}:
 *   get:
 *     summary: Get all submissions for an assignment (Admin only)
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assignmentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of submissions
 *   post:
 *     summary: Create an assignment submission
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assignmentId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               attachments:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Submission created
 */
submissionRouter.get('/assignments/:assignmentId', authorizeAdmin, getAllSubmissions);
submissionRouter.post('/assignments/:assignmentId',authorize, upload.array('attachments', 3), createSubmission);

/**
 * @swagger
 * /api/v1/submissions/assignments/{assignmentId}/students:
 *   get:
 *     summary: Get a student's submission for an assignment
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assignmentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Student submission data
 */
submissionRouter.get('/assignments/:assignmentId/students', authorize, getSubmissionByStudent);

/**
 * @swagger
 * /api/v1/submissions/assignments/{assignmentId}/grade:
 *   put:
 *     summary: Grade a submission (Admin only)
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assignmentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Submission graded successfully
 */
submissionRouter.put('/assignments/:assignmentId/grade', authorizeAdmin, gradeSubmission);

/**
 * @swagger
 * /api/v1/submissions/{submissionId}/assignments/{assignmentId}:
 *   put:
 *     summary: Update an existing submission
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: submissionId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: assignmentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Submission updated
 */
submissionRouter.put('/:submissionId/assignments/:assignmentId',authorize, upload.array('attachments', 3), updateSubmission);


export default submissionRouter;