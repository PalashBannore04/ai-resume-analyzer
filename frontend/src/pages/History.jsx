/**
 * History Page
 * Displays a table of all previous resume analyses stored in the PostgreSQL database.
 * Supports viewing full reports, search filtering, and deleting records.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAnalyses, deleteAnalysis, getErrorMessage } from '../api';
import { getScoreColor } from '../components/ScoreGauge';

export default function History() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchAnalyses = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAnalyses();
      setAnalyses(data || []);
      setLoading(false);
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalyses();
  }, []);

  const handleDelete = async (id, filename) => {
    const confirmed = window.confirm(`Are you sure you want to delete the analysis for "${filename}"?`);
    if (!confirmed) return;

    setDeletingId(id);
    try {
      await deleteAnalysis(id);
      // Remove from state immediately
      setAnalyses((prev) => prev.filter((item) => item.id !== id));
      setDeletingId(null);
    } catch (err) {
      alert(`Failed to delete record: ${getErrorMessage(err)}`);
      setDeletingId(null);
    }
  };

  const filteredAnalyses = analyses.filter((item) =>
    (item.filename || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="page-wrapper history-page">
      {/* Page Title & Search Bar */}
      <div className="history-header">
        <div>
          <h1 className="page-title">Analysis History</h1>
          <p className="page-subtitle">
            Review past resume evaluations, track score progressions, and manage records.
          </p>
        </div>

        <div className="history-actions">
          <Link to="/" className="btn-primary btn-sm">
            + New Analysis
          </Link>
        </div>
      </div>

      {/* Search Filter */}
      <div className="search-bar-wrapper">
        <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input
          type="text"
          className="search-input"
          placeholder="Filter by filename..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {searchTerm && (
          <button className="clear-search" onClick={() => setSearchTerm('')}>
            ✕
          </button>
        )}
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert-banner alert-error" style={{ marginBottom: '1.5rem' }}>
          <p>{error}</p>
        </div>
      )}

      {/* Loading Spinner */}
      {loading ? (
        <div className="loading-center">
          <div className="spinner-large"></div>
          <p className="loading-label">Fetching history records from PostgreSQL database...</p>
        </div>
      ) : analyses.length === 0 ? (
        /* Empty State */
        <div className="empty-state-card">
          <div className="empty-icon">📁</div>
          <h3>No Analyses Found</h3>
          <p>You haven't analyzed any resumes yet. Upload a resume to get your first AI recruiter review!</p>
          <Link to="/" className="btn-primary" style={{ marginTop: '1rem' }}>
            Upload First Resume
          </Link>
        </div>
      ) : filteredAnalyses.length === 0 ? (
        <div className="empty-state-card">
          <p>No resumes matching "{searchTerm}".</p>
        </div>
      ) : (
        /* History Table */
        <div className="table-responsive card">
          <table className="history-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Resume Document</th>
                <th>Recruiter Score</th>
                <th>Analyzed Date</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAnalyses.map((item) => {
                const color = getScoreColor(item.score);
                const isDeleting = deletingId === item.id;

                return (
                  <tr key={item.id} className={isDeleting ? 'row-deleting' : ''}>
                    <td className="id-cell">#{item.id}</td>
                    <td className="filename-cell">
                      <div className="file-info-inline">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                          <polyline points="14 2 14 8 20 8"></polyline>
                        </svg>
                        <span className="file-title" title={item.filename}>
                          {item.filename}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span
                        className="score-pill"
                        style={{
                          backgroundColor: `${color}18`,
                          color: color,
                          borderColor: `${color}40`,
                        }}
                      >
                        {item.score} / 100
                      </span>
                    </td>
                    <td className="date-cell">{formatDate(item.created_at)}</td>
                    <td className="actions-cell text-right">
                      <Link to={`/result/${item.id}`} className="btn-table-action btn-view" title="View details">
                        View
                      </Link>
                      <button
                        onClick={() => handleDelete(item.id, item.filename)}
                        disabled={isDeleting}
                        className="btn-table-action btn-delete"
                        title="Delete analysis"
                      >
                        {isDeleting ? '...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

