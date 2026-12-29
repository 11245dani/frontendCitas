import api from './axios';
import type { Appointment, AppointmentStatus } from '../types';

export const appointmentsApi = {
 list: (params?: { date?: string; status?: AppointmentStatus; trashed?: boolean }) =>
  api.get<Appointment[]>('/appointments', { params }),

  restore: (id: number) => api.patch<{ message: string; appointment: Appointment }>(`/appointments/${id}/restore`),
  checkIn: (id: number) => api.post<{ message: string; appointment: Appointment }>(`/appointments/${id}/check-in`),

  show: (id: number) => api.get<Appointment>(`/appointments/${id}`),

  updateStatus: (id: number, status: 'confirmada' | 'completada' | 'no_asistio', actualEndTime?: string) =>
  api.patch<{ message: string; appointment: Appointment }>(`/appointments/${id}/status`, { status, actual_end_time: actualEndTime }),

  cancel: (id: number) => api.patch<{ message: string; appointment: Appointment }>(`/appointments/${id}/cancel`),

  reschedule: (id: number, date: string, start_time: string) =>
  api.patch<{ message: string; appointment: Appointment }>(`/appointments/${id}/reschedule`, { date, start_time }),

  remove: (id: number) => api.delete<{ message: string }>(`/appointments/${id}`),

  sendReminder: (id: number) => api.post<{ message: string }>(`/appointments/${id}/send-reminder`),

  create: (data: { business_id: number; worker_id: number; service_id: number; date: string; start_time: string; notes?: string }) =>
  api.post<{ message: string; appointment: Appointment }>('/appointments', data),

  clearHistory: () => api.delete<{ message: string }>('/appointments/history/clear'),

};