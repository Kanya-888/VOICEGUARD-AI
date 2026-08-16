import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { LineChart } from 'lucide-react';

export const AnalysisChart = ({ segments = [] }) => {
  const chartData = segments.map((seg, i) => ({
    time: `${seg.start_time}s`,
    confidence: Math.round(seg.confidence * 100),
    isSpeech: seg.prediction === 'speech' ? 100 : seg.prediction === 'noise' ? 40 : 10,
    prediction: seg.prediction
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div style={{
          background: 'rgba(15, 23, 42, 0.95)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.5rem 0.75rem',
          fontSize: '0.8rem'
        }}>
          <div style={{ color: 'var(--text-muted)' }}>Time: {data.time}</div>
          <div style={{ fontWeight: 700, color: 'var(--secondary)', textTransform: 'capitalize' }}>
            Class: {data.prediction}
          </div>
          <div style={{ color: 'var(--success)' }}>
            Confidence: {data.confidence}%
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card">
      <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <LineChart size={18} color="var(--secondary)" /> Frame Classification Confidence Curve
      </h3>

      <div style={{ width: '100%', height: 220 }}>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorConf" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.5}/>
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="confidence" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorConf)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-subtle)', fontSize: '0.85rem' }}>
            No chart data available
          </div>
        )}
      </div>
    </div>
  );
};
