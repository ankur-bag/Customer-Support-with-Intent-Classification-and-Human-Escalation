'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FiPlay,
  FiPause,
  FiCheckCircle,
  FiAlertCircle,
  FiArrowUpRight,
  FiMenu,
  FiX,
} from 'react-icons/fi';
import { HERO_SCENARIOS, PROJECT_META } from '../../data/projectData';
import { WorkflowExplorer } from './WorkflowExplorer';
import { TaxonomyWorkbench } from './TaxonomyWorkbench';
import { EvaluationSection } from './EvaluationSection';
import { DecisionLog } from './DecisionLog';

const CORPUS_STEPS = [
  { label: 'Raw TWCS dataset', value: PROJECT_META.corpusRaw, detail: 'Multi-brand Twitter support threads' },
  { label: 'AmazonHelp slice', value: PROJECT_META.amazonTweets, detail: '100,503 customer + 169,841 brand tweets' },
  { label: 'Cleaned dialogues', value: PROJECT_META.cleanedDialogues, detail: 'From 70,956 matched support pairs' },
  { label: 'Indexed in File Search', value: PROJECT_META.indexedCases, detail: `${PROJECT_META.indexedShards} text shards (${PROJECT_META.indexedBytes})` },
  { label: 'Leakage-free baseline pool', value: PROJECT_META.baselinePool, detail: '7,304 escalation + 155 eval texts removed' },
];

