import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  FiBell, FiCalendar, FiCheckCircle, FiClock, FiXCircle,
  FiRefreshCw, FiAlertCircle, FiUsers, FiTag, FiTrash2,
} from 'react-icons/fi';
import { notificationsApi } from '../../api/notifications';
import { alerts } from '../../lib/alerts';
import { timeAgo } from '../../lib/format';
import type { AppNotification } from '../../types';

const ICONS: Record<string, { icon: typeof FiBell; color: string }> = {
  new_appointment: { icon: FiCalendar, color: 'text-teal' },
  appointment_confirmed: { icon: FiCheckCircle, color: 'text-teal' },
  appointment_confirmed_by_business: { icon: FiCheckCircle, color: 'text-teal' },
  appointment_reminder: { icon: FiClock, color: 'text-brass' },
  appointment_manual_reminder: { icon: FiClock, color: 'text-brass' },
  appointment_cancelled: { icon: FiXCircle, color: 'text-red-400' },
  appointment_cancelled_by_client: { icon: FiXCircle, color: 'text-red-400' },
  appointment_rescheduled: { icon: FiRefreshCw, color: 'text-brass' },
  appointment_no_show: { icon: FiAlertCircle, color: 'text-red-400' },
  waitlist_slot_available: { icon: FiUsers, color: 'text-teal' },
  promotion: { icon: FiTag, color: 'text-brass' },
};

function iconFor(type: string) {
  return ICONS[type] ?? { icon: FiBell, color: 'text-ink/40' };
}

const PANEL_WIDTH = 320;
const PANEL_MAX_HEIGHT = 420;
const GAP = 12;
const MOBILE_BREAKPOINT = 640;

interface NotificationBellProps {
  onUnreadChange?: (items: AppNotification[]) => void;
  /** Devuelve la ruta a la que navegar al hacer click en la notificación, o null si no aplica */
  getHref?: (n: AppNotification) => string | null;
}

