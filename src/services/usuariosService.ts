import { api } from './api';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  status?: number;
  criadoEm?: string;
}

export interface CreateUsuarioDto {
  nome: string;
  email: string;
  senha: string;
}

export const usuariosService = {
  async create(data: CreateUsuarioDto): Promise<Usuario> {
    return api.post<Usuario>('/usuarios', data);
  },

  async list(nome?: string): Promise<Usuario[]> {
    if (nome) return api.get<Usuario[]>(`/usuarios?nome=${encodeURIComponent(nome)}`);
    return api.get<Usuario[]>('/usuarios');
  },

  async getById(id: string | number): Promise<Usuario> {
    return api.get<Usuario>(`/usuarios/${id}`);
  },

  async update(id: string | number, data: Partial<CreateUsuarioDto>): Promise<Usuario> {
    return api.patch<Usuario>(`/usuarios/${id}`, data);
  },

  async delete(id: string | number): Promise<void> {
    await api.delete(`/usuarios/${id}`);
  },
};
