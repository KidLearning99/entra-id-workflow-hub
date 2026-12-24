import React, { useMemo, useState } from 'react';
import { Search, Sparkles, ArrowRight, Quote, Layers } from 'lucide-react';
import { ALL_WORKFLOWS, DOMAIN_DEFINITIONS } from '../data/allWorkflows.js';
import { SCENARIO_LEVELS } from '../data/latestScenarios/index.js';
import { LevelBadge, LEVEL_STYLES } from './EnterpriseScenariosTab.jsx';
import { FormattedText, stripMarkdownMarkers } from './FormattedText.jsx';
import { SERIES_NAMES, seriesParts, shortPartTitle } from './series.js';

// A browsable list of the latest real-world scenarios across every runbook,
// filterable by level (simple, intermediate, advanced) and by area.
function collectScenarios() {
  const domainName = new Map(DOMAIN_DEFINITIONS.map((d) => [d.id, d.name]));
  const out = [];
  for (const wf of ALL_WORKFLOWS) {
    (wf.enterpriseScenarios || []).forEach((sc, index) => {
      if (!sc.isNew) return;
      out.push({
        sc,
        index,
        workflowId: wf.id,
        workflowTitle: stripMarkdownMarkers(wf.title),
        domainId: wf.domainId,
        domainName: domainName.get(wf.domainId) || wf.domainId,
      });
    });
  }
  const order = { simple: 0, intermediate: 1, advanced: 2 };
  return out.sort((a, b) => ((order[a.sc.level] ?? 9) - (order[b.sc.level] ?? 9)) || (a.sc.series && a.sc.series === b.sc.series ? a.sc.title.localeCompare(b.sc.title, undefined, { numeric: true }) : 0));
}

const ITEMS = collectScenarios();

