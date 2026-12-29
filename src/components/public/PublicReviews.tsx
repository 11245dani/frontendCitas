import { FiStar } from 'react-icons/fi';
import { Avatar } from '../ui/Avatar';
import { PublicScrollTitle } from './PublicScrollTitle';
import type { PublicReview } from '../../types';
import { Reveal } from './Reveal';

export function PublicReviews({ reviews }: { reviews: PublicReview[] }) {
  const average = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  return (
    <section>
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-1 mb-4">
          {[1, 2, 3, 4, 5].map((n) => (
            <FiStar key={n} size={14} className="text-brass fill-brass" />
          ))}
        </div>
        <div style={{ color: 'var(--pub-primary)' }}>
          <PublicScrollTitle size="section">Lo que dicen nuestros clientes</PublicScrollTitle>
        </div>
        {reviews.length > 0 ? (
          <p className="text-sm font-mono text-ink/40 mt-3">{average.toFixed(1)} · {reviews.length} reseña{reviews.length === 1 ? '' : 's'}</p>
        ) : (
          <p className="text-sm text-ink/40 font-body mt-3 max-w-md mx-auto">
            Todavía no hay reseñas — sé el primero en calificar después de tu cita.
          </p>
        )}
      </div>

      {reviews.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.slice(0, 6).map((r, i) => (
            <Reveal key={r.id} delay={i * 90}>
              <div className="relative rounded-2xl border border-ink/10 bg-white p-6 h-full flex flex-col">
                <span className="absolute top-3 right-5 font-display text-6xl leading-none text-ink/10 select-none pointer-events-none">
                  ”
                </span>

                <div className="flex gap-0.5 mb-4">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <FiStar key={n} size={12} className={n <= r.rating ? 'fill-brass text-brass' : 'text-ink/15'} />
                  ))}
                </div>

                {r.comment ? (
                  <p className="text-sm text-ink/70 font-body italic mb-6 flex-1">"{r.comment}"</p>
                ) : (
                  <p className="text-sm text-ink/40 font-body italic mb-6 flex-1">Cliente satisfecho, sin comentario adicional.</p>
                )}

                <div className="flex items-center gap-2.5 mt-auto pt-4 border-t border-ink/5">
                  <Avatar src={r.client.photo} name={r.client.name} size={36} />
                  <div className="min-w-0">
                    <p className="text-sm font-body font-semibold text-ink truncate">{r.client.name}</p>
                    {r.service && (
                      <p className="flex items-center gap-1.5 text-xs text-ink/40 font-body truncate">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-brass shrink-0" />
                        {r.service.name}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}