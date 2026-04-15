import { apiClient } from './client';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export const usersApi = {
  getAll: () => apiClient.get<User[]>('/users').then((r) => r.data),
};
