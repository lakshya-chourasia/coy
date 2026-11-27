"use client";

import React from "react";
import { Heart, MapPin } from "lucide-react";
import type { MatchItem } from "@/lib/types";

interface MatchesViewProps {
  matches: MatchItem[];
  onGoSwipe: () => void;
}

export function MatchesView({ matches, onGoSwipe }: MatchesViewProps) {
  if (matches.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#141416] bg-[#FFE14D] text-[#FF3B8B] shadow-[3px_3px_0px_#141416]">
          <Heart className="h-7 w-7 fill-current" />
        </div>
        <h3 className="text-xl font-extrabold text-[#141416]">
          No mutual matches yet
        </h3>
        <p className="mt-1.5 max-w-xs text-sm text-zinc-600">
          Matches only appear when both of you swipe right. Keep exploring!
        </p>
        <button
          type="button"
          onClick={onGoSwipe}
          className="mt-5 rounded-full border-2 border-[#141416] bg-[#FF3B8B] px-6 py-2.5 text-sm font-bold text-white shadow-[3px_3px_0px_#141416] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          Back to Discover
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3">
      <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 px-1">
        Mutual Matches ({matches.length})
      </p>
      {matches.map(({ profile, matchedAt }) => (
        <div
          key={profile.id}
          className="flex items-start gap-3.5 rounded-2xl border-2 border-[#141416] bg-white p-3.5 shadow-[3px_3px_0px_#141416]"
        >
          <img
            src={profile.photo}
            alt={profile.name}
            className="h-16 w-16 shrink-0 rounded-2xl object-cover border-2 border-[#141416]"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="truncate text-base font-extrabold text-[#141416]">
                {profile.name}, {profile.age}
              </h3>
              <span className="shrink-0 rounded-full bg-[#FFE14D] border border-[#141416] px-2 py-0.5 text-[10px] font-bold text-[#141416]">
                {new Date(matchedAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-xs font-medium text-zinc-600">
              <MapPin className="h-3 w-3 text-[#FF3B8B] shrink-0" />
              <span className="truncate">{profile.location}</span>
            </div>
            <p className="mt-1.5 text-xs text-zinc-600 line-clamp-2">
              {profile.bio}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
