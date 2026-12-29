import { WorkerColumn } from './WorkerColumn';
import { AGENDA_START_HOUR, AGENDA_END_HOUR, AGENDA_PX_PER_MIN } from '../../lib/agendaTime';
import type { Appointment, Worker } from '../../types';

export function MultiWorkerAgenda({ workers, appointments, onSelect }: {
  workers: Worker[];
  appointments: Appointment[];
  onSelect: (apt: Appointment) => void;
}) {
const totalMinutes = (AGENDA_END_HOUR - AGENDA_START_HOUR) * 60;
  const hours = Array.from({ length: AGENDA_END_HOUR - AGENDA_START_HOUR + 1 }, (_, i) => AGENDA_START_HOUR + i);
  const visibleWorkers = workers.filter((w) => w.is_visible);

  if (visibleWorkers.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-ink/15 py-16 text-center">
        <p className="text-sm text-ink/40 font-body">
          {workers.length === 0 ? 'No tienes trabajadores registrados todavía.' : 'Todos tus trabajadores están ocultos. Actívalos en "Trabajadores" para verlos aquí.'}
        </p>
      </div>
    );
  }
  return (
    <div className="flex border border-ink/10 bg-white overflow-x-auto">
      <div className="w-14 shrink-0 border-r border-ink/10 relative bg-white sticky left-0 z-20">
        <div className="h-14 border-b border-ink/10" />
        <div className="relative" style={{ height: totalMinutes * AGENDA_PX_PER_MIN }}>
          {hours.map((h) => (
            <div key={h} className="absolute -translate-y-1/2 right-2 text-[11px] font-mono text-ink/40" style={{ top: (h - AGENDA_START_HOUR) * 60 * AGENDA_PX_PER_MIN }}>
              {h}:00
            </div>
          ))}
        </div>
      </div>

        {visibleWorkers.map((worker) => (
        <WorkerColumn
          key={worker.id}
          worker={worker}
          appointments={appointments.filter((a) => a.worker_id === worker.id || a.worker?.id === worker.id)}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}