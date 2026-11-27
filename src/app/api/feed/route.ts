import { NextResponse } from "next/server";
import { getFeed } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const profiles = await getFeed();
    return NextResponse.json({
      profiles,
      totalRemaining: profiles.length,
    });
  } catch (err) {
    console.error("GET /api/feed error:", err);
    return NextResponse.json(
      { error: "Failed to load discovery feed." },
      { status: 500 }
    );
  }
}
