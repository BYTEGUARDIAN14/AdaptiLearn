"""Courses router — GET /courses, GET /courses/{id}."""

from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from database import get_db
from models import Course, Chapter
from schemas import CourseResponse

router = APIRouter(prefix="/courses", tags=["courses"])


@router.get("", response_model=list[CourseResponse])
async def list_courses(db: AsyncSession = Depends(get_db)):
    """Return all courses with chapter counts."""
    result = await db.execute(select(Course))
    courses = result.scalars().all()

    response = []
    for course in courses:
        count_result = await db.execute(
            select(func.count(Chapter.id)).where(Chapter.course_id == course.id)
        )
        chapter_count = count_result.scalar() or 0
        response.append(
            CourseResponse(
                id=course.id,
                title=course.title,
                description=course.description,
                created_at=course.created_at,
                chapter_count=chapter_count,
            )
        )

    return response


@router.get("/{course_id}", response_model=CourseResponse)
async def get_course(course_id: UUID, db: AsyncSession = Depends(get_db)):
    """Return a single course by ID."""
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()

    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    count_result = await db.execute(
        select(func.count(Chapter.id)).where(Chapter.course_id == course.id)
    )
    chapter_count = count_result.scalar() or 0

    return CourseResponse(
        id=course.id,
        title=course.title,
        description=course.description,
        created_at=course.created_at,
        chapter_count=chapter_count,
    )
