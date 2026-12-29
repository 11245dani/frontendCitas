import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { reviewsApi } from '../../api/reviews';
import { FiCalendar, FiHome, FiUser, FiDollarSign, FiPlusCircle, FiList, FiClock as FiClockIcon, FiStar } from 'react-icons/fi';
import { clientDashboardApi } from '../../api/clientDashboard';
import { NextAppointmentCard } from '../../components/client/NextAppointmentCard';
import { ClientStatCard } from '../../components/client/ClientStatCard';
import { RecentActivityCard } from '../../components/client/RecentActivityCard';
import { ClientAppointmentDetailDrawer } from '../../components/client/ClientAppointmentDetailDrawer';
import { alerts } from '../../lib/alerts';
import { formatCurrency, formatDate } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import type { ClientDashboardData } from '../../types';

export function ClientDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<ClientDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingReviews, setPendingReviews] = useState(0);

    function load() {
  setLoading(true);

  clientDashboardApi.get()
    .then((res) => setData(res.data))
    .catch(() => alerts.error('No pudimos cargar tu inicio.'))
    .finally(() => setLoading(false));

  reviewsApi
    .pending()
    .then((res) => setPendingReviews(res.data.length))
    .catch(() => {});
}

  useEffect(load, []);

  function openAppointment(id: number) {
    setSelectedId(id);
    setDrawerOpen(true);
  }

  const firstName = user?.name?.split(' ')[0] ?? '';

  if (loading || !data) {
    return <div className="p-8"><p className="text-sm text-ink/40 font-body">Cargando...</p></div>;
  }

  return (
    <div className="p-8">
      <h1 className="font-display text-2xl text-ink mb-1 animate-fade-in-up">Hola, {firstName}</h1>
      <p className="text-sm text-ink/50 font-body mb-6 animate-fade-in-up" style={{ animationDelay: '40ms' }}>
        Esto es lo que tienes por delante.
      </p>
      {pendingReviews > 0 && (
  <Link
    to="/app/resenas"
    className="flex items-center gap-3 rounded-xl border border-brass/30 bg-brass/[0.06] px-4 py-3 mb-6 hover:bg-brass/10 transition animate-fade-in-up"
    style={{ animationDelay: '70ms' }}
  >
    <FiStar size={16} className="text-brass shrink-0" />

    <p className="text-sm text-ink font-body flex-1">
      Tienes {pendingReviews} cita{pendingReviews === 1 ? '' : 's'} por calificar.
    </p>

    <span className="text-xs font-semibold text-brass font-body shrink-0">
      Calificar →
    </span>
  </Link>
)}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          <NextAppointmentCard
            appointment={data.next_appointment}
            lastCompletedToday={data.last_completed_today}
            sameDayAppointments={data.same_day_appointments}
            onSelect={(id) => openAppointment(id)}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 animate-fade-in-up" style={{ animationDelay: '160ms' }}>
          <Link to="/app/reservar" className="flex items-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-semibold font-body text-cream hover:bg-ink-soft transition">
            <FiPlusCircle size={16} /> Reservar cita
          </Link>
          <Link to="/app/historial" className="flex items-center gap-2 rounded-xl border border-ink/15 px-4 py-3 text-sm font-medium font-body text-ink hover:bg-ink/5 transition">
            <FiList size={16} /> Ver historial
          </Link>
          <Link to="/app/espera" className="flex items-center gap-2 rounded-xl border border-ink/15 px-4 py-3 text-sm font-medium font-body text-ink hover:bg-ink/5 transition">
            <FiClockIcon size={16} /> Lista de espera
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="animate-fade-in-up" style={{ animationDelay: '220ms' }}>
          <ClientStatCard icon={FiCalendar} label="Citas completadas" value={data.stats.total_citas} />
        </div>
        <div className="animate-fade-in-up" style={{ animationDelay: '260ms' }}>
          <ClientStatCard icon={FiHome} label="Negocios visitados" value={data.stats.negocios_visitados} color="text-teal" />
        </div>
        <div className="animate-fade-in-up" style={{ animationDelay: '300ms' }}>
          <ClientStatCard icon={FiDollarSign} label="Gasto acumulado" value={formatCurrency(data.stats.gasto_acumulado)} color="text-brass" />
        </div>
        <div className="animate-fade-in-up" style={{ animationDelay: '340ms' }}>
          <ClientStatCard icon={FiUser} label="Cliente desde" value={data.stats.cliente_desde ? formatDate(data.stats.cliente_desde) : '—'} color="text-ink/60" />
        </div>
      </div>

      {(data.stats.trabajador_favorito || data.stats.servicio_favorito) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {data.stats.trabajador_favorito && (
            <div className="rounded-xl border border-ink/10 bg-white p-5 animate-fade-in-up" style={{ animationDelay: '380ms' }}>
              <h2 className="font-display text-base text-ink mb-3">Tu trabajador favorito</h2>
              <p className="text-sm font-body text-ink font-medium">{data.stats.trabajador_favorito.name}</p>
              <p className="text-xs text-ink/40 font-body">{data.stats.trabajador_favorito.veces} citas juntos</p>
            </div>
          )}
          {data.stats.servicio_favorito && (
            <div className="rounded-xl border border-ink/10 bg-white p-5 animate-fade-in-up" style={{ animationDelay: '420ms' }}>
              <h2 className="font-display text-base text-ink mb-3">Tu servicio favorito</h2>
              <p className="text-sm font-body text-ink font-medium">{data.stats.servicio_favorito.name}</p>
              <p className="text-xs text-ink/40 font-body">Reservado {data.stats.servicio_favorito.veces} veces</p>
            </div>
          )}
        </div>
      )}

      <div className="animate-fade-in-up" style={{ animationDelay: '480ms' }}>
        <RecentActivityCard appointments={data.actividad_reciente} onSelect={(apt) => openAppointment(apt.id)} />
      </div>

      <ClientAppointmentDetailDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} appointmentId={selectedId} onUpdated={load} />
    </div>
  );
}