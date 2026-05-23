/**
 * All TypeScript interfaces for AdaptiLearn.
 */

export interface Course {
  id: string;
  title: string;
  description: string | null;
  created_at: string | null;
  chapter_count: number;
}

export interface Chapter {
  id: string;
  course_id: string;
  title: string;
  order_index: number;
  created_at: string | null;
}

export interface Subtopic {
  id: string;
  chapter_id: string;
  title: string;
  content_md: string;
  order_index: number;
}

export interface Question {
  id: string;
  subtopic_id: string;
  chapter_id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  explanation: string | null;
}

export interface Progress {
  id: string;
  user_id: string;
  chapter_id: string;
  is_completed: boolean;
  is_locked: boolean;
  quiz_score: number | null;
  attempts: number;
  remedial_passed: boolean;
  updated_at: string | null;
}

export interface QuizAnswer {
  question_id: string;
  selected_option: string;
}

export interface QuizSubmission {
  chapter_id: string;
  user_id: string;
  answers: QuizAnswer[];
}

export interface AICoachResponse {
  strengths_summary: string;
  gaps_summary: string;
  remedial_target_id: string | null;
  score: number;
  passed: boolean;
}

export enum WorkspaceState {
  LESSON = "LESSON",
  QUIZ = "QUIZ",
  SCORECARD = "SCORECARD",
  REMEDIAL = "REMEDIAL",
}
