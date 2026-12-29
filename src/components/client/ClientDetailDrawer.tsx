import { useEffect, useState } from 'react';
import { FiMail, FiPhone, FiMessageCircle, FiStar, FiHeart } from 'react-icons/fi';
import { Drawer } from '../ui/Drawer';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { clientsApi } from '../../api/clients';
import { alerts } from '../../lib/alerts';
import { whatsappLink } from '../../lib/whatsapp';
import { formatCurrency, formatDate } from '../../lib/format';
import { STATUS_LABELS, STATUS_TONES } from '../../lib/appointmentStatus';
import type { ClientDetail } from '../../types';

export function ClientDetailDrawer({ open, onClose, clientId }: {
  open: boolean;
  onClose: () => void;
  clientId: number | null;
}) {
  const [detail, setDetail] = useState<ClientDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !clientId) return;
    setLoading(true);
    clientsApi.show(clientId)
      .then((res) => setDetail(res.data))
      .catch(() => alerts.error('No pudimos cargar el perfil del cliente.'))
      .finally(() => setLoading(false));
  }, [open, clientId]);

  if (!open) return null;

  const waLink = detail ? whatsappLink(detail.client.phone, `Hola ${detail.client.name}, te escribimos de tu negocio de confianza.`) : null;

  return (
    <Drawer open={open} onClose={onClose} title="Perfil del cliente">
      {loading || !detail ? (
        <p className="text-sm text-ink/40 font-body">Cargando...</p>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Avatar src={detail.client.photo} name={detail.client.name} size={52} />
            <div className="min-w-0">
              <p className="font-display text-lg text-ink truncate">{detail.client.name}</p>
              <p className="text-xs text-ink/50 font-body truncate flex items-center gap-1"><FiMail size={11} /> {detail.client.email}</p>
              {detail.client.phone && <p className="text-xs text-ink/50 font-body truncate flex items-center gap-1 mt-0.5"><FiPhone size={11} /> {detail.client.phone}</p>}
            </div>
            {waLink && (
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="ml-auto shrink-0 flex items-center gap-1 text-xs font-semibold text-teal hover:underline font-body">
                <FiMessageCircle size={13} /> WhatsApp
              </a>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-ink/10 px-3 py-2.5">
              <p className="text-lg font-display text-ink">{detail.stats.visits_count}</p>
              <p className="text-[11px] text-ink/40 font-body">Visitas completadas</p>
            </div>
            <div className="rounded-lg border border-ink/10 px-3 py-2.5">
              <p className="text-lg font-display text-ink">{formatCurrency(detail.stats.total_spent)}</p>
              <p className="text-[11px] text-ink/40 font-body">Gasto total</p>
            </div>
            <div className="rounded-lg border border-ink/10 px-3 py-2.5">
              <p className="text-lg font-display text-red-400">{detail.stats.no_show_count}</p>
              <p className="text-[11px] text-ink/40 font-body">No asistió</p>
            </div>
            <div className="rounded-lg border border-ink/10 px-3 py-2.5">
              <p className="text-lg font-display text-brass">{detail.stats.cancellations_count}</p>
              <p className="text-[11px] text-ink/40 font-body">Cancelaciones</p>
            </div>
          </div>

          <div className="flex justify-between text-xs text-ink/40 font-body">
            <span>Cliente desde {detail.stats.client_since ? formatDate(detail.stats.client_since) : '—'}</span>
            <span>Última visita {detail.stats.last_visit ? formatDate(detail.stats.last_visit) : '—'}</span>
          </div>

          {detail.favorite_services.length > 0 && (
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-2 flex items-center gap-1.5"><FiHeart size={11} /> Servicios favoritos</h3>
              <div className="space-y-1.5">
                {detail.favorite_services.map((s) => (
                  <div key={s.service_id} className="flex justify-between text-sm font-body">
                    <span className="text-ink">{s.service_name}</span>
                    <span className="text-ink/40 font-mono text-xs">{s.times_booked}×</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {detail.reviews.length > 0 && (
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-2">Reseñas dejadas</h3>
              <div className="space-y-2">
                {detail.reviews.map((r) => (
                  <div key={r.id} className="rounded-lg border border-ink/10 p-3">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((n) => <FiStar key={n} size={11} className={n <= r.rating ? 'fill-brass text-brass' : 'text-ink/15'} />)}
                      </div>
                      <span className="text-[11px] text-ink/30 font-mono">{formatDate(r.date)}</span>
                    </div>
                    {r.comment && <p className="text-xs text-ink/60 font-body italic">"{r.comment}"</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-2">Historial de citas</h3>
            <div className="space-y-1.5">
              {detail.appointments_history.map((a) => (
                <div key={a.id} className="flex items-center justify-between text-xs font-body py-1.5 border-b border-ink/5 last:border-0">
                  <div>
                    <span className="text-ink">{a.service}</span>
                    <span className="text-ink/30 mx-1.5">·</span>
                    <span className="font-mono text-ink/50">{formatDate(a.date)} {a.start_time}</span>
                  </div>
                  <Badge tone={STATUS_TONES[a.status]}>{STATUS_LABELS[a.status]}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Drawer>
  );
}