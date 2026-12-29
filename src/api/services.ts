import api from './axios';
import type { Service, ServiceCategory, ServiceImage } from '../types';

export const categoriesApi = {
  list: () => api.get<ServiceCategory[]>('/service-categories'),
  create: (name: string) => api.post<ServiceCategory>('/service-categories', { name }),
  update: (id: number, name: string) => api.put<ServiceCategory>(`/service-categories/${id}`, { name }),
  remove: (id: number) => api.delete(`/service-categories/${id}`),
};

export interface ServicePayload {
  service_category_id: number | null;
  name: string;
  description: string | null;
  price: number;
  duration_minutes: number;
  status: 'activo' | 'inactivo';
}

export const servicesApi = {
  list: () => api.get<Service[]>('/services'),
  create: (data: ServicePayload) => api.post<Service>('/services', data),
  update: (id: number, data: Partial<ServicePayload>) => api.put<Service>(`/services/${id}`, data),
  remove: (id: number) => api.delete<{ message: string }>(`/services/${id}`),
  uploadImage: (serviceId: number, file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post<ServiceImage>(`/services/${serviceId}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteImage: (imageId: number) => api.delete(`/service-images/${imageId}`),
};