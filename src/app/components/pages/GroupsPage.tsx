import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { useApp, Group } from '@/app/contexts/AppContext';
import { Badge } from '@/app/components/ui/badge';
import { Plus, Users, Crown, Eye, Edit, Trash2 } from 'lucide-react';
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
import { GroupModal } from '@/app/components/modals/GroupModal';
import { GroupEditModal } from '@/app/components/modals/GroupEditModal';
import { AddMembroGrupoModal } from '@/app/components/modals/AddMembroGrupoModal';
import { toast } from 'sonner';

export function GroupsPage() {
  const { groups, deleteGroup, refreshGroups } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | undefined>();

  useEffect(() => {
    refreshGroups();
  }, []);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedGroupForMembro, setSelectedGroupForMembro] = useState<string | undefined>();
  const [isAddMembroModalOpen, setIsAddMembroModalOpen] = useState(false);
  const [deletingGroupId, setDeletingGroupId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const getRoleIcon = (role: 'admin' | 'member' | 'viewer') => {
    switch (role) {
      case 'admin':
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case 'viewer':
        return <Eye className="w-4 h-4 text-gray-500" />;
      default:
        return null;
    }
  };

  const getRoleLabel = (role: 'admin' | 'member' | 'viewer') => {
    const labels = {
      admin: 'Administrador',
      member: 'Membro',
      viewer: 'Visualizador'
    };
    return labels[role];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Grupos Compartilhados
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Gerencie finanças com família, casal ou empresa
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Novo Grupo
        </Button>
      </div>

      {/* Lista de Grupos */}
      {groups.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Nenhum grupo criado ainda
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">
              Crie grupos para compartilhar finanças com outras pessoas
            </p>
            <Button variant="outline" onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Criar primeiro grupo
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {groups.map((group) => (
            <Card key={group.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center text-2xl">
                    {group.icon}
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-xl">{group.name}</CardTitle>
                    {group.description && (
                      <CardDescription className="mt-1">
                        {group.description}
                      </CardDescription>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Membros</span>
                    <Badge variant="outline">{group.members.length}</Badge>
                  </div>
                  <div className="space-y-2">
                    {group.members.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-800"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-medium">
                            {member.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{member.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {member.email}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {getRoleIcon(member.role)}
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {getRoleLabel(member.role)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    size="sm"
                    onClick={() => {
                      setSelectedGroupForMembro(group.id);
                      setIsAddMembroModalOpen(true);
                    }}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Adicionar Membro
                  </Button>

                  {/* Botões de Ação */}
                  <div className="flex gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingGroup(group);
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
                      onClick={() => setDeletingGroupId(group.id)}
                      className="flex-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Deletar
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal de Criar Grupo */}
      <GroupModal open={isModalOpen} onClose={() => setIsModalOpen(false)} />

      {/* Modal de Editar Grupo */}
      <GroupEditModal 
        open={isEditModalOpen} 
        group={editingGroup}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingGroup(undefined);
        }} 
      />

      {/* Dialog de Confirmação de Exclusão */}
      <AlertDialog open={!!deletingGroupId} onOpenChange={(open) => {
        if (!open) setDeletingGroupId(null);
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar Grupo?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O grupo será removido permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!deletingGroupId) return;
                setIsDeleting(true);
                try {
                  await deleteGroup(deletingGroupId);
                  toast.success('Grupo deletado com sucesso!');
                  setDeletingGroupId(null);
                } catch (err: any) {
                  toast.error(err?.message || 'Erro ao deletar grupo');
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

      <GroupModal open={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <GroupEditModal open={isEditModalOpen} group={editingGroup} onClose={() => setIsEditModalOpen(false)} />
      <AddMembroGrupoModal 
        open={isAddMembroModalOpen} 
        grupoId={selectedGroupForMembro}
        onClose={() => setIsAddMembroModalOpen(false)} 
      />
    </div>
  );
}