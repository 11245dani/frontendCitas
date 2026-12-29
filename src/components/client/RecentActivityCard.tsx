import { FiCalendar, FiClock } from 'react-icons/fi';
import { Badge } from '../ui/Badge';
import { formatDate } from '../../lib/format';
import { STATUS_LABELS, STATUS_TONES } from '../../lib/appointmentStatus';
import type { Appointment } from '../../types';

export function RecentActivityCard({ appointments, onSelect }: { appointments: Appointment[]; onSelect: (apt: Appointment) => void }) {
  return (
    <div className="rounded-xl border border-ink/10 bg-white p-5">
      <h2 className="font-display text-base text-ink mb-4">Actividad reciente</h2>
      {appointments.length === 0 ? (
        <p className="text-sm text-ink/40 font-body">Aún no tienes historial.</p>
      ) : (
        <div className="space-y-2">
          {appointments.map((apt) => (
            <button
              key={apt.id}
              onClick={() => onSelect(apt)}
              className="w-full flex items-center justify-between gap-3 rounded-lg border border-ink/10 px-3 py-2.5 text-left hover:border-brass transition"
            >
              <div className="min-w-0">
                <p className="text-sm font-body text-ink truncate">{apt.service?.name}</p>
                <p className="text-xs text-ink/40 font-body truncate">{apt.business?.name}</p>
                <div className="flex items-center gap-3 mt-1 text-[11px] text-ink/30 font-mono">
                  <span className="flex items-center gap-1"><FiCalendar size={10} /> {formatDate(apt.date)}</span>
                  <span className="flex items-center gap-1"><FiClock size={10} /> {apt.start_time.slice(0, 5)}</span>
                </div>
              </div>
              <Badge tone={STATUS_TONES[apt.status]}>{STATUS_LABELS[apt.status]}</Badge>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}