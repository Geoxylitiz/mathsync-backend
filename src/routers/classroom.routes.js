import { Router } from 'express';
import upload from '../middlewares/upload.middleware.js';
import { createClassroom } from '../controllers/classroom/create.controller.js';
import { joinClassroom } from '../controllers/classroom/join.controller.js';
import { authorizeAdmin, authorize } from '../middlewares/auth.middleware.js';
import { getClassrooms, getClassroomById } from '../controllers/classroom/get.controller.js';
import { addLesson, getLessons, removeLesson, getLessonsBySection, addOutcome, removeOutcome } from '../controllers/classroom/lesson.controller.js';
import { updateClassroom, deleteClassroom } from '../controllers/classroom/update.controller.js';
import { unenroll, removeStudent, removeStudentFromSection } from '../controllers/classroom/unenroll.controller.js';
import { getAllAssignments, createAssignment, getAssignmentById, updateAssignment, deleteAssignment, getDueDates, getAssignmentsByStudent } from '../controllers/classroom/assignment.controller.js';
import { createSection, getSections, deleteSection, getSectionStudents, getSectionById } from '../controllers/classroom/section.controller.js';

const classroomRouter = Router();


/**
 * @swagger
 * tags:
 *   name: Classrooms
 *   description: Classroom management, lessons, sections, and assignments
 */

/**
 * @swagger
 * /api/v1/classrooms:
 *   post:
 *     summary: Create a new classroom (Admin only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Classroom created successfully
 *   get:
 *     summary: Get all classrooms for the current user
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of classrooms
 */
classroomRouter.post('/', authorizeAdmin, createClassroom);
classroomRouter.get('/', authorize, getClassrooms);


/**
 * @swagger
 * /api/v1/classrooms/join:
 *   post:
 *     summary: Join a classroom using a code
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               joinCode:
 *                 type: string
 *     responses:
 *       200:
 *         description: Successfully joined classroom
 *       400:
 *         description: Invalid join code
 */
classroomRouter.post('/join', authorize, joinClassroom);


/**
 * @swagger
 * /api/v1/classrooms/{id}:
 *   get:
 *     summary: Get specific classroom details
 *     tags: [Classrooms]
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
 *         description: Classroom details
 */
classroomRouter.get('/:id', authorize, getClassroomById);

/**
 * @swagger
 * /api/v1/classrooms/{classId}:
 *   put:
 *     summary: Update classroom details (Admin only)
 *     tags: [Classrooms]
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
 *         description: Classroom updated successfully
 *   delete:
 *     summary: Delete a classroom (Admin only)
 *     tags: [Classrooms]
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
 *         description: Classroom deleted successfully
 */
classroomRouter.put('/:classId', authorizeAdmin, updateClassroom);
classroomRouter.delete('/:classId', authorizeAdmin, deleteClassroom);

/**
 * @swagger
 * /api/v1/classrooms/{classId}/sections:
 *   get:
 *     summary: Get all sections in a classroom
 *     tags: [Classrooms]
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
 *         description: List of sections
 *   post:
 *     summary: Create a new section in a classroom (Admin only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Section created successfully
 */
classroomRouter.get('/:classId/sections', authorize, getSections);
classroomRouter.post('/:classId/sections', authorizeAdmin, createSection);

/**
 * @swagger
 * /api/v1/classrooms/sections/{sectionId}:
 *   delete:
 *     summary: Delete a section (Admin only)
 *     tags: [Classrooms]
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
 *         description: Section deleted
 */
classroomRouter.delete('/sections/:sectionId', authorizeAdmin, deleteSection);
classroomRouter.get('/sections/:sectionId', authorize, getSectionById);
classroomRouter.get('/sections/:sectionId/students', authorizeAdmin, getSectionStudents);




/**
 * @swagger
 * /api/v1/classrooms/lessons/{classId}:
 *   get:
 *     summary: Get lessons for a classroom
 *     tags: [Classrooms]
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
 *         description: List of lessons
 */
classroomRouter.get('/lessons/:classId', authorize, getLessons);

/**
 * @swagger
 * /api/v1/classrooms/sections/{sectionId}/lessons:
 *   get:
 *     summary: Get lessons for a section (via its parent classroom)
 *     tags: [Classrooms]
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
 *         description: List of lessons
 */
classroomRouter.get('/sections/:sectionId/lessons', authorize, getLessonsBySection);

