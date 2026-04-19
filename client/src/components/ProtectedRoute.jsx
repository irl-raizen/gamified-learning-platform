// src/components/ProtectedRoute.jsx
// Wraps any route that requires authentication.
// Shows the full-screen loader while auth state is hydrating (prevents flash).

import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth.js';
import { Loader } from '@/components/ui/Loader.jsx';

export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading)        return <Loader message="Verifying session..." />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return children;
};