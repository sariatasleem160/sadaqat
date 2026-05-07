export default function Loading() {
  return (
    <div className="min-h-[calc(100vh-var(--nav-h))] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div
          className="h-8 w-8 rounded-full border-2 animate-spin"
          style={{
            borderColor: "var(--border-strong)",
            borderTopColor: "var(--text)",
          }}
          aria-hidden="true"
        />
        <p className="text-sm text-muted-fg">Loading…</p>
      </div>
    </div>
  );
}
