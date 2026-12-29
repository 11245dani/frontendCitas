import { storageUrl } from '../../lib/storage';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

// Color determinista según el nombre: el mismo negocio siempre
// obtiene el mismo color de fondo entre recargas.
const PALETTE = ['bg-ink', 'bg-teal', 'bg-brass'];

function colorFor(name: string): string {
  const sum = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return PALETTE[sum % PALETTE.length];
}

export function Avatar({ src, name, size = 40 }: { src?: string | null; name: string; size?: number }) {
  const url = storageUrl(src);

  if (url) {
    return (
      <img
        src={url}
        alt={name}
        style={{ width: size, height: size }}
        className="rounded-full object-cover border border-ink/10"
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      className={`flex items-center justify-center rounded-full font-display font-medium text-cream ${colorFor(name)}`}
    >
      {initials(name) || '?'}
    </div>
  );
}