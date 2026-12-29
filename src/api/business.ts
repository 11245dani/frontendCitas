import api from './axios';
import type { Business } from '../types';

export const businessApi = {
  get: () => 
    api.get<Business>('/business'),

  update: (data: Partial<Omit<Business, 'id'>>) => 
    api.put<Business>('/business', data),

  uploadLogo: (file: File) => {
    const formData = new FormData();
    formData.append('logo', file);
    return api.post<Business>('/business/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  uploadPortada: (file: File) => {
    const formData = new FormData();
    formData.append('portada', file);
    return api.post<Business>('/business/portada', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  deletePortada: () => 
    api.delete<Business>('/business/portada'),
};
