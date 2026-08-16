import React from 'react';
import { ShieldCheck, Info } from 'lucide-react';

export const QualityScore = ({ score = 85, category = 'Good', componentScores = {}, explanation = '' }) => {
  const getBadgeClass = (cat) => {
    switch (cat.toLowerCase()) {
      case 'excellent': return 'badge-excellent';
      case 'good': return 'badge-good';
      case 'fair': return 'badge-fair';
      default: return 'badge-improvement';
    }
  };

  const getScoreColor = (sc) => {
    if (sc >= 90) return 'var(--success)';
    if (sc >= 75) return 'var(--secondary)';
    if (sc >= 60) return 'var(--warning)';
    return 'var(--danger)';
  };

  const scoreColor = getScoreColor(score);
  const circumference = 2 * Math.PI * 52;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="glass-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={20} color={scoreColor} /> Voice Quality Score
        </h3>
        <span className={`badge ${getBadgeClass(category)}`}>
          {category}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '1.5rem', alignItems: 'center' }}>
        {/* SVG Circular Radial Gauge */}
        <div style={{ position: 'relative', width: '130px', height: '130px', margin: '0 auto' }}>
          <svg width="130" height="130" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="10"
            />
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke={scoreColor}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
              style={{ transition: 'stroke-dashoffset 1s ease' }}
            />
          </svg>
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span style={{ fontSize: '2.2rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#fff', lineHeight: 1 }}>
              {score}
            </span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', fontWeight: 600 }}>OUT OF 100</span>
          </div>
        </div>

        {/* Component Scores Breakdown */}
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {Object.entries(componentScores).map(([key, val]) => (
              <div key={key}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.2rem', color: 'var(--text-muted)' }}>
                  <span>{key}</span>
                  <span className="font-mono" style={{ fontWeight: 600, color: '#fff' }}>{val}%</span>
                </div>
                <div style={{ width: '100%', height: '5px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: `${val}%`, height: '100%', background: getScoreColor(val), transition: 'width 0.8s ease' }} />
                </div>
              </div>
            ))}
          </div>

          {explanation && (
            <div style={{ marginTop: '0.85rem', fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
              {explanation}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
