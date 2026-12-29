import api from './axios';
import type { AdminReview, Review, PendingReviewAppointment } from '../types';

export const reviewsApi = {
  create: (data: { appointment_id: number; rating: number; comment?: string; worker_id?: number }) =>
    api.post<Review>('/reviews', data),

  update: (id: number, data: { rating: number; comment?: string }) =>
    api.put<Review>(`/reviews/${id}`, data),

  mine: () => api.get<Review[]>('/reviews'),

  pending: () => api.get<PendingReviewAppointment[]>('/client/reviews/pending'),

  remove: (id: number) => api.delete<{ message: string }>(`/reviews/${id}`),

  listByBusiness: (businessId: number) =>
    api.get<AdminReview[]>('/reviews', { params: { business_id: businessId } }),

  trashedByBusiness: (businessId: number) =>
    api.get<AdminReview[]>('/reviews', { params: { business_id: businessId, trashed: 1 } }),

  restore: (id: number) => api.patch<{ message: string; review: AdminReview }>(`/reviews/${id}/restore`),
};