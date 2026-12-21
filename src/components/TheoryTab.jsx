import React, { useState } from 'react';
import { BookMarked, Radar, ScrollText, ExternalLink, TriangleAlert, Copy, Check, Lightbulb } from 'lucide-react';
import { FormattedText, stripMarkdownMarkers } from './FormattedText.jsx';
import CommunityInsights from './CommunityInsights.jsx';

function theoryToMarkdown(workflow) {
  const t = workflow.deepTheory || {};
  const out = [`# ${workflow.id}: ${stripMarkdownMarkers(workflow.title)} (Theory)`, ''];
  if (t.summary) out.push(stripMarkdownMarkers(t.summary), '');
  for (const c of t.concepts || []) {
    out.push(`## ${stripMarkdownMarkers(c.heading)}`, '');
    for (const p of c.body || []) out.push(stripMarkdownMarkers(p), '');
    for (const b of c.bullets || []) out.push(`- ${stripMarkdownMarkers(b)}`);
    if (c.bullets?.length) out.push('');
  }
  if (t.keyFacts?.headers?.length) {
    out.push(`## ${stripMarkdownMarkers(t.keyFacts.title || 'Key facts')}`, '');
    out.push(`| ${t.keyFacts.headers.map(stripMarkdownMarkers).join(' | ')} |`);
    out.push(`| ${t.keyFacts.headers.map(() => '---').join(' | ')} |`);
    for (const r of t.keyFacts.rows || []) out.push(`| ${r.map((c) => stripMarkdownMarkers(c).replace(/\|/g, '\\|')).join(' | ')} |`);
    out.push('');
  }
  if (t.licensing?.length) {
    out.push('## Licensing and roles', '', ...t.licensing.map((l) => `- ${stripMarkdownMarkers(l)}`), '');
  }
  if (t.signals?.length) {
    out.push('## Where the evidence lives', '', ...t.signals.map((s) => `- ${stripMarkdownMarkers(s.source)}: ${stripMarkdownMarkers(s.tells)}`), '');
  }
  if (t.misconceptions?.length) {
    out.push('## Common misconceptions', '');
    for (const m of t.misconceptions) out.push(`- Myth: ${stripMarkdownMarkers(m.myth)}`, `  Reality: ${stripMarkdownMarkers(m.reality)}`);
    out.push('');
  }
  const insights = workflow.communityInsights || [];
  if (insights.length) {
    out.push('## What experienced admins say', '');
    for (const i of insights) {
      out.push(`- ${i.takeaway}`, `  Try this: ${i.tryThis}`, `  Source: ${i.src.author}, ${i.src.title} (${i.src.date}) ${i.src.url}`);
      out.push(`  Microsoft Learn check (${i.learnCheck.status === 'agrees' ? 'matches' : 'adds a caution'}): ${i.learnCheck.note} ${i.learnCheck.url}`);
    }
    out.push('');
  }
  if (t.references?.length) {
    out.push('## Microsoft Learn references', '', ...t.references.map((r) => `- ${r.title}: ${r.url}`));
  }
  return out.join('\n');
}

