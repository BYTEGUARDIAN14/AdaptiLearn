"use client";

import { useState, useEffect } from "react";
import { getQuestions } from "@/lib/api";
import type { Question, QuizAnswer, AICoachResponse } from "@/lib/types";
import { useQuiz } from "@/hooks/useQuiz";
import toast from "react-hot-toast";

interface QuizEngineProps {
  chapterId: string;
  userId: string;
  onSubmit: (result: AICoachResponse) => void;
}

/**
 * 3-question quiz form with radio button groups and submit button.
 */
export default function QuizEngine({ chapterId, userId, onSubmit }: QuizEngineProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const { submitQuizAnswers, loading: submitting } = useQuiz();

  useEffect(() => {
    async function load() {
      setLoadingQuestions(true);
      try {
        const data = await getQuestions(chapterId);
        setQuestions(data);
        setAnswers({});
      } catch {
        toast.error("Failed to load quiz questions");
      } finally {
        setLoadingQuestions(false);
      }
    }
    load();
  }, [chapterId]);

  const handleSelect = (questionId: string, option: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const allAnswered = questions.length > 0 && questions.every((q) => answers[q.id]);

  const handleSubmit = async () => {
    const quizAnswers: QuizAnswer[] = questions.map((q) => ({
      question_id: q.id,
      selected_option: answers[q.id],
    }));

    const result = await submitQuizAnswers({
      chapter_id: chapterId,
      user_id: userId,
      answers: quizAnswers,
    });

    if (result) {
      onSubmit(result);
    }
  };

  if (loadingQuestions) {
    return (
      <div className="p-8 space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i}>
            <div className="skeleton h-5 w-3/4 mb-4" />
            <div className="skeleton h-10 w-full mb-2" />
            <div className="skeleton h-10 w-full mb-2" />
            <div className="skeleton h-10 w-full mb-2" />
            <div className="skeleton h-10 w-full" />
          </div>
        ))}
      </div>
    );
  }

  const optionLabels = ["a", "b", "c", "d"] as const;
  const optionKeys = ["option_a", "option_b", "option_c", "option_d"] as const;

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-text-primary">Chapter Quiz</h3>
        <p className="text-sm text-text-muted mt-1">
          Answer all {questions.length} questions to continue. You need 80% or higher to pass.
        </p>
      </div>

      <div className="space-y-8">
        {questions.map((question, qIndex) => (
          <div
            key={question.id}
            id={`question-${qIndex + 1}`}
            className="bg-surface rounded-card p-5 border border-border"
          >
            <p className="font-semibold text-text-primary mb-4">
              <span className="text-accent-blue mr-2">Q{qIndex + 1}.</span>
              {question.question_text}
            </p>

            <div className="space-y-2">
              {optionLabels.map((label, i) => {
                const optionText = question[optionKeys[i]];
                const isSelected = answers[question.id] === label;

                return (
                  <label
                    key={label}
                    className={`
                      flex items-center gap-3 p-3 rounded-standard border cursor-pointer
                      transition-all duration-150
                      ${
                        isSelected
                          ? "border-accent-blue bg-blue-50 ring-1 ring-accent-blue"
                          : "border-border hover:border-gray-300 hover:bg-gray-50"
                      }
                    `}
                  >
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={label}
                      checked={isSelected}
                      onChange={() => handleSelect(question.id, label)}
                      className="w-4 h-4 text-accent-blue focus:ring-accent-blue"
                    />
                    <span className="text-sm text-text-secondary">
                      <span className="font-medium text-text-primary uppercase mr-1.5">
                        {label}.
                      </span>
                      {optionText}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 pt-6 border-t border-border">
        <button
          id="submit-quiz-btn"
          onClick={handleSubmit}
          disabled={!allAnswered || submitting}
          className={`
            flex items-center justify-center gap-2 px-8 py-3 rounded-standard
            font-semibold text-white transition-all duration-200 shadow-sm min-w-[180px]
            ${
              allAnswered && !submitting
                ? "bg-accent-blue hover:bg-blue-700 cursor-pointer"
                : "bg-gray-300 cursor-not-allowed"
            }
          `}
        >
          {submitting ? (
            <>
              <span className="spinner" />
              Evaluating...
            </>
          ) : (
            "Submit Quiz"
          )}
        </button>
      </div>
    </div>
  );
}
