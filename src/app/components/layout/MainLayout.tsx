import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Sidebar, Page } from '@/app/components/layout/Sidebar';
import { Header } from '@/app/components/layout/Header';
import { TransactionModal } from '@/app/components/modals/TransactionModal';
import { Button } from '@/app/components/ui/button';
import { Plus } from 'lucide-react';

export function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);

  const getCurrentPage = (): Page => {
    const path = location.pathname.replace('/', '') as Page;
    return path || 'dashboard';
  };

  const handlePageChange = (page: Page) => {
    navigate(`/${page}`);
  };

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

  const currentPage = getCurrentPage();

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 flex-col md:flex-row">
      <Sidebar currentPage={currentPage} onPageChange={handlePageChange} />
      <div className="flex-1 flex flex-col overflow-hidden md:pt-0 pt-16">
        <Header 
          title={getPageTitle(currentPage)} 
          onProfileClick={() => navigate('/profile')}
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>

          {currentPage === 'dashboard' && (
            <Button
              onClick={() => setIsTransactionModalOpen(true)}
              className="fixed bottom-8 right-8 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-shadow p-0"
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