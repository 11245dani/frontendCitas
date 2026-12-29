import api from './axios';
import type { Promotion } from '../types';

export interface PromotionPayload {
  service_id?: number | null;
  title: string;
  description?: string | null;
  discount_percentage: number;
  starts_at: string;
  ends_at: string;
  active: boolean;
}

export const promotionsApi = {
  list: () => api.get<Promotion[]>('/promotions'),
  create: (data: PromotionPayload) => api.post<Promotion>('/promotions', data),
  update: (id: number, data: Partial<PromotionPayload>) => api.put<Promotion>(`/promotions/${id}`, data),
  remove: (id: number) => api.delete<{ message: string }>(`/promotions/${id}`),
  notify: (id: number) => api.post<{ message: string }>(`/promotions/${id}/notify`),
}; 