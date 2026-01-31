import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { useApp, Budget } from '@/app/contexts/AppContext';
import { Progress } from '@/app/components/ui/progress';
import { Badge } from '@/app/components/ui/badge';
import { Plus, AlertCircle, CheckCircle, TrendingUp, Edit, Trash2 } from 'lucide-react';
import { BudgetModal } from '@/app/components/modals/BudgetModal';
import { BudgetEditModal } from '@/app/components/modals/BudgetEditModal';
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
import { toast } from 'sonner';

export function BudgetsPage() {
  const { budgets, categories, deleteBudget, refreshBudgets, refreshCategories, refreshTransactions } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | undefined>();

  useEffect(() => {
    const loadData = async () => {
      await refreshTransactions();
      await refreshBudgets();
      await refreshCategories();
    };
    loadData();
  }, []);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deletingBudgetId, setDeletingBudgetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const expenseCategories = categories.filter(c => c.type === 'expense');

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-red-600';
    if (percentage >= 90) return 'bg-yellow-500';
    if (percentage >= 75) return 'bg-blue-500';
    return 'bg-green-600';
  };

  const getStatusBadge = (percentage: number) => {
    if (percentage >= 100) {
      return (
        <Badge variant="outline" className="border-red-500 text-red-600 dark:text-red-400">
          <AlertCircle className="w-3 h-3 mr-1" />
          Ultrapassado
        </Badge>
      );
    }
    if (percentage >= 90) {
      return (
        <Badge variant="outline" className="border-yellow-500 text-yellow-600 dark:text-yellow-400">
          <AlertCircle className="w-3 h-3 mr-1" />
          Atenção
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="border-green-500 text-green-600 dark:text-green-400">
        <CheckCircle className="w-3 h-3 mr-1" />
        No controle
      </Badge>
    );
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Orçamentos
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Defina limites de gastos por categoria
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Novo Orçamento
        </Button>
      </div>

      {/* Lista de Orçamentos */}
      {budgets.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Nenhum orçamento definido
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">
              Crie orçamentos para controlar seus gastos por categoria
            </p>
            <Button variant="outline" onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Criar primeiro orçamento
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {budgets.map((budget) => {
            const percentage = (budget.spent / budget.limit) * 100;
            const remaining = budget.limit - budget.spent;

            return (
              <Card key={budget.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Header do Card */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: `${budget.categoryColor}20` }}
                        >
                          <span className="text-2xl">
                            {categories.find(c => c.id === budget.categoryId)?.icon || '💰'}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-lg">{budget.categoryName}</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {formatMonth(budget.month)}
                          </p>
                        </div>
                      </div>
                      {getStatusBadge(percentage)}
                    </div>

                    {/* Barra de Progresso */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">
                          {formatCurrency(budget.spent)} de {formatCurrency(budget.limit)}
                        </span>
                        <span className="font-medium" style={{ color: budget.categoryColor }}>
                          {percentage.toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full transition-all ${getProgressColor(percentage)}`}
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className={`font-medium ${
                          remaining >= 0 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-red-600 dark:text-red-400'
                        }`}>
                          {remaining >= 0 ? 'Restante:' : 'Excedido:'} {formatCurrency(Math.abs(remaining))}
                        </span>
                      </div>

                      {/* Botões de Ação */}
                      <div className="flex gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingBudget(budget);
                            setIsEditModalOpen(true);
                          }}
                          className="flex-1"
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Editar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeletingBudgetId(budget.id)}
                          className="flex-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          Deletar
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal de Criar Orçamento */}
      <BudgetModal open={isModalOpen} onClose={() => setIsModalOpen(false)} />

      {/* Modal de Editar Orçamento */}
      <BudgetEditModal 
        open={isEditModalOpen} 
        budget={editingBudget}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingBudget(undefined);
        }} 
      />

      {/* Dialog de Confirmação de Exclusão */}
      <AlertDialog open={!!deletingBudgetId} onOpenChange={(open) => {
        if (!open) setDeletingBudgetId(null);
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar Orçamento?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O orçamento será removido permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!deletingBudgetId) return;
                setIsDeleting(true);
                try {
                  await deleteBudget(deletingBudgetId);
                  toast.success('Orçamento deletado com sucesso!');
                  setDeletingBudgetId(null);
                } catch (err: any) {
                  toast.error(err?.message || 'Erro ao deletar orçamento');
                } finally {
                  setIsDeleting(false);
                }
              }}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? 'Deletando...' : 'Deletar'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}