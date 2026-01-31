import { api } from './api';

export interface DashboardSummary {
  periodo: { mes: number; ano: number };
  resumo: { receitas: number; despesas: number; saldo: number };
  gastosPorCategoria: Record<string, number>;
  metas: { total: number; completas: number; percentualCompleto: number };
  totalTransacoes: number;
}

export const dashboardService = {
  async get(): Promise<DashboardSummary> {
    return api.get<DashboardSummary>('/dashboard');
  },
};