export default function TheoryTab({ workflow }) {
  const t = workflow.deepTheory;
  const [copied, setCopied] = useState(false);

  if (!t) {
    return (
      <div className="space-y-4">
        <CommunityInsights insights={workflow.communityInsights} />
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-400">
          The full theory notes for this runbook are on its Overview tab.
        </div>
      </div>
    );
  }

  const copyAll = () => {
    navigator.clipboard.writeText(theoryToMarkdown(workflow));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {t.summary && (
        <section className="rounded-lg border border-sky-500/25 bg-sky-500/5 p-4 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-300 inline-flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5" />
              <span>How this works</span>
            </h3>
            <button
              type="button"
              onClick={copyAll}
              title="Copy all theory notes as Markdown"
              className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy as Markdown</span>
                </>
              )}
            </button>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">
            <FormattedText text={t.summary} />
          </p>
        </section>
      )}

      <CommunityInsights insights={workflow.communityInsights} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-4">
          {(t.concepts || []).map((c, i) => (
            <section key={i} className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-100 leading-snug inline-flex items-start gap-2">
                <span className="text-sky-400 font-mono tabular-nums text-xs mt-0.5">{String(i + 1).padStart(2, '0')}</span>
                <FormattedText text={c.heading} />
              </h3>
              {(c.body || []).map((p, j) => (
                <p key={j} className="text-xs text-slate-300 leading-relaxed">
                  <FormattedText text={p} />
                </p>
              ))}
              {c.bullets?.length > 0 && (
                <ul className="space-y-1.5 pt-0.5">
                  {c.bullets.map((b, k) => (
                    <li key={k} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400/70 shrink-0 mt-1.5" />
                      <span className="min-w-0">
                        <FormattedText text={b} />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {t.keyFacts?.headers?.length > 0 && (
            <section className="rounded-lg border border-slate-800 bg-slate-900/60 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-950/50 text-xs font-semibold text-slate-200">
                <FormattedText text={t.keyFacts.title || 'Key facts'} />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-950/40">
                      {t.keyFacts.headers.map((h, i) => (
                        <th key={i} className="px-3 py-2 font-semibold text-slate-400 border-b border-slate-800 whitespace-nowrap">
                          <FormattedText text={h} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(t.keyFacts.rows || []).map((row, r) => (
                      <tr key={r} className="border-b border-slate-800/70 last:border-0 align-top">
                        {row.map((cell, c) => (
                          <td key={c} className={`px-3 py-2 leading-relaxed ${c === 0 ? 'text-slate-100 font-medium' : 'text-slate-300'}`}>
                            <FormattedText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {t.misconceptions?.length > 0 && (
            <section className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300 inline-flex items-center gap-1.5">
                <TriangleAlert className="w-3.5 h-3.5" />
                <span>Common misconceptions</span>
              </h3>
              {t.misconceptions.map((m, i) => (
                <div key={i} className="rounded-md bg-slate-950/70 border border-slate-800 p-3 text-xs space-y-1">
                  <div className="text-slate-400">
                    <span className="font-semibold text-amber-300/90">Myth: </span>
                    <FormattedText text={m.myth} />
                  </div>
                  <div className="text-slate-200 leading-relaxed">
                    <span className="font-semibold text-emerald-300/90">Reality: </span>
                    <FormattedText text={m.reality} />
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-4">
          {t.licensing?.length > 0 && (
            <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1.5">
                <ScrollText className="w-3.5 h-3.5" />
                <span>Licensing &amp; roles</span>
              </h3>
              <ul className="space-y-1.5">
                {t.licensing.map((l, i) => (
                  <li key={i} className="text-xs text-slate-300 leading-relaxed">
                    <FormattedText text={l} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {t.signals?.length > 0 && (
            <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1.5">
                <Radar className="w-3.5 h-3.5" />
                <span>Where the evidence lives</span>
              </h3>
              {t.signals.map((s, i) => (
                <div key={i} className="rounded-md bg-slate-950/70 border border-slate-800 p-2.5 text-xs space-y-1">
                  <div className="font-semibold text-slate-100">
                    <FormattedText text={s.source} />
                  </div>
                  <div className="text-slate-300 leading-relaxed">
                    <FormattedText text={s.tells} />
                  </div>
                </div>
              ))}
            </section>
          )}

          {t.references?.length > 0 && (
            <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1.5">
                <BookMarked className="w-3.5 h-3.5" />
                <span>Microsoft Learn</span>
              </h3>
              <ul className="space-y-1.5">
                {t.references.map((r, i) => (
                  <li key={i}>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-start gap-1.5 text-xs text-sky-300 hover:text-sky-200 leading-snug"
                    >
                      <ExternalLink className="w-3 h-3 shrink-0 mt-0.5" />
                      <span>{r.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
