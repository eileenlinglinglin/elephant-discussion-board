import os
import uuid
from contextlib import asynccontextmanager
from typing import List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .db import get_conn
from .dialogue_engine import build_completion_summary, build_followup_question
from .seed import seed_data


@asynccontextmanager
async def lifespan(_app: FastAPI):
    seed_data()
    yield


app = FastAPI(
    title="大象保護與人道教育｜互動式引導對話平台 API",
    version="1.0.0",
    lifespan=lifespan,
)

raw_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,https://eileenlinglinglin.github.io",
)
origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class StartDialogueRequest(BaseModel):
    unit_id: str = Field(..., min_length=1)
    learner_name: str = Field(default="學習者", min_length=1, max_length=60)


class AnswerDialogueRequest(BaseModel):
    answer: str = Field(..., min_length=1, max_length=2000)


class DialogueTurnOut(BaseModel):
    turn_index: int
    speaker: str
    content: str


class DialogueSessionOut(BaseModel):
    session_id: str
    unit_id: str
    unit_title: str
    learner_name: str
    followup_count: int
    min_followups: int
    current_question_number: int
    total_required_questions: int
    is_completed: bool
    summary_feedback: Optional[str] = None
    turns: List[DialogueTurnOut]


def _load_session_out(session_id: str) -> DialogueSessionOut:
    with get_conn() as conn:
        row = conn.execute(
            """
            SELECT s.id, s.unit_id, u.title AS unit_title, s.learner_name,
                   s.followup_count, s.min_followups, s.is_completed, s.summary_feedback
            FROM dialogue_sessions s
            JOIN units u ON u.id = s.unit_id
            WHERE s.id = ?
            """,
            (session_id,),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="找不到對應的對話工作階段。")

        turns = conn.execute(
            """
            SELECT turn_index, speaker, content
            FROM dialogue_turns
            WHERE session_id = ?
            ORDER BY turn_index ASC
            """,
            (session_id,),
        ).fetchall()

    is_done = bool(row["is_completed"])
    total_required = 1 + int(row["min_followups"])
    current_q = total_required if is_done else min(total_required, 1 + int(row["followup_count"]))

    return DialogueSessionOut(
        session_id=row["id"],
        unit_id=row["unit_id"],
        unit_title=row["unit_title"],
        learner_name=row["learner_name"],
        followup_count=int(row["followup_count"]),
        min_followups=int(row["min_followups"]),
        current_question_number=current_q,
        total_required_questions=total_required,
        is_completed=is_done,
        summary_feedback=row["summary_feedback"],
        turns=[
            DialogueTurnOut(
                turn_index=int(t["turn_index"]),
                speaker=t["speaker"],
                content=t["content"],
            )
            for t in turns
        ],
    )


@app.get("/api/health")
def health_check():
    return {"status": "ok"}


@app.get("/api/v1/tracks")
def list_tracks():
    with get_conn() as conn:
        rows = conn.execute("SELECT id, title, grade_level, description FROM tracks").fetchall()
    return [dict(r) for r in rows]


