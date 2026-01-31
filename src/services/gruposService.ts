import { api } from './api';

export interface Grupo {
  id: number;
  nome: string;
  descricao?: string;
  proprietarioId: number;
  criadoEm?: string;
  membros?: any[];
}

export interface CreateGrupoDto {
  nome: string;
  descricao?: string;
  // proprietarioId será definido pelo backend automaticamente
}

export const gruposService = {
  async create(data: CreateGrupoDto): Promise<Grupo> {
    return api.post<Grupo>('/grupos', data);
  },

  async list(): Promise<Grupo[]> {
    return api.get<Grupo[]>('/grupos');
  },

  async getById(id: number): Promise<Grupo> {
    return api.get<Grupo>(`/grupos/${id}`);
  },

  async update(id: number, data: Partial<CreateGrupoDto>): Promise<Grupo> {
    return api.patch<Grupo>(`/grupos/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/grupos/${id}`);
  },

  async addMembro(grupoId: number, usuarioId: number): Promise<any> {
    return api.post(`/grupos/${grupoId}/membros`, { usuarioId });
  },

  async removeMembro(grupoId: number, usuarioId: number): Promise<void> {
    await api.delete(`/grupos/${grupoId}/membros/${usuarioId}`);
  },

  async getMembrosByGrupo(grupoId: number): Promise<any[]> {
    return api.get(`/grupos/${grupoId}/membros`);
  },
};
