import { api } from './api';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export const authService = {
  // Login
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    return api.post<AuthResponse>('/auth/login', credentials);
  },

  // Registrar novo usuário
  async register(data: RegisterRequest): Promise<AuthResponse> {
    return api.post<AuthResponse>('/usuarios', data);
  },

  // Recuperar senha
  async recoveryPassword(email: string): Promise<{ message: string }> {
    return api.post('/auth/recovery', { email });
  },

  // Resetar senha
  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    return api.post('/auth/reset-password', { token, newPassword });
  },

  // Obter usuário atual
  async getCurrentUser(token: string): Promise<User> {
    return api.get<User>('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  // Logout (apenas remove token local)
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Armazenar token
  setToken(token: string): void {
    localStorage.setItem('token', token);
  },

  // Obter token
  getToken(): string | null {
    return localStorage.getItem('token');
  },

  // Verificar se está autenticado
  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};
