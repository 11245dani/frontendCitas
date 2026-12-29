import api from './axios';
import type { BusinessHour, BusinessBreak, BlockedDate, AvailabilityResponse } from '../types';

export const businessHoursApi = {
  list: () => api.get<BusinessHour[]>('/business-hours'),
  save: (data: { day_of_week: number; opens_at: string | null; closes_at: string | null; is_closed: boolean }) =>
    api.post<BusinessHour>('/business-hours', data),
  remove: (id: number) => api.delete(`/business-hours/${id}`),
};

export const businessBreaksApi = {
  list: () => api.get<BusinessBreak[]>('/business-breaks'),
  create: (data: { day_of_week: number; starts_at: string; ends_at: string; label?: string | null }) =>
    api.post<BusinessBreak>('/business-breaks', data),
  remove: (id: number) => api.delete(`/business-breaks/${id}`),
};

export const blockedDatesApi = {
  list: () => api.get<BlockedDate[]>('/blocked-dates'),
  create: (data: { date: string; all_day: boolean; starts_at?: string | null; ends_at?: string | null; reason?: string | null }) =>
    api.post<BlockedDate>('/blocked-dates', data),
  remove: (id: number) => api.delete(`/blocked-dates/${id}`),
};

export const availabilityApi = {
  check: (businessId: number, serviceId: number, date: string, workerId?: number) =>
    api.get<AvailabilityResponse>(`/public/businesses/${businessId}/availability`, {
      params: { business_id: businessId, service_id: serviceId, date, worker_id: workerId },
    }),
};