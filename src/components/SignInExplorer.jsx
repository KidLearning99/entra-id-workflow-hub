import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play, Pause, SkipForward, SkipBack, RotateCcw, Gauge, User, Laptop, Globe, KeyRound, ShieldCheck,
  Radar, AppWindow, ScrollText, ArrowRight, BookOpen, Info,
} from 'lucide-react';
import { EXPLORER_NODES, EXPLORER_SCENARIOS } from '../data/explorerScenarios.js';

const ICONS = { User, Laptop, Globe, KeyRound, ShieldCheck, Radar, AppWindow, ScrollText };
const SPEEDS = [
  { label: 'Slow', ms: 4200 },
  { label: 'Normal', ms: 2800 },
  { label: 'Fast', ms: 1600 },
];
const TONE = {
  ok: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30',
  warn: 'text-amber-300 bg-amber-500/10 border-amber-500/30',
  bad: 'text-rose-300 bg-rose-500/10 border-rose-500/30',
  info: 'text-sky-300 bg-sky-500/10 border-sky-500/30',
};
const PACKET = { ok: '#10b981', warn: '#f59e0b', bad: '#f43f5e', info: '#38bdf8' };

function Diagram({ step, visited }) {
  const from = step ? EXPLORER_NODES[step.from] : null;
  const to = step ? EXPLORER_NODES[step.to] : null;
  const edges = [
    ['user', 'device'], ['device', 'network'], ['device', 'entra'], ['network', 'entra'], ['entra', 'ca'],
    ['entra', 'idp'], ['idp', 'ca'], ['entra', 'app'], ['entra', 'logs'], ['idp', 'logs'],
  ];
  if (step && !edges.some(([a, b]) => (a === step.from && b === step.to) || (a === step.to && b === step.from))) edges.push([step.from, step.to]);
  const isActiveEdge = (a, b) => step && ((step.from === a && step.to === b) || (step.from === b && step.to === a));
  return (
    <svg viewBox="10 40 940 430" className="w-full h-auto" role="img" aria-label="Diagram of the services in a sign-in">
      {edges.map(([a, b]) => {
        const A = EXPLORER_NODES[a];
        const B = EXPLORER_NODES[b];
        const active = isActiveEdge(a, b);
        return (
          <line
            key={`${a}-${b}`}
            x1={A.x} y1={A.y} x2={B.x} y2={B.y}
            className={active ? 'stroke-sky-400' : 'stroke-slate-700'}
            strokeWidth={active ? 3 : 1.5}
            strokeDasharray={active ? '0' : '5 6'}
          />
        );
      })}
      {Object.entries(EXPLORER_NODES).map(([id, n]) => {
        const Icon = ICONS[n.icon] || Info;
        const active = step && (step.from === id || step.to === id);
        const seen = visited.has(id);
        return (
          <g key={id} transform={`translate(${n.x}, ${n.y})`}>
            <circle
              r={active ? 38 : 34}
              className={active ? 'fill-sky-500/20 stroke-sky-400' : seen ? 'fill-slate-800 stroke-slate-500' : 'fill-slate-900 stroke-slate-700'}
              strokeWidth={active ? 3 : 1.5}
            />
            <foreignObject x={-14} y={-14} width={28} height={28}>
              <Icon className={`w-7 h-7 ${active ? 'text-sky-300' : 'text-slate-300'}`} />
            </foreignObject>
            <text y={56} textAnchor="middle" className="fill-slate-100 text-[18px] font-semibold">{n.label}</text>
            <text y={77} textAnchor="middle" className="fill-slate-400 text-[14px]">{n.sub}</text>
          </g>
        );
      })}
      {from && to && (
        <g key={`${step.from}-${step.to}-${step.label}`}>
          <circle r={9} fill={PACKET[step.log.tone] || PACKET.info}>
            <animateMotion dur="1.1s" fill="freeze" path={`M ${from.x} ${from.y} L ${to.x} ${to.y}`} />
          </circle>
          <g transform={`translate(${(from.x + to.x) / 2}, ${(from.y + to.y) / 2 - 16})`}>
            <rect x={-step.label.length * 4.8 - 14} y={-17} width={step.label.length * 9.6 + 28} height={30} rx={15} className="fill-slate-900 stroke-sky-500/60" />
            <text y={3} textAnchor="middle" className="fill-sky-200 text-[15px] font-semibold">{step.label}</text>
          </g>
        </g>
      )}
    </svg>
  );
}

