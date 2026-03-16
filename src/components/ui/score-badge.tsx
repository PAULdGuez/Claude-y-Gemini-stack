const SCORE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  green: { bg: "#22c55e15", text: "#22c55e", border: "#22c55e30" },
  yellow: { bg: "#eab30815", text: "#eab308", border: "#eab30830" },
  red: { bg: "#ef444415", text: "#ef4444", border: "#ef444430" },
};

interface ScoreBadgeProps {
  label: string;
  color: string;
}

export function ScoreBadge({ label, color }: ScoreBadgeProps) {
  const c = SCORE_COLORS[color] ?? SCORE_COLORS.green;
  return (
    <span
      className="px-2.5 py-1 rounded-md text-xs font-medium"
      style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}` }}
    >
      {label}
    </span>
  );
}
