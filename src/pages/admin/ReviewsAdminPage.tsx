import { useEffect, useState } from 'react';
import { FiStar, FiTrash2 } from 'react-icons/fi';
import { reviewsApi } from '../../api/reviews';
import { Avatar } from '../../components/ui/Avatar';
import { alerts } from '../../lib/alerts';
import { formatDate } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import type { AdminReview } from '../../types';
import { Link } from 'react-router-dom';

export function ReviewsAdminPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    if (!user?.business?.id) return;
    setLoading(true);
    reviewsApi.listByBusiness(user.business.id)
      .then((res) => setReviews(res.data))
      .catch(() => alerts.error('No pudimos cargar las reseñas.'))
      .finally(() => setLoading(false));
  }

  useEffect(load, [user?.business?.id]);

  async function handleDelete(review: AdminReview) {
    const confirmed = await alerts.confirm('La reseña se ocultará del público (no se pierde el registro).', 'Sí, ocultar reseña');
    if (!confirmed) return;
    try {
      await reviewsApi.remove(review.id);
      alerts.success('Reseña ocultada.');
      load();
    } catch {
      alerts.error('No pudimos ocultar la reseña.');
    }
  }

  const average = reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : null;

  return (
    <div className="p-8 max-w-2xl">
<div className="flex items-start justify-between mb-1">
  <h1 className="font-display text-2xl text-ink">Reseñas</h1>
  <Link to="/admin/papelera" className="flex items-center gap-1.5 text-xs text-ink/40 hover:text-brass transition font-body">
    <FiTrash2 size={13} /> Papelera
  </Link>
</div>
<p className="text-sm text-ink/50 font-body mb-2">Lo que tus clientes dicen de tu negocio.</p>
      {average && (
        <div className="flex items-center gap-1.5 mb-6">
          <FiStar size={14} className="fill-brass text-brass" />
          <span className="text-sm font-mono text-ink">{average}</span>
          <span className="text-xs text-ink/40 font-body">promedio · {reviews.length} reseña(s)</span>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-ink/40 font-body">Cargando...</p>
      ) : reviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ink/15 py-16 text-center">
          <p className="text-sm text-ink/40 font-body">Aún no tienes reseñas.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-ink/10 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <Avatar src={r.client.photo} name={r.client.name} size={32} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-body text-ink font-medium truncate">{r.client.name}</p>
                      <div className="flex gap-0.5 shrink-0">
                        {[1, 2, 3, 4, 5].map((n) => <FiStar key={n} size={11} className={n <= r.rating ? 'fill-brass text-brass' : 'text-ink/15'} />)}
                      </div>
                    </div>
                    {r.service && <p className="text-xs text-ink/40 font-body">{r.service.name}</p>}
                    {r.comment && <p className="text-sm text-ink/60 font-body italic mt-1.5">"{r.comment}"</p>}
                    <p className="text-[11px] text-ink/30 font-mono mt-1.5">{formatDate(r.created_at)}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(r)} aria-label="Ocultar reseña" className="shrink-0 text-ink/30 hover:text-red-500 transition p-1">
                  <FiTrash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}