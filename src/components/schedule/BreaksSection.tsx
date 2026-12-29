import { useEffect, useState, type FormEvent } from 'react';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { businessBreaksApi } from '../../api/schedule';
import { alerts } from '../../lib/alerts';
import type { BusinessBreak } from '../../types';

const DAY_LABELS: Record<number, string> = { 0: 'Domingo', 1: 'Lunes', 2: 'Martes', 3: 'Miércoles', 4: 'Jueves', 5: 'Viernes', 6: 'Sábado' };
const DAY_OPTIONS = [1, 2, 3, 4, 5, 6, 0];

export function BreaksSection({ onSaved }: { onSaved?: () => void }) {
  const [breaks, setBreaks] = useState<BusinessBreak[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ day_of_week: 1, starts_at: '13:00', ends_at: '14:00', label: 'Almuerzo' });

  function load() {
    setLoading(true);
    businessBreaksApi.list().then((res) => setBreaks(res.data)).catch(() => alerts.error('No pudimos cargar los descansos.')).finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      await businessBreaksApi.create(form);
      load();
      onSaved?.();
    } catch {
      alerts.error('No pudimos crear el descanso. Revisa que la hora de fin sea posterior a la de inicio.');
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(brk: BusinessBreak) {
    const confirmed = await alerts.confirm(`Se eliminará el descanso "${brk.label ?? 'sin nombre'}".`, 'Sí, eliminar');
    if (!confirmed) return;
    try {
      await businessBreaksApi.remove(brk.id);
      load();
      onSaved?.();
    } catch {
      alerts.error('No pudimos eliminar el descanso.');
    }
  }

  const sorted = [...breaks].sort((a, b) => DAY_OPTIONS.indexOf(a.day_of_week) - DAY_OPTIONS.indexOf(b.day_of_week));

  return (
    <div className="rounded-xl border border-ink/10 bg-white p-5">
      <h2 className="font-display text-lg text-ink mb-1">Descansos</h2>
      <p className="text-xs text-ink/40 font-body mb-4">Ej: hora de almuerzo. Se repite cada semana en el día que elijas.</p>

      <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-2 mb-5 p-3 rounded-lg bg-ink/[0.03]">
        <div>
          <label className="block text-xs text-ink/50 font-body mb-1">Día</label>
          <select value={form.day_of_week} onChange={(e) => setForm((f) => ({ ...f, day_of_week: Number(e.target.value) }))} className="rounded-md border border-ink/15 px-2 py-1.5 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40">
            {DAY_OPTIONS.map((d) => <option key={d} value={d}>{DAY_LABELS[d]}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-ink/50 font-body mb-1">Desde</label>
          <input type="time" value={form.starts_at} onChange={(e) => setForm((f) => ({ ...f, starts_at: e.target.value }))} className="rounded-md border border-ink/15 px-2 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brass/40" />
        </div>
        <div>
          <label className="block text-xs text-ink/50 font-body mb-1">Hasta</label>
          <input type="time" value={form.ends_at} onChange={(e) => setForm((f) => ({ ...f, ends_at: e.target.value }))} className="rounded-md border border-ink/15 px-2 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brass/40" />
        </div>
        <div className="flex-1 min-w-[120px]">
          <label className="block text-xs text-ink/50 font-body mb-1">Etiqueta</label>
          <input type="text" placeholder="Almuerzo" value={form.label} onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))} className="w-full rounded-md border border-ink/15 px-2 py-1.5 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40" />
        </div>
        <button type="submit" disabled={creating} className="flex items-center gap-1.5 rounded-md bg-ink px-3 py-1.5 text-xs font-semibold font-body text-cream hover:bg-ink-soft transition disabled:opacity-60">
          <FiPlus size={14} /> Agregar
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-ink/40 font-body">Cargando...</p>
      ) : sorted.length === 0 ? (
        <p className="text-sm text-ink/40 font-body">No tienes descansos configurados.</p>
      ) : (
        <ul className="space-y-1.5">
          {sorted.map((brk) => (
            <li key={brk.id} className="flex items-center gap-3 rounded-lg border border-ink/10 px-3 py-2 text-sm font-body">
              <span className="w-20 shrink-0 text-ink/60 text-xs">{DAY_LABELS[brk.day_of_week]}</span>
              <span className="font-mono text-xs text-ink">{brk.starts_at.slice(0, 5)} – {brk.ends_at.slice(0, 5)}</span>
              <span className="min-w-0 flex-1 text-ink/50 text-xs truncate">{brk.label}</span>
              <button onClick={() => handleDelete(brk)} className="text-ink/40 hover:text-red-500 transition"><FiTrash2 size={13} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}