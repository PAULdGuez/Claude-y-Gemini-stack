import { describe, it, expect } from "vitest";
import { DebateSchema, PartialDebateSchema } from "../debates";

// A complete valid debate fixture based on real data structure
const validDebate = {
  id: "whisper-2026-03-15",
  project: "AgroMax Tool",
  branch: "feature/whisper-self-hosted-transcription",
  date: "2026-03-15",
  subject: "Whisper Self-Hosted Transcription",
  reviewer: { name: "Gemini", version: "2.5 Pro" },
  executor: { name: "Claude", version: "Opus 4" },
  status: "completed" as const,
  verdict: "approve_with_changes" as const,
  verdictInitial: "reject" as const,
  totalRounds: 3,
  totalLinesReviewed: 4454,
  rounds: [
    {
      number: 1,
      title: "Initial Review",
      messages: [
        { role: "gemini" as const, content: "Initial analysis..." },
        { role: "claude" as const, content: "Response..." },
      ],
    },
  ],
  findings: [
    {
      id: 1,
      title: "Missing error handling",
      severity: "high" as const,
      status: "pending" as const,
      effort: "2h",
      consensus: "Both agree",
    },
  ],
  filesReviewed: [
    {
      path: "lib/services/transcription-jobs.ts",
      type: "TypeScript",
      lines: 158,
      role: "Orquestador central de jobs",
    },
  ],
  positives: ["Good architecture", "Clean code"],
  actions: [
    {
      priority: 1,
      title: "Add error handling",
      file: "lib/services/transcription-jobs.ts",
      description: "Add try/catch blocks",
      effort: "2h",
    },
  ],
  scores: {
    architecture: { label: "Buena", color: "green" },
    security: { label: "Mejorable", color: "yellow" },
    errorHandling: { label: "Buena", color: "green" },
    performance: { label: "Buena", color: "green" },
    codeQuality: { label: "Mejorable", color: "yellow" },
    operations: { label: "Mejorable", color: "yellow" },
  },
};

describe("DebateSchema", () => {
  it("validates a complete valid debate", () => {
    const result = DebateSchema.safeParse(validDebate);
    expect(result.success).toBe(true);
  });

  it("rejects an object without required fields", () => {
    const result = DebateSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("rejects a debate missing verdict field", () => {
    const { verdict, ...withoutVerdict } = validDebate;
    const result = DebateSchema.safeParse(withoutVerdict);
    expect(result.success).toBe(false);
  });

  it("rejects a debate with invalid verdict value", () => {
    const result = DebateSchema.safeParse({ ...validDebate, verdict: "invalid_verdict" });
    expect(result.success).toBe(false);
  });
});

describe("PartialDebateSchema", () => {
  it("accepts a debate with only id, project, branch, date, subject", () => {
    const minimal = {
      id: "test-debate",
      project: "Test Project",
      branch: "main",
      date: "2026-03-15",
      subject: "Test Subject",
    };
    const result = PartialDebateSchema.safeParse(minimal);
    expect(result.success).toBe(true);
  });

  it("rejects an empty object", () => {
    const result = PartialDebateSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("accepts a full debate through PartialDebateSchema", () => {
    const result = PartialDebateSchema.safeParse(validDebate);
    expect(result.success).toBe(true);
  });
});

describe("Severity enum values", () => {
  const severities = ["critical", "high", "medium", "low", "dismissed"] as const;

  it.each(severities)("accepts severity: %s", (severity) => {
    const finding = {
      id: 1,
      title: "Test finding",
      severity,
      status: "pending" as const,
      effort: "1h",
      consensus: "Both agree",
    };
    const debateWithSeverity = {
      ...validDebate,
      findings: [finding],
    };
    const result = DebateSchema.safeParse(debateWithSeverity);
    expect(result.success).toBe(true);
  });
});

describe("Verdict enum values", () => {
  const verdicts = ["approve", "approve_with_changes", "reject"] as const;

  it.each(verdicts)("accepts verdict: %s", (verdict) => {
    const result = DebateSchema.safeParse({ ...validDebate, verdict, verdictInitial: verdict });
    expect(result.success).toBe(true);
  });
});

describe("FindingStatus enum values", () => {
  const statuses = ["pending", "resolved", "dismissed"] as const;

  it.each(statuses)("accepts finding status: %s", (status) => {
    const finding = {
      id: 1,
      title: "Test finding",
      severity: "high" as const,
      status,
      effort: "1h",
      consensus: "Both agree",
    };
    const debateWithStatus = {
      ...validDebate,
      findings: [finding],
    };
    const result = DebateSchema.safeParse(debateWithStatus);
    expect(result.success).toBe(true);
  });
});
