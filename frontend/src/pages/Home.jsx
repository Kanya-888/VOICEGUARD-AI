import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, UploadCloud, Cpu, Zap, Activity, ShieldCheck, Database } from 'lucide-react';
import { AudioRecorder } from '../components/AudioRecorder';
import { UploadAudio } from '../components/UploadAudio';
import { uploadAudioFile, analyzeAudio } from '../services/api';

export const Home = () => {
  const [activeTab, setActiveTab] = useState('record'); // 'record' | 'upload'
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState(null);

  const navigate = useNavigate();

  const handleAudioProcessing = async (file) => {
    setIsUploading(true);
    setUploadProgress(0);
    setErrorMsg(null);

    try {
      // 1. Upload audio file to backend
      const recording = await uploadAudioFile(file, (percent) => {
        setUploadProgress(percent);
      });

      // 2. Trigger analysis pipeline
      const analysisResult = await analyzeAudio(recording.id);

      // 3. Navigate to Dashboard with result state
      navigate('/dashboard', { state: { analysis: analysisResult } });
    } catch (err) {
      console.error('Audio processing error:', err);
      const msg = err.response?.data?.detail || 'Failed to process audio file. Please verify backend status.';
      setErrorMsg(msg);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container">
      {/* Hero Section */}
      <section style={{ textAlign: 'center', padding: '3rem 1rem 2rem', maxWidth: '850px', margin: '0 auto' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.4rem 1rem',
          borderRadius: '9999px',
          background: 'rgba(99, 102, 241, 0.12)',
          border: '1px solid rgba(99, 102, 241, 0.3)',
          color: 'var(--primary)',
          fontSize: '0.85rem',
          fontWeight: 700,
          marginBottom: '1.25rem'
        }}>
          <Cpu size={16} /> Production-Grade Audio Intelligence Platform
        </div>

        <h1 style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1.15, marginBottom: '1.25rem', letterSpacing: '-0.03em' }}>
          Real-Time Speech Quality, <br />
          <span className="text-gradient">Noise & Signal Intelligence</span>
        </h1>

        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '2rem' }}>
          Evaluate acoustic signal-to-noise ratios, run ML speech vs. noise classification, 
          compute transparent Voice Quality Scores, and generate Whisper speech-to-text transcriptions instantly.
        </p>

        {/* Tab Toggle Controls */}
        <div style={{
          display: 'inline-flex',
          background: 'rgba(15, 23, 42, 0.8)',
          padding: '0.35rem',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-color)',
          marginBottom: '2rem'
        }}>
          <button
            className={`btn ${activeTab === 'record' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('record')}
            style={{ padding: '0.5rem 1.25rem', fontSize: '0.875rem' }}
          >
            <Mic size={16} /> Record Audio
          </button>
          <button
            className={`btn ${activeTab === 'upload' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('upload')}
            style={{ padding: '0.5rem 1.25rem', fontSize: '0.875rem' }}
          >
            <UploadCloud size={16} /> Upload Audio File
          </button>
        </div>
      </section>

      {/* Main Interactive Action Area */}
      <section style={{ maxWidth: '650px', margin: '0 auto 4rem' }}>
        {errorMsg && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 'var(--radius-sm)',
            padding: '1rem',
            color: 'var(--danger)',
            fontSize: '0.875rem',
            marginBottom: '1.5rem',
            textAlign: 'center'
          }}>
            {errorMsg}
          </div>
        )}

        {activeTab === 'record' ? (
          <AudioRecorder onRecordingComplete={handleAudioProcessing} isUploading={isUploading} />
        ) : (
          <UploadAudio onFileUpload={handleAudioProcessing} isUploading={isUploading} uploadProgress={uploadProgress} />
        )}
      </section>

      {/* Feature Cards Grid */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="glass-card">
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(99, 102, 241, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <Activity size={22} color="var(--primary)" />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Librosa Feature Extraction</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Computes 13 MFCCs, Spectral Centroid, Zero Crossing Rate (ZCR), RMS energy, and spectral rolloff in real time.
          </p>
        </div>

        <div className="glass-card">
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(6, 182, 212, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <Cpu size={22} color="var(--secondary)" />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>ML Classifier Comparison</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Evaluates Logistic Regression vs. Random Forest models to segment speech, background noise, and silence.
          </p>
        </div>

        <div className="glass-card">
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <Zap size={22} color="var(--success)" />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>WebSocket Real-Time Stream</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Stream raw 16-bit PCM microphone chunks over WebSockets for instant live speech probability feedback.
          </p>
        </div>

        <div className="glass-card">
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(168, 85, 247, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <ShieldCheck size={22} color="var(--accent)" />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Transparent Voice Quality Score</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Configurable 0-100 quality scoring formula based on clarity, SNR, speech stability, dynamic range, and silence balance.
          </p>
        </div>
      </section>

      {/* Engineering Disclaimer Notice */}
      <div className="disclaimer-box">
        <ShieldCheck size={20} style={{ flexShrink: 0 }} />
        <div>
          <strong>Engineering Metric Notice:</strong> VoiceGuard AI quality scores, signal-to-noise ratios, and speaking rate analytics are signal processing engineering metrics. They do <strong>NOT</strong> constitute medical, psychological, or diagnostic evaluations.
        </div>
      </div>
    </div>
  );
};
