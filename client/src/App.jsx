// src/App.jsx
// Route definitions and layout composition.
// ProtectedRoute guards all authenticated pages.
// Public routes redirect to /dashboard if already logged in.

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext.jsx';
import { SocketProvider } from '@/context/SocketContext.jsx';
import { ThemeProvider } from '@/context/ThemeContext.jsx';
import { ToastProvider } from '@/context/ToastContext.jsx';
import { ProtectedRoute } from '@/components/ProtectedRoute.jsx';
import { Navbar } from '@/components/Navbar.jsx';
import { Toast } from '@/components/Toast.jsx';
import { Loader } from '@/components/ui/Loader.jsx';
import ErrorBoundary from '@/components/ErrorBoundary.jsx';
import { useAuth } from '@/hooks/useAuth.js';

// Pages
import { LoginPage }        from '@/pages/LoginPage.jsx';
import { RegisterPage }     from '@/pages/RegisterPage.jsx';
import { DashboardPage }    from '@/pages/DashboardPage.jsx';
import { GamePage }         from '@/pages/GamePage.jsx';
import { BattlePage }       from '@/pages/BattlePage.jsx';
import LeaderboardPage      from '@/pages/LeaderboardPage.jsx';

// Redirect logged-in users away from auth pages
const PublicRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading)        return <Loader fullscreen message="Loading..." />;
  if (isAuthenticated)  return <Navigate to="/dashboard" replace />;
  return children;
};

// Layout wrapper for authenticated pages (with Navbar)
const AuthLayout = ({ children }) => (
  <ProtectedRoute>
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <main>{children}</main>
    </div>
  </ProtectedRoute>
);

const AppRoutes = () => (
  <Routes>
    {/* Root redirect */}
    <Route path="/" element={<Navigate to="/dashboard" replace />} />

    {/* Public auth routes */}
    <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
    <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

    {/* Protected routes */}
    <Route path="/dashboard" element={
      <AuthLayout><DashboardPage /></AuthLayout>
    } />
    <Route path="/play" element={
      <AuthLayout><GamePage /></AuthLayout>
    } />
    <Route path="/battle" element={
      <AuthLayout><BattlePage /></AuthLayout>
    } />
    <Route path="/leaderboard" element={
      <AuthLayout><LeaderboardPage /></AuthLayout>
    } />

    {/* 404 */}
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);

const App = () => (
  <ErrorBoundary>
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <AuthProvider>
            <SocketProvider>
              <AppRoutes />
              <Toast />
            </SocketProvider>
          </AuthProvider>
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;