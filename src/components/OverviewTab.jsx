import React from 'react';
import { BookOpenText, Lightbulb, ListTree } from 'lucide-react';
import { FormattedText, stripMarkdownMarkers } from './FormattedText.jsx';

export default function OverviewTab({ workflow }) {
  const theory = Array.isArray(workflow?.theory) ? workflow.theory : [];
  const examples = Array.isArray(workflow?.examples) ? workflow.examples : [];

  if (theory.length === 0 && examples.length === 0) {
    return (
      <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-6 text-sm text-slate-600 dark:text-slate-400">
        No architectural overview or worked examples have been added for this scenario yet. Use the Portal Walkthrough tab to review the step-by-step configuration.
      </section>
    );
  }

  const scrollToSection = (idx) => {
    const el = document.getElementById(`theory-section-${workflow.id}-${idx}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Architectural Theory Article */}
      {theory.length > 0 && (
        <article className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden shadow-xs dark:shadow-none">
          <div className="px-5 py-3 bg-slate-50/80 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <BookOpenText className="w-4 h-4 text-blue-700 dark:text-sky-400 shrink-0" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Architecture &amp; Theory
            </h2>
          </div>

          <div className="p-5 sm:p-6 space-y-6">
            {/* Table of Contents */}
            {theory.length > 1 && (
              <nav
                aria-label="Article table of contents"
                className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  <ListTree className="w-3.5 h-3.5 text-blue-700 dark:text-sky-400" />
                  <span>In this overview</span>
                </div>
                <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                  {theory.map((sec, idx) => (
                    <li key={idx}>
                      <button
                        type="button"
                        onClick={() => scrollToSection(idx)}
                        className="text-left text-sm text-blue-700 dark:text-sky-300 hover:underline cursor-pointer flex items-baseline gap-1.5"
                      >
                        <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums shrink-0">
                          {idx + 1}.
                        </span>
                        <span>{stripMarkdownMarkers(sec.heading)}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            {/* Theory Sections */}
            <div className="space-y-6 divide-y divide-slate-200 dark:divide-slate-800">
              {theory.map((sec, idx) => {
                const paragraphs = String(sec.body || '')
                  .split(/\n{2,}/)
                  .map((p) => p.trim())
                  .filter(Boolean);

                return (
                  <section
                    key={idx}
                    id={`theory-section-${workflow.id}-${idx}`}
                    className={idx > 0 ? 'pt-6 scroll-mt-4' : 'scroll-mt-4'}
                  >
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-2.5 flex items-baseline gap-2">
                      <span className="text-xs font-mono font-semibold text-blue-700 dark:text-sky-400 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>
                        <FormattedText text={sec.heading} />
                      </span>
                    </h3>
                    <div className="space-y-3 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      {paragraphs.map((para, pIdx) => (
                        <p key={pIdx} className="whitespace-pre-line">
                          <FormattedText text={para} />
                        </p>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        </article>
      )}

      {/* Worked Examples */}
      {examples.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Lightbulb className="w-4 h-4 text-blue-700 dark:text-sky-400 shrink-0" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Worked Examples ({examples.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {examples.map((ex, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden shadow-xs dark:shadow-none"
              >
                {ex.title && (
                  <div className="px-5 py-3 bg-slate-50/80 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-xs font-mono font-semibold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/30">
                      Example {idx + 1}
                    </span>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      <FormattedText text={ex.title} />
                    </h3>
                  </div>
                )}

                <div className="p-5 space-y-4">
                  {ex.situation && (
                    <div className="space-y-1">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        Situation
                      </div>
                      <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                        <FormattedText text={ex.situation} />
                      </p>
                    </div>
                  )}

                  {ex.configuration && (
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        Configuration
                      </div>
                      <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-3.5 text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                        <FormattedText text={ex.configuration} />
                      </div>
                    </div>
                  )}

                  {ex.result && (
                    <div className="space-y-1">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        Result
                      </div>
                      <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                        <FormattedText text={ex.result} />
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
