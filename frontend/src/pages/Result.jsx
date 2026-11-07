/**
 * Result Page
 * Displays the comprehensive AI evaluation for a specific resume analysis:
 * - Interactive score gauge (recharts)
 * - Executive summary
 * - Key strengths
 * - Identified skill gaps (rendered as tags)
 * - Section-by-section actionable improvement advice
 */

import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import ScoreGauge, { getScoreColor } from '../components/ScoreGauge';
import CareerCoachChat from '../components/CareerCoachChat';
import { getAnalysisDetail, getErrorMessage } from '../api';

export default function Result() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // If passed from Home navigate state, use immediately to avoid loading flash
  const [data, setData] = useState(location.state?.initialData || null);
  const [loading, setLoading] = useState(!location.state?.initialData);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (data && String(data.id) === String(id)) {
      return;
    }

    let isMounted = true;
    const fetchDetail = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await getAnalysisDetail(id);
        if (isMounted) {
          setData(result);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(getErrorMessage(err));
          setLoading(false);
        }
      }
    };

    fetchDetail();
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="page-wrapper loading-center">
        <div className="spinner-large"></div>
        <p className="loading-label">Loading analysis results...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="page-wrapper">
        <div className="alert-banner alert-error">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <div className="alert-content">
            <h3>Unable to load analysis</h3>
            <p>{error || 'No analysis record found with this ID.'}</p>
          </div>
        </div>
        <div className="error-actions" style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <Link to="/" className="btn-primary">
            Upload a Resume
          </Link>
          <Link to="/history" className="btn-secondary" style={{ marginLeft: '1rem' }}>
            View History
          </Link>
        </div>
      </div>
    );
  }

  const analysis = data.result_json || {};
  const score = analysis.score ?? data.score ?? 0;
  const scoreColor = getScoreColor(score);
  const formattedDate = data.created_at
    ? new Date(data.created_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <div className="page-wrapper result-page">
      {/* Result Header & Actions */}
      <div className="result-header">
        <div className="result-meta">
          <div className="result-file-badge">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
            </svg>
            <span className="result-filename">{data.filename}</span>
          </div>
          {formattedDate && <span className="result-date">Analyzed on {formattedDate}</span>}
        </div>

        <div className="result-actions no-print">
          <button onClick={() => window.print()} className="btn-secondary btn-sm" title="Print or save as PDF">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 6 2 18 2 18 9"></polyline>
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
              <rect x="6" y="14" width="12" height="8"></rect>
            </svg>
            Print / Save
          </button>
          <Link to="/" className="btn-primary btn-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            New Analysis
          </Link>
        </div>
      </div>

      {/* Target Job Benchmark Banner (if applied) */}
      {data.job_description && (
        <div className="job-context-banner">
          <span className="context-label">Target Job Role Applied:</span>
          <p className="context-preview">"{data.job_description}"</p>
        </div>
      )}

      {/* Top Overview: Score Gauge & Executive Summary */}
      <div className="overview-grid">
        {/* Score Card */}
        <div className="card score-card">
          <div className="card-header-simple">
            <h3>Overall Recruiter Score</h3>
          </div>
          <ScoreGauge score={score} size={240} />
          <p className="score-explanation">
            Evaluated on technical relevance, quantifiable outcomes, clarity of layout, and competency depth.
          </p>
        </div>

        {/* Executive Summary Card */}
        <div className="card summary-card">
          <div className="card-header-simple">
            <div className="icon-title">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
              <h3>Recruiter Executive Summary</h3>
            </div>
          </div>
          <div className="summary-body">
            <p className="summary-text">{analysis.summary}</p>
          </div>

          <div className="summary-quick-stats">
            <div className="quick-stat">
              <span className="stat-value" style={{ color: scoreColor }}>{score}/100</span>
              <span className="stat-label">Readiness</span>
            </div>
            <div className="quick-stat">
              <span className="stat-value text-emerald">{analysis.strengths?.length || 0}</span>
              <span className="stat-label">Strengths</span>
            </div>
            <div className="quick-stat">
              <span className="stat-value text-rose">{analysis.skill_gaps?.length || 0}</span>
              <span className="stat-label">Skill Gaps</span>
            </div>
          </div>
        </div>
      </div>

      {/* Two-Column: Strengths & Skill Gaps */}
      <div className="insights-grid">
        {/* Key Strengths */}
        <div className="card strengths-card">
          <div className="card-header-styled header-emerald">
            <div className="header-icon-box">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </div>
            <h3>Candidate Strengths</h3>
          </div>
          <ul className="strengths-list">
            {(analysis.strengths || []).map((strength, index) => (
              <li key={index} className="strength-item">
                <span className="check-bullet">✓</span>
                <span className="strength-text">{strength}</span>
              </li>
            ))}
            {(!analysis.strengths || analysis.strengths.length === 0) && (
              <li className="empty-notice">No specific strengths highlighted.</li>
            )}
          </ul>
        </div>

        {/* Identified Skill Gaps */}
        <div className="card skill-gaps-card">
          <div className="card-header-styled header-rose">
            <div className="header-icon-box">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
            </div>
            <h3>Critical Skill Gaps</h3>
          </div>
          <p className="card-subtitle">
            Tools, architectures, or competencies missing compared to top industry candidates:
          </p>
          <div className="skill-tags-wrapper">
            {(analysis.skill_gaps || []).map((gap, index) => (
              <span key={index} className="skill-tag">
                <span className="tag-dot"></span>
                {gap}
              </span>
            ))}
            {(!analysis.skill_gaps || analysis.skill_gaps.length === 0) && (
              <p className="empty-notice">No major skill gaps detected!</p>
            )}
          </div>
        </div>
      </div>

      {/* Interactive AI Career & Skill Gap Remediation Coach Chatbot */}
      <CareerCoachChat
        analysisId={data.id}
        candidateScore={score}
        skillGaps={analysis.skill_gaps}
      />

      {/* Section-by-Section Improvement Suggestions */}
      <div className="card suggestions-card">
        <div className="card-header-styled header-indigo">
          <div className="header-icon-box">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
            </svg>
          </div>
          <div>
            <h3>Section-by-Section Improvement Roadmap</h3>
            <p className="header-desc">
              Concrete revisions tailored to each section of your resume to increase callback rates.
            </p>
          </div>
        </div>

        <div className="suggestions-list">
          {(analysis.suggestions || []).map((item, index) => (
            <div key={index} className="suggestion-item">
              <div className="suggestion-section-badge">
                <span className="section-pill">{item.section}</span>
              </div>
              <div className="suggestion-advice">
                <p>{item.advice}</p>
              </div>
            </div>
          ))}
          {(!analysis.suggestions || analysis.suggestions.length === 0) && (
            <p className="empty-notice">No section improvements suggested.</p>
          )}
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bottom-nav no-print">
        <Link to="/history" className="btn-secondary">
          ← View All Past Analyses
        </Link>
        <Link to="/" className="btn-primary">
          Analyze Another Resume →
        </Link>
      </div>
    </div>
  );
}

