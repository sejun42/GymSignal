import type { Tip } from "@/lib/types";

export const exerciseSynonyms: Record<string, string[]> = {
  상부가슴: ["윗가슴", "쇄골지", "인클라인", "인클라인 프레스", "인클덤프", "로우투하이 플라이"],
  "인클라인 덤벨프레스": ["인덤프", "인클 덤벨", "윗가슴 덤벨프레스", "상부가슴 덤벨프레스"],
  렛풀다운: ["랫풀다운", "lat pulldown", "풀다운"],
  사이드레터럴레이즈: ["사레레", "측면 레이즈", "덤벨 사레레", "케이블 사레레"],
  핵스쿼트: ["핵스퀏", "hack squat"],
  레그컬: ["라잉 레그컬", "시티드 레그컬", "햄스트링 컬"],
  탑세트: ["top set", "백오프", "back off", "운동강도"],
  견갑: ["견갑세팅", "날개뼈", "숄더패킹"]
};

export function normalizeSearchText(value: string): string {
  return value.toLowerCase().replace(/\s+/g, "");
}

export function expandQuery(query: string): string[] {
  const normalizedQuery = normalizeSearchText(query.trim());

  if (!normalizedQuery) {
    return [];
  }

  const terms = new Set<string>([normalizedQuery]);

  Object.entries(exerciseSynonyms).forEach(([key, values]) => {
    const normalizedKey = normalizeSearchText(key);
    const normalizedValues = values.map(normalizeSearchText);
    const isRelated =
      normalizedKey.includes(normalizedQuery) ||
      normalizedQuery.includes(normalizedKey) ||
      normalizedValues.some(
        (value) => value.includes(normalizedQuery) || normalizedQuery.includes(value)
      );

    if (isRelated) {
      terms.add(normalizedKey);
      normalizedValues.forEach((value) => terms.add(value));
    }
  });

  return Array.from(terms);
}

export function tipSearchText(tip: Tip): string {
  return normalizeSearchText(
    [
      tip.title,
      tip.shortText,
      tip.detailSummary,
      tip.category,
      tip.bodyParts.join(" "),
      tip.exercises.join(" "),
      tip.tipTypes.join(" "),
      tip.tags.join(" "),
      tip.creatorName,
      tip.creatorHandle,
      tip.videoTitle
    ].join(" ")
  );
}

export function searchTips(tips: Tip[], query: string): Tip[] {
  const terms = expandQuery(query);

  if (terms.length === 0) {
    return tips;
  }

  return tips.filter((tip) => {
    const haystack = tipSearchText(tip);
    return terms.some((term) => haystack.includes(term));
  });
}

export function splitRoutineKeywords(routineText: string): string[] {
  return routineText
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function filterTipsByRoutine(tips: Tip[], routineText: string): Tip[] {
  const keywords = splitRoutineKeywords(routineText);

  if (keywords.length === 0) {
    return [];
  }

  const expanded = keywords.flatMap(expandQuery);

  return tips.filter((tip) => {
    const haystack = tipSearchText(tip);
    return expanded.some((term) => haystack.includes(term));
  });
}
