interface VerdictBadgeProps {
  verdict: string;
  size?: "sm" | "lg";
}

const VERDICT_CONFIG: Record<string, { label: string; bg: string; color: string; border: string }> = {
  approve: { label: "Aprobado", bg: "#22c55e20", color: "#22c55e", border: "#22c55e40" },
  approve_with_changes: { label: "Aprobado con cambios", bg: "#eab30820", color: "#eab308", border: "#eab30840" },
  reject: { label: "Rechazado", bg: "#ef444420", color: "#ef4444", border: "#ef444440" },
};

const DEFAULT_CONFIG = { label: "Desconocido", bg: "#3b82f620", color: "#3b82f6", border: "#3b82f640" };

export function VerdictBadge({ verdict, size = "sm" }: VerdictBadgeProps) {
  const config = VERDICT_CONFIG[verdict] ?? DEFAULT_CONFIG;
  const sizeClasses = size === "lg" ? "px-4 py-2 text-sm" : "px-3 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full font-semibold ${sizeClasses}`}
      style={{ background: config.bg, color: config.color, border: `1px solid ${config.border}` }}
    >
      <span className="w-2.5 h-2.5 rounded-full" style={{ background: config.color }} />
      {config.label}
    </span>
  );
}
