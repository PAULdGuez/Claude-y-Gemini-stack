"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div
        className="rounded-xl border p-8 text-center"
        style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
      >
        <div className="text-4xl mb-4">⚠️</div>
        <h2 className="text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>
          Algo salio mal
        </h2>
        <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
          {error.message || "Ocurrio un error inesperado al cargar los datos."}
        </p>
        {error.digest && (
          <p className="text-xs mb-4 font-mono" style={{ color: "var(--text-muted)" }}>
            Digest: {error.digest}
          </p>
        )}
        <button
          onClick={reset}
          className="px-4 py-2 rounded-lg text-sm font-medium"
          style={{
            background: "var(--accent-blue)",
            color: "#fff",
          }}
        >
          Intentar de nuevo
        </button>
      </div>
    </div>
  );
}
