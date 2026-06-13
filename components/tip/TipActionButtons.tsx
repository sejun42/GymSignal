"use client";

import { Bookmark } from "lucide-react";
import { TimestampButton } from "@/components/tip/TimestampButton";
import { useSavedTips } from "@/lib/hooks/useSavedTips";
import type { Tip } from "@/lib/types";

type TipActionButtonsProps = {
  tip: Tip;
};

export function TipActionButtons({ tip }: TipActionButtonsProps) {
  const { isSaved, toggleSaved } = useSavedTips();
  const saved = isSaved(tip.id);

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <TimestampButton videoId={tip.videoId} startSec={tip.startSec} label="해당 구간 영상 보기" />
      <TimestampButton videoId={tip.videoId} label="원본 영상 전체 보기" variant="secondary" />
      <button
        type="button"
        onClick={() => toggleSaved(tip.id)}
        aria-pressed={saved}
        className={`inline-flex h-12 items-center justify-center gap-2 rounded-md border px-4 text-sm font-black transition ${
          saved
            ? "border-lift-green bg-lift-green text-white"
            : "border-zinc-200 bg-white text-ink hover:bg-zinc-50"
        }`}
      >
        <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
        {saved ? "저장됨" : "내 루틴에 저장"}
      </button>
    </div>
  );
}
