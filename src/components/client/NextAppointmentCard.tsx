import { Link } from 'react-router-dom';
import { FiCalendar, FiClock, FiUser } from 'react-icons/fi';
import { Badge } from '../ui/Badge';
import { CountdownBadge } from './CountdownBadge';
import { RemainingBadge } from './RemainingBadge';
import { formatDate } from '../../lib/format';
import { isAppointmentOngoing } from '../../lib/ongoing';
import { STATUS_LABELS, STATUS_TONES } from '../../lib/appointmentStatus';
import type { Appointment, SameDayAppointmentSummary } from '../../types';

interface NextAppointmentCardProps {
  appointment: Appointment | null;
  lastCompletedToday?: Appointment | null;
  sameDayAppointments?: SameDayAppointmentSummary[];
  onSelect: (id: number) => void;
}

export function NextAppointmentCard({ appointment, lastCompletedToday = null, sameDayAppointments = [], onSelect }: NextAppointmentCardProps) {
  const ongoingOthers = sameDayAppointments.filter((a) => a.ongoing);
  const otherCount = sameDayAppointments.length;

  if (!appointment) {
    if (lastCompletedToday) {
      return (
        <button onClick={() => onSelect(lastCompletedToday.id)} className="w-full h-full text-left rounded-xl border border-ink/10 bg-white p-5 hover:border-brass transition">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Cita de hoy</span>
            <Badge tone="neutral">Completada</Badge>
          </div>
          <p className="font-display text-xl text-ink mb-1">{lastCompletedToday.service?.name}</p>
          <p className="text-sm text-ink/50 font-body mb-4">{lastCompletedToday.business?.name}</p>
          <div className="flex items-center gap-4 text-sm font-body text-ink/70 flex-wrap">
            <span className="flex items-center gap-1.5"><FiClock size={13} className="text-ink/40" /> {lastCompletedToday.start_time.slice(0, 5)} – {lastCompletedToday.end_time.slice(0, 5)}</span>
            {lastCompletedToday.worker && (
              <span className="flex items-center gap-1.5"><FiUser size={13} className="text-ink/40" /> {lastCompletedToday.worker.name}</span>
            )}
          </div>
        </button>
      );
    }

    return (
      <div className="h-full flex items-center justify-center rounded-xl border border-dashed border-ink/15 bg-white p-6 text-center">
        <p className="text-sm text-ink/40 font-body">No tienes citas próximas.</p>
      </div>
    );
  }

  const ongoing = isAppointmentOngoing(appointment.date, appointment.start_time, appointment.end_time);

  return (
    <div className="w-full h-full rounded-xl border border-ink/10 bg-white p-5 hover:border-brass transition">
      <button onClick={() => onSelect(appointment.id)} className="w-full text-left">
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Tu próxima cita</span>
          {ongoing ? (
            <span className="flex items-center gap-1.5 rounded-full bg-teal/10 px-2.5 py-1 text-xs font-medium font-body text-teal">
              <span className="h-1.5 w-1.5 rounded-full bg-teal animate-pulse" /> En curso
            </span>
          ) : (
            <Badge tone={STATUS_TONES[appointment.status]}>{STATUS_LABELS[appointment.status]}</Badge>
          )}
        </div>

        <p className="font-display text-xl text-ink mb-1">{appointment.service?.name}</p>
        <p className="text-sm text-ink/50 font-body mb-4">{appointment.business?.name}</p>

        <div className="flex items-center gap-4 text-sm font-body text-ink/70 flex-wrap">
          <span className="flex items-center gap-1.5"><FiCalendar size={13} className="text-ink/40" /> {formatDate(appointment.date)}</span>
          <span className="flex items-center gap-1.5"><FiClock size={13} className="text-ink/40" /> {appointment.start_time.slice(0, 5)}</span>
          {appointment.worker && (
            <span className="flex items-center gap-1.5"><FiUser size={13} className="text-ink/40" /> {appointment.worker.name}</span>
          )}
        </div>

        <div className="mt-3 pt-3 border-t border-ink/10">
          <span className={`text-xs font-mono font-semibold ${ongoing ? 'text-teal' : 'text-brass'}`}>
            {ongoing ? <RemainingBadge date={appointment.date} time={appointment.end_time} /> : <CountdownBadge date={appointment.date} time={appointment.start_time} />}
          </span>
        </div>
      </button>

      {ongoingOthers.length > 0 ? (
        <div className="mt-3 space-y-1.5">
          {ongoingOthers.map((a) => (
            <button key={a.id} onClick={() => onSelect(a.id)} className="w-full flex items-center justify-between gap-2 rounded-lg bg-teal/5 px-3 py-2 text-left hover:bg-teal/10 transition">
              <span className="flex items-center gap-1.5 text-xs font-body text-teal truncate">
                <span className="h-1.5 w-1.5 rounded-full bg-teal animate-pulse shrink-0" /> {a.service}{a.worker ? ` · ${a.worker}` : ''}
              </span>
              <span className="text-[10px] font-mono text-teal/70 shrink-0">En curso</span>
            </button>
          ))}
        </div>
      ) : otherCount > 0 ? (
        <Link to="/app/citas" className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-ink/5 px-3 py-2 text-xs font-medium font-body text-ink/60 hover:bg-ink/10 hover:text-ink transition">
          + {otherCount} cita{otherCount === 1 ? '' : 's'} más hoy
        </Link>
      ) : null}
    </div>
  );
}