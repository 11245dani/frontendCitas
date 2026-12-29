import { FiClock } from 'react-icons/fi';
import { STATUS_LABELS, STATUS_TONES } from '../../lib/appointmentStatus';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import type { Appointment, AppointmentStatus } from '../../types';

const START_HOUR = 6;
const END_HOUR = 21;
const PX_PER_MIN = 1.3;
const H_INSET = 8;
const COL_GAP = 6;

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  pendiente: 'bg-brass/15 border-brass/60 text-brass',
  confirmada: 'bg-teal/15 border-teal/60 text-teal',
  completada: 'bg-ink/8 border-ink/25 text-ink/60',
  cancelada: 'bg-red-50 border-red-200 text-red-400 line-through opacity-60',
  no_asistio: 'bg-red-50 border-red-300 text-red-500',
  expirada: 'bg-red-50 border-red-300 text-red-500',
};

const STATUS_STRIP: Record<AppointmentStatus, string> = {
  pendiente: 'border-l-brass/60',
  confirmada: 'border-l-teal/60',
  completada: 'border-l-ink/25',
  cancelada: 'border-l-red-200',
  no_asistio: 'border-l-red-300',
  expirada: 'border-l-red-300',
};

function minutesSince(time: string): number {
  const [h, m] = time.slice(0, 5).split(':').map(Number);
  return (h - START_HOUR) * 60 + m;
}

type PositionedAppointment = {
  apt: Appointment;
  top: number;
  height: number;
  left: string;
  width: string;
};

function layoutAppointments(appointments: Appointment[]): PositionedAppointment[] {
  type Event = { apt: Appointment; start: number; end: number; column: number; clusterId: number };

  const events: Event[] = appointments
    .map((apt) => {
      const start = minutesSince(apt.start_time);
      const end = Math.max(minutesSince(apt.end_time), start + 1);
      return { apt, start, end, column: 0, clusterId: -1 };
    })
    .sort((a, b) => a.start - b.start || a.end - b.end);

  interface SweepEvent {
    time: number;
    type: 'start' | 'end';
    event: Event;
  }

  const sweepEvents: SweepEvent[] = [];
  for (const ev of events) {
    sweepEvents.push({ time: ev.start, type: 'start', event: ev });
    sweepEvents.push({ time: ev.end,   type: 'end',   event: ev });
  }

  sweepEvents.sort((a, b) => a.time - b.time || (a.type === 'end' ? -1 : 1));

  let activeCount = 0;
  let currentClusterId = 0;

  for (const se of sweepEvents) {
    if (se.type === 'start') {
      if (activeCount === 0) {
        currentClusterId++;
      }
      se.event.clusterId = currentClusterId;
      activeCount++;
    } else {
      activeCount--;
    }
  }

  const clusters = new Map<number, Event[]>();
  for (const ev of events) {
    if (!clusters.has(ev.clusterId)) clusters.set(ev.clusterId, []);
    clusters.get(ev.clusterId)!.push(ev);
  }

  const positioned: PositionedAppointment[] = [];

  for (const clusterEvents of clusters.values()) {
    const columnEnds: number[] = [];

    for (const ev of clusterEvents) {
      let placed = false;
      for (let col = 0; col < columnEnds.length; col++) {
        if (columnEnds[col] <= ev.start) {
          ev.column = col;
          columnEnds[col] = ev.end;
          placed = true;
          break;
        }
      }
      if (!placed) {
        ev.column = columnEnds.length;
        columnEnds.push(ev.end);
      }
    }

    const totalColumns = columnEnds.length;

    for (const ev of clusterEvents) {
      const top = ev.start * PX_PER_MIN;
      const height = (ev.end - ev.start) * PX_PER_MIN;

      const trackWidth = `(100% - ${H_INSET * 2}px)`;

      if (totalColumns <= 1) {
        positioned.push({
          apt: ev.apt,
          top,
          height,
          left: `${H_INSET}px`,
          width: `calc(${trackWidth})`,
        });
      } else {
        const colWidth = `(${trackWidth} / ${totalColumns})`;
        positioned.push({
          apt: ev.apt,
          top,
          height,
          left: `calc(${H_INSET}px + ${colWidth} * ${ev.column} + ${COL_GAP / 2}px)`,
          width: `calc(${colWidth} - ${COL_GAP}px)`,
        });
      }
    }
  }

  return positioned;
}

