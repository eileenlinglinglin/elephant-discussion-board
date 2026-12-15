import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator

BASE_DIR = Path(__file__).resolve().parent.parent


def get_db_path() -> Path:
    raw = os.getenv("APP_DB_PATH", "data/app.db")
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
    """Create SQLite schema if it does not already exist."""
    with get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS tracks (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                grade_level TEXT NOT NULL,
                description TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS units (
                id TEXT PRIMARY KEY,
                track_id TEXT NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
                title TEXT NOT NULL,
                summary TEXT NOT NULL,
                initial_question TEXT NOT NULL,
                followup_prompts_json TEXT NOT NULL,
                source_org TEXT NOT NULL,
                source_url TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS dialogue_sessions (
                id TEXT PRIMARY KEY,
                unit_id TEXT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
                learner_name TEXT NOT NULL,
                followup_count INTEGER NOT NULL DEFAULT 0,
                min_followups INTEGER NOT NULL DEFAULT 2,
                is_completed INTEGER NOT NULL DEFAULT 0,
                summary_feedback TEXT,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS dialogue_turns (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL REFERENCES dialogue_sessions(id) ON DELETE CASCADE,
                turn_index INTEGER NOT NULL,
                speaker TEXT NOT NULL CHECK (speaker IN ('system', 'student')),
                content TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS progress (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                unit_id TEXT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
                learner_name TEXT NOT NULL,
                completed_dialogues INTEGER NOT NULL DEFAULT 0,
                last_completed_at TEXT NOT NULL DEFAULT (datetime('now')),
                UNIQUE(unit_id, learner_name)
            );
            """
        )
