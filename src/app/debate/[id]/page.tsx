import { getDebateById, getDebateByIdRaw, getCompletedDebateIds } from "@/lib/debates";
import { notFound } from "next/navigation";
import Link from "next/link";
import { VerdictBadge } from "@/components/ui/verdict-badge";
import { ScoreBadge } from "@/components/ui/score-badge";
import { ChatBubble } from "@/components/ui/chat-bubble";
import { LiveDebate } from "@/components/ui/live-debate";
import { FindingsTable } from "@/components/ui/findings-table";
import { ActionsList } from "@/components/ui/actions-list";
import { PositivesList } from "@/components/ui/positives-list";

// Pre-generate static pages for all completed debates at build time.
// In-progress debates are excluded — they remain fully dynamic via the API route.
export async function generateStaticParams() {
  return getCompletedDebateIds().map((id) => ({ id }));
}

// Completed debate pages are served from the static cache generated above.
// In-progress debates bypass the cache because Next.js falls back to dynamic
// rendering when the requested [id] was not included in generateStaticParams.
// revalidate = 10 ensures that if a debate transitions from in_progress to
// completed, the page will be regenerated within 10 seconds.
export const revalidate = 10;

export default async function DebatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // First try strict loading for completed debates
  const completedDebate = getDebateById(id);

  // If strict loading succeeds and it's completed (or has no status = backward compat),
  // render the static view
  if (completedDebate && completedDebate.status !== "in_progress") {
    return <StaticDebateView debate={completedDebate} />;
  }

  // Try raw loading for in-progress or partially written debates
  const rawDebate = getDebateByIdRaw(id);
  if (!rawDebate) notFound();

  // If the raw debate is in_progress, render the live client component
  if (rawDebate.status === "in_progress") {
    return <LiveDebate initialData={rawDebate} debateId={id} />;
  }

  // If we have raw data but it's not in_progress and not strictly valid,
  // it might be a completed debate that failed strict validation.
  // Try to render live view as a fallback (it handles partial data gracefully).
  if (!completedDebate) {
    return <LiveDebate initialData={rawDebate} debateId={id} />;
  }

  return <StaticDebateView debate={completedDebate} />;
}

// ── Static debate view (existing full render) ──────────────────────────────

import type { Debate } from "@/lib/types";

