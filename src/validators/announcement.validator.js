
import { body } from 'express-validator';

export const announcementValidation = [
  body('title')
    .if(body('title').exists())
    .trim()
    .notEmpty()
    .withMessage('Announcement title cannot be empty.'),

  body('message')
    .if(body('message').exists())
    .trim()
    .notEmpty()
    .withMessage('Announcement message cannot be empty.'),

  body('targetLevel')
    .optional()
    .isIn(['ALL', '100L', '200L', '300L', '400L', '500L'])
    .withMessage('Invalid announcement target level.'),
];
