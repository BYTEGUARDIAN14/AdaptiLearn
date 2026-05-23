/**
 * All backend API call functions — typed and async.
 */

import type {
  Course,
  Chapter,
  Subtopic,
  Question,
  AICoachResponse,
  Progress,
  QuizSubmission,
} from "./types";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    ...options,
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`API Error ${res.status}: ${errorBody}`);
  }

  return res.json();
}

export async function getCourses(): Promise<Course[]> {
  return apiFetch<Course[]>("/courses");
}

export async function getCourse(id: string): Promise<Course> {
  return apiFetch<Course>(`/courses/${id}`);
}

export async function getChapters(courseId: string): Promise<Chapter[]> {
  return apiFetch<Chapter[]>(`/chapters/${courseId}`);
}

export async function getSubtopic(chapterId: string): Promise<Subtopic[]> {
  return apiFetch<Subtopic[]>(`/content/${chapterId}`);
}

export async function getSubtopicById(subtopicId: string): Promise<Subtopic> {
  return apiFetch<Subtopic>(`/content/subtopic/${subtopicId}`);
}

export async function getQuestions(chapterId: string): Promise<Question[]> {
  return apiFetch<Question[]>(`/content/questions/${chapterId}`);
}

export async function submitQuiz(
  data: QuizSubmission
): Promise<AICoachResponse> {
  return apiFetch<AICoachResponse>("/quiz/submit", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getProgress(userId: string): Promise<Progress[]> {
  return apiFetch<Progress[]>(`/progress/${userId}`);
}

export async function unlockChapter(
  userId: string,
  chapterId: string
): Promise<void> {
  await apiFetch("/progress/unlock", {
    method: "POST",
    body: JSON.stringify({ user_id: userId, chapter_id: chapterId }),
  });
}
