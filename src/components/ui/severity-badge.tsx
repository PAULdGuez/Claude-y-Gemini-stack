const SEVERITY_COLORS: Record<string, string> = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#eab308",
  low: "#22c55e",
  dismissed: "#6a6a7a",
};

const SEVERITY_CONFIG: Record<string, { label: string; bg: string; color: string; border: string }> = {
  critical: { label: "Critico", bg: "#ef444420", color: "#ef4444", border: "#ef444440" },
  high: { label: "Alto", bg: "#f9731620", color: "#f97316", border: "#f9731640" },
  medium: { label: "Medio", bg: "#eab30820", color: "#eab308", border: "#eab30840" },
  low: { label: "Bajo", bg: "#22c55e20", color: "#22c55e", border: "#22c55e40" },
  dismissed: { label: "Descartado", bg: "#6a6a7a20", color: "#6a6a7a", border: "#6a6a7a40" },
};

/** Small colored dot for inline severity indication */
export function SeverityDot({ severity }: { severity: string }) {
  const color = SEVERITY_COLORS[severity] ?? "#6a6a7a";
  return <span className="w-2 h-2 rounded-full inline-block" style={{ background: color }} />;
}

/** Full badge with colored dot + label */
export function SeverityBadge({ severity }: { severity: string }) {
  const config = SEVERITY_CONFIG[severity] ?? SEVERITY_CONFIG.low;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
      style={{ background: config.bg, color: config.color, border: `1px solid ${config.border}` }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: config.color }} />
      {config.label}
    </span>
  );
}
