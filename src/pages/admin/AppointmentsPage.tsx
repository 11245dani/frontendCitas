import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight, FiCalendar, FiClock } from 'react-icons/fi';
import { appointmentsApi } from '../../api/appointments';
import { workersApi } from '../../api/workers';
import { DayAgenda } from '../../components/appointments/DayAgenda';
import { MultiWorkerAgenda } from '../../components/appointments/MultiWorkerAgenda';
import { AppointmentDetailDrawer } from '../../components/appointments/AppointmentDetailDrawer';
import { WaitlistAdminSection } from '../../components/appointments/WaitlistAdminSection';
import { QRScannerModal } from '../../components/appointments/QRScannerModal';
import { alerts } from '../../lib/alerts';
import { STATUS_LABELS } from '../../lib/appointmentStatus';
import type { Appointment, AppointmentStatus, Worker } from '../../types';
import { Link } from 'react-router-dom';
import { FiTrash2, FiCamera } from 'react-icons/fi';
import { todayISO } from '../../lib/date';

type StatusFilter = AppointmentStatus | 'all' | 'canceladas';
type Tab = 'agenda' | 'espera';
type AgendaView = 'combined' | 'split';


function shiftDate(date: string, days: number): string {
  const d = new Date(date + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const LEGEND: { status: AppointmentStatus; dot: string }[] = [
  { status: 'pendiente', dot: 'bg-brass' },
  { status: 'confirmada', dot: 'bg-teal' },
  { status: 'completada', dot: 'bg-ink/40' },
  { status: 'no_asistio', dot: 'bg-red-400' },
  { status: 'cancelada', dot: 'bg-red-200' },
  { status: 'expirada', dot: 'bg-red-300' },
];

export function AppointmentsPage() {
  const [tab, setTab] = useState<Tab>('agenda');
  const [date, setDate] = useState(todayISO());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const [workers, setWorkers] = useState<Worker[]>([]);
  const [view, setView] = useState<AgendaView>('combined');
  const [workerFilter, setWorkerFilter] = useState<'all' | number>('all');
  const visibleWorkers = useMemo(() => workers.filter((w) => w.is_visible), [workers]);

  function load() {
    setLoading(true);
    appointmentsApi.list({ date })
      .then((res) => setAppointments(res.data))
      .catch(() => alerts.error('No pudimos cargar las citas.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => { if (tab === 'agenda') load(); }, [date, tab]);
  useEffect(() => {
    workersApi.list().then((res) => setWorkers(res.data)).catch(() => {});
  }, []);
  useEffect(() => {
    const citaId = searchParams.get('cita');
    if (!citaId) return;

    setTab('agenda');
    appointmentsApi.show(Number(citaId))
      .then((res) => {
        const apt = res.data;
        setDate(apt.date);
        setSelected(apt);
        setDrawerOpen(true);
      })
      .catch(() => alerts.error('No encontramos esa cita.'))
      .finally(() => {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          next.delete('cita');
          return next;
        }, { replace: true });
      });
  }, [searchParams]);

  const stats = useMemo(() => ({
    pendientes: appointments.filter((a) => a.status === 'pendiente').length,
    confirmadas: appointments.filter((a) => a.status === 'confirmada').length,
    completadas: appointments.filter((a) => a.status === 'completada').length,
    canceladas: appointments.filter((a) => a.status === 'cancelada' || a.status === 'no_asistio').length,
  }), [appointments]);

  function applyFilter(value: StatusFilter) {
    setStatusFilter(value);
    requestAnimationFrame(() => {
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function toggleFilter(value: StatusFilter) {
    applyFilter(statusFilter === value ? 'all' : value);
  }

  const filtered = appointments.filter((a) => {
    if (statusFilter === 'canceladas') {
      if (!(a.status === 'cancelada' || a.status === 'no_asistio')) return false;
    } else if (statusFilter !== 'all' && a.status !== statusFilter) {
      return false;
    }

    if (view === 'combined' && workerFilter !== 'all') {
      const workerId = a.worker_id ?? a.worker?.id;
      if (workerId !== workerFilter) return false;
    }

    return true;
  });

  const cards: { key: StatusFilter; label: string; value: number; color: string }[] = [
    { key: 'pendiente', label: 'Pendientes', value: stats.pendientes, color: 'text-ink' },
    { key: 'confirmada', label: 'Confirmadas', value: stats.confirmadas, color: 'text-teal' },
    { key: 'completada', label: 'Completadas', value: stats.completadas, color: 'text-ink/50' },
    { key: 'canceladas', label: 'Canceladas / No asistió', value: stats.canceladas, color: 'text-red-400' },
  ];

  return (
    <div className="p-8">
  <div className="mb-4 flex items-start justify-between">
      <div>
        <h1 className="font-display text-2xl text-ink">Citas</h1>
        <p className="text-sm text-ink/50 font-body mt-1">Agenda del día y lista de espera, todo calculado en tiempo real.</p>
      </div>
      <div className="flex items-center gap-3">
        <button onClick={() => setQrModalOpen(true)} className="flex items-center gap-1.5 text-xs text-ink/40 hover:text-brass transition font-body">
          <FiCamera size={13} /> Escanear QR
        </button>
        <Link to="/admin/papelera" className="flex items-center gap-1.5 text-xs text-ink/40 hover:text-brass transition font-body">
          <FiTrash2 size={13} /> Papelera
        </Link>
      </div>
    </div>

      <div className="flex items-center gap-1.5 mb-6 border-b border-ink/10">
        <button
          onClick={() => setTab('agenda')}
          className={`flex items-center gap-1.5 px-3 py-2.5 text-sm font-body border-b-2 -mb-px transition ${tab === 'agenda' ? 'border-ink text-ink font-medium' : 'border-transparent text-ink/40 hover:text-ink/70'}`}
        >
          <FiCalendar size={14} /> Agenda
        </button>
        <button
          onClick={() => setTab('espera')}
          className={`flex items-center gap-1.5 px-3 py-2.5 text-sm font-body border-b-2 -mb-px transition ${tab === 'espera' ? 'border-ink text-ink font-medium' : 'border-transparent text-ink/40 hover:text-ink/70'}`}
        >
          <FiClock size={14} /> Lista de espera
        </button>
      </div>

      {tab === 'espera' ? (
        <WaitlistAdminSection />
      ) : (
        <>
<div ref={topRef} className="flex items-center justify-between mb-6 scroll-mt-6 flex-wrap gap-2">
            <div className="flex items-center gap-2">
                {visibleWorkers.length > 1 && (
                <div className="flex items-center gap-0.5 rounded-lg border border-ink/15 p-0.5 mr-1">
                  <button
                    onClick={() => setView('combined')}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium font-body transition ${view === 'combined' ? 'bg-ink text-cream' : 'text-ink/50 hover:text-ink'}`}
                  >
                    Agenda combinada
                  </button>
                  <button
                    onClick={() => setView('split')}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium font-body transition ${view === 'split' ? 'bg-ink text-cream' : 'text-ink/50 hover:text-ink'}`}
                  >
                    Vista dividida
                  </button>
                </div>
              )}
              {view === 'combined' && workers.length > 1 && (
                <select
                  value={workerFilter}
                  onChange={(e) => setWorkerFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                  className="border border-ink/15 px-2.5 py-2 text-xs font-body focus:outline-none focus:ring-2 focus:ring-brass/40"
                >
                  <option value="all">Todos los trabajadores</option>
                  {workers.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button onClick={() => setDate((d) => shiftDate(d, -1))} className="border border-ink/15 p-2 hover:bg-ink/5 transition"><FiChevronLeft size={16} /></button>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border border-ink/15 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brass/40" />
              <button onClick={() => setDate((d) => shiftDate(d, 1))} className="border border-ink/15 p-2 hover:bg-ink/5 transition"><FiChevronRight size={16} /></button>
              <button onClick={() => setDate(todayISO())} className="text-xs font-semibold text-brass hover:underline font-body ml-1">Hoy</button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            {cards.map((card) => (
              <button
                key={card.key}
                onClick={() => toggleFilter(card.key)}
                className={`text-left border px-4 py-3 transition ${statusFilter === card.key ? 'border-brass bg-brass/5' : 'border-ink/10 bg-white hover:border-ink/25'}`}
              >
                <p className={`text-2xl font-display ${card.color}`}>{card.value}</p>
                <p className="text-xs text-ink/40 font-body">{card.label}</p>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button onClick={() => applyFilter('all')} className={`rounded-full px-3 py-1 text-xs font-medium font-body transition border ${statusFilter === 'all' ? 'bg-ink text-cream border-ink' : 'bg-white text-ink/60 border-ink/15 hover:border-ink/30'}`}>Todas</button>
              {LEGEND.map(({ status }) => (
                <button key={status} onClick={() => applyFilter(status)} className={`rounded-full px-3 py-1 text-xs font-medium font-body transition border ${statusFilter === status ? 'bg-ink text-cream border-ink' : 'bg-white text-ink/60 border-ink/15 hover:border-ink/30'}`}>
                  {STATUS_LABELS[status]}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              {LEGEND.map(({ status, dot }) => (
                <div key={status} className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${dot}`} />
                  <span className="text-[11px] text-ink/40 font-body">{STATUS_LABELS[status]}</span>
                </div>
              ))}
            </div>
          </div>

    {loading ? (
            <p className="text-sm text-ink/40 font-body">Cargando agenda...</p>
          ) : view === 'split' && visibleWorkers.length > 1 ? (
            <MultiWorkerAgenda workers={workers} appointments={filtered} onSelect={(apt) => { setSelected(apt); setDrawerOpen(true); }} />
          ) : (
            <DayAgenda appointments={filtered} onSelect={(apt) => { setSelected(apt); setDrawerOpen(true); }} />
          )}
        </>
      )}

    <AppointmentDetailDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} appointment={selected} onUpdated={load} />
      <QRScannerModal open={qrModalOpen} onClose={() => setQrModalOpen(false)} onCheckedIn={() => { if (tab === 'agenda') load(); }} />
    </div>
  );
}