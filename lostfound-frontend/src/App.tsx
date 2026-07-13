import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';

// Layouts
import AppLayout from './components/layouts/AppLayout';
import ProtectedRoute from './components/layouts/ProtectedRoute';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import OAuth2CallbackPage from './pages/auth/OAuth2CallbackPage';

// App pages
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

// Lost items
import LostItemsPage from './pages/lostItems/LostItemsPage';
import LostItemFormPage from './pages/lostItems/LostItemFormPage';
import LostItemDetailPage from './pages/lostItems/LostItemDetailPage';

// Found items
import FoundItemsPage from './pages/foundItems/FoundItemsPage';
import FoundItemFormPage from './pages/foundItems/FoundItemFormPage';
import FoundItemDetailPage from './pages/foundItems/FoundItemDetailPage';

// Claims
import ClaimsPage from './pages/claims/ClaimsPage';
import SubmitClaimPage from './pages/claims/SubmitClaimPage';

// Admin
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminClaimsPage from './pages/admin/AdminClaimsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/oauth2/callback" element={<OAuth2CallbackPage />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />

              {/* Lost Items */}
              <Route path="/lost-items" element={<LostItemsPage />} />
              <Route path="/lost-items/new" element={<LostItemFormPage />} />
              <Route path="/lost-items/:id" element={<LostItemDetailPage />} />
              <Route path="/lost-items/:id/edit" element={<LostItemFormPage />} />

              {/* Found Items */}
              <Route path="/found-items" element={<FoundItemsPage />} />
              <Route path="/found-items/new" element={<FoundItemFormPage />} />
              <Route path="/found-items/:id" element={<FoundItemDetailPage />} />
              <Route path="/found-items/:id/edit" element={<FoundItemFormPage />} />

              {/* Claims */}
              <Route path="/claims" element={<ClaimsPage />} />
              <Route path="/claims/new" element={<SubmitClaimPage />} />

              {/* Admin-only routes */}
              <Route element={<ProtectedRoute requireAdmin />}>
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/claims" element={<AdminClaimsPage />} />
              </Route>
            </Route>
          </Route>

          {/* Redirects */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
