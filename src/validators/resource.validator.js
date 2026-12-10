
import { body } from 'express-validator';

export const resourceValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Resource title is required.'),

  body('courseCode')
    .trim()
    .notEmpty()
    .withMessage('Course code is required.')
    .isLength({ max: 20 })
    .withMessage('Course code cannot exceed 20 characters.'),

  body('level')
    .isIn(['100L', '200L', '300L', '400L', '500L'])
    .withMessage('Invalid academic level.'),

  body('category')
    .isIn(['lecture_note', 'past_question', 'course_outline'])
    .withMessage('Invalid resource category.'),

  body('fileUrl')
    .trim()
    .isURL({ require_protocol: true })
    .withMessage('Enter a valid resource URL.'),

  body('description')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Description must be text.'),
];
