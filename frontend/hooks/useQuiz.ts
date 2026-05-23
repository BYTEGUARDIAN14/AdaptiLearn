"use client";

import { useState, useCallback } from "react";
import type { QuizSubmission, AICoachResponse } from "@/lib/types";
import { submitQuiz } from "@/lib/api";
import toast from "react-hot-toast";

/**
 * Hook for quiz submission with loading state and error handling.
 */
export function useQuiz() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitQuizAnswers = useCallback(
    async (submission: QuizSubmission): Promise<AICoachResponse | null> => {
      setLoading(true);
      setError(null);

      let retries = 2;
      while (retries >= 0) {
        try {
          const result = await submitQuiz(submission);
          setLoading(false);
          return result;
        } catch (err) {
          if (retries === 0) {
            const message =
              err instanceof Error ? err.message : "Quiz submission failed";
            setError(message);
            toast.error(message);
            setLoading(false);
            return null;
          }
          retries--;
          await new Promise((r) => setTimeout(r, 1000));
        }
      }

      setLoading(false);
      return null;
    },
    []
  );

  return { submitQuizAnswers, loading, error };
}
