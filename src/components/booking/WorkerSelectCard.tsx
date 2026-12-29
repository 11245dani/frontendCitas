import { FiStar } from 'react-icons/fi';
import { Avatar } from '../ui/Avatar';
import { FavoriteButton } from '../ui/FavoriteButton';
import type { PublicWorker } from '../../types';

export function WorkerSelectCard({ worker, onSelect }: { worker: PublicWorker; onSelect: () => void }) {
  const rating = Number(worker.reviews_avg_rating);
  const hasRating = worker.reviews_avg_rating != null && !Number.isNaN(rating) && rating > 0;

  return (
    <div className="relative rounded-xl border border-ink/10 bg-white hover:border-brass transition">
      <button onClick={onSelect} className="w-full flex items-center gap-3 p-4 pr-11 text-left">
        <Avatar src={worker.photo} name={worker.name} size={48} />
        <div className="min-w-0">
          <p className="font-display text-sm text-ink truncate">{worker.name}</p>
          {hasRating ? (
            <span className="flex items-center gap-1 text-xs font-mono text-ink/60 mt-0.5">
              <FiStar size={11} className="fill-brass text-brass" /> {rating.toFixed(1)}
              <span className="text-ink/30">({worker.reviews_count})</span>
            </span>
          ) : (
            <span className="text-xs text-ink/30 font-body mt-0.5 block">Nuevo</span>
          )}
        </div>
      </button>
      <FavoriteButton type="worker" id={worker.id} className="absolute top-2 right-2" />
    </div>
  );
}