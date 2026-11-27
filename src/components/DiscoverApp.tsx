"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Compass, Heart, Home, RotateCcw, X } from "lucide-react";
import type { MatchItem, PublicProfile, SwipeAction, SwipeResult } from "@/lib/types";
import { SwipeCard } from "./SwipeCard";
import { MatchModal } from "./MatchModal";
import { MatchesView } from "./MatchesView";

type RootTab = "home" | "discover";
type DiscoverSubTab = "swipe" | "matches";

interface DiscoverAppProps {
  initialFeed: PublicProfile[];
  initialMatches: MatchItem[];
}

export function DiscoverApp({ initialFeed, initialMatches }: DiscoverAppProps) {
  const [rootTab, setRootTab] = useState<RootTab>("discover");
  const [discoverTab, setDiscoverTab] = useState<DiscoverSubTab>("swipe");

  const [feed, setFeed] = useState<PublicProfile[]>(initialFeed);
  const [matches, setMatches] = useState<MatchItem[]>(initialMatches);
  const [error, setError] = useState<string | null>(null);

  const [exitingDirection, setExitingDirection] = useState<SwipeAction | null>(null);
  const [activeMatch, setActiveMatch] = useState<MatchItem | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  const swipingRef = useRef(false);

  const reloadData = useCallback(async () => {
    try {
      const [feedRes, matchesRes] = await Promise.all([
        fetch("/feed", { cache: "no-store" }),
        fetch("/matches", { cache: "no-store" }),
      ]);

      if (!feedRes.ok || !matchesRes.ok) {
        throw new Error("Failed to load discovery data.");
      }

      const feedData = (await feedRes.json()) as { profiles: PublicProfile[] };
      const matchesData = (await matchesRes.json()) as { matches: MatchItem[] };

      setError(null);
      setFeed(feedData.profiles);
      setMatches(matchesData.matches);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }, []);

  const handleSwipe = useCallback(
    async (action: SwipeAction) => {
      if (swipingRef.current || feed.length === 0) return;

      const currentProfile = feed[0];
      swipingRef.current = true;
      setExitingDirection(action);

      try {
        const res = await fetch("/swipe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profileId: currentProfile.id, action }),
        });

        if (!res.ok) {
          throw new Error("Failed to save swipe.");
        }

        const result = (await res.json()) as SwipeResult;

        await new Promise((resolve) => setTimeout(resolve, 260));

        setFeed((prev) => prev.slice(1));
        setExitingDirection(null);

        if (result.matched && result.match) {
          const newMatch = result.match;
          setMatches((prev) => [newMatch, ...prev]);
          setActiveMatch(newMatch);
        }
      } catch (err) {
        setExitingDirection(null);
        setError(err instanceof Error ? err.message : "Failed to record swipe.");
      } finally {
        swipingRef.current = false;
      }
    },
    [feed]
  );

  // Desktop keyboard support (ArrowLeft = pass, ArrowRight = like)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (rootTab !== "discover" || discoverTab !== "swipe" || activeMatch) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        void handleSwipe("pass");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        void handleSwipe("like");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [rootTab, discoverTab, activeMatch, handleSwipe]);

  const handleResetDemo = async () => {
    setIsResetting(true);
    try {
      const res = await fetch("/api/reset", { method: "POST" });
      if (!res.ok) throw new Error("Reset failed.");
      await reloadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset demo.");
    } finally {
      setIsResetting(false);
    }
  };

  const visibleCards = feed.slice(0, 2);

  return (
    <div className="mx-auto flex h-dvh w-full max-w-md flex-col bg-white border-x-2 border-[#141416]">
      {/* Main Content Area */}
      {rootTab === "home" ? (
        <main className="flex-1 bg-white" aria-label="Home tab" />
      ) : (
        <main className="flex flex-1 flex-col overflow-hidden">
          {/* Top Header */}
          <header className="flex items-center justify-between px-5 pt-4 pb-3">
            <div className="flex items-center">
              <span className="text-2xl font-black tracking-tight text-[#141416]">
                coy<span className="text-[#FF3B8B]">.</span>
              </span>
            </div>

            {/* Segmented Swipe / Matches Switch */}
            <div className="flex items-center gap-1.5 rounded-full bg-[#FAFAFA] p-1 border-2 border-[#141416]">
              <button
                type="button"
                onClick={() => setDiscoverTab("swipe")}
                className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                  discoverTab === "swipe"
                    ? "bg-[#FFE14D] text-[#141416] border border-[#141416]"
                    : "text-zinc-600 hover:text-[#141416]"
                }`}
              >
                Discover
              </button>
              <button
                type="button"
                onClick={() => setDiscoverTab("matches")}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold transition ${
                  discoverTab === "matches"
                    ? "bg-[#FF3B8B] text-white border border-[#141416]"
                    : "text-zinc-600 hover:text-[#141416]"
                }`}
              >
                <span>Matches</span>
                {matches.length > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                      discoverTab === "matches"
                        ? "bg-white text-[#141416]"
                        : "bg-[#FF3B8B]/15 text-[#FF3B8B]"
                    }`}
                  >
                    {matches.length}
                  </span>
                )}
              </button>
            </div>
          </header>

          {error && (
            <div className="mx-4 mb-2 rounded-xl border-2 border-[#141416] bg-[#FF3B8B]/10 px-3 py-2 text-xs font-semibold text-[#141416]">
              {error}
            </div>
          )}

          {discoverTab === "matches" ? (
            <MatchesView
              matches={matches}
              onGoSwipe={() => setDiscoverTab("swipe")}
            />
          ) : feed.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#141416] bg-[#FFE14D] text-[#141416] shadow-[3px_3px_0px_#141416]">
                <Compass className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-black text-[#141416]">
                You&apos;re all caught up
              </h2>
              <p className="mt-2 text-sm text-zinc-600">
                No more profiles left to discover right now. Check your mutual
                matches or reset the demo deck.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setDiscoverTab("matches")}
                  className="rounded-full border-2 border-[#141416] bg-white px-4 py-2.5 text-sm font-bold text-[#141416] shadow-[3px_3px_0px_#141416] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  View Matches ({matches.length})
                </button>
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={handleResetDemo}
                  className="flex items-center gap-1.5 rounded-full border-2 border-[#141416] bg-[#FF3B8B] px-4 py-2.5 text-sm font-bold text-white shadow-[3px_3px_0px_#141416] transition disabled:opacity-50 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{isResetting ? "Resetting..." : "Reset Demo"}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col px-4 pb-3 overflow-hidden">
              {/* Card Stack */}
              <div className="relative flex-1 min-h-0">
                {visibleCards
                  .slice()
                  .reverse()
                  .map((profile, idx) => {
                    const isTop = idx === visibleCards.length - 1;
                    return (
                      <SwipeCard
                        key={profile.id}
                        profile={profile}
                        isTop={isTop}
                        exitingDirection={isTop ? exitingDirection : null}
                        onSwipe={handleSwipe}
                      />
                    );
                  })}
              </div>

              {/* Desktop / Accessible Action Buttons */}
              <div className="mt-4 flex items-center justify-center gap-6 pb-1">
                <button
                  type="button"
                  aria-label="Pass profile"
                  onClick={() => void handleSwipe("pass")}
                  className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#141416] bg-white text-[#141416] shadow-[3px_3px_0px_#141416] transition hover:bg-zinc-100 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  <X className="h-7 w-7 stroke-[2.5]" />
                </button>

                <span className="rounded-full border border-[#141416] bg-[#FFE14D] px-3 py-1 text-xs font-bold text-[#141416] tabular-nums">
                  {feed.length} left
                </span>

                <button
                  type="button"
                  aria-label="Like profile"
                  onClick={() => void handleSwipe("like")}
                  className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#141416] bg-[#FF3B8B] text-white shadow-[3px_3px_0px_#141416] transition hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  <Heart className="h-7 w-7 fill-current" />
                </button>
              </div>
            </div>
          )}
        </main>
      )}

      {/* Bottom Tab Bar (Home placeholder + Discover) */}
      <nav
        aria-label="Primary navigation"
        className="grid grid-cols-2 border-t-2 border-[#141416] bg-white px-4 py-2"
      >
        <button
          type="button"
          onClick={() => setRootTab("home")}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-xs font-bold transition ${
            rootTab === "home" ? "text-[#141416]" : "text-zinc-400 hover:text-zinc-700"
          }`}
        >
          <Home className="h-5 w-5" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => setRootTab("discover")}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-xs font-bold transition ${
            rootTab === "discover"
              ? "text-[#FF3B8B]"
              : "text-zinc-400 hover:text-zinc-700"
          }`}
        >
          <Compass className="h-5 w-5" />
          <span>Discover</span>
        </button>
      </nav>

      {/* "It's a match!" Overlay */}
      {activeMatch && (
        <MatchModal
          match={activeMatch}
          onKeepSwiping={() => setActiveMatch(null)}
          onViewMatches={() => {
            setActiveMatch(null);
            setDiscoverTab("matches");
          }}
        />
      )}
    </div>
  );
}
