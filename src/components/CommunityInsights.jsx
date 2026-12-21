import React, { useState } from 'react';
import { Users, ExternalLink, CircleCheck, TriangleAlert, Footprints, ChevronDown, ChevronUp } from 'lucide-react';

const INITIAL_VISIBLE = 2;

function initials(name) {
  return name
    .replace(/\(.*?\)/g, '')
    .split(/\s+|,/)
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('');
}

function InsightCard({ insight }) {
  const { src, takeaway, tryThis, learnCheck } = insight;
  const agrees = learnCheck?.status === 'agrees';
  return (
    <article className="rounded-lg border border-slate-800 bg-slate-950/60 p-4 space-y-3">
      <header className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="shrink-0 w-9 h-9 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-200 text-xs font-bold flex items-center justify-center"
        >
          {initials(src.author)}
        </span>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-slate-100 leading-snug">{src.author}</div>
          <div className="text-xs text-slate-400 leading-snug">{src.role}</div>
        </div>
      </header>

      <p className="text-sm text-slate-200 leading-relaxed">{takeaway}</p>

      {tryThis && (
        <div className="rounded-md border border-emerald-500/25 bg-emerald-500/5 px-3 py-2 text-xs text-slate-200 leading-relaxed flex items-start gap-2">
          <Footprints className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
          <span>
            <span className="font-semibold text-emerald-300">Try this: </span>
            {tryThis}
          </span>
        </div>
      )}

      {learnCheck && (
        <div
          className={`rounded-md border px-3 py-2 text-xs leading-relaxed space-y-1 ${
            agrees ? 'border-sky-500/25 bg-sky-500/5' : 'border-amber-500/30 bg-amber-500/5'
          }`}
        >
          <div className={`font-semibold inline-flex items-center gap-1.5 ${agrees ? 'text-sky-300' : 'text-amber-300'}`}>
            {agrees ? <CircleCheck className="w-3.5 h-3.5" /> : <TriangleAlert className="w-3.5 h-3.5" />}
            <span>{agrees ? 'Matches Microsoft Learn' : 'Microsoft Learn adds a caution'}</span>
          </div>
          <p className="text-slate-300">{learnCheck.note}</p>
          <a
            href={learnCheck.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-start gap-1 text-sky-300 hover:text-sky-200"
          >
            <ExternalLink className="w-3 h-3 shrink-0 mt-0.5" />
            <span>Microsoft Learn: {learnCheck.title}</span>
          </a>
        </div>
      )}

      <footer className="pt-1 border-t border-slate-800/80">
        <a
          href={src.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-start gap-1.5 text-xs text-violet-300 hover:text-violet-200 leading-snug"
        >
          <ExternalLink className="w-3 h-3 shrink-0 mt-0.5" />
          <span>
            Source: {src.title} <span className="text-slate-500">({src.date})</span>
          </span>
        </a>
      </footer>
    </article>
  );
}

export default function CommunityInsights({ insights }) {
  const [expanded, setExpanded] = useState(false);
  if (!insights?.length) return null;
  const visible = expanded ? insights : insights.slice(0, INITIAL_VISIBLE);
  const hidden = insights.length - visible.length;

  return (
    <section className="rounded-lg border border-violet-500/25 bg-violet-500/5 p-4 space-y-3" aria-label="What experienced admins say">
      <div className="space-y-1">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-violet-300 inline-flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5" />
          <span>What experienced admins say ({insights.length})</span>
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          Advice from Microsoft MVPs, Australian government guidance and security firms, retold in plain words. Each tip links to
          its source and is checked against Microsoft Learn.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 items-start">
        {visible.map((insight, i) => (
          <InsightCard key={`${insight.source}-${i}`} insight={insight} />
        ))}
      </div>

      {insights.length > INITIAL_VISIBLE && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-violet-400/30 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-violet-200 cursor-pointer"
        >
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{expanded ? 'Show fewer tips' : `Show ${hidden} more ${hidden === 1 ? 'tip' : 'tips'}`}</span>
        </button>
      )}
    </section>
  );
}
