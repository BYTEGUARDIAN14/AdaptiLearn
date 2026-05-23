"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BookCheck } from "lucide-react";
import type { Subtopic } from "@/lib/types";

interface LessonViewProps {
  subtopics: Subtopic[];
  onStartQuiz: () => void;
}

/**
 * Renders subtopic markdown content with a "Take Chapter Quiz" button.
 */
export default function LessonView({ subtopics, onStartQuiz }: LessonViewProps) {
  if (subtopics.length === 0) {
    return (
      <div className="p-8">
        <div className="skeleton h-6 w-3/4 mb-4" />
        <div className="skeleton h-4 w-full mb-3" />
        <div className="skeleton h-4 w-full mb-3" />
        <div className="skeleton h-4 w-5/6 mb-3" />
        <div className="skeleton h-4 w-full mb-3" />
        <div className="skeleton h-4 w-2/3" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      {subtopics.map((subtopic) => (
        <article key={subtopic.id} className="prose prose-slate max-w-none mb-8">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {subtopic.content_md}
          </ReactMarkdown>
        </article>
      ))}

      <div className="mt-8 pt-6 border-t border-border">
        <button
          id="start-quiz-btn"
          onClick={onStartQuiz}
          className="flex items-center gap-2 px-6 py-3 bg-accent-blue text-white 
                     font-semibold rounded-standard hover:bg-blue-700 
                     transition-colors duration-200 shadow-sm"
        >
          <BookCheck size={18} />
          Take Chapter Quiz
        </button>
      </div>
    </div>
  );
}
