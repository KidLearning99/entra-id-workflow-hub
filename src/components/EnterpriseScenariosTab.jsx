import React, { useEffect, useRef, useState } from 'react';
import { seriesParts, shortPartTitle } from './series.js';
import {
  Building2,
  Target,
  Users,
  ClipboardCheck,
  FlaskConical,
  Rocket,
  Undo2,
  Activity,
  ShieldAlert,
  Search,
  Scale,
  CircleCheck,
  Copy,
  Check,
  ListChecks,
  Sparkles,
  BadgeCheck,
  TriangleAlert,
  ExternalLink,
  Quote,
} from 'lucide-react';
import { FormattedText, stripMarkdownMarkers } from './FormattedText.jsx';

const s = stripMarkdownMarkers;

function scenarioToMarkdown(workflow, sc) {
  const p = sc.planning || {};
  const out = [`# ${workflow.id} enterprise scenario: ${s(sc.title)}`, ''];
  if (sc.situation) out.push(`**Situation:** ${s(sc.situation)}`, '');
  if (sc.objective) out.push(`**Objective:** ${s(sc.objective)}`, '');
  if (sc.level) out.push(`**Level:** ${sc.level}`, '');
  if (sc.simpleSteps?.length) out.push('## Step by step', '', ...sc.simpleSteps.map((x, i) => `${i + 1}. ${s(x)}`), '');
  const list = (title, arr) => {
    if (!arr?.length) return;
    out.push(`## ${title}`, '', ...arr.map((x) => `- ${s(x)}`), '');
  };
  const para = (title, txt) => {
    if (!txt) return;
    out.push(`## ${title}`, '', s(txt), '');
  };
  para('Scope', p.scope);
  list('Stakeholders', p.stakeholders);
  list('Prerequisites', p.prerequisites);
  para('Pilot', p.pilot);
  if (p.rollout?.length) out.push('## Rollout', '', ...p.rollout.map((x, i) => `${i + 1}. ${s(x)}`), '');
  para('Rollback', p.rollback);
  list('Monitoring', p.monitoring);
  if (p.risks?.length) {
    out.push('## Risks', '', '| Risk | Mitigation |', '| --- | --- |');
    for (const r of p.risks) out.push(`| ${s(r.risk)} | ${s(r.mitigation)} |`);
    out.push('');
  }
  if (sc.investigation?.length) {
    out.push('## Investigation walk', '');
    sc.investigation.forEach((q, i) => {
      out.push(`${i + 1}. **${s(q.question)}**`, `   - Check: ${s(q.check)}`, `   - Read it as: ${s(q.interpretation)}`);
    });
    out.push('');
  }
  if (sc.decision?.headers?.length) {
    out.push(`## ${s(sc.decision.title || 'Decision matrix')}`, '');
    out.push(`| ${sc.decision.headers.map(s).join(' | ')} |`, `| ${sc.decision.headers.map(() => '---').join(' | ')} |`);
    for (const r of sc.decision.rows || []) out.push(`| ${r.map((c) => s(c).replace(/\|/g, '\\|')).join(' | ')} |`);
    out.push('');
  }
  list('Success criteria', sc.successCriteria);
  if (sc.sources?.length) {
    out.push('## Sources', '', ...sc.sources.map((x) => `- ${x.author} (${x.role}), "${x.title}", ${x.date}: ${x.url}`), '');
  }
  if (sc.learnCheck) out.push(`**Checked against Microsoft Learn:** ${s(sc.learnCheck.note)} (${sc.learnCheck.url})`, '');
  return out.join('\n');
}


