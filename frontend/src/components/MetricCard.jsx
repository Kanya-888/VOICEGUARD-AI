import React from 'react';

export const MetricCard = ({ icon: Icon, title, value, unit = '', subtitle, accentColor = 'var(--primary)' }) => {
  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '120px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-muted)' }}>
          {title}
        </span>
        {Icon && (
          <div style={{
            padding: '0.4rem',
            borderRadius: '8px',
            background: `${accentColor}18`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Icon size={18} color={accentColor} />
          </div>
        )}
      </div>

      <div style={{ marginTop: '0.75rem' }}>
        <div style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#fff' }} className="font-mono">
          {value} <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-subtle)' }}>{unit}</span>
        </div>
        {subtitle && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginTop: '0.25rem' }}>
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};
