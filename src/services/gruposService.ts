import { api } from './api';

export interface Grupo {
  id: number;
  nome: string;
  descricao?: string;
  proprietarioId?: number;
}

export interface CreateGrupoDto {
  nome: string;
  descricao?: string;
}

export const gruposService = {
  async create(data: CreateGrupoDto): Promise<Grupo> {
    return api.post<Grupo>('/grupos', data);
  },

  async list(): Promise<Grupo[]> {
    return api.get<Grupo[]>('/grupos');
  },

  async getById(id: string | number): Promise<Grupo> {
    return api.get<Grupo>(`/grupos/${id}`);
  },

  async update(id: string | number, data: Partial<CreateGrupoDto>): Promise<Grupo> {
    return api.patch<Grupo>(`/grupos/${id}`, data);
  },

  async delete(id: string | number): Promise<void> {
    await api.delete(`/grupos/${id}`);
  },
};
