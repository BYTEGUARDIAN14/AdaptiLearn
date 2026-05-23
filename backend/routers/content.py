"""Content router — GET /content/{chapterId}, GET /content/subtopic/{subtopicId}."""

from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from database import get_db
from models import Subtopic, Question
from schemas import SubtopicResponse, QuestionResponse

router = APIRouter(prefix="/content", tags=["content"])


@router.get("/{chapter_id}", response_model=list[SubtopicResponse])
async def get_chapter_content(chapter_id: UUID, db: AsyncSession = Depends(get_db)):
    """Return all subtopics (lesson content) for a chapter."""
    result = await db.execute(
        select(Subtopic)
        .where(Subtopic.chapter_id == chapter_id)
        .order_by(Subtopic.order_index)
    )
    subtopics = result.scalars().all()

    if not subtopics:
        raise HTTPException(status_code=404, detail="No content found for this chapter")

    return [
        SubtopicResponse(
            id=s.id,
            chapter_id=s.chapter_id,
            title=s.title,
            content_md=s.content_md,
            order_index=s.order_index,
        )
        for s in subtopics
    ]


@router.get("/subtopic/{subtopic_id}", response_model=SubtopicResponse)
async def get_subtopic(subtopic_id: UUID, db: AsyncSession = Depends(get_db)):
    """Return a single subtopic by ID (used for remedial content)."""
    result = await db.execute(select(Subtopic).where(Subtopic.id == subtopic_id))
    subtopic = result.scalar_one_or_none()

    if not subtopic:
        raise HTTPException(status_code=404, detail="Subtopic not found")

    return SubtopicResponse(
        id=subtopic.id,
        chapter_id=subtopic.chapter_id,
        title=subtopic.title,
        content_md=subtopic.content_md,
        order_index=subtopic.order_index,
    )


@router.get("/questions/{chapter_id}", response_model=list[QuestionResponse])
async def get_questions(chapter_id: UUID, db: AsyncSession = Depends(get_db)):
    """Return all questions for a chapter quiz."""
    result = await db.execute(
        select(Question).where(Question.chapter_id == chapter_id)
    )
    questions = result.scalars().all()

    if not questions:
        raise HTTPException(status_code=404, detail="No questions found for this chapter")

    return [
        QuestionResponse(
            id=q.id,
            subtopic_id=q.subtopic_id,
            chapter_id=q.chapter_id,
            question_text=q.question_text,
            option_a=q.option_a,
            option_b=q.option_b,
            option_c=q.option_c,
            option_d=q.option_d,
            explanation=q.explanation,
        )
        for q in questions
    ]
