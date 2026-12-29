import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react';

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const style: CSSProperties = visible
    ? { animationDelay: `${delay}ms` }
    : { opacity: 0, transform: 'translateY(24px)' };

  return (
    <div ref={ref} className={`${visible ? 'animate-fade-in-up' : ''} ${className}`} style={style}>
      {children}
    </div>
  );
}