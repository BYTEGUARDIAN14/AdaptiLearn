"use client";

import { Lock } from "lucide-react";
import ProgressDot from "./ProgressDot";
import type { Chapter, Progress } from "@/lib/types";

interface ChapterItemProps {
  chapter: Chapter;
  progress: Progress | undefined;
  isActive: boolean;
  onClick: () => void;
}

/**
 * Single chapter row in the left navigation panel.
 * Shows lock icon overlay when locked, active highlight with blue border.
 */
export default function ChapterItem({
  chapter,
  progress,
  isActive,
  onClick,
}: ChapterItemProps) {
  const isLocked = progress ? progress.is_locked : true;
  const isCompleted = progress ? progress.is_completed : false;

  const status = isLocked
    ? "locked"
    : isCompleted
    ? "completed"
    : "in-progress";

  return (
    <button
      id={`chapter-item-${chapter.id}`}
      onClick={onClick}
      disabled={false}
      className={`
        w-full text-left px-4 py-3 flex items-center gap-3 
        transition-all duration-200 relative group
        ${
          isActive
            ? "bg-blue-50 border-l-[3px] border-l-accent-blue"
            : "border-l-[3px] border-l-transparent hover:bg-gray-50"
        }
        ${isLocked ? "opacity-60" : "opacity-100"}
      `}
    >
      <ProgressDot status={status} />

      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-medium truncate ${
            isActive ? "text-accent-blue" : "text-text-primary"
          }`}
        >
          {chapter.order_index}. {chapter.title}
        </p>
        {progress?.quiz_score !== null && progress?.quiz_score !== undefined && (
          <p className="text-xs text-text-muted mt-0.5">
            Score: {progress.quiz_score}%
          </p>
        )}
      </div>

      {isLocked && (
        <Lock
          size={14}
          className="text-text-muted shrink-0"
          aria-label="Locked"
        />
      )}
    </button>
  );
}
