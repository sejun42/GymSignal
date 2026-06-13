"use client";

import { useMemo, useState } from "react";
import { FilterChips } from "@/components/search/FilterChips";
import { SearchBar } from "@/components/search/SearchBar";
import { SearchResults } from "@/components/search/SearchResults";
import { useSavedTips } from "@/lib/hooks/useSavedTips";
import { useSourceAnalysis } from "@/lib/hooks/useSourceAnalysis";
import { searchTips } from "@/lib/utils/search";
import type { Creator, Tip } from "@/lib/types";

type SearchExperienceProps = {
  tips: Tip[];
  creators: Creator[];
};

const suggestions = ["인클라인", "상부가슴", "렛풀다운", "사레레", "탑세트", "핵스쿼트", "레그컬", "견갑"];

export function SearchExperience({ tips, creators }: SearchExperienceProps) {
  const [query, setQuery] = useState("");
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
  const results = useMemo(() => searchTips(allTips, query), [allTips, query]);

  return (
    <section>
      <div className="border-b border-zinc-200 px-5 py-5">
        <p className="text-xs font-black uppercase tracking-normal text-lift-green">Search tips</p>
        <h1 className="mt-1 text-2xl font-black tracking-normal">운동명과 큐로 찾기</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          동의어 사전을 포함해 팁 본문, 부위, 운동명, 태그를 함께 검색합니다.
        </p>
      </div>
      <div className="space-y-3 px-5 py-4">
        <SearchBar value={query} onChange={setQuery} />
        <FilterChips chips={suggestions} onSelect={setQuery} />
      </div>
      <div className="px-4 pb-5">
        <div className="mb-3 px-1 text-sm font-bold text-zinc-500">
          {query.trim() ? `${results.length}개 결과` : "전체 팁"}
        </div>
        <SearchResults
          creatorById={creatorById}
          isSaved={isSaved}
          onToggleSaved={toggleSaved}
          tips={results}
        />
      </div>
    </section>
  );
}
