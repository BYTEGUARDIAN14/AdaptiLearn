"""AI Coach router — POST /ai/evaluate."""

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from database import get_db
from models import Subtopic
from schemas import AICoachResponse
from services import ai_service

router = APIRouter(prefix="/ai", tags=["ai"])


@router.post("/evaluate", response_model=AICoachResponse)
async def evaluate_performance(
    chapter_title: str,
    questions_with_answers: list[dict],
    user_answers: list[dict],
    chapter_id: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    """Direct AI evaluation endpoint (used internally or for testing)."""
    fallback_subtopic_id = None
    if chapter_id:
        result = await db.execute(
            select(Subtopic).where(Subtopic.chapter_id == chapter_id).limit(1)
        )
        subtopic = result.scalar_one_or_none()
        if subtopic:
            fallback_subtopic_id = str(subtopic.id)

    return await ai_service.evaluate(
        chapter_title=chapter_title,
        questions_with_answers=questions_with_answers,
        user_answers=user_answers,
        fallback_subtopic_id=fallback_subtopic_id,
    )
