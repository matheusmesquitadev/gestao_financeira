import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeContextProvider } from '@/app/contexts/ThemeContext';
import { AuthProvider } from '@/app/contexts/AuthContext';
import { AppProvider } from '@/app/contexts/AppContext';
import { LoginPage } from '@/app/components/auth/LoginPage';
import { RegisterPage } from '@/app/components/auth/RegisterPage';
import { RecoveryPage } from '@/app/components/auth/RecoveryPage';
import { ProtectedRoute } from '@/app/components/routes/ProtectedRoute';
import { PublicRoute } from '@/app/components/routes/PublicRoute';
import { MainLayout } from '@/app/components/layout/MainLayout';
import { DashboardPage } from '@/app/components/pages/DashboardPage';
import { TransactionsPage } from '@/app/components/pages/TransactionsPage';
import { CategoriesPage } from '@/app/components/pages/CategoriesPage';
import { GroupsPage } from '@/app/components/pages/GroupsPage';
import { BudgetsPage } from '@/app/components/pages/BudgetsPage';
import { GoalsPage } from '@/app/components/pages/GoalsPage';
import { ProfilePage } from '@/app/components/pages/ProfilePage';
import { Toaster } from '@/app/components/ui/sonner';

export default function App() {
  return (
    <ThemeContextProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppProvider>
          <Routes>
            {/* Rotas Públicas */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <RegisterPage />
                </PublicRoute>
              }
            />
            <Route
              path="/recovery"
              element={
                <PublicRoute>
                  <RecoveryPage />
                </PublicRoute>
              }
            />

            {/* Rotas Protegidas */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="transactions" element={<TransactionsPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="groups" element={<GroupsPage />} />
              <Route path="budgets" element={<BudgetsPage />} />
              <Route path="goals" element={<GoalsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Rota 404 */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          <Toaster />
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
    </ThemeContextProvider>
  );
}