export function DayAgenda({
  appointments,
  onSelect,
}: {
  appointments: Appointment[];
  onSelect: (appointment: Appointment) => void;
}) {
  const totalMinutes = (END_HOUR - START_HOUR) * 60;
  const hours = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);
  const positioned = layoutAppointments(appointments);
  const sortedByTime = [...appointments].sort((a, b) => a.start_time.localeCompare(b.start_time));

  return (
    <>
      {/* Vista de escritorio: carril con columnas posicionadas */}
      <div className="hidden md:flex border border-ink/10 bg-white">
        {/* Columna de horas */}
        <div
          className="w-14 shrink-0 border-r border-ink/10 relative"
          style={{ height: totalMinutes * PX_PER_MIN }}
        >
          {hours.map((h) => (
            <div
              key={h}
              className="absolute -translate-y-1/2 right-2 text-[11px] font-mono text-ink/40"
              style={{ top: (h - START_HOUR) * 60 * PX_PER_MIN }}
            >
              {h}:00
            </div>
          ))}
        </div>

        {/* Carril de citas */}
        <div
          className="relative flex-1"
          style={{ height: totalMinutes * PX_PER_MIN }}
        >
          {/* Líneas horarias de fondo */}
          {hours.map((h) => (
            <div
              key={h}
              className="absolute left-0 right-0 border-t border-ink/[0.06]"
              style={{ top: (h - START_HOUR) * 60 * PX_PER_MIN }}
            />
          ))}

          {appointments.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-sm text-ink/30 font-body">Sin citas este día.</p>
            </div>
          )}

          {positioned.map(({ apt, top, height, left, width }) => {
            const style = STATUS_STYLES[apt.status];
            const roomy = height > 44;
            const clientName = apt.client?.name ?? 'Cliente';
            const serviceName = apt.service?.name ?? '';
            const tooltip = `${clientName}${serviceName ? ` - ${serviceName}` : ''} (${STATUS_LABELS[apt.status]})`;

            return (
              <button
                key={apt.id}
                onClick={() => onSelect(apt)}
                title={tooltip}
                style={{
                  top,
                  height,
                  left,
                  width,
                  transformOrigin: 'top center',
                }}
                className={`
                  group absolute border-l-[3px] text-left transition-all duration-200 ease-in-out
                  overflow-hidden
                  hover:z-50 hover:scale-110 hover:overflow-visible hover:brightness-95
                  ${roomy ? 'px-2.5 py-1.5' : 'px-2 py-0.5'}
                  ${style}
                `}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1 text-[11px] font-mono truncate group-hover:whitespace-normal group-hover:overflow-visible">
                    <FiClock size={10} className="shrink-0" />
                    {apt.start_time.slice(0, 5)}–{apt.end_time.slice(0, 5)}
                  </div>
                  {roomy && (
                    <span className="text-[9px] font-body uppercase tracking-wide opacity-70 shrink-0">
                      {STATUS_LABELS[apt.status]}
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium font-body truncate group-hover:whitespace-normal group-hover:overflow-visible">
                  {clientName}
                </p>
                  {roomy && (
                  <p className="text-xs font-body truncate opacity-70 group-hover:whitespace-normal group-hover:overflow-visible">
                    {serviceName}{apt.worker?.name ? ` · ${apt.worker.name}` : ''}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Vista mobile: lista cronológica */}
      <div className="md:hidden">
        {sortedByTime.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink/15 py-16 text-center">
            <p className="text-sm text-ink/30 font-body">Sin citas este día.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {sortedByTime.map((apt) => {
              const clientName = apt.client?.name ?? 'Cliente';
              const serviceName = apt.service?.name ?? '';
              const cancelled = apt.status === 'cancelada';

              return (
                <button
                  key={apt.id}
                  onClick={() => onSelect(apt)}
                  className={`w-full flex items-start gap-3 rounded-r-lg border-y border-r border-ink/10 border-l-4 ${STATUS_STRIP[apt.status]} bg-white px-3 py-3 text-left hover:border-brass transition ${cancelled ? 'opacity-60' : ''}`}
                >
                  <div className="shrink-0 w-11 pt-0.5 text-right">
                    <p className="text-xs font-mono text-ink">{apt.start_time.slice(0, 5)}</p>
                    <p className="text-[10px] font-mono text-ink/40">{apt.end_time.slice(0, 5)}</p>
                  </div>

                  <Avatar src={apt.worker?.photo} name={apt.worker?.name ?? 'Trabajador'} size={36} />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-body font-medium text-ink truncate ${cancelled ? 'line-through' : ''}`}>
                        {clientName}
                      </p>
                      <Badge tone={STATUS_TONES[apt.status]}>{STATUS_LABELS[apt.status]}</Badge>
                    </div>
                    <p className="text-xs text-ink/50 font-body truncate mt-0.5">
                      {serviceName}{apt.worker?.name ? ` · ${apt.worker.name}` : ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}