"""Chapters router — GET /chapters/{courseId}."""

from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from database import get_db
from models import Chapter
from schemas import ChapterResponse

router = APIRouter(prefix="/chapters", tags=["chapters"])


@router.get("/{course_id}", response_model=list[ChapterResponse])
async def list_chapters(course_id: UUID, db: AsyncSession = Depends(get_db)):
    """Return all chapters for a course, ordered by order_index."""
    result = await db.execute(
        select(Chapter)
        .where(Chapter.course_id == course_id)
        .order_by(Chapter.order_index)
    )
    chapters = result.scalars().all()

    if not chapters:
        raise HTTPException(status_code=404, detail="No chapters found for this course")

    return [
        ChapterResponse(
            id=ch.id,
            course_id=ch.course_id,
            title=ch.title,
            order_index=ch.order_index,
            created_at=ch.created_at,
        )
        for ch in chapters
    ]
