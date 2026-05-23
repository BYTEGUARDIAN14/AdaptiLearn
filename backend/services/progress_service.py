"""Progress service — chapter lock/unlock and completion logic."""

from uuid import UUID
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from models import Progress, Chapter


async def get_user_progress(db: AsyncSession, user_id: str) -> list[Progress]:
    """Get all chapter progress records for a user."""
    result = await db.execute(
        select(Progress).where(Progress.user_id == user_id).order_by(Progress.chapter_id)
    )
    return list(result.scalars().all())


async def get_chapter_progress(db: AsyncSession, user_id: str, chapter_id: UUID) -> Progress | None:
    """Get progress for a specific user-chapter combination."""
    result = await db.execute(
        select(Progress).where(
            Progress.user_id == user_id,
            Progress.chapter_id == chapter_id,
        )
    )
    return result.scalar_one_or_none()


async def mark_chapter_completed(
    db: AsyncSession,
    user_id: str,
    chapter_id: UUID,
    score: int,
) -> None:
    """Mark a chapter as completed and record the quiz score."""
    await db.execute(
        update(Progress)
        .where(Progress.user_id == user_id, Progress.chapter_id == chapter_id)
        .values(is_completed=True, quiz_score=score, attempts=Progress.attempts + 1)
    )
    await db.commit()


async def increment_attempts(db: AsyncSession, user_id: str, chapter_id: UUID, score: int) -> None:
    """Increment attempt count and update score for a failed quiz."""
    await db.execute(
        update(Progress)
        .where(Progress.user_id == user_id, Progress.chapter_id == chapter_id)
        .values(quiz_score=score, attempts=Progress.attempts + 1)
    )
    await db.commit()


async def unlock_next_chapter(
    db: AsyncSession,
    user_id: str,
    current_chapter_id: UUID,
) -> UUID | None:
    """Unlock the next chapter in sequence after the current one is completed.

    Returns the ID of the newly unlocked chapter, or None if no next chapter.
    """
    # Get the current chapter to find its course and order
    current = await db.execute(
        select(Chapter).where(Chapter.id == current_chapter_id)
    )
    current_chapter = current.scalar_one_or_none()
    if not current_chapter:
        return None

    # Find the next chapter by order_index
    next_result = await db.execute(
        select(Chapter)
        .where(
            Chapter.course_id == current_chapter.course_id,
            Chapter.order_index == current_chapter.order_index + 1,
        )
    )
    next_chapter = next_result.scalar_one_or_none()
    if not next_chapter:
        return None

    # Unlock the next chapter
    await db.execute(
        update(Progress)
        .where(Progress.user_id == user_id, Progress.chapter_id == next_chapter.id)
        .values(is_locked=False)
    )
    await db.commit()

    return next_chapter.id


async def mark_remedial_passed(db: AsyncSession, user_id: str, chapter_id: UUID) -> None:
    """Mark that the user has passed the remedial review for a chapter."""
    await db.execute(
        update(Progress)
        .where(Progress.user_id == user_id, Progress.chapter_id == chapter_id)
        .values(remedial_passed=True)
    )
    await db.commit()


async def is_chapter_locked(db: AsyncSession, user_id: str, chapter_id: UUID) -> bool:
    """Check if a chapter is locked for a user (backend enforcement)."""
    progress = await get_chapter_progress(db, user_id, chapter_id)
    if not progress:
        return True
    return progress.is_locked
