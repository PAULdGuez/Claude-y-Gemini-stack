export default function DebateLoading() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
      {/* Back link skeleton */}
      <div
        className="h-4 w-32 rounded mb-6 animate-pulse"
        style={{ background: "var(--bg-card)" }}
      />

      {/* Header skeleton */}
      <div className="mb-8">
        <div
          className="h-8 w-80 rounded-lg mb-3 animate-pulse"
          style={{ background: "var(--bg-card)" }}
        />
        <div className="flex gap-4 mb-4">
          <div
            className="h-5 w-32 rounded animate-pulse"
            style={{ background: "var(--bg-card)" }}
          />
          <div
            className="h-5 w-40 rounded animate-pulse"
            style={{ background: "var(--bg-card)" }}
          />
          <div
            className="h-5 w-28 rounded animate-pulse"
            style={{ background: "var(--bg-card)" }}
          />
        </div>
        {/* Model badges skeleton */}
        <div className="flex gap-3 mt-4">
          <div
            className="h-10 w-48 rounded-lg animate-pulse"
            style={{ background: "var(--bg-card)" }}
          />
          <div
            className="h-10 w-48 rounded-lg animate-pulse"
            style={{ background: "var(--bg-card)" }}
          />
        </div>
      </div>

      {/* Scores skeleton */}
      <div
        className="rounded-xl border p-6 mb-8 animate-pulse"
        style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
      >
        <div
          className="h-5 w-40 rounded mb-4"
          style={{ background: "var(--bg-secondary)" }}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-10 rounded-lg"
              style={{ background: "var(--bg-secondary)" }}
            />
          ))}
        </div>
      </div>

      {/* Chat skeleton */}
      <div className="mb-8">
        <div
          className="h-6 w-40 rounded mb-6 animate-pulse"
          style={{ background: "var(--bg-card)" }}
        />
        <div
          className="rounded-xl border p-6"
          style={{ background: "var(--bg-secondary)", borderColor: "var(--border)" }}
        >
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-4 my-6 animate-pulse">
              <div
                className="w-10 h-10 rounded-full flex-shrink-0"
                style={{ background: "var(--bg-card)" }}
              />
              <div className="flex-1">
                <div
                  className="h-4 w-24 rounded mb-2"
                  style={{ background: "var(--bg-card)" }}
                />
                <div
                  className="h-40 rounded-xl"
                  style={{ background: "var(--bg-card)" }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
