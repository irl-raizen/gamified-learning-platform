import { Router } from 'express';
import * as challengeController from '../controllers/challengeController.js';
import { protect }              from '../middleware/authMiddleware.js';
import { submitRules, validate } from '../validators/challengeValidator.js';

const router = Router();

// All challenge routes require authentication
router.use(protect);

router.get('/',           challengeController.getAll);
router.get('/:id',        challengeController.getOne);
router.post('/:id/submit', submitRules, validate, challengeController.submit);

export default router;