import { FiClock } from 'react-icons/fi';
import { Avatar } from '../ui/Avatar';
import { AGENDA_START_HOUR, AGENDA_END_HOUR, AGENDA_PX_PER_MIN, agendaMinutesSince } from '../../lib/agendaTime';
import type { Appointment, AppointmentStatus, Worker } from '../../types';

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  pendiente: 'bg-brass/15 border-brass/60 text-brass',
  confirmada: 'bg-teal/15 border-teal/60 text-teal',
  completada: 'bg-ink/8 border-ink/25 text-ink/60',
  cancelada: 'bg-red-50 border-red-200 text-red-400 line-through opacity-60',
  no_asistio: 'bg-red-50 border-red-300 text-red-500',
  expirada: 'bg-red-50 border-red-300 text-red-500',
};

export function WorkerColumn({ worker, appointments, onSelect }: {
  worker: Worker;
  appointments: Appointment[];
  onSelect: (apt: Appointment) => void;
}) {
  const totalMinutes = (AGENDA_END_HOUR - AGENDA_START_HOUR) * 60;

  return (
    <div className="flex-1 min-w-[200px] border-r border-ink/10 last:border-r-0">
      <div className="h-14 flex items-center gap-2 px-3 border-b border-ink/10 bg-white sticky top-0 z-10">
        <Avatar src={worker.photo} name={worker.name} size={26} />
        <div className="min-w-0">
          <p className="text-xs font-body font-medium text-ink truncate">{worker.name}</p>
          <p className="text-[10px] text-ink/40 font-mono">{appointments.length} cita{appointments.length === 1 ? '' : 's'}</p>
        </div>
      </div>

      <div className="relative" style={{ height: totalMinutes * AGENDA_PX_PER_MIN }}>
        {Array.from({ length: AGENDA_END_HOUR - AGENDA_START_HOUR + 1 }, (_, i) => (
          <div key={i} className="absolute left-0 right-0 border-t border-ink/[0.06]" style={{ top: i * 60 * AGENDA_PX_PER_MIN }} />
        ))}

        {appointments.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-xs text-ink/25 font-body">Sin citas</p>
          </div>
        )}

        {appointments.map((apt) => {
          const top = agendaMinutesSince(apt.start_time) * AGENDA_PX_PER_MIN;
          const height = Math.max((agendaMinutesSince(apt.end_time) - agendaMinutesSince(apt.start_time)) * AGENDA_PX_PER_MIN, 28);
          const style = STATUS_STYLES[apt.status];
          const roomy = height > 44;
          const clientName = apt.client?.name ?? 'Cliente';
          const serviceName = apt.service?.name ?? '';

          return (
            <button
              key={apt.id}
              onClick={() => onSelect(apt)}
              title={`${clientName}${serviceName ? ` · ${serviceName}` : ''}`}
              style={{ top, height, transformOrigin: 'top center' }}
              className={`
                group absolute left-1.5 right-1.5 border-l-[3px] text-left transition-all duration-200 ease-in-out
                overflow-hidden
                hover:z-50 hover:scale-110 hover:overflow-visible hover:brightness-95
                ${roomy ? 'px-2 py-1' : 'px-2 py-0.5'}
                ${style}
              `}
            >
              <div className="flex items-center gap-1 text-[10px] font-mono truncate group-hover:whitespace-normal group-hover:overflow-visible">
                <FiClock size={9} className="shrink-0" />
                {apt.start_time.slice(0, 5)}
              </div>
              <p className="text-[11px] font-medium font-body truncate group-hover:whitespace-normal group-hover:overflow-visible">{clientName}</p>
              {roomy && <p className="text-[10px] font-body truncate opacity-70 group-hover:whitespace-normal group-hover:overflow-visible">{serviceName}</p>}
            </button>
          );
        })}
      </div>
    </div>
  );
}