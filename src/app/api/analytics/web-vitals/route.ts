import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    // Rejects a body that is not JSON; the metric itself has no sink yet
    await request.json();

    // In production, you'd want to store metrics in a database or send to an analytics service
    // Example: Push to analytics service, database, monitoring tool, etc.

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error processing web vitals:", error);
    return NextResponse.json(
      { error: "Failed to process web vitals data" },
      { status: 500 },
    );
  }
}
