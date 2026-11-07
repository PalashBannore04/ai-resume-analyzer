/**
 * CareerCoachChat Component
 * An interactive AI Career & Skills Coach Chatbot grounded in the candidate's
 * resume score, identified strengths, and critical skill gaps.
 */

import React, { useState, useEffect, useRef } from 'react';
import { sendChatMessage, getErrorMessage } from '../api';

export default function CareerCoachChat({ analysisId, candidateScore, skillGaps = [] }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [followups, setFollowups] = useState([]);
  const messagesEndRef = useRef(null);

  // Initialize with personalized welcome message referencing their gaps
  useEffect(() => {
    const gapsText = skillGaps && skillGaps.length > 0
      ? `I noticed critical gaps in: **${skillGaps.slice(0, 3).join(', ')}**.`
      : 'I have analyzed your technical profile and project balance.';

    const initialBotMessage = {
      role: 'assistant',
      content: (
        `👋 **Hello! I'm RecruiterBot, your personal AI Career & Skills Coach.**\n\n` +
        `Your resume currently scores **${candidateScore ?? 64}/100**. ${gapsText}\n\n` +
        `Ask me anything about how to **cure these skill gaps**, design a **standout portfolio project**, ` +
        `rewrite your bullet points with the **Google XYZ formula**, or prepare for technical interviews!`
      ),
    };

    setMessages([initialBotMessage]);
    setFollowups([
      '🚀 How can I bridge my critical skill gaps?',
      '🛠️ Suggest a 2-week portfolio project for these skills',
      '✍️ Rewrite my resume bullet points with impact metrics',
      '📚 Give me a 30-day learning roadmap',
    ]);
  }, [analysisId, candidateScore, skillGaps]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (messageText = null) => {
    const textToSend = (messageText || input).trim();
    if (!textToSend || loading) return;

    // Append user message
    const userMsg = { role: 'user', content: textToSend };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setLoading(true);

    // Format history for backend API (filter out UI welcome if needed)
    const apiHistory = newHistory.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const data = await sendChatMessage(analysisId, textToSend, apiHistory);
      const assistantMsg = {
        role: 'assistant',
        content: data.response || 'I am ready to help you improve your resume.',
      };
      setMessages((prev) => [...prev, assistantMsg]);
      if (data.suggested_followups && data.suggested_followups.length > 0) {
        setFollowups(data.suggested_followups);
      }
    } catch (err) {
      const errorMsg = {
        role: 'assistant',
        content: `⚠️ **Error:** ${getErrorMessage(err)}`,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Simple, safe Markdown-like renderer for formatting bullet points, bold text, code, and quotes
  const renderFormattedText = (text) => {
    if (!text) return null;
    const lines = text.split('\n');

    return lines.map((line, idx) => {
      // Heading 3 or 4
      if (line.startsWith('#### ')) {
        return <h5 key={idx} className="chat-h5">{line.replace('#### ', '')}</h5>;
      }
      if (line.startsWith('### ')) {
        return <h4 key={idx} className="chat-h4">{line.replace('### ', '')}</h4>;
      }
      // Blockquote
      if (line.startsWith('> ')) {
        return <blockquote key={idx} className="chat-quote">{line.replace('> ', '')}</blockquote>;
      }
      // Bullet items
      if (line.startsWith('- ') || line.startsWith('• ') || line.startsWith('* ')) {
        const itemText = line.substring(2);
        return (
          <li key={idx} className="chat-bullet">
            <span dangerouslySetInnerHTML={{ __html: formatInline(itemText) }} />
          </li>
        );
      }
      // Blank lines
      if (!line.trim()) {
        return <div key={idx} className="chat-spacer" />;
      }
      // Normal paragraph
      return (
        <p key={idx} className="chat-paragraph" dangerouslySetInnerHTML={{ __html: formatInline(line) }} />
      );
    });
  };

  // Helper for inline bold (**text**) and code (`code`)
  const formatInline = (str) => {
    return str
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="chat-inline-code">$1</code>');
  };

  return (
    <div className="card coach-chat-card">
      {/* Chat Card Header */}
      <div className="coach-chat-header">
        <div className="coach-brand">
          <div className="coach-avatar">
            <span>🤖</span>
          </div>
          <div>
            <div className="coach-title-row">
              <h3>AI Career & Skill Gap Coach</h3>
              <span className="live-pill">● Online</span>
            </div>
            <p className="coach-subtitle">
              Interactive guidance to cure missing skills, build portfolio projects, and optimize your resume.
            </p>
          </div>
        </div>
      </div>

      {/* Messages Scroll Box */}
      <div className="coach-chat-messages">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`chat-bubble-wrapper ${msg.role === 'user' ? 'bubble-user' : 'bubble-assistant'}`}
          >
            {msg.role === 'assistant' && (
              <div className="bot-chat-icon">
                <span>🤖</span>
              </div>
            )}
            <div className="chat-bubble-content">
              {renderFormattedText(msg.content)}
            </div>
          </div>
        ))}

        {loading && (
          <div className="chat-bubble-wrapper bubble-assistant">
            <div className="bot-chat-icon">
              <span>🤖</span>
            </div>
            <div className="chat-bubble-content chat-loading">
              <span className="dot-pulse"></span>
              <span className="dot-pulse"></span>
              <span className="dot-pulse"></span>
              <span className="loading-hint">RecruiterBot is formulating your action plan...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Follow-up Quick Chips */}
      {followups.length > 0 && !loading && (
        <div className="chat-followups-container">
          <span className="followup-title">Quick Actions:</span>
          <div className="followup-chips">
            {followups.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                className="chip-btn"
                onClick={() => handleSend(chip)}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat Input Bar */}
      <div className="coach-chat-input-bar">
        <textarea
          rows={1}
          className="coach-input"
          placeholder="Ask how to cure a skill gap, request a portfolio project, or rewrite bullet points..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
        />
        <button
          type="button"
          className="btn-primary btn-chat-send"
          onClick={() => handleSend()}
          disabled={loading || !input.trim()}
          title="Send message"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
          <span>Send</span>
        </button>
      </div>
    </div>
  );
}

