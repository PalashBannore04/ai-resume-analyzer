/**
 * Home / Upload Page
 * Handles drag-and-drop file upload via react-dropzone, target job description input,
 * upload progress indication, and submission to the AI analysis pipeline.
 */

import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { analyzeResume, getErrorMessage } from '../api';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export default function Home() {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState(null);

  // Drag and Drop configuration using react-dropzone
  const onDrop = useCallback((acceptedFiles, fileRejections) => {
    setError(null);

    if (fileRejections && fileRejections.length > 0) {
      const rejection = fileRejections[0];
      const code = rejection.errors[0]?.code;
      if (code === 'file-too-large') {
        setError('The selected file exceeds the 5 MB size limit. Please choose a smaller resume document.');
      } else if (code === 'file-invalid-type') {
        setError('Invalid file format. Only .pdf and .docx files are accepted.');
      } else {
        setError(rejection.errors[0]?.message || 'File upload rejected.');
      }
      return;
    }

    if (acceptedFiles && acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxSize: MAX_FILE_SIZE_BYTES,
    multiple: false,
  });

  const handleRemoveFile = (e) => {
    e.stopPropagation();
    setFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please upload a resume file (.pdf or .docx) to proceed.');
      return;
    }

    setLoading(true);
    setError(null);
    setLoadingStep('Uploading and extracting digital text...');

    // Progress updates to give student great UX feedback
    const stepTimer1 = setTimeout(() => {
      setLoadingStep('Consulting AI Recruiter model...');
    }, 1800);

    const stepTimer2 = setTimeout(() => {
      setLoadingStep('Evaluating competencies, scoring, and synthesizing skill gaps...');
    }, 4500);

    try {
      const result = await analyzeResume(file, jobDescription);
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      // Navigate to the result page with the saved analysis ID
      navigate(`/result/${result.id}`, { state: { initialData: result } });
    } catch (err) {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      const friendlyMsg = getErrorMessage(err);
      setError(friendlyMsg);
      setLoading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 KB';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="page-wrapper home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-badge">
          <span className="sparkle-icon">✨</span> AI-Powered Recruiter Evaluation
        </div>
        <h1 className="hero-title">
          Elevate Your Resume with <span className="gradient-text">Precision AI Feedback</span>
        </h1>
        <p className="hero-description">
          Upload your resume in PDF or DOCX format. Get an objective 0–100 score, discover critical skill
          gaps compared to market expectations, and unlock actionable section-by-section improvements.
        </p>
      </section>

      {/* Main Upload Form Card */}
      <div className="upload-card">
        <form onSubmit={handleSubmit}>
          {/* Error Banner */}
          {error && (
            <div className="alert-banner alert-error" role="alert">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <div className="alert-content">
                <strong>Analysis Failed:</strong>
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* Drag & Drop Upload Zone */}
          <div className="form-group">
            <label className="form-label">
              Upload Resume Document <span className="required-star">*</span>
            </label>

            <div
              {...getRootProps()}
              className={`dropzone ${isDragActive ? 'dropzone-active' : ''} ${file ? 'dropzone-has-file' : ''}`}
            >
              <input {...getInputProps()} />

              {file ? (
                <div className="file-preview-box">
                  <div className="file-preview-icon">
                    {file.name.endsWith('.pdf') ? (
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <path d="M10 12h4"></path>
                        <path d="M10 16h4"></path>
                      </svg>
                    ) : (
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                      </svg>
                    )}
                  </div>
                  <div className="file-preview-meta">
                    <span className="file-name" title={file.name}>{file.name}</span>
                    <span className="file-size">{formatFileSize(file.size)}</span>
                  </div>
                  <button
                    type="button"
                    className="btn-remove-file"
                    onClick={handleRemoveFile}
                    title="Remove file"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>
                </div>
              ) : (
                <div className="dropzone-prompt">
                  <div className="dropzone-icon">
                    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="17 8 12 3 7 8"></polyline>
                      <line x1="12" y1="3" x2="12" y2="15"></line>
                    </svg>
                  </div>
                  <p className="dropzone-main-text">
                    {isDragActive ? 'Drop your resume file here...' : 'Drag & drop your resume file here, or click to browse'}
                  </p>
                  <p className="dropzone-sub-text">
                    Supports <strong>PDF</strong> and <strong>DOCX</strong> format (Max size: 5 MB)
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Optional Job Description Input */}
          <div className="form-group">
            <div className="label-with-tip">
              <label htmlFor="job-desc" className="form-label">
                Target Job Description <span className="optional-tag">(Optional)</span>
              </label>
              <span className="label-tip">Helps the AI identify missing requirements specific to your dream role</span>
            </div>
            <textarea
              id="job-desc"
              rows={4}
              className="form-textarea"
              placeholder="Paste the job description or role requirements here (e.g. 'Looking for a Data Science Intern with Python, PyTorch, SQL, data cleaning, and REST API experience...')"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Action Button */}
          <div className="form-actions">
            <button
              type="submit"
              className={`btn-primary btn-submit ${loading ? 'btn-loading' : ''}`}
              disabled={loading || !file}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  <span>Analyzing Resume...</span>
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                  </svg>
                  <span>Start AI Review</span>
                </>
              )}
            </button>
          </div>

          {/* Loading status message */}
          {loading && (
            <div className="loading-status-box">
              <div className="loading-progress-bar">
                <div className="progress-indeterminate"></div>
              </div>
              <p className="loading-text">{loadingStep}</p>
            </div>
          )}
        </form>
      </div>

      {/* Feature Highlights Grid */}
      <section className="features-grid">
        <div className="feature-item">
          <div className="feature-icon icon-emerald">📊</div>
          <h3>Recruiter-Grade Score</h3>
          <p>Get an objective rating from 0 to 100 based on quantifiable impact, clarity, and tech alignment.</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon icon-blue">🎯</div>
          <h3>Skill Gap Detection</h3>
          <p>Uncover in-demand tools, frameworks, and modern technologies missing from your profile.</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon icon-purple">💡</div>
          <h3>Actionable Advice</h3>
          <p>Clear, section-by-section suggestions showing you how to rewrite and improve your resume.</p>
        </div>
      </section>
    </div>
  );
}

