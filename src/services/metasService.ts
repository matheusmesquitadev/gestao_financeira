import { api } from './api';

export interface Meta {
  id: number;
  nome: string;
  valorAlvo: number;
  valorAtual: number;
  prazo?: string;
  concluida?: boolean;
}

export interface CreateMetaDto {
  nome: string;
  valorAlvo: number;
  prazo?: string;
}

export const metasService = {
  async create(data: CreateMetaDto): Promise<Meta> {
    return api.post<Meta>('/metas', data);
  },

  async list(): Promise<Meta[]> {
    return api.get<Meta[]>('/metas');
  },

  async getById(id: string | number): Promise<Meta> {
    return api.get<Meta>(`/metas/${id}`);
  },

  async update(id: string | number, data: Partial<CreateMetaDto & { valorAtual?: number; concluida?: boolean }>): Promise<Meta> {
    return api.patch<Meta>(`/metas/${id}`, data);
  },

  async delete(id: string | number): Promise<void> {
    await api.delete(`/metas/${id}`);
  },
};
