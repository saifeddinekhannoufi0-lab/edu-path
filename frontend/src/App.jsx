// frontend/src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import './styles/global.css';

import AuthPage from './pages/AuthPage';
import Workspace from './pages/Workspace';
import AdminDashboard from './pages/AdminDashboard';
import Settings from './pages/Settings';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/auth" />;
  return children;
};

const App = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Navigate to="/auth" />} />
                <Route path="/auth" element={<AuthPage />} />

                <Route path="/workspace" element={
                  <ProtectedRoute><Workspace /></ProtectedRoute>
                } />

                <Route path="/settings" element={
                  <ProtectedRoute><Settings /></ProtectedRoute>
                } />

                <Route path="/admin" element={
                  <ProtectedRoute><AdminDashboard /></ProtectedRoute>
                } />
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;