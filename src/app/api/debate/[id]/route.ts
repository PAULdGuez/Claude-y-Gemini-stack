import { NextRequest, NextResponse } from "next/server";
import { getDebateByIdRaw } from "@/lib/debates";

/**
 * GET /api/debate/[id]
 * Reads the debate JSON file via getDebateByIdRaw which uses an in-memory index
 * to avoid O(n) file scanning.
 * Used by the LiveDebate component for polling in-progress debates.
 * Returns the raw JSON with no-cache headers to ensure fresh reads.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Sanitize id to prevent path traversal
  const sanitized = id.replace(/[^a-zA-Z0-9_\-]/g, "");
  if (sanitized !== id) {
    return NextResponse.json(
      { error: "Invalid debate ID" },
      { status: 400 }
    );
  }

  const debate = getDebateByIdRaw(id);
  if (!debate) {
    return NextResponse.json(
      { error: "Debate not found" },
      { status: 404 }
    );
  }

  return NextResponse.json(debate, {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      "Pragma": "no-cache",
      "Expires": "0",
    },
  });
}
