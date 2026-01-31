import { api } from './api';

export interface Orcamento {
  id: number;
  valor: number;
  mes: number;
  ano: number;
  categoriaId: number;
  categoriaNome?: string;
  categoriaColor?: string;
  usuarioId?: number;
  grupoId?: number;
  criadoEm?: string;
}

export interface CreateOrcamentoDto {
  valor: number;
  mes: number;
  ano: number;
  categoriaId: number;
  grupoId?: number; // Mantém grupoId pois pode ser especificado manualmente
}

export const orcamentoService = {
  async create(data: CreateOrcamentoDto): Promise<Orcamento> {
    return api.post<Orcamento>('/orcamentos', data);
  },

  async list(): Promise<Orcamento[]> {
    return api.get<Orcamento[]>('/orcamentos');
  },

  async getById(id: number): Promise<Orcamento> {
    return api.get<Orcamento>(`/orcamentos/${id}`);
  },

  async update(id: number, data: Partial<CreateOrcamentoDto>): Promise<Orcamento> {
    return api.patch<Orcamento>(`/orcamentos/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/orcamentos/${id}`);
  },
};

