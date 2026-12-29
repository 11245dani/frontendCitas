import { useEffect, useState } from 'react';
import { FiDownload, FiFileText, FiDollarSign } from 'react-icons/fi';
import { exportsApi } from '../../api/exports';
import { servicesApi } from '../../api/services';
import { workersApi } from '../../api/workers';
import { alerts } from '../../lib/alerts';
import type { Service, Worker, AppointmentStatus } from '../../types';

const STATUS_OPTIONS: { value: AppointmentStatus; label: string }[] = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'confirmada', label: 'Confirmada' },
  { value: 'completada', label: 'Completada' },
  { value: 'cancelada', label: 'Cancelada' },
  { value: 'no_asistio', label: 'No asistió' },
  { value: 'expirada', label: 'Expirada' },
];

export function ReportsPage() {
const [services, setServices] = useState<Service[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [status, setStatus] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [workerId, setWorkerId] = useState('');
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    servicesApi.list().then((res) => setServices(res.data)).catch(() => {});
    workersApi.list().then((res) => setWorkers(res.data)).catch(() => {});
  }, []);

  async function handleDownload(kind: 'appointments' | 'revenue', format: 'csv' | 'xlsx') {
    const key = `${kind}-${format}`;
    setDownloading(key);
    try {
    const filters = {
        from: from || undefined,
        to: to || undefined,
        status: kind === 'appointments' ? (status || undefined) : undefined,
        service_id: serviceId ? Number(serviceId) : undefined,
        worker_id: workerId ? Number(workerId) : undefined,
        format,
      };
      if (kind === 'appointments') {
        await exportsApi.appointments(filters);
      } else {
        await exportsApi.revenue(filters);
      }
    } catch {
      alerts.error('No pudimos generar el archivo. Intenta de nuevo.');
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="font-display text-2xl text-ink mb-1">Reportes</h1>
      <p className="text-sm text-ink/50 font-body mb-6">Exporta tu historial de citas e ingresos en CSV o Excel.</p>

      <div className="rounded-xl border border-ink/10 bg-white p-5 mb-6">
        <h2 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-4">Filtros</h2>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs text-ink/50 font-body mb-1">Desde</label>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-full rounded-lg border border-ink/15 px-2.5 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brass/40" />
          </div>
          <div>
            <label className="block text-xs text-ink/50 font-body mb-1">Hasta</label>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-full rounded-lg border border-ink/15 px-2.5 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brass/40" />
          </div>
          <div>
            <label className="block text-xs text-ink/50 font-body mb-1">Estado (solo citas)</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-ink/15 px-2.5 py-2 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40">
              <option value="">Todos</option>
              {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
    <div>
            <label className="block text-xs text-ink/50 font-body mb-1">Servicio</label>
            <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="w-full rounded-lg border border-ink/15 px-2.5 py-2 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40">
              <option value="">Todos</option>
              {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-ink/50 font-body mb-1">Trabajador</label>
            <select value={workerId} onChange={(e) => setWorkerId(e.target.value)} className="w-full rounded-lg border border-ink/15 px-2.5 py-2 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40">
              <option value="">Todos</option>
              {workers.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
        </div>
        <p className="text-xs text-ink/30 font-body mt-3">Deja los campos vacíos para exportar todo el historial disponible.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-ink/10 bg-white p-5">
          <div className="flex items-center gap-2 mb-1">
            <FiFileText size={16} className="text-ink/50" />
            <h3 className="font-display text-base text-ink">Historial de citas</h3>
          </div>
          <p className="text-xs text-ink/40 font-body mb-4">Listado detallado con cliente, servicio, precio y estado.</p>
          <div className="flex gap-2">
            <button onClick={() => handleDownload('appointments', 'csv')} disabled={downloading === 'appointments-csv'} className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-ink/15 py-2 text-sm font-medium font-body text-ink hover:bg-ink/5 transition disabled:opacity-60">
              <FiDownload size={13} /> {downloading === 'appointments-csv' ? 'Generando...' : 'CSV'}
            </button>
            <button onClick={() => handleDownload('appointments', 'xlsx')} disabled={downloading === 'appointments-xlsx'} className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-ink py-2 text-sm font-semibold font-body text-cream hover:bg-ink-soft transition disabled:opacity-60">
              <FiDownload size={13} /> {downloading === 'appointments-xlsx' ? 'Generando...' : 'Excel'}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-ink/10 bg-white p-5">
          <div className="flex items-center gap-2 mb-1">
            <FiDollarSign size={16} className="text-brass" />
            <h3 className="font-display text-base text-ink">Reporte de ingresos</h3>
          </div>
          <p className="text-xs text-ink/40 font-body mb-4">Solo citas completadas. El Excel incluye resumen mensual + detalle.</p>
          <div className="flex gap-2">
            <button onClick={() => handleDownload('revenue', 'csv')} disabled={downloading === 'revenue-csv'} className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-ink/15 py-2 text-sm font-medium font-body text-ink hover:bg-ink/5 transition disabled:opacity-60">
              <FiDownload size={13} /> {downloading === 'revenue-csv' ? 'Generando...' : 'CSV'}
            </button>
            <button onClick={() => handleDownload('revenue', 'xlsx')} disabled={downloading === 'revenue-xlsx'} className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-ink py-2 text-sm font-semibold font-body text-cream hover:bg-ink-soft transition disabled:opacity-60">
              <FiDownload size={13} /> {downloading === 'revenue-xlsx' ? 'Generando...' : 'Excel'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}