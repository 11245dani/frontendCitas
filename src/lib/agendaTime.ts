export const AGENDA_START_HOUR = 6;
export const AGENDA_END_HOUR = 21;
export const AGENDA_PX_PER_MIN = 1.3;

export function agendaMinutesSince(time: string): number {
  const [h, m] = time.slice(0, 5).split(':').map(Number);
  return (h - AGENDA_START_HOUR) * 60 + m;
}