export default function ScenarioLibrary({ onOpenScenario }) {
  const [level, setLevel] = useState('all');
  const [area, setArea] = useState('all');
  const [q, setQ] = useState('');

  const areas = useMemo(() => {
    const seen = new Map();
    for (const it of ITEMS) seen.set(it.domainId, it.domainName);
    return [...seen.entries()];
  }, []);

  const shown = ITEMS.filter((it) => {
    if (level !== 'all' && it.sc.level !== level) return false;
    if (area !== 'all' && it.domainId !== area) return false;
    if (q.trim()) {
      const hay = `${it.sc.title} ${it.sc.situation} ${it.workflowTitle} ${(it.sc.sources || []).map((x) => x.author).join(' ')}`.toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });

  const countFor = (lv) => ITEMS.filter((it) => (lv === 'all' || it.sc.level === lv) && (area === 'all' || it.domainId === area)).length;

  return (
    <div className="max-w-6xl mx-auto p-5 space-y-5">
      <section className="rounded-lg border border-sky-500/25 bg-sky-500/5 p-4 space-y-1.5">
        <p className="text-sm text-slate-200 leading-relaxed">
          Real situations Entra admins are dealing with in 2025 and 2026, from Microsoft MVPs, Microsoft Threat Intelligence and Microsoft Learn. Each one is written step by step and checked against Microsoft Learn.
        </p>
        <p className="text-xs text-slate-400">Start with Simple if you are new. Advanced ones can affect many users, so plan and test them first.</p>
      </section>

      {SERIES_NAMES.map((name) => {
        const parts = seriesParts(name);
        return (
          <section key={name} aria-label={`${name} series`} className="rounded-lg border border-violet-500/30 bg-violet-500/5 p-4 space-y-3">
            <div>
              <h2 className="text-base font-semibold text-slate-100">{name}: read these {parts.length} parts in order</h2>
              <p className="text-xs text-slate-400">One made-up CRM, followed from the first request to the day it is switched off.</p>
            </div>
            <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {parts.map((part, i) => (
                <li key={`${part.workflowId}-${part.index}`}>
                  <button type="button" onClick={() => onOpenScenario(part.workflowId, part.index)}
                    className="w-full h-full text-left flex items-start gap-2.5 rounded-md border border-slate-800 bg-slate-950/60 hover:bg-slate-900 p-2.5 cursor-pointer">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-violet-500/20 text-violet-200 text-xs font-semibold flex items-center justify-center">{i + 1}</span>
                    <span className="min-w-0 space-y-1">
                      <span className="block text-sm text-slate-100 leading-snug">{shortPartTitle(part.sc.title)}</span>
                      {part.sc.level && <LevelBadge level={part.sc.level} small />}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </section>
        );
      })}

      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Filter by level" className="flex flex-wrap items-center gap-1.5">
          {[{ id: 'all', label: 'All levels' }, ...SCENARIO_LEVELS].map((lv) => {
            const active = level === lv.id;
            return (
              <button
                key={lv.id}
                type="button"
                onClick={() => setLevel(lv.id)}
                aria-pressed={active}
                title={lv.blurb}
                className={`px-3 py-1.5 rounded-md text-sm border cursor-pointer transition-colors ${
                  active
                    ? lv.id === 'all'
                      ? 'bg-slate-800 text-white border-sky-500/40'
                      : `${LEVEL_STYLES[lv.id].cls} font-medium`
                    : 'bg-slate-950/70 hover:bg-slate-900 text-slate-300 border-slate-800'
                }`}
              >
                {lv.label} <span className="tabular-nums opacity-70">({countFor(lv.id)})</span>
              </button>
            );
          })}
        </div>

        <select
          value={area}
          onChange={(e) => setArea(e.target.value)}
          aria-label="Filter by area"
          className="px-2.5 py-1.5 rounded-md text-sm bg-slate-950/70 border border-slate-800 text-slate-200 cursor-pointer"
        >
          <option value="all">All areas</option>
          {areas.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>

        <label className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search scenarios, for example SAML or guest"
            className="w-full pl-8 pr-3 py-1.5 rounded-md text-sm bg-slate-950/70 border border-slate-800 text-slate-200 placeholder:text-slate-500"
          />
        </label>
      </div>

      <p className="text-xs text-slate-400" aria-live="polite">
        Showing {shown.length} of {ITEMS.length} scenarios
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {shown.map((it) => (
          <article key={`${it.workflowId}-${it.index}`} className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <LevelBadge level={it.sc.level} />
              <span className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-950/70 px-1.5 py-0.5 text-[0.7rem] text-slate-300">
                <Layers className="w-3 h-3" />
                {it.domainName}
              </span>
              <span className="inline-flex items-center gap-1 text-[0.7rem] text-violet-300">
                <Sparkles className="w-3 h-3" />
                New
              </span>
            </div>
            <h2 className="text-sm font-semibold text-slate-100 leading-snug">
              <FormattedText text={it.sc.title} />
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
              <FormattedText text={it.sc.situation} />
            </p>
            {it.sc.sources?.length > 0 && (
              <p className="text-[0.7rem] text-slate-500 inline-flex items-start gap-1">
                <Quote className="w-3 h-3 shrink-0 mt-0.5" />
                <span>Based on {it.sc.sources.map((x) => x.author).filter((v, i, a) => a.indexOf(v) === i).join(', ')}</span>
              </p>
            )}
            <div className="mt-auto flex items-center justify-between gap-2 pt-1">
              <span className="text-[0.7rem] text-slate-500 font-mono">
                {it.workflowId} · {it.sc.simpleSteps?.length || 0} steps
              </span>
              <button
                type="button"
                onClick={() => onOpenScenario(it.workflowId, it.index)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-sky-500/15 text-sky-300 border border-sky-500/40 hover:bg-sky-500/25 cursor-pointer"
              >
                Open scenario
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {shown.length === 0 && (
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-400">No scenarios match. Try another level or area.</div>
      )}
    </div>
  );
}
