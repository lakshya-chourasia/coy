"use client";

import React from "react";
import { Heart, Sparkles } from "lucide-react";
import type { MatchItem } from "@/lib/types";

interface MatchModalProps {
  match: MatchItem;
  onKeepSwiping: () => void;
  onViewMatches: () => void;
}

export function MatchModal({
  match,
  onKeepSwiping,
  onViewMatches,
}: MatchModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141416]/60 backdrop-blur-xs p-5"
    >
      <div className="animate-pop-in w-full max-w-sm rounded-3xl border-2 border-[#141416] bg-[#FFE14D] p-6 text-center shadow-[6px_6px_0px_#141416]">
        <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border-2 border-[#141416] bg-white px-3 py-1 text-xs font-bold text-[#141416] shadow-[2px_2px_0px_#141416]">
          <Sparkles className="h-3.5 w-3.5 text-[#FF3B8B]" />
          <span>Mutual crush</span>
        </div>

        <h2
          id="match-title"
          className="text-3xl font-black tracking-tight text-[#141416]"
        >
          It&apos;s a match!
        </h2>
        <p className="mt-1.5 text-sm font-medium text-[#141416]/80">
          You and <span className="font-bold text-[#141416]">{match.profile.name}</span>{" "}
          liked each other.
        </p>

        <div className="my-6 flex items-center justify-center gap-3">
          <div className="relative h-24 w-24 rounded-full border-2 border-[#141416] bg-white flex items-center justify-center text-lg font-extrabold text-[#141416] shadow-[3px_3px_0px_#141416]">
            You
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#141416] bg-[#FF3B8B] text-white shadow-[2px_2px_0px_#141416]">
            <Heart className="h-5 w-5 fill-current" />
          </div>
          <img
            src={match.profile.photo}
            alt={match.profile.name}
            className="h-24 w-24 rounded-full border-2 border-[#141416] object-cover shadow-[3px_3px_0px_#141416]"
          />
        </div>

        <p className="text-xs font-semibold text-[#141416]/75 mb-5">
          {match.profile.location} · {match.profile.interests.slice(0, 2).join(" · ")}
        </p>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onViewMatches}
            className="w-full rounded-full border-2 border-[#141416] bg-[#FF3B8B] py-3 text-sm font-bold text-white shadow-[3px_3px_0px_#141416] transition hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            View Matches
          </button>
          <button
            type="button"
            onClick={onKeepSwiping}
            className="w-full rounded-full border-2 border-[#141416] bg-white py-3 text-sm font-bold text-[#141416] shadow-[3px_3px_0px_#141416] transition hover:bg-zinc-50 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            Keep Swiping
          </button>
        </div>
      </div>
    </div>
  );
}
