import { apiClient } from './client';

export interface Plan {
  id: string;
  name: string;
  tier: 'bronze' | 'silver' | 'gold';
  price: number;
  features: {
    maxUsers: number;
    storageGB: number;
    supportLevel: string;
    apiAccess: boolean;
    customReports: boolean;
  };
  isActive: boolean;
}

export interface PlanPayload {
  name: string;
  tier: 'bronze' | 'silver' | 'gold';
  price: number;
  features: Plan['features'];
}

export const plansApi = {
  getAll: () => apiClient.get<Plan[]>('/plans').then((r) => r.data),
  getById: (id: string) => apiClient.get<Plan>(`/plans/${id}`).then((r) => r.data),
  create: (data: PlanPayload) => apiClient.post<Plan>('/plans', data).then((r) => r.data),
  update: (id: string, data: Partial<PlanPayload> & { isActive?: boolean }) =>
    apiClient.put<Plan>(`/plans/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete(`/plans/${id}`),
};
