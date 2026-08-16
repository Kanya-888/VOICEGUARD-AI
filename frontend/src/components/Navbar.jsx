import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Shield, Activity, History, Info, Server } from 'lucide-react';
import { checkHealth } from '../services/api';

export const Navbar = () => {
  const [serverStatus, setServerStatus] = useState('checking');

  useEffect(() => {
    const verifyHealth = async () => {
      try {
        const res = await checkHealth();
        if (res.status === 'healthy') {
          setServerStatus('online');
        } else {
          setServerStatus('offline');
        }
      } catch (err) {
        setServerStatus('offline');
      }
    };
    verifyHealth();
    const interval = setInterval(verifyHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header style={{
      background: 'rgba(11, 15, 25, 0.85)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-color)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: '1rem',
        paddingBottom: '1rem'
      }}>
        {/* Brand Logo */}
        <NavLink to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)'
          }}>
            <Shield size={22} color="#fff" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.02em' }} className="text-gradient">
              VOICEGUARD <span style={{ color: 'var(--secondary)', fontSize: '0.85em' }}>AI</span>
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', fontWeight: 600, letterSpacing: '0.05em' }}>
              SPEECH QUALITY PLATFORM
            </div>
          </div>
        </NavLink>

        {/* Navigation Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <NavLink to="/" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
            <Activity size={16} /> Home
          </NavLink>
          <NavLink to="/dashboard" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
            <Shield size={16} /> Dashboard
          </NavLink>
          <NavLink to="/history" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
            <History size={16} /> History
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
            <Info size={16} /> Architecture
          </NavLink>
        </nav>

        {/* Server Status Badge */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.35rem 0.75rem',
          borderRadius: '9999px',
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid var(--border-color)',
          fontSize: '0.75rem',
          fontWeight: 600
        }}>
          <Server size={14} color="var(--text-muted)" />
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: serverStatus === 'online' ? 'var(--success)' : 'var(--danger)',
            boxShadow: serverStatus === 'online' ? '0 0 8px var(--success)' : '0 0 8px var(--danger)'
          }} />
          <span style={{ color: 'var(--text-muted)' }}>
            API: {serverStatus === 'online' ? 'Connected' : 'Offline'}
          </span>
        </div>
      </div>
    </header>
  );
};
