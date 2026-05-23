"""Pydantic v2 schemas for all API requests and responses."""

from __future__ import annotations
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, Field


# ─── Course ───────────────────────────────────────────────
class CourseBase(BaseModel):
    title: str
    description: str | None = None

class CourseResponse(CourseBase):
    id: UUID
    created_at: datetime | None = None
    chapter_count: int = 0

    model_config = {"from_attributes": True}


# ─── Chapter ──────────────────────────────────────────────
class ChapterBase(BaseModel):
    title: str
    order_index: int

class ChapterResponse(ChapterBase):
    id: UUID
    course_id: UUID
    created_at: datetime | None = None

    model_config = {"from_attributes": True}


# ─── Subtopic ─────────────────────────────────────────────
class SubtopicResponse(BaseModel):
    id: UUID
    chapter_id: UUID
    title: str
    content_md: str
    order_index: int

    model_config = {"from_attributes": True}


# ─── Question ─────────────────────────────────────────────
class QuestionResponse(BaseModel):
    id: UUID
    subtopic_id: UUID
    chapter_id: UUID
    question_text: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    explanation: str | None = None

    model_config = {"from_attributes": True}


# ─── Quiz ─────────────────────────────────────────────────
class QuizAnswer(BaseModel):
    question_id: UUID
    selected_option: str = Field(..., pattern="^[a-d]$")

class QuizSubmission(BaseModel):
    chapter_id: UUID
    user_id: str
    answers: list[QuizAnswer]


# ─── AI Coach ─────────────────────────────────────────────
class AICoachResponse(BaseModel):
    strengths_summary: str
    gaps_summary: str
    remedial_target_id: str | None = None
    score: int = 0
    passed: bool = False


# ─── Progress ─────────────────────────────────────────────
class ProgressResponse(BaseModel):
    id: UUID
    user_id: str
    chapter_id: UUID
    is_completed: bool = False
    is_locked: bool = True
    quiz_score: int | None = None
    attempts: int = 0
    remedial_passed: bool = False
    updated_at: datetime | None = None

    model_config = {"from_attributes": True}

class ProgressUpdate(BaseModel):
    user_id: str
    chapter_id: UUID
    is_completed: bool | None = None
    is_locked: bool | None = None
    quiz_score: int | None = None

class UnlockRequest(BaseModel):
    user_id: str
    chapter_id: UUID
