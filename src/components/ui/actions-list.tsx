import type { Action } from "@/lib/types";

interface ActionsListProps {
  actions: Action[];
}

export function ActionsList({ actions }: ActionsListProps) {
  return (
    <div className="space-y-4">
      {actions.map((action) => (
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
  );
}
