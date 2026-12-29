export function initialsLogoDataUri(name: string, bg = '#14161A', fg = '#F7F5F0'): string {
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="110" height="24" viewBox="0 0 110 24"><rect width="110" height="24" rx="4" fill="${bg}"/><text x="55" y="17" font-family="Georgia, serif" font-size="14" fill="${fg}" text-anchor="middle">${initial}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}