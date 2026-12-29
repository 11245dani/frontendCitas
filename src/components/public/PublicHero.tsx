import { FiMapPin, FiFacebook, FiInstagram, FiCalendar } from 'react-icons/fi';
import { Avatar } from '../ui/Avatar';
import  ScrollExpand from './ScrollExpand';
import { storageUrl } from '../../lib/storage';
import type { PublicBusinessProfile } from '../../types';

function HeroOverlayContent({ business, onBook }: { business: PublicBusinessProfile; onBook: () => void }) {
  return (
    <>
      <div className="flex items-center justify-center gap-3 mb-4">
        <Avatar src={business.logo} name={business.name} size={56} />
        <p className="font-display text-2xl sm:text-4xl text-cream text-left">{business.name}</p>
      </div>
      {business.description && (
        <p className="text-sm sm:text-base text-cream/80 font-body max-w-lg mx-auto mb-6">{business.description}</p>
      )}
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-cream/70 font-body mb-6">
        {business.address && <span className="flex items-center gap-1.5"><FiMapPin size={12} /> {business.address}</span>}
        {business.facebook_url && (
          <a href={business.facebook_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-cream transition"><FiFacebook size={12} /> Facebook</a>
        )}
        {business.instagram_url && (
          <a href={business.instagram_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-cream transition"><FiInstagram size={12} /> Instagram</a>
        )}
      </div>
      <button
        onClick={onBook}
        className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold font-body shadow-lg transition hover:-translate-y-0.5"
        style={{ backgroundColor: 'var(--pub-secondary)', color: 'var(--pub-primary)' }}
      >
        <FiCalendar size={16} /> Reservar cita
      </button>
    </>
  );
}

export function PublicHero({ business, onBook }: { business: PublicBusinessProfile; onBook: () => void }) {
  const portadaUrl = storageUrl(business.portada);

  if (!portadaUrl) {
    return (
      <div id="inicio" className="relative min-h-screen flex items-center justify-center px-6 py-20" style={{ backgroundColor: 'var(--pub-primary)' }}>
        <div className="max-w-2xl w-full text-center">
          <HeroOverlayContent business={business} onBook={onBook} />
        </div>
      </div>
    );
  }

  return (
    <ScrollExpand
      id="inicio"
      src={portadaUrl}
      mediaType="image"
      alt={business.name}
      title={business.name}
      scrollHint="Desplázate para descubrir"
      useWindowScroll
      overlayScrim={0.55}
    >
      <HeroOverlayContent business={business} onBook={onBook} />
    </ScrollExpand>
  );
}