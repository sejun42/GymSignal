"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ListChecks } from "lucide-react";
import { TipCard } from "@/components/feed/TipCard";
import { TipFilterTabs, type FeedFilter } from "@/components/feed/TipFilterTabs";
import { useRoutine } from "@/lib/hooks/useRoutine";
import { useSavedTips } from "@/lib/hooks/useSavedTips";
import { useSourceAnalysis } from "@/lib/hooks/useSourceAnalysis";
import { filterTipsByRoutine } from "@/lib/utils/search";
import type { BodyPart, Creator, Tip } from "@/lib/types";

type TipFeedProps = {
  tips: Tip[];
  creators: Creator[];
};

const bodyFilterIds: BodyPart[] = ["가슴", "등", "어깨", "하체", "팔", "식단"];

function filterByFeedTab(
  tips: Tip[],
  activeFilter: FeedFilter,
  savedIds: string[],
  routineText: string
) {
  if (activeFilter === "전체") {
    return tips;
  }

  if (activeFilter === "저장됨") {
    return tips.filter((tip) => savedIds.includes(tip.id));
  }

  if (activeFilter === "오늘 루틴") {
    return filterTipsByRoutine(tips, routineText);
  }

  if (activeFilter === "세트법") {
    return tips.filter((tip) => tip.category === "세트법" || tip.tipTypes.some((type) => type.includes("세트")));
  }

  if (bodyFilterIds.includes(activeFilter as BodyPart)) {
    return tips.filter((tip) => tip.bodyParts.includes(activeFilter as BodyPart));
  }

  return tips;
}

export function TipFeed({ tips, creators }: TipFeedProps) {
  const [activeFilter, setActiveFilter] = useState<FeedFilter>("전체");
  const { savedIds, isSaved, toggleSaved } = useSavedTips();
  const { routineText } = useRoutine();
  const { generatedTips, generatedCreators } = useSourceAnalysis();
  const allTips = useMemo(() => [...generatedTips, ...tips], [generatedTips, tips]);
  const allCreators = useMemo(
    () => [...generatedCreators, ...creators],
    [generatedCreators, creators]
  );

  const creatorById = useMemo(
    () => new Map(allCreators.map((creator) => [creator.id, creator])),
    [allCreators]
  );

  const filteredTips = useMemo(
    () => filterByFeedTab(allTips, activeFilter, savedIds, routineText),
    [activeFilter, allTips, routineText, savedIds]
  );

  return (
    <section>
      <div className="border-b border-zinc-200 bg-white">
        <div className="px-5 pb-2 pt-4">
          <p className="text-xs font-black uppercase tracking-normal text-lift-green">
            Followed source tips
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-normal">
            긴 운동 영상에서 뽑은 짧은 팁
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            카드마다 원본 출처와 타임스탬프를 남겨둔 AI 추출 피드입니다. 공식 계정 게시물이 아닙니다.
            {generatedTips.length > 0 ? ` 새로 생성된 source 카드 ${generatedTips.length}개가 포함됐습니다.` : ""}
          </p>
        </div>
        <TipFilterTabs
          activeFilter={activeFilter}
          onChange={setActiveFilter}
          savedCount={savedIds.length}
        />
      </div>

      {activeFilter === "오늘 루틴" && routineText.trim().length === 0 ? (
        <div className="mx-5 mt-4 rounded-md border border-dashed border-zinc-300 bg-zinc-50 p-4">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-lift-blue">
              <ListChecks size={20} />
            </span>
            <div>
              <p className="text-sm font-black">오늘 루틴을 먼저 입력하세요</p>
              <p className="mt-1 text-sm leading-6 text-zinc-600">
                운동명이나 부위를 적어두면 관련 팁만 이 탭에 모입니다.
              </p>
              <Link
                href="/routine"
                className="mt-3 inline-flex h-10 items-center rounded-full bg-ink px-4 text-sm font-bold text-white"
              >
                루틴 입력하기
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      <div className="space-y-4 px-4 py-4">
        {filteredTips.map((tip) => (
          <TipCard
            key={tip.id}
            creator={creatorById.get(tip.creatorId)}
            isSaved={isSaved(tip.id)}
            onToggleSaved={toggleSaved}
            tip={tip}
          />
        ))}
      </div>

      {filteredTips.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-base font-black">표시할 팁이 없습니다</p>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            필터를 바꾸거나 루틴/저장 목록을 다시 확인하세요.
          </p>
        </div>
      ) : null}
    </section>
  );
}
