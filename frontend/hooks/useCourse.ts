"use client";

import { useState, useCallback, useEffect } from "react";
import type { Chapter, Subtopic } from "@/lib/types";
import { getChapters, getSubtopic } from "@/lib/api";
import toast from "react-hot-toast";

/**
 * Hook for loading course chapters and subtopic content.
 */
export function useCourse(courseId: string) {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [currentChapter, setCurrentChapter] = useState<Chapter | null>(null);
  const [subtopics, setSubtopics] = useState<Subtopic[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchChapters = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getChapters(courseId);
      setChapters(data);
      if (data.length > 0 && !currentChapter) {
        setCurrentChapter(data[0]);
      }
    } catch (err) {
      toast.error("Failed to load chapters");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [courseId, currentChapter]);

  const loadChapterContent = useCallback(async (chapterId: string) => {
    setLoading(true);
    try {
      const data = await getSubtopic(chapterId);
      setSubtopics(data);
    } catch (err) {
      toast.error("Failed to load lesson content");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const selectChapter = useCallback(
    (chapter: Chapter) => {
      setCurrentChapter(chapter);
    },
    []
  );

  useEffect(() => {
    if (currentChapter) {
      loadChapterContent(currentChapter.id);
    }
  }, [currentChapter, loadChapterContent]);

  return {
    chapters,
    currentChapter,
    subtopics,
    loading,
    fetchChapters,
    selectChapter,
  };
}
