'use client';

import React from 'react';
import { ProgressiveAnalysisState } from '../types/chat';
import { StreamingStatus } from '../hooks/useChat';
import { PipelineTrace } from './PipelineTrace';

export const AnalysisPanel: React.FC<{ analysis: ProgressiveAnalysisState; status: StreamingStatus }> = ({ analysis: a, status }) => {
  const idle = (a.intentStatus === 'idle' && a.retrievedStatus === 'idle' && a.escalationStatus === 'idle');
  const show = (status: string, value: string | null | undefined, busy: string) =>
    idle ? '–' : status === 'unavailable' ? 'Unavailable' : status === 'resolved' ? value || '–' : busy;

  return (
    <aside className="an">
      <h3>Case file</h3>
      <div className="cf">
        <div className="cfh"><span>Waybill no.</span><b>{a.requestId ? 'WB-' + a.requestId.slice(0, 6).toUpperCase() : '–'}</b></div>
        <div className="f"><span>Intent</span><b>{show(a.intentStatus ?? '', a.intent, 'Analyzing…')}</b></div>
        <div className="f">
          <span>Route</span>
          <b>
            {idle || a.escalationStatus === 'unavailable' ? (
              show(a.escalationStatus ?? '', null, '')
            ) : a.escalationStatus === 'checking' ? (
              'Checking…'
            ) : (
              <span className={`chip ${a.escalate ? 'h' : 'g'}`}>{a.escalate ? 'Person' : 'Automated'}</span>
            )}
          </b>
        </div>
        {a.escalationStatus === 'resolved' && a.escalate && a.escalationReason && <p className="rs">{a.escalationReason}</p>}
        <div style={{ marginTop: 14 }}><PipelineTrace analysis={a} status={status} /></div>
      </div>
      <div className="cf">
        <div className="f" style={{ borderBottom: 0 }}>
          <span>Retrieved cases</span>
          <b>{show(a.retrievedStatus ?? '', a.retrievedContext, 'Searching…')}</b>
        </div>
      </div>
    </aside>
  );
};
