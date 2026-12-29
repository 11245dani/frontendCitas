import { FiClock, FiMapPin, FiCreditCard, FiPhone, FiMail, FiCalendar, FiExternalLink } from 'react-icons/fi';
import type { PublicBusinessProfile } from '../../types';
import { PublicScrollTitle } from './PublicScrollTitle';
import { Reveal } from './Reveal';

const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export function PublicHours({ business, onBook }: { business: PublicBusinessProfile; onBook: () => void }) {
  const hours = business.business_hours ?? [];
  const mapsUrl = business.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.address)}`
    : null;
  const mapEmbedUrl = business.address
    ? `https://www.google.com/maps?q=${encodeURIComponent(business.address)}&output=embed`
    : null;

  return (
    <div>
      <div className="mb-6" style={{ color: 'var(--pub-primary)' }}>
        <PublicScrollTitle size="section">Horario y ubicación</PublicScrollTitle>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 flex flex-col gap-4">
          {hours.length > 0 && (
            <Reveal delay={0}>
              <div className="rounded-xl border border-ink/10 bg-white p-5">
                <h3 className="font-display text-base text-ink mb-4 flex items-center gap-2"><FiClock size={15} /> Horario de atención</h3>
                <div className="space-y-1.5">
                  {[...hours].sort((a, b) => (a.day_of_week === 0 ? 7 : a.day_of_week) - (b.day_of_week === 0 ? 7 : b.day_of_week)).map((h) => (
                    <div key={h.day_of_week} className="flex justify-between text-xs font-body">
                      <span className="text-ink/50">{DAY_NAMES[h.day_of_week]}</span>
                      <span className="text-ink font-mono">{h.is_closed ? 'Cerrado' : `${h.opens_at?.slice(0, 5)} – ${h.closes_at?.slice(0, 5)}`}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          )}

          {(business.phone || business.email) && (
            <Reveal delay={90}>
              <div className="rounded-xl border border-ink/10 bg-white p-5">
                <h3 className="font-display text-base text-ink mb-3 flex items-center gap-2"><FiPhone size={15} /> Contacto directo</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {business.phone && (
                    <a href={`tel:${business.phone}`} className="flex items-center gap-2 rounded-lg bg-cream/60 hover:bg-cream px-3 py-2.5 transition">
                      <FiPhone size={14} className="text-brass" />
                      <span className="text-xs font-body text-ink">{business.phone}</span>
                    </a>
                  )}
                  {business.email && (
                    <a href={`mailto:${business.email}`} className="flex items-center gap-2 rounded-lg bg-cream/60 hover:bg-cream px-3 py-2.5 transition">
                      <FiMail size={14} className="text-brass" />
                      <span className="text-xs font-body text-ink truncate">{business.email}</span>
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          )}

          {business.address && (
            <Reveal delay={180}>
              <div className="rounded-xl border border-ink/10 bg-white p-5">
                <h3 className="font-display text-base text-ink mb-2 flex items-center gap-2"><FiMapPin size={15} /> Ubicación</h3>
                <p className="text-xs text-ink/50 font-body">{business.address}</p>
              </div>
            </Reveal>
          )}

          {business.payment_methods && business.payment_methods.length > 0 && (
            <Reveal delay={270}>
              <div className="rounded-xl border border-ink/10 bg-white p-5">
                <h3 className="font-display text-base text-ink mb-2 flex items-center gap-2"><FiCreditCard size={15} /> Métodos de pago</h3>
                <p className="text-xs text-ink/50 font-body capitalize">{business.payment_methods.join(' · ')}</p>
              </div>
            </Reveal>
          )}

          {business.cancellation_policy && (
            <Reveal delay={360}>
              <div className="rounded-xl border border-ink/10 bg-white p-5">
                <h3 className="font-display text-base text-ink mb-2">Política de cancelación</h3>
                <p className="text-xs text-ink/50 font-body">{business.cancellation_policy}</p>
              </div>
            </Reveal>
          )}
        </div>

        <div className="lg:col-span-7 flex flex-col gap-6">
          {mapEmbedUrl && (
            <Reveal delay={90}>
              <div className="relative w-full h-72 rounded-xl overflow-hidden shadow-lg">
                <iframe
                  title={`Mapa de ${business.name}`}
                  src={mapEmbedUrl}
                  className="absolute inset-0 h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-cream/90 hover:bg-cream text-ink text-xs font-semibold font-body shadow-md transition"
                  >
                    Abrir en Maps <FiExternalLink size={12} />
                  </a>
                )}
              </div>
            </Reveal>
          )}

          <Reveal delay={180}>
            <div className="rounded-xl p-8 text-center shadow-xl" style={{ backgroundColor: 'var(--pub-primary)' }}>
              <p className="font-mono text-[11px] uppercase tracking-widest text-cream/50 mb-2">Reserva en segundos</p>
              <h3 className="font-display text-2xl text-cream mb-3">¿Listo para tu próxima cita?</h3>
              <p className="text-sm text-cream/60 font-body max-w-md mx-auto mb-6">
                Elige el horario que mejor te convenga y confirma tu cita con {business.name} en línea, sin llamadas ni esperas.
              </p>
              <button
                onClick={onBook}
                className="inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm font-semibold font-body shadow-lg transition hover:-translate-y-0.5"
                style={{ backgroundColor: 'var(--pub-secondary)', color: 'var(--pub-primary)' }}
              >
                <FiCalendar size={16} /> Reservar con nosotros
              </button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}