"use client";

import { useState, useCallback } from "react";
import type { Progress } from "@/lib/types";
import { getProgress } from "@/lib/api";
import toast from "react-hot-toast";

/**
 * Hook for managing user progress state across chapters.
 */
export function useProgress(userId: string) {
  const [progressMap, setProgressMap] = useState<Record<string, Progress>>({});
  const [loading, setLoading] = useState(false);

  const fetchProgress = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getProgress(userId);
      const map: Record<string, Progress> = {};
      data.forEach((p) => {
        map[p.chapter_id] = p;
      });
      setProgressMap(map);
    } catch (err) {
      toast.error("Failed to load progress");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const updateProgressLocal = useCallback(
    (chapterId: string, updates: Partial<Progress>) => {
      setProgressMap((prev) => ({
        ...prev,
        [chapterId]: { ...prev[chapterId], ...updates },
      }));
    },
    []
  );

  const isChapterLocked = useCallback(
    (chapterId: string): boolean => {
      const p = progressMap[chapterId];
      return p ? p.is_locked : true;
    },
    [progressMap]
  );

  const isChapterCompleted = useCallback(
    (chapterId: string): boolean => {
      const p = progressMap[chapterId];
      return p ? p.is_completed : false;
    },
    [progressMap]
  );

  const getChapterProgress = useCallback(
    (chapterId: string): Progress | undefined => {
      return progressMap[chapterId];
    },
    [progressMap]
  );

  return {
    progressMap,
    loading,
    fetchProgress,
    updateProgressLocal,
    isChapterLocked,
    isChapterCompleted,
    getChapterProgress,
  };
}
