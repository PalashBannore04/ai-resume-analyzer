/**
 * Root Application Component
 * Sets up client-side routing, navigation layout, and global page boundaries.
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Result from './pages/Result';
import History from './pages/History';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/result/:id" element={<Result />} />
            <Route path="/history" element={<History />} />
            {/* Fallback to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="app-footer no-print">
          <div className="footer-container">
            <p className="footer-text">
              AI Resume Analyzer — Designed for CSE & Tech Students. Powered by FastAPI, PostgreSQL 18 & Google Gemini.
            </p>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

