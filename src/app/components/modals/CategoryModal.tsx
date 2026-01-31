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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { useApp, TransactionType } from '@/app/contexts/AppContext';
import { toast } from 'sonner';

interface CategoryModalProps {
  open: boolean;
  onClose: () => void;
}

const emojiOptions = [
  '💰', '💵', '💳', '💼', '🏦',
  '🍔', '🍕', '🍜', '☕', '🛒',
  '🚗', '🚕', '🚌', '✈️', '🚲',
  '🎮', '🎬', '🎵', '📚', '🎨',
  '🏥', '💊', '🏃', '⚽', '🧘',
  '🏠', '🛋️', '💡', '🔧', '🧹',
  '👔', '👗', '👟', '💄', '💍',
  '📱', '💻', '📷', '🖥️', '⌨️',
  '🎓', '📖', '✏️', '📝', '🎯',
  '🎁', '🎉', '🎂', '🎈', '💝',
];

const colorOptions = [
  { name: 'Vermelho', value: '#EF4444' },
  { name: 'Laranja', value: '#F97316' },
  { name: 'Amarelo', value: '#F59E0B' },
  { name: 'Verde', value: '#10B981' },
  { name: 'Verde Escuro', value: '#059669' },
  { name: 'Azul', value: '#3B82F6' },
  { name: 'Azul Escuro', value: '#2563EB' },
  { name: 'Roxo', value: '#8B5CF6' },
  { name: 'Rosa', value: '#EC4899' },
  { name: 'Cinza', value: '#6B7280' },
];

export function CategoryModal({ open, onClose }: CategoryModalProps) {
  const { addCategory, groups } = useApp();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [icon, setIcon] = useState('💰');
  const [color, setColor] = useState('#EF4444');
  const [visibility, setVisibility] = useState<'personal' | 'group'>('personal');
  const [groupId, setGroupId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name) {
      toast.error('Digite um nome para a categoria');
      return;
    }

    setLoading(true);
    try {
      await addCategory({
        name,
        type,
        icon,
        color,
        visibility,
        groupId: visibility === 'group' ? groupId : undefined
      });
      toast.success('Categoria criada com sucesso!');
      handleClose();
    } catch (err: any) {
      const message = err?.message || 'Erro ao criar categoria';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setName('');
    setType('expense');
    setIcon('💰');
    setColor('#EF4444');
    setVisibility('personal');
    setGroupId('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Nova Categoria</DialogTitle>
          <DialogDescription>
            Crie uma nova categoria para organizar suas transações
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome da Categoria</Label>
              <Input
                id="name"
                placeholder="Ex: Alimentação"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <Tabs value={type} onValueChange={(v) => setType(v as TransactionType)}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="income" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
                  Receita
                </TabsTrigger>
                <TabsTrigger value="expense" className="data-[state=active]:bg-red-600 data-[state=active]:text-white">
                  Despesa
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="space-y-2">
              <Label>Ícone</Label>
              <div className="grid grid-cols-10 gap-2 p-4 border rounded-lg max-h-48 overflow-y-auto">
                {emojiOptions.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setIcon(emoji)}
                    className={`text-2xl p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
                      icon === emoji ? 'bg-blue-100 dark:bg-blue-900' : ''
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              <div className="text-center">
                <span className="text-4xl">{icon}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="color">Cor</Label>
              <Select value={color} onValueChange={setColor}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {colorOptions.map((colorOption) => (
                    <SelectItem key={colorOption.value} value={colorOption.value}>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: colorOption.value }}
                        />
                        <span>{colorOption.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="text-sm text-gray-500">Cor selecionada</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="visibility">Visualização</Label>
              <Select value={visibility} onValueChange={(v) => setVisibility(v as 'personal' | 'group')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">Pessoal</SelectItem>
                  {groups.length > 0 && <SelectItem value="group">Grupo</SelectItem>}
                </SelectContent>
              </Select>
            </div>

            {visibility === 'group' && groups.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="group">Grupo</Label>
                <Select value={groupId} onValueChange={setGroupId} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um grupo" />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map((group) => (
                      <SelectItem key={group.id} value={group.id}>
                        {group.icon} {group.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Criar Categoria'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
