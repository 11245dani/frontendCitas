import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { FiGrid, FiScissors, FiImage, FiTag, FiClock, FiCalendar, FiUsers, FiBarChart2, FiStar, FiUserCheck, FiSettings, FiUser, FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import Dock from '@/components/ui/Dock';
import { Avatar } from '../ui/Avatar';
import { NotificationBell } from '../notifications/NotificationBell';
import { BusinessSettingsDrawer } from '../business/BusinessSettingsDrawer';
import { AccountSettingsDrawer } from '../account/AccountSettingsDrawer';
import { useAuth } from '../../context/AuthContext';
import { alerts } from '../../lib/alerts';
import type { AppNotification } from '../../types';

const NAV_ITEMS = [
  { icon: FiGrid, label: 'Dashboard', path: '/admin' },
  { icon: FiScissors, label: 'Servicios', path: '/admin/servicios' },
  { icon: FiClock, label: 'Horarios', path: '/admin/horarios' },
  { icon: FiImage, label: 'Galerías', path: '/admin/galerias' },
  { icon: FiTag, label: 'Promociones', path: '/admin/promociones' },
  { icon: FiUserCheck, label: 'Trabajadores', path: '/admin/trabajadores' },
  { icon: FiCalendar, label: 'Citas', path: '/admin/citas' },
  { icon: FiUsers, label: 'Clientes', path: '/admin/clientes' },
  { icon: FiStar, label: 'Reseñas', path: '/admin/resenas' },
  { icon: FiBarChart2, label: 'Reportes', path: '/admin/reportes' },
];

function adminNotificationHref(n: AppNotification): string | null {
  const { appointment_id, promotion_id } = n.data;
  if (appointment_id) return `/admin/citas?cita=${appointment_id}`;
  if (promotion_id) return `/admin/promociones/${promotion_id}`;
  return null;
}

export function Sidebar() {
  const { user, logout } = useAuth();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const business = user?.business;

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  async function handleLogout() {
    const confirmed = await alerts.confirm('Vas a cerrar tu sesión actual.', 'Sí, cerrar sesión');
    if (confirmed) await logout();
  }

  const dockItems = [
    { icon: <FiUser size={18} />, label: 'Mi cuenta', onClick: () => setAccountOpen(true) },
    { icon: <FiSettings size={18} />, label: 'Configuración', onClick: () => setSettingsOpen(true) },
    { icon: <FiLogOut size={18} />, label: 'Cerrar sesión', onClick: handleLogout },
  ];

  const navLinks = (
    <nav className="flex-1 overflow-y-auto px-3 py-6 space-y-1">
      {NAV_ITEMS.map(({ icon: Icon, label, path }) => (
        <NavLink
          key={label}
          to={path}
          end={path === '/admin'}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-body transition ${isActive ? 'bg-cream/10 text-cream font-medium' : 'text-cream/60 hover:bg-cream/5 hover:text-cream'}`
          }
        >
          <Icon size={17} />
          {label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <>
      <header className="flex md:hidden items-center justify-between gap-3 bg-ink px-4 py-3 text-cream sticky top-0 z-30">
        <button type="button" onClick={() => setMobileOpen(true)} aria-label="Abrir menú" className="p-1 -ml-1 text-cream/80 hover:text-cream">
          <FiMenu size={22} />
        </button>
        <div className="flex items-center gap-2 min-w-0">
          <Avatar src={business?.logo} name={business?.name ?? 'Negocio'} size={32} />
          <p className="truncate font-display text-sm text-cream">{business?.name ?? 'Mi negocio'}</p>
        </div>
        <NotificationBell getHref={adminNotificationHref} />
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-ink/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 max-w-[80%] flex flex-col bg-ink text-cream shadow-xl animate-mobile-nav-in">
            <div className="flex items-center justify-between gap-3 px-5 py-6 border-b border-cream/10">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar src={business?.logo} name={business?.name ?? 'Negocio'} size={42} />
                <div className="min-w-0">
                  <p className="truncate font-display text-base text-cream">{business?.name ?? 'Mi negocio'}</p>
                  <p className="truncate text-xs text-cream/40 font-body">{user?.email}</p>
                </div>
              </div>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Cerrar menú" className="p-1 text-cream/60 hover:text-cream">
                <FiX size={20} />
              </button>
            </div>

            {navLinks}

            <div className="px-3 pb-6">
              <Dock items={dockItems} magnification={54} distance={100} panelHeight={64} />
            </div>
          </aside>
        </div>
      )}

      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-ink text-cream h-screen sticky top-0">
        <div className="flex items-center justify-between gap-3 px-5 py-6 border-b border-cream/10">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar src={business?.logo} name={business?.name ?? 'Negocio'} size={42} />
            <div className="min-w-0">
              <p className="truncate font-display text-base text-cream">{business?.name ?? 'Mi negocio'}</p>
              <p className="truncate text-xs text-cream/40 font-body">{user?.email}</p>
            </div>
          </div>
          <NotificationBell getHref={adminNotificationHref} />
        </div>

        {navLinks}

        <div className="px-3 pb-6">
          <Dock items={dockItems} magnification={54} distance={100} panelHeight={64} />
        </div>
      </aside>

      <BusinessSettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <AccountSettingsDrawer open={accountOpen} onClose={() => setAccountOpen(false)} />
    </>
  );
}