export function isAppointmentOngoing(date: string, startTime: string, endTime: string): boolean {
  const now = new Date();
  const start = new Date(`${date}T${startTime}`);
  const end = new Date(`${date}T${endTime}`);
  return now >= start && now <= end;
}