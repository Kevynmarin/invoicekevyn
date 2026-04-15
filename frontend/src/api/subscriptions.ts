import { apiClient } from './client';

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  status: 'pending' | 'active' | 'expired' | 'cancelled';
  startDate: string;
  endDate: string;
  autoRenew: boolean;
}

export interface Invoice {
  id: string;
  userId: string;
  subscriptionId: string;
  amount: number;
  status: 'pending' | 'paid' | 'void';
  issuedAt: string;
  paidAt?: string;
}

export const subscriptionsApi = {
  create: (planId: string, userId?: string, autoRenew = false) =>
    apiClient.post<{ subscription: Subscription; invoice: Invoice }>(
      '/subscriptions',
      { planId, autoRenew, ...(userId && { userId }) },
    ).then((r) => r.data),

  getAll: (userId?: string) =>
    apiClient.get<Subscription[]>('/subscriptions', { params: userId ? { userId } : {} }).then((r) => r.data),

  cancel: (id: string) =>
    apiClient.delete(`/subscriptions/${id}`),

  toggleAutoRenew: (id: string, autoRenew: boolean) =>
    apiClient.patch<Subscription>(`/subscriptions/${id}/auto-renew`, { autoRenew }).then((r) => r.data),
};

export const invoicesApi = {
  getAll: (params?: { status?: string; userId?: string }) =>
    apiClient.get<Invoice[]>('/invoices', { params }).then((r) => r.data),

  pay: (id: string) =>
    apiClient.patch<Invoice>(`/invoices/${id}/pay`).then((r) => r.data),
};
