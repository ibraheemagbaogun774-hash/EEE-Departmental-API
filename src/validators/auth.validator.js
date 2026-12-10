
import { body } from 'express-validator';

export const registerValidation = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Enter a valid email address.'),

  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must contain at least 8 characters.'),

  body('matricNumber')
    .trim()
    .notEmpty()
    .withMessage('Matric number is required.'),

  body('level')
    .isIn(['100L', '200L', '300L', '400L', '500L'])
    .withMessage('Invalid academic level.'),
];

export const loginValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Enter a valid email address.'),

  body('password')
    .notEmpty()
    .withMessage('Password is required.'),
];
