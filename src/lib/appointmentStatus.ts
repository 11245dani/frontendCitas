import type { AppointmentStatus } from '../types';

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  completada: 'Completada',
  cancelada: 'Cancelada',
  no_asistio: 'No asistió',
  expirada: 'Expirada',
};

export const STATUS_TONES: Record<AppointmentStatus, 'neutral' | 'success' | 'danger' | 'warning'> = {
  pendiente: 'warning',
  confirmada: 'success',
  completada: 'neutral',
  cancelada: 'danger',
  no_asistio: 'danger',
  expirada: 'danger',
};