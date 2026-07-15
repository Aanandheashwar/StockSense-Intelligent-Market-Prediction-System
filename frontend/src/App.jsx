import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardHome from './pages/DashboardHome';
import StockExplorer from './pages/StockExplorer';
import AiPrediction from './pages/AiPrediction';
import PortfolioManager from './pages/PortfolioManager';
import WatchlistAnalytics from './pages/WatchlistAnalytics';
import NewsFeed from './pages/NewsFeed';
import Reports from './pages/Reports';
import UserProfile from './pages/UserProfile';
import AdminDashboard from './pages/AdminDashboard';

// Private Route Wrapper
const PrivateRoute = ({ children, requiredRole }) => {
  const { token, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bgLight dark:bg-brand-bgDark flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && !user?.roles?.includes(requiredRole)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Route layout integration
const DashboardRoute = ({ Component, requiredRole }) => {
  return (
    <PrivateRoute requiredRole={requiredRole}>
      <DashboardLayout>
        <Component />
      </DashboardLayout>
    </PrivateRoute>
  );
};

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Dashboard Protected Routes */}
            <Route path="/dashboard" element={<DashboardRoute Component={DashboardHome} />} />
            <Route path="/dashboard/explorer" element={<DashboardRoute Component={StockExplorer} />} />
            <Route path="/dashboard/prediction" element={<DashboardRoute Component={AiPrediction} />} />
            <Route path="/dashboard/portfolio" element={<DashboardRoute Component={PortfolioManager} />} />
            <Route path="/dashboard/watchlist" element={<DashboardRoute Component={WatchlistAnalytics} />} />
            <Route path="/dashboard/news" element={<DashboardRoute Component={NewsFeed} />} />
            <Route path="/dashboard/reports" element={<DashboardRoute Component={Reports} />} />
            <Route path="/dashboard/profile" element={<DashboardRoute Component={UserProfile} />} />
            <Route path="/dashboard/admin" element={<DashboardRoute Component={AdminDashboard} requiredRole="ROLE_ADMIN" />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
