import React, { useState } from 'react';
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
import { useApp } from '@/app/contexts/AppContext';
import { toast } from 'sonner';

interface AddMembroGrupoModalProps {
  open: boolean;
  grupoId?: string;
  onClose: () => void;
}

export function AddMembroGrupoModal({ open, grupoId, onClose }: AddMembroGrupoModalProps) {
  const { addMembroGrupo } = useApp();
  const [loading, setLoading] = useState(false);
  const [usuarioId, setUsuarioId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!usuarioId) {
      toast.error('Digite o ID do usuário');
      return;
    }

    if (!grupoId) {
      toast.error('Grupo não selecionado');
      return;
    }

    setLoading(true);
    try {
      await addMembroGrupo(grupoId, Number(usuarioId));
      toast.success('Membro adicionado com sucesso!');
      handleClose();
    } catch (err: any) {
      const message = err?.message || 'Erro ao adicionar membro';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setUsuarioId('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Adicionar Membro</DialogTitle>
          <DialogDescription>
            Adicione um novo membro ao grupo
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="usuarioId">ID do Usuário *</Label>
            <Input
              id="usuarioId"
              type="number"
              placeholder="ex: 1"
              value={usuarioId}
              onChange={(e) => setUsuarioId(e.target.value)}
              disabled={loading}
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
            <Button
              type="submit"
              disabled={loading}
            >
              {loading ? 'Adicionando...' : 'Adicionar Membro'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
