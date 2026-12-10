
import express from 'express';

import {
  createAnnouncement,
  getAnnouncements,
  updateAnnouncement,
  deleteAnnouncement,
} from '../controllers/announcement.controller.js';

import {
  protect,
  authorizeRoles,
} from '../middleware/auth.middleware.js';

import { announcementValidation } from '../validators/announcement.validator.js';
import { validateRequest } from '../middleware/validation.middleware.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Announcements
 *   description: Departmental announcement management
 */

/**
 * @swagger
 * /api/v1/announcements:
 *   get:
 *     summary: View relevant announcements
 *     tags: [Announcements]
 *     security:
 *       - BearerAuth: []
 *     description: Students see announcements for their academic level and ALL. Executives can view all announcements.
 *     responses:
 *       200:
 *         description: Announcements retrieved successfully
 *       401:
 *         description: Authentication required
 *
 *   post:
 *     summary: Create a departmental announcement
 *     tags: [Announcements]
 *     security:
 *       - BearerAuth: []
 *     description: Executives can publish announcements and trigger email notifications to eligible students through Resend.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - message
 *             properties:
 *               title:
 *                 type: string
 *                 example: EEE Departmental Meeting
 *               message:
 *                 type: string
 *                 example: All 300L students are required to attend the departmental meeting.
 *               targetLevel:
 *                 type: string
 *                 enum: [ALL, 100L, 200L, 300L, 400L, 500L]
 *                 default: ALL
 *                 example: 300L
 *     responses:
 *       201:
 *         description: Announcement created successfully. Response includes email notification results.
 *       400:
 *         description: Invalid announcement details
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Executive access required
 *
 * /api/v1/announcements/{id}:
 *   patch:
 *     summary: Update an announcement
 *     tags: [Announcements]
 *     security:
 *       - BearerAuth: []
 *     description: Executives can update an existing announcement.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Announcement ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Updated EEE Departmental Meeting
 *               message:
 *                 type: string
 *                 example: The meeting has been rescheduled.
 *               targetLevel:
 *                 type: string
 *                 enum: [ALL, 100L, 200L, 300L, 400L, 500L]
 *                 example: 300L
 *     responses:
 *       200:
 *         description: Announcement updated successfully
 *       400:
 *         description: Invalid announcement details
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Executive access required
 *       404:
 *         description: Announcement not found
 *
 *   delete:
 *     summary: Delete an announcement
 *     tags: [Announcements]
 *     security:
 *       - BearerAuth: []
 *     description: Executives can delete an existing announcement.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Announcement ID
 *     responses:
 *       200:
 *         description: Announcement deleted successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Executive access required
 *       404:
 *         description: Announcement not found
 */

// Authenticated users view relevant announcements
router.get('/', protect, getAnnouncements);

// Executives create announcements
router.post(
  '/',
  protect,
  authorizeRoles('executive'),
  announcementValidation,
  validateRequest,
  createAnnouncement
);

// Executives update announcements
router.patch(
  '/:id',
  protect,
  authorizeRoles('executive'),
  announcementValidation,
  validateRequest,
  updateAnnouncement
);

// Executives delete announcements
router.delete(
  '/:id',
  protect,
  authorizeRoles('executive'),
  deleteAnnouncement
);

export default router;
