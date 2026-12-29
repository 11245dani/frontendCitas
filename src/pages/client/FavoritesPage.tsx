import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiRepeat, FiHome, FiScissors, FiUser } from 'react-icons/fi';
import { favoritesApi } from '../../api/favorites';
import { FavoriteButton } from '../../components/ui/FavoriteButton';
import { Avatar } from '../../components/ui/Avatar';
import { alerts } from '../../lib/alerts';
import { formatCurrency } from '../../lib/format';
import type { FavoritesData } from '../../types';

function rebookHref(params: Record<string, number | null | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined) search.set(key, String(value));
  });
  return `/app/reservar?${search.toString()}`;
}

export function FavoritesPage() {
  const [data, setData] = useState<FavoritesData | null>(null);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    favoritesApi.list()
      .then((res) => setData(res.data))
      .catch(() => alerts.error('No pudimos cargar tus favoritos.'))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  if (loading || !data) {
    return <div className="p-8"><p className="text-sm text-ink/40 font-body">Cargando...</p></div>;
  }

  const isEmpty = data.businesses.length === 0 && data.workers.length === 0 && data.services.length === 0;

  return (
    <div className="p-8">
      <h1 className="font-display text-2xl text-ink mb-1">Tus favoritos</h1>
      <p className="text-sm text-ink/50 font-body mb-6">Guarda negocios, trabajadores y servicios para reservar más rápido.</p>

      {isEmpty ? (
        <div className="rounded-xl border border-dashed border-ink/15 py-16 text-center">
          <FiHeart size={22} className="mx-auto mb-2 text-ink/15" />
          <p className="text-sm text-ink/40 font-body">Toca el corazón en cualquier negocio, trabajador o servicio para guardarlo aquí.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {data.businesses.length > 0 && (
            <section>
              <h2 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-3 flex items-center gap-1.5"><FiHome size={12} /> Negocios</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {data.businesses.map((b) => (
                  <div key={b.favorite_id} className="rounded-xl border border-ink/10 bg-white p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar src={b.logo} name={b.name} size={36} />
                        <div className="min-w-0">
                          <p className="font-display text-sm text-ink truncate">{b.name}</p>
                          {b.address && <p className="text-xs text-ink/40 font-body truncate">{b.address}</p>}
                        </div>
                      </div>
                      <FavoriteButton type="business" id={b.business_id} />
                    </div>
                    <Link to={rebookHref({ business_id: b.business_id })} className="flex items-center justify-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-xs font-semibold font-body text-cream hover:bg-ink-soft transition">
                      <FiRepeat size={12} /> Reservar
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.workers.length > 0 && (
            <section>
              <h2 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-3 flex items-center gap-1.5"><FiUser size={12} /> Trabajadores</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {data.workers.map((w) => (
                  <div key={w.favorite_id} className="rounded-xl border border-ink/10 bg-white p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar src={w.photo} name={w.name} size={36} />
                        <p className="font-display text-sm text-ink truncate">{w.name}</p>
                      </div>
                      <FavoriteButton type="worker" id={w.worker_id} />
                    </div>
                    <Link to={rebookHref({ business_id: w.business_id, worker_id: w.worker_id })} className="flex items-center justify-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-xs font-semibold font-body text-cream hover:bg-ink-soft transition">
                      <FiRepeat size={12} /> Reservar
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.services.length > 0 && (
            <section>
              <h2 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-3 flex items-center gap-1.5"><FiScissors size={12} /> Servicios</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {data.services.map((s) => (
                  <div key={s.favorite_id} className="rounded-xl border border-ink/10 bg-white p-4">
                    <div className="flex items-start justify-between mb-3">
                      <p className="font-display text-sm text-ink truncate">{s.name}</p>
                      <FavoriteButton type="service" id={s.service_id} />
                    </div>
                    <p className="text-xs font-mono text-ink/50 mb-3">{formatCurrency(s.price)}</p>
                    <Link to={rebookHref({ business_id: s.business_id, service_id: s.service_id })} className="flex items-center justify-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-xs font-semibold font-body text-cream hover:bg-ink-soft transition">
                      <FiRepeat size={12} /> Reservar
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}