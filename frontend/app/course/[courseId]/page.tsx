"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { GraduationCap, ArrowLeft, Menu, X } from "lucide-react";
import { WorkspaceState } from "@/lib/types";
import type { AICoachResponse, Chapter } from "@/lib/types";
import { getCourse } from "@/lib/api";
import { useCourse } from "@/hooks/useCourse";
import { useProgress } from "@/hooks/useProgress";
import LeftPanel from "@/components/LeftPanel";
import RightPanel from "@/components/RightPanel";
import ProgressBar from "@/components/ProgressBar";
import toast from "react-hot-toast";

const DEMO_USER_ID = "demo-user-001";

/**
 * Split-pane workspace page for a course.
 * Left: chapter navigation. Right: lesson/quiz/scorecard/remedial.
 */
export default function CourseWorkspace() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.courseId as string;

  const [courseTitle, setCourseTitle] = useState("");
  const [workspaceState, setWorkspaceState] = useState<WorkspaceState>(WorkspaceState.LESSON);
  const [quizResult, setQuizResult] = useState<AICoachResponse | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { chapters, currentChapter, subtopics, loading: courseLoading, fetchChapters, selectChapter } = useCourse(courseId);
  const { progressMap, loading: progressLoading, fetchProgress, isChapterLocked, isChapterCompleted } = useProgress(DEMO_USER_ID);

  // Load course data
  useEffect(() => {
    async function load() {
      try {
        const course = await getCourse(courseId);
        setCourseTitle(course.title);
      } catch {
        toast.error("Failed to load course");
      }
    }
    load();
    fetchChapters();
    fetchProgress();
  }, [courseId, fetchChapters, fetchProgress]);

  // State machine transitions
  const handleStartQuiz = useCallback(() => {
    setWorkspaceState(WorkspaceState.QUIZ);
  }, []);

  const handleQuizSubmit = useCallback((result: AICoachResponse) => {
    setQuizResult(result);
    setWorkspaceState(WorkspaceState.SCORECARD);
    fetchProgress(); // Refresh progress after quiz
  }, [fetchProgress]);

  const handleContinue = useCallback(() => {
    // Find and navigate to next chapter
    if (!currentChapter) return;
    const nextChapter = chapters.find(
      (ch) => ch.order_index === currentChapter.order_index + 1
    );
    if (nextChapter) {
      selectChapter(nextChapter);
      setWorkspaceState(WorkspaceState.LESSON);
      setQuizResult(null);
    } else {
      toast.success("Congratulations! You have completed all chapters! 🎉");
    }
  }, [currentChapter, chapters, selectChapter]);

  const handleReview = useCallback(() => {
    setWorkspaceState(WorkspaceState.REMEDIAL);
  }, []);

  const handleRetakeQuiz = useCallback(() => {
    setWorkspaceState(WorkspaceState.QUIZ);
  }, []);

  const handleSelectChapter = useCallback(
    (chapter: Chapter) => {
      selectChapter(chapter);
      setWorkspaceState(WorkspaceState.LESSON);
      setQuizResult(null);
      setDrawerOpen(false);
    },
    [selectChapter]
  );

  const completedCount = Object.values(progressMap).filter((p) => p.is_completed).length;

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* Top bar */}
      <header className="h-14 border-b border-border bg-white flex items-center px-4 shrink-0 z-20">
        <div className="flex items-center gap-3 flex-1">
          {/* Mobile menu button */}
          <button
            className="md:hidden p-1.5 hover:bg-gray-100 rounded-standard"
            onClick={() => setDrawerOpen(!drawerOpen)}
            aria-label="Toggle menu"
          >
            {drawerOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors"
          >
            <ArrowLeft size={16} />
            <span className="text-xs font-medium hidden sm:inline">Back</span>
          </button>

          <div className="h-5 w-px bg-border hidden sm:block" />

          <div className="flex items-center gap-2">
            <GraduationCap size={18} className="text-accent-blue" />
            <span className="text-sm font-bold text-text-primary truncate max-w-[200px] sm:max-w-none">
              {courseTitle}
            </span>
          </div>
        </div>

        <div className="w-48 sm:w-64">
          <ProgressBar completed={completedCount} total={chapters.length} />
        </div>
      </header>

      {/* Main workspace */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Mobile drawer overlay */}
        <div
          className={`drawer-overlay md:hidden ${drawerOpen ? "open" : ""}`}
          onClick={() => setDrawerOpen(false)}
        />

        {/* Left panel */}
        <aside
          className={`
            left-panel-drawer md:relative md:transform-none
            w-[280px] shrink-0 bg-white
            ${drawerOpen ? "open" : ""}
          `}
        >
          <LeftPanel
            chapters={chapters}
            progressMap={progressMap}
            activeChapterId={currentChapter?.id || null}
            onSelectChapter={handleSelectChapter}
            courseTitle={courseTitle}
          />
        </aside>

        {/* Right panel */}
        <main className="flex-1 overflow-hidden bg-white">
          <RightPanel
            state={workspaceState}
            chapter={currentChapter}
            subtopics={subtopics}
            userId={DEMO_USER_ID}
            quizResult={quizResult}
            onStartQuiz={handleStartQuiz}
            onQuizSubmit={handleQuizSubmit}
            onContinue={handleContinue}
            onReview={handleReview}
            onRetakeQuiz={handleRetakeQuiz}
          />
        </main>
      </div>
    </div>
  );
}
