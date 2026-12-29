import { useEffect, useRef, useState } from 'react';
import { FiShare2, FiCopy, FiMessageCircle, FiMoreHorizontal } from 'react-icons/fi';
import { alerts } from '../../lib/alerts';

export function ShareMenu({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const canUseNativeShare = typeof navigator !== 'undefined' && !!navigator.share;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      alerts.success('Copiado al portapapeles.');
    } catch {
      alerts.error('No pudimos copiar el texto.');
    }
    setOpen(false);
  }

  function shareWhatsApp() {
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    setOpen(false);
  }

  async function shareNative() {
    try {
      await navigator.share({ text });
    } catch {
      // el usuario cerró el selector nativo sin elegir nada — no es un error real
    }
    setOpen(false);
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((v) => !v)} className="flex items-center gap-1.5 rounded-lg border border-ink/15 px-3 py-1.5 text-xs font-medium font-body text-ink hover:bg-ink/5 transition">
        <FiShare2 size={12} /> Compartir
      </button>

      {open && (
        <div className="absolute left-0 top-9 z-50 w-48 rounded-xl border border-ink/10 bg-white shadow-lg overflow-hidden">
          <button onClick={copyText} className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-body text-ink hover:bg-ink/5 transition">
            <FiCopy size={14} className="text-ink/40" /> Copiar detalles
          </button>
          <button onClick={shareWhatsApp} className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-body text-ink hover:bg-ink/5 transition">
            <FiMessageCircle size={14} className="text-teal" /> WhatsApp
          </button>
          {canUseNativeShare && (
            <button onClick={shareNative} className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-body text-ink hover:bg-ink/5 transition border-t border-ink/5">
              <FiMoreHorizontal size={14} className="text-ink/40" /> Más opciones
            </button>
          )}
        </div>
      )}
    </div>
  );
}