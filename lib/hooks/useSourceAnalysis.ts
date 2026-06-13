"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { SourceAnalysisResult, TrackedSource } from "@/lib/sources/types";
import type { Creator, Tip } from "@/lib/types";

const SOURCES_KEY = "liftfeed.trackedSources";
const GENERATED_TIPS_KEY = "liftfeed.generatedTips";
const GENERATED_CREATORS_KEY = "liftfeed.generatedCreators";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function upsertById<T extends { id: string }>(items: T[], nextItems: T[]) {
  const byId = new Map(items.map((item) => [item.id, item]));
  nextItems.forEach((item) => byId.set(item.id, item));
  return Array.from(byId.values());
}

export function useSourceAnalysis() {
  const [sources, setSources] = useState<TrackedSource[]>([]);
  const [generatedTips, setGeneratedTips] = useState<Tip[]>([]);
  const [generatedCreators, setGeneratedCreators] = useState<Creator[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSources(readJson<TrackedSource[]>(SOURCES_KEY, []));
    setGeneratedTips(readJson<Tip[]>(GENERATED_TIPS_KEY, []));
    setGeneratedCreators(readJson<Creator[]>(GENERATED_CREATORS_KEY, []));
    setIsLoaded(true);
  }, []);

  const analyzeSource = useCallback(async (input: string): Promise<SourceAnalysisResult | null> => {
    setError(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch(`/api/youtube/analyze-source?url=${encodeURIComponent(input)}`);
      const data = (await response.json()) as SourceAnalysisResult & { error?: string };

      if (!response.ok || data.error) {
        throw new Error(data.error ?? "채널 자막 분석 요청에 실패했습니다.");
      }

      const analysis = data;

      setSources((current) => {
        const next = upsertById(current, [analysis.source]);
        writeJson(SOURCES_KEY, next);
        return next;
      });

      setGeneratedCreators((current) => {
        const next = upsertById(current, [analysis.creator]);
        writeJson(GENERATED_CREATORS_KEY, next);
        return next;
      });

      setGeneratedTips((current) => {
        const withoutCurrentSource = current.filter((tip) => tip.creatorId !== analysis.source.id);
        const next = upsertById(withoutCurrentSource, analysis.tips).sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        );
        writeJson(GENERATED_TIPS_KEY, next);
        return next;
      });

      return analysis;
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "알 수 없는 오류가 발생했습니다.");
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const clearGenerated = useCallback(() => {
    setSources([]);
    setGeneratedTips([]);
    setGeneratedCreators([]);
    window.localStorage.removeItem(SOURCES_KEY);
    window.localStorage.removeItem(GENERATED_TIPS_KEY);
    window.localStorage.removeItem(GENERATED_CREATORS_KEY);
  }, []);

  const summary = useMemo(
    () => ({
      sourceCount: sources.length,
      tipCount: generatedTips.length,
      videoCount: sources.reduce((total, source) => total + source.recentVideos.length, 0)
    }),
    [generatedTips.length, sources]
  );

  return {
    sources,
    generatedTips,
    generatedCreators,
    summary,
    isLoaded,
    isAnalyzing,
    error,
    analyzeSource,
    clearGenerated
  };
}
