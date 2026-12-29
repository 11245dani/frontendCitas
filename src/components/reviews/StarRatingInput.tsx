import { FiStar } from 'react-icons/fi';

export function StarRatingInput({ value, onChange, size = 22 }: { value: number; onChange: (v: number) => void; size?: number }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`${n} estrella${n > 1 ? 's' : ''}`}
          className="p-1.5"
        >
          <FiStar size={size} className={n <= value ? 'fill-brass text-brass' : 'text-ink/15'} />
        </button>
      ))}
    </div>
  );
}