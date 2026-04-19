// src/api/challengeApi.js

import axiosInstance from './axiosInstance.js';

export const fetchChallengesApi = async (filters = {}) => {
  const res = await axiosInstance.get('/challenges', { params: filters });
  return res.data;
};

export const fetchChallengeByIdApi = async (id, language = 'javascript') => {
  const res = await axiosInstance.get(`/challenges/${id}`, { params: { language } });
  return res.data;
};

export const submitChallengeApi = async (id, { code, timeTaken, language = 'javascript' }) => {
  const res = await axiosInstance.post(`/challenges/${id}/submit`, { code, timeTaken, language });
  return res.data;
};