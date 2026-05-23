"""Gemini AI service for evaluating quiz results and generating coaching feedback."""

import os
import json
import google.generativeai as genai
from dotenv import load_dotenv
from schemas import AICoachResponse

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
genai.configure(api_key=GEMINI_API_KEY)

model = genai.GenerativeModel("gemini-2.5-flash")


async def evaluate(
    chapter_title: str,
    questions_with_answers: list[dict],
    user_answers: list[dict],
    fallback_subtopic_id: str | None = None,
) -> AICoachResponse:
    """Call Gemini to evaluate quiz results and return AI coaching feedback.

    Args:
        chapter_title: Title of the chapter the quiz covers.
        questions_with_answers: List of dicts with question_text, correct_option, explanation.
        user_answers: List of dicts with question_id, selected_option, is_correct.
        fallback_subtopic_id: Subtopic ID to use if AI fails to parse or no remedial needed.

    Returns:
        AICoachResponse with strengths, gaps, remedial target, score, and pass status.
    """
    correct_count = sum(1 for a in user_answers if a.get("is_correct"))
    total = len(user_answers)
    score = int((correct_count / total) * 100) if total > 0 else 0
    passed = score >= 80

    quiz_results_text = ""
    for i, (q, a) in enumerate(zip(questions_with_answers, user_answers), 1):
        status = "CORRECT" if a.get("is_correct") else "INCORRECT"
        quiz_results_text += (
            f"\nQuestion {i}: {q['question_text']}\n"
            f"  Correct Answer: {q['correct_option']}\n"
            f"  Student Answer: {a['selected_option']}\n"
            f"  Result: {status}\n"
        )

    prompt = f"""You are an AI learning coach. A student just completed a quiz on "{chapter_title}".

Quiz results:
{quiz_results_text}

Return ONLY a JSON object with no markdown, no backticks:
{{
    "strengths_summary": "short text listing concepts answered correctly",
    "gaps_summary": "short text listing concepts the student missed",
    "remedial_target_id": "{fallback_subtopic_id if not passed else ''}"
}}"""

    try:
        response = model.generate_content(prompt)
        response_text = response.text.strip()

        # Strip any markdown code fences if present
        if response_text.startswith("```"):
            lines = response_text.split("\n")
            lines = [l for l in lines if not l.strip().startswith("```")]
            response_text = "\n".join(lines)

        parsed = json.loads(response_text)

        return AICoachResponse(
            strengths_summary=parsed.get("strengths_summary", "No strengths data available"),
            gaps_summary=parsed.get("gaps_summary", "No gaps data available"),
            remedial_target_id=parsed.get("remedial_target_id", fallback_subtopic_id),
            score=score,
            passed=passed,
        )

    except (json.JSONDecodeError, Exception):
        return AICoachResponse(
            strengths_summary="Unable to parse strengths" if not passed else f"You answered {correct_count}/{total} correctly!",
            gaps_summary="Unable to parse gaps" if not passed else "No significant gaps detected.",
            remedial_target_id=fallback_subtopic_id if not passed else None,
            score=score,
            passed=passed,
        )
