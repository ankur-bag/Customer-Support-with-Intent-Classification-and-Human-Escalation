'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ProgressiveAnalysisState } from '../types/chat';
import { StreamingStatus } from '../hooks/useChat';

const NAMES = ['Edge Proxy', 'Query Analysis', 'File Search RAG', 'Reply stream'];

/** Four-stage trace driven by real stream events; per-stage ms are measured in the browser. */
export const PipelineTrace: React.FC<{ analysis: ProgressiveAnalysisState; status: StreamingStatus }> = ({ analysis: a, status }) => {
  const started = status === 'streaming' || status === 'completed';
  const done = [
    started,
    a.intentStatus === 'resolved',
    a.retrievedStatus === 'resolved',
    status === 'completed',
  ];
  const failed = status === 'error';
  const active = status === 'idle' || status === 'aborted' || failed ? -1 : done.indexOf(false);

  const [times, setTimes] = useState<(number | null)[]>([null, null, null, null]);
  const [total, setTotal] = useState(0);
  const t0 = useRef(0);
  const last = useRef(0);
  const prev = useRef('');

  // New run: status flips to connecting.
  useEffect(() => {
    if (status === 'connecting') {
      t0.current = last.current = performance.now();
      prev.current = '';
      setTimes([null, null, null, null]);
      setTotal(0);
    }
  }, [status]);

  // Stamp each stage the first time it completes.
  const key = done.join();
  useEffect(() => {
    if (status === 'idle' || !t0.current) return;
    const now = performance.now();
    setTimes((cur) => {
      const next = [...cur];
      done.forEach((d, i) => {
        if (d && next[i] === null) {
          next[i] = Math.round(now - last.current);
          last.current = now;
        }
      });
      return next;
    });
    prev.current = key;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Live elapsed clock while running.
  useEffect(() => {
    if (active < 0) return;
    const id = setInterval(() => setTotal(performance.now() - t0.current), 80);
    return () => clearInterval(id);
  }, [active]);

  const detail = [
    started ? 'CORS, Turnstile and edge auth verified' : 'Connecting to the backend…',
    done[1] ? `${a.intent} · escalate=${a.escalate ?? '…'}` : 'Waiting for intent and escalation…',
    done[2] ? `${a.retrievedContext} (52,124 indexed)` : 'Waiting for retrieved cases…',
    done[3] ? 'Stream complete' : started ? 'Streaming grounded SSE response' : 'Waiting for the first token…',
  ];
  const finished = done.filter(Boolean).length;

  return (
    <>
      <h4>
        Pipeline<span className="tot">{status === 'idle' ? '' : (total / 1000).toFixed(2) + 's total'}</span>
      </h4>
      <ol className="st" style={{ ['--p' as string]: finished / 4 }} aria-live="polite">
        {NAMES.map((n, i) => {
          const cls = done[i] ? 'done' : failed && i === done.indexOf(false) ? 'fail' : i === active ? 'on' : 'idle';
          return (
            <li key={n} className={cls}>
              <div><b>{n}</b><span className="rs" style={{ margin: 0 }}>{status === 'idle' ? '' : detail[i]}</span></div>
              <span className="ms">{times[i] !== null ? `${times[i]} ms` : '–'}</span>
            </li>
          );
        })}
      </ol>
    </>
  );
};
