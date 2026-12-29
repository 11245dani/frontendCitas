import { useEffect, useState } from 'react';
import {
  FiCalendar,
  FiClock,
  FiFileText,
  FiMessageCircle,
  FiStar,
  FiChevronDown,
  FiChevronUp,
  FiGrid,
  FiCheckCircle,
} from 'react-icons/fi';
import { isAxiosError } from 'axios';
import { Drawer } from '../ui/Drawer';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { appointmentsApi } from '../../api/appointments';
import { availabilityApi } from '../../api/schedule';
import { reviewsApi } from '../../api/reviews';
import { alerts } from '../../lib/alerts';
import { whatsappLink } from '../../lib/whatsapp';
import { formatCurrency, formatDuration, formatDate } from '../../lib/format';
import { STATUS_LABELS, STATUS_TONES } from '../../lib/appointmentStatus';
import type { Appointment, AvailabilitySlot, ApiError } from '../../types';
import { AddToCalendarMenu } from '../ui/AddToCalendarMenu';
import { ShareMenu } from '../ui/ShareMenu';
import { isAppointmentOngoing } from '../../lib/ongoing';
import { AppointmentQRCode } from './AppointmentQRCode';

export function ClientAppointmentDetailDrawer({
  open,
  onClose,
  appointmentId,
  onUpdated,
}: {
  open: boolean;
  onClose: () => void;
  appointmentId: number | null;
  onUpdated: () => void;
}) {
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);  
  const [showQR, setShowQR] = useState(false);


  const [rescheduling, setRescheduling] = useState(false);
  const [newDate, setNewDate] = useState('');
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Reseña dual
  const [ratingWorker, setRatingWorker] = useState(5);
  const [ratingBusiness, setRatingBusiness] = useState(5);
  const [comment, setComment] = useState('');
  const [showBusinessRating, setShowBusinessRating] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [alreadyReviewedWorker, setAlreadyReviewedWorker] = useState(false);
  const [alreadyReviewedBusiness, setAlreadyReviewedBusiness] = useState(false);

  useEffect(() => {
    if (!open || !appointmentId) return;
    setLoading(true);
    setRescheduling(false);
    appointmentsApi
      .show(appointmentId)
      .then((res) => {
        setAppointment(res.data);
        const reviews = res.data.reviews ?? [];
        const hasWorkerReview = reviews.some((r: any) => r.worker_id !== null);
        const hasBusinessReview = reviews.some((r: any) => r.worker_id === null);
        setAlreadyReviewedWorker(hasWorkerReview);
        setAlreadyReviewedBusiness(hasBusinessReview);
      })
      .catch(() => alerts.error('No pudimos cargar la cita.'))
      .finally(() => setLoading(false));
  }, [open, appointmentId]);

  if (!open) return null;

  const isActive =
    appointment?.status === 'pendiente' || appointment?.status === 'confirmada';
  const waLink = appointment?.business
    ? whatsappLink(
        appointment.business.phone,
        `Hola, tengo una cita el ${formatDate(appointment.date)} a las ${appointment.start_time.slice(0, 5)} y quisiera comunicarme.`
      )
    : null;

  async function handleCancel() {
    if (!appointment) return;
    const confirmed = await alerts.confirm(
      'Se liberará el horario y el negocio será notificado.',
      'Sí, cancelar'
    );
    if (!confirmed) return;
    setActionLoading('cancel');
    try {
      await appointmentsApi.cancel(appointment.id);
      alerts.success('Cita cancelada.');
      onUpdated();
      onClose();
    } catch {
      alerts.error('No pudimos cancelar la cita.');
    } finally {
      setActionLoading(null);
    }
  }

  function loadSlots(date: string) {
    if (!appointment?.business_id || !appointment.service_id || !appointment.worker?.id) return;
    setLoadingSlots(true);
    setSlots([]);
    availabilityApi
      .check(appointment.business_id, appointment.service_id, date, appointment.worker.id)
      .then((res) => setSlots(res.data.slots))
      .catch(() => alerts.error('No pudimos calcular la disponibilidad.'))
      .finally(() => setLoadingSlots(false));
  }

  async function handleReschedule(startTime: string) {
    if (!appointment) return;
    setActionLoading('reschedule');
    try {
      await appointmentsApi.reschedule(appointment.id, newDate, startTime);
      alerts.success('Cita reprogramada.');
      onUpdated();
      onClose();
    } catch (err) {
      alerts.error(
        isAxiosError<ApiError>(err)
          ? err.response?.data.message ?? 'No pudimos reprogramar.'
          : 'No pudimos reprogramar.'
      );
    } finally {
      setActionLoading(null);
    }
  }

  async function handleSubmitReview() {
    if (!appointment) return;
    setSubmittingReview(true);

    const promises: Promise<any>[] = [];

    if (!alreadyReviewedWorker && appointment.worker?.id) {
      promises.push(
        reviewsApi.create({
          appointment_id: appointment.id,
          rating: ratingWorker,
          comment: comment || undefined,
          worker_id: appointment.worker.id,
        })
      );
    }

    if (showBusinessRating && !alreadyReviewedBusiness) {
      promises.push(
        reviewsApi.create({
          appointment_id: appointment.id,
          rating: ratingBusiness,
          comment: comment || undefined,
        })
      );
    }

    try {
      await Promise.all(promises);
      alerts.success('¡Gracias por tus reseñas!');
      onUpdated();
      onClose();
    } catch (err) {
      alerts.error(
        isAxiosError<ApiError>(err) && err.response?.status === 422
          ? err.response.data.message ?? 'No pudimos enviar la reseña.'
          : 'No pudimos enviar las reseñas.'
      );
    } finally {
      setSubmittingReview(false);
    }
  }

  const workerRating = appointment?.worker?.reviews_avg_rating
    ? Number(appointment.worker.reviews_avg_rating)
    : null;

  return (
    <Drawer open={open} onClose={onClose} title="Detalle de tu cita">
      {loading || !appointment ? (
        <p className="text-sm text-ink/40 font-body">Cargando...</p>
      ) : (
        <div className="space-y-6">
          {/* Encabezado */}
    <div className="flex items-center justify-between">
          {isAppointmentOngoing(appointment.date, appointment.start_time, appointment.end_time) ? (
            <span className="flex items-center gap-1.5 rounded-full bg-teal/10 px-2.5 py-1 text-xs font-medium font-body text-teal">
              <span className="h-1.5 w-1.5 rounded-full bg-teal animate-pulse" /> En curso
            </span>
          ) : (
            <Badge tone={STATUS_TONES[appointment.status]}>{STATUS_LABELS[appointment.status]}</Badge>
          )}
          {waLink && (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs font-semibold text-teal hover:underline font-body"
              >
                <FiMessageCircle size={13} /> Contactar por WhatsApp
              </a>
            )}
          </div>

          {/* Negocio */}
          <p className="font-display text-lg text-ink">{appointment.business?.name}</p>

          {/* Cliente */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Cliente</h3>
            <div className="flex items-center gap-3">
              <Avatar
                src={appointment.client?.photo}
                name={appointment.client?.name ?? 'Tú'}
                size={36}
              />
              <p className="text-sm font-body text-ink">Tú</p>
            </div>
          </div>

          {/* Trabajador */}
          {appointment.worker && (
            <div className="space-y-3">
              <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Trabajador</h3>
              <div className="flex items-center gap-3">
                <Avatar
                  src={appointment.worker.photo}
                  name={appointment.worker.name}
                  size={36}
                />
                <div>
                  <p className="text-sm font-body text-ink">{appointment.worker.name}</p>
                  {workerRating !== null && (
                    <div className="flex items-center gap-1 text-xs text-brass">
                      <FiStar size={12} className="fill-brass" />
                      {workerRating.toFixed(1)}
                      <span className="text-ink/30">
                        ({appointment.worker.reviews_count})
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Servicio */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Servicio</h3>
            <div className="flex items-center gap-2 text-sm font-body text-ink/70">
              <FiFileText size={14} className="text-ink/40" /> {appointment.service?.name}
            </div>
            {appointment.service && (
              appointment.discount_percentage ? (
                <div className="pl-6 space-y-0.5">
                  <p className="text-xs text-ink/30 font-body line-through">{formatCurrency(appointment.service_price ?? appointment.service.price)}</p>
                  <p className="text-xs text-brass font-body font-semibold">{formatCurrency(appointment.final_price ?? appointment.service.price)} · {appointment.discount_percentage}% de descuento aplicado</p>
                  <p className="text-xs text-ink/40 font-body">{formatDuration(appointment.service.duration_minutes)}</p>
                </div>
              ) : (
                <p className="text-xs text-ink/50 font-body pl-6">
                  {formatCurrency(appointment.service.price)} · {formatDuration(appointment.service.duration_minutes)}
                </p>
              )
            )}
          </div>

          {/* Fecha y hora */}
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Fecha y hora</h3>
            <div className="flex items-center gap-2 text-sm font-body text-ink/70">
              <FiCalendar size={14} className="text-ink/40" /> {formatDate(appointment.date)}
            </div>
            <div className="flex items-center gap-2 text-sm font-body text-ink/70">
              <FiClock size={14} className="text-ink/40" /> {appointment.start_time.slice(0, 5)} – {appointment.end_time.slice(0, 5)}
            </div>
            {appointment.checked_in_at && (
              <div className="flex items-center gap-2 text-sm font-body text-teal"><FiCheckCircle size={14} /> Ya te registraste en el negocio</div>
            )}
          </div>

          {/* Notas */}
{appointment.notes && (
  <div className="space-y-2">
    <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">
      Notas
    </h3>
    <p className="text-sm font-body text-ink/60 italic">
      "{appointment.notes}"
    </p>
  </div>
)}

{isActive && (
  <>
    <div className="flex flex-wrap items-center gap-2">
      <AddToCalendarMenu
        event={{
          title: `${appointment.service?.name ?? 'Cita'} · ${appointment.business?.name ?? ''}`,
          description: appointment.notes ?? undefined,
          location: appointment.business?.address ?? undefined,
          date: appointment.date,
          startTime: appointment.start_time,
          endTime: appointment.end_time,
        }}
      />

      <ShareMenu text={`Tengo una cita en ${appointment.business?.name ?? ''} el ${formatDate(appointment.date)} a las ${appointment.start_time.slice(0, 5)}.`} />

      <button
        onClick={() => setShowQR((v) => !v)}
        className="flex items-center gap-1.5 rounded-lg border border-ink/15 px-3 py-1.5 text-xs font-medium font-body text-ink hover:bg-ink/5 transition"
      >
        <FiGrid size={12} />
        {showQR ? 'Ocultar' : 'Ver'} código
      </button>
    </div>

    {showQR && (
      <div className="mt-4">
        <AppointmentQRCode appointmentId={appointment.id} />
      </div>
    )}
  </>
)}
{/* Acciones (solo si está activa y no reprogramando) */}
{isActive && !rescheduling && (
            <div className="space-y-2 pt-4 border-t border-ink/10">
              <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-3">Acciones</h3>
              <Button
                variant="outline"
                onClick={() => {
                  setRescheduling(true);
                  setNewDate('');
                }}
              >
                Reprogramar
              </Button>
              <button
                onClick={handleCancel}
                disabled={actionLoading === 'cancel'}
                className="w-full rounded-lg px-4 py-2.5 text-sm font-semibold font-body text-red-500 hover:bg-red-50 transition disabled:opacity-60"
              >
                {actionLoading === 'cancel' ? 'Cargando...' : 'Cancelar cita'}
              </button>
            </div>
          )}

          {/* Reprogramación */}
          {rescheduling && (
            <div className="space-y-3 pt-4 border-t border-ink/10">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Nueva fecha</h3>
                <button onClick={() => setRescheduling(false)} className="text-xs text-ink/40 hover:text-ink transition">Cancelar</button>
              </div>
              <input
                type="date"
                value={newDate}
                onChange={(e) => {
                  setNewDate(e.target.value);
                  if (e.target.value) loadSlots(e.target.value);
                }}
                className="w-full rounded-lg border border-ink/15 px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brass/40 focus:border-brass"
              />
              {loadingSlots && <p className="text-xs text-ink/40 font-body">Calculando horarios...</p>}
              {!loadingSlots && newDate && slots.length === 0 && (
                <p className="text-xs text-ink/40 font-body italic">Sin horarios disponibles ese día.</p>
              )}
              {slots.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {slots.map((s) => (
                    <button
                      key={s.start_time}
                      onClick={() => handleReschedule(s.start_time)}
                      disabled={actionLoading === 'reschedule'}
                      className="rounded-full border border-teal/40 bg-teal/5 text-teal text-xs font-mono px-2.5 py-1 hover:bg-teal/15 transition disabled:opacity-60"
                    >
                      {s.start_time}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Sección de reseña (solo si completada) */}
          {appointment.status === 'completada' && (
            <div className="space-y-4 pt-4 border-t border-ink/10">
              {alreadyReviewedWorker && alreadyReviewedBusiness ? (
                <p className="text-sm text-ink/40 font-body italic">Ya dejaste tus reseñas para esta cita.</p>
              ) : (
                <>
                  <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Dejar reseña</h3>

                  {!alreadyReviewedWorker && (
                    <div>
                      <p className="text-xs font-body text-ink/70 mb-1">
                        ¿Cómo calificarías a {appointment.worker?.name ?? 'tu profesional'}?
                      </p>
                      <StarSelector value={ratingWorker} onChange={setRatingWorker} />
                    </div>
                  )}

                  {!showBusinessRating && !alreadyReviewedBusiness && (
                    <button
                      type="button"
                      onClick={() => setShowBusinessRating(true)}
                      className="flex items-center gap-1 text-xs text-brass hover:underline font-body"
                    >
                      <FiChevronDown size={14} /> También quiero calificar al negocio
                    </button>
                  )}

                  {showBusinessRating && !alreadyReviewedBusiness && (
                    <>
                      <div>
                        <p className="text-xs font-body text-ink/70 mb-1">¿Y al negocio en general?</p>
                        <StarSelector value={ratingBusiness} onChange={setRatingBusiness} />
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowBusinessRating(false)}
                        className="flex items-center gap-1 text-xs text-ink/50 hover:text-ink font-body"
                      >
                        <FiChevronUp size={14} /> Ocultar
                      </button>
                    </>
                  )}

                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Cuéntanos cómo te fue (opcional)"
                    rows={3}
                    className="w-full rounded-lg border border-ink/15 bg-white px-3 py-2.5 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40 focus:border-brass resize-none"
                  />

                  <Button
                    onClick={handleSubmitReview}
                    loading={submittingReview}
                    disabled={!alreadyReviewedWorker && ratingWorker === 0}
                  >
                    Enviar reseña{showBusinessRating ? 's' : ''}
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}
// Selector de estrellas reutilizable
function StarSelector({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n === value ? 0 : n)}
          aria-label={`${n} estrella${n > 1 ? 's' : ''}`}
          className="p-1.5"
        >
          <FiStar
            size={20}
            className={n <= value ? 'fill-brass text-brass' : 'text-ink/15'}
          />
        </button>
      ))}
    </div>
  );
}