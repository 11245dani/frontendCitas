function icsDate(date: string, time: string): string {
  return `${date.replace(/-/g, '')}T${time.replace(/:/g, '').padEnd(6, '0')}`;
}

function escapeICS(text: string): string {
  return text.replace(/[\\;,]/g, (m) => '\\' + m).replace(/\n/g, '\\n');
}

export function downloadAppointmentICS(params: {
  title: string;
  description?: string;
  location?: string;
  date: string;
  startTime: string;
  endTime: string;
}) {
  const uid = `${Date.now()}@agenda-citas`;
  const now = new Date();
  const stamp = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}${String(now.getUTCDate()).padStart(2, '0')}T${String(now.getUTCHours()).padStart(2, '0')}${String(now.getUTCMinutes()).padStart(2, '0')}${String(now.getUTCSeconds()).padStart(2, '0')}Z`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Agenda Citas//ES',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${icsDate(params.date, params.startTime)}`,
    `DTEND:${icsDate(params.date, params.endTime)}`,
    `SUMMARY:${escapeICS(params.title)}`,
    params.description ? `DESCRIPTION:${escapeICS(params.description)}` : '',
    params.location ? `LOCATION:${escapeICS(params.location)}` : '',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'cita.ics';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function googleCalendarLink(params: {
  title: string;
  description?: string;
  location?: string;
  date: string;
  startTime: string;
  endTime: string;
}): string {
  const fmt = (date: string, time: string) => `${date.replace(/-/g, '')}T${time.replace(/:/g, '').padEnd(6, '0')}`;
  const url = new URL('https://calendar.google.com/calendar/render');
  url.searchParams.set('action', 'TEMPLATE');
  url.searchParams.set('text', params.title);
  url.searchParams.set('dates', `${fmt(params.date, params.startTime)}/${fmt(params.date, params.endTime)}`);
  if (params.description) url.searchParams.set('details', params.description);
  if (params.location) url.searchParams.set('location', params.location);
  return url.toString();
}