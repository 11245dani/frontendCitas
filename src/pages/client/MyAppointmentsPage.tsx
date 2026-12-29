import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiClock, FiCalendar, FiTrash2, FiList, FiCheckCircle, FiCheck, FiXCircle, FiAlertCircle } from 'react-icons/fi';
import { appointmentsApi } from '../../api/appointments';
import { ClientAppointmentDetailDrawer } from '../../components/client/ClientAppointmentDetailDrawer';
import { Badge } from '../../components/ui/Badge';
import { alerts } from '../../lib/alerts';
import { formatDate } from '../../lib/format';
import { STATUS_LABELS, STATUS_TONES } from '../../lib/appointmentStatus';
import { todayISO } from '../../lib/date';
import type { Appointment, AppointmentStatus } from '../../types';
import { isAppointmentOngoing } from '../../lib/ongoing';


type StatusFilter = AppointmentStatus | 'all';

const FILTERS: { key: StatusFilter; icon: typeof FiList; label: string }[] = [
  { key: 'all', icon: FiList, label: 'Todas' },
  { key: 'pendiente', icon: FiClock, label: 'Pendientes' },
  { key: 'confirmada', icon: FiCheckCircle, label: 'Confirmadas' },
  { key: 'completada', icon: FiCheck, label: 'Completadas' },
  { key: 'cancelada', icon: FiXCircle, label: 'Canceladas' },
  { key: 'no_asistio', icon: FiAlertCircle, label: 'No asistió' },
];

function AppointmentCard({ apt, onClick, onDelete }: { apt: Appointment; onClick: () => void; onDelete?: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <button onClick={onClick} className="flex-1 flex items-center gap-3 rounded-xl border border-ink/10 bg-white p-3.5 text-left hover:border-brass hover:shadow-sm transition">
        <div className="h-10 w-10 rounded-full bg-ink/5 text-ink/50 flex items-center justify-center flex-shrink-0">
          <FiCalendar size={16} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm text-ink truncate">{apt.service?.name}</p>
          <p className="text-xs text-ink/50 font-body truncate">{apt.business?.name}</p>
          <div className="flex items-center gap-3 mt-1 text-[11px] text-ink/40 font-mono">
            <span className="flex items-center gap-1"><FiCalendar size={10} /> {formatDate(apt.date)}</span>
            <span className="flex items-center gap-1"><FiClock size={10} /> {apt.start_time.slice(0, 5)}</span>
          </div>
        </div>
        {isAppointmentOngoing(apt.date, apt.start_time, apt.end_time) ? (
          <span className="flex items-center gap-1.5 rounded-full bg-teal/10 px-2.5 py-1 text-xs font-medium font-body text-teal shrink-0">
            <span className="h-1.5 w-1.5 rounded-full bg-teal animate-pulse" /> En curso
          </span>
        ) : (
          <Badge tone={STATUS_TONES[apt.status]}>{STATUS_LABELS[apt.status]}</Badge>
        )}
      </button>
      {onDelete && (
        <button onClick={onDelete} aria-label="Eliminar del historial" className="shrink-0 rounded-lg border border-ink/10 p-2.5 text-ink/30 hover:text-red-500 hover:border-red-200 transition">
          <FiTrash2 size={14} />
        </button>
      )}
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-ink/15 py-10 text-center">
      <p className="text-sm text-ink/40 font-body px-4">{label}</p>
    </div>
  );
}

export function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  function load() {
    setLoading(true);
    appointmentsApi.list()
      .then((res) => setAppointments(res.data))
      .catch(() => alerts.error('No pudimos cargar tus citas.'))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  useEffect(() => {
    const citaId = searchParams.get('cita');
    if (!citaId) return;

    setSelectedId(Number(citaId));
    setDrawerOpen(true);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('cita');
      return next;
    }, { replace: true });
  }, [searchParams]);

  const today = todayISO();
  const filtered = filter === 'all' ? appointments : appointments.filter((a) => a.status === filter);
  const upcoming = filtered.filter((a) => a.date >= today && (a.status === 'pendiente' || a.status === 'confirmada'));
  const history = filtered.filter((a) => !(a.date >= today && (a.status === 'pendiente' || a.status === 'confirmada')));

  function open(id: number) {
    setSelectedId(id);
    setDrawerOpen(true);
  }

  async function deleteOne(id: number) {
    const confirmed = await alerts.confirm('Se ocultará esta cita de tu historial.', 'Sí, eliminar');
    if (!confirmed) return;
    try {
      await appointmentsApi.remove(id);
      load();
    } catch {
      alerts.error('No pudimos eliminar esta cita.');
    }
  }

  async function clearAll() {
    const confirmed = await alerts.confirm(`Se eliminarán ${history.length} cita(s) de tu historial. No podrás deshacer esto desde la app.`, 'Sí, vaciar historial');
    if (!confirmed) return;
    try {
      const res = await appointmentsApi.clearHistory();
      alerts.success(res.data.message);
      load();
    } catch {
      alerts.error('No pudimos vaciar el historial.');
    }
  }

  return (
    <div className="p-8">
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .anim-fade-up { animation: fadeUp 0.35s ease-out both; }
      `}</style>

      <h1 className="font-display text-2xl text-ink mb-1">Mis citas</h1>
      <p className="text-sm text-ink/50 font-body mb-4">Consulta, reprograma o cancela tus próximas visitas.</p>

      <div className="flex flex-wrap gap-1.5 mb-8">
        {FILTERS.map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium font-body transition border ${filter === key ? 'bg-ink text-cream border-ink' : 'bg-white text-ink/60 border-ink/15 hover:border-ink/30'}`}
          >
            <Icon size={12} /> {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {[0, 1].map((col) => (
            <div key={col} className="space-y-2.5">
              <div className="h-4 w-24 rounded bg-ink/10 animate-pulse" />
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-ink/5 animate-pulse" />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="anim-fade-up" style={{ animationDelay: '0ms' }}>
            <h2 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-3 flex items-center gap-1.5">
              Próximas {upcoming.length > 0 && <span className="text-ink/20">({upcoming.length})</span>}
            </h2>
            {upcoming.length === 0 ? (
              <EmptyState label={`No tienes citas próximas${filter !== 'all' ? ' con este filtro' : ''}.`} />
            ) : (
              <div className="space-y-2.5">{upcoming.map((a) => <AppointmentCard key={a.id} apt={a} onClick={() => open(a.id)} />)}</div>
            )}
          </div>

          <div className="anim-fade-up" style={{ animationDelay: '80ms' }}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 flex items-center gap-1.5">
                Historial {history.length > 0 && <span className="text-ink/20">({history.length})</span>}
              </h2>
              {history.length > 0 && (
                <button onClick={clearAll} className="text-xs text-ink/40 hover:text-red-500 transition font-body">Vaciar historial</button>
              )}
            </div>
            {history.length === 0 ? (
              <EmptyState label={`Aún no tienes historial${filter !== 'all' ? ' con este filtro' : ''}.`} />
            ) : (
              <div className="space-y-2.5">{history.map((a) => <AppointmentCard key={a.id} apt={a} onClick={() => open(a.id)} onDelete={() => deleteOne(a.id)} />)}</div>
            )}
          </div>
        </div>
      )}

      <ClientAppointmentDetailDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} appointmentId={selectedId} onUpdated={load} />
    </div>
  );
}