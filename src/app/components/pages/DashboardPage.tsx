import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { useApp } from '@/app/contexts/AppContext';
import { useAuth } from '@/app/contexts/AuthContext';
import { Button } from '@/app/components/ui/button';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Plus,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Badge } from '@/app/components/ui/badge';
import { Alert, AlertDescription } from '@/app/components/ui/alert';

export function DashboardPage() {
  const { transactions, categories, budgets, goals, refreshBudgets, refreshGoals } = useApp();
  const { user } = useAuth();
  const [selectedMonth] = useState('2026-01');

  useEffect(() => {
    const loadData = async () => {
      await refreshBudgets(); // This fetches transactions and updates budgets
      await refreshGoals();
    };
    loadData();
  }, []);

  // Calcular resumo financeiro do mês
  const monthSummary = useMemo(() => {
    const currentMonthTransactions = transactions.filter(t =>
      t.date.startsWith(selectedMonth) &&
      t.amount > 0 &&
      !isNaN(t.amount)
    );

    const income = currentMonthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = currentMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      income,
      expenses,
      balance: income - expenses
    };
  }, [transactions, selectedMonth]);

  // Calcular despesas por categoria
  const expensesByCategory = useMemo(() => {
    try {
      const currentMonthExpenses = transactions.filter(t =>
        t &&
        t.date &&
        t.date.startsWith(selectedMonth) &&
        t.type === 'expense' &&
        t.categoryName &&
        typeof t.categoryName === 'string' &&
        t.categoryName.trim() !== '' &&
        typeof t.amount === 'number' &&
        t.amount > 0 &&
        !isNaN(t.amount)
      );

      const grouped: Record<string, { name: string; value: number; color: string }> = {};

      currentMonthExpenses.forEach(t => {
        const categoryKey = t.categoryName.trim();
        if (!grouped[categoryKey]) {
          grouped[categoryKey] = {
            name: categoryKey,
            value: 0,
            color: t.categoryColor || '#6B7280'
          };
        }
        grouped[categoryKey].value += t.amount;
      });

      const result = Object.values(grouped)
        .filter(item => item && item.value > 0)
        .sort((a, b) => (b.value || 0) - (a.value || 0));

      return result;
    } catch (error) {
      console.error('Erro ao calcular despesas por categoria:', error);
      return [];
    }
  }, [transactions, selectedMonth]);

  // Dados para gráfico de linha (últimos 6 meses)
  const monthlyData = useMemo(() => {
    const months = [];
    const currentDate = new Date('2026-01-27');

    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate);
      date.setMonth(date.getMonth() - i);
      const monthKey = date.toISOString().substring(0, 7);

      const monthTransactions = transactions.filter(t =>
        t.date.startsWith(monthKey) &&
        t.amount > 0 &&
        !isNaN(t.amount)
      );

      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      const expenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      months.push({
        month: date.toLocaleDateString('pt-BR', { month: 'short' }),
        Receitas: income,
        Despesas: expenses
      });
    }

    return months;
  }, [transactions]);

  // Últimas transações
  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
  }, [transactions]);

  // Alertas
  const alerts = useMemo(() => {
    const alerts = [];
    
    // Verificar orçamentos próximos do limite
    budgets.forEach(budget => {
      const percentage = (budget.spent / budget.limit) * 100;
      if (percentage >= 90) {
        alerts.push({
          type: 'budget',
          message: `Você está em ${percentage.toFixed(0)}% do orçamento de ${budget.categoryName}`,
          severity: percentage >= 100 ? 'danger' : 'warning'
        });
      }
    });

    // Verificar metas próximas
    goals.forEach(goal => {
      const remaining = goal.targetAmount - goal.currentAmount;
      if (remaining > 0 && remaining <= 1000) {
        alerts.push({
          type: 'goal',
          message: `Faltam R$ ${remaining.toFixed(2)} para sua meta de ${goal.name}`,
          severity: 'info'
        });
      }
    });

    return alerts;
  }, [budgets, goals]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short'
    });
  };

  return (
    <div className="space-y-6">
      {/* Resumo Financeiro */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Receitas</CardTitle>
            <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(monthSummary.income)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Janeiro 2026
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Despesas</CardTitle>
            <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {formatCurrency(monthSummary.expenses)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Janeiro 2026
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo do Mês</CardTitle>
            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
              <Wallet className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${
              monthSummary.balance >= 0 
                ? 'text-blue-600 dark:text-blue-400' 
                : 'text-red-600 dark:text-red-400'
            }`}>
              {formatCurrency(monthSummary.balance)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {monthSummary.balance >= 0 ? 'Saldo positivo' : 'Saldo negativo'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Alertas */}
      {alerts.length > 0 && (
        <div className="space-y-3">
          {alerts.map((alert, index) => (
            <Alert 
              key={index}
              className={
                alert.severity === 'danger' 
                  ? 'border-red-500 dark:border-red-400' 
                  : alert.severity === 'warning'
                  ? 'border-yellow-500 dark:border-yellow-400'
                  : 'border-blue-500 dark:border-blue-400'
              }
            >
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{alert.message}</AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Pizza - Despesas por Categoria */}
        <Card>
          <CardHeader>
            <CardTitle>Despesas por Categoria</CardTitle>
          </CardHeader>
          <CardContent>
            {expensesByCategory.length > 0 && expensesByCategory.some(cat => cat.value > 0) ? (
              <div className="space-y-4">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expensesByCategory.filter(cat => cat.value > 0)}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => {
                          if (!name || typeof percent !== 'number' || isNaN(percent)) return '';
                          return `${name} ${(percent * 100).toFixed(0)}%`;
                        }}
                        outerRadius={70}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {expensesByCategory.filter(cat => cat.value > 0).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color || '#6B7280'} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(Number(value) || 0)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                  {expensesByCategory.filter(cat => cat.value > 0).map((category, index) => (
                    <div key={index} className="flex items-center gap-2 text-xs">
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: category.color || '#6B7280' }}
                      />
                      <span className="truncate">
                        {category.name || 'Categoria'}: {formatCurrency(category.value || 0)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-500">
                Nenhuma despesa registrada este mês
              </div>
            )}
          </CardContent>
        </Card>

        {/* Gráfico de Linha - Evolução */}
        <Card>
          <CardHeader>
            <CardTitle>Evolução - Últimos 6 Meses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" />
                  <XAxis 
                    dataKey="month" 
                    className="text-xs"
                    tick={{ fill: 'currentColor' }}
                  />
                  <YAxis 
                    className="text-xs"
                    tick={{ fill: 'currentColor' }}
                    tickFormatter={(value) => `R$ ${value}`}
                  />
                  <Tooltip 
                    formatter={(value) => formatCurrency(value as number)}
                    contentStyle={{ 
                      backgroundColor: 'var(--background)',
                      border: '1px solid var(--border)'
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="Receitas" 
                    stroke="#10B981" 
                    strokeWidth={2}
                    dot={{ fill: '#10B981' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Despesas" 
                    stroke="#EF4444" 
                    strokeWidth={2}
                    dot={{ fill: '#EF4444' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Últimas Transações */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Últimas Transações</CardTitle>
          <Button size="sm" variant="outline">
            Ver todas
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentTransactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                    style={{ backgroundColor: `${transaction.categoryColor}20` }}
                  >
                    {transaction.categoryIcon}
                  </div>
                  <div>
                    <p className="font-medium">{transaction.description}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                      <span>{transaction.categoryName}</span>
                      <span>•</span>
                      <span>{formatDate(transaction.date)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`text-right font-medium ${
                    transaction.type === 'income' 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {transaction.type === 'income' ? '+' : '-'} {formatCurrency(transaction.amount)}
                  </div>
                  {transaction.type === 'income' ? (
                    <ArrowUpRight className="w-4 h-4 text-green-600 dark:text-green-400" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4 text-red-600 dark:text-red-400" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}