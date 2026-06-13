"use client";

import { TipCard } from "@/components/feed/TipCard";
import type { Creator, Tip } from "@/lib/types";

type SearchResultsProps = {
  tips: Tip[];
  creatorById: Map<string, Creator>;
  isSaved: (tipId: string) => boolean;
  onToggleSaved: (tipId: string) => void;
};

export function SearchResults({ tips, creatorById, isSaved, onToggleSaved }: SearchResultsProps) {
  if (tips.length === 0) {
    return (
      <div className="px-1 py-10 text-center">
        <p className="text-base font-black">검색 결과가 없습니다</p>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          운동명, 부위, 세트법, 자세 큐를 다른 표현으로 입력해보세요.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {tips.map((tip) => (
        <TipCard
          key={tip.id}
          creator={creatorById.get(tip.creatorId)}
          isSaved={isSaved(tip.id)}
          onToggleSaved={onToggleSaved}
          tip={tip}
        />
      ))}
    </div>
  );
}
