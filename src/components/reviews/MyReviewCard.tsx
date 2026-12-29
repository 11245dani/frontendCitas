import { useState } from 'react';
import { FiStar, FiEdit2, FiTrash2, FiUser } from 'react-icons/fi';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { StarRatingInput } from './StarRatingInput';
import { reviewsApi } from '../../api/reviews';
import { alerts } from '../../lib/alerts';
import { formatDate } from '../../lib/format';
import type { Review } from '../../types';

export function MyReviewCard({ review, onChanged }: { review: Review; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(review.rating);
  const [comment, setComment] = useState(review.comment ?? '');
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await reviewsApi.update(review.id, { rating, comment: comment || undefined });
      alerts.success('Reseña actualizada.');
      setEditing(false);
      onChanged();
    } catch {
      alerts.error('No pudimos actualizar tu reseña.');
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    const confirmed = await alerts.confirm('Se eliminará tu reseña de forma permanente.', 'Sí, eliminar');
    if (!confirmed) return;
    try {
      await reviewsApi.remove(review.id);
      onChanged();
    } catch {
      alerts.error('No pudimos eliminar tu reseña.');
    }
  }

  return (
    <div className="rounded-xl border border-ink/10 bg-white p-4">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar src={review.business?.logo} name={review.business?.name ?? ''} size={32} />
          <div className="min-w-0">
            <p className="text-sm font-body font-medium text-ink truncate">{review.business?.name}</p>
            <p className="text-xs text-ink/40 font-body truncate">
              {review.worker ? (
                <span className="inline-flex items-center gap-1"><FiUser size={10} /> {review.worker.name}</span>
              ) : (
                'Reseña del negocio'
              )}
              {review.service ? ` · ${review.service.name}` : ''}
            </p>
          </div>
        </div>
        {!editing && (
          <div className="flex items-center gap-1 shrink-0">
            <button onClick={() => setEditing(true)} className="text-ink/30 hover:text-ink transition p-1"><FiEdit2 size={13} /></button>
            <button onClick={remove} className="text-ink/30 hover:text-red-500 transition p-1"><FiTrash2 size={13} /></button>
          </div>
        )}
      </div>

      {editing ? (
        <div className="space-y-2">
          <StarRatingInput value={rating} onChange={setRating} size={18} />
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40 resize-none"
          />
          <div className="flex gap-2">
            <Button onClick={save} loading={saving}>Guardar</Button>
            <Button variant="outline" onClick={() => { setEditing(false); setRating(review.rating); setComment(review.comment ?? ''); }}>Cancelar</Button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex gap-0.5 mb-1.5">
            {[1, 2, 3, 4, 5].map((n) => <FiStar key={n} size={13} className={n <= review.rating ? 'fill-brass text-brass' : 'text-ink/15'} />)}
          </div>
          {review.comment && <p className="text-sm text-ink/60 font-body italic">"{review.comment}"</p>}
          <p className="text-[11px] text-ink/30 font-mono mt-2">{formatDate(review.created_at)}</p>
        </>
      )}
    </div>
  );
}