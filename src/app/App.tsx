import React, { useState } from 'react';
import { AuthProvider, useAuth } from '@/app/contexts/AuthContext';
import { AppProvider } from '@/app/contexts/AppContext';
import { LoginPage } from '@/app/components/auth/LoginPage';
import { RegisterPage } from '@/app/components/auth/RegisterPage';
import { RecoveryPage } from '@/app/components/auth/RecoveryPage';
import { Sidebar, Page } from '@/app/components/layout/Sidebar';
import { Header } from '@/app/components/layout/Header';
import { DashboardPage } from '@/app/components/pages/DashboardPage';
import { TransactionsPage } from '@/app/components/pages/TransactionsPage';
import { CategoriesPage } from '@/app/components/pages/CategoriesPage';
import { GroupsPage } from '@/app/components/pages/GroupsPage';
import { BudgetsPage } from '@/app/components/pages/BudgetsPage';
import { GoalsPage } from '@/app/components/pages/GoalsPage';
import { ProfilePage } from '@/app/components/pages/ProfilePage';
import { TransactionModal } from '@/app/components/modals/TransactionModal';
import { Toaster } from '@/app/components/ui/sonner';
import { Button } from '@/app/components/ui/button';
import { Plus } from 'lucide-react';

type AuthPage = 'login' | 'register' | 'recovery';

function AuthFlow() {
  const [authPage, setAuthPage] = useState<AuthPage>('login');

  if (authPage === 'register') {
    return <RegisterPage onSwitchToLogin={() => setAuthPage('login')} />;
  }

  if (authPage === 'recovery') {
    return <RecoveryPage onSwitchToLogin={() => setAuthPage('login')} />;
  }

  return (
    <LoginPage
      onSwitchToRegister={() => setAuthPage('register')}
      onSwitchToRecovery={() => setAuthPage('recovery')}
    />
  );
}

function MainApp() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);

  const getPageTitle = (page: Page): string => {
    const titles: Record<Page, string> = {
      dashboard: 'Dashboard',
      transactions: 'Transações',
      categories: 'Categorias',
      groups: 'Grupos',
      budgets: 'Orçamentos',
      goals: 'Metas',
      profile: 'Perfil'
    };
    return titles[page];
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'transactions':
        return <TransactionsPage />;
      case 'categories':
        return <CategoriesPage />;
      case 'groups':
        return <GroupsPage />;
      case 'budgets':
        return <BudgetsPage />;
      case 'goals':
        return <GoalsPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 flex-col md:flex-row">
      <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} />
      <div className="flex-1 flex flex-col overflow-hidden md:pt-0 pt-16">
        <Header 
          title={getPageTitle(currentPage)} 
          onProfileClick={() => setCurrentPage('profile')}
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          <div className="max-w-7xl mx-auto">
            {renderPage()}
          </div>

          {/* Botão Flutuante para Nova Transação */}
          {currentPage === 'dashboard' && (
            <Button
              onClick={() => setIsTransactionModalOpen(true)}
              className="fixed bottom-8 right-8 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-shadow p-0 md:bottom-8 md:right-8"
              size="icon"
            >
              <Plus className="w-6 h-6" />
            </Button>
          )}
        </main>
      </div>

      <TransactionModal 
        open={isTransactionModalOpen} 
        onClose={() => setIsTransactionModalOpen(false)} 
      />
    </div>
  );
}

function AppContent() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <AuthFlow />;
  }

  return <MainApp />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AppContent />
        <Toaster />
      </AppProvider>
    </AuthProvider>
  );
}