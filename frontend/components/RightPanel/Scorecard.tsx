"use client";

import { CheckCircle, XCircle, ArrowRight, RotateCcw } from "lucide-react";
import type { AICoachResponse } from "@/lib/types";

interface ScorecardProps {
  result: AICoachResponse;
  onContinue: () => void;
  onReview: () => void;
}

/**
 * AI Coach result display with score badge, strengths, gaps, and action buttons.
 */
export default function Scorecard({ result, onContinue, onReview }: ScorecardProps) {
  const { score, passed, strengths_summary, gaps_summary } = result;

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      {/* Score Badge */}
      <div className="text-center mb-8">
        <div
          className={`
            inline-flex items-center justify-center w-28 h-28 rounded-full
            border-4 mb-4
            ${passed ? "border-success-green" : "border-danger-red"}
          `}
        >
          <span
            className={`text-4xl font-extrabold ${
              passed ? "text-success-green" : "text-danger-red"
            }`}
          >
            {score}%
          </span>
        </div>
        <h3
          className={`text-xl font-bold ${
            passed ? "text-success-green" : "text-danger-red"
          }`}
        >
          {passed ? "Quiz Passed!" : "Needs Improvement"}
        </h3>
        <p className="text-sm text-text-muted mt-1">
          {passed
            ? "Great work! You can proceed to the next chapter."
            : "You need 80% or higher to unlock the next chapter."}
        </p>
      </div>

      {/* Strengths */}
      <div className="bg-green-50 border border-green-200 rounded-card p-5 mb-4">
        <div className="flex items-center gap-2 mb-2">
          <CheckCircle size={18} className="text-success-green" />
          <h4 className="font-semibold text-success-green">Strengths</h4>
        </div>
        <p className="text-sm text-text-secondary leading-relaxed">
          {strengths_summary}
        </p>
      </div>

      {/* Gaps */}
      <div className="bg-red-50 border border-red-200 rounded-card p-5 mb-8">
        <div className="flex items-center gap-2 mb-2">
          <XCircle size={18} className="text-danger-red" />
          <h4 className="font-semibold text-danger-red">Areas to Improve</h4>
        </div>
        <p className="text-sm text-text-secondary leading-relaxed">
          {gaps_summary}
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        {passed ? (
          <button
            id="continue-next-chapter-btn"
            onClick={onContinue}
            className="flex items-center justify-center gap-2 px-6 py-3 
                       bg-success-green text-white font-semibold rounded-standard
                       hover:bg-green-700 transition-colors duration-200 shadow-sm flex-1"
          >
            <ArrowRight size={18} />
            Continue to Next Chapter
          </button>
        ) : (
          <button
            id="review-weak-topics-btn"
            onClick={onReview}
            className="flex items-center justify-center gap-2 px-6 py-3
                       bg-warning-orange text-white font-semibold rounded-standard
                       hover:bg-orange-600 transition-colors duration-200 shadow-sm flex-1"
          >
            <RotateCcw size={18} />
            Review Weak Topics
          </button>
        )}
      </div>

      {!passed && (
        <p className="text-xs text-text-muted text-center mt-4">
          Review the lesson material for topics you missed, then retake the quiz.
        </p>
      )}
    </div>
  );
}
