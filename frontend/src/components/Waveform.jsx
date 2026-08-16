import React, { useRef, useState } from 'react';
import { Play, Pause, Activity } from 'lucide-react';

export const Waveform = ({ audioUrl, segments = [], duration = 0 }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const getSegmentColor = (pred) => {
    switch (pred.toLowerCase()) {
      case 'speech': return 'var(--primary)';
      case 'noise': return 'var(--warning)';
      default: return 'rgba(148, 163, 184, 0.4)';
    }
  };

  return (
    <div className="glass-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Activity size={18} color="var(--primary)" /> Audio Timeline & Segment Classifier
        </h3>
        
        {audioUrl && (
          <button className="btn btn-secondary" onClick={togglePlay} style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}>
            {isPlaying ? <Pause size={14} /> : <Play size={14} />} {isPlaying ? 'Pause' : 'Play Audio'}
          </button>
        )}
      </div>

      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={() => setIsPlaying(false)}
          style={{ display: 'none' }}
        />
      )}

      {/* Segment Classification Bar */}
      <div style={{ position: 'relative', width: '100%', height: '48px', background: 'rgba(15, 23, 42, 0.9)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border-color)', display: 'flex', marginBottom: '0.75rem' }}>
        {segments.length > 0 ? (
          segments.map((seg, idx) => {
            const segDuration = seg.end_time - seg.start_time;
            const pct = duration > 0 ? (segDuration / duration) * 100 : (100 / segments.length);
            return (
              <div
                key={idx}
                style={{
                  width: `${pct}%`,
                  height: '100%',
                  backgroundColor: getSegmentColor(seg.prediction),
                  opacity: 0.85,
                  borderRight: '1px solid rgba(0,0,0,0.3)',
                  transition: 'opacity 0.2s ease',
                  cursor: 'pointer'
                }}
                title={`${seg.start_time}s - ${seg.end_time}s: ${seg.prediction.toUpperCase()} (${(seg.confidence * 100).toFixed(0)}%)`}
              />
            );
          })
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', color: 'var(--text-subtle)', fontSize: '0.8rem' }}>
            No classified segments available
          </div>
        )}
      </div>

      {/* Segment Legend */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'var(--primary)' }} /> Speech
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'var(--warning)' }} /> Noise
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(148, 163, 184, 0.4)' }} /> Silence
          </span>
        </div>
        <div className="font-mono">
          Duration: {duration}s
        </div>
      </div>
    </div>
  );
};
