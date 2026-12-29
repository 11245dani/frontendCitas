import { useEffect, useState } from 'react';
import { FiCopy } from 'react-icons/fi';
import { businessHoursApi } from '../../api/schedule';
import { Switch } from '../ui/Switch';
import { alerts } from '../../lib/alerts';
import type { BusinessHour } from '../../types';

const DAYS = [
  { value: 1, label: 'Lunes' },
  { value: 2, label: 'Martes' },
  { value: 3, label: 'Miércoles' },
  { value: 4, label: 'Jueves' },
  { value: 5, label: 'Viernes' },
  { value: 6, label: 'Sábado' },
  { value: 0, label: 'Domingo' },
];

interface DayRow {
  day_of_week: number;
  opens_at: string;
  closes_at: string;
  is_closed: boolean;
  dirty: boolean;
  saving: boolean;
}

function defaultRow(day: number): DayRow {
  return { day_of_week: day, opens_at: '09:00', closes_at: '18:00', is_closed: true, dirty: false, saving: false };
}

function toHM(time: string | null): string {
  return time ? time.slice(0, 5) : '';
}

export function WeeklyHoursCard({ onSaved }: { onSaved?: () => void }) {
  const [rows, setRows] = useState<DayRow[]>(DAYS.map((d) => defaultRow(d.value)));
  const [loading, setLoading] = useState(true);

  function mergeFromServer(hours: BusinessHour[]) {
    setRows(DAYS.map((d) => {
      const found = hours.find((h) => h.day_of_week === d.value);
      if (!found) return defaultRow(d.value);
      return {
        day_of_week: d.value,
        opens_at: toHM(found.opens_at) || '09:00',
        closes_at: toHM(found.closes_at) || '18:00',
        is_closed: found.is_closed,
        dirty: false,
        saving: false,
      };
    }));
  }

  useEffect(() => {
    businessHoursApi.list()
      .then((res) => mergeFromServer(res.data))
      .catch(() => alerts.error('No pudimos cargar los horarios.'))
      .finally(() => setLoading(false));
  }, []);

  function update(day: number, patch: Partial<DayRow>) {
    setRows((prev) => prev.map((r) => (r.day_of_week === day ? { ...r, ...patch, dirty: true } : r)));
  }

  async function saveDay(day: number) {
    const row = rows.find((r) => r.day_of_week === day);
    if (!row) return;

    setRows((prev) => prev.map((r) => (r.day_of_week === day ? { ...r, saving: true } : r)));

    try {
      await businessHoursApi.save({
        day_of_week: day,
        opens_at: row.is_closed ? null : row.opens_at,
        closes_at: row.is_closed ? null : row.closes_at,
        is_closed: row.is_closed,
      });
      setRows((prev) => prev.map((r) => (r.day_of_week === day ? { ...r, dirty: false, saving: false } : r)));
      onSaved?.();
    } catch {
      alerts.error('No pudimos guardar ese horario.');
      setRows((prev) => prev.map((r) => (r.day_of_week === day ? { ...r, saving: false } : r)));
    }
  }

  function copyMondayToAll() {
    const monday = rows.find((r) => r.day_of_week === 1);
    if (!monday) return;
    setRows((prev) => prev.map((r) =>
      r.day_of_week === 1 ? r : { ...r, opens_at: monday.opens_at, closes_at: monday.closes_at, is_closed: monday.is_closed, dirty: true }
    ));
  }

  async function saveAll() {
    const dirtyRows = rows.filter((r) => r.dirty);
    for (const row of dirtyRows) await saveDay(row.day_of_week);
    if (dirtyRows.length > 0) alerts.success('Horario semanal actualizado.');
  }

  const hasDirty = rows.some((r) => r.dirty);

  if (loading) return <p className="text-sm text-ink/40 font-body">Cargando horario...</p>;

  return (
    <div className="rounded-xl border border-ink/10 bg-white p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
        <div>
          <h2 className="font-display text-lg text-ink">Horario semanal</h2>
          <p className="text-xs text-ink/40 font-body mt-0.5">Define en qué días y horas tu negocio recibe citas.</p>
        </div>
        <button onClick={copyMondayToAll} className="self-start sm:self-auto flex items-center gap-1.5 text-xs text-ink/50 hover:text-brass transition font-body">
          <FiCopy size={12} /> Copiar Lunes a todos
        </button>
      </div>

      <div className="space-y-2">
        {rows.map((row) => {
          const day = DAYS.find((d) => d.value === row.day_of_week)!;
          return (
            <div key={row.day_of_week} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4 py-3 sm:py-2 border-b border-ink/5 last:border-0">
              <div className="flex items-center justify-between gap-3 sm:justify-start sm:shrink-0">
                <span className="w-24 text-sm font-body text-ink/80 shrink-0">{day.label}</span>
                <Switch checked={!row.is_closed} onChange={(v) => update(row.day_of_week, { is_closed: !v })} />
              </div>

              <div className="flex items-center justify-between gap-2 sm:flex-1">
                {row.is_closed ? (
                  <span className="text-xs text-ink/30 font-body italic">Cerrado</span>
                ) : (
                  <div className="flex items-center gap-2 flex-wrap">
                    <input type="time" value={row.opens_at} onChange={(e) => update(row.day_of_week, { opens_at: e.target.value })} className="rounded-md border border-ink/15 px-2 py-1.5 text-sm font-mono text-ink focus:outline-none focus:ring-2 focus:ring-brass/40" />
                    <span className="text-ink/30 text-xs">a</span>
                    <input type="time" value={row.closes_at} onChange={(e) => update(row.day_of_week, { closes_at: e.target.value })} className="rounded-md border border-ink/15 px-2 py-1.5 text-sm font-mono text-ink focus:outline-none focus:ring-2 focus:ring-brass/40" />
                  </div>
                )}

                <button onClick={() => saveDay(row.day_of_week)} disabled={!row.dirty || row.saving} className="shrink-0 text-xs font-semibold font-body text-ink disabled:text-ink/20 hover:text-brass transition">
                  {row.saving ? '...' : 'Guardar'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {hasDirty && (
        <div className="mt-4 flex justify-end">
          <button onClick={saveAll} className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold font-body text-cream hover:bg-ink-soft transition">
            Guardar todos los cambios
          </button>
        </div>
      )}
    </div>
  );
}