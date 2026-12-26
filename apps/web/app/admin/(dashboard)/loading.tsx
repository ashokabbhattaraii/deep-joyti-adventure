export default function AdminLoading() {
  return (
    <div
      className="animate-pulse space-y-6"
      role="status"
      aria-label="Loading admin page"
    >
      <div className="space-y-2">
        <div className="h-3 w-20 rounded bg-surface-muted" />
        <div className="h-8 w-56 rounded bg-surface-muted" />
        <div className="h-4 w-80 max-w-full rounded bg-surface-muted" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 rounded-panel border border-line bg-surface-raised p-5"
          >
            <div className="h-3 w-24 rounded bg-surface-muted" />
            <div className="mt-4 h-8 w-16 rounded bg-surface-muted" />
            <div className="mt-5 h-3 w-36 rounded bg-surface-muted" />
          </div>
        ))}
      </div>

      <div className="rounded-panel border border-line bg-surface-raised p-5">
        <div className="h-10 w-full max-w-md rounded-control bg-surface-muted" />
        <div className="mt-5 space-y-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-11 w-full rounded bg-surface-muted" />
          ))}
        </div>
      </div>
    </div>
  );
}
