'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../hooks/useChat';
import { Sidebar } from './Sidebar';
import { AnalysisPanel } from './AnalysisPanel';
import { MessageBubble } from './MessageBubble';
import { ChatComposer } from './ChatComposer';

const SAMPLES: [string, string][] = [
  ["My package hasn't arrived yet", 'Delivery'],
  ['Where is my refund?', 'Refund'],
  ["I can't access my account", 'Account'],
  ['Mera order deliver nahi hua', 'Hinglish'],
];

export const ChatWindow: React.FC = () => {
  const { messages, loading, isStreaming, streamingStatus, health, analysisState, sendMessage, stopGeneration, retryLastMessage, clearChat } = useChat();
  const [input, setInput] = useState('');
  const [open, setOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, isStreaming]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    sendMessage(input);
    setInput('');
  };

  return (
    <div id="app" className={open ? 'open' : ''}>
      <Sidebar onNewChat={clearChat} health={health} />
      <main className="mn">
        <header className="hd">
          <div><h3>Support desk</h3><small>Orders, deliveries, refunds, returns and accounts</small></div>
          <span className="gp"><span className="dot" />Grounded in 52,124 cases</span>
          <button className="hb" onClick={clearChat}>New</button>
          <button className="hb" onClick={() => setOpen(!open)}>Case file</button>
        </header>
        <div id="msgs">
          <div className="col">
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} onRetry={m.error ? retryLastMessage : undefined} />
            ))}
            <div ref={endRef} />
          </div>
        </div>
        <div className="cp">
          <div className="col">
            {!messages.some((m) => m.sender === 'user') && (
              <div className="sg">
                {SAMPLES.map(([t, tag]) => (
                  <button key={t} type="button" disabled={loading} onClick={() => sendMessage(t)}>
                    {t}
                    <small style={{ display: 'block', color: 'var(--imute)', fontSize: 13, fontWeight: 500 }}>{tag}</small>
                  </button>
                ))}
              </div>
            )}
            <ChatComposer value={input} onChange={setInput} onSubmit={submit} loading={loading} isStreaming={isStreaming} onStop={stopGeneration} />
            <p className="hint">Waybill answers from resolved cases and hands risky requests to a person.</p>
          </div>
        </div>
      </main>
      <AnalysisPanel analysis={analysisState} status={streamingStatus} />
    </div>
  );
};
