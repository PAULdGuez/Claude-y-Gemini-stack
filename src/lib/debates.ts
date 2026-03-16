import { Debate, PartialDebate } from "./types";
import { z } from "zod";
import fs from "fs";
import path from "path";

const DEBATES_DIR = path.join(process.cwd(), "data", "debates");

// Zod validation schema matching the Debate TypeScript interface
const ModelInfoSchema = z.object({
  name: z.string(),
  version: z.string(),
});

const FileReviewedSchema = z.object({
  path: z.string(),
  type: z.string(),
  lines: z.number(),
  role: z.string(),
});

const FindingSchema = z.object({
  id: z.number(),
  title: z.string(),
  severity: z.enum(["critical", "high", "medium", "low", "dismissed"]),
  status: z.enum(["pending", "resolved", "dismissed"]),
  effort: z.string(),
  consensus: z.string(),
  description: z.string().optional(),
});

const MessageSchema = z.object({
  role: z.enum(["claude", "gemini", "system"]),
  content: z.string(),
});

const RoundSchema = z.object({
  number: z.number(),
  title: z.string(),
  messages: z.array(MessageSchema),
});

const ActionSchema = z.object({
  priority: z.number(),
  title: z.string(),
  file: z.string(),
  description: z.string(),
  effort: z.string(),
});

const ScoreEntrySchema = z.object({
  label: z.string(),
  color: z.string(),
});

const DebateSchema = z.object({
  id: z.string(),
  project: z.string(),
  branch: z.string(),
  date: z.string(),
  subject: z.string(),
  status: z.enum(["in_progress", "completed"]).optional().default("completed"),
  reviewer: ModelInfoSchema,
  executor: ModelInfoSchema,
  verdict: z.enum(["approve", "approve_with_changes", "reject"]),
  verdictInitial: z.enum(["approve", "approve_with_changes", "reject"]),
  totalRounds: z.number(),
  totalLinesReviewed: z.number(),
  rounds: z.array(RoundSchema),
  findings: z.array(FindingSchema),
  filesReviewed: z.array(FileReviewedSchema),
  positives: z.array(z.string()),
  actions: z.array(ActionSchema),
  scores: z.object({
    architecture: ScoreEntrySchema,
    security: ScoreEntrySchema,
    errorHandling: ScoreEntrySchema,
    performance: ScoreEntrySchema,
    codeQuality: ScoreEntrySchema,
    operations: ScoreEntrySchema,
  }),
});

/**
 * Lenient Zod schema for in-progress debates that may have incomplete data.
 * Only id, project, branch, date, subject are required.
 */
const PartialDebateSchema = z.object({
  id: z.string(),
  project: z.string(),
  branch: z.string(),
  date: z.string(),
  subject: z.string(),
  status: z.enum(["in_progress", "completed"]).optional(),
  reviewer: ModelInfoSchema.optional(),
  executor: ModelInfoSchema.optional(),
  verdict: z.enum(["approve", "approve_with_changes", "reject"]).optional(),
  verdictInitial: z.enum(["approve", "approve_with_changes", "reject"]).optional(),
  totalRounds: z.number().optional(),
  totalLinesReviewed: z.number().optional(),
  rounds: z.array(RoundSchema).optional(),
  findings: z.array(FindingSchema).optional(),
  filesReviewed: z.array(FileReviewedSchema).optional(),
  positives: z.array(z.string()).optional(),
  actions: z.array(ActionSchema).optional(),
  scores: z.object({
    architecture: ScoreEntrySchema,
    security: ScoreEntrySchema,
    errorHandling: ScoreEntrySchema,
    performance: ScoreEntrySchema,
    codeQuality: ScoreEntrySchema,
    operations: ScoreEntrySchema,
  }).partial().optional(),
});

export { DebateSchema, PartialDebateSchema };

// ---------------------------------------------------------------------------
// In-memory index: debate.id -> filename (lazy, built on first use)
// ---------------------------------------------------------------------------

