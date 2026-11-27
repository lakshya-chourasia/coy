import { NextResponse } from "next/server";
import { recordSwipe, StoreError } from "@/lib/store";
import type { SwipeAction } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      profileId?: unknown;
      action?: unknown;
    } | null;

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const result = await recordSwipe(
      body.profileId as string,
      body.action as SwipeAction
    );

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof StoreError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("POST /api/swipe error:", err);
    return NextResponse.json(
      { error: "Failed to record swipe." },
      { status: 500 }
    );
  }
}
