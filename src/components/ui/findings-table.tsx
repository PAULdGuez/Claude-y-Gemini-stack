import type { Finding } from "@/lib/types";
import { SeverityBadge } from "@/components/ui/severity-badge";

interface FindingsTableProps {
  findings: Finding[];
}

export function FindingsTable({ findings }: FindingsTableProps) {
  return (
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
          {findings.map((f) => (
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
  );
}
