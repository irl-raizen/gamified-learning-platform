// src/validators/challengeValidator.js

import { body, param, validationResult } from 'express-validator';

// Validates code submission body
export const submitRules = [
  param('id')
    .isMongoId()
    .withMessage('Invalid challenge ID'),

  body('code')
    .notEmpty()
    .withMessage('Code is required')
    .isString()
    .withMessage('Code must be a string')
    .isLength({ max: 50_000 })
    .withMessage('Submission exceeds maximum allowed size'),

  body('timeTaken')
    .optional()
    .isInt({ min: 0, max: 3600 })
    .withMessage('timeTaken must be a positive number of seconds'),
];

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};