import api from './axios';
import type { Worker } from '../types';

export interface WorkerPayload {
  name: string;
  phone?: string | null;
  is_visible?: boolean;
}

export const workersApi = {
  list: () => api.get<Worker[]>('/workers'),
  create: (data: WorkerPayload) => api.post<Worker>('/workers', data),
  update: (id: number, data: Partial<WorkerPayload>) => api.put<Worker>(`/workers/${id}`, data),
  remove: (id: number) => api.delete<{ message: string }>(`/workers/${id}`),
  uploadPhoto: (id: number, file: File) => {
    const formData = new FormData();
    formData.append('photo', file);
    return api.post<Worker>(`/workers/${id}/photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};