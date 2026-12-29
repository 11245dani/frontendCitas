import ElectricBorder from '@/components/ui/ElectricBorder';
import { FiTag, FiCalendar, FiSend, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { Badge } from '../ui/Badge';
import { formatDate, formatCurrency } from '../../lib/format';
import { getPromotionStatus, PROMOTION_STATUS_LABELS } from '../../lib/promotionStatus';
import type { Promotion } from '../../types';

const STATUS_TONES: Record<string, 'neutral' | 'success' | 'danger' | 'warning'> = {
  live: 'success',
  scheduled: 'warning',
  expired: 'danger',
  inactive: 'neutral',
};

export function PromotionCard({ promotion, onEdit, onDelete, onNotify }: {
  promotion: Promotion;
  onEdit: () => void;
  onDelete: () => void;
  onNotify: () => void;
}) {
  const status = getPromotionStatus(promotion);

  const content = (
    <div className="rounded-xl border border-ink/10 bg-white p-5 h-full">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brass/15 text-brass shrink-0">
            <FiTag size={15} />
          </div>
          <p className="font-display text-lg text-brass leading-none">{parseFloat(promotion.discount_percentage)}%</p>
        </div>
        <Badge tone={STATUS_TONES[status]}>{PROMOTION_STATUS_LABELS[status]}</Badge>
      </div>

      <p className="font-display text-sm text-ink mb-1">{promotion.title}</p>
      {promotion.service && <p className="text-xs text-ink/50 font-body mb-1">{promotion.service.name}</p>}
      {promotion.service?.price && (
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-xs text-ink/30 font-mono line-through">{formatCurrency(promotion.service.price)}</span>
          <span className="text-base text-brass font-mono font-bold">
            {formatCurrency(parseFloat(promotion.service.price) * (1 - parseFloat(promotion.discount_percentage) / 100))}
          </span>
        </div>
      )}
      {promotion.description && <p className="text-xs text-ink/50 font-body mb-3 line-clamp-2">{promotion.description}</p>}
      <p className="flex items-center gap-1.5 text-[11px] text-ink/40 font-mono mb-4">
        <FiCalendar size={11} /> {formatDate(promotion.starts_at)} – {formatDate(promotion.ends_at)}
      </p>

      <div className="flex gap-2">
        <button onClick={onEdit} className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-ink/15 py-2 text-xs font-medium font-body text-ink hover:bg-ink/5 transition">
          <FiEdit2 size={12} /> Editar
        </button>
        {status === 'live' && (
          <button onClick={onNotify} className="flex items-center justify-center rounded-lg border border-brass/40 bg-brass/5 px-3 py-2 text-brass hover:bg-brass/15 transition" aria-label="Notificar a clientes">
            <FiSend size={13} />
          </button>
        )}
        <button onClick={onDelete} className="flex items-center justify-center rounded-lg border border-ink/15 px-3 py-2 text-ink/50 hover:text-red-500 hover:border-red-200 transition" aria-label="Eliminar promoción">
          <FiTrash2 size={13} />
        </button>
      </div>
    </div>
  );

  if (status === 'live') {
    return (
      <ElectricBorder color="#C9A15A" speed={1} chaos={0.05} borderRadius={12}>
        {content}
      </ElectricBorder>
    );
  }

  return content;
}