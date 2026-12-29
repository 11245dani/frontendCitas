import ElectricBorder from '@/components/ui/ElectricBorder';
import { ServiceImageCarousel } from '../services/ServiceImageCarousel';
import { FavoriteButton } from '../ui/FavoriteButton';
import { formatCurrency, formatDuration } from '../../lib/format';
import type { Service } from '../../types';

export function BookingServiceCard({ service, discountPercentage, onSelect }: {
  service: Service;
  discountPercentage?: number;
  onSelect: () => void;
}) {
  const card = (
    <div className="relative rounded-xl border border-ink/10 bg-white overflow-hidden hover:border-brass transition group">
      <button onClick={onSelect} className="w-full text-left">
        <ServiceImageCarousel images={service.images ?? []} alt={service.name} />
        <div className="p-4">
          <p className="font-display text-sm text-ink mb-1 group-hover:text-brass transition">{service.name}</p>
          {service.description && <p className="text-xs text-ink/50 font-body mb-2 line-clamp-2">{service.description}</p>}
          <div className="flex items-center gap-2 text-xs font-body text-ink/70">
            <span className="font-mono font-medium text-ink">{formatCurrency(service.price)}</span>
            <span className="text-ink/30">·</span>
            <span>{formatDuration(service.duration_minutes)}</span>
          </div>
        </div>
      </button>
      <FavoriteButton type="service" id={service.id} className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm" />
      {discountPercentage && (
        <span className="absolute top-2 left-2 rounded-full bg-brass px-2 py-0.5 text-[10px] font-mono font-bold text-ink shadow-sm">
          -{discountPercentage}%
        </span>
      )}
    </div>
  );

  if (discountPercentage) {
    return (
      <ElectricBorder color="#C9A15A" speed={1} chaos={0.05} borderRadius={12}>
        {card}
      </ElectricBorder>
    );
  }

  return card;
}