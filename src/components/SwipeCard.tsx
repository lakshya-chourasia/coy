"use client";

import React, { useRef, useState } from "react";
import { MapPin } from "lucide-react";
import type { PublicProfile, SwipeAction } from "@/lib/types";

interface SwipeCardProps {
  profile: PublicProfile;
  isTop: boolean;
  exitingDirection: SwipeAction | null;
  onSwipe: (action: SwipeAction) => void;
}

const SWIPE_THRESHOLD_PX = 105;

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function SwipeCard({
  profile,
  isTop,
  exitingDirection,
  onSwipe,
}: SwipeCardProps) {
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [imgError, setImgError] = useState(false);

  const startRef = useRef<{ x: number; y: number } | null>(null);
  const pointerIdRef = useRef<number | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isTop || exitingDirection) return;
    if ((e.target as HTMLElement).closest("button")) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    pointerIdRef.current = e.pointerId;
    startRef.current = { x: e.clientX, y: e.clientY };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !startRef.current || pointerIdRef.current !== e.pointerId) {
      return;
    }
    const dx = e.clientX - startRef.current.x;
    const dy = (e.clientY - startRef.current.y) * 0.35;
    setDragOffset({ x: dx, y: dy });
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || pointerIdRef.current !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const dx = dragOffset.x;
    setIsDragging(false);
    startRef.current = null;
    pointerIdRef.current = null;

    if (dx > SWIPE_THRESHOLD_PX) {
      onSwipe("like");
    } else if (dx < -SWIPE_THRESHOLD_PX) {
      onSwipe("pass");
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  };

  let transformStyle = "translate3d(0px, 0px, 0px) rotate(0deg) scale(1)";
  let opacity = 1;

  if (!isTop) {
    transformStyle = "translate3d(0px, 10px, 0px) scale(0.95)";
    opacity = 0.85;
  } else if (exitingDirection === "like") {
    transformStyle = "translate3d(460px, -24px, 0px) rotate(18deg)";
    opacity = 0;
  } else if (exitingDirection === "pass") {
    transformStyle = "translate3d(-460px, -24px, 0px) rotate(-18deg)";
    opacity = 0;
  } else if (dragOffset.x !== 0 || dragOffset.y !== 0) {
    const rotate = dragOffset.x * 0.055;
    transformStyle = `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0px) rotate(${rotate}deg)`;
  }

  const likeBadgeOpacity =
    exitingDirection === "like"
      ? 1
      : Math.min(Math.max(dragOffset.x / SWIPE_THRESHOLD_PX, 0), 1);
  const nopeBadgeOpacity =
    exitingDirection === "pass"
      ? 1
      : Math.min(Math.max(-dragOffset.x / SWIPE_THRESHOLD_PX, 0), 1);

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      style={{
        transform: transformStyle,
        opacity,
        transition: isDragging
          ? "none"
          : "transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease",
        touchAction: "none",
      }}
      className={`absolute inset-0 select-none rounded-3xl overflow-hidden bg-white border-2 border-[#141416] shadow-[4px_4px_0px_#141416] ${
        isTop ? "z-20 cursor-grab active:cursor-grabbing" : "z-10 pointer-events-none"
      }`}
    >
      <div className="relative h-full w-full">
        {!imgError ? (
          <img
            src={profile.photo}
            alt={profile.name}
            draggable={false}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-[#FFE14D] flex items-center justify-center">
            <span className="text-6xl font-black tracking-tight text-[#141416]">
              {getInitials(profile.name)}
            </span>
          </div>
        )}

        {/* Bottom gradient scrim for crisp white text */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-[#141416]/45 to-transparent" />

        {/* LIKE stamp */}
        <div
          style={{ opacity: likeBadgeOpacity }}
          className="pointer-events-none absolute top-7 left-6 -rotate-12 rounded-2xl border-2 border-[#141416] bg-[#0E8F48] px-4 py-1 text-2xl font-black tracking-widest text-white shadow-[3px_3px_0px_#141416]"
        >
          LIKE
        </div>

        {/* PASS stamp */}
        <div
          style={{ opacity: nopeBadgeOpacity }}
          className="pointer-events-none absolute top-7 right-6 rotate-12 rounded-2xl border-2 border-[#141416] bg-[#FF3B8B] px-4 py-1 text-2xl font-black tracking-widest text-white shadow-[3px_3px_0px_#141416]"
        >
          PASS
        </div>

        {/* Profile details */}
        <div className="absolute inset-x-0 bottom-0 p-5 space-y-2.5">
          <div>
            <div className="flex items-baseline gap-2">
              <h2 className="text-2xl font-extrabold text-white tracking-tight">
                {profile.name}
              </h2>
              <span className="text-xl font-semibold text-[#FFE14D]">
                {profile.age}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-sm font-medium text-zinc-200">
              <MapPin className="h-3.5 w-3.5 text-[#FF3B8B] shrink-0" />
              <span>{profile.location}</span>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-zinc-100 line-clamp-3">
            {profile.bio}
          </p>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {profile.interests.map((interest) => (
              <span
                key={interest}
                className="rounded-full bg-[#FFE14D] px-2.5 py-0.5 text-xs font-bold text-[#141416] border border-[#141416]"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
