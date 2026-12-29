import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { FiHome, FiCalendar, FiRepeat, FiStar, FiHeart, FiPlusCircle, FiClock, FiSettings, FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import Dock from '@/components/ui/Dock';
import { Avatar } from '../ui/Avatar';
import { NotificationBell } from '../notifications/NotificationBell';
import { AccountSettingsDrawer } from '../account/AccountSettingsDrawer';
import { useAuth } from '../../context/AuthContext';
import { alerts } from '../../lib/alerts';
import type { AppNotification } from '../../types';

const NAV_ITEMS = [
  { icon: FiHome, label: 'Inicio', path: '/app', key: 'inicio' },
  { icon: FiCalendar, label: 'Mis citas', path: '/app/citas', key: 'citas' },
  { icon: FiRepeat, label: 'Historial', path: '/app/historial', key: 'historial' },
  { icon: FiStar, label: 'Reseñas', path: '/app/resenas', key: 'resenas' },
  { icon: FiHeart, label: 'Favoritos', path: '/app/favoritos', key: 'favoritos' },
  { icon: FiPlusCircle, label: 'Reservar', path: '/app/reservar', key: 'reservar' },
  { icon: FiClock, label: 'Lista de espera', path: '/app/espera', key: 'espera' },
];

function isAppointmentNotification(type: string): boolean {
  return type.startsWith('appointment_') || type === 'waitlist_slot_available';
}

function clientNotificationHref(n: AppNotification): string | null {
  const { appointment_id, waitlist_id } = n.data;
  if (appointment_id) return `/app/citas?cita=${appointment_id}`;
  if (waitlist_id) return '/app/espera';
  return null;
}

export function ClientSidebar() {
  const { user, logout } = useAuth();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadItems, setUnreadItems] = useState<AppNotification[]>([]);

  const appointmentUnreadCount = unreadItems.filter((n) => isAppointmentNotification(n.data.type)).length;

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
    { icon: <FiSettings size={18} />, label: 'Configuración', onClick: () => setSettingsOpen(true) },
    { icon: <FiLogOut size={18} />, label: 'Cerrar sesión', onClick: handleLogout },
  ];

  const navLinks = (
    <nav className="flex-1 overflow-y-auto px-3 py-6 space-y-1">
      {NAV_ITEMS.map(({ icon: Icon, label, path, key }) => (
        <NavLink
          key={label}
          to={path}
          end={path === '/app'}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-body transition ${isActive ? 'bg-cream/10 text-cream font-medium' : 'text-cream/60 hover:bg-cream/5 hover:text-cream'}`
          }
        >
          <Icon size={17} />
          {label}
          {key === 'citas' && appointmentUnreadCount > 0 && (
            <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-brass px-1 text-[10px] font-mono font-semibold text-ink">
              {appointmentUnreadCount}
            </span>
          )}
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
          <Avatar src={user?.photo} name={user?.name ?? 'Cliente'} size={32} />
          <p className="truncate font-display text-sm text-cream">{user?.name}</p>
        </div>
        <NotificationBell onUnreadChange={setUnreadItems} getHref={clientNotificationHref} />
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-ink/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 max-w-[80%] flex flex-col bg-ink text-cream shadow-xl animate-mobile-nav-in">
            <div className="flex items-center justify-between gap-3 px-5 py-6 border-b border-cream/10">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar src={user?.photo} name={user?.name ?? 'Cliente'} size={42} />
                <div className="min-w-0">
                  <p className="truncate font-display text-base text-cream">{user?.name}</p>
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
            <Avatar src={user?.photo} name={user?.name ?? 'Cliente'} size={42} />
            <div className="min-w-0">
              <p className="truncate font-display text-base text-cream">{user?.name}</p>
              <p className="truncate text-xs text-cream/40 font-body">{user?.email}</p>
            </div>
          </div>
          <NotificationBell onUnreadChange={setUnreadItems} getHref={clientNotificationHref} />
        </div>

        {navLinks}

        <div className="px-3 pb-6">
          <Dock items={dockItems} magnification={54} distance={100} panelHeight={64} />
        </div>
      </aside>

      <AccountSettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}