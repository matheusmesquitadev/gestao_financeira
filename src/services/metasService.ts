import { api } from './api';

export interface Meta {
  id: number;
  nome: string;
  valorAlvo: number;
  valorAtual?: number;
  prazo?: string;
  concluida?: boolean;
  usuarioId?: number;
  grupoId?: number;
  criadoEm?: string;
}

export interface CreateMetaDto {
  nome: string;
  valorAlvo: number;
  valorAtual?: number;
  prazo?: string;
  concluida?: boolean;
  grupoId?: number; // Mantém grupoId pois pode ser especificado manualmente
}

export const metasService = {
  async create(data: CreateMetaDto): Promise<Meta> {
    return api.post<Meta>('/metas', data);
  },

  async list(): Promise<Meta[]> {
    return api.get<Meta[]>('/metas');
  },

  async getById(id: number): Promise<Meta> {
    return api.get<Meta>(`/metas/${id}`);
  },

  async update(id: number, data: Partial<CreateMetaDto>): Promise<Meta> {
    return api.patch<Meta>(`/metas/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/metas/${id}`);
  },
};
