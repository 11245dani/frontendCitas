import { useEffect, useState } from 'react';
import { FiSearch, FiMessageCircle } from 'react-icons/fi';
import { clientsApi } from '../../api/clients';
import { Avatar } from '../../components/ui/Avatar';
import { ClientDetailDrawer } from '../../components/client/ClientDetailDrawer';
import { alerts } from '../../lib/alerts';
import { formatCurrency, formatDate } from '../../lib/format';
import { whatsappLink } from '../../lib/whatsapp';
import type { ClientSummary } from '../../types';

type SortKey = 'visits_count' | 'total_spent' | 'last_visit' | 'name';

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'visits_count', label: 'Visitas' },
  { key: 'total_spent', label: 'Gasto total' },
  { key: 'last_visit', label: 'Última visita' },
  { key: 'name', label: 'Nombre' },
];

export function ClientsPage() {
  const [clients, setClients] = useState<ClientSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('visits_count');
  const [direction, setDirection] = useState<'asc' | 'desc'>('desc');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  function load() {
    setLoading(true);
    clientsApi.list({ search: search || undefined, sort_by: sortBy, direction })
      .then((res) => { setClients(res.data.clients); setTotal(res.data.total); })
      .catch(() => alerts.error('No pudimos cargar los clientes.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    const timeout = setTimeout(load, 300);
    return () => clearTimeout(timeout);
  }, [search, sortBy, direction]);

  function toggleSort(key: SortKey) {
    if (sortBy === key) {
      setDirection((d) => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(key);
      setDirection('desc');
    }
  }

  function open(id: number) {
    setSelectedId(id);
    setDrawerOpen(true);
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl text-ink">Clientes</h1>
        <p className="text-sm text-ink/50 font-body mt-1">{total} cliente(s) con historial en tu negocio.</p>
      </div>

      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="relative w-full sm:w-72">
          <FiSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/30" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o email..."
            className="w-full rounded-lg border border-ink/15 bg-white pl-9 pr-3 py-2.5 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40 focus:border-brass"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              onClick={() => toggleSort(opt.key)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium font-body transition border ${sortBy === opt.key ? 'bg-ink text-cream border-ink' : 'bg-white text-ink/60 border-ink/15 hover:border-ink/30'}`}
            >
              {opt.label} {sortBy === opt.key && (direction === 'desc' ? '↓' : '↑')}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-ink/40 font-body">Cargando clientes...</p>
      ) : clients.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ink/15 py-16 text-center">
          <p className="text-sm text-ink/40 font-body">
            {search ? 'No encontramos clientes con ese criterio.' : 'Aún no tienes clientes con historial de citas.'}
          </p>
        </div>
      ) : (
        <>
          {/* Vista de escritorio: tabla */}
          <div className="hidden md:block border border-ink/10 bg-white overflow-hidden">
            <table className="w-full text-sm font-body">
              <thead>
                <tr className="border-b border-ink/10 text-left">
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-wide text-ink/40 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-wide text-ink/40 font-medium">Visitas</th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-wide text-ink/40 font-medium">Gasto total</th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-wide text-ink/40 font-medium">Última visita</th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-wide text-ink/40 font-medium">No-show / Cancel.</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => {
                  const waLink = whatsappLink(c.phone, `Hola ${c.name}, te escribimos de tu negocio de confianza.`);
                  return (
                    <tr key={c.id} onClick={() => open(c.id)} className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.02] cursor-pointer transition">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar src={c.photo} name={c.name} size={32} />
                          <div className="min-w-0">
                            <p className="text-ink font-medium truncate">{c.name}</p>
                            <p className="text-xs text-ink/40 truncate">{c.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-ink">{c.visits_count}</td>
                      <td className="px-4 py-3 font-mono text-ink">{formatCurrency(c.total_spent)}</td>
                      <td className="px-4 py-3 font-mono text-ink/60 text-xs">{c.last_visit ? formatDate(c.last_visit) : '—'}</td>
                      <td className="px-4 py-3 font-mono text-xs">
                        <span className={c.no_show_count > 0 ? 'text-red-400' : 'text-ink/40'}>{c.no_show_count}</span>
                        <span className="text-ink/20 mx-1">/</span>
                        <span className={c.cancellations_count > 0 ? 'text-brass' : 'text-ink/40'}>{c.cancellations_count}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {waLink && (
                          <a href={waLink} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex text-teal hover:text-teal/70 transition">
                            <FiMessageCircle size={15} />
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Vista mobile: tarjetas */}
          <div className="md:hidden space-y-3">
            {clients.map((c) => {
              const waLink = whatsappLink(c.phone, `Hola ${c.name}, te escribimos de tu negocio de confianza.`);
              return (
                <div
                  key={c.id}
                  onClick={() => open(c.id)}
                  className="rounded-xl border border-ink/10 bg-white p-4 cursor-pointer hover:border-brass/40 active:bg-ink/[0.02] transition"
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={c.photo} name={c.name} size={40} />
                    <div className="min-w-0 flex-1">
                      <p className="text-ink font-medium font-body truncate">{c.name}</p>
                      <p className="text-xs text-ink/40 font-body truncate">{c.email}</p>
                    </div>
                    {waLink && (
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex shrink-0 text-teal hover:text-teal/70 transition p-1 -mr-1"
                      >
                        <FiMessageCircle size={18} />
                      </a>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-y-3 gap-x-4 mt-4 pt-3 border-t border-ink/5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wide text-ink/40">Visitas</p>
                      <p className="font-mono text-sm text-ink mt-0.5">{c.visits_count}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wide text-ink/40">Gasto total</p>
                      <p className="font-mono text-sm text-ink mt-0.5">{formatCurrency(c.total_spent)}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wide text-ink/40">Última visita</p>
                      <p className="font-mono text-sm text-ink/60 mt-0.5">{c.last_visit ? formatDate(c.last_visit) : '—'}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wide text-ink/40">No-show / Cancel.</p>
                      <p className="font-mono text-sm mt-0.5">
                        <span className={c.no_show_count > 0 ? 'text-red-400' : 'text-ink/40'}>{c.no_show_count}</span>
                        <span className="text-ink/20 mx-1">/</span>
                        <span className={c.cancellations_count > 0 ? 'text-brass' : 'text-ink/40'}>{c.cancellations_count}</span>
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <ClientDetailDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} clientId={selectedId} />
    </div>
  );
}