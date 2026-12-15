import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator

BASE_DIR = Path(__file__).resolve().parent.parent


def get_db_path() -> Path:
    raw = os.getenv("APP_DB_PATH", "data/debate.db")
    p = Path(raw)
    if not p.is_absolute():
        p = BASE_DIR / p
    p.parent.mkdir(parents=True, exist_ok=True)
    return p


@contextmanager
def get_conn() -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(get_db_path())
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    with get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS debate_sessions (
                id TEXT PRIMARY KEY,
                topic_id TEXT NOT NULL,
                learner_name TEXT NOT NULL,
                stance TEXT NOT NULL CHECK (stance IN ('agree', 'disagree', 'nuanced')),
                round_count INTEGER NOT NULL DEFAULT 1,
                min_rounds INTEGER NOT NULL DEFAULT 2,
                is_threshold_met INTEGER NOT NULL DEFAULT 0,
                feedback_json TEXT,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS debate_turns (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL REFERENCES debate_sessions(id) ON DELETE CASCADE,
                turn_index INTEGER NOT NULL,
                speaker TEXT NOT NULL CHECK (speaker IN ('system', 'student')),
                content TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );
            """
        )
