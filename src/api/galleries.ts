import api from './axios';
import type { Gallery, GalleryImageItem, GalleryImageType } from '../types';

export interface GalleryImagePayload {
  service_id?: number;
  type?: GalleryImageType;
}

export const galleriesApi = {
  list: () => api.get<Gallery[]>('/galleries'),
  create: (name: string) => api.post<Gallery>('/galleries', { name }),
  show: (id: number) => api.get<Gallery>(`/galleries/${id}`),
  update: (id: number, data: { name?: string; accent_color?: string }) => api.put<Gallery>(`/galleries/${id}`, data),
  remove: (id: number) => api.delete<{ message: string }>(`/galleries/${id}`),
  uploadImage: (galleryId: number, file: File, payload?: GalleryImagePayload) => {
    const formData = new FormData();
    formData.append('image', file);
    if (payload?.service_id) formData.append('service_id', String(payload.service_id));
    if (payload?.type) formData.append('type', payload.type);
    return api.post<GalleryImageItem>(`/galleries/${galleryId}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteImage: (imageId: number) => api.delete<{ message: string }>(`/gallery-images/${imageId}`),
  clearImages: (galleryId: number) => api.delete<{ message: string }>(`/galleries/${galleryId}/images`),
};