"use client";

import { BookOpen } from "lucide-react";
import ChapterItem from "./ChapterItem";
import type { Chapter, Progress } from "@/lib/types";
import toast from "react-hot-toast";

interface LeftPanelProps {
  chapters: Chapter[];
  progressMap: Record<string, Progress>;
  activeChapterId: string | null;
  onSelectChapter: (chapter: Chapter) => void;
  courseTitle?: string;
}

/**
 * Left navigation panel showing chapter tree with progress indicators.
 */
export default function LeftPanel({
  chapters,
  progressMap,
  activeChapterId,
  onSelectChapter,
  courseTitle,
}: LeftPanelProps) {
  const handleClick = (chapter: Chapter) => {
    const progress = progressMap[chapter.id];
    const isLocked = progress ? progress.is_locked : true;

    if (isLocked) {
      toast.error("Complete the previous chapter first", {
        icon: "🔒",
        duration: 2500,
      });
      return;
    }

    onSelectChapter(chapter);
  };

  return (
    <div className="h-full flex flex-col bg-white border-r border-border">
      {/* Header */}
      <div className="px-4 py-5 border-b border-border">
        <div className="flex items-center gap-2.5 mb-1">
          <BookOpen size={18} className="text-accent-blue shrink-0" />
          <h2 className="text-sm font-bold text-text-primary uppercase tracking-wide">
            Chapters
          </h2>
        </div>
        {courseTitle && (
          <p className="text-xs text-text-muted mt-1 truncate">{courseTitle}</p>
        )}
      </div>

      {/* Chapter list */}
      <nav className="flex-1 overflow-y-auto py-2" aria-label="Chapter navigation">
        {chapters.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <div className="skeleton h-8 w-full mb-2" />
            <div className="skeleton h-8 w-full mb-2" />
            <div className="skeleton h-8 w-full" />
          </div>
        ) : (
          chapters.map((chapter) => (
            <ChapterItem
              key={chapter.id}
              chapter={chapter}
              progress={progressMap[chapter.id]}
              isActive={activeChapterId === chapter.id}
              onClick={() => handleClick(chapter)}
            />
          ))
        )}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-border">
        <p className="text-xs text-text-muted">
          {Object.values(progressMap).filter((p) => p.is_completed).length} /{" "}
          {chapters.length} completed
        </p>
      </div>
    </div>
  );
}
