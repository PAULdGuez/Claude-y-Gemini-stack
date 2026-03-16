interface PositivesListProps {
  positives: string[];
}

export function PositivesList({ positives }: PositivesListProps) {
  return (
    <ul className="space-y-2">
      {positives.map((p, i) => (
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
  );
}
