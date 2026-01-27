import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  Tag, 
  Users, 
  PiggyBank, 
  Target,
  User,
  Wallet,
  Moon,
  Sun,
  Menu,
  X
} from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { useApp } from '@/app/contexts/AppContext';
import { cn } from '@/app/components/ui/utils';

export type Page = 'dashboard' | 'transactions' | 'categories' | 'groups' | 'budgets' | 'goals' | 'profile';

interface SidebarProps {
  currentPage: Page;
  onPageChange: (page: Page) => void;
}

const menuItems = [
  { id: 'dashboard' as Page, label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions' as Page, label: 'Transações', icon: Receipt },
  { id: 'categories' as Page, label: 'Categorias', icon: Tag },
  { id: 'groups' as Page, label: 'Grupos', icon: Users },
  { id: 'budgets' as Page, label: 'Orçamentos', icon: PiggyBank },
  { id: 'goals' as Page, label: 'Metas', icon: Target },
  { id: 'profile' as Page, label: 'Perfil', icon: User },
];

function SidebarContent({ currentPage, onPageChange }: SidebarProps) {
  const { theme, toggleTheme } = useApp();

  return (
    <>
      {/* Logo */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Wallet className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-lg">FinanceApp</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Gestão Financeira</p>
          </div>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              )}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Theme Toggle */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        <Button
          variant="outline"
          className="w-full justify-start"
          onClick={toggleTheme}
        >
          {theme === 'light' ? (
            <>
              <Moon className="w-4 h-4 mr-2 flex-shrink-0" />
              <span className="truncate">Modo Escuro</span>
            </>
          ) : (
            <>
              <Sun className="w-4 h-4 mr-2 flex-shrink-0" />
              <span className="truncate">Modo Claro</span>
            </>
          )}
        </Button>
      </div>
    </>
  );
}

export function Sidebar({ currentPage, onPageChange }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex-col h-screen flex-shrink-0">
        <SidebarContent currentPage={currentPage} onPageChange={onPageChange} />
      </aside>

      {/* Mobile Menu Button */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 p-4 z-40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-bold text-base">FinanceApp</h1>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/50 z-30 md:hidden"
            onClick={() => setIsOpen(false)}
          />
          {/* Drawer Content */}
          <div className="fixed left-0 top-0 bottom-0 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 z-40 flex flex-col md:hidden overflow-y-auto pt-16">
            <div onClick={() => setIsOpen(false)}>
              <SidebarContent currentPage={currentPage} onPageChange={onPageChange} />
            </div>
          </div>
        </>
      )}
    </>
  );
}
