import csv
import io
import json
import os
import uuid
from contextlib import asynccontextmanager
from typing import List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from .db import get_conn, init_db
from .socratic_engine import FeedbackCard, StanceType, generate_feedback_card, generate_socratic_reply
from .topics import TOPICS, TOPICS_BY_ID


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="Animal Tourism Critical Thinking Platform API",
    version="1.0.0",
    lifespan=lifespan,
)

raw_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://localhost:5174,https://eileenlinglinglin.github.io",
)
origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class StartDebateRequest(BaseModel):
    topic_id: str = Field(..., min_length=1)
    learner_name: str = Field(..., min_length=1, max_length=60)
    stance: StanceType
    initial_reason: str = Field(..., min_length=1, max_length=2000)


class ReplyDebateRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)


class DebateTurnOut(BaseModel):
    turn_index: int
    speaker: str
    content: str


class DebateSessionOut(BaseModel):
    session_id: str
    topic_id: str
    proposition: str
    theme: str
    learner_name: str
    stance: StanceType
    round_count: int
    min_rounds: int
    is_threshold_met: bool
    feedback_card: Optional[FeedbackCard] = None
    turns: List[DebateTurnOut]


def _load_session(session_id: str) -> DebateSessionOut:
    with get_conn() as conn:
        row = conn.execute(
            """
            SELECT id, topic_id, learner_name, stance, round_count, min_rounds,
                   is_threshold_met, feedback_json
            FROM debate_sessions
            WHERE id = ?
            """,
            (session_id,),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Debate session not found.")

        turns = conn.execute(
            """
            SELECT turn_index, speaker, content
            FROM debate_turns
            WHERE session_id = ?
            ORDER BY turn_index ASC
            """,
            (session_id,),
        ).fetchall()

    topic = TOPICS_BY_ID[row["topic_id"]]
    feedback = json.loads(row["feedback_json"]) if row["feedback_json"] else None

    return DebateSessionOut(
        session_id=row["id"],
        topic_id=row["topic_id"],
        proposition=topic["proposition"],
        theme=topic["theme"],
        learner_name=row["learner_name"],
        stance=row["stance"],
        round_count=int(row["round_count"]),
        min_rounds=int(row["min_rounds"]),
        is_threshold_met=bool(row["is_threshold_met"]),
        feedback_card=feedback,
        turns=[
            DebateTurnOut(
                turn_index=int(t["turn_index"]),
                speaker=t["speaker"],
                content=t["content"],
            )
            for t in turns
        ],
    )


@app.get("/api/health")
def health_check():
    return {"status": "ok", "llm_enabled": bool(os.getenv("GEMINI_API_KEY", "").strip())}


@app.get("/api/v1/topics")
def list_topics():
    return [
        {
            "id": t["id"],
            "number": t["number"],
            "proposition": t["proposition"],
            "proposition_zh": t["proposition_zh"],
            "theme": t["theme"],
            "theme_zh": t["theme_zh"],
        }
        for t in TOPICS
    ]


@app.post("/api/v1/debates/start", response_model=DebateSessionOut)
async def start_debate(payload: StartDebateRequest):
    topic = TOPICS_BY_ID.get(payload.topic_id)
    if not topic:
        raise HTTPException(status_code=404, detail="Unknown topic_id.")

    learner = payload.learner_name.strip()
    if not learner:
        raise HTTPException(status_code=422, detail="Student name is required.")

    reason = payload.initial_reason.strip()
    if not reason:
        raise HTTPException(status_code=422, detail="Initial reasoning cannot be empty.")

    session_id = str(uuid.uuid4())

    followup_1 = await generate_socratic_reply(
        topic=topic,
        stance=payload.stance,
        round_number=1,
        history=[],
        latest_student_message=reason,
    )

    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO debate_sessions (id, topic_id, learner_name, stance, round_count, min_rounds, is_threshold_met)
            VALUES (?, ?, ?, ?, 1, 2, 0)
            """,
            (session_id, topic["id"], learner, payload.stance),
        )
        conn.executemany(
            """
            INSERT INTO debate_turns (session_id, turn_index, speaker, content)
            VALUES (?, ?, ?, ?)
            """,
            [
                (session_id, 1, "system", f"Proposition: {topic['proposition']}"),
                (session_id, 2, "student", f"[{payload.stance.upper()}] {reason}"),
                (session_id, 3, "system", followup_1),
            ],
        )

    return _load_session(session_id)


@app.post("/api/v1/debates/{session_id}/reply", response_model=DebateSessionOut)
async def reply_debate(session_id: str, payload: ReplyDebateRequest):
    msg = payload.message.strip()
    if not msg:
        raise HTTPException(status_code=422, detail="Reply message cannot be empty.")

    with get_conn() as conn:
        row = conn.execute(
            """
            SELECT id, topic_id, stance, round_count, min_rounds, is_threshold_met
            FROM debate_sessions WHERE id = ?
            """,
            (session_id,),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Debate session not found.")

        turns = conn.execute(
            """
            SELECT turn_index, speaker, content
            FROM debate_turns WHERE session_id = ?
            ORDER BY turn_index ASC
            """,
            (session_id,),
        ).fetchall()

    topic = TOPICS_BY_ID[row["topic_id"]]
    current_round = int(row["round_count"])
    min_rounds = int(row["min_rounds"])
    next_round = current_round + 1
    history = [{"speaker": t["speaker"], "content": t["content"]} for t in turns]
    student_turns = [t["content"] for t in turns if t["speaker"] == "student"] + [msg]

    if next_round <= min_rounds:
        # Still within required 2+ back-and-forth exchanges -> ask Follow-up #2
        bot_reply = await generate_socratic_reply(
            topic=topic,
            stance=row["stance"],
            round_number=next_round,
            history=history,
            latest_student_message=msg,
        )
        threshold_met = False
        feedback_json = None
    else:
        # Student has completed >= 2 back-and-forth exchanges -> generate Feedback Card
        # and also provide a deepening question if they wish to continue debating
        feedback = await generate_feedback_card(
            topic=topic,
            stance=row["stance"],
            student_turns=student_turns,
        )
        bot_reply = await generate_socratic_reply(
            topic=topic,
            stance=row["stance"],
            round_number=next_round,
            history=history,
            latest_student_message=msg,
        )
        threshold_met = True
        feedback_json = json.dumps(feedback, ensure_ascii=False)

    next_idx = (int(turns[-1]["turn_index"]) if turns else 0) + 1
    with get_conn() as conn:
        conn.execute(
            """
            UPDATE debate_sessions
            SET round_count = ?, is_threshold_met = ?, feedback_json = COALESCE(?, feedback_json)
            WHERE id = ?
            """,
            (next_round, 1 if threshold_met else int(row["is_threshold_met"]), feedback_json, session_id),
        )
        conn.executemany(
            """
            INSERT INTO debate_turns (session_id, turn_index, speaker, content)
            VALUES (?, ?, ?, ?)
            """,
            [
                (session_id, next_idx, "student", msg),
                (session_id, next_idx + 1, "system", bot_reply),
            ],
        )

    return _load_session(session_id)


@app.get("/api/v1/progress")
def get_progress():
    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT topic_id, MAX(is_threshold_met) AS completed, MAX(round_count) AS max_rounds
            FROM debate_sessions
            GROUP BY topic_id
            """
        ).fetchall()
    return [dict(r) for r in rows]


