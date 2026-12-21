import React, { useMemo, useState } from 'react';
import { ShieldCheck, ShieldX, ShieldAlert, Fingerprint, CircleCheck, CircleX, CircleMinus, Clock, Info, ArrowRight, Sparkles } from 'lucide-react';
import { SIM_FIELDS, SIM_DEFAULT, SIM_PRESETS, SIM_POLICIES, evaluatePolicies } from '../data/simulatorPolicies.js';

const VERDICT_STYLE = {
  blocked: { box: 'border-rose-500/50 bg-rose-500/10', text: 'text-rose-300', Icon: ShieldX },
  prompt: { box: 'border-amber-500/50 bg-amber-500/10', text: 'text-amber-300', Icon: Fingerprint },
  allowed: { box: 'border-emerald-500/50 bg-emerald-500/10', text: 'text-emerald-300', Icon: ShieldCheck },
  warn: { box: 'border-amber-500/50 bg-amber-500/10', text: 'text-amber-300', Icon: ShieldAlert },
};

const STATUS = {
  block: { label: 'Applies: Block', cls: 'text-rose-300 bg-rose-500/10 border-rose-500/30', Icon: CircleX },
  unmet: { label: 'Applies: not met', cls: 'text-rose-300 bg-rose-500/10 border-rose-500/30', Icon: CircleX },
  met: { label: 'Applies: met', cls: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30', Icon: CircleCheck },
  session: { label: 'Applies: session rule', cls: 'text-sky-300 bg-sky-500/10 border-sky-500/30', Icon: Clock },
  skip: { label: 'Does not apply', cls: 'text-slate-400 bg-slate-800/60 border-slate-700', Icon: CircleMinus },
  off: { label: 'Turned off', cls: 'text-slate-500 bg-slate-900 border-slate-800', Icon: CircleMinus },
};

export default function PolicySimulator({ onOpenGuide }) {
  const [state, setState] = useState(SIM_DEFAULT);
  const [enabled, setEnabled] = useState(() => Object.fromEntries(SIM_POLICIES.map((p) => [p.id, p.on])));
  const [preset, setPreset] = useState('');
  const { rows, verdict, sessions } = useMemo(() => evaluatePolicies(state, enabled), [state, enabled]);
  const V = VERDICT_STYLE[verdict.kind];
  const applied = rows.filter((r) => !['skip', 'off'].includes(r.status));
  const notApplied = rows.filter((r) => ['skip', 'off'].includes(r.status));

  const set = (k, v) => { setState((s) => ({ ...s, [k]: v })); setPreset(''); };

  return (
    <div className="p-5 space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-sky-300" />
          <h2 className="text-lg font-semibold text-slate-100">Try a sign-in and see which rules apply</h2>
        </div>
        <p className="text-base text-slate-300 leading-relaxed max-w-4xl">
          Change the facts on the left, turn policies on or off, and the result updates straight away. It follows the real rule:
          every policy that matches applies, Block always wins, and otherwise every requirement must be met. To check your own tenant, use the What If tool in Conditional Access.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {SIM_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => { setState(p.state); setPreset(p.id); }}
              aria-pressed={preset === p.id}
              className={`px-3 py-1.5 rounded-full border text-sm cursor-pointer ${
                preset === p.id ? 'border-sky-500/60 bg-sky-500/15 text-sky-200' : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[360px_minmax(0,1fr)] gap-5">
        {/* Inputs */}
        <section aria-label="Sign-in facts" className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">1. The sign-in</h3>
          {SIM_FIELDS.map((f) => (
            <div key={f.id} className="space-y-1.5">
              <label htmlFor={`sim-${f.id}`} className="block text-sm font-medium text-slate-200">{f.label}</label>
              <select
                id={`sim-${f.id}`}
                value={state[f.id]}
                onChange={(e) => set(f.id, e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 text-slate-100 px-3 py-2 text-sm"
              >
                {f.options.map((o) => <option key={o.v} value={o.v}>{o.label}</option>)}
              </select>
            </div>
          ))}
        </section>

        <div className="space-y-5 min-w-0">
          {/* Verdict */}
          <section aria-live="polite" className={`rounded-2xl border p-5 ${V.box}`}>
            <div className="flex items-start gap-3">
              <V.Icon className={`w-8 h-8 shrink-0 ${V.text}`} />
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">2. The result</p>
                <h3 className={`text-xl font-bold ${V.text}`}>{verdict.title}</h3>
                <p className="text-base text-slate-200 leading-relaxed">{verdict.text}</p>
                {sessions.length > 0 && verdict.kind !== 'blocked' && (
                  <ul className="pt-1 space-y-1">
                    {sessions.map((r) => (
                      <li key={r.policy.id} className="flex items-start gap-2 text-sm text-slate-300">
                        <Clock className="w-4 h-4 mt-0.5 text-sky-300 shrink-0" />
                        <span>{r.reason}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {/* Policies */}
          <section aria-label="Policies" className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">3. Your policies ({applied.length} apply)</h3>
              <div className="flex gap-2 text-sm">
                <button type="button" className="px-2.5 py-1 rounded-md border border-slate-700 text-slate-300 hover:bg-slate-800 cursor-pointer" onClick={() => setEnabled(Object.fromEntries(SIM_POLICIES.map((p) => [p.id, true])))}>Turn all on</button>
                <button type="button" className="px-2.5 py-1 rounded-md border border-slate-700 text-slate-300 hover:bg-slate-800 cursor-pointer" onClick={() => setEnabled(Object.fromEntries(SIM_POLICIES.map((p) => [p.id, p.on])))}>Starter set</button>
              </div>
            </div>
            {[...applied, ...notApplied].map((r) => {
              const S = STATUS[r.status];
              return (
                <div key={r.policy.id} className={`rounded-xl border px-4 py-3 flex flex-wrap items-center gap-3 ${r.status === 'off' ? 'border-slate-800/70 opacity-70' : 'border-slate-800 bg-slate-950/40'}`}>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!enabled[r.policy.id]}
                      onChange={(e) => setEnabled((en) => ({ ...en, [r.policy.id]: e.target.checked }))}
                      className="w-4 h-4 accent-sky-500"
                      aria-label={`Turn ${r.policy.name} on or off`}
                    />
                    <span className="font-mono text-xs text-slate-400">{r.policy.id}</span>
                  </label>
                  <div className="flex-1 min-w-[14rem]">
                    <p className="font-medium text-slate-100">{r.policy.name}</p>
                    <p className="text-sm text-slate-400">{r.reason}{r.status === 'met' && r.policy.note ? ` · ${r.policy.note}` : ''}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold ${S.cls}`}>
                    <S.Icon className="w-3.5 h-3.5" /> {S.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenGuide?.(r.policy.id)}
                    className="inline-flex items-center gap-1 text-sm text-sky-300 hover:text-sky-200 cursor-pointer"
                    aria-label={`Open the ${r.policy.name} guide`}
                  >
                    Guide <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
            <p className="flex items-start gap-2 text-sm text-slate-400 pt-1">
              <Info className="w-4 h-4 mt-0.5 shrink-0" />
              <span>Simplified for learning. Real policies also exclude break-glass accounts and can have more conditions. Always test a new policy in Report-only mode first.</span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
