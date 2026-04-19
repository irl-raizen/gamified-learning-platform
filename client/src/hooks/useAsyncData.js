// src/hooks/useAsyncData.js
// Custom hook for loading data with error handling.

import { useState, useEffect, useCallback } from 'react';

/**
 * Hook for managing async data fetching with loading and error states.
 * @param {Function} fetchFn - Async function to fetch data
 * @param {Array} deps - Dependency array
 * @param {Object} options - { skip: boolean, retry: number }
 * @returns { data, loading, error, refetch }
 */
export const useAsyncData = (fetchFn, deps = [], options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const { skip = false, maxRetries = 0 } = options;

  const fetchData = useCallback(async () => {
    if (skip) return;

    setLoading(true);
    setError(null);

    try {
      const result = await fetchFn();
      setData(result);
      setRetryCount(0); // Reset retry count on success
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Something went wrong';
      setError(errorMsg);

      // Auto-retry on failure
      if (retryCount < maxRetries) {
        setRetryCount(prev => prev + 1);
        // Exponential backoff: 1s, 2s, 4s, etc.
        const delay = Math.pow(2, retryCount) * 1000;
        setTimeout(() => fetchData(), delay);
      }
    } finally {
      setLoading(false);
    }
  }, [fetchFn, skip, retryCount, maxRetries]);

  useEffect(() => {
    fetchData();
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  const refetch = useCallback(() => {
    setRetryCount(0);
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch };
};