@app.get("/api/v1/export")
def export_all_debates():
    with get_conn() as conn:
        sessions = conn.execute(
            """
            SELECT id, topic_id, learner_name, stance, round_count, min_rounds,
                   is_threshold_met, feedback_json, created_at
            FROM debate_sessions
            ORDER BY created_at DESC
            """
        ).fetchall()
        turns = conn.execute(
            """
            SELECT session_id, turn_index, speaker, content
            FROM debate_turns
            ORDER BY session_id, turn_index ASC
            """
        ).fetchall()

    turns_by_session: dict[str, list[dict]] = {}
    for t in turns:
        turns_by_session.setdefault(t["session_id"], []).append(
            {
                "turn_index": int(t["turn_index"]),
                "speaker": t["speaker"],
                "content": t["content"],
            }
        )

    results = []
    for s in sessions:
        topic = TOPICS_BY_ID.get(s["topic_id"])
        results.append(
            {
                "session_id": s["id"],
                "learner_name": s["learner_name"],
                "topic_id": s["topic_id"],
                "topic_number": topic["number"] if topic else None,
                "proposition": topic["proposition"] if topic else "",
                "proposition_zh": topic["proposition_zh"] if topic else "",
                "stance": s["stance"],
                "round_count": int(s["round_count"]),
                "is_threshold_met": bool(s["is_threshold_met"]),
                "created_at": s["created_at"],
                "feedback_card": json.loads(s["feedback_json"]) if s["feedback_json"] else None,
                "turns": turns_by_session.get(s["id"], []),
            }
        )
    return results


@app.get("/api/v1/export.csv")
def export_all_debates_csv():
    records = export_all_debates()
    buf = io.StringIO()
    buf.write("\ufeff")
    writer = csv.writer(buf)
    writer.writerow(
        [
            "Student Name",
            "Topic #",
            "Proposition (EN)",
            "Proposition (ZH)",
            "Stance",
            "Exchanges",
            "Threshold Met",
            "Student Answers",
            "Feedback Strengths",
            "Created At",
        ]
    )
    for r in records:
        student_answers = " | ".join(
            t["content"] for t in r["turns"] if t["speaker"] == "student"
        )
        strengths = r["feedback_card"]["strengths"] if r["feedback_card"] else ""
        writer.writerow(
            [
                r["learner_name"],
                r["topic_number"],
                r["proposition"],
                r["proposition_zh"],
                r["stance"],
                r["round_count"],
                "Yes" if r["is_threshold_met"] else "No",
                student_answers,
                strengths,
                r["created_at"],
            ]
        )

    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="student-debate-answers.csv"'},
    )
