import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, MessageSquare, Volume2, Clock, Zap, FileText, Activity, Radio, Play, Pause } from 'lucide-react';

import { QualityScore } from '../components/QualityScore';
import { NoiseMeter } from '../components/NoiseMeter';
import { SpeechMeter } from '../components/SpeechMeter';
import { Waveform } from '../components/Waveform';
import { MetricCard } from '../components/MetricCard';
import { AnalysisChart } from '../components/AnalysisChart';
import { getAnalysis, getSessions } from '../services/api';

export const Dashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [analysisData, setAnalysisData] = useState(location.state?.analysis || null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // WebSocket Live Streaming Test state
  const [wsConnected, setWsConnected] = useState(false);
  const [liveMetrics, setLiveMetrics] = useState(null);
  const wsRef = useRef(null);
  const audioCtxRef = useRef(null);
  const processorRef = useRef(null);

  useEffect(() => {
    // If no analysis in state, load latest session or prompt selection
    if (!analysisData) {
      const fetchLatestSession = async () => {
        setLoading(true);
        try {
          const sessions = await getSessions(0, 1);
          if (sessions.length > 0) {
            const data = await getAnalysis(sessions[0].recording_id);
            setAnalysisData(data);
          }
        } catch (err) {
          setErrorMsg('No recent analysis found. Please upload or record an audio file on Home page.');
        } finally {
          setLoading(false);
        }
      };
      fetchLatestSession();
    }
  }, []);

  // WebSocket Live Stream Control
  const toggleWebSocketStream = async () => {
    if (wsConnected) {
      // Disconnect
      if (processorRef.current) processorRef.current.disconnect();
      if (audioCtxRef.current) audioCtxRef.current.close();
      if (wsRef.current) wsRef.current.close();
      setWsConnected(false);
      setLiveMetrics(null);
      return;
    }

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/audio/live_demo_${Date.now()}`;
      const ws = new WebSocket(wsUrl);

      ws.onopen = async () => {
        setWsConnected(true);
        // Start streaming mic audio PCM chunks
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const audioCtx = new AudioCtx({ sampleRate: 16000 });
        audioCtxRef.current = audioCtx;

        const source = audioCtx.createMediaStreamSource(stream);
        const processor = audioCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (e) => {
          if (ws.readyState === WebSocket.OPEN) {
            const inputData = e.inputBuffer.getChannelData(0);
            // Convert float32 [-1, 1] to Int16 PCM bytes
            const pcm16 = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) {
              pcm16[i] = Math.max(-1, Math.min(1, inputData[i])) * 32767;
            }
            ws.send(pcm16.buffer);
          }
        };

        source.connect(processor);
        processor.connect(audioCtx.destination);
      };

      ws.onmessage = (event) => {
        const payload = JSON.parse(event.data);
        setLiveMetrics(payload);
      };

      ws.onerror = (err) => {
        console.error('WebSocket Error:', err);
        setWsConnected(false);
      };

      ws.onclose = () => {
        setWsConnected(false);
      };

      wsRef.current = ws;
    } catch (err) {
      console.error('Failed to connect WebSocket stream:', err);
      setWsConnected(false);
    }
  };

  useEffect(() => {
    return () => {
      if (processorRef.current) processorRef.current.disconnect();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') audioCtxRef.current.close();
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '5rem 1rem' }}>
        <div className="pulse" style={{ fontSize: '1.25rem', color: 'var(--primary)', fontWeight: 700 }}>
          Loading Voice Analytics Dashboard...
        </div>
      </div>
    );
  }

  if (errorMsg || !analysisData) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1rem' }}>No Active Session Selected</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{errorMsg || 'Please record or upload an audio file to view analytics.'}</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Go to Home & Record
        </button>
      </div>
    );
  }

  const {
    recording_id,
    filename,
    duration,
    quality_score,
    category,
    noise_score,
    speech_percentage,
    silence_percentage,
    speaking_rate_wpm,
    sentiment,
    snr_db,
    transcript,
    segments,
    component_scores,
    disclaimer
  } = analysisData;

  const audioUrl = `/uploads/${filename}`;

  return (
    <div className="container">
      {/* Dashboard Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            SESSION ANALYTICS • ID: {recording_id.slice(0, 8)}
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em', marginTop: '0.15rem' }}>
            {filename}
          </h1>
        </div>

        {/* Live WebSocket Test Panel Button */}
        <button
          className={`btn ${wsConnected ? 'btn-danger' : 'btn-secondary'}`}
          onClick={toggleWebSocketStream}
        >
          <Radio size={18} className={wsConnected ? 'pulse' : ''} />
          {wsConnected ? 'Stop Live WebSocket Stream' : 'Test Live WebSocket Analysis'}
        </button>
      </div>

      {/* Live WebSocket Real-Time Feedback Widget */}
      {wsConnected && (
        <div className="glass-card" style={{ marginBottom: '2rem', borderColor: 'var(--secondary)', background: 'rgba(6, 182, 212, 0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--secondary)' }}>
              <Radio size={18} className="pulse" /> Live Streaming WebSocket Feed (/ws/audio)
            </h4>
            <span className="badge badge-good">STREAMING LIVE</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', textAlign: 'center' }}>
            <div style={{ background: 'rgba(15, 23, 42, 0.7)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)' }}>PREDICTED CLASS</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase', marginTop: '0.2rem' }}>
                {liveMetrics?.prediction || 'Detecting...'}
              </div>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.7)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)' }}>SPEECH PROBABILITY</div>
              <div className="font-mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--secondary)', marginTop: '0.2rem' }}>
                {liveMetrics ? `${(liveMetrics.speech_probability * 100).toFixed(0)}%` : '--'}
              </div>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.7)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)' }}>NOISE LEVEL</div>
              <div className="font-mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--warning)', marginTop: '0.2rem' }}>
                {liveMetrics ? `${(liveMetrics.noise_level * 100).toFixed(0)}%` : '--'}
              </div>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.7)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)' }}>LIVE QUALITY SCORE</div>
              <div className="font-mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--success)', marginTop: '0.2rem' }}>
                {liveMetrics ? liveMetrics.quality_score : '--'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <MetricCard
          icon={MessageSquare}
          title="Speech Ratio"
          value={speech_percentage}
          unit="%"
          subtitle="Active speech frame ratio"
          accentColor="var(--primary)"
        />

        <MetricCard
          icon={Volume2}
          title="Signal Noise SNR"
          value={snr_db}
          unit="dB"
          subtitle="Signal to noise floor ratio"
          accentColor="var(--secondary)"
        />

        <MetricCard
          icon={Clock}
          title="Speaking Rate"
          value={speaking_rate_wpm}
          unit="WPM"
          subtitle="Words per speaking minute"
          accentColor="var(--success)"
        />

        <MetricCard
          icon={Zap}
          title="Speech Tone"
          value={sentiment}
          unit=""
          subtitle="Acoustic sentiment classifier"
          accentColor="var(--accent)"
        />
      </div>

      {/* Middle Grid: Quality Score Radial & Segment Distribution */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <QualityScore
          score={quality_score}
          category={category}
          componentScores={component_scores}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <NoiseMeter snrDb={snr_db} noiseScore={noise_score} />
          <SpeechMeter speechPct={speech_percentage} silencePct={silence_percentage} noisePct={roundPct(100 - speech_percentage - silence_percentage)} />
        </div>
      </div>

      {/* Waveform & Timeline Visualizer */}
      <div style={{ marginBottom: '2rem' }}>
        <Waveform audioUrl={audioUrl} segments={segments} duration={duration} />
      </div>

      {/* Bottom Grid: Recharts Curve & Transcript Viewer */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <AnalysisChart segments={segments} />

        {/* Speech-to-Text Transcript Viewer */}
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={18} color="var(--primary)" /> Whisper Speech Transcript
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 600 }}>
              {transcript?.word_count || 0} WORDS
            </span>
          </div>

          <div style={{
            background: 'rgba(15, 23, 42, 0.8)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            padding: '1rem',
            minHeight: '160px',
            maxHeight: '220px',
            overflowY: 'auto',
            fontSize: '0.925rem',
            lineHeight: 1.6,
            color: 'var(--text-main)'
          }}>
            {transcript?.text ? (
              `"${transcript.text}"`
            ) : (
              <span style={{ color: 'var(--text-subtle)' }}>No transcript text available for this recording.</span>
            )}
          </div>
        </div>
      </div>

      {/* Engineering Disclaimer */}
      <div className="disclaimer-box" style={{ marginBottom: '3rem' }}>
        <ShieldCheck size={20} style={{ flexShrink: 0 }} />
        <div>{disclaimer}</div>
      </div>
    </div>
  );
};

const roundPct = (num) => Math.max(0, Math.round(num * 10) / 10);
