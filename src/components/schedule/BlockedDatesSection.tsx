import { useEffect, useState, type FormEvent } from 'react';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { blockedDatesApi } from '../../api/schedule';
import { Switch } from '../ui/Switch';
import { alerts } from '../../lib/alerts';
import type { BlockedDate } from '../../types';
import { formatDate } from '../../lib/format';


const emptyForm = { date: '', all_day: true, starts_at: '14:00', ends_at: '16:00', reason: '' };

export function BlockedDatesSection({ onSaved }: { onSaved?: () => void }) {
  const [dates, setDates] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(emptyForm);

  function load() {
    setLoading(true);
    blockedDatesApi.list().then((res) => setDates(res.data)).catch(() => alerts.error('No pudimos cargar las fechas bloqueadas.')).finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!form.date) return;
    setCreating(true);
    try {
      await blockedDatesApi.create({
        date: form.date,
        all_day: form.all_day,
        starts_at: form.all_day ? null : form.starts_at,
        ends_at: form.all_day ? null : form.ends_at,
        reason: form.reason || null,
      });
      setForm(emptyForm);
      load();
      onSaved?.();
    } catch {
      alerts.error('No pudimos crear el bloqueo.');
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(bd: BlockedDate) {
    const confirmed = await alerts.confirm(`Se eliminará el bloqueo del ${bd.date}.`, 'Sí, eliminar');
    if (!confirmed) return;
    try {
      await blockedDatesApi.remove(bd.id);
      load();
      onSaved?.();
    } catch {
      alerts.error('No pudimos eliminar el bloqueo.');
    }
  }

  const sorted = [...dates].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="rounded-xl border border-ink/10 bg-white p-5">
      <h2 className="font-display text-lg text-ink mb-1">Fechas bloqueadas</h2>
      <p className="text-xs text-ink/40 font-body mb-4">Feriados, vacaciones o bloqueos puntuales — no se ofrecerán citas en estos rangos.</p>

      <form onSubmit={handleCreate} className="space-y-3 mb-5 p-3 rounded-lg bg-ink/[0.03]">
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label className="block text-xs text-ink/50 font-body mb-1">Fecha</label>
            <input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} required className="rounded-md border border-ink/15 px-2 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brass/40" />
          </div>
          <Switch checked={!form.all_day} onChange={(v) => setForm((f) => ({ ...f, all_day: !v }))} label={form.all_day ? 'Todo el día' : 'Solo un rango'} />
          {!form.all_day && (
            <>
              <div>
                <label className="block text-xs text-ink/50 font-body mb-1">Desde</label>
                <input type="time" value={form.starts_at} onChange={(e) => setForm((f) => ({ ...f, starts_at: e.target.value }))} className="rounded-md border border-ink/15 px-2 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brass/40" />
              </div>
              <div>
                <label className="block text-xs text-ink/50 font-body mb-1">Hasta</label>
                <input type="time" value={form.ends_at} onChange={(e) => setForm((f) => ({ ...f, ends_at: e.target.value }))} className="rounded-md border border-ink/15 px-2 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brass/40" />
              </div>
            </>
          )}
          <div className="flex-1 min-w-[140px]">
            <label className="block text-xs text-ink/50 font-body mb-1">Motivo</label>
            <input type="text" placeholder="Ej: Navidad" value={form.reason} onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))} className="w-full rounded-md border border-ink/15 px-2 py-1.5 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40" />
          </div>
          <button type="submit" disabled={creating} className="flex items-center gap-1.5 rounded-md bg-ink px-3 py-1.5 text-xs font-semibold font-body text-cream hover:bg-ink-soft transition disabled:opacity-60">
            <FiPlus size={14} /> Bloquear
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-ink/40 font-body">Cargando...</p>
      ) : sorted.length === 0 ? (
        <p className="text-sm text-ink/40 font-body">No tienes fechas bloqueadas.</p>
      ) : (
        <ul className="space-y-1.5">
          {sorted.map((bd) => (
            <li key={bd.id} className="flex items-center gap-3 rounded-lg border border-ink/10 px-3 py-2 text-sm font-body">
              <span className="font-mono text-xs text-ink w-24 shrink-0">{formatDate(bd.date)}</span>
              <span className="text-xs text-ink/60 w-28 shrink-0">{bd.all_day ? 'Todo el día' : `${bd.starts_at?.slice(0, 5)} – ${bd.ends_at?.slice(0, 5)}`}</span>
              <span className="min-w-0 flex-1 text-ink/50 text-xs truncate">{bd.reason}</span>
              <button onClick={() => handleDelete(bd)} className="text-ink/40 hover:text-red-500 transition"><FiTrash2 size={13} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}