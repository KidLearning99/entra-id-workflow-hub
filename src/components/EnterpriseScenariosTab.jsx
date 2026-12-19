import React, { useState } from 'react';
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
} from 'lucide-react';
import { FormattedText, stripMarkdownMarkers } from './FormattedText.jsx';

const s = stripMarkdownMarkers;

function scenarioToMarkdown(workflow, sc) {
  const p = sc.planning || {};
  const out = [`# ${workflow.id} enterprise scenario: ${s(sc.title)}`, ''];
  if (sc.situation) out.push(`**Situation:** ${s(sc.situation)}`, '');
  if (sc.objective) out.push(`**Objective:** ${s(sc.objective)}`, '');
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
  return out.join('\n');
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

export default function EnterpriseScenariosTab({ workflow }) {
  const scenarios = workflow.enterpriseScenarios || [];
  const [idx, setIdx] = useState(0);
  const [copied, setCopied] = useState(false);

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

  return (
    <div className="space-y-4">
      {scenarios.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {scenarios.map((x, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIdx(i)}
              aria-pressed={i === idx}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border cursor-pointer transition-colors ${
                i === idx
                  ? 'bg-slate-800 text-white border-sky-500/40 font-medium'
                  : 'bg-slate-950/70 hover:bg-slate-900 text-slate-300 border-slate-800'
              }`}
            >
              <span className={`px-1.5 rounded text-[10px] font-mono ${i === idx ? 'bg-sky-500/15 text-sky-300' : 'bg-slate-900 text-slate-400'}`}>
                ES-{i + 1}
              </span>
              <span className="truncate max-w-[260px]">{s(x.title)}</span>
            </button>
          ))}
        </div>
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
            className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer"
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
                  <span className="w-5 h-5 rounded bg-slate-800 border border-slate-700 text-slate-200 font-mono font-medium flex items-center justify-center shrink-0 text-[11px] tabular-nums">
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
    </div>
  );
}
