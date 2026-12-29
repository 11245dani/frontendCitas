import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { Badge } from '../ui/Badge';
import { ServiceImageCarousel } from './ServiceImageCarousel';
import { formatCurrency, formatDuration } from '../../lib/format';
import type { Service } from '../../types';

export function ServiceCard({ service, onEdit, onDelete }: {
  service: Service;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="rounded-xl border border-ink/10 bg-white overflow-hidden">
      <ServiceImageCarousel images={service.images ?? []} alt={service.name} />

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="font-display text-base text-ink leading-tight">{service.name}</h3>
          <Badge tone={service.status === 'activo' ? 'success' : 'danger'}>
            {service.status === 'activo' ? 'Activo' : 'Inactivo'}
          </Badge>
        </div>
        {service.category && <p className="text-xs text-ink/40 font-body mb-2">{service.category.name}</p>}
        <div className="flex items-center gap-3 text-sm font-body text-ink/70 mb-4">
          <span className="font-mono font-medium text-ink">{formatCurrency(service.price)}</span>
          <span className="text-ink/30">·</span>
          <span>{formatDuration(service.duration_minutes)}</span>
        </div>
        <div className="flex gap-2">
          <button onClick={onEdit} className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-ink/15 py-2 text-xs font-medium font-body text-ink hover:bg-ink/5 transition">
            <FiEdit2 size={13} /> Editar
          </button>
          <button onClick={onDelete} className="flex items-center justify-center rounded-lg border border-ink/15 px-3 py-2 text-ink/50 hover:text-red-500 hover:border-red-200 transition">
            <FiTrash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}