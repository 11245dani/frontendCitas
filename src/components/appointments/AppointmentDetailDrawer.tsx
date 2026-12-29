import { useEffect, useState } from 'react';
import { FiPhone, FiMail, FiClock, FiCalendar, FiFileText, FiMessageCircle, FiStar } from 'react-icons/fi';
import { isAxiosError } from 'axios';
import { Drawer } from '../ui/Drawer';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { appointmentsApi } from '../../api/appointments';
import { availabilityApi } from '../../api/schedule';
import { alerts } from '../../lib/alerts';
import { formatCurrency, formatDuration, formatDate } from '../../lib/format';
import { STATUS_LABELS, STATUS_TONES } from '../../lib/appointmentStatus';
import { useAuth } from '../../context/AuthContext';
import { whatsappLink } from '../../lib/whatsapp';
import type { Appointment, AvailabilitySlot, ApiError } from '../../types';

export function AppointmentDetailDrawer({ open, onClose, appointment, onUpdated }: {
  open: boolean;
  onClose: () => void;
  appointment: Appointment | null;
  onUpdated: () => void;
}) {
  const { user } = useAuth();
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [rescheduling, setRescheduling] = useState(false);
  const [newDate, setNewDate] = useState('');
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [completingVisible, setCompletingVisible] = useState(false);
  const [actualEndTime, setActualEndTime] = useState('');

  useEffect(() => {
    setRescheduling(false);
    setCompletingVisible(false);
  }, [appointment?.id, open]);

  if (!appointment) return null;

  const isActive = appointment.status === 'pendiente' || appointment.status === 'confirmada';

  // Valoración del trabajador
  const workerRating = appointment?.worker?.reviews_avg_rating
    ? Number(appointment.worker.reviews_avg_rating)
    : null;

  async function run(action: string, fn: () => Promise<unknown>, successMsg: string, options?: { close?: boolean; refresh?: boolean }) {
    setLoadingAction(action);
    try {
      await fn();
      alerts.success(successMsg);
      if (options?.refresh !== false) onUpdated();
      if (options?.close !== false) onClose();
    } catch (err) {
      alerts.error(isAxiosError<ApiError>(err) ? err.response?.data.message ?? 'No pudimos completar la acción.' : 'No pudimos completar la acción.');
    } finally {
      setLoadingAction(null);
    }
  }

  async function handleCancel() {
    const confirmed = await alerts.confirm('El cliente será notificado y se liberará el horario.', 'Sí, cancelar cita');
    if (confirmed) run('cancel', () => appointmentsApi.cancel(appointment!.id), 'Cita cancelada.');
  }

  async function handleNoShow() {
    const confirmed = await alerts.confirm('Se marcará como inasistencia y se notificará a la lista de espera si aplica.', 'Sí, marcar');
    if (confirmed) run('no_asistio', () => appointmentsApi.updateStatus(appointment!.id, 'no_asistio'), 'Marcada como inasistencia.');
  }

  async function handleDeleteFromHistory() {
    const confirmed = await alerts.confirm('Se ocultará del historial visible (no se pierde el registro).', 'Sí, eliminar');
    if (confirmed) run('delete', () => appointmentsApi.remove(appointment!.id), 'Cita eliminada del historial.');
  }

  function openCompleting() {
    setActualEndTime(appointment!.end_time.slice(0, 5));
    setCompletingVisible(true);
  }

  async function loadSlots(date: string) {
    if (!user?.business || !appointment?.service_id || !appointment.worker_id) return;
    setLoadingSlots(true);
    setSlots([]);
    try {
      const res = await availabilityApi.check(user.business.id, appointment.service_id, date, appointment.worker_id);
      setSlots(res.data.slots);
    } catch {
      alerts.error('No pudimos calcular la disponibilidad.');
    } finally {
      setLoadingSlots(false);
    }
  }

  const waMessage = `Hola ${appointment.client?.name ?? ''}, te escribimos de ${user?.business?.name ?? 'nuestro negocio'} sobre tu cita del ${formatDate(appointment.date)} a las ${appointment.start_time.slice(0, 5)}.`;
  const waLink = whatsappLink(appointment.client?.phone, waMessage);

  return (
    <Drawer open={open} onClose={onClose} title="Detalle de la cita">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Badge tone={STATUS_TONES[appointment.status]}>{STATUS_LABELS[appointment.status]}</Badge>
          <span className="text-xs text-ink/40 font-mono">#{appointment.id}</span>
        </div>

        <div className="space-y-3">
          <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Cliente</h3>
          <div className="flex items-center gap-3">
            <Avatar
              src={appointment.client?.photo}
              name={appointment.client?.name ?? 'Cliente eliminado'}
              size={36}
            />
            <span className="text-sm font-body text-ink">{appointment.client?.name ?? 'Cliente eliminado'}</span>
          </div>
          {appointment.client?.email && <div className="flex items-center gap-2 text-sm font-body text-ink/70"><FiMail size={14} className="text-ink/40" /> {appointment.client.email}</div>}
          {appointment.client?.phone && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-body text-ink/70"><FiPhone size={14} className="text-ink/40" /> {appointment.client.phone}</div>
              {waLink && (
                <a href={waLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-semibold text-teal hover:underline font-body">
                  <FiMessageCircle size={13} /> WhatsApp
                </a>
              )}
            </div>
          )}
        </div>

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
                <span className="text-sm font-body text-ink">{appointment.worker.name}</span>
                {workerRating !== null && (
                  <div className="flex items-center gap-1 text-xs text-brass mt-0.5">
                    <FiStar size={12} className="fill-brass" />
                    {workerRating.toFixed(1)}
                    <span className="text-ink/30">({appointment.worker.reviews_count})</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Servicio</h3>
          <div className="flex items-center gap-2 text-sm font-body text-ink"><FiFileText size={14} className="text-ink/40" /> {appointment.service?.name ?? 'Servicio eliminado'}</div>
          {appointment.service && (
            appointment.discount_percentage ? (
              <div className="pl-6 space-y-0.5">
                <p className="text-xs text-ink/30 font-body line-through">{formatCurrency(appointment.service_price ?? appointment.service.price)}</p>
                <p className="text-xs text-brass font-body font-semibold">{formatCurrency(appointment.final_price ?? appointment.service.price)} a cobrar · {appointment.discount_percentage}% de descuento</p>
                <p className="text-xs text-ink/40 font-body">{formatDuration(appointment.service.duration_minutes)}</p>
              </div>
            ) : (
              <p className="text-xs text-ink/50 font-body pl-6">{formatCurrency(appointment.service.price)} · {formatDuration(appointment.service.duration_minutes)}</p>
            )
          )}
        </div>

        <div className="space-y-3">
          <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Fecha y hora</h3>
          <div className="flex items-center gap-2 text-sm font-body text-ink"><FiCalendar size={14} className="text-ink/40" /> {formatDate(appointment.date)}</div>
          <div className="flex items-center gap-2 text-sm font-body text-ink"><FiClock size={14} className="text-ink/40" /> {appointment.start_time.slice(0, 5)} – {appointment.end_time.slice(0, 5)}</div>
          {appointment.actual_end_time && (
            <p className="text-xs text-teal font-body pl-6">Terminó a las {appointment.actual_end_time.slice(0, 5)} (ese tiempo ya quedó libre en tu agenda)</p>
          )}
          {appointment.checked_in_at && (
            <p className="text-xs text-teal font-body pl-6">Cliente registrado a las {new Date(appointment.checked_in_at).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}</p>
          )}
        </div>

        {appointment.notes && (
          <div className="space-y-2">
            <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Notas del cliente</h3>
            <p className="text-sm font-body text-ink/70 italic">"{appointment.notes}"</p>
          </div>
        )}

        {isActive && !rescheduling && (
          <div className="space-y-2 pt-4 border-t border-ink/10">
            <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-3">Acciones</h3>

            {appointment.status === 'pendiente' && (
              <Button onClick={() => run('confirmada', () => appointmentsApi.updateStatus(appointment.id, 'confirmada'), 'Cita confirmada.')} loading={loadingAction === 'confirmada'}>
                Confirmar cita
              </Button>
            )}

            {appointment.status === 'confirmada' && !completingVisible && (
              <Button onClick={openCompleting}>Marcar como completada</Button>
            )}

            {completingVisible && (
              <div className="space-y-2 rounded-lg border border-teal/30 bg-teal/5 p-3">
                <label className="block text-xs text-ink/60 font-body">
                  ¿A qué hora terminó realmente? Si fue antes de lo previsto, ese tiempo se libera en tu agenda automáticamente.
                </label>
                <input
                  type="time"
                  value={actualEndTime}
                  min={appointment.start_time.slice(0, 5)}
                  max={appointment.end_time.slice(0, 5)}
                  onChange={(e) => setActualEndTime(e.target.value)}
                  className="rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brass/40"
                />
                <div className="flex gap-2 pt-1">
                  <Button
                    onClick={() => run('completada', () => appointmentsApi.updateStatus(appointment.id, 'completada', actualEndTime), 'Cita marcada como completada.')}
                    loading={loadingAction === 'completada'}
                  >
                    Confirmar
                  </Button>
                  <Button variant="outline" onClick={() => setCompletingVisible(false)}>Cancelar</Button>
                </div>
              </div>
            )}

            {!completingVisible && (
              <>
                <Button variant="outline" onClick={() => setRescheduling(true)}>Reprogramar</Button>
                <Button variant="outline" onClick={handleNoShow} loading={loadingAction === 'no_asistio'}>Marcar no asistió</Button>

                <button onClick={handleCancel} disabled={loadingAction === 'cancel'} className="w-full rounded-lg px-4 py-2.5 text-sm font-semibold font-body text-red-500 hover:bg-red-50 transition disabled:opacity-60">
                  {loadingAction === 'cancel' ? 'Cargando...' : 'Cancelar cita'}
                </button>
              </>
            )}
          </div>
        )}

        {!isActive && (
          <div className="pt-4 border-t border-ink/10">
            <button onClick={handleDeleteFromHistory} disabled={loadingAction === 'delete'} className="w-full rounded-lg border border-ink/15 px-4 py-2.5 text-sm font-medium font-body text-ink/60 hover:bg-ink/5 transition disabled:opacity-60">
              {loadingAction === 'delete' ? 'Cargando...' : 'Eliminar del historial'}
            </button>
          </div>
        )}

        {rescheduling && (
          <div className="space-y-3 pt-4 border-t border-ink/10">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Nueva fecha</h3>
              <button onClick={() => setRescheduling(false)} className="text-xs text-ink/40 hover:text-ink transition">Cancelar</button>
            </div>
            <input
              type="date"
              value={newDate}
              onChange={(e) => { setNewDate(e.target.value); if (e.target.value) loadSlots(e.target.value); }}
              className="w-full rounded-lg border border-ink/15 px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brass/40 focus:border-brass"
            />

            {loadingSlots && <p className="text-xs text-ink/40 font-body">Calculando horarios...</p>}
            {!loadingSlots && newDate && slots.length === 0 && <p className="text-xs text-ink/40 font-body italic">Sin horarios disponibles ese día.</p>}

            {slots.length > 0 && (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {slots.map((s) => (
                    <button
                      key={s.start_time}
                      onClick={() => run('reschedule', () => appointmentsApi.reschedule(appointment.id, newDate, s.start_time), 'Cita reprogramada.')}
                      disabled={loadingAction === 'reschedule'}
                      className="rounded-full border border-teal/40 bg-teal/5 text-teal text-xs font-mono px-2.5 py-1 hover:bg-teal/15 transition disabled:opacity-60"
                    >
                      {s.start_time}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-ink/40 font-body">
                  Último horario posible: {slots[slots.length - 1].start_time} (termina a las {slots[slots.length - 1].end_time})
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </Drawer>
  );
}