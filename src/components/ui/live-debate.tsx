"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { ChatBubble } from "@/components/ui/chat-bubble";
import { VerdictBadge } from "@/components/ui/verdict-badge";
import { SeverityBadge } from "@/components/ui/severity-badge";
import { ScoreBadge } from "@/components/ui/score-badge";
import type { PartialDebate } from "@/lib/types";

const POLL_INTERVAL = 2000;

const SCORE_LABELS: Record<string, string> = {
  architecture: "Arquitectura",
  security: "Seguridad",
  errorHandling: "Error Handling",
  performance: "Performance",
  codeQuality: "Calidad de Codigo",
  operations: "Operaciones",
};

interface LiveDebateProps {
  initialData: PartialDebate;
  debateId: string;
}

export function LiveDebate({ initialData, debateId }: LiveDebateProps) {
  const [debate, setDebate] = useState<PartialDebate>(initialData);
  const [isPolling, setIsPolling] = useState(
    initialData.status === "in_progress"
  );
  const [pollError, setPollError] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevMessageCount = useRef(countMessages(initialData));

  const isLive = debate.status === "in_progress";
  const isCompleted = debate.status === "completed" || (!debate.status && !!debate.verdict);

  // Count total messages across all rounds
  function countMessages(d: PartialDebate): number {
    if (!d.rounds) return 0;
    return d.rounds.reduce((sum, r) => sum + (r.messages?.length ?? 0), 0);
  }

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Poll for updates
  useEffect(() => {
    if (!isPolling) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/debate/${debateId}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          setPollError(true);
          return;
        }
        setPollError(false);
        const data: PartialDebate = await res.json();
        setDebate(data);

        // Stop polling when completed
        if (data.status === "completed" || (!data.status && !!data.verdict)) {
          setIsPolling(false);
        }
      } catch {
        setPollError(true);
      }
    }, POLL_INTERVAL);

    return () => clearInterval(interval);
  }, [isPolling, debateId]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    const currentCount = countMessages(debate);
    if (currentCount > prevMessageCount.current) {
      // Small delay to let DOM update
      setTimeout(scrollToBottom, 100);
    }
    prevMessageCount.current = currentCount;
  }, [debate, scrollToBottom]);

  const allMessages = debate.rounds?.flatMap((r) => r.messages ?? []) ?? [];
  const hasMessages = allMessages.length > 0;
  const hasFindings = (debate.findings?.length ?? 0) > 0;
  const hasScores = debate.scores && Object.keys(debate.scores).length > 0;
  const hasActions = (debate.actions?.length ?? 0) > 0;
  const hasPositives = (debate.positives?.length ?? 0) > 0;

  // Determine what's being waited on
  const hasGeminiMessage = allMessages.some((m) => m.role === "gemini");
  const hasClaudeMessage = allMessages.some((m) => m.role === "claude");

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

      {/* Live indicator banner */}
      {isLive && (
        <div
          className="live-pulse rounded-xl border px-4 py-3 mb-6 flex items-center gap-3"
          style={{
            background: "#ef444415",
            borderColor: "#ef444440",
          }}
        >
          <span className="relative flex h-3 w-3">
            <span
              className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
              style={{ background: "#ef4444" }}
            />
            <span
              className="relative inline-flex rounded-full h-3 w-3"
              style={{ background: "#ef4444" }}
            />
          </span>
          <span className="text-sm font-medium" style={{ color: "#ef4444" }}>
            En progreso... actualizando cada 2 segundos
          </span>
          {pollError && (
            <span className="text-xs ml-auto" style={{ color: "var(--text-muted)" }}>
              Error de conexion, reintentando...
            </span>
          )}
        </div>
      )}

      {/* Completed banner (shown when status just changed) */}
      {isCompleted && initialData.status === "in_progress" && (
        <div
          className="rounded-xl border px-4 py-3 mb-6 flex items-center gap-3"
          style={{
            background: "#22c55e15",
            borderColor: "#22c55e40",
          }}
        >
          <span style={{ color: "#22c55e" }}>&#10003;</span>
          <span className="text-sm font-medium" style={{ color: "#22c55e" }}>
            Revision completada
          </span>
        </div>
      )}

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
              {debate.totalLinesReviewed != null && (
                <span>&#128196; {debate.totalLinesReviewed.toLocaleString()} lineas</span>
              )}
            </div>
          </div>
          {debate.verdict ? (
            <VerdictBadge verdict={debate.verdict} size="lg" />
          ) : (
            <span
              className="live-pulse inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold"
              style={{
                background: "#3b82f620",
                color: "#3b82f6",
                border: "1px solid #3b82f640",
              }}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#3b82f6" }} />
              En progreso...
            </span>
          )}
        </div>

        {/* Models */}
        {(debate.executor || debate.reviewer) && (
          <div className="flex flex-wrap items-center gap-3 mt-4">
            {debate.executor && (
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
            )}
            {debate.executor && debate.reviewer && (
              <span style={{ color: "var(--text-muted)" }}>vs</span>
            )}
            {debate.reviewer && (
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
            )}
          </div>
        )}
      </div>

      {/* Scores — only shown when available */}
      {hasScores && (
        <div
          className="rounded-xl border p-4 sm:p-6 mb-8"
          style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
        >
          <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-secondary)" }}>
            Evaluacion por Aspecto
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(debate.scores!).map(([key, val]) =>
              val ? (
                <div
                  key={key}
                  className="flex items-center justify-between px-3 py-2 rounded-lg"
                  style={{ background: "var(--bg-secondary)" }}
                >
                  <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                    {SCORE_LABELS[key] ?? key}
                  </span>
                  <ScoreBadge label={val.label} color={val.color} />
                </div>
              ) : null
            )}
          </div>
        </div>
      )}

      {/* Debate Messages */}
      <div className="mb-8">
        <h2 className="text-lg font-bold mb-6" style={{ color: "var(--text-primary)" }}>
          Debate {debate.totalRounds != null ? `(${debate.totalRounds} rondas)` : ""}
        </h2>

        {debate.rounds?.map((round) => (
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

        {/* Waiting indicators */}
        {isLive && !hasMessages && (
          <WaitingIndicator text="Esperando revision de Gemini..." />
        )}
        {isLive && hasMessages && !hasGeminiMessage && (
          <WaitingIndicator text="Esperando revision de Gemini..." />
        )}
        {isLive && hasGeminiMessage && !hasClaudeMessage && (
          <WaitingIndicator text="Claude esta analizando la revision..." />
        )}
        {isLive && hasGeminiMessage && hasClaudeMessage && !isCompleted && (
          <WaitingIndicator text="Generando hallazgos y puntuaciones..." />
        )}
      </div>

      {/* Findings Table — shown when available */}
      {hasFindings && (
        <div
          className="rounded-xl border p-4 sm:p-6 mb-8"
          style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
        >
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--text-primary)" }}>
            Hallazgos ({debate.findings!.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ color: "var(--text-muted)" }}>
                  <th className="text-left py-3 px-3 text-xs font-medium">#</th>
                  <th className="text-left py-3 px-3 text-xs font-medium">Hallazgo</th>
                  <th className="text-left py-3 px-3 text-xs font-medium">Severidad</th>
                  <th className="text-left py-3 px-3 text-xs font-medium hidden sm:table-cell">
                    Estado
                  </th>
                  <th className="text-left py-3 px-3 text-xs font-medium hidden md:table-cell">
                    Esfuerzo
                  </th>
                  <th className="text-left py-3 px-3 text-xs font-medium hidden lg:table-cell">
                    Consenso
                  </th>
                </tr>
              </thead>
              <tbody>
                {debate.findings!.map((f) => (
                  <tr key={f.id} className="border-t" style={{ borderColor: "var(--border)" }}>
                    <td
                      className="py-3 px-3 text-xs font-mono"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {f.id}
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-medium text-sm" style={{ color: "var(--text-primary)" }}>
                        {f.title}
                      </p>
                      {f.description && (
                        <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                          {f.description}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <SeverityBadge severity={f.severity} />
                    </td>
                    <td className="py-3 px-3 hidden sm:table-cell">
                      <span
                        className="text-xs"
                        style={{
                          color:
                            f.status === "dismissed"
                              ? "var(--text-muted)"
                              : "var(--accent-yellow)",
                        }}
                      >
                        {f.status === "pending"
                          ? "Pendiente"
                          : f.status === "resolved"
                            ? "Resuelto"
                            : "Descartado"}
                      </span>
                    </td>
                    <td
                      className="py-3 px-3 text-xs hidden md:table-cell"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {f.effort}
                    </td>
                    <td
                      className="py-3 px-3 text-xs hidden lg:table-cell"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {f.consensus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Positives — shown when available */}
      {hasPositives && (
        <div
          className="rounded-xl border p-4 sm:p-6 mb-8"
          style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
        >
          <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-secondary)" }}>
            &#10003; Puntos Positivos
          </h2>
          <ul className="space-y-2">
            {debate.positives!.map((p, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm"
                style={{ color: "var(--text-primary)" }}
              >
                <span style={{ color: "var(--accent-green)" }}>&bull;</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions — shown when available */}
      {hasActions && (
        <div
          className="rounded-xl border p-4 sm:p-6 mb-8"
          style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
        >
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--text-primary)" }}>
            Acciones Inmediatas
          </h2>
          <div className="space-y-4">
            {debate.actions!.map((action) => (
              <div
                key={action.priority}
                className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-lg"
                style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{ background: "#3b82f620", color: "var(--accent-blue)" }}
                >
                  {action.priority}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-3 mb-1">
                    <h3
                      className="font-semibold text-sm"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {action.title}
                    </h3>
                    <span
                      className="text-xs px-2 py-0.5 rounded"
                      style={{ background: "var(--bg-card)", color: "var(--text-muted)" }}
                    >
                      {action.effort}
                    </span>
                  </div>
                  <p
                    className="text-xs font-mono mb-1 break-all"
                    style={{ color: "var(--accent-blue)" }}
                  >
                    {action.file}
                  </p>
                  <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                    {action.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scroll anchor */}
      <div ref={bottomRef} />
    </div>
  );
}

/** Typing/waiting indicator with pulsing animation */
function WaitingIndicator({ text }: { text: string }) {
  return (
    <div
      className="live-pulse flex items-center gap-3 px-4 py-3 rounded-xl border mb-4"
      style={{
        background: "var(--bg-card)",
        borderColor: "var(--border)",
      }}
    >
      <div className="flex gap-1">
        <span
          className="w-2 h-2 rounded-full animate-bounce"
          style={{ background: "var(--text-muted)", animationDelay: "0ms" }}
        />
        <span
          className="w-2 h-2 rounded-full animate-bounce"
          style={{ background: "var(--text-muted)", animationDelay: "150ms" }}
        />
        <span
          className="w-2 h-2 rounded-full animate-bounce"
          style={{ background: "var(--text-muted)", animationDelay: "300ms" }}
        />
      </div>
      <span className="text-sm" style={{ color: "var(--text-muted)" }}>
        {text}
      </span>
    </div>
  );
}
