import type { ReactNode } from 'react';

export function PublicSection({ id, children, className = '' }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`min-h-[80vh] flex flex-col justify-center px-6 py-20 ${className}`}>
      <div className="max-w-5xl mx-auto w-full">{children}</div>
    </section>
  );
}