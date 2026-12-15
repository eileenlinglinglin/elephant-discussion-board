from pathlib import Path

import pytest
from fastapi.testclient import TestClient


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("APP_DB_PATH", str(tmp_path / "test_debate.db"))
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    from app.main import app

    with TestClient(app) as test_client:
        yield test_client


def test_lists_all_ten_topics(client: TestClient):
    res = client.get("/api/v1/topics")
    assert res.status_code == 200
    topics = res.json()
    assert len(topics) == 10
    assert topics[0]["number"] == 1
    assert topics[0]["proposition_zh"]
    assert topics[9]["number"] == 10


def test_enforces_at_least_two_back_and_forth_exchanges(client: TestClient):
    # Exchange 1: Student picks stance + initial reason -> system asks Follow-up #1
    start = client.post(
        "/api/v1/debates/start",
        json={
            "topic_id": "topic_01",
            "learner_name": "Alex",
            "stance": "agree",
            "initial_reason": "Captive venues stress wild animals for human entertainment.",
        },
    )
    assert start.status_code == 200
    s1 = start.json()
    sid = s1["session_id"]
    assert s1["round_count"] == 1
    assert s1["is_threshold_met"] is False
    assert s1["feedback_card"] is None

    # Exchange 2: Student answers Follow-up #1 -> system asks Follow-up #2
    r2 = client.post(
        f"/api/v1/debates/{sid}/reply",
        json={"message": "Governments could fund sanctuaries with eco-taxes instead."},
    )
    assert r2.status_code == 200
    s2 = r2.json()
    assert s2["round_count"] == 2
    assert s2["is_threshold_met"] is False
    assert s2["feedback_card"] is None

    # Exchange 3: Student answers Follow-up #2 -> threshold met + feedback card generated
    r3 = client.post(
        f"/api/v1/debates/{sid}/reply",
        json={"message": "Only non-contact wild reserves should qualify for public funding."},
    )
    assert r3.status_code == 200
    s3 = r3.json()
    assert s3["round_count"] == 3
    assert s3["is_threshold_met"] is True
    assert s3["feedback_card"] is not None
    assert "strengths" in s3["feedback_card"]

    # Optional Exchange 4: Student can continue debating beyond threshold
    r4 = client.post(
        f"/api/v1/debates/{sid}/reply",
        json={"message": "VR documentaries can also build empathy in schools."},
    )
    assert r4.status_code == 200
    assert r4.json()["round_count"] == 4


def test_export_student_answers_json_and_csv(client: TestClient):
    start = client.post(
        "/api/v1/debates/start",
        json={
            "topic_id": "topic_03",
            "learner_name": "Chloe",
            "stance": "agree",
            "initial_reason": "Selfies drive exotic pet demand.",
        },
    )
    assert start.status_code == 200

    exp_json = client.get("/api/v1/export")
    assert exp_json.status_code == 200
    data = exp_json.json()
    assert len(data) == 1
    assert data[0]["learner_name"] == "Chloe"
    assert data[0]["proposition_zh"]

    exp_csv = client.get("/api/v1/export.csv")
    assert exp_csv.status_code == 200
    assert "Chloe" in exp_csv.text


def test_validation_errors(client: TestClient):
    blank_name = client.post(
        "/api/v1/debates/start",
        json={
            "topic_id": "topic_01",
            "learner_name": "   ",
            "stance": "agree",
            "initial_reason": "Valid text",
        },
    )
    assert blank_name.status_code == 422

    bad_topic = client.post(
        "/api/v1/debates/start",
        json={
            "topic_id": "topic_99",
            "learner_name": "Alex",
            "stance": "agree",
            "initial_reason": "Valid text",
        },
    )
    assert bad_topic.status_code == 404

    empty_reason = client.post(
        "/api/v1/debates/start",
        json={
            "topic_id": "topic_02",
            "learner_name": "Alex",
            "stance": "disagree",
            "initial_reason": "   ",
        },
    )
    assert empty_reason.status_code == 422
