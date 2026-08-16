import pytest
from tests.test_audio import generate_wav_bytes


def test_full_analysis_workflow(client):
    # 1. Upload audio
    wav_bytes = generate_wav_bytes(1.5)
    upload_res = client.post(
        "/api/audio/upload",
        files={"file": ("analysis_test.wav", wav_bytes, "audio/wav")}
    )
    assert upload_res.status_code == 201
    audio_id = upload_res.json()["id"]

    # 2. Trigger analysis
    analyze_res = client.post(f"/api/audio/{audio_id}/analyze")
    assert analyze_res.status_code == 200
    analysis = analyze_res.json()

    assert analysis["recording_id"] == audio_id
    assert "quality_score" in analysis
    assert "category" in analysis
    assert "transcript" in analysis
    assert "segments" in analysis
    assert "disclaimer" in analysis

    # 3. Fetch stored analysis
    get_res = client.get(f"/api/analysis/{audio_id}")
    assert get_res.status_code == 200
    assert get_res.json()["quality_score"] == analysis["quality_score"]

    # 4. Fetch transcript
    tr_res = client.get(f"/api/transcript/{audio_id}")
    assert tr_res.status_code == 200
    assert "text" in tr_res.json()

    # 5. List sessions
    sessions_res = client.get("/api/sessions")
    assert sessions_res.status_code == 200
    assert len(sessions_res.json()) >= 1

    # 6. Delete recording
    del_res = client.delete(f"/api/audio/{audio_id}")
    assert del_res.status_code == 200
