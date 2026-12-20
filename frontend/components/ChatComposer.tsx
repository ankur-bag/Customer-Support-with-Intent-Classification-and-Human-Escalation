'use client';

import React, { useRef, useEffect } from 'react';

interface ChatComposerProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
  isStreaming?: boolean;
  onStop?: () => void;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({ value, onChange, onSubmit, loading, isStreaming, onStop }) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = 'auto';
      ref.current.style.height = `${Math.min(ref.current.scrollHeight, 160)}px`;
    }
  }, [value]);

  return (
    <form onSubmit={onSubmit} className="box">
      <textarea
        ref={ref}
        rows={1}
        value={value}
        aria-label="Message"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (value.trim() && !loading) onSubmit(e);
          }
        }}
        placeholder="Ask about an order, delivery, refund, return or account"
      />
      {isStreaming ? (
        <button type="button" onClick={onStop} aria-label="Stop response generation">Stop</button>
      ) : (
        <button type="submit" disabled={!value.trim() || loading} aria-label="Send message">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4z" /></svg>
        </button>
      )}
    </form>
  );
};