interface PanelStyle {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

export function NotificationBell({ onUnreadChange, getHref }: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [panelStyle, setPanelStyle] = useState<PanelStyle>({ top: 0, left: 0, width: PANEL_WIDTH, maxHeight: PANEL_MAX_HEIGHT });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  function loadUnread() {
    notificationsApi.unread()
      .then((res) => {
        setUnreadCount(res.data.length);
        onUnreadChange?.(res.data);
      })
      .catch(() => {});
  }

  function loadList() {
    setLoading(true);
    notificationsApi.list()
      .then((res) => setItems(res.data.data))
      .catch(() => alerts.error('No pudimos cargar tus notificaciones.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadUnread();
    const interval = setInterval(loadUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (open) loadList();
  }, [open]);

  // Posiciona el panel según la campana real en pantalla, no según un
  // contenedor que puede recortar overflow (por eso va en portal).
  useLayoutEffect(() => {
    if (!open || !buttonRef.current) return;

    function updatePosition() {
      const rect = buttonRef.current!.getBoundingClientRect();

      // En mobile la campana vive en el header de ancho completo, no en el
      // sidebar angosto de escritorio — ahí no tiene sentido el "flyout a la
      // derecha", así que el panel se ancla como una hoja debajo del header.
      if (window.innerWidth < MOBILE_BREAKPOINT) {
        const margin = GAP;
        const width = window.innerWidth - margin * 2;
        const top = rect.bottom + GAP;
        const maxHeight = Math.min(PANEL_MAX_HEIGHT, window.innerHeight - top - GAP);
        setPanelStyle({ top, left: margin, width, maxHeight });
        return;
      }

      const openUpward = rect.bottom + PANEL_MAX_HEIGHT > window.innerHeight && rect.top > PANEL_MAX_HEIGHT;
      setPanelStyle({
        left: Math.min(rect.right + GAP, window.innerWidth - PANEL_WIDTH - GAP),
        top: openUpward ? Math.max(rect.bottom - PANEL_MAX_HEIGHT, GAP) : rect.top,
        width: PANEL_WIDTH,
        maxHeight: PANEL_MAX_HEIGHT,
      });
    }

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        buttonRef.current && !buttonRef.current.contains(target) &&
        panelRef.current && !panelRef.current.contains(target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleItemClick(n: AppNotification) {
    if (!n.read_at) {
      try {
        await notificationsApi.markAsRead(n.id);
        setItems((prev) => prev.map((i) => (i.id === n.id ? { ...i, read_at: new Date().toISOString() } : i)));
        loadUnread();
      } catch {
        // no bloquea la interacción si falla marcar como leída
      }
    }

    const href = getHref?.(n);
    if (href) {
      setOpen(false);
      navigate(href);
    }
  }

  async function handleMarkAllRead() {
    try {
      await notificationsApi.markAllAsRead();
      setItems((prev) => prev.map((i) => ({ ...i, read_at: i.read_at ?? new Date().toISOString() })));
      loadUnread();
    } catch {
      alerts.error('No pudimos marcar todas como leídas.');
    }
  }

  async function handleDelete(id: string) {
    try {
      await notificationsApi.remove(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      loadUnread();
    } catch {
      alerts.error('No pudimos eliminar la notificación.');
    }
  }

  async function handleClearAll() {
    const confirmed = await alerts.confirm('Se eliminarán todas tus notificaciones.', 'Sí, eliminar todas');
    if (!confirmed) return;
    try {
      await notificationsApi.clear();
      setItems([]);
      setUnreadCount(0);
      onUnreadChange?.([]);
    } catch {
      alerts.error('No pudimos eliminar las notificaciones.');
    }
  }

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-cream/70 hover:text-cream hover:bg-cream/10 transition"
        aria-label="Notificaciones"
      >
        <FiBell size={17} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brass ring-2 ring-ink" />
        )}
      </button>

      {open && createPortal(
        <div
          ref={panelRef}
          style={{ position: 'fixed', top: panelStyle.top, left: panelStyle.left, width: panelStyle.width, maxHeight: panelStyle.maxHeight }}
          className="z-50 rounded-xl border border-ink/10 bg-white shadow-lg overflow-hidden flex flex-col"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-ink/10 shrink-0">
            <h3 className="font-display text-sm text-ink">Notificaciones</h3>
            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <button onClick={handleMarkAllRead} className="text-xs text-brass hover:underline font-body">Marcar leídas</button>
              )}
              {items.length > 0 && (
                <button onClick={handleClearAll} className="text-xs text-ink/40 hover:text-red-500 transition font-body">Eliminar todas</button>
              )}
            </div>
          </div>

          <div className="overflow-y-auto">
            {loading ? (
              <p className="text-sm text-ink/40 font-body p-4">Cargando...</p>
            ) : items.length === 0 ? (
              <p className="text-sm text-ink/40 font-body p-4">No tienes notificaciones todavía.</p>
            ) : (
              items.map((n) => {
                const { icon: Icon, color } = iconFor(n.data.type);
                const unread = !n.read_at;
                return (
                  <div key={n.id} className={`flex items-start border-b border-ink/5 last:border-0 ${unread ? 'bg-brass/[0.04]' : ''}`}>
                    <button
                      onClick={() => handleItemClick(n)}
                      className="flex-1 flex items-start gap-3 px-4 py-3 text-left hover:bg-ink/[0.02] transition min-w-0"
                    >
                      <span className={`shrink-0 mt-0.5 ${color}`}><Icon size={15} /></span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-body font-medium text-ink truncate">{n.data.title}</p>
                          {unread && <span className="h-1.5 w-1.5 rounded-full bg-brass shrink-0" />}
                        </div>
                        <p className="text-xs text-ink/50 font-body line-clamp-2 mt-0.5">{n.data.message}</p>
                        <p className="text-[10px] text-ink/30 font-mono mt-1">{timeAgo(n.created_at)}</p>
                      </div>
                    </button>
                    <button
                      onClick={() => handleDelete(n.id)}
                      aria-label="Eliminar notificación"
                      className="shrink-0 mt-3 mr-3 rounded-lg p-1.5 text-ink/20 hover:text-red-500 transition"
                    >
                      <FiTrash2 size={13} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}