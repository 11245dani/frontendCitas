import { FiEdit2, FiTrash2, FiStar, FiEyeOff, FiPhone } from 'react-icons/fi';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import type { Worker } from '../../types';

export function WorkerCard({ worker, isSelf, onEdit, onDelete }: {
  worker: Worker;
  isSelf: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const rating = Number(worker.reviews_avg_rating);

  return (
    <div className="rounded-xl border border-ink/10 bg-white p-4">
      <div className="flex items-start gap-3 mb-3">
        <Avatar src={worker.photo} name={worker.name} size={48} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="font-display text-sm text-ink truncate">{worker.name}</p>
            {isSelf && <Badge tone="neutral">Tú</Badge>}
          </div>
          {worker.phone && (
            <p className="flex items-center gap-1 text-xs text-ink/40 font-body mt-0.5">
              <FiPhone size={11} /> {worker.phone}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        {!isNaN(rating) ? (
          <span className="flex items-center gap-1 text-xs font-mono text-ink">
            <FiStar size={12} className="fill-brass text-brass" /> {rating.toFixed(1)}
            <span className="text-ink/40">({worker.reviews_count})</span>
          </span>
        ) : (
          <span className="text-xs text-ink/30 font-body">Sin valoraciones aún</span>
        )}
        {!worker.is_visible && (
          <span className="flex items-center gap-1 text-xs text-ink/40 font-body ml-auto">
            <FiEyeOff size={11} /> Oculto
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <button onClick={onEdit} className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-ink/15 py-2 text-xs font-medium font-body text-ink hover:bg-ink/5 transition">
          <FiEdit2 size={13} /> Editar
        </button>
        {!isSelf && (
          <button onClick={onDelete} className="flex items-center justify-center rounded-lg border border-ink/15 px-3 py-2 text-ink/50 hover:text-red-500 hover:border-red-200 transition">
            <FiTrash2 size={13} />
          </button>
        )}
      </div>
    </div>
  );
}