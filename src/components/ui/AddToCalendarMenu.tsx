import { useEffect, useRef, useState } from 'react';
import { FiCalendar, FiExternalLink, FiDownload } from 'react-icons/fi';
import { downloadAppointmentICS, googleCalendarLink } from '../../lib/calendar';
import { alerts } from '../../lib/alerts';

interface CalendarEventParams {
  title: string;
  description?: string;
  location?: string;
  date: string;
  startTime: string;
  endTime: string;
}

export function AddToCalendarMenu({ event }: { event: CalendarEventParams }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function openGoogle() {
    window.open(googleCalendarLink(event), '_blank');
    setOpen(false);
  }

  function downloadICS() {
    downloadAppointmentICS(event);
    alerts.success('Descargamos "cita.ics" — ábrelo para agregarlo a Outlook, Apple Calendar o cualquier otra app.');
    setOpen(false);
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((v) => !v)} className="flex items-center gap-1.5 rounded-lg border border-ink/15 px-3 py-1.5 text-xs font-medium font-body text-ink hover:bg-ink/5 transition">
        <FiCalendar size={12} /> Agregar al calendario
      </button>

      {open && (
        <div className="absolute left-0 top-9 z-50 w-56 rounded-xl border border-ink/10 bg-white shadow-lg overflow-hidden">
          <button onClick={openGoogle} className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-body text-ink hover:bg-ink/5 transition">
            <FiExternalLink size={14} className="text-ink/40" /> Google Calendar
          </button>
          <button onClick={downloadICS} className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-body text-ink hover:bg-ink/5 transition border-t border-ink/5">
            <FiDownload size={14} className="text-ink/40" /> Outlook / Apple / otro (.ics)
          </button>
        </div>
      )}
    </div>
  );
}