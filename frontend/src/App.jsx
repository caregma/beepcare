import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './styles/App.css';

// Pages
import StaffLogin from './pages/StaffLogin';
import StaffProfile from './pages/StaffProfile';
import StaffDashboard from './pages/StaffDashboard';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';

// Protected Route component
function ProtectedRoute({ children, isAdmin = false }) {
  const token = localStorage.getItem('token');
  const isAdminUser = localStorage.getItem('isAdmin') === 'true';

  if (!token) {
    return <Navigate to={isAdmin ? '/admin/login' : '/staff/login'} />;
  }

  if (isAdmin && !isAdminUser) {
    return <Navigate to="/staff/dashboard" />;
  }

  if (!isAdmin && isAdminUser) {
    return <Navigate to="/admin/dashboard" />;
  }

  return children;
}

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Staff Routes */}
        <Route path="/staff/login" element={<StaffLogin />} />
        <Route
          path="/staff/profile"
          element={
            <ProtectedRoute>
              <StaffProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/dashboard"
          element={
            <ProtectedRoute>
              <StaffDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute isAdmin={true}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/staff/login" />} />
        <Route path="*" element={<Navigate to="/staff/login" />} />
      </Routes>
    </Router>
  );
}
