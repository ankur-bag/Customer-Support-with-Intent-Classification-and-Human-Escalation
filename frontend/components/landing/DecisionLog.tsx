'use client';

import React, { useState } from 'react';
import { FiChevronRight } from 'react-icons/fi';
import { DECISION_LOG, type DecisionRecord } from '../../data/projectData';

type CategoryFilter = 'All' | DecisionRecord['category'];
const CATEGORIES: CategoryFilter[] = ['All', 'Model & RAG', 'Evaluation', 'Infrastructure'];

export const DecisionLog: React.FC = () => {
  const [filter, setFilter] = useState<CategoryFilter>('All');

  const visibleDecisions =
    filter === 'All'
      ? DECISION_LOG
      : DECISION_LOG.filter((item) => item.category === filter);

  return (
    <section
      id="decisions"
      className="scroll-mt-20 border-t border-white/[0.08] py-20 sm:py-24 scroll-reveal"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <h2 className="text-[clamp(1.65rem,2.8vw,2.35rem)] font-semibold tracking-[-0.025em] leading-[1.15] text-[#F0EFEA]">
              Architectural decision log
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#929089]">
              Fifteen tradeoffs recorded as the system evolved from local ONNX/MiniLM prototypes to a managed Gemini File Search pipeline.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter decisions">
            {CATEGORIES.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium border transition-colors ${
                    active
                      ? 'bg-[#211F1C] border-[#E5A00D]/50 text-[#F0EFEA]'
                      : 'bg-transparent border-white/[0.12] text-[#929089] hover:text-[#F0EFEA]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {visibleDecisions.map((item) => (
            <details key={item.id} className="decision-item group">
              <summary className="py-4 px-2 flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                <div className="flex items-center gap-4 min-w-0">
                  <span className="font-mono-tech text-[12px] text-[#8C8A84] w-6 shrink-0 tabular-nums">
                    {String(item.id).padStart(2, '0')}
                  </span>
                  <span className="text-[14.5px] font-medium text-[#E4E2DC] group-open:text-[#F0EFEA]">
                    {item.title}
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="hidden sm:inline text-[12px] text-[#929089]">
                    {item.category}
                  </span>
                  <FiChevronRight
                    className="chevron-icon w-4 h-4 text-[#929089]"
                    aria-hidden="true"
                  />
                </div>
              </summary>
              <div className="pl-12 pr-4 pb-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-[13.5px] leading-relaxed">
                <div>
                  <div className="text-[12px] font-medium text-[#929089] mb-1">
                    Why it was made
                  </div>
                  <p className="text-[#C7C5BE]">{item.why}</p>
                </div>
                <div>
                  <div className="text-[12px] font-medium text-[#929089] mb-1">
                    Accepted tradeoff
                  </div>
                  <p className="text-[#929089]">{item.tradeoff}</p>
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
