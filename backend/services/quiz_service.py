"""Quiz service — answer checking and scoring logic."""

from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from models import Question


async def check_answers(
    db: AsyncSession,
    chapter_id: UUID,
    answers: list[dict],
) -> tuple[int, list[dict], list[dict]]:
    """Check user answers against correct answers in the database.

    Args:
        db: Async database session.
        chapter_id: The chapter whose questions to check.
        answers: List of dicts with question_id and selected_option.

    Returns:
        Tuple of (score, questions_with_answers, graded_user_answers).
    """
    question_ids = [a["question_id"] for a in answers]

    result = await db.execute(
        select(Question).where(
            Question.chapter_id == chapter_id,
            Question.id.in_(question_ids),
        )
    )
    questions = {str(q.id): q for q in result.scalars().all()}

    questions_with_answers = []
    graded_answers = []
    correct_count = 0

    for answer in answers:
        qid = str(answer["question_id"])
        question = questions.get(qid)

        if not question:
            continue

        is_correct = answer["selected_option"].lower() == question.correct_option.lower()
        if is_correct:
            correct_count += 1

        questions_with_answers.append({
            "question_id": qid,
            "question_text": question.question_text,
            "correct_option": question.correct_option,
            "explanation": question.explanation or "",
        })

        graded_answers.append({
            "question_id": qid,
            "selected_option": answer["selected_option"],
            "is_correct": is_correct,
        })

    total = len(graded_answers)
    score = int((correct_count / total) * 100) if total > 0 else 0

    return score, questions_with_answers, graded_answers
