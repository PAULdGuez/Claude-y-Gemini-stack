"use client";

import Link from "next/link";

export default function DebateError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm mb-6 hover:underline"
        style={{ color: "var(--text-muted)" }}
      >
        ← Volver a debates
      </Link>

      <div
        className="rounded-xl border p-8 text-center"
        style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
      >
        <div className="text-4xl mb-4">💥</div>
        <h2 className="text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>
          Error al cargar el debate
        </h2>
        <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
          {error.message || "No se pudo cargar este debate. El archivo JSON puede estar corrupto o no existir."}
        </p>
        {error.digest && (
          <p className="text-xs mb-4 font-mono" style={{ color: "var(--text-muted)" }}>
            Digest: {error.digest}
          </p>
        )}
        <div className="flex items-center justify-center gap-3">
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
          <Link
            href="/"
            className="px-4 py-2 rounded-lg text-sm font-medium"
            style={{
              background: "var(--bg-secondary)",
              color: "var(--text-secondary)",
              border: "1px solid var(--border)",
            }}
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
