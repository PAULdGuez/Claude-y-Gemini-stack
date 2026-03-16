import { describe, it, expect } from "vitest";
import { getAllDebates, getDebateById, getAllDebatesWithStatus } from "../debates";

describe("getAllDebates()", () => {
  it("returns an array", () => {
    const debates = getAllDebates();
    expect(Array.isArray(debates)).toBe(true);
  });

  it("returns 3 debates from data/debates/", () => {
    const debates = getAllDebates();
    expect(debates.length).toBe(3);
  });

  it("returns debates sorted by date descending", () => {
    const debates = getAllDebates();
    for (let i = 0; i < debates.length - 1; i++) {
      const dateA = new Date(debates[i].date).getTime();
      const dateB = new Date(debates[i + 1].date).getTime();
      expect(dateA).toBeGreaterThanOrEqual(dateB);
    }
  });

  it("each debate has required fields: id, project, branch, date, subject", () => {
    const debates = getAllDebates();
    for (const debate of debates) {
      expect(debate.id).toBeTruthy();
      expect(debate.project).toBeTruthy();
      expect(debate.branch).toBeTruthy();
      expect(debate.date).toBeTruthy();
      expect(debate.subject).toBeTruthy();
    }
  });
});

describe("getDebateById()", () => {
  it("returns the correct debate for a known ID", () => {
    const debate = getDebateById("whisper-2026-03-15");
    expect(debate).not.toBeNull();
    expect(debate?.id).toBe("whisper-2026-03-15");
  });

  it("returns null for a non-existent ID", () => {
    const debate = getDebateById("non-existent-debate-id-xyz");
    expect(debate).toBeNull();
  });

  it("returns a debate with the correct project for known ID", () => {
    const debate = getDebateById("whisper-2026-03-15");
    expect(debate?.project).toBe("AgroMax Tool");
  });
});

describe("getAllDebatesWithStatus()", () => {
  it("returns an array", () => {
    const debates = getAllDebatesWithStatus();
    expect(Array.isArray(debates)).toBe(true);
  });

  it("returns debates with in_progress first", () => {
    const debates = getAllDebatesWithStatus();
    let foundNonInProgress = false;
    for (const debate of debates) {
      if (debate.status !== "in_progress") {
        foundNonInProgress = true;
      }
      if (foundNonInProgress) {
        // Once we've seen a non-in_progress, we should not see in_progress again
        expect(debate.status).not.toBe("in_progress");
      }
    }
  });

  it("returns at least as many debates as getAllDebates()", () => {
    const allDebates = getAllDebates();
    const allWithStatus = getAllDebatesWithStatus();
    expect(allWithStatus.length).toBeGreaterThanOrEqual(allDebates.length);
  });
});
