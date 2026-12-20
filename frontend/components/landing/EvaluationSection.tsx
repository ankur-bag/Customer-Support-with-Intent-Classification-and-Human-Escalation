'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { FiAlertTriangle } from 'react-icons/fi';
import {
  BENCHMARK_INTENT_ROWS,
  BENCHMARK_ESCALATION_ROWS,
  BENCHMARK_QUALITY_ROWS,
  HONEST_CAVEATS,
  PROJECT_META,
} from '../../data/projectData';

type EvalTab = 'intent' | 'escalation' | 'quality';

const EVAL_TABS: { id: EvalTab; label: string }[] = [
  { id: 'intent', label: 'Intent vs baselines' },
  { id: 'escalation', label: 'Escalation routing' },
  { id: 'quality', label: 'Reply quality' },
];

export const EvaluationSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<EvalTab>('intent');
  const tabRefs = useRef<Record<EvalTab, HTMLButtonElement | null>>({
    intent: null,
    escalation: null,
    quality: null,
  });
  const panelRefs = useRef<Record<EvalTab, HTMLDivElement | null>>({
    intent: null,
    escalation: null,
    quality: null,
  });

  // Sync hidden="until-found" for find-in-page and beforematch tab switching
  useEffect(() => {
    const cleanups: (() => void)[] = [];
    for (const tab of EVAL_TABS) {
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

  const handleTabKeyDown = useCallback((e: React.KeyboardEvent, idx: number) => {
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % EVAL_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + EVAL_TABS.length) % EVAL_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = EVAL_TABS.length - 1;
    else return;

    e.preventDefault();
    const nextTab = EVAL_TABS[nextIdx];
    setActiveTab(nextTab.id);
    tabRefs.current[nextTab.id]?.focus();
  }, []);

  return (
    <section
      id="evaluation"
      className="scroll-mt-20 border-t border-white/[0.08] py-20 sm:py-24 scroll-reveal"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h2 className="text-[clamp(1.65rem,2.8vw,2.35rem)] font-semibold tracking-[-0.025em] leading-[1.15] text-[#F0EFEA]">
              Benchmarks and known blind spots
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#929089]">
              Measured on the frozen {PROJECT_META.goldenSetSize}-example evaluation set with zero exact-text overlap against the {PROJECT_META.baselinePool} statistical baseline pool.
            </p>
          </div>
          <div className="text-[12px] text-[#8C8A84] font-mono-tech">
            SHA-256: {PROJECT_META.goldenSha.slice(0, 14)}…{PROJECT_META.goldenSha.slice(-6)}
          </div>
        </div>

        {/* Accessible Tabs */}
        <div
          role="tablist"
          aria-label="Evaluation benchmarks"
          className="flex items-center gap-6 border-b border-white/[0.08] overflow-x-auto no-scrollbar"
        >
          {EVAL_TABS.map((tab, idx) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                id={`eval-tab-${tab.id}`}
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

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Benchmark Table / Comparison Bars */}
          <div className="lg:col-span-7">
            {/* Intent Tab */}
            <div
              ref={(el) => {
                panelRefs.current.intent = el;
              }}
              role="tabpanel"
              aria-labelledby="eval-tab-intent"
              tabIndex={activeTab === 'intent' ? 0 : undefined}
              hidden={activeTab !== 'intent'}
            >
              <div className="panel-enter space-y-6">
                {BENCHMARK_INTENT_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className={`p-5 rounded-xl border ${
                      row.highlight
                        ? 'bg-[#1F1D19] border-[#E5A00D]/40'
                        : 'bg-[#161514] border-white/[0.07]'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                      <span
                        className={`text-[15px] font-medium ${
                          row.highlight ? 'text-[#F0EFEA]' : 'text-[#C7C5BE]'
                        }`}
                      >
                        {row.label}
                      </span>
                      <span className="font-mono-tech text-[13px] text-[#E5A00D] tabular-nums">
                        {row.accuracy.toFixed(2)}% accuracy
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      <div>
                        <div className="flex justify-between text-[12px] text-[#929089] mb-1">
                          <span>Intent accuracy</span>
                          <span className="font-mono-tech tabular-nums">{row.accuracy.toFixed(2)}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                          <div
                            className={`h-full rounded-full bar-fill ${
                              row.highlight ? 'bg-[#E5A00D]' : 'bg-[#6F6D66]'
                            }`}
                            style={{ transform: `scaleX(${row.accuracy / 100})` }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-1 text-[12.5px]">
                        <div>
                          <span className="text-[#929089]">Macro F1: </span>
                          <span className="font-mono-tech text-[#F0EFEA] tabular-nums">
                            {row.macroF1.toFixed(4)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#929089]">Weighted F1: </span>
                          <span className="font-mono-tech text-[#F0EFEA] tabular-nums">
                            {row.weightedF1.toFixed(4)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <p className="text-[13px] text-[#929089]">
                  Absolute gain over leakage-free TF-IDF + Logistic Regression: <span className="font-mono-tech text-[#34D399]">+27.22%</span> accuracy and <span className="font-mono-tech text-[#34D399]">+0.2667</span> Macro-F1.
                </p>
              </div>
            </div>

            {/* Escalation Tab */}
            <div
              ref={(el) => {
                panelRefs.current.escalation = el;
              }}
              role="tabpanel"
              aria-labelledby="eval-tab-escalation"
              tabIndex={activeTab === 'escalation' ? 0 : undefined}
              hidden={activeTab !== 'escalation'}
            >
              <div className="panel-enter overflow-x-auto border border-white/[0.08] rounded-xl bg-[#191816]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-[12px] text-[#929089]">
                      <th className="py-3.5 px-4 font-medium">Metric</th>
                      <th className="py-3.5 px-4 font-medium">Always-No Baseline</th>
                      <th className="py-3.5 px-4 font-medium">Production Gemini</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-[13.5px]">
                    {BENCHMARK_ESCALATION_ROWS.map((row) => (
                      <tr key={row.metric}>
                        <td className="py-4 px-4">
                          <div className="font-medium text-[#F0EFEA]">{row.metric}</div>
                          <div className="text-[12px] text-[#929089] mt-0.5">{row.note}</div>
                        </td>
                        <td className="py-4 px-4 font-mono-tech text-[#929089] tabular-nums">
                          {row.baseline}
                        </td>
                        <td
                          className={`py-4 px-4 font-mono-tech font-medium tabular-nums ${
                            row.warn ? 'text-[#F87171]' : 'text-[#34D399]'
                          }`}
                        >
                          {row.system}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Reply Quality Tab */}
            <div
              ref={(el) => {
                panelRefs.current.quality = el;
              }}
              role="tabpanel"
              aria-labelledby="eval-tab-quality"
              tabIndex={activeTab === 'quality' ? 0 : undefined}
              hidden={activeTab !== 'quality'}
            >
              <div className="panel-enter space-y-5">
                <div className="overflow-x-auto border border-white/[0.08] rounded-xl bg-[#191816]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-[12px] text-[#929089]">
                        <th className="py-3.5 px-4 font-medium">Rubric Dimension (1–5)</th>
                        <th className="py-3.5 px-4 font-medium">Judge (N=158)</th>
                        <th className="py-3.5 px-4 font-medium">Audit (N=40)</th>
                        <th className="py-3.5 px-4 font-medium">±1 Agreement</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] text-[13.5px]">
                      {BENCHMARK_QUALITY_ROWS.map((row) => (
                        <tr key={row.dimension}>
                          <td className="py-3.5 px-4 text-[#F0EFEA] font-medium">
                            {row.dimension}
                          </td>
                          <td className="py-3.5 px-4 font-mono-tech text-[#C7C5BE] tabular-nums">
                            {row.judge.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-4 font-mono-tech text-[#F5B82E] tabular-nums">
                            {row.audit.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-4 font-mono-tech text-[#34D399] tabular-nums">
                            {row.agreement}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-1 text-[13px]">
                  <div className="p-3.5 rounded-xl bg-[#161514] border border-white/[0.07]">
                    <div className="text-[#929089] text-[12px]">Pass rate (N=158)</div>
                    <div className="font-mono-tech text-[18px] text-[#F0EFEA] font-semibold mt-0.5 tabular-nums">
                      93.04%
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#161514] border border-white/[0.07]">
                    <div className="text-[#929089] text-[12px]">Hallucination rate</div>
                    <div className="font-mono-tech text-[18px] text-[#F0EFEA] font-semibold mt-0.5 tabular-nums">
                      3.16%
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#161514] border border-white/[0.07] col-span-2 sm:col-span-1">
                    <div className="text-[#929089] text-[12px]">Median TTFT / Total</div>
                    <div className="font-mono-tech text-[16px] text-[#F0EFEA] font-semibold mt-1 tabular-nums">
                      5.52s / 5.90s
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Honest Disclosure Rail */}
          <aside className="lg:col-span-5 lg:border-l border-white/[0.08] lg:pl-8 space-y-5">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-[#F0EFEA]">
              <FiAlertTriangle className="w-4 h-4 text-[#E5A00D]" aria-hidden="true" />
              <span>What is misleading about these numbers</span>
            </div>
            <div className="space-y-4">
              {HONEST_CAVEATS.map((item) => (
                <div key={item.title} className="pl-3.5 border-l border-white/[0.14]">
                  <h3 className="text-[13.5px] font-medium text-[#E4E2DC] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#929089]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
