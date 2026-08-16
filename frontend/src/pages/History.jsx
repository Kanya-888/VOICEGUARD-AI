import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { History as HistoryIcon, Trash2, Eye, Search, FileAudio } from 'lucide-react';
import { getSessions, getAnalysis, deleteAudio } from '../services/api';

export const History = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);

  const navigate = useNavigate();

  const loadHistory = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await getSessions(0, 100);
      setSessions(data);
    } catch (err) {
      console.error('Failed to load sessions:', err);
      setErrorMsg('Failed to retrieve recording history from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleViewDetails = async (recordingId) => {
    try {
      const analysisData = await getAnalysis(recordingId);
      navigate('/dashboard', { state: { analysis: analysisData } });
    } catch (err) {
      alert('Could not load analysis details for this recording.');
    }
  };

  const handleDelete = async (recordingId) => {
    if (window.confirm('Are you sure you want to delete this recording and all associated analytics?')) {
      try {
        await deleteAudio(recordingId);
        setSessions((prev) => prev.filter((item) => item.recording_id !== recordingId));
      } catch (err) {
        alert('Failed to delete recording.');
      }
    }
  };

  const filteredSessions = sessions.filter((s) =>
    s.filename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getBadgeClass = (score) => {
    if (!score) return 'badge-improvement';
    if (score >= 90) return 'badge-excellent';
    if (score >= 75) return 'badge-good';
    if (score >= 60) return 'badge-fair';
    return 'badge-improvement';
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <HistoryIcon size={26} color="var(--primary)" /> Recording History
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Stored audio analysis sessions, acoustic scores, and transcript history.
          </p>
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={16} color="var(--text-subtle)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search filenames..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.6rem 0.85rem 0.6rem 2.4rem',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-main)',
              fontSize: '0.875rem',
              outline: 'none'
            }}
          />
        </div>
      </div>

      {errorMsg && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: 'var(--radius-sm)',
          padding: '1rem',
          color: 'var(--danger)',
          fontSize: '0.875rem',
          marginBottom: '1.5rem'
        }}>
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-muted)' }}>
          Loading recorded sessions...
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <FileAudio size={48} color="var(--text-subtle)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>No Sessions Found</h3>
          <p style={{ color: 'var(--text-subtle)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            {searchTerm ? 'No recordings match your search criteria.' : 'You have not analyzed any audio recordings yet.'}
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Record or Upload Audio
          </button>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: 'rgba(15, 23, 42, 0.9)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '1rem 1.25rem' }}>Filename</th>
                  <th style={{ padding: '1rem' }}>Date Recorded</th>
                  <th style={{ padding: '1rem' }}>Duration</th>
                  <th style={{ padding: '1rem' }}>Quality Score</th>
                  <th style={{ padding: '1rem' }}>Speech %</th>
                  <th style={{ padding: '1rem' }}>Noise %</th>
                  <th style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSessions.map((row) => (
                  <tr key={row.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s ease' }}>
                    <td style={{ padding: '1rem 1.25rem', fontWeight: 600, color: '#fff' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileAudio size={16} color="var(--primary)" />
                        {row.filename}
                      </div>
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>
                      {new Date(row.created_at).toLocaleString()}
                    </td>
                    <td style={{ padding: '1rem' }} className="font-mono">
                      {row.duration}s
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {row.quality_score !== null ? (
                        <span className={`badge ${getBadgeClass(row.quality_score)}`}>
                          {row.quality_score} ({row.category || 'Good'})
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-subtle)' }}>Pending</span>
                      )}
                    </td>
                    <td style={{ padding: '1rem' }} className="font-mono">
                      {row.speech_percentage !== null ? `${row.speech_percentage}%` : '--'}
                    </td>
                    <td style={{ padding: '1rem' }} className="font-mono">
                      {row.noise_score !== null ? `${Math.round(100 - row.noise_score)}%` : '--'}
                    </td>
                    <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          className="btn btn-secondary"
                          onClick={() => handleViewDetails(row.recording_id)}
                          style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
                          title="View Full Dashboard Analysis"
                        >
                          <Eye size={14} /> View
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(row.recording_id)}
                          style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
                          title="Delete Session"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
