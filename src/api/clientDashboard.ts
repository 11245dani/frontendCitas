import api from './axios';
import type { ClientDashboardData, ClientFrequentData } from '../types';

export const clientDashboardApi = {
  get: () => api.get<ClientDashboardData>('/client/dashboard'),
  frequent: () => api.get<ClientFrequentData>('/client/history/frequent'),
};