import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiSearch, FiCompass } from 'react-icons/fi';
import { publicApi } from '../../api/public';
import { PublicSiteHeader } from '../../components/public/PublicSiteHeader';
import { Avatar } from '../../components/ui/Avatar';
import type { BusinessSummary } from '../../types';

export function PublicExplorePage() {
  const [businesses, setBusinesses] = useState<BusinessSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    publicApi.businesses().then((res) => setBusinesses(res.data)).finally(() => setLoading(false));
  }, []);

  const filtered = businesses.filter((b) => b.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-cream">
      <PublicSiteHeader />

      <section className="px-6 py-16" style={{ backgroundColor: '#14161A' }}>
        <div className="max-w-3xl mx-auto text-center">
          <FiCompass size={24} className="mx-auto mb-4 text-brass" />
          <h1 className="font-display text-3xl sm:text-4xl text-cream mb-3">Explora negocios</h1>
          <p className="text-sm text-cream/60 font-body mb-8 max-w-md mx-auto">Descubre profesionales y negocios disponibles, y reserva tu cita en segundos.</p>

          <div className="relative max-w-md mx-auto">
            <FiSearch size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/30" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar negocio por nombre..."
              className="w-full rounded-xl border-0 bg-white pl-11 pr-4 py-3.5 text-sm font-body shadow-lg focus:outline-none focus:ring-2 focus:ring-brass/50"
            />
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6 py-12">
        {loading ? (
          <p className="text-sm text-ink/40 font-body text-center">Cargando negocios...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink/15 py-16 text-center">
            <p className="text-sm text-ink/40 font-body">
              {businesses.length === 0 ? 'Todavía no hay negocios registrados en la plataforma.' : `No encontramos negocios que coincidan con "${search}".`}
            </p>
          </div>
        ) : (
          <>
            <p className="text-xs text-ink/40 font-mono mb-4">{filtered.length} negocio{filtered.length === 1 ? '' : 's'} disponible{filtered.length === 1 ? '' : 's'}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((b) => (
                <Link key={b.id} to={`/negocio/${b.id}`} className="flex items-center gap-3 rounded-xl border border-ink/10 bg-white p-4 hover:border-brass hover:-translate-y-0.5 transition">
                  <Avatar src={b.logo} name={b.name} size={48} />
                  <div className="min-w-0">
                    <p className="font-display text-sm text-ink truncate">{b.name}</p>
                    {b.address ? (
                      <p className="flex items-center gap-1 text-xs text-ink/40 font-body truncate mt-0.5"><FiMapPin size={11} /> {b.address}</p>
                    ) : (
                      <p className="text-xs text-ink/30 font-body mt-0.5">Ver perfil</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>

      <footer className="border-t border-ink/10 py-8 text-center">
        <p className="text-xs text-ink/30 font-body">
          <Link to="/" className="hover:text-ink transition">← Volver al inicio</Link>
        </p>
      </footer>
    </div>
  );
}