// src/api/leaderboardApi.js
// Leaderboard API client with advanced filtering and comparisons.

import axiosInstance from './axiosInstance.js';

/**
 * Get leaderboard with pagination by XP.
 */
export const fetchLeaderboard = async (page = 1, limit = 50) => {
  const response = await axiosInstance.get('/leaderboard', {
    params: { page, limit },
  });
  return response.data;
};

/**
 * Get top players by XP.
 */
export const fetchTopPlayers = async (limit = 100) => {
  const response = await axiosInstance.get('/leaderboard/top', {
    params: { limit },
  });
  return response.data;
};

/**
 * Get leaderboard by current win streak.
 */
export const fetchStreakLeaderboard = async (limit = 50) => {
  const response = await axiosInstance.get('/leaderboard/streaks', {
    params: { limit },
  });
  return response.data;
};

/**
 * Get leaderboard by win rate percentage.
 */
export const fetchWinRateLeaderboard = async (minMatches = 5, limit = 50) => {
  const response = await axiosInstance.get('/leaderboard/win-rate', {
    params: { minMatches, limit },
  });
  return response.data;
};

/**
 * Get leaderboard for the past 7 days.
 */
export const fetchWeeklyLeaderboard = async (limit = 50) => {
  const response = await axiosInstance.get('/leaderboard/weekly', {
    params: { limit },
  });
  return response.data;
};

/**
 * Get current user's rank and nearby players.
 */
export const fetchMyRank = async () => {
  const response = await axiosInstance.get('/leaderboard/me');
  return response.data;
};

/**
 * Get detailed stats for a player (profile + achievements).
 */
export const fetchPlayerStats = async (userId) => {
  const response = await axiosInstance.get(`/leaderboard/stats/${userId}`);
  return response.data;
};

/**
 * Compare two players' stats.
 */
export const fetchPlayerComparison = async (userId1, userId2) => {
  const response = await axiosInstance.get(`/leaderboard/compare/${userId1}/${userId2}`);
  return response.data;
};
