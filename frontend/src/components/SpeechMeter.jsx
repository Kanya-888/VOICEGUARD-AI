import React from 'react';
import { MessageSquare, PieChart } from 'lucide-react';

export const SpeechMeter = ({ speechPct = 65, silencePct = 20, noisePct = 15 }) => {
  return (
    <div className="glass-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <h4 style={{ fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}>
          <MessageSquare size={18} color="var(--primary)" /> Audio Segment Distribution
        </h4>
        <span className="font-mono" style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary)' }}>
          {speechPct}% Speech
        </span>
      </div>

      {/* Multi-segment progress bar */}
      <div style={{ width: '100%', height: '12px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '6px', overflow: 'hidden', display: 'flex', marginBottom: '1.25rem' }}>
        <div style={{ width: `${speechPct}%`, height: '100%', background: 'var(--primary)' }} title={`Speech: ${speechPct}%`} />
        <div style={{ width: `${noisePct}%`, height: '100%', background: 'var(--warning)' }} title={`Noise: ${noisePct}%`} />
        <div style={{ width: `${silencePct}%`, height: '100%', background: 'var(--text-subtle)' }} title={`Silence: ${silencePct}%`} />
      </div>

      {/* Legend Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', textAlign: 'center' }}>
        <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700 }}>SPEECH</div>
          <div className="font-mono" style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: '0.15rem' }}>{speechPct}%</div>
        </div>
        <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--warning)', fontWeight: 700 }}>NOISE</div>
          <div className="font-mono" style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: '0.15rem' }}>{noisePct}%</div>
        </div>
        <div style={{ background: 'rgba(148, 163, 184, 0.1)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(148, 163, 184, 0.2)' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', fontWeight: 700 }}>SILENCE</div>
          <div className="font-mono" style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: '0.15rem' }}>{silencePct}%</div>
        </div>
      </div>
    </div>
  );
};
