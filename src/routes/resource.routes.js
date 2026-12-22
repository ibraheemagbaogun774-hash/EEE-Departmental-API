
import express from 'express';
import { uploadResource } from '../middleware/upload.middleware.js';

import {
  submitResource,
  getApprovedResources,
  getPendingResources,
  reviewResource,
  deleteResource,
} from '../controllers/resource.controller.js';

import {
  protect,
  authorizeRoles,
} from '../middleware/auth.middleware.js';

import { resourceValidation } from '../validators/resource.validator.js';
import { validateRequest } from '../middleware/validation.middleware.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Resources
 *   description: Academic resource management
 */

/**
 * @swagger
 * /api/v1/resources:
 *   post:
 *     summary: Submit an academic resource
 *     tags: [Resources]
 *     security:
 *       - BearerAuth: []
 *     description: Students can submit resources for executive approval.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - courseCode
 *               - level
 *               - category
 *               - fileUrl
 *             properties:
 *               title:
 *                 type: string
 *                 example: EEE 321 Lecture Notes
 *               courseCode:
 *                 type: string
 *                 example: EEE321
 *               level:
 *                 type: string
 *                 enum: [100L, 200L, 300L, 400L, 500L]
 *                 example: 300L
 *               category:
 *                 type: string
 *                 enum: [lecture_note, past_question, course_outline]
 *                 example: lecture_note
 *               description:
 *                 type: string
 *                 example: Analogue Electronics lecture notes
 *               fileUrl:
 *                 type: string
 *                 format: uri
 *                 example: https://example.com/eee321-notes.pdf
 *     responses:
 *       201:
 *         description: Resource submitted and awaiting approval
 *       400:
 *         description: Invalid or missing resource details
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Only students can submit resources
 *
 *   get:
 *     summary: View approved academic resources
 *     tags: [Resources]
 *     security:
 *       - BearerAuth: []
 *     description: Retrieves approved resources with optional filters and pagination.
 *     parameters:
 *       - in: query
 *         name: courseCode
 *         schema:
 *           type: string
 *         example: EEE321
 *       - in: query
 *         name: level
 *         schema:
 *           type: string
 *           enum: [100L, 200L, 300L, 400L, 500L]
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [lecture_note, past_question, course_outline]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search resource titles and course codes.
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 100
 *     responses:
 *       200:
 *         description: Approved resources retrieved successfully
 *       401:
 *         description: Authentication required
 */

/**
 * @swagger
 * /api/v1/resources/pending:
 *   get:
 *     summary: View pending resource submissions
 *     tags: [Resources]
 *     security:
 *       - BearerAuth: []
 *     description: Executive-only endpoint for viewing resources awaiting approval.
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 100
 *     responses:
 *       200:
 *         description: Pending resources retrieved successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Executive access required
 */

/**
 * @swagger
 * /api/v1/resources/{id}/review:
 *   patch:
 *     summary: Approve or reject a resource
 *     tags: [Resources]
 *     security:
 *       - BearerAuth: []
 *     description: Executives can approve or reject pending resource submissions.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Resource ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [approved, rejected]
 *                 example: approved
 *     responses:
 *       200:
 *         description: Resource reviewed successfully
 *       400:
 *         description: Invalid status or resource already reviewed
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Executive access required
 *       404:
 *         description: Resource not found
 */

/**
 * @swagger
 * /api/v1/resources/{id}:
 *   delete:
 *     summary: Delete an academic resource
 *     tags: [Resources]
 *     security:
 *       - BearerAuth: []
 *     description: Executives can delete an existing resource.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Resource ID
 *     responses:
 *       200:
 *         description: Resource deleted successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Executive access required
 *       404:
 *         description: Resource not found
 */

// Students submit resources
router.post(
  '/',
  protect,
  authorizeRoles('student', 'executive'),
  uploadResource,
  submitResource
);

// Authenticated users view approved resources
router.get(
  '/',
  protect,
  getApprovedResources
);

// Executives manage submissions
router.get(
  '/pending',
  protect,
  authorizeRoles('executive'),
  getPendingResources
);

router.patch(
  '/:id/review',
  protect,
  authorizeRoles('executive'),
  reviewResource
);

router.delete(
  '/:id',
  protect,
  authorizeRoles('executive'),
  deleteResource
);

export default router;
