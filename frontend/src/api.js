/**
 * API Client Module
 * Configured Axios instance and helper methods for communicating with the FastAPI backend.
 */

import axios from 'axios';

// Get base URL from environment or default to local FastAPI server
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000, // 2-minute timeout for AI processing
});

/**
 * Extracts a human-friendly error message from Axios errors.
 */
export const getErrorMessage = (error) => {
  if (error.response) {
    // Backend returned an HTTP error response
    const detail = error.response.data?.detail;
    if (typeof detail === 'string') {
      return detail;
    } else if (Array.isArray(detail)) {
      // Pydantic validation errors
      return detail.map((err) => `${err.loc?.join('.') || 'field'}: ${err.msg}`).join(', ');
    } else if (detail && typeof detail === 'object') {
      return JSON.stringify(detail);
    }
    return `Server error (${error.response.status}): ${error.response.statusText}`;
  } else if (error.request) {
    // Request made but no response received
    return 'Unable to connect to the backend server. Please verify that FastAPI/Uvicorn is running on http://localhost:8000.';
  } else {
    // Request setup error
    return error.message || 'An unexpected error occurred.';
  }
};

/**
 * Check backend and database health.
 */
export const checkHealth = async () => {
  const response = await apiClient.get('/health');
  return response.data;
};

/**
 * Upload a resume (PDF/DOCX) with an optional job description.
 *
 * @param {File} file - The uploaded resume file
 * @param {string} [jobDescription] - Optional target job requirements
 * @param {Function} [onUploadProgress] - Callback for tracking upload percentage
 */
export const analyzeResume = async (file, jobDescription = '', onUploadProgress = null) => {
  const formData = new FormData();
  formData.append('file', file);
  if (jobDescription && jobDescription.trim()) {
    formData.append('job_description', jobDescription.trim());
  }

  const response = await apiClient.post('/api/analyze', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress,
  });
  return response.data;
};

/**
 * Fetch all past analyses for the history page.
 */
export const getAnalyses = async () => {
  const response = await apiClient.get('/api/analyses');
  return response.data;
};

/**
 * Fetch full results for a specific analysis by ID.
 *
 * @param {number|string} id - Analysis record ID
 */
export const getAnalysisDetail = async (id) => {
  const response = await apiClient.get(`/api/analyses/${id}`);
  return response.data;
};

/**
 * Delete a past analysis record.
 *
 * @param {number|string} id - Analysis record ID to delete
 */
export const deleteAnalysis = async (id) => {
  const response = await apiClient.delete(`/api/analyses/${id}`);
  return response.data;
};

/**
 * Send a message to the AI Career & Skill Gap Coach.
 *
 * @param {number|string|null} analysisId - Optional analysis ID for grounding context
 * @param {string} message - User query or question
 * @param {Array<{role: string, content: string}>} history - Previous messages
 */
export const sendChatMessage = async (analysisId, message, history = []) => {
  const response = await apiClient.post('/api/chat', {
    analysis_id: analysisId ? Number(analysisId) : null,
    message,
    history,
  });
  return response.data;
};

export default apiClient;

