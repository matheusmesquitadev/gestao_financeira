import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { useApp, Goal } from '@/app/contexts/AppContext';
import { Badge } from '@/app/components/ui/badge';
import { Plus, Target, CheckCircle2, Clock, TrendingUp, Edit, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog';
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
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { GoalModal } from '@/app/components/modals/GoalModal';
import { GoalEditModal } from '@/app/components/modals/GoalEditModal';
import { toast } from 'sonner';

export function GoalsPage() {
  const { goals, updateGoal, deleteGoal, refreshGoals } = useApp();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | undefined>();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [deletingGoalId, setDeletingGoalId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [contributionAmount, setContributionAmount] = useState('');

  useEffect(() => {
    refreshGoals();
  }, []);

  const handleUpdateProgress = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedGoalId || !contributionAmount) {
      toast.error('Digite um valor para adicionar');
      return;
    }

    const goal = goals.find(g => g.id === selectedGoalId);
    if (!goal) return;

    const newAmount = goal.currentAmount + parseFloat(contributionAmount);
    const completed = newAmount >= goal.targetAmount;

    try {
      await updateGoal(selectedGoalId, {
        currentAmount: newAmount,
        completed
      });

      if (completed) {
        toast.success('🎉 Parabéns! Meta atingida!');
      } else {
        toast.success('Progresso atualizado com sucesso!');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Erro ao atualizar meta');
    }

    setContributionAmount('');
    setSelectedGoalId(null);
    setIsUpdateModalOpen(false);
  };

  const openUpdateModal = (goalId: string) => {
    setSelectedGoalId(goalId);
    setIsUpdateModalOpen(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const getDaysRemaining = (deadline: string) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const activeGoals = goals.filter(g => !g.completed);
  const completedGoals = goals.filter(g => g.completed);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Metas Financeiras
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Defina e acompanhe seus objetivos financeiros
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Nova Meta
        </Button>
      </div>

      {/* Metas Ativas */}
      {activeGoals.length === 0 && completedGoals.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Target className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Nenhuma meta criada ainda
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">
              Defina metas financeiras e acompanhe seu progresso
            </p>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Criar primeira meta
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {activeGoals.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase">
                Metas em Andamento
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeGoals.map((goal) => {
                  const percentage = (goal.currentAmount / goal.targetAmount) * 100;
                  const remaining = goal.targetAmount - goal.currentAmount;
                  const daysRemaining = getDaysRemaining(goal.deadline);

                  return (
                    <Card key={goal.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="space-y-4">
                          {/* Header */}
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                                <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                              </div>
                              <div>
                                <h4 className="font-semibold text-lg">{goal.name}</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {daysRemaining > 0 
                                    ? `${daysRemaining} dias restantes` 
                                    : daysRemaining === 0 
                                    ? 'Prazo hoje!' 
                                    : `${Math.abs(daysRemaining)} dias atrasado`
                                  }
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Progresso */}
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">
                                {formatCurrency(goal.currentAmount)}
                              </span>
                              <span className="font-medium text-blue-600 dark:text-blue-400">
                                {percentage.toFixed(0)}%
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-3">
                              <div
                                className="h-3 bg-blue-600 rounded-full transition-all"
                                style={{ width: `${Math.min(percentage, 100)}%` }}
                              />
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500 dark:text-gray-400">
                                Meta: {formatCurrency(goal.targetAmount)}
                              </span>
                              <span className="font-medium text-gray-700 dark:text-gray-300">
                                Faltam: {formatCurrency(remaining)}
                              </span>
                            </div>
                          </div>

                          {/* Prazo */}
                          <div className="pt-2 border-t border-gray-200 dark:border-gray-800">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Prazo: {formatDate(goal.deadline)}
                            </p>
                          </div>

                          {/* Botões de Ação */}
                          <div className="flex gap-2 pt-2">
                            <Button 
                              className="flex-1" 
                              size="sm"
                              onClick={() => openUpdateModal(goal.id)}
                            >
                              <TrendingUp className="w-4 h-4 mr-2" />
                              Adicionar Valor
                            </Button>
                            <Button 
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingGoal(goal);
                                setIsEditModalOpen(true);
                              }}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="outline"
                              size="sm"
                              onClick={() => setDeletingGoalId(goal.id)}
                              className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Metas Concluídas */}
          {completedGoals.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase">
                Metas Concluídas
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {completedGoals.map((goal) => (
                  <Card key={goal.id} className="border-green-200 dark:border-green-800">
                    <CardContent className="p-6">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                              <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-lg">{goal.name}</h4>
                              <p className="text-sm text-green-600 dark:text-green-400">
                                Meta atingida! 🎉
                              </p>
                            </div>
                          </div>
                          <Badge className="bg-green-600 text-white">
                            Concluída
                          </Badge>
                        </div>
                        <div className="pt-2 border-t border-gray-200 dark:border-gray-800">
                          <p className="text-sm">
                            Valor alcançado: <span className="font-medium">{formatCurrency(goal.currentAmount)}</span>
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal de Criar Meta */}
      <GoalModal open={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />

      {/* Modal de Editar Meta */}
      <GoalEditModal 
        open={isEditModalOpen} 
        goal={editingGoal}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingGoal(undefined);
        }} 
      />

      {/* Modal de Atualizar Progresso */}
      <Dialog open={isUpdateModalOpen} onOpenChange={setIsUpdateModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Atualizar Progresso</DialogTitle>
            <DialogDescription>
              Adicione um valor à sua meta
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateProgress}>
            <div className="space-y-4 py-4">
              {selectedGoalId && (
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-sm font-medium">
                    {goals.find(g => g.id === selectedGoalId)?.name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Atual: {formatCurrency(goals.find(g => g.id === selectedGoalId)?.currentAmount || 0)}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="contribution">Valor a Adicionar (R$)</Label>
                <Input
                  id="contribution"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={contributionAmount}
                  onChange={(e) => setContributionAmount(e.target.value)}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsUpdateModalOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">Adicionar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog de Confirmação de Exclusão */}
      <AlertDialog open={!!deletingGoalId} onOpenChange={(open) => {
        if (!open) setDeletingGoalId(null);
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar Meta?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. A meta será removida permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!deletingGoalId) return;
                setIsDeleting(true);
                try {
                  await deleteGoal(deletingGoalId);
                  toast.success('Meta deletada com sucesso!');
                  setDeletingGoalId(null);
                } catch (err: any) {
                  toast.error(err?.message || 'Erro ao deletar meta');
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