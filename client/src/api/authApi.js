// src/api/authApi.js
// All auth-related HTTP calls.
// Components and context never call axios directly — always via this module.

import axiosInstance from './axiosInstance.js';

/**
 * @param {{ name: string, email: string, password: string }} data
 * @returns {{ token: string, user: object }}
 */
export const registerApi = async (data) => {
  const res = await axiosInstance.post('/auth/register', data);
  return res.data;
};

/**
 * @param {{ email: string, password: string }} data
 * @returns {{ token: string, user: object }}
 */
export const loginApi = async (data) => {
  const res = await axiosInstance.post('/auth/login', data);
  return res.data;
};

/**
 * Fetches the authenticated user's profile.
 * JWT is attached automatically by the Axios interceptor.
 * @returns {{ user: object }}
 */
export const getMeApi = async () => {
  const res = await axiosInstance.get('/auth/me');
  return res.data;
};