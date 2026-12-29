import api from './axios';
import type { ClientSummary, ClientDetail } from '../types';

export const clientsApi = {
  list: (params?: { search?: string; sort_by?: string; direction?: 'asc' | 'desc' }) =>
    api.get<{ total: number; clients: ClientSummary[] }>('/clients', { params }),
  show: (id: number) => api.get<ClientDetail>(`/clients/${id}`),
};