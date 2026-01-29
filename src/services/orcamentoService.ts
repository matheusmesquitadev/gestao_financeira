import { api } from './api';

export interface Orcamento {
  id: number;
  valor: number;
  mes: number;
  ano: number;
  categoriaId: number;
  criadoEm?: string;
}

export interface CreateOrcamentoDto {
  valor: number;
  mes: number;
  ano: number;
  categoriaId: number;
}

export const orcamentoService = {
  async create(data: CreateOrcamentoDto): Promise<Orcamento> {
    return api.post<Orcamento>('/orcamentos', data);
  },

  async list(): Promise<Orcamento[]> {
    return api.get<Orcamento[]>('/orcamentos');
  },

  async getById(id: string | number): Promise<Orcamento> {
    return api.get<Orcamento>(`/orcamentos/${id}`);
  },

  async update(id: string | number, data: Partial<CreateOrcamentoDto>): Promise<Orcamento> {
    return api.patch<Orcamento>(`/orcamentos/${id}`, data);
  },

  async delete(id: string | number): Promise<void> {
    await api.delete(`/orcamentos/${id}`);
  },
};
