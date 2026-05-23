"use client";

import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { RotateCcw } from "lucide-react";
import { getSubtopicById } from "@/lib/api";
import type { Subtopic } from "@/lib/types";
import toast from "react-hot-toast";

interface RemedialViewProps {
  subtopicId: string;
  onRetake: () => void;
}

/**
 * Remedial review content view for failed quizzes.
 * Loads the specific subtopic the student struggled with.
 */
export default function RemedialView({ subtopicId, onRetake }: RemedialViewProps) {
  const [subtopic, setSubtopic] = useState<Subtopic | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getSubtopicById(subtopicId);
        setSubtopic(data);
      } catch {
        toast.error("Failed to load review content");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [subtopicId]);

  if (loading) {
    return (
      <div className="p-8">
        <div className="skeleton h-6 w-1/2 mb-4" />
        <div className="skeleton h-4 w-full mb-3" />
        <div className="skeleton h-4 w-full mb-3" />
        <div className="skeleton h-4 w-5/6 mb-3" />
        <div className="skeleton h-4 w-full mb-3" />
      </div>
    );
  }

  if (!subtopic) {
    return (
      <div className="p-8 text-center text-text-muted">
        <p>Unable to load review content.</p>
        <button
          onClick={onRetake}
          className="mt-4 px-4 py-2 bg-accent-blue text-white rounded-standard"
        >
          Retake Quiz
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      {/* Header banner */}
      <div className="bg-orange-50 border border-orange-200 rounded-card p-4 mb-6">
        <h3 className="font-semibold text-warning-orange text-sm">
          📖 Review Material
        </h3>
        <p className="text-xs text-text-muted mt-1">
          Study this content carefully before retaking the quiz.
        </p>
      </div>

      {/* Remedial content */}
      <article className="prose prose-slate max-w-none mb-8">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {subtopic.content_md}
        </ReactMarkdown>
      </article>

      {/* Retake button */}
      <div className="mt-8 pt-6 border-t border-border">
        <button
          id="retake-quiz-btn"
          onClick={onRetake}
          className="flex items-center gap-2 px-6 py-3 bg-warning-orange text-white
                     font-semibold rounded-standard hover:bg-orange-600
                     transition-colors duration-200 shadow-sm"
        >
          <RotateCcw size={18} />
          Retake Verification Quiz
        </button>
      </div>
    </div>
  );
}
