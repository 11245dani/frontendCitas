import api from './axios';
import type { DashboardSummary, DashboardStats } from '../types';

export const dashboardApi = {
  summary: () => api.get<DashboardSummary>('/dashboard'),
  stats: () => api.get<DashboardStats>('/dashboard/stats'),
};