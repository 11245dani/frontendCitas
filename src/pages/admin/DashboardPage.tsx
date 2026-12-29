import { useEffect, useState } from 'react';
import { FiCalendar, FiUserPlus, FiDollarSign, FiXCircle, FiStar, FiClock, FiUserCheck, FiAward } from 'react-icons/fi';
import { dashboardApi } from '../../api/dashboard';
import { AppointmentDetailDrawer } from '../../components/appointments/AppointmentDetailDrawer';
import { ClientDetailDrawer } from '../../components/client/ClientDetailDrawer';
import { BarList } from '../../components/dashboard/BarList';
import { MonthlyRevenueChart } from '../../components/dashboard/MonthlyRevenueChart';
import { TrendBadge } from '../../components/dashboard/TrendBadge';
import { DashboardSkeleton } from '../../components/dashboard/DashboardSkeleton';
import { KpiDetailModal } from '../../components/dashboard/KpiDetailModal';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { alerts } from '../../lib/alerts';
import { formatCurrency } from '../../lib/format';
import { STATUS_LABELS, STATUS_TONES } from '../../lib/appointmentStatus';
import type { DashboardSummary, DashboardStats, Appointment } from '../../types';

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [appointmentDrawerOpen, setAppointmentDrawerOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [clientDrawerOpen, setClientDrawerOpen] = useState(false);
  const [ingresosModalOpen, setIngresosModalOpen] = useState(false);

  function load() {
    setLoading(true);
    Promise.all([dashboardApi.summary(), dashboardApi.stats()])
      .then(([s, st]) => { setSummary(s.data); setStats(st.data); })
      .catch(() => alerts.error('No pudimos cargar el dashboard.'))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  if (loading || !summary || !stats) {
    return <DashboardSkeleton />;
  }

  const kpis = [
    { icon: FiCalendar, label: 'Citas hoy', value: summary.citas_hoy.length, color: 'text-ink', onClick: undefined as (() => void) | undefined },
    { icon: FiUserPlus, label: 'Clientes nuevos (mes)', value: summary.clientes_nuevos_mes, color: 'text-teal', onClick: undefined },
    { icon: FiDollarSign, label: 'Ingresos (mes)', value: formatCurrency(summary.ingresos_mes), color: 'text-brass', onClick: () => setIngresosModalOpen(true) },
    { icon: FiXCircle, label: 'Cancelaciones (mes)', value: stats.cancelaciones, color: 'text-red-400', onClick: undefined },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="font-display text-2xl text-ink mb-1 animate-fade-in-up">Dashboard</h1>
      <p className="text-sm text-ink/50 font-body mb-6 animate-fade-in-up" style={{ animationDelay: '40ms' }}>
        Resumen operativo de tu negocio.
      </p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {kpis.map(({ icon: Icon, label, value, color, onClick }, i) => (
          <div
            key={label}
            onClick={onClick}
            className={`rounded-xl border border-ink/10 bg-white p-3.5 sm:p-4 animate-fade-in-up transition ${onClick ? 'cursor-pointer hover:border-brass hover:-translate-y-0.5' : ''}`}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <Icon size={16} className={`${color} mb-2`} />
            <p className={`text-lg sm:text-xl font-display ${color}`}>{value}</p>
            <p className="text-xs text-ink/40 font-body">{label}</p>
            {label === 'Ingresos (mes)' && (
              <div className="mt-1.5"><TrendBadge value={summary.ingresos_variacion} /></div>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div className="lg:col-span-2 rounded-xl border border-ink/10 bg-white p-5 animate-fade-in-up" style={{ animationDelay: '240ms' }}>
          <h2 className="font-display text-base text-ink mb-4">Citas de hoy</h2>
          {summary.citas_hoy.length === 0 ? (
            <p className="text-sm text-ink/40 font-body">No tienes citas programadas para hoy.</p>
          ) : (
            <div className="space-y-2">
              {summary.citas_hoy.map((apt) => (
                <button
                  key={apt.id}
                  onClick={() => { setSelectedAppointment(apt); setAppointmentDrawerOpen(true); }}
                  className="w-full flex items-center justify-between gap-3 rounded-lg border border-ink/10 px-3 py-2.5 text-left hover:border-brass transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-ink/50 shrink-0">{apt.start_time.slice(0, 5)}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-body text-ink truncate">{apt.client?.name}</p>
                      <p className="text-xs text-ink/40 font-body truncate">{apt.service?.name}</p>
                    </div>
                  </div>
                  <Badge tone={STATUS_TONES[apt.status]}>{STATUS_LABELS[apt.status]}</Badge>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-ink/10 bg-white p-5 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
          <h2 className="font-display text-base text-ink mb-4 flex items-center gap-1.5"><FiStar size={14} className="text-brass" /> Valoraciones recientes</h2>
          {summary.valoraciones_recientes.length === 0 ? (
            <p className="text-sm text-ink/40 font-body">Aún no tienes reseñas.</p>
          ) : (
            <div className="space-y-3">
              {summary.valoraciones_recientes.map((r) => (
                <div key={r.id} className="flex items-start gap-2.5">
                  <Avatar src={r.client.photo} name={r.client.name} size={28} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-body text-ink font-medium truncate">{r.client.name}</p>
                      <div className="flex gap-0.5 shrink-0">
                        {[1, 2, 3, 4, 5].map((n) => <FiStar key={n} size={9} className={n <= r.rating ? 'fill-brass text-brass' : 'text-ink/15'} />)}
                      </div>
                    </div>
                    {r.comment && <p className="text-xs text-ink/50 font-body italic truncate">"{r.comment}"</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl border border-ink/10 bg-white p-5 animate-fade-in-up" style={{ animationDelay: '360ms' }}>
          <h2 className="font-display text-base text-ink mb-4">Ingresos por mes</h2>
          <MonthlyRevenueChart data={stats.ingresos_por_mes} />
        </div>

        <div className="rounded-xl border border-ink/10 bg-white p-5 animate-fade-in-up" style={{ animationDelay: '420ms' }}>
          <h2 className="font-display text-base text-ink mb-4 flex items-center gap-1.5"><FiClock size={14} /> Horas más solicitadas</h2>
          {stats.horas_mas_solicitadas.length === 0 ? (
            <p className="text-sm text-ink/40 font-body">Sin datos suficientes.</p>
          ) : (
            <BarList items={stats.horas_mas_solicitadas.map((h) => ({ label: h.start_time.slice(0, 5), value: h.total }))} />
          )}
        </div>

        <div className="rounded-xl border border-ink/10 bg-white p-5 animate-fade-in-up" style={{ animationDelay: '480ms' }}>
          <h2 className="font-display text-base text-ink mb-4">Servicios más vendidos</h2>
          {stats.servicios_mas_vendidos.length === 0 ? (
            <p className="text-sm text-ink/40 font-body">Sin datos suficientes.</p>
          ) : (
            <BarList items={stats.servicios_mas_vendidos.map((s) => ({ label: s.name, value: s.total }))} />
          )}
        </div>

        <div className="lg:col-span-2 rounded-xl border border-ink/10 bg-white p-5 animate-fade-in-up" style={{ animationDelay: '540ms' }}>
          <h2 className="font-display text-base text-ink mb-4">Clientes frecuentes</h2>
          {stats.clientes_frecuentes.length === 0 ? (
            <p className="text-sm text-ink/40 font-body">Sin datos suficientes.</p>
          ) : (
            <div className="space-y-2">
              {stats.clientes_frecuentes.map((c) => (
                <button
                  key={c.client_id}
                  onClick={() => { setSelectedClientId(c.client_id); setClientDrawerOpen(true); }}
                  className="w-full flex items-center justify-between gap-3 rounded-lg px-2 py-2 hover:bg-ink/[0.03] transition text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <Avatar src={c.client.photo} name={c.client.name} size={30} />
                    <span className="text-sm font-body text-ink">{c.client.name}</span>
                  </div>
                  <span className="text-xs font-mono text-ink/40">{c.visitas} visitas</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {(summary.trabajador_top_mes || summary.trabajador_mejor_valorado) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4 mt-4">
          <div className="rounded-xl border border-ink/10 bg-white p-5 animate-fade-in-up" style={{ animationDelay: '600ms' }}>
            <h2 className="font-display text-base text-ink mb-4 flex items-center gap-1.5"><FiUserCheck size={14} className="text-teal" /> Trabajador del mes</h2>
            {summary.trabajador_top_mes ? (
              <div className="flex items-center gap-3">
                <Avatar src={summary.trabajador_top_mes.photo} name={summary.trabajador_top_mes.name} size={40} />
                <div>
                  <p className="text-sm font-body text-ink font-medium">{summary.trabajador_top_mes.name}</p>
                  <p className="text-xs text-ink/40 font-body">{summary.trabajador_top_mes.total_citas} citas este mes</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-ink/40 font-body">Sin datos suficientes este mes.</p>
            )}
          </div>

          <div className="rounded-xl border border-ink/10 bg-white p-5 animate-fade-in-up" style={{ animationDelay: '660ms' }}>
            <h2 className="font-display text-base text-ink mb-4 flex items-center gap-1.5"><FiAward size={14} className="text-brass" /> Mejor valorado</h2>
            {summary.trabajador_mejor_valorado ? (
              <div className="flex items-center gap-3">
                <Avatar src={summary.trabajador_mejor_valorado.photo} name={summary.trabajador_mejor_valorado.name} size={40} />
                <div>
                  <p className="text-sm font-body text-ink font-medium">{summary.trabajador_mejor_valorado.name}</p>
                  <span className="flex items-center gap-1 text-xs font-mono text-ink/50">
                    <FiStar size={10} className="fill-brass text-brass" /> {summary.trabajador_mejor_valorado.rating.toFixed(1)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-ink/40 font-body">Aún no hay valoraciones suficientes.</p>
            )}
          </div>
        </div>
      )}

      {(stats.reservas_por_trabajador.length > 0 || stats.ingresos_por_trabajador.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-ink/10 bg-white p-5 animate-fade-in-up" style={{ animationDelay: '720ms' }}>
            <h2 className="font-display text-base text-ink mb-4">Reservas por trabajador</h2>
            {stats.reservas_por_trabajador.length === 0 ? (
              <p className="text-sm text-ink/40 font-body">Sin datos suficientes.</p>
            ) : (
              <BarList
                items={stats.reservas_por_trabajador.map((w) => ({ label: w.name, value: w.total_citas }))}
                valueLabel={(v) => `${v} citas`}
              />
            )}
          </div>

          <div className="rounded-xl border border-ink/10 bg-white p-5 animate-fade-in-up" style={{ animationDelay: '780ms' }}>
            <h2 className="font-display text-base text-ink mb-4">Ingresos por trabajador</h2>
            {stats.ingresos_por_trabajador.length === 0 ? (
              <p className="text-sm text-ink/40 font-body">Sin datos suficientes.</p>
            ) : (
              <BarList
                items={stats.ingresos_por_trabajador.map((w) => ({ label: w.name, value: w.total_ingresos }))}
                valueLabel={(v) => formatCurrency(v)}
              />
            )}
          </div>
        </div>
      )}

      <AppointmentDetailDrawer
        open={appointmentDrawerOpen}
        onClose={() => setAppointmentDrawerOpen(false)}
        appointment={selectedAppointment}
        onUpdated={load}
      />
      <ClientDetailDrawer
        open={clientDrawerOpen}
        onClose={() => setClientDrawerOpen(false)}
        clientId={selectedClientId}
      />

      <KpiDetailModal open={ingresosModalOpen} onClose={() => setIngresosModalOpen(false)} title="Ingresos del mes">
        <div className="space-y-3">
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-ink/50 font-body">Total este mes</span>
            <span className="text-lg font-display text-brass">{formatCurrency(summary.ingresos_mes)}</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-ink/50 font-body">Mes anterior</span>
            <span className="text-sm font-mono text-ink/70">{formatCurrency(summary.ingresos_mes_anterior)}</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-ink/50 font-body">Ticket promedio</span>
            <span className="text-sm font-mono text-ink/70">{formatCurrency(String(stats.ticket_promedio))}</span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-ink/50 font-body">Citas completadas</span>
            <span className="text-sm font-mono text-ink/70">{stats.total_completadas}</span>
          </div>
          <div className="pt-2 border-t border-ink/10">
            <TrendBadge value={summary.ingresos_variacion} />
          </div>
        </div>
      </KpiDetailModal>
    </div>
  );
}