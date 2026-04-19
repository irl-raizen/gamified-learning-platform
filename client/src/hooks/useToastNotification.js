// src/hooks/useToastNotification.js
// Hook for easier toast notifications

import { useToast } from '@/context/ToastContext.jsx';

export const useToastNotification = () => {
  const { success, error, info, warning } = useToast();

  return {
    success: (message, duration = 3000) => success(message, duration),
    error: (message, duration = 5000) => error(message, duration),
    info: (message, duration = 3000) => info(message, duration),
    warning: (message, duration = 4000) => warning(message, duration),
  };
};

export default useToastNotification;
