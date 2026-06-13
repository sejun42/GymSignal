"use client";

import { useMemo } from "react";
import { TipCard } from "@/components/feed/TipCard";
import { useSavedTips } from "@/lib/hooks/useSavedTips";
import type { Creator, Tip } from "@/lib/types";

type CreatorTipFeedProps = {
  creator: Creator;
  tips: Tip[];
};

export function CreatorTipFeed({ creator, tips }: CreatorTipFeedProps) {
  const { isSaved, toggleSaved } = useSavedTips();
  const sortedTips = useMemo(
    () => [...tips].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [tips]
  );

  return (
    <section className="space-y-4 px-4 py-4">
      {sortedTips.map((tip) => (
        <TipCard
          key={tip.id}
          creator={creator}
          isSaved={isSaved(tip.id)}
          onToggleSaved={toggleSaved}
          tip={tip}
        />
      ))}
    </section>
  );
}
