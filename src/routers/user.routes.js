import { Router } from 'express';
import { getUserById, getUsers, changeName, updateUserStatus } from '../controllers/user.controller.js';
import { authorize, authorizeAdmin, authorizeSuperAdmin } from '../middlewares/auth.middleware.js';

const userRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management endpoints
 */

/**
 * @swagger
 * /api/v1/users:
 *   get:
 *     summary: Get all users (Super Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all users
 *       403:
 *         description: Unauthorized
 */
userRouter.get('/', authorizeSuperAdmin, getUsers);

/**
 * @swagger
 * /api/v1/users/{id}/status:
 *   patch:
 *     summary: Update user account status (Super Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The user ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, ACCEPTED, REJECTED]
 *     responses:
 *       200:
 *         description: User status updated successfully
 *       403:
 *         description: Unauthorized
 */
userRouter.patch('/:id/status', authorizeSuperAdmin, updateUserStatus);

/**
 * @swagger
 * /api/v1/users/change-name:
 *   patch:
 *     summary: Change user's own display name
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *     responses:
 *       200:
 *         description: Username updated successfully
 */
userRouter.patch('/change-name', authorize, changeName);



export default userRouter