export const LandingPage: React.FC = () => {
  const [scenarioId, setScenarioId] = useState(HERO_SCENARIOS[0].id);
  const [visibleSteps, setVisibleSteps] = useState(HERO_SCENARIOS[0].traceSteps.length);
  const [isTracing, setIsTracing] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scenario =
    HERO_SCENARIOS.find((s) => s.id === scenarioId) ?? HERO_SCENARIOS[0];

  useEffect(() => {
    if (!isTracing) return;
    const timer = window.setInterval(() => {
      setVisibleSteps((prev) => {
        if (prev >= scenario.traceSteps.length) {
          setIsTracing(false);
          return prev;
        }
        return prev + 1;
      });
    }, 520);
    return () => window.clearInterval(timer);
  }, [isTracing, scenario.traceSteps.length]);

  const handleSelectScenario = (id: string) => {
    setScenarioId(id);
    setVisibleSteps(0);
    setIsTracing(true);
  };

  const handleToggleTrace = () => {
    if (isTracing) {
      setIsTracing(false);
    } else {
      if (visibleSteps >= scenario.traceSteps.length) {
        setVisibleSteps(0);
      }
      setIsTracing(true);
    }
  };

  const isComplete = visibleSteps >= scenario.traceSteps.length;

  return (
    <div className="min-h-screen bg-[#121110] text-[#C7C5BE]">
      {/* Sticky Minimal Header */}
      <header className="sticky top-0 z-40 h-16 border-b border-white/[0.08] bg-[#121110]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span
              className="w-6 h-6 rounded-md bg-[#E5A00D] text-[#121110] font-bold text-[12px] flex items-center justify-center"
              aria-hidden="true"
            >
              A
            </span>
            <span className="text-[14px] font-semibold tracking-[-0.01em] text-[#F0EFEA]">
              Amazon Support AI
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-[13.5px] text-[#929089]">
            <a href="#workflow" className="hover:text-[#F0EFEA] transition-colors">
              Workflow
            </a>
            <a href="#taxonomy" className="hover:text-[#F0EFEA] transition-colors">
              Taxonomy
            </a>
            <a href="#evaluation" className="hover:text-[#F0EFEA] transition-colors">
              Evaluation
            </a>
            <a href="#decisions" className="hover:text-[#F0EFEA] transition-colors">
              Decisions
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/chat"
              className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-lg bg-[#E5A00D] hover:bg-[#F5B82E] text-[#121110] text-[13px] font-semibold transition-colors"
            >
              Open support console
            </Link>
            <button
              type="button"
              className="md:hidden p-2 rounded-lg border border-white/[0.14] text-[#C7C5BE] hover:text-[#F0EFEA]"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <FiX className="w-4 h-4" /> : <FiMenu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-white/[0.08] bg-[#161514] px-5 py-4 space-y-3 text-[14px]">
            {[
              { href: '#workflow', label: 'Workflow' },
              { href: '#taxonomy', label: 'Taxonomy' },
              { href: '#evaluation', label: 'Evaluation' },
              { href: '#decisions', label: 'Decisions' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 text-[#C7C5BE] hover:text-[#F0EFEA]"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/chat"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex w-full justify-center items-center px-4 py-2.5 mt-1 rounded-lg bg-[#E5A00D] text-[#121110] font-semibold"
            >
              Open support console
            </Link>
          </div>
        )}
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-white/[0.08]">
          {/* Quiet architectural grid */}
          <div className="hero-grid-surface pointer-events-none absolute inset-0" aria-hidden="true" />
          {/* Single subtle warm radial wash */}
          <div
            className="pointer-events-none absolute -top-40 right-[8%] w-[560px] h-[420px] rounded-full opacity-[0.11] blur-[110px]"
            style={{ background: 'radial-gradient(circle, #E5A00D 0%, transparent 72%)' }}
            aria-hidden="true"
          />

          <div className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
              {/* Left Narrative Column */}
              <div className="lg:col-span-5 space-y-6 pt-2">
                <div className="hero-stagger hero-delay-1 inline-flex items-center gap-2 text-[12.5px] text-[#C7C5BE]">
                  <span className="w-2 h-2 rounded-full bg-[#34D399] beacon-pulse" aria-hidden="true" />
                  <span>Gemini 3.6 Flash grounded in 52,124 cases</span>
                </div>

                <h1 className="hero-stagger hero-delay-2 text-[clamp(2.3rem,4.3vw,3.65rem)] font-semibold tracking-[-0.032em] leading-[1.06] text-[#F0EFEA]">
                  Grounded support triage, audited end to end.
                </h1>

                <p className="hero-stagger hero-delay-3 text-[15.5px] sm:text-[16px] leading-[1.62] text-[#929089] max-w-[46ch]">
                  Automated customer support assistant built on the AmazonHelp corpus. Classifies eight operational intents, separates human escalation, retrieves historical policy resolutions, and streams SSE replies behind a Cloudflare edge proxy.
                </p>

                <div className="hero-stagger hero-delay-4 flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/chat"
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#E5A00D] hover:bg-[#F5B82E] active:scale-[0.98] text-[#121110] text-[14px] font-semibold transition-all duration-150"
                  >
                    Open support console
                  </Link>
                  <a
                    href="#workflow"
                    className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.16] text-[14px] text-[#F0EFEA] font-medium transition-colors"
                  >
                    Inspect workflow
                  </a>
                </div>

                {/* Quiet hairline specification strip (not bento cards) */}
                <dl className="hero-stagger hero-delay-4 grid grid-cols-3 gap-4 pt-6 border-t border-white/[0.08]">
                  <div>
                    <dt className="text-[12px] text-[#929089]">Indexed cases</dt>
                    <dd className="font-mono-tech text-[17px] sm:text-[18px] font-semibold text-[#F0EFEA] mt-0.5 tabular-nums">
                      52,124
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#929089]">Intent accuracy</dt>
                    <dd className="font-mono-tech text-[17px] sm:text-[18px] font-semibold text-[#F0EFEA] mt-0.5 tabular-nums">
                      67.09%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#929089]">Eval set</dt>
                    <dd className="font-mono-tech text-[17px] sm:text-[18px] font-semibold text-[#F0EFEA] mt-0.5 tabular-nums">
                      158
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Right Interactive Trace Preview */}
              <div className="lg:col-span-7 hero-stagger hero-delay-3">
                <div className="rounded-2xl border border-white/[0.12] bg-[#181715] overflow-hidden forced-border">
                  {/* Instrument Top Bar */}
                  <div className="px-4 sm:px-5 py-3 border-b border-white/[0.08] bg-[#141312] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sample support inquiries">
                      {HERO_SCENARIOS.map((s) => {
                        const active = s.id === scenario.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => handleSelectScenario(s.id)}
                            aria-pressed={active}
                            className={`px-2.5 py-1 rounded-md text-[12px] font-medium transition-colors ${
                              active
                                ? 'bg-[#25231F] text-[#F0EFEA] border border-white/[0.16]'
                                : 'text-[#929089] hover:text-[#F0EFEA] border border-transparent'
                            }`}
                          >
                            {s.label}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={handleToggleTrace}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium text-[#E5A00D] hover:bg-[#E5A00D]/10 transition-colors"
                    >
                      {isTracing ? (
                        <>
                          <FiPause className="w-3 h-3" aria-hidden="true" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <FiPlay className="w-3 h-3" aria-hidden="true" />
                          <span>Replay trace</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Customer Message */}
                  <div className="p-5 sm:p-6 space-y-5">
                    <div className="space-y-1.5">
                      <div className="text-[12px] text-[#929089]">Customer inquiry</div>
                      <p className="text-[14px] leading-relaxed text-[#F0EFEA] bg-[#211F1C] border border-white/[0.07] rounded-xl px-4 py-3">
                        {scenario.customerMessage}
                      </p>
                    </div>

                    {/* Execution Trace Timeline */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[12px] text-[#929089]">
                        <span>Pipeline execution trace</span>
                        <span className="font-mono-tech tabular-nums">
                          {isComplete ? `${(scenario.totalMs / 1000).toFixed(2)}s total` : 'Running...'}
                        </span>
                      </div>
                      <ol className="divide-y divide-white/[0.06] border border-white/[0.08] rounded-xl bg-[#131211]">
                        {scenario.traceSteps.map((step, i) => {
                          const done = i < visibleSteps;
                          const running = i === visibleSteps && isTracing;
                          return (
                            <li
                              key={step.node}
                              className={`px-3.5 py-2.5 flex items-center justify-between gap-3 text-[12.5px] transition-opacity duration-200 ${
                                done || running ? 'opacity-100' : 'opacity-35'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`w-2 h-2 rounded-full shrink-0 ${
                                    done
                                      ? 'bg-[#34D399]'
                                      : running
                                      ? 'bg-[#E5A00D] beacon-pulse'
                                      : 'bg-[#45433E]'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span className="font-medium text-[#F0EFEA] shrink-0">
                                  {step.node}
                                </span>
                                <span className="text-[#929089] truncate hidden sm:inline">
                                  {step.detail}
                                </span>
                              </div>
                              <span className="font-mono-tech text-[11.5px] text-[#929089] shrink-0 tabular-nums">
                                {done ? `${step.elapsedMs} ms` : '—'}
                              </span>
                            </li>
                          );
                        })}
                      </ol>
                    </div>

                    {/* Structured Result + Grounded Reply */}
                    <div
                      className={`space-y-3 transition-opacity duration-300 ${
                        isComplete ? 'opacity-100' : 'opacity-40'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2 text-[12px] font-mono-tech">
                        <span className="px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/[0.1] text-[#F0EFEA]">
                          {scenario.intent}
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/[0.1] text-[#C7C5BE]">
                          {scenario.retrievedCases} cases retrieved
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border ${
                            scenario.escalate
                              ? 'bg-[#F87171]/10 border-[#F87171]/30 text-[#F87171]'
                              : 'bg-[#34D399]/10 border-[#34D399]/25 text-[#34D399]'
                          }`}
                        >
                          {scenario.escalate ? (
                            <FiAlertCircle className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            <FiCheckCircle className="w-3 h-3" aria-hidden="true" />
                          )}
                          {scenario.escalate ? 'escalate = true' : 'escalate = false'}
                        </span>
                      </div>

                      <div className="pt-1">
                        <div className="text-[12px] text-[#929089] mb-1">
                          Amazon Support ({scenario.model})
                        </div>
                        <p className="text-[13.5px] leading-[1.62] text-[#C7C5BE]">
                          {scenario.assistantReply}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Preview Footer */}
                  <div className="px-5 py-3 border-t border-white/[0.08] bg-[#141312] flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <span className="text-[#8C8A84]">
                      Sample trace preview from documented benchmark behavior
                    </span>
                    <Link
                      href="/chat"
                      className="text-[#F5B82E] hover:text-[#FCD34D] font-medium inline-flex items-center gap-1"
                    >
                      <span>Run a live query</span>
                      <FiArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE WORKFLOW EXPLORER */}
        <WorkflowExplorer />

        {/* 8-INTENT TAXONOMY + ESCALATION WORKBENCH */}
        <TaxonomyWorkbench />

        {/* EVALUATION BENCHMARKS + HONEST CAVEATS */}
        <EvaluationSection />

        {/* DATASET DISTILLATION BAND */}
        <section className="border-t border-white/[0.08] py-16 sm:py-20 bg-[#151412] scroll-reveal">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-10">
              <h2 className="text-[clamp(1.5rem,2.4vw,2rem)] font-semibold tracking-[-0.025em] text-[#F0EFEA]">
                Dataset distillation and leakage guardrails
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#929089]">
                Every statistical baseline is trained strictly out-of-fold after removing historical escalation rows and exact evaluation texts.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px bg-white/[0.08] border border-white/[0.08] rounded-xl overflow-hidden">
              {CORPUS_STEPS.map((step) => (
                <div key={step.label} className="bg-[#181715] p-5 flex flex-col justify-between gap-3">
                  <div className="text-[12.5px] text-[#929089]">{step.label}</div>
                  <div>
                    <div className="font-mono-tech text-[22px] font-semibold text-[#F0EFEA] tabular-nums">
                      {step.value}
                    </div>
                    <p className="text-[12px] text-[#8C8A84] mt-1 leading-snug">
                      {step.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 15 ARCHITECTURAL DECISIONS */}
        <DecisionLog />

        {/* CLOSING ACTION BAND */}
        <section className="border-t border-white/[0.08] py-16 sm:py-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="text-[clamp(1.55rem,2.6vw,2.15rem)] font-semibold tracking-[-0.025em] text-[#F0EFEA]">
                Test the live streaming assistant
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#929089]">
                Send an Amazon support query, inspect real-time intent extraction, retrieved case count, and escalation routing in the side panel.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/chat"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#E5A00D] hover:bg-[#F5B82E] active:scale-[0.98] text-[#121110] text-[14px] font-semibold transition-all duration-150"
              >
                Open support console
              </Link>
              <a
                href={PROJECT_META.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.14] text-[14px] text-[#F0EFEA] font-medium transition-colors"
              >
                <span>GitHub repository</span>
                <FiArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] py-8 text-[12.5px] text-[#8C8A84]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            Amazon Support AI — Next.js 16, Cloudflare Worker, FastAPI, Gemini File Search.
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={PROJECT_META.healthUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F0EFEA] transition-colors"
            >
              Health endpoint
            </a>
            <a
              href={PROJECT_META.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F0EFEA] transition-colors"
            >
              Source code
            </a>
            <Link href="/chat" className="text-[#C7C5BE] hover:text-[#F0EFEA] transition-colors">
              Support console
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
