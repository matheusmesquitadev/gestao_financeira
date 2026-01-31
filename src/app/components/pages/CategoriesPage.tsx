import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { useApp, Category } from '@/app/contexts/AppContext';
import { Badge } from '@/app/components/ui/badge';
import { Plus, Trash2, Pencil } from 'lucide-react';
import { CategoryModal } from '@/app/components/modals/CategoryModal';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/app/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { toast } from 'sonner';

export function CategoriesPage() {
  const { categories, deleteCategory, transactions, refreshCategories } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);

  useEffect(() => {
    refreshCategories();
  }, []);
  const [selectedTab, setSelectedTab] = useState<'all' | 'income' | 'expense'>('all');

  const filteredCategories = useMemo(() => {
    if (selectedTab === 'all') return categories;
    return categories.filter(cat => cat.type === selectedTab);
  }, [categories, selectedTab]);

  const getCategoryStats = (categoryId: string) => {
    const categoryTransactions = transactions.filter(t => t.category === categoryId);
    const total = categoryTransactions.reduce((sum, t) => sum + t.amount, 0);
    const count = categoryTransactions.length;
    return { total, count };
  };

  const handleDelete = (id: string) => {
    setCategoryToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (categoryToDelete) {
      const categoryTransactions = transactions.filter(t => t.category === categoryToDelete);
      if (categoryTransactions.length > 0) {
        toast.error('Não é possível excluir categorias com transações associadas');
        setDeleteDialogOpen(false);
        setCategoryToDelete(null);
        return;
      }

      deleteCategory(categoryToDelete);
      toast.success('Categoria excluída com sucesso!');
      setDeleteDialogOpen(false);
      setCategoryToDelete(null);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const incomeCategories = filteredCategories.filter(c => c.type === 'income');
  const expenseCategories = filteredCategories.filter(c => c.type === 'expense');

  const renderCategoryCard = (category: Category) => {
    const stats = getCategoryStats(category.id);

    return (
      <div
        key={category.id}
        className="p-6 rounded-lg border border-gray-200 dark:border-gray-800 hover:shadow-md transition-shadow"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
              style={{ backgroundColor: `${category.color}20` }}
            >
              {category.icon}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-lg">{category.name}</h3>
                <Badge
                  variant="outline"
                  className={
                    category.type === 'income'
                      ? 'border-green-500 text-green-600 dark:text-green-400'
                      : 'border-red-500 text-red-600 dark:text-red-400'
                  }
                >
                  {category.type === 'income' ? 'Receita' : 'Despesa'}
                </Badge>
              </div>
              <div className="mt-2 space-y-1">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stats.count} transações
                </p>
                <p
                  className="font-medium"
                  style={{ color: category.color }}
                >
                  Total: {formatCurrency(stats.total)}
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDelete(category.id)}
              className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Gerenciar Categorias
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Organize suas receitas e despesas em categorias
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Nova Categoria
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={selectedTab} onValueChange={(v) => setSelectedTab(v as 'all' | 'income' | 'expense')}>
        <TabsList>
          <TabsTrigger value="all">Todas ({categories.length})</TabsTrigger>
          <TabsTrigger value="income">Receitas ({incomeCategories.length})</TabsTrigger>
          <TabsTrigger value="expense">Despesas ({expenseCategories.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6 mt-6">
          {incomeCategories.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
                RECEITAS
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {incomeCategories.map(renderCategoryCard)}
              </div>
            </div>
          )}

          {expenseCategories.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
                DESPESAS
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {expenseCategories.map(renderCategoryCard)}
              </div>
            </div>
          )}

          {categories.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">
                  Nenhuma categoria criada ainda
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setIsModalOpen(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Criar primeira categoria
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="income" className="mt-6">
          {incomeCategories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {incomeCategories.map(renderCategoryCard)}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">
                  Nenhuma categoria de receita criada
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setIsModalOpen(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Criar categoria de receita
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="expense" className="mt-6">
          {expenseCategories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {expenseCategories.map(renderCategoryCard)}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">
                  Nenhuma categoria de despesa criada
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setIsModalOpen(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Criar categoria de despesa
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <CategoryModal open={isModalOpen} onClose={() => setIsModalOpen(false)} />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir categoria?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. A categoria será permanentemente removida.
              Categorias com transações associadas não podem ser excluídas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}