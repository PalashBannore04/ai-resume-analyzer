/**
 * Navigation Bar Component
 * Displays application branding, navigation links, and real-time backend health status.
 */

import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { checkHealth } from '../api';

export default function Navbar() {
  const [health, setHealth] = useState({ online: false, provider: 'checking...', db: '...' });

  useEffect(() => {
    let isMounted = true;
    const fetchHealth = async () => {
      try {
        const data = await checkHealth();
        if (isMounted) {
          setHealth({
            online: data.status === 'ok',
            provider: data.provider || 'gemini',
            db: data.database || 'connected',
          });
        }
      } catch (err) {
        if (isMounted) {
          setHealth({ online: false, provider: 'offline', db: 'disconnected' });
        }
      }
    };

    fetchHealth();
    const interval = setInterval(fetchHealth, 30000); // Check every 30s
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <header className="navbar-header">
      <div className="navbar-container">
        {/* Brand Logo */}
        <NavLink to="/" className="navbar-brand">
          <div className="brand-icon-wrapper">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-title">AI Resume Analyzer</span>
            <span className="brand-subtitle">Recruiter Intelligence Engine</span>
          </div>
        </NavLink>

        {/* Navigation Links */}
        <nav className="navbar-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            <span>Analyze Resume</span>
          </NavLink>

          <NavLink
            to="/history"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <span>History</span>
          </NavLink>
        </nav>

        {/* Backend Health Pill */}
        <div className="navbar-status">
          <div
            className={`status-pill ${health.online ? 'status-online' : 'status-offline'}`}
            title={`Backend: ${health.online ? 'Online' : 'Offline'} | Provider: ${health.provider} | Database: ${health.db}`}
          >
            <span className="status-dot"></span>
            <span className="status-label">
              {health.online ? `API: ${health.provider}` : 'API: Offline'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

