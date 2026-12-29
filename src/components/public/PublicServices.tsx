import { FiClock } from 'react-icons/fi';
import ElectricBorder from '@/components/ui/ElectricBorder';
import { ServiceImageCarousel } from '../services/ServiceImageCarousel';
import { formatCurrency, formatDuration } from '../../lib/format';
import type { Service, Promotion } from '../../types';
import { PublicScrollTitle } from './PublicScrollTitle';
import { Reveal } from './Reveal';

export function PublicServices({ services, promotions, onBook }: {
  services: Service[];
  promotions: Promotion[];
  onBook: (serviceId: number) => void;
}) {
  function getDiscount(serviceId: number): number | undefined {
    const specific = promotions.find((p) => p.service_id === serviceId);
    const businessWide = promotions.find((p) => p.service_id === null);
    const match = specific ?? businessWide;
    return match ? parseFloat(match.discount_percentage) : undefined;
  }

  return (
    <section>
      <div className="mb-6" style={{ color: 'var(--pub-primary)' }}>
        <PublicScrollTitle size="section">Servicios</PublicScrollTitle>
      </div>
      {services.length === 0 ? (
        <p className="text-sm text-ink/40 font-body italic">Este negocio todavía no ha publicado servicios.</p>
      ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {services.map((s, i) => {
          const discount = getDiscount(s.id);
          const card = (
            <div className="rounded-xl border border-ink/10 bg-white overflow-hidden h-full flex flex-col">
              <ServiceImageCarousel images={s.images ?? []} alt={s.name} />
              <div className="p-4 flex-1 flex flex-col">
                <p className="font-display text-sm text-ink mb-1">{s.name}</p>
                {s.description && <p className="text-xs text-ink/50 font-body mb-3 line-clamp-2 flex-1">{s.description}</p>}
                <div className="flex items-center justify-between mb-3">
                  {discount ? (
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs text-ink/30 font-mono line-through">{formatCurrency(s.price)}</span>
                      <span className="font-mono font-bold" style={{ color: 'var(--pub-secondary)' }}>{formatCurrency(parseFloat(s.price) * (1 - discount / 100))}</span>
                    </div>
                  ) : (
                    <span className="font-mono font-medium text-ink text-sm">{formatCurrency(s.price)}</span>
                  )}
                  <span className="flex items-center gap-1 text-xs text-ink/40 font-body"><FiClock size={11} /> {formatDuration(s.duration_minutes)}</span>
                </div>
                <button onClick={() => onBook(s.id)} className="w-full rounded-lg py-2 text-xs font-semibold font-body transition" style={{ backgroundColor: 'var(--pub-primary)', color: 'white' }}>
                  Reservar
                </button>
              </div>
            </div>
          );

          return (
            <Reveal key={s.id} delay={i * 90}>
              {discount ? (
                <ElectricBorder color="#C9A15A" speed={1} chaos={0.05} borderRadius={12}>{card}</ElectricBorder>
              ) : (
                card
              )}
            </Reveal>
          );
        })}
      </div>
      )}
    </section>
  );
}