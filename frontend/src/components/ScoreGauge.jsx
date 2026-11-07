/**
 * ScoreGauge Component
 * Renders an interactive score gauge using Recharts with dynamic status badges
 * and color grading (Green / Blue / Amber / Red).
 */

import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

export const getScoreColor = (score) => {
  if (score >= 85) return '#10b981'; // Emerald
  if (score >= 70) return '#3b82f6'; // Blue
  if (score >= 50) return '#f59e0b'; // Amber
  return '#ef4444'; // Red
};

export const getScoreBadge = (score) => {
  if (score >= 85) return { label: 'Excellent Candidate', class: 'badge-emerald' };
  if (score >= 70) return { label: 'Strong & Competitive', class: 'badge-blue' };
  if (score >= 50) return { label: 'Needs Refinement', class: 'badge-amber' };
  return { label: 'Major Revisions Required', class: 'badge-rose' };
};

export default function ScoreGauge({ score = 0, size = 220 }) {
  const safeScore = Math.min(Math.max(Number(score) || 0, 0), 100);
  const color = getScoreColor(safeScore);
  const badge = getScoreBadge(safeScore);

  // Data for the gauge: active slice + background track
  const data = [
    { name: 'Score', value: safeScore },
    { name: 'Remaining', value: 100 - safeScore },
  ];

  return (
    <div className="score-gauge-container">
      <div style={{ width: size, height: size * 0.75, margin: '0 auto', position: 'relative' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="80%"
              startAngle={180}
              endAngle={0}
              innerRadius={size * 0.28}
              outerRadius={size * 0.42}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
            >
              <Cell key="score-fill" fill={color} />
              <Cell key="track-bg" fill="#e2e8f0" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center score readout */}
        <div className="gauge-center-label" style={{ bottom: size * 0.15 }}>
          <span className="gauge-number" style={{ color }}>
            {safeScore}
          </span>
          <span className="gauge-max">/100</span>
        </div>
      </div>

      <div className="gauge-footer">
        <span className={`status-badge ${badge.class}`}>{badge.label}</span>
      </div>
    </div>
  );
}

