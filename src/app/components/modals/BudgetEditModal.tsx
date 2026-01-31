import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';
import { useApp, Budget } from '@/app/contexts/AppContext';
import { toast } from 'sonner';

interface BudgetEditModalProps {
  open: boolean;
  budget?: Budget;
  onClose: () => void;
}

export function BudgetEditModal({ open, budget, onClose }: BudgetEditModalProps) {
  const { updateBudget, categories } = useApp();
  const [loading, setLoading] = useState(false);
  const [month, setMonth] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [limit, setLimit] = useState('');

  useEffect(() => {
    if (budget) {
      setMonth(budget.month);
      setCategoryId(budget.categoryId);
      setLimit(String(budget.limit));
    }
  }, [budget, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!budget || !categoryId || !limit) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    setLoading(true);
    try {
      await updateBudget(budget.id, {
        month,
        categoryId,
        limit: Number(limit),
        categoryName: categories.find(c => c.id === categoryId)?.name || '',
        categoryColor: categories.find(c => c.id === categoryId)?.color || '',
      });
      toast.success('Orçamento atualizado com sucesso!');
      handleClose();
    } catch (err: any) {
      const message = err?.message || 'Erro ao atualizar orçamento';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setMonth('');
    setCategoryId('');
    setLimit('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Orçamento</DialogTitle>
          <DialogDescription>
            Atualize os detalhes do seu orçamento
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="month">Mês</Label>
            <Input
              id="month"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="category">Categoria *</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma categoria" />
              </SelectTrigger>
              <SelectContent>
                {categories
                  .filter(c => c.type === 'expense')
                  .map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="limit">Limite (R$) *</Label>
            <Input
              id="limit"
              type="number"
              placeholder="0.00"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              min="0"
              step="0.01"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
