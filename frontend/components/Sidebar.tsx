'use client';

import React from 'react';
import Link from 'next/link';
import { ServiceHealth } from '../types/chat';

interface SidebarProps {
  onNewChat: () => void;
  health: ServiceHealth;
}

export const Sidebar: React.FC<SidebarProps> = ({ onNewChat, health }) => (
  <aside className="sb">
    <div className="bm">Waybill</div>
    <button className="nc" onClick={onNewChat}>+ New conversation</button>
    <Link className="home" href="/">← Project overview</Link>
    <div className="ss">
      <span className={`dot ${health.status === 'healthy' ? '' : health.status === 'degraded' ? 'warn' : 'bad'}`} />
      {health.status === 'healthy' ? 'Operational' : health.status}
    </div>
  </aside>
);