export const LEVEL_STYLES = {
  simple: { label: 'Simple', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  intermediate: { label: 'Intermediate', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  advanced: { label: 'Advanced', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
};

export function LevelBadge({ level, small = false }) {
  const st = LEVEL_STYLES[level];
  if (!st) return null;
  return (
    <span className={`inline-flex items-center rounded border font-medium ${small ? 'px-1 text-[0.65rem]' : 'px-1.5 py-0.5 text-[0.7rem]'} ${st.cls}`}>
      {st.label}
    </span>
  );
}

function SourcesFooter({ sc }) {
  if (!sc.sources?.length && !sc.learnCheck) return null;
  const lc = sc.learnCheck;
  const caution = lc?.status === 'caution';
  return (
    <section className="rounded-lg border border-violet-500/25 bg-violet-500/5 p-4 space-y-3">
      {sc.sources?.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-violet-300 inline-flex items-center gap-1.5">
            <Quote className="w-3.5 h-3.5" />
            <span>Based on</span>
          </h3>
          <ul className="space-y-1.5">
            {sc.sources.map((src, i) => (
              <li key={i} className="text-xs text-slate-300 leading-relaxed">
                <a href={src.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-slate-100 hover:text-violet-200 underline decoration-violet-500/40 underline-offset-2 inline-flex items-center gap-1">
                  {src.title}
                  <ExternalLink className="w-3 h-3" />
                </a>
                <span className="text-slate-400">
                  {' '}by {src.author}, {src.role} ({src.date})
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[0.7rem] text-slate-500">Written in our own words from these sources. Organisation names are made up.</p>
          {sc.communityNote && <p className="text-[0.7rem] text-slate-400">{sc.communityNote}</p>}
        </div>
      )}
      {lc && (
        <div className={`rounded-md border p-2.5 text-xs leading-relaxed flex items-start gap-2 ${caution ? 'border-amber-500/30 bg-amber-500/5' : 'border-emerald-500/30 bg-emerald-500/5'}`}>
          {caution ? <TriangleAlert className="w-4 h-4 text-amber-300 shrink-0" /> : <BadgeCheck className="w-4 h-4 text-emerald-300 shrink-0" />}
          <div className="text-slate-300">
            <span className={`font-semibold ${caution ? 'text-amber-300' : 'text-emerald-300'}`}>
              {caution ? 'Checked on Microsoft Learn, with a caution: ' : 'Checked on Microsoft Learn: '}
            </span>
            {lc.note}{' '}
            <a href={lc.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 text-slate-200 hover:text-white">
              {lc.title}
            </a>
          </div>
        </div>
      )}
    </section>
  );
}

function SimpleSteps({ steps }) {
  const [done, setDone] = useState({});
  const count = Object.values(done).filter(Boolean).length;
  return (
    <section className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300 inline-flex items-center gap-1.5">
          <ListChecks className="w-3.5 h-3.5" />
          <span>Step by step</span>
        </h3>
        <span className="text-[0.7rem] text-slate-400 tabular-nums">
          {count} of {steps.length} ticked
        </span>
      </div>
      <ol className="space-y-2">
        {steps.map((x, i) => (
          <li key={i}>
            <label className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed cursor-pointer">
              <input
                type="checkbox"
                checked={!!done[i]}
                onChange={() => setDone((d) => ({ ...d, [i]: !d[i] }))}
                className="mt-0.5 accent-emerald-500 shrink-0"
                aria-label={`Mark step ${i + 1} as done`}
              />
              <span className="w-5 h-5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono flex items-center justify-center shrink-0 text-xs tabular-nums">
                {i + 1}
              </span>
              <span className={`min-w-0 pt-0.5 ${done[i] ? 'line-through text-slate-500' : ''}`}>
                <FormattedText text={x} />
              </span>
            </label>
          </li>
        ))}
      </ol>
      <p className="text-[0.7rem] text-slate-500">Ticks are only for you while you work. They are not saved.</p>
    </section>
  );
}

function Card({ icon: Icon, title, children, tone = 'slate' }) {
  const toneCls =
    tone === 'rose'
      ? 'border-rose-500/20 bg-rose-500/5'
      : tone === 'emerald'
      ? 'border-emerald-500/20 bg-emerald-500/5'
      : 'border-slate-800 bg-slate-900/60';
  const headCls = tone === 'rose' ? 'text-rose-300' : tone === 'emerald' ? 'text-emerald-300' : 'text-slate-400';
  return (
    <section className={`rounded-lg border p-4 space-y-2 ${toneCls}`}>
      <h3 className={`text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 ${headCls}`}>
        <Icon className="w-3.5 h-3.5" />
        <span>{title}</span>
      </h3>
      {children}
    </section>
  );
}

function Bullets({ items }) {
  return (
    <ul className="space-y-1.5">
      {items.map((x, i) => (
        <li key={i} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-500 shrink-0 mt-1.5" />
          <span className="min-w-0">
            <FormattedText text={x} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function EnterpriseScenariosTab({ workflow, initialIndex = 0, focusToken = 0, onOpenScenario }) {
  const scenarios = workflow.enterpriseScenarios || [];
  const [idx, setIdx] = useState(initialIndex);
  const [copied, setCopied] = useState(false);
  const topRef = useRef(null);

  // When a scenario is opened from Real Scenarios or a series link, bring it into view
  // (the page otherwise opens at the top of the runbook, far above the scenario).
  useEffect(() => {
    if (!focusToken) return undefined;
    const t = setTimeout(() => topRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' }), 60);
    return () => clearTimeout(t);
  }, [focusToken]);

  if (!scenarios.length) {
    return (
      <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-400">
        Enterprise scenarios for this runbook have not been written yet.
      </div>
    );
  }

  const sc = scenarios[Math.min(idx, scenarios.length - 1)];
  const p = sc.planning || {};

  const copy = () => {
    navigator.clipboard.writeText(scenarioToMarkdown(workflow, sc));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const parts = sc.series ? seriesParts(sc.series) : [];
  const here = parts.findIndex((x) => x.workflowId === workflow.id && x.index === Math.min(idx, scenarios.length - 1));
  const goPart = (part) => {
    if (!part) return;
    if (part.workflowId === workflow.id) setIdx(part.index);
    else onOpenScenario?.(part.workflowId, part.index);
  };

  return (
    <div ref={topRef} className="space-y-4 scroll-mt-4">
      {scenarios.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {scenarios.map((x, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIdx(i)}
              aria-pressed={i === idx}
              className={`inline-flex max-w-full min-w-0 items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border cursor-pointer transition-colors ${
                i === idx
                  ? 'bg-slate-800 text-white border-sky-500/40 font-medium'
                  : 'bg-slate-950/70 hover:bg-slate-900 text-slate-300 border-slate-800'
              }`}
            >
              <span className={`px-1.5 rounded text-[0.7rem] font-mono ${i === idx ? 'bg-sky-500/15 text-sky-300' : 'bg-slate-900 text-slate-400'}`}>
                ES-{i + 1}
              </span>
              {x.isNew && <Sparkles className="w-3 h-3 text-violet-300" aria-label="New" />}
              {x.level && <LevelBadge level={x.level} small />}
              <span className="truncate min-w-0 max-w-[260px]">{s(x.title)}</span>
            </button>
          ))}
        </div>
      )}

      {parts.length > 1 && here >= 0 && (
        <nav aria-label={`${sc.series} series`} className="rounded-lg border border-violet-500/30 bg-violet-500/5 p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-100">
              {sc.series} series · part {here + 1} of {parts.length}
            </p>
            <div className="flex items-center gap-1.5">
              <button type="button" disabled={here === 0} onClick={() => goPart(parts[here - 1])}
                className="px-2.5 py-1 rounded-md text-xs border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 disabled:opacity-40 cursor-pointer disabled:cursor-default">
                Previous part
              </button>
              <button type="button" disabled={here === parts.length - 1} onClick={() => goPart(parts[here + 1])}
                className="px-2.5 py-1 rounded-md text-xs border border-violet-500/40 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25 disabled:opacity-40 cursor-pointer disabled:cursor-default">
                Next part
              </button>
            </div>
          </div>
          <ol className="flex flex-wrap gap-1.5">
            {parts.map((part, i) => (
              <li key={`${part.workflowId}-${part.index}`}>
                <button type="button" onClick={() => goPart(part)} aria-current={i === here ? 'step' : undefined}
                  title={shortPartTitle(part.sc.title)}
                  className={`px-2 py-0.5 rounded text-xs border cursor-pointer ${i === here ? 'border-violet-400 bg-violet-500/25 text-white font-semibold' : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'}`}>
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <section className="rounded-lg border border-sky-500/25 bg-sky-500/5 p-4 space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-100 leading-snug inline-flex items-start gap-2">
            <Building2 className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
            <FormattedText text={sc.title} />
          </h2>
          <button
            type="button"
            onClick={copy}
            title="Copy this scenario as Markdown for a change record or design doc"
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
        {(sc.isNew || sc.level) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {sc.level && <LevelBadge level={sc.level} />}
            {sc.isNew && (
              <span className="inline-flex items-center gap-1 rounded border border-violet-500/30 bg-violet-500/15 px-1.5 py-0.5 text-[0.7rem] font-medium text-violet-300">
                <Sparkles className="w-3 h-3" />
                New, {sc.addedOn}
              </span>
            )}
          </div>
        )}
        {sc.situation && (
          <p className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-slate-100 font-semibold">Situation: </strong>
            <FormattedText text={sc.situation} />
          </p>
        )}
        {sc.objective && (
          <p className="text-xs text-slate-300 leading-relaxed inline-flex items-start gap-1.5">
            <Target className="w-3.5 h-3.5 text-sky-300 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-100 font-semibold">Objective: </strong>
              <FormattedText text={sc.objective} />
            </span>
          </p>
        )}
      </section>

      {sc.simpleSteps?.length > 0 && <SimpleSteps key={`${workflow.id}-${idx}`} steps={sc.simpleSteps} />}

      {sc.investigation?.length > 0 && (
        <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5" />
            <span>Investigation walk ({sc.investigation.length} questions)</span>
          </h3>
          <ol className="space-y-2.5">
            {sc.investigation.map((q, i) => (
              <li key={i} className="rounded-md bg-slate-950/70 border border-slate-800 p-3 text-xs space-y-1.5">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono font-medium flex items-center justify-center shrink-0 text-xs tabular-nums">
                    {i + 1}
                  </span>
                  <span className="font-semibold text-slate-100 leading-snug pt-0.5">
                    <FormattedText text={q.question} />
                  </span>
                </div>
                <div className="pl-7.5 space-y-1 text-slate-300 leading-relaxed">
                  <div>
                    <span className="font-semibold text-sky-300/90">Check: </span>
                    <FormattedText text={q.check} />
                  </div>
                  <div>
                    <span className="font-semibold text-emerald-300/90">Read it as: </span>
                    <FormattedText text={q.interpretation} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {sc.decision?.headers?.length > 0 && (
        <section className="rounded-lg border border-slate-800 bg-slate-900/60 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-950/50 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 w-full">
            <Scale className="w-3.5 h-3.5 text-slate-400" />
            <FormattedText text={sc.decision.title || 'Decision matrix'} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/40">
                  {sc.decision.headers.map((h, i) => (
                    <th key={i} className="px-3 py-2 font-semibold text-slate-400 border-b border-slate-800 whitespace-nowrap">
                      <FormattedText text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(sc.decision.rows || []).map((row, r) => (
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="space-y-4">
          {p.scope && (
            <Card icon={Target} title="Scope">
              <p className="text-xs text-slate-300 leading-relaxed">
                <FormattedText text={p.scope} />
              </p>
            </Card>
          )}
          {p.stakeholders?.length > 0 && (
            <Card icon={Users} title="Stakeholders">
              <Bullets items={p.stakeholders} />
            </Card>
          )}
          {p.prerequisites?.length > 0 && (
            <Card icon={ClipboardCheck} title="Prerequisites">
              <Bullets items={p.prerequisites} />
            </Card>
          )}
          {p.pilot && (
            <Card icon={FlaskConical} title="Pilot">
              <p className="text-xs text-slate-300 leading-relaxed">
                <FormattedText text={p.pilot} />
              </p>
            </Card>
          )}
        </div>
        <div className="space-y-4">
          {p.rollout?.length > 0 && (
            <Card icon={Rocket} title="Rollout phases">
              <ol className="space-y-1.5">
                {p.rollout.map((x, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                    <span className="text-sky-400 font-mono tabular-nums shrink-0">{i + 1}.</span>
                    <span className="min-w-0">
                      <FormattedText text={x} />
                    </span>
                  </li>
                ))}
              </ol>
            </Card>
          )}
          {p.rollback && (
            <Card icon={Undo2} title="Rollback">
              <p className="text-xs text-slate-300 leading-relaxed">
                <FormattedText text={p.rollback} />
              </p>
            </Card>
          )}
          {p.monitoring?.length > 0 && (
            <Card icon={Activity} title="Monitoring">
              <Bullets items={p.monitoring} />
            </Card>
          )}
        </div>
      </div>

      {p.risks?.length > 0 && (
        <Card icon={ShieldAlert} title="Risks & mitigations" tone="rose">
          <div className="space-y-2">
            {p.risks.map((r, i) => (
              <div key={i} className="rounded-md bg-slate-950/70 border border-slate-800 p-2.5 text-xs grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="text-slate-200 leading-relaxed">
                  <FormattedText text={r.risk} />
                </div>
                <div className="text-slate-300 leading-relaxed">
                  <span className="font-semibold text-emerald-300/90">Mitigation: </span>
                  <FormattedText text={r.mitigation} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {sc.successCriteria?.length > 0 && (
        <Card icon={CircleCheck} title="Success criteria" tone="emerald">
          <Bullets items={sc.successCriteria} />
        </Card>
      )}

      <SourcesFooter sc={sc} />
    </div>
  );
}
