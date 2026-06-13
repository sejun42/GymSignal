"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "liftfeed.savedTips";

function readSavedIds(): string[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function writeSavedIds(ids: string[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export function useSavedTips() {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const savedIdSet = useMemo(() => new Set(savedIds), [savedIds]);

  useEffect(() => {
    setSavedIds(readSavedIds());
  }, []);

  const toggleSaved = useCallback((tipId: string) => {
    setSavedIds((current) => {
      const next = current.includes(tipId)
        ? current.filter((id) => id !== tipId)
        : [...current, tipId];

      writeSavedIds(next);
      return next;
    });
  }, []);

  const isSaved = useCallback((tipId: string) => savedIdSet.has(tipId), [savedIdSet]);

  return {
    savedIds,
    isSaved,
    toggleSaved
  };
}
