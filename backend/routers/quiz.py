"""Quiz router — POST /quiz/submit."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from database import get_db
from models import Chapter, Subtopic
from schemas import QuizSubmission, AICoachResponse
from services import quiz_service, ai_service, progress_service

router = APIRouter(prefix="/quiz", tags=["quiz"])


@router.post("/submit", response_model=AICoachResponse)
async def submit_quiz(submission: QuizSubmission, db: AsyncSession = Depends(get_db)):
    """Submit quiz answers and receive AI coaching feedback.

    Flow:
    1. Validate chapter exists
    2. Check answers against DB
    3. Call AI coach for evaluation
    4. If score >= 80: mark chapter complete, unlock next
    5. If score < 80: mark as needing remedial
    6. Return AI coach response
    """
    # Validate chapter exists
    chapter_result = await db.execute(
        select(Chapter).where(Chapter.id == submission.chapter_id)
    )
    chapter = chapter_result.scalar_one_or_none()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")

    # Backend enforcement: check if chapter is locked
    is_locked = await progress_service.is_chapter_locked(
        db, submission.user_id, submission.chapter_id
    )
    if is_locked:
        raise HTTPException(status_code=403, detail="Chapter is locked. Complete previous chapters first.")

    # Check answers
    answers_dicts = [
        {"question_id": str(a.question_id), "selected_option": a.selected_option}
        for a in submission.answers
    ]

    score, questions_with_answers, graded_answers = await quiz_service.check_answers(
        db, submission.chapter_id, answers_dicts
    )

    # Get fallback subtopic ID for remedial targeting
    subtopic_result = await db.execute(
        select(Subtopic).where(Subtopic.chapter_id == submission.chapter_id).limit(1)
    )
    subtopic = subtopic_result.scalar_one_or_none()
    fallback_subtopic_id = str(subtopic.id) if subtopic else None

    # Call AI coach
    ai_response = await ai_service.evaluate(
        chapter_title=chapter.title,
        questions_with_answers=questions_with_answers,
        user_answers=graded_answers,
        fallback_subtopic_id=fallback_subtopic_id,
    )

    # Update progress based on score
    if ai_response.passed:
        await progress_service.mark_chapter_completed(
            db, submission.user_id, submission.chapter_id, score
        )
        await progress_service.unlock_next_chapter(
            db, submission.user_id, submission.chapter_id
        )
    else:
        await progress_service.increment_attempts(
            db, submission.user_id, submission.chapter_id, score
        )

    return ai_response
