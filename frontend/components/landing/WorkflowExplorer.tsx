'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  FiPlay,
  FiPause,
  FiRotateCcw,
  FiChevronRight,
  FiShield,
  FiCpu,
  FiDatabase,
  FiLayers,
  FiGlobe,
  FiMessageSquare,
  FiAlertTriangle,
  FiCheckCircle,
} from 'react-icons/fi';
import {
  PIPELINE_NODES,
  WATCHDOG_SCENARIOS,
  HARNESS_STAGES,
} from '../../data/projectData';

type WorkflowTab = 'pipeline' | 'watchdog' | 'harness';

const NODE_ICONS: Record<string, React.ReactNode> = {
  client: <FiMessageSquare className="w-4 h-4" />,
  proxy: <FiGlobe className="w-4 h-4" />,
  backend: <FiShield className="w-4 h-4" />,
  analysis: <FiLayers className="w-4 h-4" />,
  rag: <FiDatabase className="w-4 h-4" />,
  gemini: <FiCpu className="w-4 h-4" />,
};

const TABS: { id: WorkflowTab; label: string }[] = [
  { id: 'pipeline', label: 'Request pipeline' },
  { id: 'watchdog', label: 'Fallback watchdog' },
  { id: 'harness', label: 'Evaluation harness' },
];

