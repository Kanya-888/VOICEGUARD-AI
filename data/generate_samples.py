import os
import wave
import numpy as np


def create_sample_wav(filename: str, mode: str = "speech", duration: float = 3.0, sr: int = 22050):
    os.makedirs(os.path.dirname(filename), exist_ok=True)
    t = np.linspace(0, duration, int(sr * duration), False)

    if mode == "speech":
        # Formant sine wave
        signal = (0.5 * np.sin(2 * np.pi * 220 * t) + 0.3 * np.sin(2 * np.pi * 440 * t))
        envelope = np.abs(np.sin(2 * np.pi * 1.5 * t))
        audio = (signal * envelope * 16383).astype(np.int16)
    elif mode == "noisy":
        signal = (0.3 * np.sin(2 * np.pi * 220 * t) * np.abs(np.sin(2 * np.pi * 1.5 * t)))
        noise = 0.25 * np.random.normal(0, 1, len(t))
        audio = ((signal + noise) * 16383).clip(-32768, 32767).astype(np.int16)
    else: # silence
        audio = (0.005 * np.random.normal(0, 1, len(t)) * 16383).astype(np.int16)

    with wave.open(filename, 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(audio.tobytes())
    print(f"Generated sample audio: {filename}")


if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.abspath(__file__))
    sample_dir = os.path.join(base_dir, "sample_audio")
    create_sample_wav(os.path.join(sample_dir, "clean_speech_sample.wav"), mode="speech")
    create_sample_wav(os.path.join(sample_dir, "noisy_speech_sample.wav"), mode="noisy")
    create_sample_wav(os.path.join(sample_dir, "silence_sample.wav"), mode="silence")
