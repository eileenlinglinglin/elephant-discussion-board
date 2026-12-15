import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    db_file = tmp_path / "test_app.db"
    monkeypatch.setenv("APP_DB_PATH", str(db_file))
    from app.main import app

    with TestClient(app) as test_client:
        yield test_client


def test_health_and_curriculum_endpoints(client: TestClient):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}

    tracks = client.get("/api/v1/tracks")
    assert tracks.status_code == 200
    assert len(tracks.json()) == 2

    units = client.get("/api/v1/units")
    assert units.status_code == 200
    assert len(units.json()) == 3


def test_dialogue_enforces_at_least_two_followup_questions(client: TestClient):
    start_res = client.post(
        "/api/v1/dialogue/start",
        json={"unit_id": "unit_04_sanctuary", "learner_name": "小象同學"},
    )
    assert start_res.status_code == 200
    session = start_res.json()
    session_id = session["session_id"]
    assert session["followup_count"] == 0
    assert session["min_followups"] == 2
    assert session["is_completed"] is False
    assert len(session["turns"]) == 1

    # 學生回答第 1 題 -> 系統必須繼續提出第 1 個追問，不可直接結束
    ans1 = client.post(
        f"/api/v1/dialogue/{session_id}/answer",
        json={"answer": "我想牠最想先在森林裡自由奔跑，不用再被鐵鍊綁住。"},
    )
    assert ans1.status_code == 200
    s1 = ans1.json()
    assert s1["followup_count"] == 1
    assert s1["is_completed"] is False
    assert "追問第 1 題" in s1["turns"][-1]["content"]

    # 學生回答第 1 個追問 -> 系統必須繼續提出第 2 個追問，不可直接結束
    ans2 = client.post(
        f"/api/v1/dialogue/{session_id}/answer",
        json={"answer": "因為大象是群居動物，需要同伴一起玩耍和互相照顧。"},
    )
    assert ans2.status_code == 200
    s2 = ans2.json()
    assert s2["followup_count"] == 2
    assert s2["is_completed"] is False
    assert "追問第 2 題" in s2["turns"][-1]["content"]

    # 學生回答第 2 個追問 -> 達成至少 2 題追問門檻，系統總結並寫入學習進度
    ans3 = client.post(
        f"/api/v1/dialogue/{session_id}/answer",
        json={"answer": "我們可以拒絕看馬戲團表演，並分享大象庇護所的故事。"},
    )
    assert ans3.status_code == 200
    s3 = ans3.json()
    assert s3["is_completed"] is True
    assert s3["summary_feedback"] is not None
    assert len(s3["turns"]) == 7  # Q1 + A1 + F1 + A2 + F2 + A3 + Summary

    # 已完成的對話不可重複提交
    ans4 = client.post(
        f"/api/v1/dialogue/{session_id}/answer",
        json={"answer": "多送一次"},
    )
    assert ans4.status_code == 400

    # 進度應已記錄
    progress_res = client.get("/api/v1/progress")
    assert progress_res.status_code == 200
    assert any(
        p["unit_id"] == "unit_04_sanctuary" and p["learner_name"] == "小象同學"
        for p in progress_res.json()
    )


def test_dialogue_validation_errors(client: TestClient):
    missing_unit = client.post(
        "/api/v1/dialogue/start",
        json={"unit_id": "non_existent", "learner_name": "測試"},
    )
    assert missing_unit.status_code == 404

    start_res = client.post(
        "/api/v1/dialogue/start",
        json={"unit_id": "unit_06_tourism_debate", "learner_name": "高中生"},
    )
    session_id = start_res.json()["session_id"]

    empty_ans = client.post(
        f"/api/v1/dialogue/{session_id}/answer",
        json={"answer": "   "},
    )
    assert empty_ans.status_code == 422