/**
 * @swagger
 * /api/v1/classrooms/{classId}/quarters/{quarter}/lessons:
 *   post:
 *     summary: Add a lesson to a specific quarter in a classroom (Admin only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: quarter
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       201:
 *         description: Lesson added
 *       404:
 *         description: Quarter or classroom not found
 */
classroomRouter.post('/:classId/quarters/:quarter/lessons', authorizeAdmin, addLesson);

/**
 * @swagger
 * /api/v1/classrooms/{classId}/quarters/{quarter}/lessons/{lessonId}:
 *   delete:
 *     summary: Remove a lesson from a specific quarter (Admin only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: quarter
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lesson removed
 */
classroomRouter.delete('/:classId/quarters/:quarter/lessons/:lessonId', authorizeAdmin, removeLesson);


/**
 * @swagger
 * /api/v1/classrooms/{classId}/quarters/{quarter}/outcomes:
 *   post:
 *     summary: Add learning outcome (Admin only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: quarter
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               outcome:
 *                 type: string
 *     responses:
 *       201:
 *         description: Outcome added
 */
classroomRouter.post('/:classId/quarters/:quarter/outcomes', authorizeAdmin, addOutcome);

/**
 * @swagger
 * /api/v1/classrooms/{classId}/quarters/{quarter}/outcomes/{outcomeIndex}:
 *   delete:
 *     summary: Remove learning outcome (Admin only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: quarter
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: outcomeIndex
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Outcome removed
 */
classroomRouter.delete('/:classId/quarters/:quarter/outcomes/:outcomeIndex', authorizeAdmin, removeOutcome);



/**
 * @swagger
 * /api/v1/classrooms/sections/{sectionId}/unenroll:
 *   delete:
 *     summary: Unenroll from a section
 *     tags: [Classrooms]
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
 *         description: Unenrolled successfully
 */
classroomRouter.delete('/sections/:sectionId/unenroll', authorizeAdmin, unenroll)

/**
 * @swagger
 * /api/v1/classrooms/sections/{sectionId}/unenroll/{studentId}:
 *   delete:
 *     summary: Remove a student from a section (Teacher/Admin only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sectionId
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
 *         description: Student removed from section successfully
 */
classroomRouter.delete('/sections/:sectionId/unenroll/:studentId', authorizeAdmin, removeStudentFromSection);

/**
 * @swagger
 * /api/v1/classrooms/{classId}/unenroll/{studentId}:
 *   delete:
 *     summary: Remove a student from a classroom (Admin only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classId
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
 *         description: Student removed
 */
classroomRouter.delete('/:classId/unenroll/:studentId', authorizeAdmin, removeStudent);



/**
 * @swagger
 * /api/v1/classrooms/{sectionId}/assignments:
 *   get:
 *     summary: Get all assignments for a section
 *     tags: [Classrooms]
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
 *         description: List of assignments
 *   post:
 *     summary: Create a new assignment (Admin only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sectionId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               attachments:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Assignment created
 *
 * /api/v1/classrooms/{sectionId}/assignments/student:
 *   get:
 *     summary: Get assignments assigned specifically to the student
 *     tags: [Classrooms]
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
 *         description: List of assigned assignments
 */
classroomRouter.get('/:sectionId/assignments', authorize, getAllAssignments);
classroomRouter.get('/:sectionId/assignments/student', authorize, getAssignmentsByStudent);
classroomRouter.post('/:sectionId/assignments', authorizeAdmin, upload.array('attachments', 3), createAssignment);

/**
 * @swagger
 * /api/v1/classrooms/{sectionId}/assignments/{assignmentId}:
 *   get:
 *     summary: Get details of a specific assignment
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sectionId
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
 *         description: Assignment details
 *   put:
 *     summary: Update an assignment (Admin only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sectionId
 *         required: true
 *         schema:
 *           type: string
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
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               attachments:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Assignment updated
 */
classroomRouter.get('/:sectionId/assignments/:assignmentId', authorize, getAssignmentById);
classroomRouter.put('/:sectionId/assignments/:assignmentId', authorizeAdmin, upload.array('attachments', 3), updateAssignment);
classroomRouter.delete('/:sectionId/assignments/:assignmentId', authorizeAdmin, deleteAssignment);
classroomRouter.get('/:sectionId/assignments/due-dates', authorize, getDueDates);




export default classroomRouter;