let debateIndex: Map<string, string> | null = null;

/**
 * Build (or return cached) index mapping debate id -> filename.
 * Reads each JSON file once, extracts only the 'id' field.
 */
function buildDebateIndex(): Map<string, string> {
  if (debateIndex !== null) return debateIndex;

  const index = new Map<string, string>();
  if (!fs.existsSync(DEBATES_DIR)) {
    debateIndex = index;
    return index;
  }

  const files = fs.readdirSync(DEBATES_DIR).filter((f) => f.endsWith(".json"));
  for (const file of files) {
    try {
      const content = fs.readFileSync(path.join(DEBATES_DIR, file), "utf-8");
      const parsed = JSON.parse(content);
      if (typeof parsed.id === "string") {
        index.set(parsed.id, file);
      }
    } catch {
      // Skip unreadable/invalid files silently
    }
  }

  debateIndex = index;
  return index;
}

/**
 * Invalidate the in-memory debate index.
 * Call this when debate files are added, removed, or renamed.
 */
export function invalidateDebateIndex(): void {
  debateIndex = null;
}

// ---------------------------------------------------------------------------

/**
 * Load and validate all debates from the data/debates directory.
 * Invalid JSON files are skipped with a console warning.
 * Includes both completed and in-progress debates.
 */
export function getAllDebates(): Debate[] {
  if (!fs.existsSync(DEBATES_DIR)) return [];

  const files = fs.readdirSync(DEBATES_DIR).filter((f) => f.endsWith(".json"));

  return files
    .map((file) => {
      try {
        const content = fs.readFileSync(path.join(DEBATES_DIR, file), "utf-8");
        const parsed = JSON.parse(content);
        const result = DebateSchema.safeParse(parsed);
        if (!result.success) {
          console.warn(
            `[debates] Validation failed for ${file}:`,
            result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ")
          );
          return null;
        }
        return result.data as Debate;
      } catch (err) {
        console.warn(`[debates] Failed to read/parse ${file}:`, err);
        return null;
      }
    })
    .filter((d): d is Debate => d !== null)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * Load all debates including in-progress ones (using lenient schema).
 * In-progress debates are returned as PartialDebate.
 * Sorted with in-progress first, then by date descending.
 */
export function getAllDebatesWithStatus(): (Debate | PartialDebate)[] {
  if (!fs.existsSync(DEBATES_DIR)) return [];

  const files = fs.readdirSync(DEBATES_DIR).filter((f) => f.endsWith(".json"));

  const debates = files
    .map((file) => {
      try {
        const content = fs.readFileSync(path.join(DEBATES_DIR, file), "utf-8");
        const parsed = JSON.parse(content);

        // Try strict schema first
        const strictResult = DebateSchema.safeParse(parsed);
        if (strictResult.success) {
          return strictResult.data as Debate;
        }

        // Fall back to partial schema for in-progress debates
        const partialResult = PartialDebateSchema.safeParse(parsed);
        if (partialResult.success) {
          return partialResult.data as PartialDebate;
        }

        console.warn(
          `[debates] Validation failed for ${file}:`,
          partialResult.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ")
        );
        return null;
      } catch (err) {
        console.warn(`[debates] Failed to read/parse ${file}:`, err);
        return null;
      }
    })
    .filter((d): d is Debate | PartialDebate => d !== null);

  // Sort: in-progress first, then by date descending
  return debates.sort((a, b) => {
    const aInProgress = a.status === "in_progress" ? 1 : 0;
    const bInProgress = b.status === "in_progress" ? 1 : 0;
    if (aInProgress !== bInProgress) return bInProgress - aInProgress;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
}

/**
 * Return the IDs of all completed debates.
 * Used by generateStaticParams to pre-render completed debate pages at build time.
 */
export function getCompletedDebateIds(): string[] {
  if (!fs.existsSync(DEBATES_DIR)) return [];

  const files = fs.readdirSync(DEBATES_DIR).filter((f) => f.endsWith(".json"));
  const ids: string[] = [];

  for (const file of files) {
    try {
      const content = fs.readFileSync(path.join(DEBATES_DIR, file), "utf-8");
      const parsed = JSON.parse(content);
      // Only include debates that pass strict validation (i.e. completed)
      const result = DebateSchema.safeParse(parsed);
      if (result.success && result.data.status !== "in_progress") {
        ids.push(result.data.id);
      }
    } catch {
      // skip unreadable files
    }
  }

  return ids;
}

/**
 * Load a single debate by ID — reads the file directly instead of loading all debates.
 * Uses an in-memory index (id -> filename) to avoid O(n) full scan on cache miss.
 */
export function getDebateById(id: string): Debate | null {
  // Try direct file read first (assumes filename = id.json)
  const directPath = path.join(DEBATES_DIR, `${id}.json`);
  if (fs.existsSync(directPath)) {
    try {
      const content = fs.readFileSync(directPath, "utf-8");
      const parsed = JSON.parse(content);
      const result = DebateSchema.safeParse(parsed);
      if (result.success) {
        return result.data as Debate;
      }
      console.warn(
        `[debates] Validation failed for ${id}.json:`,
        result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ")
      );
    } catch (err) {
      console.warn(`[debates] Failed to read/parse ${id}.json:`, err);
    }
  }

  // Consult the index to find the correct filename — no full scan
  const index = buildDebateIndex();
  const filename = index.get(id);
  if (!filename) return null;

  try {
    const content = fs.readFileSync(path.join(DEBATES_DIR, filename), "utf-8");
    const parsed = JSON.parse(content);
    const result = DebateSchema.safeParse(parsed);
    if (result.success) {
      return result.data as Debate;
    }
    console.warn(
      `[debates] Validation failed for ${filename}:`,
      result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ")
    );
  } catch (err) {
    console.warn(`[debates] Failed to read/parse ${filename}:`, err);
  }

  return null;
}

/**
 * Load a single debate by ID without strict validation.
 * Used for in-progress debates that may have incomplete data.
 * Returns raw parsed JSON as PartialDebate if it passes minimal validation.
 * Uses an in-memory index (id -> filename) to avoid O(n) full scan on cache miss.
 */
export function getDebateByIdRaw(id: string): PartialDebate | null {
  const directPath = path.join(DEBATES_DIR, `${id}.json`);
  if (fs.existsSync(directPath)) {
    try {
      const content = fs.readFileSync(directPath, "utf-8");
      const parsed = JSON.parse(content);

      // Try strict schema first for completed debates
      const strictResult = DebateSchema.safeParse(parsed);
      if (strictResult.success) {
        return strictResult.data as Debate;
      }

      // Fall back to partial schema for in-progress debates
      const partialResult = PartialDebateSchema.safeParse(parsed);
      if (partialResult.success) {
        return partialResult.data as PartialDebate;
      }

      console.warn(
        `[debates] Raw validation failed for ${id}.json:`,
        partialResult.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ")
      );
    } catch (err) {
      console.warn(`[debates] Failed to read/parse ${id}.json:`, err);
    }
  }

  // Consult the index to find the correct filename — no full scan
  const index = buildDebateIndex();
  const filename = index.get(id);
  if (!filename) return null;

  try {
    const content = fs.readFileSync(path.join(DEBATES_DIR, filename), "utf-8");
    const parsed = JSON.parse(content);

    const strictResult = DebateSchema.safeParse(parsed);
    if (strictResult.success) {
      return strictResult.data as Debate;
    }

    const partialResult = PartialDebateSchema.safeParse(parsed);
    if (partialResult.success) {
      return partialResult.data as PartialDebate;
    }

    console.warn(
      `[debates] Raw validation failed for ${filename}:`,
      partialResult.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ")
    );
  } catch (err) {
    console.warn(`[debates] Failed to read/parse ${filename}:`, err);
  }

  return null;
}
