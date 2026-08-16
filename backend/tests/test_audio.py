import io
import wave
import numpy as np
import pytest


def generate_wav_bytes(duration_sec: float = 1.0, sr: int = 22050) -> bytes:
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2) # 16-bit PCM
        wf.setframerate(sr)
        t = np.linspace(0, duration_sec, int(sr * duration_sec), False)
        signal = (np.sin(2 * np.pi * 440 * t) * 16383).astype(np.int16)
        wf.writeframes(signal.tobytes())
    return buf.getvalue()


def test_upload_valid_audio(client):
    wav_bytes = generate_wav_bytes(1.0)
    response = client.post(
        "/api/audio/upload",
        files={"file": ("test_sample.wav", wav_bytes, "audio/wav")}
    )
    assert response.status_code == 201
    data = response.json()
    assert "id" in data
    assert data["filename"].endswith("test_sample.wav")
    assert data["duration"] >= 0.9


def test_upload_invalid_extension(client):
    response = client.post(
        "/api/audio/upload",
        files={"file": ("malicious.exe", b"invalid_executable_content", "application/octet-stream")}
    )
    assert response.status_code == 400
    assert "Unsupported file extension" in response.json()["detail"]


def test_upload_empty_file(client):
    response = client.post(
        "/api/audio/upload",
        files={"file": ("empty.wav", b"", "audio/wav")}
    )
    assert response.status_code == 400
    assert "empty" in response.json()["detail"]
