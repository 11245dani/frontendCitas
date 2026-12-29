import api from './axios';
import type { AuthResponse, User } from '../types';

export const authApi = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }),

  registerClient: (data: {
    name: string; email: string; phone?: string;
    password: string; password_confirmation: string;
  }) => api.post<AuthResponse>('/auth/register-client', data),

  registerBusiness: (data: {
    name: string; email: string; phone?: string;
    password: string; password_confirmation: string; business_name: string;
  }) => api.post<AuthResponse>('/auth/register-business', data),

  forgotPassword: (email: string) =>
  api.post<{ message: string }>('/auth/forgot-password', { email }),

  resetPassword: (data: { token: string; email: string; password: string; password_confirmation: string }) =>
  api.post<{ message: string }>('/auth/reset-password', data),

  logout: () => api.post('/auth/logout'),

  me: () => api.get<User>('/auth/me'),

  uploadPhoto: (file: File) => {
  const formData = new FormData();
  formData.append('photo', file);
  return api.post<User>('/auth/profile/photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
},
};