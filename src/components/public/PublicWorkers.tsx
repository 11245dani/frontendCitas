import { FiStar, FiArrowRight, FiUser } from 'react-icons/fi';
import { storageUrl } from '../../lib/storage';
import { Reveal } from './Reveal';
import { PublicScrollTitle } from './PublicScrollTitle';
import type { PublicWorker } from '../../types';

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export function PublicWorkers({ workers, onBook }: { workers: PublicWorker[]; onBook: (workerId: number) => void }) {
  if (workers.length === 0) return null;

  return (
    <div>
      <div className="text-center mb-10" style={{ color: 'var(--pub-primary)' }}>
        <PublicScrollTitle size="section">Nuestro equipo</PublicScrollTitle>
        <p className="text-sm font-body max-w-lg mx-auto mt-3 opacity-60">
          Profesionales listos para atenderte, cada uno con su propio enfoque y experiencia.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {workers.map((worker, i) => {
          const photoUrl = storageUrl(worker.photo);
          const rating = worker.reviews_avg_rating ? Number(worker.reviews_avg_rating) : null;
          const firstName = worker.name.trim().split(/\s+/)[0];
          const initialsText = initials(worker.name);

          return (
            <Reveal key={worker.id} delay={i * 90}>
              <div className="group relative aspect-[3/4] w-full overflow-hidden rounded-2xl shadow-lg">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={worker.name}
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: 'var(--pub-primary)' }}>
                    {initialsText ? (
                      <span className="font-display text-5xl text-cream/70">{initialsText}</span>
                    ) : (
                      <FiUser size={32} className="text-cream/50" />
                    )}
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="font-display text-xl text-cream mb-1">{worker.name}</p>
                  {rating ? (
                    <div className="flex items-center gap-1.5 mb-3 text-xs font-body text-cream/70">
                      <FiStar size={12} className="text-brass" />
                      <span>{rating.toFixed(1)}</span>
                      <span className="text-cream/40">· {worker.reviews_count} reseña{worker.reviews_count === 1 ? '' : 's'}</span>
                    </div>
                  ) : (
                    <p className="text-xs font-body text-cream/50 mb-3">Nuevo en el equipo</p>
                  )}
                  <button
                    onClick={() => onBook(worker.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold font-body text-cream hover:gap-2.5 transition-all"
                  >
                    Reservar con {firstName} <FiArrowRight size={14} />
                  </button>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}