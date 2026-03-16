export default function Loading() {
  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header skeleton */}
      <div className="mb-8">
        <div
          className="h-8 w-72 rounded-lg mb-3 animate-pulse"
          style={{ background: "var(--bg-card)" }}
        />
        <div
          className="h-5 w-96 rounded-lg animate-pulse"
          style={{ background: "var(--bg-card)" }}
        />
      </div>

      {/* Stats skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl p-4 border animate-pulse"
            style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between mb-2">
              <div
                className="w-8 h-8 rounded"
                style={{ background: "var(--bg-secondary)" }}
              />
              <div
                className="w-10 h-8 rounded"
                style={{ background: "var(--bg-secondary)" }}
              />
            </div>
            <div
              className="h-4 w-24 rounded"
              style={{ background: "var(--bg-secondary)" }}
            />
          </div>
        ))}
      </div>

      {/* Debate cards skeleton */}
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border p-6 animate-pulse"
            style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="h-6 w-64 rounded"
                    style={{ background: "var(--bg-secondary)" }}
                  />
                  <div
                    className="h-6 w-32 rounded-full"
                    style={{ background: "var(--bg-secondary)" }}
                  />
                </div>
                <div className="flex gap-4">
                  <div
                    className="h-4 w-28 rounded"
                    style={{ background: "var(--bg-secondary)" }}
                  />
                  <div
                    className="h-4 w-20 rounded"
                    style={{ background: "var(--bg-secondary)" }}
                  />
                  <div
                    className="h-4 w-24 rounded"
                    style={{ background: "var(--bg-secondary)" }}
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-6">
              {Array.from({ length: 5 }).map((_, j) => (
                <div
                  key={j}
                  className="h-4 w-20 rounded"
                  style={{ background: "var(--bg-secondary)" }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
