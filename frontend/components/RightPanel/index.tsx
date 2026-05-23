"use client";

import { WorkspaceState } from "@/lib/types";
import type { AICoachResponse, Subtopic, Chapter } from "@/lib/types";
import LessonView from "./LessonView";
import QuizEngine from "./QuizEngine";
import Scorecard from "./Scorecard";
import RemedialView from "./RemedialView";

interface RightPanelProps {
  state: WorkspaceState;
  chapter: Chapter | null;
  subtopics: Subtopic[];
  userId: string;
  quizResult: AICoachResponse | null;
  onStartQuiz: () => void;
  onQuizSubmit: (result: AICoachResponse) => void;
  onContinue: () => void;
  onReview: () => void;
  onRetakeQuiz: () => void;
}

/**
 * Workspace canvas controller. Renders correct child based on WorkspaceState.
 */
export default function RightPanel({
  state,
  chapter,
  subtopics,
  userId,
  quizResult,
  onStartQuiz,
  onQuizSubmit,
  onContinue,
  onReview,
  onRetakeQuiz,
}: RightPanelProps) {
  if (!chapter) {
    return (
      <div className="flex items-center justify-center h-full text-text-muted">
        <div className="text-center">
          <p className="text-lg font-medium">Select a chapter to begin</p>
          <p className="text-sm mt-1">Choose a chapter from the left panel</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Chapter header */}
      <div className="px-6 md:px-8 py-4 border-b border-border bg-white sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-accent-blue bg-blue-50 px-2 py-0.5 rounded">
            Chapter {chapter.order_index}
          </span>
          <span className="text-xs text-text-muted">•</span>
          <span className="text-xs text-text-muted capitalize">
            {state.toLowerCase().replace("_", " ")}
          </span>
        </div>
        <h2 className="text-xl font-bold text-text-primary mt-1">{chapter.title}</h2>
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-y-auto">
        {state === WorkspaceState.LESSON && (
          <LessonView subtopics={subtopics} onStartQuiz={onStartQuiz} />
        )}
        {state === WorkspaceState.QUIZ && (
          <QuizEngine
            chapterId={chapter.id}
            userId={userId}
            onSubmit={onQuizSubmit}
          />
        )}
        {state === WorkspaceState.SCORECARD && quizResult && (
          <Scorecard
            result={quizResult}
            onContinue={onContinue}
            onReview={onReview}
          />
        )}
        {state === WorkspaceState.REMEDIAL && quizResult?.remedial_target_id && (
          <RemedialView
            subtopicId={quizResult.remedial_target_id}
            onRetake={onRetakeQuiz}
          />
        )}
      </div>
    </div>
  );
}
