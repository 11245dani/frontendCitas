import api from './axios';
import type { Waitlist } from '../types';

export const waitlistApi = {
  list: () => api.get<Waitlist[]>('/waitlists'),
  accept: (id: number, start_time: string) =>
    api.patch<{ message: string; waitlist: Waitlist }>(`/waitlists/${id}/accept`, { start_time }),
  remove: (id: number) => api.delete<{ message: string }>(`/waitlists/${id}`),

  create: (data: { business_id: number; service_id: number; preferred_date: string; worker_id?: number }) =>
  api.post<Waitlist>('/waitlists', data),
};

