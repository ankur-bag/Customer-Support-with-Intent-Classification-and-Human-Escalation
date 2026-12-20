'use client';

import React, { useState } from 'react';
import { FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import { INTENT_TAXONOMY } from '../../data/projectData';

export const TaxonomyWorkbench: React.FC = () => {
  const [selectedId, setSelectedId] = useState('DELIVERY_DELAY');
  const [escalateFlag, setEscalateFlag] = useState(false);

  const selected = INTENT_TAXONOMY.find((item) => item.id === selectedId) ?? INTENT_TAXONOMY[0];

  return (
    <section
      id="taxonomy"
      className="scroll-mt-20 border-t border-white/[0.08] py-20 sm:py-24 scroll-reveal"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-10">
          <h2 className="text-[clamp(1.65rem,2.8vw,2.35rem)] font-semibold tracking-[-0.025em] leading-[1.15] text-[#F0EFEA]">
            Eight intents, decoupled from escalation
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#929089]">
            Early prototypes treated escalation as a ninth intent class. Because any customer issue can require human intervention, the final architecture separates issue classification from the binary escalation decision.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: 8 Intent Selector List */}
          <div className="lg:col-span-6 divide-y divide-white/[0.07] border-y border-white/[0.08]">
            {INTENT_TAXONOMY.map((intent) => {
              const active = intent.id === selected.id;
              return (
                <button
                  key={intent.id}
                  type="button"
                  onClick={() => setSelectedId(intent.id)}
                  aria-pressed={active}
                  className={`w-full text-left py-3.5 px-3 flex items-center justify-between gap-4 transition-colors ${
                    active ? 'bg-[#211F1C]' : 'hover:bg-white/[0.025]'
                  }`}
                >
                  <div className="min-w-0">
                    <div
                      className={`font-mono-tech text-[12.5px] sm:text-[13px] truncate ${
                        active ? 'text-[#F5B82E] font-medium' : 'text-[#E4E2DC]'
                      }`}
                    >
                      {intent.label}
                    </div>
                    <div className="text-[11.5px] text-[#8C8A84] mt-0.5">
                      Eval N={intent.support} · Corpus {intent.historicalCount.toLocaleString()}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:block w-24 h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                      <div
                        className={`h-full rounded-full bar-fill ${
                          active ? 'bg-[#E5A00D]' : 'bg-[#8C8A84]'
                        }`}
                        style={{ transform: `scaleX(${intent.f1})` }}
                      />
                    </div>
                    <span className="font-mono-tech text-[12.5px] text-[#F0EFEA] w-12 text-right tabular-nums">
                      {intent.f1.toFixed(2)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Selected Intent + Orthogonal Escalation Switch */}
          <div className="lg:col-span-6 p-6 sm:p-7 rounded-2xl bg-[#191816] border border-white/[0.08] flex flex-col justify-between gap-6 forced-border">
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-mono-tech text-[17px] font-semibold text-[#F0EFEA]">
                    {selected.label}
                  </h3>
                  <p className="text-[13px] text-[#929089] mt-1">
                    {selected.confusionMode}
                  </p>
                </div>
                <span className="font-mono-tech text-[12px] px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/[0.1] text-[#C7C5BE]">
                  N = {selected.support}
                </span>
              </div>

              {/* Precision / Recall / F1 Meters */}
              <div className="grid grid-cols-3 gap-4 py-4 border-y border-white/[0.07]">
                {[
                  { label: 'Precision', value: selected.precision },
                  { label: 'Recall', value: selected.recall },
                  { label: 'F1-score', value: selected.f1 },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="text-[12px] text-[#929089]">{m.label}</div>
                    <div className="font-mono-tech text-[20px] font-semibold text-[#F0EFEA] mt-0.5 tabular-nums">
                      {(m.value * 100).toFixed(1)}%
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#E5A00D] bar-fill"
                        style={{ transform: `scaleX(${m.value})` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Example & Mitigation */}
              <div className="space-y-3">
                {selected.exampleQuote && (
                  <blockquote className="pl-3.5 border-l-2 border-[#E5A00D]/60 text-[13.5px] leading-relaxed text-[#E4E2DC]">
                    “{selected.exampleQuote}”
                    <footer className="mt-1 font-mono-tech text-[11.5px] text-[#929089]">
                      Golden example {selected.exampleId}
                    </footer>
                  </blockquote>
                )}
                <p className="text-[13.5px] leading-relaxed text-[#929089]">
                  {selected.exampleNote}
                </p>
                <p className="text-[13px] text-[#C7C5BE]">
                  <span className="text-[#F0EFEA] font-medium">Next mitigation:</span>{' '}
                  {selected.mitigation}
                </p>
              </div>
            </div>

            {/* Orthogonal Escalation Simulator */}
            <div className="pt-4 border-t border-white/[0.08]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <span className="text-[13px] font-medium text-[#F0EFEA]">
                  Orthogonal escalation head
                </span>
                <div className="inline-flex rounded-lg border border-white/[0.14] p-0.5 bg-[#121110]">
                  <button
                    type="button"
                    onClick={() => setEscalateFlag(false)}
                    aria-pressed={!escalateFlag}
                    className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors ${
                      !escalateFlag
                        ? 'bg-[#211F1C] text-[#34D399]'
                        : 'text-[#929089] hover:text-[#F0EFEA]'
                    }`}
                  >
                    escalate = false
                  </button>
                  <button
                    type="button"
                    onClick={() => setEscalateFlag(true)}
                    aria-pressed={escalateFlag}
                    className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors ${
                      escalateFlag
                        ? 'bg-[#211F1C] text-[#F87171]'
                        : 'text-[#929089] hover:text-[#F0EFEA]'
                    }`}
                  >
                    escalate = true
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#121110] border border-white/[0.07] text-[12.5px]">
                {escalateFlag ? (
                  <FiAlertCircle className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <FiCheckCircle className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div className="font-mono-tech text-[#C7C5BE]">
                  {`{ "intent": "${selected.id}", "escalate": ${escalateFlag} }`}
                  <div className="font-sans text-[#929089] mt-1">
                    {escalateFlag
                      ? 'Routes directly to a human specialist queue while preserving the classified issue intent.'
                      : 'Sends a grounded self-service reply conditioned on historical AmazonHelp policy steps.'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
