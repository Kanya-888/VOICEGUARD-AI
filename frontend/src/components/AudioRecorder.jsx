import React, { useRef, useEffect } from 'react';
import { Mic, Square, Pause, Play, RotateCcw, UploadCloud, AlertCircle } from 'lucide-react';
import { useAudioRecorder } from '../hooks/useAudioRecorder';

export const AudioRecorder = ({ onRecordingComplete, isUploading }) => {
  const {
    isRecording,
    isPaused,
    recordingTime,
    audioBlob,
    audioUrl,
    errorMessage,
    audioData,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    resetRecording,
  } = useAudioRecorder();

  const canvasRef = useRef(null);

  // Render visualizer canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    if (!isRecording || audioData.length === 0) {
      // Idle wave pattern
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.3)';
      ctx.lineWidth = 2;
      for (let x = 0; x < width; x++) {
        const y = height / 2 + Math.sin(x * 0.05) * 4;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      return;
    }

    const barWidth = (width / audioData.length) * 2;
    let x = 0;

    for (let i = 0; i < audioData.length; i++) {
      const barHeight = (audioData[i] / 255) * height;
      const gradient = ctx.createLinearGradient(0, height, 0, 0);
      gradient.addColorStop(0, '#6366f1');
      gradient.addColorStop(1, '#06b6d4');

      ctx.fillStyle = gradient;
      ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);
      x += barWidth;
    }
  }, [audioData, isRecording]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleUploadAndAnalyze = () => {
    if (audioBlob) {
      const file = new File([audioBlob], `mic_recording_${Date.now()}.wav`, {
        type: audioBlob.type || 'audio/wav',
      });
      onRecordingComplete(file);
    }
  };

  return (
    <div className="glass-card" style={{ textAlign: 'center' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
        <Mic size={20} color="var(--primary)" /> Live Microphone Recording
      </h3>

      {/* Visualizer Canvas */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.8)',
        borderRadius: 'var(--radius-sm)',
        padding: '1rem',
        border: '1px solid var(--border-color)',
        marginBottom: '1.25rem'
      }}>
        <canvas ref={canvasRef} width={450} height={70} style={{ width: '100%', height: '70px' }} />
        
        <div style={{ marginTop: '0.5rem', fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: 700, color: isRecording ? 'var(--secondary)' : 'var(--text-muted)' }}>
          {formatTime(recordingTime)}
        </div>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.75rem',
          color: 'var(--danger)',
          fontSize: '0.85rem',
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <AlertCircle size={18} />
          {errorMessage}
        </div>
      )}

      {/* Control Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        {!isRecording && !audioBlob && (
          <button className="btn btn-primary" onClick={startRecording}>
            <Mic size={18} /> Start Recording
          </button>
        )}

        {isRecording && (
          <>
            {!isPaused ? (
              <button className="btn btn-secondary" onClick={pauseRecording}>
                <Pause size={18} /> Pause
              </button>
            ) : (
              <button className="btn btn-primary" onClick={resumeRecording}>
                <Play size={18} /> Resume
              </button>
            )}

            <button className="btn btn-danger" onClick={stopRecording}>
              <Square size={18} /> Stop
            </button>
          </>
        )}

        {audioBlob && !isRecording && (
          <>
            <button className="btn btn-secondary" onClick={resetRecording}>
              <RotateCcw size={18} /> Re-record
            </button>
            <button className="btn btn-primary" onClick={handleUploadAndAnalyze} disabled={isUploading}>
              <UploadCloud size={18} /> {isUploading ? 'Analyzing...' : 'Analyze Audio'}
            </button>
          </>
        )}
      </div>

      {/* Audio Preview Player */}
      {audioUrl && !isRecording && (
        <div style={{ marginTop: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', marginBottom: '0.35rem' }}>
            Recording Preview
          </div>
          <audio src={audioUrl} controls style={{ width: '100%', height: '36px' }} />
        </div>
      )}
    </div>
  );
};
