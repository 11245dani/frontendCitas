import { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';

export function KpiDetailModal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const [render, setRender] = useState(open);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (open) {
      setRender(true);
      setClosing(false);
    } else if (render) {
      setClosing(true);
      const t = setTimeout(() => setRender(false), 150);
      return () => clearTimeout(t);
    }
  }, [open]);

  if (!render) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4 transition-opacity duration-150 ${closing ? 'opacity-0' : 'opacity-100'}`}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-sm rounded-xl bg-white border border-ink/10 p-5 ${closing ? 'animate-modal-out' : 'animate-modal-in'}`}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-base text-ink">{title}</h3>
          <button onClick={onClose} className="text-ink/40 hover:text-ink transition">
            <FiX size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}