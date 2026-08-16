import React from 'react';
import { Info, Cpu, Database, Network, ShieldCheck, FileCode, CheckCircle } from 'lucide-react';

export const About = () => {
  return (
    <div className="container" style={{ maxWidth: '900px' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.35rem 0.85rem',
          borderRadius: '9999px',
          background: 'rgba(6, 182, 212, 0.12)',
          border: '1px solid rgba(6, 182, 212, 0.3)',
          color: 'var(--secondary)',
          fontSize: '0.8rem',
          fontWeight: 700,
          marginBottom: '1rem'
        }}>
          <Info size={16} /> SYSTEM ARCHITECTURE & SOFTWARE DESIGN
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.75rem' }}>
          VoiceGuard AI Software Architecture
        </h1>
        <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
          Full-stack real-time speech processing, acoustic feature extraction, and machine learning classification pipeline.
        </p>
      </div>

      {/* Problem & Solution */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Info size={18} /> The Engineering Problem
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Modern voice applications, VoIP systems, and AI speech models suffer from ambient background noise, clipping distortion, low SNR, and unquantified vocal clarity. Existing solutions are either black-box opaque metrics or lack real-time WebSocket capabilities.
          </p>
        </div>

        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle size={18} /> The VoiceGuard Solution
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            VoiceGuard AI provides a modular, transparent signal processing engine using Librosa and Scikit-Learn. It extracts 36 acoustic feature dimensions per frame, computes an explainable 0-100 Voice Quality Score, streams real-time chunk metrics over WebSockets, and persists session history.
          </p>
        </div>
      </div>

      {/* Architecture Flow */}
      <div className="glass-card" style={{ marginBottom: '2.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Network size={22} color="var(--primary)" /> End-to-End System Dataflow
        </h3>

        <div style={{
          background: 'rgba(15, 23, 42, 0.9)',
          padding: '1.5rem',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-color)',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.825rem',
          lineHeight: 1.8,
          color: 'var(--text-muted)'
        }}>
          <div>[Browser MediaRecorder / Upload File]</div>
          <div style={{ color: 'var(--primary)' }}>   ↓ (REST API / WebSocket 16-bit PCM Stream)</div>
          <div>[FastAPI Web Server + Uvicorn]</div>
          <div style={{ color: 'var(--secondary)' }}>   ↓ (Librosa Signal Processor)</div>
          <div>[Audio Feature Vectorizer: 13 MFCCs, RMS, ZCR, Spectral Centroid, Rolloff, Bandwidth]</div>
          <div style={{ color: 'var(--accent)' }}>   ↓ (Trained Scikit-Learn Pipeline: Random Forest / Logistic Reg)</div>
          <div>[Frame Classification: Speech | Noise | Silence]</div>
          <div style={{ color: 'var(--success)' }}>   ↓ (Whisper Speech-to-Text & Transparent Scoring Engine)</div>
          <div>[SQLAlchemy ORM -&gt; SQLite / PostgreSQL Database]</div>
          <div style={{ color: '#fff' }}>   ↓ (JSON API Payload / Live WS Broadcast)</div>
          <div>[React SaaS Dashboard + Recharts Visualizations]</div>
        </div>
      </div>

      {/* ML Methodology */}
      <div className="glass-card" style={{ marginBottom: '2.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Cpu size={22} color="var(--secondary)" /> Machine Learning Methodology
        </h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1rem' }}>
          The machine learning pipeline automatically trains and compares two distinct classification algorithms on frame feature vectors:
        </p>

        <ul style={{ paddingLeft: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: '1.25rem' }}>
          <li><strong>Logistic Regression:</strong> Standardized linear baseline model for quick probabilistic boundary calculation.</li>
          <li><strong>Random Forest Classifier:</strong> Ensemble of 100 decision trees offering non-linear boundaries resilient to noise spikes.</li>
        </ul>

        <div style={{ background: 'rgba(15, 23, 42, 0.7)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', fontSize: '0.825rem', color: 'var(--text-main)' }}>
          <strong>Automated Model Selection:</strong> During training (`train.py`), both models are evaluated on Accuracy, Precision, Recall, macro F1-Score, and Confusion Matrices. The winner is serialized via <code>joblib.dump()</code> into <code>app/ml/model.pkl</code>.
        </div>
      </div>

      {/* Engineering Disclaimer */}
      <div className="disclaimer-box" style={{ marginBottom: '3rem' }}>
        <ShieldCheck size={20} style={{ flexShrink: 0 }} />
        <div>
          <strong>Medical & Psychological Disclaimer:</strong> VoiceGuard AI platform analytics are strictly engineering metrics designed for signal quality evaluation, audio system debugging, and computer science educational purposes. They do <strong>NOT</strong> provide medical, psychological, or clinical diagnoses.
        </div>
      </div>
    </div>
  );
};
