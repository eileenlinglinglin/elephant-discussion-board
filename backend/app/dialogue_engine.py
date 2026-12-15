import json
from typing import List


def build_followup_question(
    student_answer: str,
    followup_index: int,
    unit_title: str,
    followup_prompts_json: str,
) -> str:
    """Generate a contextual follow-up question referencing the student's response.

    Why: GEMINI.md requires at least 2 follow-up questions after the initial answer
    before a dialogue session can be marked complete.
    """
    prompts: List[str] = json.loads(followup_prompts_json)
    base_prompt = prompts[min(followup_index, len(prompts) - 1)]

    snippet = student_answer.strip()
    if len(snippet) > 36:
        snippet = snippet[:36] + "..."

    if followup_index == 0:
        return (
            f"謝謝你的分享！你提到「{snippet}」，這觀察很有溫度。\n"
            f"【追問第 1 題】針對《{unit_title}》，想再請你進一步想想：{base_prompt}"
        )
    return (
        f"很棒的延伸思考！你剛才說「{snippet}」，已經抓住核心了。\n"
        f"【追問第 2 題】最後再深入一步：{base_prompt}"
    )


def build_completion_summary(unit_title: str, source_org: str) -> str:
    """Return a reflective summary once the student completes Q1 + >= 2 follow-ups."""
    return (
        f"恭喜你完成了《{unit_title}》的引導式對話學習（共完成 1 題主提問與 2 題深度追問）！"
        f"透過這三輪思考，你從動物的感受與人類的責任出發，展現了很棒的同理心與思辨力。"
        f"（教材來源：{source_org}）"
    )