@app.get("/api/v1/units")
def list_units():
    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT id, track_id, title, summary, initial_question, source_org, source_url
            FROM units
            """
        ).fetchall()
    return [dict(r) for r in rows]


@app.get("/api/v1/units/{unit_id}")
def get_unit(unit_id: str):
    with get_conn() as conn:
        row = conn.execute(
            """
            SELECT id, track_id, title, summary, initial_question, source_org, source_url
            FROM units WHERE id = ?
            """,
            (unit_id,),
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="找不到指定的學習單元。")
    return dict(row)


@app.post("/api/v1/dialogue/start", response_model=DialogueSessionOut)
def start_dialogue(payload: StartDialogueRequest):
    learner = payload.learner_name.strip() or "學習者"
    with get_conn() as conn:
        unit = conn.execute(
            "SELECT id, title, initial_question FROM units WHERE id = ?",
            (payload.unit_id,),
        ).fetchone()
        if not unit:
            raise HTTPException(status_code=404, detail="找不到指定的學習單元。")

        session_id = str(uuid.uuid4())
        conn.execute(
            """
            INSERT INTO dialogue_sessions (id, unit_id, learner_name, followup_count, min_followups, is_completed)
            VALUES (?, ?, ?, 0, 2, 0)
            """,
            (session_id, unit["id"], learner),
        )
        conn.execute(
            """
            INSERT INTO dialogue_turns (session_id, turn_index, speaker, content)
            VALUES (?, 1, 'system', ?)
            """,
            (session_id, unit["initial_question"]),
        )

    return _load_session_out(session_id)


@app.post("/api/v1/dialogue/{session_id}/answer", response_model=DialogueSessionOut)
def answer_dialogue(session_id: str, payload: AnswerDialogueRequest):
    answer_text = payload.answer.strip()
    if not answer_text:
        raise HTTPException(status_code=422, detail="回答內容不可為空白。")

    with get_conn() as conn:
        session = conn.execute(
            """
            SELECT s.id, s.unit_id, s.learner_name, s.followup_count, s.min_followups,
                   s.is_completed, u.title AS unit_title, u.followup_prompts_json, u.source_org
            FROM dialogue_sessions s
            JOIN units u ON u.id = s.unit_id
            WHERE s.id = ?
            """,
            (session_id,),
        ).fetchone()
        if not session:
            raise HTTPException(status_code=404, detail="找不到對應的對話工作階段。")
        if session["is_completed"]:
            raise HTTPException(status_code=400, detail="此引導對話已完成，請開啟新的學習對話。")

        max_turn_row = conn.execute(
            "SELECT COALESCE(MAX(turn_index), 0) AS max_idx FROM dialogue_turns WHERE session_id = ?",
            (session_id,),
        ).fetchone()
        next_idx = int(max_turn_row["max_idx"]) + 1

        conn.execute(
            """
            INSERT INTO dialogue_turns (session_id, turn_index, speaker, content)
            VALUES (?, ?, 'student', ?)
            """,
            (session_id, next_idx, answer_text),
        )

        current_followups = int(session["followup_count"])
        min_followups = int(session["min_followups"])

        if current_followups < min_followups:
            # 依 GEMINI.md 規範：回答第 1 題後，至少繼續追問 2 題才可結束
            followup_text = build_followup_question(
                student_answer=answer_text,
                followup_index=current_followups,
                unit_title=session["unit_title"],
                followup_prompts_json=session["followup_prompts_json"],
            )
            new_followups = current_followups + 1
            conn.execute(
                "UPDATE dialogue_sessions SET followup_count = ? WHERE id = ?",
                (new_followups, session_id),
            )
            conn.execute(
                """
                INSERT INTO dialogue_turns (session_id, turn_index, speaker, content)
                VALUES (?, ?, 'system', ?)
                """,
                (session_id, next_idx + 1, followup_text),
            )
        else:
            summary = build_completion_summary(
                unit_title=session["unit_title"],
                source_org=session["source_org"],
            )
            conn.execute(
                """
                UPDATE dialogue_sessions
                SET is_completed = 1, summary_feedback = ?
                WHERE id = ?
                """,
                (summary, session_id),
            )
            conn.execute(
                """
                INSERT INTO dialogue_turns (session_id, turn_index, speaker, content)
                VALUES (?, ?, 'system', ?)
                """,
                (session_id, next_idx + 1, summary),
            )
            conn.execute(
                """
                INSERT INTO progress (unit_id, learner_name, completed_dialogues, last_completed_at)
                VALUES (?, ?, 1, datetime('now'))
                ON CONFLICT(unit_id, learner_name)
                DO UPDATE SET
                    completed_dialogues = completed_dialogues + 1,
                    last_completed_at = datetime('now')
                """,
                (session["unit_id"], session["learner_name"]),
            )

    return _load_session_out(session_id)


@app.get("/api/v1/progress")
def list_progress():
    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT p.unit_id, u.title AS unit_title, p.learner_name,
                   p.completed_dialogues, p.last_completed_at
            FROM progress p
            JOIN units u ON u.id = p.unit_id
            ORDER BY p.last_completed_at DESC
            """
        ).fetchall()
    return [dict(r) for r in rows]
