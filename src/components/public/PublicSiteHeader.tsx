import { useMemo, useState, type CSSProperties } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiCalendar, FiMenu, FiX } from 'react-icons/fi';
import { GooeyNav } from './GooeyNav';

const NAV_ITEMS = [
  { label: 'Inicio', href: '/' },
  { label: 'Explorar negocios', href: '/explorar' },
];

export function PublicSiteHeader() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initialActiveIndex = useMemo(
    () => Math.max(0, NAV_ITEMS.findIndex((item) => item.href === location.pathname)),
    [location.pathname],
  );

  const headerVars = { '--gooey-bg': 'var(--color-ink)' } as CSSProperties;

  return (
    <header style={headerVars} className="sticky top-0 z-30 bg-ink border-b border-cream/10 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-display text-lg text-cream shrink-0">
          <FiCalendar size={18} className="text-brass" /> Agenda de Citas
        </Link>

        <div className="hidden md:block">
          <GooeyNav items={NAV_ITEMS} initialActiveIndex={initialActiveIndex} />
        </div>

        <div className="hidden md:flex items-center gap-2">
          <Link to="/login" className="text-sm font-body text-cream/70 hover:text-cream px-3 py-2 transition">
            Iniciar sesión
          </Link>
          <Link to="/registro" className="text-sm font-semibold font-body bg-brass text-ink px-4 py-2 rounded-lg hover:bg-brass-soft transition">
            Crear cuenta
          </Link>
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
        <div className="md:hidden animate-mobile-nav-in border-t border-cream/10 bg-ink-soft px-6 py-4 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              onClick={() => setMobileOpen(false)}
              className={`text-sm font-body px-3 py-2.5 rounded-lg transition ${location.pathname === item.href ? 'bg-cream/10 text-cream font-medium' : 'text-cream/70 hover:text-cream'}`}
            >
              {item.label}
            </Link>
          ))}
          <div className="h-px bg-cream/10 my-2" />
          <Link to="/login" onClick={() => setMobileOpen(false)} className="text-sm font-body text-cream/70 hover:text-cream px-3 py-2.5">
            Iniciar sesión
          </Link>
          <Link to="/registro" onClick={() => setMobileOpen(false)} className="text-sm font-semibold font-body bg-brass text-ink px-3 py-2.5 rounded-lg text-center mt-1">
            Crear cuenta
          </Link>
        </div>
      )}
    </header>
  );
}