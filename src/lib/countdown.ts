export function formatCountdown(target: Date): string {
  const diffMs = target.getTime() - Date.now();
  if (diffMs <= 0) return 'Es ahora';
  const diffMin = Math.round(diffMs / 60000);
  if (diffMin < 60) return `En ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `En ${diffH}h ${diffMin % 60}min`;
  const diffD = Math.floor(diffH / 24);
  return `En ${diffD} día${diffD === 1 ? '' : 's'}`;
}

export function formatRemaining(target: Date): string {
  const diffMs = target.getTime() - Date.now();
  if (diffMs <= 0) return 'Está por terminar';
  const diffMin = Math.round(diffMs / 60000);
  if (diffMin < 60) return `Termina en ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  return `Termina en ${diffH}h ${diffMin % 60}min`;
}