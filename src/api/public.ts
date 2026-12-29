import api from './axios';
import type { BusinessSummary, Service, PublicWorker, AvailabilityResponse, Promotion} from '../types';

export const publicApi = {
  businesses: () => api.get<BusinessSummary[]>('/public/businesses'),
  services: (businessId: number) => api.get<Service[]>(`/public/businesses/${businessId}/services`),
  show: (businessId: number) => api.get<PublicBusinessProfile>(`/public/businesses/${businessId}`),
  gallery: (businessId: number) => api.get<PublicGalleryAlbum[]>(`/public/businesses/${businessId}/gallery`),
  reviews: (businessId: number) => api.get<PublicReview[]>(`/public/businesses/${businessId}/reviews`),
  workers: (businessId: number) => api.get<PublicWorker[]>(`/public/businesses/${businessId}/workers`),
  promotions: (businessId: number) => api.get<Promotion[]>(`/public/businesses/${businessId}/promotions`),

  availability: (businessId: number, workerId: number, serviceId: number, date: string) =>
    api.get<AvailabilityResponse>(`/public/businesses/${businessId}/availability`, {
      params: { worker_id: workerId, service_id: serviceId, date },
    }),
};