import { NextResponse } from "next/server";
import { resetDatabase } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await resetDatabase();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/reset error:", err);
    return NextResponse.json(
      { error: "Failed to reset demo data." },
      { status: 500 }
    );
  }
}
