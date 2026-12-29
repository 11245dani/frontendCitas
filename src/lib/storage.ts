const API_URL = import.meta.env.VITE_API_URL;
//const ORIGIN = API_URL.replace(/\/api\/?$/, '');
const ORIGIN = new URL(API_URL, window.location.origin).origin;

export function storageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith('http') || path.startsWith('blob:') || path.startsWith('data:')) return path;
  return `${ORIGIN}/storage/${path}`;
}