import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiCalendar, FiStar, FiRotateCcw } from 'react-icons/fi';
import { appointmentsApi } from '../../api/appointments';
import { reviewsApi } from '../../api/reviews';
import { Badge } from '../../components/ui/Badge';
import { alerts } from '../../lib/alerts';
import { formatDate, timeAgo } from '../../lib/format';
import { STATUS_LABELS, STATUS_TONES } from '../../lib/appointmentStatus';
import { useAuth } from '../../context/AuthContext';
import type { Appointment, AdminReview } from '../../types';

type Tab = 'citas' | 'resenas';

export function TrashPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('citas');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);

  function loadAppointments() {
    setLoading(true);
    appointmentsApi.list({ trashed: true })
      .then((res) => setAppointments(res.data))
      .catch(() => alerts.error('No pudimos cargar la papelera de citas.'))
      .finally(() => setLoading(false));
  }

  function loadReviews() {
    if (!user?.business?.id) return;
    setLoading(true);
    reviewsApi.trashedByBusiness(user.business.id)
      .then((res) => setReviews(res.data))
      .catch(() => alerts.error('No pudimos cargar la papelera de reseñas.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (tab === 'citas') loadAppointments();
    else loadReviews();
  }, [tab]);

  async function restoreAppointment(id: number) {
    try {
      await appointmentsApi.restore(id);
      alerts.success('Cita restaurada.');
      loadAppointments();
    } catch {
      alerts.error('No pudimos restaurar la cita.');
    }
  }

  async function restoreReview(id: number) {
    try {
      await reviewsApi.restore(id);
      alerts.success('Reseña restaurada.');
      loadReviews();
    } catch {
      alerts.error('No pudimos restaurar la reseña.');
    }
  }

  return (
    <div className="p-8 max-w-2xl">
      <Link to={tab === 'citas' ? '/admin/citas' : '/admin/resenas'} className="inline-flex items-center gap-1.5 text-xs text-ink/50 hover:text-brass transition mb-4 font-body">
        <FiArrowLeft size={12} /> Volver
      </Link>

      <h1 className="font-display text-2xl text-ink mb-1">Papelera</h1>
      <p className="text-sm text-ink/50 font-body mb-6">Elementos eliminados que puedes restaurar.</p>

      <div className="flex items-center gap-1.5 mb-6 border-b border-ink/10">
        <button onClick={() => setTab('citas')} className={`flex items-center gap-1.5 px-3 py-2.5 text-sm font-body border-b-2 -mb-px transition ${tab === 'citas' ? 'border-ink text-ink font-medium' : 'border-transparent text-ink/40 hover:text-ink/70'}`}>
          <FiCalendar size={14} /> Citas
        </button>
        <button onClick={() => setTab('resenas')} className={`flex items-center gap-1.5 px-3 py-2.5 text-sm font-body border-b-2 -mb-px transition ${tab === 'resenas' ? 'border-ink text-ink font-medium' : 'border-transparent text-ink/40 hover:text-ink/70'}`}>
          <FiStar size={14} /> Reseñas
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-ink/40 font-body">Cargando...</p>
      ) : tab === 'citas' ? (
        appointments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink/15 py-16 text-center">
            <p className="text-sm text-ink/40 font-body">No hay citas eliminadas.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {appointments.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white p-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-body text-sm text-ink truncate">{a.client?.name ?? 'Cliente eliminado'}</p>
                    <Badge tone={STATUS_TONES[a.status]}>{STATUS_LABELS[a.status]}</Badge>
                  </div>
                  <p className="text-xs text-ink/40 font-body truncate">{a.service?.name} · {formatDate(a.date)}</p>
                  {a.deleted_at && <p className="text-[11px] text-ink/30 font-mono mt-1">Eliminada {timeAgo(a.deleted_at)}</p>}
                </div>
                <button onClick={() => restoreAppointment(a.id)} className="shrink-0 flex items-center gap-1.5 rounded-lg border border-teal/40 bg-teal/5 px-3 py-1.5 text-xs font-semibold font-body text-teal hover:bg-teal/15 transition">
                  <FiRotateCcw size={13} /> Restaurar
                </button>
              </div>
            ))}
          </div>
        )
      ) : reviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ink/15 py-16 text-center">
          <p className="text-sm text-ink/40 font-body">No hay reseñas eliminadas.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {reviews.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white p-4">
              <div className="min-w-0">
                <p className="font-body text-sm text-ink truncate">{r.client.name}</p>
                {r.comment && <p className="text-xs text-ink/40 font-body truncate italic">"{r.comment}"</p>}
                {r.deleted_at && <p className="text-[11px] text-ink/30 font-mono mt-1">Eliminada {timeAgo(r.deleted_at)}</p>}
              </div>
              <button onClick={() => restoreReview(r.id)} className="shrink-0 flex items-center gap-1.5 rounded-lg border border-teal/40 bg-teal/5 px-3 py-1.5 text-xs font-semibold font-body text-teal hover:bg-teal/15 transition">
                <FiRotateCcw size={13} /> Restaurar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}