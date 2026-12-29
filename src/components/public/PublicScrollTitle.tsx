import ScrollFloat from '@/components/ui/ScrollFloat';
import './PublicScrollTitle.css';

export function PublicScrollTitle({ children, size = 'section' }: {
  children: string;
  size?: 'hero' | 'section';
}) {
  return (
    <div className={`public-scroll-title public-scroll-title--${size}`}>
      <ScrollFloat
        animationDuration={0.8}
        ease="power2.out"
        scrollStart="top bottom"
        scrollEnd="top center"
        stagger={0.02}
      >
        {children}
      </ScrollFloat>
    </div>
  );
}