import json
import os
from typing import Dict, List, Literal, TypedDict

import httpx

from .topics import TopicSpec

StanceType = Literal["agree", "disagree", "nuanced"]


class FeedbackCard(TypedDict):
    strengths: str
    blind_spots: str
    takeaway: str


def _extract_snippet(text: str, max_len: int = 48) -> str:
    cleaned = " ".join(text.strip().split())
    if len(cleaned) <= max_len:
        return cleaned
    return cleaned[:max_len].rstrip() + "..."


def _rule_based_followup(
    topic: TopicSpec,
    stance: StanceType,
    round_number: int,
    student_message: str,
) -> str:
    snippet = _extract_snippet(student_message)
    if round_number == 1:
        if stance == "agree":
            challenge = topic["agree_challenge"]
            challenge_zh = topic["agree_challenge_zh"]
        elif stance == "disagree":
            challenge = topic["disagree_challenge"]
            challenge_zh = topic["disagree_challenge_zh"]
        else:
            challenge = topic["nuanced_challenge"]
            challenge_zh = topic["nuanced_challenge_zh"]
        return (
            f'You raised an interesting point ("{snippet}"). '
            f"Let's stress-test that view from the opposing side: {challenge}\n"
            f"（中文翻譯：{challenge_zh}）"
        )

    if round_number == 2:
        return (
            f'Good follow-up ("{snippet}"). Now let\'s move from critique to trade-offs: '
            f"{topic['tradeoff_prompt']}\n"
            f"（中文翻譯：{topic['tradeoff_prompt_zh']}）"
        )

    return (
        f'Building on your point ("{snippet}"), consider one deeper question: '
        f"{topic['deepening_prompt']}\n"
        f"（中文翻譯：{topic['deepening_prompt_zh']}）"
    )


def _rule_based_feedback(
    topic: TopicSpec,
    stance: StanceType,
    student_turns: List[str],
) -> FeedbackCard:
    combined = " ".join(student_turns).lower()
    detected_lenses: List[str] = []
    if any(k in combined for k in ("money", "fund", "cost", "poor", "job", "economy", "tax", "pay")):
        detected_lenses.append("economic incentives")
    if any(k in combined for k in ("law", "ban", "fine", "police", "policy", "rule", "government")):
        detected_lenses.append("policy & enforcement")
    if any(k in combined for k in ("pain", "cruel", "abuse", "ethic", "moral", "right", "freedom")):
        detected_lenses.append("animal welfare ethics")
    if any(k in combined for k in ("tourist", "educat", "aware", "social", "media", "culture")):
        detected_lenses.append("social & cultural behavior")

    lens_text = ", ".join(detected_lenses) if detected_lenses else "clear personal reasoning"

    return {
        "strengths": (
            f"You defended a '{stance}' position on {topic['theme']} across {len(student_turns)} exchanges, "
            f"incorporating {lens_text}."
        ),
        "blind_spots": (
            f"To sharpen this argument further, test how your solution handles unintended consequences—"
            f"especially: {topic['deepening_prompt']}"
        ),
        "takeaway": (
            "Strong critical thinking weighs ethical ideals alongside real-world enforcement and local livelihoods."
        ),
    }


async def generate_socratic_reply(
    topic: TopicSpec,
    stance: StanceType,
    round_number: int,
    history: List[Dict[str, str]],
    latest_student_message: str,
) -> str:
    """Use Gemini API when GEMINI_API_KEY is configured; otherwise fall back to rule engine."""
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return _rule_based_followup(topic, stance, round_number, latest_student_message)

    stage_goal = (
        "Ask Follow-up #1: challenge the student's reasoning with a concrete counter-perspective or blind spot."
        if round_number == 1
        else "Ask Follow-up #2: push the student to weigh competing values and propose a concrete solution or principle."
        if round_number == 2
        else "Ask a deeper Socratic follow-up question that pushes their latest argument further."
    )

    transcript = "\n".join(f"{m['speaker'].upper()}: {m['content']}" for m in history[-6:])
    prompt = (
        "You are a concise, sharp Socratic critical-thinking coach for high school / university students.\n"
        f"Proposition: {topic['proposition']}\n"
        f"Student initial stance: {stance}\n"
        f"Goal: {stage_goal}\n"
        "Constraints: Respond with ONE thought-provoking question in English (max 65 words) referencing "
        "a specific idea from the student's latest answer, followed on a new line by its Traditional Chinese "
        "translation prefixed with '（中文翻譯：' and ending with '）'.\n\n"
        f"Recent transcript:\n{transcript}\n"
        f"Latest student answer: {latest_student_message}"
    )

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-2.5-flash:generateContent?key={api_key}"
    )
    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            res = await client.post(
                url,
                json={"contents": [{"parts": [{"text": prompt}]}]},
            )
            res.raise_for_status()
            data = res.json()
            text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
            if text:
                return text
    except Exception:
        pass

    return _rule_based_followup(topic, stance, round_number, latest_student_message)


async def generate_feedback_card(
    topic: TopicSpec,
    stance: StanceType,
    student_turns: List[str],
) -> FeedbackCard:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return _rule_based_feedback(topic, stance, student_turns)

    joined = "\n- ".join(student_turns)
    prompt = (
        "Summarize the student's critical thinking performance in English as strict JSON with keys "
        '"strengths", "blind_spots", and "takeaway" (each 1 concise sentence).\n'
        f"Proposition: {topic['proposition']}\n"
        f"Initial stance: {stance}\n"
        f"Student responses:\n- {joined}"
    )
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-2.5-flash:generateContent?key={api_key}"
    )
    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            res = await client.post(
                url,
                json={
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {"responseMimeType": "application/json"},
                },
            )
            res.raise_for_status()
            raw = res.json()["candidates"][0]["content"]["parts"][0]["text"]
            parsed = json.loads(raw)
            if all(k in parsed for k in ("strengths", "blind_spots", "takeaway")):
                return {
                    "strengths": str(parsed["strengths"]),
                    "blind_spots": str(parsed["blind_spots"]),
                    "takeaway": str(parsed["takeaway"]),
                }
    except Exception:
        pass

    return _rule_based_feedback(topic, stance, student_turns)
