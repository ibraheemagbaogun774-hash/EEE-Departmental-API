
import express from 'express';
import { register, login } from '../controllers/auth.controller.js';

import {
  registerValidation,
  loginValidation,
} from '../validators/auth.validator.js';

import { validateRequest } from '../middleware/validation.middleware.js';

const router = express.Router();

/**
 * @swagger
 * /api/v1/auth/register:
 *   post:
 *     summary: Register a new student
 *     tags: [Authentication]
 *     description: Creates a student account. Public registration automatically assigns the student role.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fullName
 *               - email
 *               - password
 *               - matricNumber
 *               - level
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: Ibraheem Agbaogun
 *               email:
 *                 type: string
 *                 format: email
 *                 example: student@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Student123
 *               matricNumber:
 *                 type: string
 *                 example: EEE/2026/001
 *               level:
 *                 type: string
 *                 enum: [100L, 200L, 300L, 400L, 500L]
 *                 example: 300L
 *     responses:
 *       201:
 *         description: Student registered successfully
 *       400:
 *         description: Invalid or missing registration details
 *       409:
 *         description: Email or matric number already exists
 *       500:
 *         description: Server error
 */
router.post(
  '/register',
  registerValidation,
  validateRequest,
  register
);

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: Login to an account
 *     tags: [Authentication]
 *     description: Authenticates a user and returns a JWT access token.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: student@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Student123
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Invalid or missing login details
 *       401:
 *         description: Invalid email or password
 *       500:
 *         description: Server error
 */
router.post(
  '/login',
  loginValidation,
  validateRequest,
  login
);

export default router;
