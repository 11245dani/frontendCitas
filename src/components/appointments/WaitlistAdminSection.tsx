import { useEffect, useMemo, useState } from 'react';
import { FiClock, FiMessageCircle, FiUsers } from 'react-icons/fi';
import { waitlistApi } from '../../api/waitlist';
import { alerts } from '../../lib/alerts';
import { formatDate, timeAgo } from '../../lib/format';
import { whatsappLink } from '../../lib/whatsapp';
import type { Waitlist } from '../../types';

export function WaitlistAdminSection() {
  const [items, setItems] = useState<Waitlist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    waitlistApi.list()
      .then((res) => setItems(res.data))
      .catch(() => alerts.error('No pudimos cargar la lista de espera.'))
      .finally(() => setLoading(false));
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<string, Waitlist[]>();
    for (const item of items) {
      const key = item.service?.name ?? 'Servicio eliminado';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(item);
    }
    return Array.from(map.entries()).map(([service, list]) => ({
      service,
      list: list.sort((a, b) => a.preferred_date.localeCompare(b.preferred_date)),
    }));
  }, [items]);

  if (loading) return <p className="text-sm text-ink/40 font-body">Cargando...</p>;

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-ink/15 py-16 text-center">
        <p className="text-sm text-ink/40 font-body">Nadie está en lista de espera en este momento.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {grouped.map(({ service, list }) => (
        <div key={service}>
          <h2 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-3 flex items-center gap-1.5">
            <FiUsers size={12} /> {service} — {list.length} en espera
          </h2>
          <div className="space-y-2">
            {list.map((item) => {
              const waLink = whatsappLink(item.client?.phone, `Hola ${item.client?.name ?? ''}, te escribimos sobre tu lugar en la lista de espera.`);
              return (
                <div key={item.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-body text-sm text-ink truncate">{item.client?.name}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-ink/40 font-mono">
                      <span>Fecha deseada: {formatDate(item.preferred_date)}</span>
                      {item.created_at && (
                        <span className="flex items-center gap-1"><FiClock size={11} /> {timeAgo(item.created_at)}</span>
                      )}
                    </div>
                    <p className="text-xs text-ink/40 font-body mt-1">
                      {item.worker ? `Esperando a ${item.worker.name}` : 'Cualquier trabajador'}
                    </p>
                  </div>
                  {waLink && (
                    <a href={waLink} target="_blank" rel="noopener noreferrer" className="shrink-0 flex items-center gap-1 text-xs font-semibold text-teal hover:underline font-body">
                      <FiMessageCircle size={13} /> WhatsApp
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}