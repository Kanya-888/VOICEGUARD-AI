import React from 'react';
import { Volume2, Zap } from 'lucide-react';

export const NoiseMeter = ({ snrDb = 24.5, noiseScore = 80 }) => {
  const noiseLevelPct = Math.max(0, Math.min(100, 100 - noiseScore));

  return (
    <div className="glass-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <h4 style={{ fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}>
          <Volume2 size={18} color="var(--secondary)" /> Ambient Noise & SNR
        </h4>
        <span className="font-mono" style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--secondary)' }}>
          {snrDb} dB SNR
        </span>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-subtle)', marginBottom: '0.35rem' }}>
          <span>Noise Floor Level</span>
          <span>{noiseLevelPct}%</span>
        </div>
        <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{
            width: `${noiseLevelPct}%`,
            height: '100%',
            background: noiseLevelPct > 40 ? 'var(--warning)' : 'var(--success)',
            transition: 'width 0.6s ease'
          }} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', textAlign: 'center' }}>
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '0.6rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', fontWeight: 600 }}>SNR CLASSIFICATION</div>
          <div style={{ fontSize: '0.875rem', fontWeight: 700, color: snrDb > 20 ? 'var(--success)' : 'var(--warning)', marginTop: '0.2rem' }}>
            {snrDb > 25 ? 'Studio / Clean' : snrDb > 15 ? 'Moderate Ambient' : 'High Noise Floor'}
          </div>
        </div>
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '0.6rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', fontWeight: 600 }}>NOISE SCORE</div>
          <div className="font-mono" style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.2rem' }}>
            {noiseScore}/100
          </div>
        </div>
      </div>
    </div>
  );
};