export default function SignInExplorer({ onOpenGuide }) {
  const [scenarioId, setScenarioId] = useState(EXPLORER_SCENARIOS[0].id);
  const [idx, setIdx] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);
  const timer = useRef(null);

  const scenario = useMemo(() => EXPLORER_SCENARIOS.find((s) => s.id === scenarioId), [scenarioId]);
  const step = idx >= 0 ? scenario.steps[idx] : null;
  const last = scenario.steps.length - 1;

  const visited = useMemo(() => {
    const v = new Set();
    scenario.steps.slice(0, idx + 1).forEach((s) => { v.add(s.from); v.add(s.to); });
    return v;
  }, [scenario, idx]);

  useEffect(() => {
    if (!playing) return undefined;
    if (idx >= last) { setPlaying(false); return undefined; }
    timer.current = setTimeout(() => setIdx((i) => Math.min(i + 1, last)), idx < 0 ? 300 : SPEEDS[speedIdx].ms);
    return () => clearTimeout(timer.current);
  }, [playing, idx, last, speedIdx]);

  const pick = (id) => { setScenarioId(id); setIdx(-1); setPlaying(false); };
  const reset = () => { setIdx(-1); setPlaying(false); };
  const btn = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-sm text-slate-200 hover:bg-slate-800 cursor-pointer disabled:opacity-40 disabled:cursor-default';

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[280px_minmax(0,1fr)_340px] gap-5 p-5">
      {/* Scenario list */}
      <section aria-label="Choose a sign-in story" className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Choose a sign-in story</h2>
        <ul className="space-y-2">
          {EXPLORER_SCENARIOS.map((s, i) => {
            const active = s.id === scenarioId;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => pick(s.id)}
                  aria-pressed={active}
                  className={`w-full text-left rounded-xl border px-3.5 py-3 cursor-pointer transition-colors ${
                    active ? 'border-sky-500/50 bg-sky-500/10' : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-center shrink-0">{i + 1}</span>
                    <span className="font-semibold text-slate-100 leading-snug">{s.title}</span>
                  </div>
                  <span className="mt-1.5 ml-8 inline-block text-xs text-slate-400">{s.level} · {s.steps.length} steps</span>
                </button>
                {active && (
                  <ol className="mt-2 ml-4 border-l border-slate-800 space-y-1">
                    {s.steps.map((st, j) => (
                      <li key={j}>
                        <button
                          type="button"
                          onClick={() => { setIdx(j); setPlaying(false); }}
                          className={`w-full text-left pl-3 py-1 text-sm cursor-pointer ${j === idx ? 'text-sky-300 font-semibold' : j < idx ? 'text-slate-300' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                          {j + 1}. {st.title}
                        </button>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Diagram and controls */}
      <section aria-label="Animated sign-in diagram" className="space-y-4 min-w-0">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
          <p className="text-base text-slate-300 leading-relaxed mb-2">{scenario.summary}</p>
          <Diagram step={step} visited={visited} />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={btn} onClick={() => { if (idx >= last) setIdx(-1); setPlaying(!playing); }}>
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {playing ? 'Pause' : idx >= last ? 'Play again' : 'Play'}
          </button>
          <button type="button" className={btn} onClick={() => { setPlaying(false); setIdx((i) => Math.max(-1, i - 1)); }} disabled={idx < 0}>
            <SkipBack className="w-4 h-4" /> Back
          </button>
          <button type="button" className={btn} onClick={() => { setPlaying(false); setIdx((i) => Math.min(last, i + 1)); }} disabled={idx >= last}>
            <SkipForward className="w-4 h-4" /> Next step
          </button>
          <button type="button" className={btn} onClick={reset}>
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          <div className="flex items-center gap-1.5 ml-auto text-sm text-slate-400">
            <Gauge className="w-4 h-4" />
            <label htmlFor="explorer-speed">Speed</label>
            <select
              id="explorer-speed"
              value={speedIdx}
              onChange={(e) => setSpeedIdx(Number(e.target.value))}
              className="rounded-md border border-slate-700 bg-slate-900 text-slate-200 px-2 py-1"
            >
              {SPEEDS.map((s, i) => <option key={s.label} value={i}>{s.label}</option>)}
            </select>
          </div>
        </div>

        {/* Sign-in log */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-800 flex items-center gap-2">
            <ScrollText className="w-4 h-4 text-slate-400" />
            <h3 className="font-semibold text-slate-100">What the logs record, step by step</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-slate-400">
                <tr>
                  <th className="px-4 py-2 font-medium w-12">#</th>
                  <th className="px-4 py-2 font-medium">From</th>
                  <th className="px-4 py-2 font-medium">To</th>
                  <th className="px-4 py-2 font-medium">What happened</th>
                  <th className="px-4 py-2 font-medium">Result</th>
                </tr>
              </thead>
              <tbody>
                {idx < 0 && (
                  <tr><td colSpan={5} className="px-4 py-4 text-slate-400">Press Play or Next step to start.</td></tr>
                )}
                {scenario.steps.slice(0, idx + 1).map((s, j) => (
                  <tr key={j} className={`border-t border-slate-800 ${j === idx ? 'bg-sky-500/5' : ''}`}>
                    <td className="px-4 py-2 text-slate-500">{j + 1}</td>
                    <td className="px-4 py-2 text-slate-300">{EXPLORER_NODES[s.from].label}</td>
                    <td className="px-4 py-2 text-slate-300">{EXPLORER_NODES[s.to].label}</td>
                    <td className="px-4 py-2 text-slate-100">{s.log.event}</td>
                    <td className="px-4 py-2">
                      <span className={`inline-block px-2 py-0.5 rounded-full border text-xs font-semibold ${TONE[s.log.tone]}`}>{s.log.result}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Explanation panel */}
      <aside aria-label="What is happening" className="space-y-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {step ? `Step ${idx + 1} of ${scenario.steps.length}` : 'Overview'}
          </p>
          <h3 className="text-lg font-semibold text-slate-100 leading-snug">{step ? step.title : scenario.title}</h3>
          <p className="text-base text-slate-300 leading-relaxed">{step ? step.detail : scenario.summary}</p>
          {step && (
            <div className="flex items-center gap-2 text-sm text-slate-400 pt-1">
              <span>{EXPLORER_NODES[step.from].label}</span>
              <ArrowRight className="w-4 h-4" />
              <span>{EXPLORER_NODES[step.to].label}</span>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Learn the policy</p>
          <button
            type="button"
            onClick={() => onOpenGuide?.(scenario.guide)}
            className="w-full inline-flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-sky-500/40 bg-sky-500/10 text-sky-200 hover:bg-sky-500/20 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2"><BookOpen className="w-4 h-4" /> Open the {scenario.guide} guide</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          {scenario.related && (
            <button
              type="button"
              onClick={() => onOpenGuide?.(scenario.related)}
              className="w-full inline-flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2"><Radar className="w-4 h-4" /> Investigate it: {scenario.related}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 text-sm text-slate-400 leading-relaxed">
          <p className="font-semibold text-slate-300 mb-1">How to read the diagram</p>
          <p>The moving dot is a message between two services. Its colour matches the result: green is fine, amber means a rule stepped in, red means stopped.</p>
        </div>
      </aside>
    </div>
  );
}
