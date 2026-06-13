"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "liftfeed.todayRoutine";

function readRoutineText(): string {
  if (typeof window === "undefined") {
    return "";
  }

  return window.localStorage.getItem(STORAGE_KEY) ?? "";
}

export function useRoutine() {
  const [routineText, setRoutineTextState] = useState("");

  useEffect(() => {
    setRoutineTextState(readRoutineText());
  }, []);

  const setRoutineText = useCallback((next: string) => {
    setRoutineTextState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const clearRoutine = useCallback(() => {
    setRoutineTextState("");
    window.localStorage.removeItem(STORAGE_KEY);
  }, []);

  return {
    routineText,
    setRoutineText,
    clearRoutine
  };
}
