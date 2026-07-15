import {Router} from 'express';
import { createRubric, getRubric, getAllRubrics, updateRubric, deleteRubric } from '../controllers/rubric.controller.js';
import { authorizeAdmin } from '../middlewares/auth.middleware.js';

const rubricRouter = Router();


/**
 * @swagger
 * tags:
 *   name: Rubrics
 *   description: Grading rubrics
 */

/**
 * @swagger
 * /api/v1/rubrics:
 *   post:
 *     summary: Create a new rubric (Admin only)
 *     tags: [Rubrics]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Rubric created
 *   get:
 *     summary: Get all rubrics (Admin only)
 *     tags: [Rubrics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of rubrics
 */
rubricRouter.post('/', authorizeAdmin, createRubric);
rubricRouter.get('/', authorizeAdmin, getAllRubrics);

/**
 * @swagger
 * /api/v1/rubrics/{id}:
 *   get:
 *     summary: Get a specific rubric
 *     tags: [Rubrics]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Rubric details
 *   put:
 *     summary: Update a rubric (Admin only)
 *     tags: [Rubrics]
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
 *         description: Rubric updated
 *   delete:
 *     summary: Delete a rubric (Admin only)
 *     tags: [Rubrics]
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
 *         description: Rubric deleted
 */
rubricRouter.get('/:id', getRubric);
rubricRouter.put('/:id', authorizeAdmin, updateRubric);
rubricRouter.delete('/:id', deleteRubric);

export default rubricRouter