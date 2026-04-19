// src/controllers/challengeController.js

import * as challengeService from '../services/challengeService.js';
import { logger } from '../utils/logger.js';

// GET /api/challenges
export const getAll = async (req, res, next) => {
  try {
    const { difficulty, category } = req.query;
    const challenges = await challengeService.getAllChallenges({ difficulty, category });
    res.status(200).json({ challenges });
  } catch (err) {
    next(err);
  }
};

// GET /api/challenges/:id?language=javascript
export const getOne = async (req, res, next) => {
  try {
    const { language = 'javascript' } = req.query;  // NEW: Get language from query param
    const challenge = await challengeService.getChallengeById(req.params.id, language);
    res.status(200).json({ challenge });
  } catch (err) {
    next(err);
  }
};

// POST /api/challenges/:id/submit
export const submit = async (req, res, next) => {
  try {
    const { code, language = 'javascript', timeTaken } = req.body;
    const userId              = req.user.userId;
    const challengeId         = req.params.id;

    // Validate language is provided and supported
    if (!language) {
      return res.status(400).json({
        success: false,
        error: 'Language is required',
      });
    }

    const result = await challengeService.submitChallenge({
      challengeId,
      userId,
      code,
      language,  // NEW: Pass language to service
      timeTaken: Number(timeTaken) || 0,
    });

    res.status(200).json({
      message: result.passed
        ? `All ${result.totalCount} tests passed! +${result.xpAwarded} XP`
        : `${result.passedCount}/${result.totalCount} tests passed.`,
      ...result,
    });
  } catch (err) {
    next(err);
  }
};