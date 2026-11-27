import { NextResponse } from "next/server";
import { getMatches } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const matches = await getMatches();
    return NextResponse.json({ matches });
  } catch (err) {
    console.error("GET /api/matches error:", err);
    return NextResponse.json(
      { error: "Failed to load matches." },
      { status: 500 }
    );
  }
}
