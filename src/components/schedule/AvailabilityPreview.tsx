import { useEffect, useState, useCallback } from 'react';
import { FiSearch } from 'react-icons/fi';
import { servicesApi } from '../../api/services';
import { workersApi } from '../../api/workers';
import { availabilityApi } from '../../api/schedule';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../ui/Avatar';
import type { Service, AvailabilitySlot, Worker } from '../../types';

interface WorkerAvailability {
  worker: Worker;
  slots: AvailabilitySlot[] | null;
}

function tomorrow(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function AvailabilityPreview({ refreshKey }: { refreshKey: number }) {
  const { user } = useAuth();
  const businessId = user?.business?.id;

  const [services, setServices] = useState<Service[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [workerId, setWorkerId] = useState<number | null>(null);
  const [date, setDate] = useState(tomorrow());

  const [results, setResults] = useState<WorkerAvailability[]>([]);
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    servicesApi.list().then((res) => {
      const active = res.data.filter((s) => s.status === 'activo');
      setServices(active);
      if (active.length > 0) setServiceId((prev) => prev ?? active[0].id);
    });
  }, [refreshKey]);

  useEffect(() => {
    workersApi.list().then((res) => {
      setWorkers(res.data.filter((w) => w.is_visible));
    });
  }, [refreshKey]);

  const check = useCallback(async () => {
    if (!businessId || !serviceId || !date) return;

    setLoading(true);
    setChecked(true);
    setResults([]);

    const targets = workerId ? [workerId] : workers.map((w) => w.id);

    const promises = targets.map(async (id) => {
      try {
        const res = await availabilityApi.check(businessId, serviceId, date, id);
        const worker = workers.find((w) => w.id === id);
        return { worker: worker!, slots: res.data.slots };
      } catch {
        const worker = workers.find((w) => w.id === id);
        return { worker: worker!, slots: null };
      }
    });

    const newResults = await Promise.all(promises);
    setResults(newResults);
    setLoading(false);
  }, [businessId, serviceId, date, workerId, workers]);

  return (
    <div className="rounded-xl border border-brass/30 bg-brass/[0.04] p-5">
      <h2 className="font-display text-lg text-ink mb-1">Vista previa de disponibilidad</h2>
      <p className="text-xs text-ink/50 font-body mb-4">
        Compará la disponibilidad de cada trabajador para una fecha y servicio.
      </p>

      {services.length === 0 ? (
        <p className="text-sm text-ink/40 font-body">Creá al menos un servicio activo para previsualizar.</p>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-2 mb-6">
            <div className="w-full sm:w-auto">
              <label className="block text-xs text-ink/50 font-body mb-1">Servicio</label>
              <select
                value={serviceId ?? ''}
                onChange={(e) => setServiceId(Number(e.target.value))}
                className="w-full sm:w-auto rounded-md border border-ink/15 bg-white px-2 py-1.5 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40"
              >
                {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>

            <div className="w-full sm:w-auto">
              <label className="block text-xs text-ink/50 font-body mb-1">Trabajador</label>
              <select
                value={workerId ?? ''}
                onChange={(e) => setWorkerId(e.target.value ? Number(e.target.value) : null)}
                className="w-full sm:w-auto rounded-md border border-ink/15 bg-white px-2 py-1.5 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40"
              >
                <option value="">Todos los trabajadores</option>
                {workers.map((w) => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>

            <div className="w-full sm:w-auto">
              <label className="block text-xs text-ink/50 font-body mb-1">Fecha</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full sm:w-auto rounded-md border border-ink/15 bg-white px-2 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brass/40"
              />
            </div>

            <button
              onClick={check}
              disabled={loading}
              className="w-full sm:w-auto flex items-center justify-center gap-1.5 rounded-md bg-ink px-3 py-1.5 text-xs font-semibold font-body text-cream hover:bg-ink-soft transition disabled:opacity-60"
            >
              <FiSearch size={13} /> {loading ? 'Calculando...' : 'Ver disponibilidad'}
            </button>
          </div>

          {checked && !loading && (
            <div className={workerId !== null ? '' : 'flex flex-col gap-4'}>
              {results.map((r) => (
                <WorkerSlotCard key={r.worker.id} worker={r.worker} slots={r.slots} />
              ))}
              {results.length === 0 && (
                <p className="text-sm text-ink/40 font-body italic">Sin horarios disponibles.</p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function WorkerSlotCard({ worker, slots }: { worker: Worker; slots: AvailabilitySlot[] | null }) {
  return (
    <div className="rounded-lg border border-ink/10 bg-white p-4">
      <div className="flex items-center gap-3 mb-3">
        <Avatar src={worker.photo} name={worker.name} size={36} />
        <span className="font-display text-sm text-ink">{worker.name}</span>
      </div>

      {slots && slots.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {slots.map((slot) => (
            <span key={slot.start_time} className="rounded-full bg-teal/10 text-teal text-xs font-mono px-2 py-0.5">
              {slot.start_time}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-ink/40 font-body italic">Sin disponibilidad</p>
      )}
    </div>
  );
}