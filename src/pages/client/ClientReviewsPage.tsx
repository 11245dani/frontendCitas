import { useEffect, useState } from 'react';
import { reviewsApi } from '../../api/reviews';
import { PendingReviewCard } from '../../components/reviews/PendingReviewCard';
import { MyReviewCard } from '../../components/reviews/MyReviewCard';
import { alerts } from '../../lib/alerts';
import type { Review, PendingReviewAppointment } from '../../types';

export function ClientReviewsPage() {
  const [pending, setPending] = useState<PendingReviewAppointment[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    Promise.all([reviewsApi.pending(), reviewsApi.mine()])
      .then(([pendingRes, reviewsRes]) => {
        setPending(pendingRes.data);
        setReviews(reviewsRes.data);
      })
      .catch(() => alerts.error('No pudimos cargar tus reseñas.'))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  if (loading) {
    return <div className="p-8"><p className="text-sm text-ink/40 font-body">Cargando...</p></div>;
  }

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="font-display text-2xl text-ink mb-1">Reseñas</h1>
      <p className="text-sm text-ink/50 font-body mb-6">Tu opinión ayuda a otros clientes y a los negocios a mejorar.</p>

      {pending.length > 0 && (
        <div className="mb-8">
          <h2 className="font-mono text-xs uppercase tracking-[0.15em] text-brass mb-3">Pendientes de calificar</h2>
          <div className="space-y-3">
            {pending.map((apt) => (
              <PendingReviewCard key={apt.id} appointment={apt} onSubmitted={load} />
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-3">Tus reseñas</h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-ink/40 font-body">Aún no has dejado ninguna reseña.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <MyReviewCard key={r.id} review={r} onChanged={load} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}