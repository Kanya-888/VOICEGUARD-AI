import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Dashboard } from './pages/Dashboard';
import { History } from './pages/History';
import { About } from './pages/About';

export function App() {
  return (
    <Router>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/history" element={<History />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>
        <footer style={{
          borderTop: '1px solid var(--border-color)',
          padding: '1.5rem 0',
          textAlign: 'center',
          fontSize: '0.8rem',
          color: 'var(--text-subtle)',
          background: 'rgba(11, 15, 25, 0.95)'
        }}>
          <div className="container">
            VoiceGuard AI © 2026 — Real-Time Speech Quality, Noise & Intelligence Platform.
            <div style={{ fontSize: '0.75rem', marginTop: '0.35rem', color: 'var(--text-subtle)' }}>
              Built with Python, FastAPI, Librosa, PyTorch, Whisper, React & Vite. Engineering metrics only.
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
