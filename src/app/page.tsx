import { getAllDebatesWithStatus } from "@/lib/debates";
import { VerdictBadge } from "@/components/ui/verdict-badge";
import { SeverityDot } from "@/components/ui/severity-badge";
import Link from "next/link";
import type { Debate, PartialDebate } from "@/lib/types";

// ISR: revalidate every 60 seconds so new debates appear without a full redeploy.
// Completed debates are immutable; in-progress ones are served via the API route.
export const revalidate = 60;

/** Type guard: check if a debate has full data (completed) */
function isCompletedDebate(d: Debate | PartialDebate): d is Debate {
  return !!d.verdict && !!d.findings && !!d.rounds;
}

export default function HomePage() {
  const debates = getAllDebatesWithStatus();

  // Separate counts — only from completed debates
  const completed = debates.filter(isCompletedDebate);
  const inProgressCount = debates.filter((d) => d.status === "in_progress").length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>
          Debates de Expert Review
        </h1>
        <p style={{ color: "var(--text-secondary)" }}>
          Revisiones adversariales de codigo — Claude (ejecutor) vs Gemini (revisor)
        </p>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {[
          { label: "Total Debates", value: debates.length, icon: "\u2694\uFE0F" },
          { label: "En Vivo", value: inProgressCount, icon: "\uD83D\uDD34", isLive: true },
          { label: "Aprobados", value: completed.filter((d) => d.verdict === "approve").length, icon: "\u2705" },
          { label: "Con Cambios", value: completed.filter((d) => d.verdict === "approve_with_changes").length, icon: "\u26A0\uFE0F" },
          { label: "Rechazados", value: completed.filter((d) => d.verdict === "reject").length, icon: "\u274C" },
        ].map((stat) => (
          <div
            key={stat.label}
            className={`rounded-xl p-4 border ${stat.isLive && stat.value > 0 ? "live-pulse" : ""}`}
            style={{
              background: stat.isLive && stat.value > 0 ? "#ef444410" : "var(--bg-card)",
              borderColor: stat.isLive && stat.value > 0 ? "#ef444440" : "var(--border)",
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{stat.icon}</span>
              <span
                className="text-2xl font-bold"
                style={{ color: stat.isLive && stat.value > 0 ? "#ef4444" : "var(--text-primary)" }}
              >
                {stat.value}
              </span>
            </div>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Debates list */}
      {debates.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-12 text-center"
          style={{ borderColor: "var(--border)", background: "var(--bg-card)" }}
        >
          <p className="text-lg mb-2" style={{ color: "var(--text-secondary)" }}>
            No hay debates todavia
          </p>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Agrega archivos JSON en{" "}
            <code
              className="px-1.5 py-0.5 rounded text-xs"
              style={{ background: "var(--bg-secondary)" }}
            >
              data/debates/
            </code>{" "}
            para empezar
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {debates.map((debate) => {
            const isLive = debate.status === "in_progress";
            const isFull = isCompletedDebate(debate);

            const activeFindings = isFull
              ? debate.findings.filter((f) => f.status !== "dismissed")
              : [];
            const criticalCount = activeFindings.filter(
              (f) => f.severity === "critical" || f.severity === "high"
            ).length;
            const mediumCount = activeFindings.filter((f) => f.severity === "medium").length;

            return (
              <Link key={debate.id} href={`/debate/${debate.id}`}>
                <div
                  className={`debate-card rounded-xl border p-4 sm:p-6 cursor-pointer group ${isLive ? "live-pulse" : ""}`}
                  style={isLive ? { borderColor: "#ef444440" } : undefined}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4 gap-2">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3 mb-2">
                        {/* Live badge */}
                        {isLive && (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                            style={{
                              background: "#ef444420",
                              color: "#ef4444",
                              border: "1px solid #ef444440",
                            }}
                          >
                            <span className="relative flex h-2 w-2">
                              <span
                                className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                                style={{ background: "#ef4444" }}
                              />
                              <span
                                className="relative inline-flex rounded-full h-2 w-2"
                                style={{ background: "#ef4444" }}
                              />
                            </span>
                            En vivo
                          </span>
                        )}
                        <h2
                          className="text-base sm:text-lg font-semibold"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {debate.subject}
                        </h2>
                        {isFull && <VerdictBadge verdict={debate.verdict} />}
                      </div>
                      <div
                        className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm"
                        style={{ color: "var(--text-muted)" }}
                      >
                        <span className="flex items-center gap-1.5">&#128193; {debate.project}</span>
                        <span className="flex items-center gap-1.5">&#127807; {debate.branch}</span>
                        <span className="flex items-center gap-1.5">&#128197; {debate.date}</span>
                      </div>
                    </div>
                    <span
                      className="hidden sm:inline text-sm opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ color: "var(--accent-blue)" }}
                    >
                      {isLive ? "Ver en vivo \u2192" : "Ver debate \u2192"}
                    </span>
                  </div>

                  {/* Bottom stats */}
                  <div
                    className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {debate.executor && (
                      <span className="flex items-center gap-1.5">
                        <span
                          className="w-5 h-5 rounded-full flex items-center justify-center text-[10px]"
                          style={{ background: "#d9770620", color: "var(--accent-claude)" }}
                        >
                          C
                        </span>
                        {debate.executor.name} {debate.executor.version}
                      </span>
                    )}
                    {debate.executor && debate.reviewer && <span>vs</span>}
                    {debate.reviewer && (
                      <span className="flex items-center gap-1.5">
                        <span
                          className="w-5 h-5 rounded-full flex items-center justify-center text-[10px]"
                          style={{ background: "#7c3aed20", color: "var(--accent-gemini)" }}
                        >
                          G
                        </span>
                        {debate.reviewer.name} {debate.reviewer.version}
                      </span>
                    )}
                    {isFull && (
                      <>
                        <span className="hidden sm:inline mx-1" style={{ color: "var(--border)" }}>
                          |
                        </span>
                        <span>{debate.totalRounds} rondas</span>
                        <span>{debate.totalLinesReviewed.toLocaleString()} lineas</span>
                        <span>{debate.findings.length} hallazgos</span>
                        {criticalCount > 0 && (
                          <span className="flex items-center gap-1">
                            <SeverityDot severity="high" /> {criticalCount} altos
                          </span>
                        )}
                        {mediumCount > 0 && (
                          <span className="flex items-center gap-1">
                            <SeverityDot severity="medium" /> {mediumCount} medios
                          </span>
                        )}
                      </>
                    )}
                    {isLive && (
                      <span className="text-xs" style={{ color: "#ef4444" }}>
                        Revision en progreso...
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
