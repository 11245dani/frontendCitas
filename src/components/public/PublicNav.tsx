import { useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { FiMenu, FiX, FiCalendar, FiFacebook, FiInstagram, FiArrowLeft } from 'react-icons/fi';
import { GooeyNav } from './GooeyNav';
import { Avatar } from '../ui/Avatar';
import type { PublicBusinessProfile } from '../../types';

interface PublicNavProps {
  business: PublicBusinessProfile;
  hasServices: boolean;
  hasWorkers: boolean;
  hasGallery: boolean;
  hasReviews: boolean;
  onBook: () => void;
}

export function PublicNav({ business, hasServices, hasWorkers, hasGallery, hasReviews, onBook }: PublicNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = useMemo(() => {
    const list = [{ label: 'Inicio', href: '#inicio' }];
    if (hasServices) list.push({ label: 'Servicios', href: '#servicios' });
    if (hasWorkers) list.push({ label: 'Equipo', href: '#equipo' });
    if (hasGallery) list.push({ label: 'Trabajos', href: '#trabajos' });
    if (hasReviews) list.push({ label: 'Reseñas', href: '#resenas' });
    list.push({ label: 'Horario', href: '#horario' });
    return list;
  }, [hasServices, hasWorkers, hasGallery, hasReviews]);

  const brandVars = {
    '--color-1': business.secondary_color || 'var(--color-brass)',
    '--color-2': business.primary_color || 'var(--color-ink)',
    '--color-3': 'var(--color-brass-soft, #E4C784)',
    '--color-4': 'var(--color-cream, #F7F5F0)',
    '--gooey-bg': 'var(--pub-primary)',
    backgroundColor: 'var(--pub-primary)',
  } as CSSProperties;

  const socials = [
    business.facebook_url ? { href: business.facebook_url, icon: FiFacebook, label: 'Facebook' } : null,
    business.instagram_url ? { href: business.instagram_url, icon: FiInstagram, label: 'Instagram' } : null,
  ].filter((s): s is { href: string; icon: typeof FiFacebook; label: string } => s !== null);

  return (
    <header style={brandVars} className="sticky top-0 z-30 border-b border-cream/10 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          <Link
            to="/"
            className="hidden sm:flex items-center gap-1.5 text-xs font-body text-cream/50 hover:text-cream transition shrink-0"
          >
            <FiCalendar size={13} /> Agenda de Citas
          </Link>
          <span className="hidden sm:block text-cream/20 text-sm">/</span>
          <a href="#inicio" className="flex items-center gap-2.5 min-w-0">
            <Avatar src={business.logo} name={business.name} size={32} />
            <span className="font-display text-sm text-cream truncate max-w-[7rem] sm:max-w-[11rem]">{business.name}</span>
          </a>
        </div>

        <div className="hidden md:block">
          <GooeyNav items={items} />
        </div>

        <div className="hidden md:flex items-center gap-3">
          {socials.map(({ href, icon: Icon, label }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="text-cream/60 hover:text-cream transition">
              <Icon size={16} />
            </a>
          ))}
          <button
            type="button"
            onClick={onBook}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold font-body transition hover:-translate-y-0.5"
            style={{ backgroundColor: 'var(--pub-secondary)', color: 'var(--pub-primary)' }}
          >
            <FiCalendar size={14} /> Reservar cita
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg text-cream hover:bg-cream/10 transition"
          aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
        >
          {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden animate-mobile-nav-in border-t border-cream/10 px-6 py-4 flex flex-col gap-1" style={{ backgroundColor: 'var(--pub-primary)' }}>
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 text-sm font-semibold font-body text-cream px-3 py-2.5 rounded-lg bg-cream/10 mb-1"
          >
            <FiArrowLeft size={14} /> Volver a Agenda de Citas
          </Link>
          {items.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="text-sm font-body text-cream/70 hover:text-cream px-3 py-2.5 rounded-lg transition"
            >
              {item.label}
            </a>
          ))}
          {socials.length > 0 && (
            <div className="flex items-center gap-4 px-3 pt-2">
              {socials.map(({ href, icon: Icon, label }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="text-cream/60 hover:text-cream transition">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => { setMobileOpen(false); onBook(); }}
            className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 mt-2 text-sm font-semibold font-body"
            style={{ backgroundColor: 'var(--pub-secondary)', color: 'var(--pub-primary)' }}
          >
            <FiCalendar size={14} /> Reservar cita
          </button>
        </div>
      )}
    </header>
  );
}