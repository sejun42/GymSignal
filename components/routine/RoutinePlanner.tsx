"use client";

import { useMemo } from "react";
import { Trash2 } from "lucide-react";
import { TipCard } from "@/components/feed/TipCard";
import { useRoutine } from "@/lib/hooks/useRoutine";
import { useSavedTips } from "@/lib/hooks/useSavedTips";
import { useSourceAnalysis } from "@/lib/hooks/useSourceAnalysis";
import { filterTipsByRoutine, splitRoutineKeywords } from "@/lib/utils/search";
import type { Creator, Tip } from "@/lib/types";

type RoutinePlannerProps = {
  tips: Tip[];
  creators: Creator[];
};

const examples = ["팩덱플라이", "인클라인 덤벨프레스", "렛풀다운", "핵스쿼트", "삼두", "탑세트"];

export function RoutinePlanner({ tips, creators }: RoutinePlannerProps) {
  const { routineText, setRoutineText, clearRoutine } = useRoutine();
  const { isSaved, toggleSaved } = useSavedTips();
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
  const matchedTips = useMemo(() => filterTipsByRoutine(allTips, routineText), [allTips, routineText]);
  const keywords = splitRoutineKeywords(routineText);

  function addExample(example: string) {
    const next = routineText.trim().length > 0 ? `${routineText.trim()}\n${example}` : example;
    setRoutineText(next);
  }

  return (
    <section>
      <div className="border-b border-zinc-200 px-5 py-5">
        <p className="text-xs font-black uppercase tracking-normal text-lift-green">Today routine</p>
        <h1 className="mt-1 text-2xl font-black tracking-normal">오늘 루틴 기반 추천</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          오늘 할 운동을 줄마다 입력하면 관련 팁만 모아 보여줍니다.
        </p>
      </div>

      <div className="space-y-4 px-5 py-4">
        <textarea
          value={routineText}
          onChange={(event) => setRoutineText(event.target.value)}
          placeholder={"팩덱플라이\n인클라인 덤벨프레스\n케이블 크로스오버\n삼두"}
          className="min-h-40 w-full resize-y rounded-md border border-zinc-200 bg-white p-4 text-sm font-semibold leading-6 text-ink outline-none focus:border-ink"
        />

        <div className="scrollbar-none flex gap-2 overflow-x-auto">
          {examples.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => addExample(example)}
              className="h-9 shrink-0 rounded-full border border-zinc-200 bg-white px-4 text-sm font-bold text-zinc-700 hover:border-zinc-400 hover:text-ink"
            >
              {example}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between rounded-md bg-zinc-50 px-4 py-3">
          <p className="text-sm font-bold text-zinc-600">
            {keywords.length > 0 ? `${keywords.length}개 키워드 · ${matchedTips.length}개 팁` : "루틴 키워드 없음"}
          </p>
          <button
            type="button"
            onClick={clearRoutine}
            className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm font-bold text-zinc-500 hover:bg-white hover:text-lift-red"
          >
            <Trash2 size={15} />
            지우기
          </button>
        </div>
      </div>

      <div className="space-y-4 px-4 pb-5">
        {matchedTips.map((tip) => (
          <TipCard
            key={tip.id}
            creator={creatorById.get(tip.creatorId)}
            isSaved={isSaved(tip.id)}
            onToggleSaved={toggleSaved}
            tip={tip}
          />
        ))}
      </div>

      {routineText.trim().length > 0 && matchedTips.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <p className="text-base font-black">루틴과 연결된 팁이 없습니다</p>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            운동명을 조금 더 넓게 적거나 검색 탭에서 찾아보세요.
          </p>
        </div>
      ) : null}
    </section>
  );
}
