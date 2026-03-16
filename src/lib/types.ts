export type Verdict = "approve" | "approve_with_changes" | "reject";
export type Severity = "critical" | "high" | "medium" | "low" | "dismissed";
export type FindingStatus = "pending" | "resolved" | "dismissed";
export type MessageRole = "claude" | "gemini" | "system";
export type DebateStatus = "in_progress" | "completed";

export interface ModelInfo {
  name: string;
  version: string;
}

export interface FileReviewed {
  path: string;
  type: string;
  lines: number;
  role: string;
}

export interface Finding {
  id: number;
  title: string;
  severity: Severity;
  status: FindingStatus;
  effort: string;
  consensus: string;
  description?: string;
}

export interface Message {
  role: MessageRole;
  content: string;
}

export interface Round {
  number: number;
  title: string;
  messages: Message[];
}

export interface Action {
  priority: number;
  title: string;
  file: string;
  description: string;
  effort: string;
}

export interface Debate {
  id: string;
  project: string;
  branch: string;
  date: string;
  subject: string;
  reviewer: ModelInfo;
  executor: ModelInfo;
  status?: DebateStatus; // optional for backward compat with existing JSONs
  verdict: Verdict;
  verdictInitial: Verdict;
  totalRounds: number;
  totalLinesReviewed: number;
  rounds: Round[];
  findings: Finding[];
  filesReviewed: FileReviewed[];
  positives: string[];
  actions: Action[];
  scores: {
    architecture: { label: string; color: string };
    security: { label: string; color: string };
    errorHandling: { label: string; color: string };
    performance: { label: string; color: string };
    codeQuality: { label: string; color: string };
    operations: { label: string; color: string };
  };
}

/**
 * Partial debate — used for in-progress debates that may have incomplete data.
 * All fields except id, project, date, subject are optional.
 */
export interface PartialDebate {
  id: string;
  project: string;
  branch: string;
  date: string;
  subject: string;
  status?: DebateStatus;
  reviewer?: ModelInfo;
  executor?: ModelInfo;
  verdict?: Verdict;
  verdictInitial?: Verdict;
  totalRounds?: number;
  totalLinesReviewed?: number;
  rounds?: Round[];
  findings?: Finding[];
  filesReviewed?: FileReviewed[];
  positives?: string[];
  actions?: Action[];
  scores?: Partial<Debate["scores"]>;
}
