import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  KeyRound,
  Fingerprint,
  Radar,
  Boxes,
  Users,
  Laptop,
  GlobeLock,
  Network,
  UserCheck,
  BarChart3,
  FileSearch,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
  ZoomIn,
  X,
  Copy,
  Check,
  Search,
  Sparkles,
  BookOpen,
  Wrench,
  Code2,
  Menu,
} from 'lucide-react';
import { ALL_WORKFLOWS, DOMAIN_DEFINITIONS } from './data/allWorkflows.js';
import SignInLogAnalyzerTab from './components/SignInLogAnalyzerTab.jsx';
import PolicyAsCodeTab from './components/PolicyAsCodeTab.jsx';

const DOMAIN_ICONS = {
  ShieldAlert,
  KeyRound,
  Fingerprint,
  Radar,
  Boxes,
  Users,
  Laptop,
  GlobeLock,
  Network,
  UserCheck,
  BarChart3,
  FileSearch,
};

export default function App() {
  const [selectedWorkflowId, setSelectedWorkflowId] = useState('CA-01');
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [activeTab, setActiveTab] = useState('steps');
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [activeShotIdx, setActiveShotIdx] = useState(0);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [copiedText, setCopiedText] = useState('');

  const wf = useMemo(
    () => ALL_WORKFLOWS.find((w) => w.id === selectedWorkflowId) || ALL_WORKFLOWS[0],
    [selectedWorkflowId]
  );

  const selectWorkflow = (id) => {
    setSelectedWorkflowId(id);
    setCurrentStepIdx(0);
    setActiveShotIdx(0);
  };

  const selectStep = (idx) => {
    setCurrentStepIdx(idx);
    setActiveShotIdx(0);
  };

  const copyToClipboard = (txt) => {
    navigator.clipboard.writeText(txt);
    setCopiedText(txt);
    setTimeout(() => setCopiedText(''), 2000);
  };

  const activeStep = wf?.steps?.[currentStepIdx] || wf?.steps?.[0];
  const activeScreenshot = activeStep?.screenshots?.[activeShotIdx] || activeStep?.screenshots?.[0];

  const resolveAsset = (relPath) => {
    if (!relPath) return '';
    if (relPath.startsWith('http') || relPath.startsWith('/')) return relPath;
    return `${import.meta.env.BASE_URL}${relPath}`;
  };

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Left Sidebar: All 11 Domains & 20 Live Enterprise Workflows */}
      <aside
        className={`${
          sidebarOpen ? 'w-80' : 'w-0 overflow-hidden'
        } shrink-0 border-r border-slate-800 bg-slate-900/90 flex flex-col transition-all duration-200`}
      >
        <div className="p-3.5 border-b border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-sky-500 flex items-center justify-center font-black text-slate-950 text-xs">
                E
              </div>
              <div>
                <div className="font-bold text-xs text-white">EntraOps Enterprise Hub</div>
                <div className="text-[10px] text-emerald-400 font-semibold">
                  {ALL_WORKFLOWS.length} Live Graphical Workflows
                </div>
              </div>
            </div>
          </div>

          <div className="relative mt-2.5">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2" />
            <input
              type="text"
              placeholder="Search (e.g. Dynamic, Duplicate, PIM, Risky)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-800 pl-8 pr-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-3">
          {['PRIMARY', 'ADDITIONAL'].map((tierKey) => {
            const tierDomains = DOMAIN_DEFINITIONS.filter((d) => d.tier === tierKey);
            return (
              <div key={tierKey} className="space-y-2.5">
                <div
                  className={`px-2 py-1 rounded text-[10px] font-black tracking-wider uppercase ${
                    tierKey === 'PRIMARY'
                      ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                      : 'bg-slate-800/80 text-slate-400 border border-slate-800 mt-4'
                  }`}
                >
                  {tierKey === 'PRIMARY' ? '★ Primary Entra Workflows' : 'Additional Suggested Workflows'}
                </div>

                {tierDomains.map((domain) => {
                  const IconComp = DOMAIN_ICONS[domain.icon] || ShieldAlert;
                  const domainWorkflows = ALL_WORKFLOWS.filter((w) => w.domainId === domain.id);
                  const matching = domainWorkflows.filter((w) => {
                    if (!searchTerm.trim()) return true;
                    const blob = `${w.id} ${w.title} ${w.subtitle} ${w.oneLiner} ${JSON.stringify(w.rulesAndNuances)}`.toLowerCase();
                    return blob.includes(searchTerm.toLowerCase());
                  });
                  if (!matching.length) return null;

                  return (
                    <div key={domain.id} className="space-y-0.5">
                      <div className="flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        <IconComp className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        <span className="truncate">{domain.name}</span>
                      </div>
                      {matching.map((item) => {
                        const selected = wf.id === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => selectWorkflow(item.id)}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg transition cursor-pointer flex items-start justify-between gap-2 ${
                              selected
                                ? 'bg-sky-500/15 border border-sky-500/40 text-white'
                                : 'border border-transparent hover:bg-slate-800/60 text-slate-300'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold truncate">{item.title}</div>
                              <div className="text-[10px] text-slate-400 truncate">{item.subtitle}</div>
                            </div>
                            <span className="shrink-0 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-slate-800 text-sky-300">
                              {item.id}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 flex flex-col">
        {/* Clean Single-Line Header */}
        <header className="border-b border-slate-800 bg-slate-900/70 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer shrink-0"
              title="Toggle Workflow Catalog"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30">
                  {wf.id}
                </span>
                <h1 className="text-base font-bold text-white truncate">{wf.title}</h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300">
                  {wf.license} • {wf.minRole}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{wf.oneLiner}</p>
            </div>
          </div>

          <a
            href={wf.portalUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 shrink-0"
          >
            Open Entra Blade
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </header>

        {/* 4 Focused Non-Overlapping Enterprise Tabs */}
        <div className="p-5 space-y-4 max-w-6xl w-full mx-auto">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
            {[
              { id: 'steps', label: `1. Portal Walkthrough (${wf.steps.length} Steps)`, icon: Sparkles },
              { id: 'rules', label: '2. When to Apply, Exclusions & Nuances', icon: BookOpen },
              { id: 'logs', label: '3. Troubleshooting, KQL & Log Audit', icon: Wrench },
              { id: 'deploy', label: '4. Automation & Deploy Script', icon: Code2 },
            ].map((tab) => {
              const TabIcon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: GRAPHICAL PORTAL WALKTHROUGH WITH REAL ENTRA SCREENSHOTS */}
          {activeTab === 'steps' && activeStep && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {wf.steps.map((st, idx) => (
                  <button
                    key={st.stepNumber}
                    onClick={() => selectStep(idx)}
                    className={`text-left px-3 py-2 rounded-lg border text-xs transition cursor-pointer ${
                      idx === currentStepIdx
                        ? 'bg-sky-500/20 border-sky-400 text-white font-bold'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-sky-400 mr-1">{st.stepNumber}.</span>
                    {st.title}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Step {activeStep.stepNumber}: {activeStep.title}
                    </h2>
                    <div className="text-[11px] text-sky-300 font-mono mt-1 bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
                      {activeStep.where}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {activeStep.clicks.map((clk, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs text-slate-100 leading-relaxed">
                        <span className="w-5 h-5 rounded-full bg-sky-500 text-slate-950 font-bold flex items-center justify-center shrink-0 text-[11px] mt-0.5">
                          {i + 1}
                        </span>
                        <span>{clk}</span>
                      </div>
                    ))}
                  </div>

                  {activeStep.copyValue && (
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                      <code className="text-sky-300 truncate" title={activeStep.copyValue}>
                        {activeStep.copyValue}
                      </code>
                      <button
                        onClick={() => copyToClipboard(activeStep.copyValue)}
                        className="inline-flex items-center gap-1 text-slate-300 hover:text-white shrink-0 cursor-pointer"
                      >
                        {copiedText === activeStep.copyValue ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <button
                      disabled={currentStepIdx === 0}
                      onClick={() => selectStep(Math.max(0, currentStepIdx - 1))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 disabled:opacity-40 text-slate-200 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" /> Prev
                    </button>
                    <span className="text-[11px] text-slate-400">
                      Step {currentStepIdx + 1} / {wf.steps.length}
                    </span>
                    <button
                      disabled={currentStepIdx === wf.steps.length - 1}
                      onClick={() => selectStep(Math.min(wf.steps.length - 1, currentStepIdx + 1))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-500 disabled:opacity-40 text-slate-950 cursor-pointer"
                    >
                      Next <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden">
                  <div className="border-b border-slate-800 px-3.5 py-2 bg-slate-900 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300 font-medium">{activeScreenshot?.caption}</span>
                    <div className="flex items-center gap-2">
                      {activeStep.screenshots.length > 1 &&
                        activeStep.screenshots.map((_, sIdx) => (
                          <button
                            key={sIdx}
                            onClick={() => setActiveShotIdx(sIdx)}
                            className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                              activeShotIdx === sIdx
                                ? 'bg-sky-500 text-slate-950'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            View {sIdx + 1}
                          </button>
                        ))}
                      <button
                        onClick={() => setLightboxImg(activeScreenshot)}
                        className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-semibold cursor-pointer"
                      >
                        <ZoomIn className="w-3.5 h-3.5" /> Zoom
                      </button>
                    </div>
                  </div>
                  <div
                    onClick={() => setLightboxImg(activeScreenshot)}
                    className="p-2.5 bg-slate-950 flex items-center justify-center cursor-zoom-in min-h-[320px]"
                  >
                    <img
                      src={resolveAsset(activeScreenshot?.src)}
                      alt={activeScreenshot?.caption}
                      className="max-h-[480px] w-auto rounded border border-slate-800 object-contain"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: WHEN TO APPLY, EXCLUSIONS / GUARDRAILS & MUST-KNOW NUANCES */}
          {activeTab === 'rules' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">When to Apply</h3>
                  {(wf.rulesAndNuances?.whenToApply || []).map((w, i) => (
                    <div key={i} className="text-xs text-slate-200 leading-relaxed">
                      <strong className="text-white">{w.label}:</strong> {w.text}
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">
                    Exclusions &amp; Scope Guardrails
                  </h3>
                  {(wf.rulesAndNuances?.exclusions || []).map((ex, i) => {
                    const cls =
                      ex.color === 'emerald'
                        ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30'
                        : ex.color === 'rose'
                        ? 'text-rose-300 bg-rose-500/15 border-rose-500/30'
                        : 'text-sky-300 bg-sky-500/15 border-sky-500/30';
                    return (
                      <div key={i} className="rounded-lg bg-slate-950/70 border border-slate-800 p-3 space-y-1 text-xs">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${cls}`}>
                          {ex.tag}
                        </span>
                        <div className="font-bold text-white pt-0.5">{ex.item}</div>
                        <div className="text-slate-300 leading-relaxed">{ex.note}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Critical Enterprise Nuances &amp; Architecture Gotchas
                </h3>
                {(wf.rulesAndNuances?.nuances || []).map((n, i) => (
                  <div key={i} className="rounded-lg bg-slate-950/70 border border-slate-800 p-3.5 space-y-1.5 text-xs">
                    <div className="font-bold text-white">{n.title}</div>
                    <p className="text-slate-300 leading-relaxed">{n.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: TROUBLESHOOTING, KQL & LOG HARVESTER */}
          {activeTab === 'logs' && <SignInLogAnalyzerTab key={wf.id} workflow={wf} />}

          {/* TAB 4: AUTOMATION & DEPLOY SCRIPT */}
          {activeTab === 'deploy' && <PolicyAsCodeTab key={wf.id} workflow={wf} />}
        </div>
      </main>

      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4"
        >
          <div className="max-w-5xl w-full flex items-center justify-between text-xs text-slate-200 mb-2">
            <span>{lightboxImg.caption}</span>
            <button
              onClick={() => setLightboxImg(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Close
            </button>
          </div>
          <img
            src={resolveAsset(lightboxImg.src)}
            alt={lightboxImg.caption}
            className="max-h-[85vh] max-w-[95vw] rounded-lg border border-slate-700 object-contain"
          />
        </div>
      )}
    </div>
  );
}
