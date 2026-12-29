import { todayISO } from './date';
import type { Promotion } from '../types';

export type PromotionStatus = 'live' | 'scheduled' | 'expired' | 'inactive';

export const PROMOTION_STATUS_LABELS: Record<PromotionStatus, string> = {
  live: 'Activa ahora',
  scheduled: 'Programada',
  expired: 'Vencida',
  inactive: 'Desactivada',
};

export function getPromotionStatus(promo: Promotion): PromotionStatus {
  if (!promo.active) return 'inactive';
  const today = todayISO();
  if (promo.starts_at > today) return 'scheduled';
  if (promo.ends_at < today) return 'expired';
  return 'live';
}