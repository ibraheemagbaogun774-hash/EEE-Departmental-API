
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
 *     summary: Register a student or executive
 *     tags: [Authentication]
 *     description: Public registration creates student accounts by default. A valid executive invitation code is required to register as an executive.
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
 *               executiveInviteCode:
 *                 type: string
 *                 description: Required only for executive registration. Must match the configured invitation code.
 *     responses:
 *       201:
 *         description: Account registered successfully
 *       400:
 *         description: Invalid or missing registration details
 *       403:
 *         description: Invalid executive invitation code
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
 *     description: Authenticates a student or executive and returns a JWT access token.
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
