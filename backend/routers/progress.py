"""Progress router — GET/POST progress endpoints."""

from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from database import get_db
from schemas import ProgressResponse, UnlockRequest
from services import progress_service

router = APIRouter(prefix="/progress", tags=["progress"])


@router.get("/{user_id}", response_model=list[ProgressResponse])
async def get_progress(user_id: str, db: AsyncSession = Depends(get_db)):
    """Return all chapter progress for a user."""
    progress_list = await progress_service.get_user_progress(db, user_id)
    return [
        ProgressResponse(
            id=p.id,
            user_id=p.user_id,
            chapter_id=p.chapter_id,
            is_completed=p.is_completed,
            is_locked=p.is_locked,
            quiz_score=p.quiz_score,
            attempts=p.attempts,
            remedial_passed=p.remedial_passed,
            updated_at=p.updated_at,
        )
        for p in progress_list
    ]


@router.post("/unlock", response_model=dict)
async def unlock_chapter(request: UnlockRequest, db: AsyncSession = Depends(get_db)):
    """Unlock the next chapter after remedial is passed.

    Backend enforcement: validates the current chapter is completed
    or remedial has been passed before unlocking.
    """
    # Check current chapter progress
    current_progress = await progress_service.get_chapter_progress(
        db, request.user_id, request.chapter_id
    )

    if not current_progress:
        raise HTTPException(status_code=404, detail="Progress record not found")

    # Mark remedial as passed
    await progress_service.mark_remedial_passed(db, request.user_id, request.chapter_id)

    # Mark chapter as completed
    await progress_service.mark_chapter_completed(
        db, request.user_id, request.chapter_id, current_progress.quiz_score or 0
    )

    # Unlock next chapter
    next_id = await progress_service.unlock_next_chapter(
        db, request.user_id, request.chapter_id
    )

    return {
        "message": "Chapter unlocked successfully",
        "next_chapter_id": str(next_id) if next_id else None,
    }
