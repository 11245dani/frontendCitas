export function whatsappLink(phone: string | null | undefined, message?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (!digits) return null;
  // Asume números colombianos de 10 dígitos sin indicativo; si el número
  // ya trae más dígitos, se asume que el indicativo de país ya está incluido.
  const withCountryCode = digits.length === 10 ? `57${digits}` : digits;
  const base = `https://wa.me/${withCountryCode}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}