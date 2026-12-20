'use client';

import React from 'react';
import { ChatMessage } from '../types/chat';
import { formatIntentName } from '../hooks/useChat';

export const MessageBubble: React.FC<{ message: ChatMessage; onRetry?: () => void }> = ({ message, onRetry }) => {
  if (message.sender === 'user') {
    return <div className="u"><span>{message.text}</span></div>;
  }

  const isErr = message.sender === 'system';
  const stageLabel =
    message.stage === 'generating' ? 'Generating response…' : message.stage === 'analyzing' ? 'Analyzing request…' : 'Searching support history…';
  const total = message.telemetry?.total_time_ms;

  return (
    <div className="m">
      <span className="av">W</span>
      <div>
        <div className="nm">{isErr ? 'System' : 'Waybill'}<i suppressHydrationWarning>{message.timestamp}</i></div>
        <div className={`bb${isErr ? ' err' : ''}`}>
          {message.isStreaming && !message.text ? (
            <span className="dots"><b /><b /><b /><span>{stageLabel}</span></span>
          ) : (
            <>
              {message.text}
              {message.isStreaming && <span className="caret" />}
            </>
          )}
        </div>
        {isErr && onRetry && <button className="retry" onClick={onRetry}>Retry</button>}
        {!isErr && !message.isStreaming && message.escalate && (
          <div className="ho">
            <b>Handed to a person</b>
            <p>{message.escalation_reason || 'A specialist will pick this up with the full history attached.'}</p>
          </div>
        )}
        {!isErr && !message.isStreaming && message.intent && (
          <div className="mf">
            <span className="chip i">{formatIntentName(message.intent)}</span>
            {typeof message.retrieved_cases === 'number' && <span className="chip">{message.retrieved_cases} cases</span>}
            {typeof total === 'number' && <span className="chip g">{(total / 1000).toFixed(1)}s</span>}
          </div>
        )}
      </div>
    </div>
  );
};
