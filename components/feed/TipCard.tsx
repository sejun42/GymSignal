"use client";

import Image from "next/image";
import Link from "next/link";
import { Bookmark, ChevronRight, Clock3, Sparkles } from "lucide-react";
import { YouTubeOpenButton } from "@/components/tip/YouTubeOpenButton";
import type { Creator, Tip } from "@/lib/types";
import { secondsToTimestamp } from "@/lib/utils/time";

type TipCardProps = {
  tip: Tip;
  creator?: Creator;
  isSaved: boolean;
  onToggleSaved: (tipId: string) => void;
};

export function TipCard({ tip, creator, isSaved, onToggleSaved }: TipCardProps) {
  const timestamp = secondsToTimestamp(tip.startSec);
  const creatorHref = creator?.id.startsWith("source_") ? "/sources" : `/creators/${tip.creatorId}`;

  return (
    <article className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <Link href={creatorHref} className="flex min-w-0 items-center gap-3">
          <Image
            src={creator?.avatarUrl ?? tip.creatorAvatarUrl}
            alt=""
            width={42}
            height={42}
            className="h-10 w-10 shrink-0 rounded-full border border-zinc-200 bg-zinc-100"
            unoptimized
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-black">{tip.creatorName}</span>
            <span className="block truncate text-xs font-semibold text-zinc-500">
              {tip.creatorHandle} · {tip.bodyParts[0]} · {tip.exercises[0]}
            </span>
          </span>
        </Link>

        <button
          type="button"
          onClick={() => onToggleSaved(tip.id)}
          aria-label={isSaved ? "저장 해제" : "저장"}
          aria-pressed={isSaved}
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition ${
            isSaved
              ? "border-lift-green bg-lift-green text-white"
              : "border-zinc-200 bg-white text-zinc-500 hover:border-zinc-400 hover:text-ink"
          }`}
        >
          <Bookmark size={18} fill={isSaved ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex h-7 items-center gap-1 rounded-full bg-emerald-50 px-2.5 text-xs font-black text-lift-green">
          <Sparkles size={13} />
          AI 추출
        </span>
        {tip.visualRequired ? (
          <span className="inline-flex h-7 items-center rounded-full bg-zinc-100 px-2.5 text-xs font-bold text-zinc-700">
            영상 확인 추천
          </span>
        ) : null}
        <span className="inline-flex h-7 items-center gap-1 rounded-full bg-zinc-100 px-2.5 text-xs font-black text-zinc-700">
          <Clock3 size={13} />
          {timestamp}
        </span>
      </div>

      <h2 className="mt-3 text-[17px] font-black leading-6 tracking-normal">{tip.title}</h2>
      <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-700">{tip.shortText}</p>

      <div className="mt-3 flex flex-wrap gap-2">
        {tip.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-bold text-zinc-700">
            #{tag}
          </span>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
        <Link
          href={`/tips/${tip.id}`}
          className="inline-flex h-10 items-center justify-center gap-1 rounded-md bg-ink px-4 text-sm font-bold text-white"
        >
          자세히 보기
          <ChevronRight size={16} />
        </Link>
        <YouTubeOpenButton videoId={tip.videoId} startSec={tip.startSec} label="YouTube 앱으로 보기" variant="icon" />
      </div>
    </article>
  );
}