function StaticDebateView({ debate }: { debate: Debate }) {
  const scoreLabels: Record<string, string> = {
    architecture: "Arquitectura",
    security: "Seguridad",
    errorHandling: "Error Handling",
    performance: "Performance",
    codeQuality: "Calidad de Codigo",
    operations: "Operaciones",
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm mb-6 hover:underline"
        style={{ color: "var(--text-muted)" }}
      >
        &larr; Volver a debates
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4 gap-3">
          <div>
            <h1
              className="text-xl sm:text-2xl font-bold mb-2"
              style={{ color: "var(--text-primary)" }}
            >
              {debate.subject}
            </h1>
            <div
              className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm"
              style={{ color: "var(--text-muted)" }}
            >
              <span>&#128193; {debate.project}</span>
              <span>&#127807; {debate.branch}</span>
              <span>&#128197; {debate.date}</span>
              <span>&#128196; {debate.totalLinesReviewed.toLocaleString()} lineas</span>
            </div>
          </div>
          <VerdictBadge verdict={debate.verdict} size="lg" />
        </div>

        {/* Models */}
        <div className="flex flex-wrap items-center gap-3 mt-4">
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
            style={{ background: "#d9770615", border: "1px solid #d9770630" }}
          >
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs"
              style={{ background: "#d9770630", color: "var(--accent-claude)" }}
            >
              C
            </span>
            <span style={{ color: "var(--accent-claude)" }}>
              {debate.executor.name} {debate.executor.version}
            </span>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              (ejecutor)
            </span>
          </div>
          <span style={{ color: "var(--text-muted)" }}>vs</span>
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
            style={{ background: "#7c3aed15", border: "1px solid #7c3aed30" }}
          >
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs"
              style={{ background: "#7c3aed30", color: "var(--accent-gemini)" }}
            >
              G
            </span>
            <span style={{ color: "var(--accent-gemini)" }}>
              {debate.reviewer.name} {debate.reviewer.version}
            </span>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              (revisor)
            </span>
          </div>
        </div>
      </div>

      {/* Scores */}
      <div
        className="rounded-xl border p-4 sm:p-6 mb-8"
        style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
      >
        <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-secondary)" }}>
          Evaluacion por Aspecto
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(debate.scores).map(([key, val]) => (
            <div
              key={key}
              className="flex items-center justify-between px-3 py-2 rounded-lg"
              style={{ background: "var(--bg-secondary)" }}
            >
              <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                {scoreLabels[key] ?? key}
              </span>
              <ScoreBadge label={val.label} color={val.color} />
            </div>
          ))}
        </div>
      </div>

      {/* Files reviewed */}
      <div
        className="rounded-xl border p-4 sm:p-6 mb-8"
        style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
      >
        <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-secondary)" }}>
          Archivos Revisados ({debate.filesReviewed.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ color: "var(--text-muted)" }}>
                <th className="text-left py-2 px-3 text-xs font-medium">Archivo</th>
                <th className="text-left py-2 px-3 text-xs font-medium hidden sm:table-cell">
                  Tipo
                </th>
                <th className="text-right py-2 px-3 text-xs font-medium">Lineas</th>
                <th className="text-left py-2 px-3 text-xs font-medium hidden md:table-cell">
                  Rol
                </th>
              </tr>
            </thead>
            <tbody>
              {debate.filesReviewed.map((f, i) => (
                <tr key={i} className="border-t" style={{ borderColor: "var(--border)" }}>
                  <td
                    className="py-2 px-3 font-mono text-xs break-all"
                    style={{ color: "var(--accent-blue)" }}
                  >
                    {f.path}
                  </td>
                  <td
                    className="py-2 px-3 text-xs hidden sm:table-cell"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {f.type}
                  </td>
                  <td
                    className="py-2 px-3 text-xs text-right"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {f.lines}
                  </td>
                  <td
                    className="py-2 px-3 text-xs hidden md:table-cell"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {f.role}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Debate Rounds */}
      <div className="mb-8">
        <h2 className="text-lg font-bold mb-6" style={{ color: "var(--text-primary)" }}>
          Debate ({debate.totalRounds} rondas)
        </h2>

        {debate.rounds.map((round) => (
          <div key={round.number} className="mb-8">
            {/* Round header */}
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                style={{
                  background: "#3b82f620",
                  color: "var(--accent-blue)",
                  border: "1px solid #3b82f640",
                }}
              >
                {round.number}
              </div>
              <h3 className="font-semibold" style={{ color: "var(--text-primary)" }}>
                {round.title}
              </h3>
            </div>

            {/* Messages */}
            <div
              className="rounded-xl border p-3 sm:p-6"
              style={{ background: "var(--bg-secondary)", borderColor: "var(--border)" }}
            >
              {round.messages.map((msg, i) => (
                <ChatBubble key={i} role={msg.role} content={msg.content} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Findings Table */}
      <div
        className="rounded-xl border p-4 sm:p-6 mb-8"
        style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
      >
        <h2 className="text-lg font-bold mb-4" style={{ color: "var(--text-primary)" }}>
          Hallazgos ({debate.findings.length})
        </h2>
        <FindingsTable findings={debate.findings} />
      </div>

      {/* Positives */}
      <div
        className="rounded-xl border p-4 sm:p-6 mb-8"
        style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
      >
        <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-secondary)" }}>
          &#10003; Puntos Positivos
        </h2>
        <PositivesList positives={debate.positives} />
      </div>

      {/* Actions */}
      <div
        className="rounded-xl border p-4 sm:p-6 mb-8"
        style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
      >
        <h2 className="text-lg font-bold mb-4" style={{ color: "var(--text-primary)" }}>
          Acciones Inmediatas
        </h2>
        <ActionsList actions={debate.actions} />
      </div>
    </div>
  );
}
