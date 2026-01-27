import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { useApp } from '@/app/contexts/AppContext';
import { Badge } from '@/app/components/ui/badge';
import { Plus, Target, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { toast } from 'sonner';

export function GoalsPage() {
  const { goals, addGoal, updateGoal } = useApp();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [contributionAmount, setContributionAmount] = useState('');

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !targetAmount || !deadline) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    addGoal({
      name,
      targetAmount: parseFloat(targetAmount),
      currentAmount: currentAmount ? parseFloat(currentAmount) : 0,
      deadline,
      visibility: 'personal'
    });

    toast.success('Meta criada com sucesso!');
    setName('');
    setTargetAmount('');
    setCurrentAmount('');
    setDeadline('');
    setIsCreateModalOpen(false);
  };

  const handleUpdateProgress = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedGoalId || !contributionAmount) {
      toast.error('Digite um valor para adicionar');
      return;
    }

    const goal = goals.find(g => g.id === selectedGoalId);
    if (!goal) return;

    const newAmount = goal.currentAmount + parseFloat(contributionAmount);
    const completed = newAmount >= goal.targetAmount;

    updateGoal(selectedGoalId, {
      currentAmount: newAmount,
      completed
    });

    if (completed) {
      toast.success('🎉 Parabéns! Meta atingida!');
    } else {
      toast.success('Progresso atualizado com sucesso!');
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

                          {/* Botão */}
                          <Button 
                            className="w-full" 
                            size="sm"
                            onClick={() => openUpdateModal(goal.id)}
                          >
                            <TrendingUp className="w-4 h-4 mr-2" />
                            Adicionar Valor
                          </Button>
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
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Criar Nova Meta</DialogTitle>
            <DialogDescription>
              Defina um objetivo financeiro e acompanhe seu progresso
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="goalName">Nome da Meta</Label>
                <Input
                  id="goalName"
                  placeholder="Ex: Comprar Notebook"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="targetAmount">Valor Alvo (R$)</Label>
                <Input
                  id="targetAmount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="currentAmount">Valor Atual (R$) - Opcional</Label>
                <Input
                  id="currentAmount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={currentAmount}
                  onChange={(e) => setCurrentAmount(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deadline">Prazo</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">Criar Meta</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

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
    </div>
  );
}