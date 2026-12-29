import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { FiRepeat, FiStar, FiHome, FiScissors, FiAward } from 'react-icons/fi';
import { clientDashboardApi } from '../../api/clientDashboard';
import { Avatar } from '../../components/ui/Avatar';
import { alerts } from '../../lib/alerts';
import { formatCurrency, formatDate } from '../../lib/format';
import type { ClientFrequentData } from '../../types';

function rebookHref(params: Record<string, number | null | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined) search.set(key, String(value));
  });
  return `/app/reservar?${search.toString()}`;
}

const ACCENTS = {
  rose: { bg: 'bg-rose-50', text: 'text-rose-500' },
  amber: { bg: 'bg-amber-50', text: 'text-amber-500' },
  violet: { bg: 'bg-violet-50', text: 'text-violet-500' },
} as const;

type Accent = keyof typeof ACCENTS;

interface HistoryItemCardProps {
  icon: ReactNode;
  avatarSrc?: string | null;
  avatarName?: string;
  accent: Accent;
  rank: number;
  title: string;
  subtitle?: string | null;
  meta: string;
  dateLabel: string;
  href: string;
}

function HistoryItemCard({ icon, avatarSrc, avatarName, accent, rank, title, subtitle, meta, dateLabel, href }: HistoryItemCardProps) {
  const colors = ACCENTS[accent];
  return (
    <div className="group relative rounded-xl border border-ink/10 bg-white p-3.5 flex items-center gap-3 hover:border-ink/20 hover:shadow-sm transition">
      {rank === 0 && (
        <span className="absolute -top-2 -left-2 flex items-center gap-0.5 rounded-full bg-ink px-1.5 py-0.5 text-[9px] font-mono font-semibold text-cream">
          <FiStar size={8} /> TOP
        </span>
      )}
      {avatarSrc !== undefined ? (
        <Avatar src={avatarSrc} name={avatarName ?? title} size={40} />
      ) : (
        <div className={`h-10 w-10 rounded-full ${colors.bg} ${colors.text} flex items-center justify-center flex-shrink-0`}>
          {icon}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="font-display text-sm text-ink truncate">{title}</p>
        {subtitle && <p className="text-xs text-ink/40 font-body truncate">{subtitle}</p>}
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[11px] font-mono text-ink/50">{meta}</span>
          <span className="text-ink/20">·</span>
          <span className="text-[11px] text-ink/30 font-body">{dateLabel}</span>
        </div>
      </div>
      <Link
        to={href}
        className="flex-shrink-0 h-8 w-8 rounded-full border border-ink/15 flex items-center justify-center text-ink/60 hover:bg-ink hover:text-cream hover:border-ink transition"
        title="Reservar de nuevo"
      >
        <FiRepeat size={13} />
      </Link>
    </div>
  );
}

function EmptyColumn({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-ink/15 py-8 text-center">
      <p className="text-xs text-ink/30 font-body px-3">{label}</p>
    </div>
  );
}

function HistorySkeleton() {
  return (
    <div className="p-8">
      <div className="h-7 w-40 rounded bg-ink/10 animate-pulse mb-2" />
      <div className="h-4 w-64 rounded bg-ink/5 animate-pulse mb-8" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-16 rounded-xl bg-ink/5 animate-pulse" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {[0, 1, 2].map((col) => (
          <div key={col} className="space-y-3">
            <div className="h-4 w-28 rounded bg-ink/10 animate-pulse" />
            {[0, 1].map((i) => (
              <div key={i} className="h-16 rounded-xl bg-ink/5 animate-pulse" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ClientHistoryPage() {
  const [data, setData] = useState<ClientFrequentData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clientDashboardApi.frequent()
      .then((res) => setData(res.data))
      .catch(() => alerts.error('No pudimos cargar tu historial.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return <HistorySkeleton />;
  }

  const isEmpty = data.servicios_frecuentes.length === 0 && data.negocios_frecuentes.length === 0 && data.trabajadores_favoritos.length === 0;

  const topNegocio = data.negocios_frecuentes[0];
  const topServicio = data.servicios_frecuentes[0];
  const topTrabajador = data.trabajadores_favoritos[0];

  return (
    <div className="p-8">
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .anim-fade-up { animation: fadeUp 0.35s ease-out both; }
      `}</style>

      <h1 className="font-display text-2xl text-ink mb-1">Tu historial</h1>
      <p className="text-sm text-ink/50 font-body mb-6">Lo que más repites — reserva de nuevo en un clic.</p>

      {isEmpty ? (
        <div className="rounded-xl border border-dashed border-ink/15 py-16 text-center">
          <p className="text-sm text-ink/40 font-body">Cuando completes tu primera cita, aquí vas a ver tus patrones.</p>
        </div>
      ) : (
        <>
          {(topNegocio || topServicio || topTrabajador) && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
              {topNegocio && (
                <div className="anim-fade-up rounded-xl border border-ink/10 bg-white p-4 flex items-center gap-3" style={{ animationDelay: '0ms' }}>
                  <div className="h-10 w-10 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center flex-shrink-0"><FiHome size={16} /></div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wide text-ink/40 font-mono">Negocio favorito</p>
                    <p className="font-display text-sm text-ink truncate">{topNegocio.name}</p>
                    <p className="text-xs text-ink/40 font-body">{topNegocio.visitas} visita{topNegocio.visitas === 1 ? '' : 's'}</p>
                  </div>
                </div>
              )}
              {topServicio && (
                <div className="anim-fade-up rounded-xl border border-ink/10 bg-white p-4 flex items-center gap-3" style={{ animationDelay: '60ms' }}>
                  <div className="h-10 w-10 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center flex-shrink-0"><FiScissors size={16} /></div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wide text-ink/40 font-mono">Servicio más pedido</p>
                    <p className="font-display text-sm text-ink truncate">{topServicio.name}</p>
                    <p className="text-xs text-ink/40 font-body">{topServicio.veces}× · {formatCurrency(topServicio.precio_promedio)}</p>
                  </div>
                </div>
              )}
              {topTrabajador && (
                <div className="anim-fade-up rounded-xl border border-ink/10 bg-white p-4 flex items-center gap-3" style={{ animationDelay: '120ms' }}>
                  <div className="h-10 w-10 rounded-full bg-violet-50 text-violet-500 flex items-center justify-center flex-shrink-0"><FiAward size={16} /></div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wide text-ink/40 font-mono">Trabajador favorito</p>
                    <p className="font-display text-sm text-ink truncate">{topTrabajador.name}</p>
                    <p className="text-xs text-ink/40 font-body">{topTrabajador.veces} cita{topTrabajador.veces === 1 ? '' : 's'} juntos</p>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="anim-fade-up" style={{ animationDelay: '160ms' }}>
              <h2 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-3 flex items-center gap-1.5">
                <FiScissors size={12} /> Servicios frecuentes
                {data.servicios_frecuentes.length > 0 && <span className="text-ink/20">({data.servicios_frecuentes.length})</span>}
              </h2>
              <div className="space-y-2.5">
                {data.servicios_frecuentes.length === 0 ? (
                  <EmptyColumn label="Aún no tienes servicios repetidos." />
                ) : (
                  data.servicios_frecuentes.map((s, i) => (
                    <HistoryItemCard
                      key={s.service_id}
                      icon={<FiScissors size={16} />}
                      accent="amber"
                      rank={i}
                      title={s.name}
                      subtitle={s.ultimo_negocio}
                      meta={`${s.veces}× · ${formatCurrency(s.precio_promedio)}`}
                      dateLabel={formatDate(s.ultima_fecha)}
                      href={rebookHref({ business_id: s.ultimo_negocio_id, service_id: s.service_id, worker_id: s.ultimo_worker_id })}
                    />
                  ))
                )}
              </div>
            </section>

            <section className="anim-fade-up" style={{ animationDelay: '220ms' }}>
              <h2 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-3 flex items-center gap-1.5">
                <FiHome size={12} /> Negocios frecuentes
                {data.negocios_frecuentes.length > 0 && <span className="text-ink/20">({data.negocios_frecuentes.length})</span>}
              </h2>
              <div className="space-y-2.5">
                {data.negocios_frecuentes.length === 0 ? (
                  <EmptyColumn label="Aún no tienes negocios repetidos." />
                ) : (
                  data.negocios_frecuentes.map((b, i) => (
                    <HistoryItemCard
                      key={b.business_id}
                      icon={<FiHome size={16} />}
                      avatarSrc={b.logo}
                      avatarName={b.name}
                      accent="rose"
                      rank={i}
                      title={b.name}
                      subtitle={[b.trabajador_favorito && `Con ${b.trabajador_favorito}`, b.servicio_mas_pedido].filter(Boolean).join(' · ') || null}
                      meta={`${b.visitas} visita${b.visitas === 1 ? '' : 's'}`}
                      dateLabel={formatDate(b.ultima_visita)}
                      href={rebookHref({ business_id: b.business_id, service_id: b.servicio_mas_pedido_id })}
                    />
                  ))
                )}
              </div>
            </section>

            <section className="anim-fade-up" style={{ animationDelay: '280ms' }}>
              <h2 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-3 flex items-center gap-1.5">
                <FiStar size={12} /> Trabajadores favoritos
                {data.trabajadores_favoritos.length > 0 && <span className="text-ink/20">({data.trabajadores_favoritos.length})</span>}
              </h2>
              <div className="space-y-2.5">
                {data.trabajadores_favoritos.length === 0 ? (
                  <EmptyColumn label="Aún no tienes trabajadores favoritos." />
                ) : (
                  data.trabajadores_favoritos.map((w, i) => (
                    <HistoryItemCard
                      key={w.worker_id}
                      icon={<FiStar size={16} />}
                      avatarSrc={w.photo}
                      avatarName={w.name}
                      accent="violet"
                      rank={i}
                      title={w.name}
                      subtitle={w.negocio}
                      meta={`${w.veces} cita${w.veces === 1 ? '' : 's'}`}
                      dateLabel={formatDate(w.ultima_visita)}
                      href={rebookHref({ business_id: w.business_id, worker_id: w.worker_id })}
                    />
                  ))
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}