export const WorkflowExplorer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<WorkflowTab>('pipeline');
  const [selectedNodeIdx, setSelectedNodeIdx] = useState(0);
  const [isPipelinePlaying, setIsPipelinePlaying] = useState(false);

  const [watchdogMode, setWatchdogMode] = useState<'normal' | 'fallback'>('fallback');
  const [watchdogProgress, setWatchdogProgress] = useState(0);
  const [isWatchdogPlaying, setIsWatchdogPlaying] = useState(false);

  const [selectedHarnessIdx, setSelectedHarnessIdx] = useState(0);

  const tabRefs = useRef<Record<WorkflowTab, HTMLButtonElement | null>>({
    pipeline: null,
    watchdog: null,
    harness: null,
  });
  const panelRefs = useRef<Record<WorkflowTab, HTMLDivElement | null>>({
    pipeline: null,
    watchdog: null,
    harness: null,
  });

  // Sync hidden="until-found" for find-in-page and beforematch tab switching
  useEffect(() => {
    const cleanups: (() => void)[] = [];
    for (const tab of TABS) {
      const el = panelRefs.current[tab.id];
      if (!el) continue;
      if (tab.id === activeTab) {
        el.removeAttribute('hidden');
      } else {
        el.setAttribute('hidden', 'until-found');
      }
      const handler = () => setActiveTab(tab.id);
      el.addEventListener('beforematch', handler);
      cleanups.push(() => el.removeEventListener('beforematch', handler));
    }
    return () => cleanups.forEach((fn) => fn());
  }, [activeTab]);

  // Pipeline simulation timer
  useEffect(() => {
    if (!isPipelinePlaying) return;
    const timer = window.setInterval(() => {
      setSelectedNodeIdx((prev) => {
        if (prev >= PIPELINE_NODES.length - 1) {
          setIsPipelinePlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1150);
    return () => window.clearInterval(timer);
  }, [isPipelinePlaying]);

  // Watchdog simulation timer
  const currentWatchdog = WATCHDOG_SCENARIOS[watchdogMode];
  useEffect(() => {
    if (!isWatchdogPlaying) return;
    const stepMs = 80;
    const durationSec = currentWatchdog.totalSec;
    const timer = window.setInterval(() => {
      setWatchdogProgress((prev) => {
        const next = prev + (stepMs / 1000) * 2.4;
        if (next >= durationSec) {
          setIsWatchdogPlaying(false);
          return durationSec;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [isWatchdogPlaying, currentWatchdog.totalSec]);

  const handlePipelinePlayToggle = () => {
    if (isPipelinePlaying) {
      setIsPipelinePlaying(false);
    } else {
      if (selectedNodeIdx >= PIPELINE_NODES.length - 1) {
        setSelectedNodeIdx(0);
      }
      setIsPipelinePlaying(true);
    }
  };

  const handleWatchdogPlayToggle = () => {
    if (isWatchdogPlaying) {
      setIsWatchdogPlaying(false);
    } else {
      if (watchdogProgress >= currentWatchdog.totalSec) {
        setWatchdogProgress(0);
      }
      setIsWatchdogPlaying(true);
    }
  };

  const switchWatchdogMode = (mode: 'normal' | 'fallback') => {
    setWatchdogMode(mode);
    setIsWatchdogPlaying(false);
    setWatchdogProgress(mode === 'fallback' ? 9.4 : 5.52);
  };

  const handleTabKeyDown = useCallback((e: React.KeyboardEvent, idx: number) => {
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = TABS.length - 1;
    else return;

    e.preventDefault();
    const nextTab = TABS[nextIdx];
    setActiveTab(nextTab.id);
    const btn = tabRefs.current[nextTab.id];
    btn?.focus();
    btn?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, []);

  const activeNode = PIPELINE_NODES[selectedNodeIdx];
  const activeHarness = HARNESS_STAGES[selectedHarnessIdx];
  const maxAxisSec = 22;

  return (
    <section
      id="workflow"
      className="scroll-mt-20 border-t border-white/[0.08] py-20 sm:py-24 scroll-reveal"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl mb-10">
          <h2 className="text-[clamp(1.65rem,2.8vw,2.35rem)] font-semibold tracking-[-0.025em] leading-[1.15] text-[#F0EFEA]">
            Interactive system workflow
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#929089]">
            Inspect how a customer inquiry travels from Next.js through the Cloudflare edge proxy to FastAPI, Gemini File Search, and SSE streaming — or simulate a primary model stall at 9.0 seconds.
          </p>
        </div>

        {/* Accessible Single-Row Tablist */}
        <div
          role="tablist"
          aria-label="System workflow views"
          className="flex items-center gap-6 border-b border-white/[0.08] overflow-x-auto no-scrollbar"
        >
          {TABS.map((tab, idx) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className="ui-tab shrink-0 py-3.5 text-[14px] font-medium whitespace-nowrap"
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Panels Container */}
        <div className="mt-8">
          {/* PANEL 1: REQUEST PIPELINE */}
          <div
            ref={(el) => {
              panelRefs.current.pipeline = el;
            }}
            role="tabpanel"
            aria-labelledby="tab-pipeline"
            hidden={activeTab !== 'pipeline'}
          >
            <div className="panel-enter">
              {/* Controls bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="text-[13px] text-[#929089]">
                  <span className="text-[#F0EFEA] font-medium">
                    Stage {activeNode.order} of {PIPELINE_NODES.length}:
                  </span>{' '}
                  {activeNode.label}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePipelinePlayToggle}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#E5A00D] hover:bg-[#F5B82E] text-[#121110] text-[13px] font-semibold transition-colors"
                  >
                    {isPipelinePlaying ? (
                      <>
                        <FiPause className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Pause trace</span>
                      </>
                    ) : (
                      <>
                        <FiPlay className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Run trace</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPipelinePlaying(false);
                      setSelectedNodeIdx(0);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.14] text-[13px] text-[#C7C5BE] hover:text-[#F0EFEA] transition-colors"
                  >
                    <FiRotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Interactive Node Track */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {PIPELINE_NODES.map((node, idx) => {
                  const isActive = idx === selectedNodeIdx;
                  const isPassed = idx < selectedNodeIdx;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => {
                        setIsPipelinePlaying(false);
                        setSelectedNodeIdx(idx);
                      }}
                      aria-pressed={isActive}
                      className={`group relative text-left p-3.5 rounded-xl border transition-all duration-200 ${
                        isActive
                          ? 'bg-[#211F1C] border-[#E5A00D]/60 text-[#F0EFEA]'
                          : isPassed
                          ? 'bg-[#191816] border-[#34D399]/30 text-[#C7C5BE] hover:border-white/[0.22]'
                          : 'bg-[#161514] border-white/[0.08] text-[#929089] hover:border-white/[0.2] hover:text-[#F0EFEA]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span
                          className={`p-1.5 rounded-md ${
                            isActive
                              ? 'bg-[#E5A00D]/15 text-[#F5B82E]'
                              : isPassed
                              ? 'bg-[#34D399]/12 text-[#34D399]'
                              : 'bg-white/[0.04] text-[#929089]'
                          }`}
                        >
                          {NODE_ICONS[node.id]}
                        </span>
                        <span className="font-mono-tech text-[11px] text-[#8C8A84]">
                          {node.order}
                        </span>
                      </div>
                      <div className="text-[13px] font-medium leading-tight">
                        {node.shortLabel}
                      </div>
                      <div className="mt-1 text-[11.5px] text-[#8C8A84] truncate">
                        {node.layer}
                      </div>
                      {idx < PIPELINE_NODES.length - 1 && (
                        <FiChevronRight
                          aria-hidden="true"
                          className={`hidden lg:block absolute -right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 z-10 transition-colors ${
                            idx < selectedNodeIdx ? 'text-[#34D399]' : 'text-[#52504B]'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Animated SVG Signal Conduit */}
              <div className="hidden lg:block px-8 -mt-1 mb-5" aria-hidden="true">
                <svg viewBox="0 0 1000 18" className="w-full h-[18px]" fill="none">
                  <line
                    x1="0"
                    y1="9"
                    x2="1000"
                    y2="9"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="2"
                  />
                  <line
                    x1="0"
                    y1="9"
                    x2={(selectedNodeIdx / (PIPELINE_NODES.length - 1)) * 1000}
                    y2="9"
                    stroke="#E5A00D"
                    strokeWidth="2"
                    className={isPipelinePlaying ? 'flow-edge-active' : undefined}
                    style={{ transition: 'all 320ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                  />
                  {PIPELINE_NODES.map((n, idx) => {
                    const cx = (idx / (PIPELINE_NODES.length - 1)) * 1000;
                    const active = idx === selectedNodeIdx;
                    const done = idx < selectedNodeIdx;
                    return (
                      <circle
                        key={n.id}
                        cx={cx}
                        cy="9"
                        r={active ? 5 : 3}
                        fill={active ? '#F5B82E' : done ? '#34D399' : '#3A3834'}
                      />
                    );
                  })}
                </svg>
              </div>

              {/* Selected Node Inspector */}
              <div className="mt-4 lg:mt-0 grid grid-cols-1 lg:grid-cols-12 border border-white/[0.08] rounded-2xl bg-[#191816] overflow-hidden forced-border">
                <div className="lg:col-span-7 p-6 sm:p-7 space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[18px] font-semibold text-[#F0EFEA] tracking-[-0.015em]">
                      {activeNode.label}
                    </h3>
                    <span className="font-mono-tech text-[12px] text-[#E5A00D]">
                      {activeNode.runtime}
                    </span>
                  </div>
                  <p className="text-[14.5px] leading-relaxed text-[#C7C5BE]">
                    {activeNode.summary}
                  </p>
                  <ul className="space-y-2 pt-2 border-t border-white/[0.06]">
                    {activeNode.details.map((line, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-[13.5px] text-[#929089]">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#E5A00D]/80 shrink-0" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-white/[0.08] bg-[#141312] p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[12px] mb-3">
                      <span className="text-[#929089] font-medium">
                        {activeNode.payloadLabel}
                      </span>
                      <span className="font-mono-tech text-[#8C8A84]">
                        {activeNode.latencyNote}
                      </span>
                    </div>
                    <pre className="font-mono-tech text-[12px] leading-[1.6] text-[#E4E2DC] overflow-x-auto whitespace-pre-wrap">
                      {activeNode.payload}
                    </pre>
                  </div>
                  <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between text-[12px] text-[#8C8A84]">
                    <span>Vercel → CF Worker → Render → Gemini</span>
                    <span className="font-mono-tech text-[#929089]">
                      {activeNode.order}/06
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* PANEL 2: FALLBACK WATCHDOG */}
          <div
            ref={(el) => {
              panelRefs.current.watchdog = el;
            }}
            role="tabpanel"
            aria-labelledby="tab-watchdog"
            hidden={activeTab !== 'watchdog'}
          >
            <div className="panel-enter border border-white/[0.08] rounded-2xl bg-[#191816] p-6 sm:p-8 space-y-6 forced-border">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => switchWatchdogMode('normal')}
                    aria-pressed={watchdogMode === 'normal'}
                    className={`px-3.5 py-2 rounded-lg text-[13px] font-medium border transition-colors ${
                      watchdogMode === 'normal'
                        ? 'bg-[#211F1C] border-[#34D399]/50 text-[#F0EFEA]'
                        : 'bg-transparent border-white/[0.12] text-[#929089] hover:text-[#F0EFEA]'
                    }`}
                  >
                    Healthy primary stream
                  </button>
                  <button
                    type="button"
                    onClick={() => switchWatchdogMode('fallback')}
                    aria-pressed={watchdogMode === 'fallback'}
                    className={`px-3.5 py-2 rounded-lg text-[13px] font-medium border transition-colors ${
                      watchdogMode === 'fallback'
                        ? 'bg-[#211F1C] border-[#E5A00D]/60 text-[#F0EFEA]'
                        : 'bg-transparent border-white/[0.12] text-[#929089] hover:text-[#F0EFEA]'
                    }`}
                  >
                    Primary stall at 9.0s
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleWatchdogPlayToggle}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#E5A00D] hover:bg-[#F5B82E] text-[#121110] text-[13px] font-semibold transition-colors"
                  >
                    {isWatchdogPlaying ? (
                      <>
                        <FiPause className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <FiPlay className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Simulate</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <p className="text-[14.5px] leading-relaxed text-[#C7C5BE] max-w-3xl">
                {currentWatchdog.description}
              </p>

              {/* Time Ruler (0s → 22s SDK Overall Cap) */}
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between text-[12px] font-mono-tech text-[#929089]">
                  <span>0.0s</span>
                  <span className="text-[#F5B82E]">9.0s watchdog</span>
                  <span>15.0s</span>
                  <span>22.0s SDK cap</span>
                </div>

                <div className="relative h-12 rounded-xl bg-[#121110] border border-white/[0.08] overflow-hidden">
                  {/* Marker line at 9.0s */}
                  <div
                    className="absolute top-0 bottom-0 w-px bg-[#E5A00D]/60 z-20"
                    style={{ left: `${(9 / maxAxisSec) * 100}%` }}
                  />

                  {/* Segments */}
                  {currentWatchdog.phases.map((phase) => {
                    const visibleEnd = Math.min(phase.endSec, watchdogProgress);
                    const widthPct =
                      watchdogProgress > phase.startSec
                        ? ((Math.max(visibleEnd, phase.startSec) - phase.startSec) / maxAxisSec) * 100
                        : 0;
                    const leftPct = (phase.startSec / maxAxisSec) * 100;
                    const colorClass =
                      phase.status === 'timeout'
                        ? 'bg-[#F87171]/75'
                        : phase.status === 'handoff'
                        ? 'bg-[#F5B82E]'
                        : phase.status === 'fallback'
                        ? 'bg-[#E5A00D]/80'
                        : phase.status === 'done'
                        ? 'bg-[#34D399]'
                        : 'bg-[#34D399]/70';

                    return (
                      <div
                        key={phase.id}
                        className={`absolute top-2 bottom-2 rounded-md transition-[width] duration-100 ${colorClass}`}
                        style={{
                          left: `${leftPct}%`,
                          width: `${Math.max(widthPct, 0)}%`,
                        }}
                        title={`${phase.title} (${phase.windowLabel})`}
                      />
                    );
                  })}
                </div>

                {/* Scrubber control */}
                <div className="flex items-center gap-3 pt-1">
                  <label htmlFor="watchdog-scrub" className="text-[12px] text-[#929089] shrink-0">
                    Scrub elapsed time
                  </label>
                  <input
                    id="watchdog-scrub"
                    type="range"
                    min={0}
                    max={currentWatchdog.totalSec}
                    step={0.1}
                    value={watchdogProgress}
                    onChange={(e) => {
                      setIsWatchdogPlaying(false);
                      setWatchdogProgress(parseFloat(e.target.value));
                    }}
                    className="w-full accent-[#E5A00D]"
                  />
                  <span className="font-mono-tech text-[12px] text-[#F0EFEA] w-14 text-right tabular-nums">
                    {watchdogProgress.toFixed(1)}s
                  </span>
                </div>
              </div>

              {/* Phase Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-white/[0.08]">
                {currentWatchdog.phases.map((phase) => {
                  const active = watchdogProgress >= phase.startSec;
                  return (
                    <div
                      key={phase.id}
                      className={`p-4 rounded-xl border transition-colors ${
                        active
                          ? 'bg-[#211F1C] border-white/[0.16]'
                          : 'bg-[#141312] border-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[13.5px] font-medium text-[#F0EFEA]">
                          {phase.title}
                        </span>
                        <span className="font-mono-tech text-[11px] text-[#929089]">
                          {phase.windowLabel}
                        </span>
                      </div>
                      <p className="text-[13px] leading-relaxed text-[#929089]">
                        {phase.note}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Outcome line */}
              <div className="flex items-center gap-2 text-[13px] text-[#C7C5BE]">
                {watchdogMode === 'normal' ? (
                  <FiCheckCircle className="w-4 h-4 text-[#34D399]" aria-hidden="true" />
                ) : (
                  <FiAlertTriangle className="w-4 h-4 text-[#F5B82E]" aria-hidden="true" />
                )}
                <span className="font-mono-tech">{currentWatchdog.outcome}</span>
              </div>
            </div>
          </div>

          {/* PANEL 3: EVALUATION HARNESS */}
          <div
            ref={(el) => {
              panelRefs.current.harness = el;
            }}
            role="tabpanel"
            aria-labelledby="tab-harness"
            hidden={activeTab !== 'harness'}
          >
            <div className="panel-enter grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-6 space-y-2.5">
                {HARNESS_STAGES.map((stage, idx) => {
                  const selected = idx === selectedHarnessIdx;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => setSelectedHarnessIdx(idx)}
                      aria-pressed={selected}
                      className={`w-full text-left flex items-center justify-between p-4 rounded-xl border transition-colors ${
                        selected
                          ? 'bg-[#211F1C] border-[#E5A00D]/60 text-[#F0EFEA]'
                          : 'bg-[#191816] border-white/[0.08] text-[#C7C5BE] hover:border-white/[0.18]'
                      }`}
                    >
                      <span className="text-[14px] font-medium">{stage.label}</span>
                      <span className="font-mono-tech text-[12.5px] text-[#E5A00D] tabular-nums">
                        {stage.metric}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-6 p-6 sm:p-7 rounded-2xl bg-[#191816] border border-white/[0.08] flex flex-col justify-between forced-border">
                <div className="space-y-3">
                  <div className="font-mono-tech text-[12px] text-[#E5A00D]">
                    {activeHarness.metric}
                  </div>
                  <h3 className="text-[19px] font-semibold text-[#F0EFEA]">
                    {activeHarness.label}
                  </h3>
                  <p className="text-[14.5px] leading-relaxed text-[#C7C5BE]">
                    {activeHarness.detail}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-white/[0.08] text-[12.5px] text-[#929089]">
                  Recompute all metrics offline with <code className="font-mono-tech text-[#F0EFEA]">compute_metrics.py</code> — zero billable API calls required.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
