export function DashboardSkeleton() {
  return (
    <div className="p-8">
      <div className="h-7 w-40 rounded bg-ink/10 animate-pulse mb-2" />
      <div className="h-4 w-64 rounded bg-ink/5 animate-pulse mb-6" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-ink/10 bg-white p-4">
            <div className="h-4 w-4 rounded bg-ink/10 animate-pulse mb-3" />
            <div className="h-6 w-16 rounded bg-ink/10 animate-pulse mb-2" />
            <div className="h-3 w-20 rounded bg-ink/5 animate-pulse" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={`rounded-xl border border-ink/10 bg-white p-5 ${i === 0 ? 'lg:col-span-2' : ''}`}>
            <div className="h-4 w-32 rounded bg-ink/10 animate-pulse mb-4" />
            <div className="h-32 rounded bg-ink/5 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}