import { useState } from 'react';
import { FiCalendar } from 'react-icons/fi';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { StarRatingInput } from './StarRatingInput';
import { reviewsApi } from '../../api/reviews';
import { alerts } from '../../lib/alerts';
import { formatDate } from '../../lib/format';
import type { PendingReviewAppointment } from '../../types';

function MiniReviewForm({ label, onSubmit }: { label: string; onSubmit: (rating: number, comment: string) => Promise<void> }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await onSubmit(rating, comment);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-lg border border-ink/10 bg-white p-3">
      <p className="text-xs font-medium text-ink font-body mb-2">{label}</p>
      <StarRatingInput value={rating} onChange={setRating} size={18} />
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Comentario (opcional)"
        rows={2}
        className="w-full mt-2 rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40 resize-none"
      />
      <div className="mt-2">
        <Button onClick={handleSubmit} loading={submitting}>Enviar</Button>
      </div>
    </div>
  );
}

export function PendingReviewCard({ appointment, onSubmitted }: { appointment: PendingReviewAppointment; onSubmitted: () => void }) {
  async function submitBusiness(rating: number, comment: string) {
    try {
      await reviewsApi.create({ appointment_id: appointment.id, rating, comment: comment || undefined });
      alerts.success('¡Gracias por calificar al negocio!');
      onSubmitted();
    } catch {
      alerts.error('No pudimos enviar tu reseña del negocio.');
    }
  }

  async function submitWorker(rating: number, comment: string) {
    if (!appointment.worker) return;
    try {
      await reviewsApi.create({ appointment_id: appointment.id, rating, comment: comment || undefined, worker_id: appointment.worker.id });
      alerts.success(`¡Gracias por calificar a ${appointment.worker.name}!`);
      onSubmitted();
    } catch {
      alerts.error('No pudimos enviar tu reseña del trabajador.');
    }
  }

  return (
    <div className="rounded-xl border border-brass/30 bg-brass/[0.04] p-4">
      <div className="flex items-center gap-2.5 mb-3">
        <Avatar src={appointment.business?.logo} name={appointment.business?.name ?? ''} size={36} />
        <div className="min-w-0">
          <p className="text-sm font-body font-medium text-ink truncate">{appointment.service?.name}</p>
          <p className="text-xs text-ink/40 font-body truncate">{appointment.business?.name}</p>
        </div>
        <span className="ml-auto flex items-center gap-1 text-[11px] text-ink/30 font-mono shrink-0">
          <FiCalendar size={10} /> {formatDate(appointment.date)}
        </span>
      </div>

      <div className="space-y-2">
        {appointment.needs_business_review && (
          <MiniReviewForm label="Calificar el negocio" onSubmit={submitBusiness} />
        )}
        {appointment.worker && appointment.needs_worker_review && (
          <MiniReviewForm label={`Calificar a ${appointment.worker.name}`} onSubmit={submitWorker} />
        )}
      </div>
    </div>
  );
}