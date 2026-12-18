import React, { useState, useMemo, useEffect, useRef } from 'react';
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
  ChevronDown,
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
  Table2,
  Layers,
} from 'lucide-react';
import { ALL_WORKFLOWS, DOMAIN_DEFINITIONS } from './data/allWorkflows.js';
import SignInLogAnalyzerTab, { FormattedText, stripMarkdownMarkers } from './components/SignInLogAnalyzerTab.jsx';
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

/**
 * Inspects a fieldTable cell to determine:
 * 1) Whether the entire cell is a pure formula / code / rule / endpoint / GUID (monospace highlight)
 * 2) Whether the cell is "code-like" and what clean string 1-click Copy should copy
 */
function analyzeTableCell(rawCell, colIdx) {
  if (rawCell === null || rawCell === undefined) {
    return { isPureCode: false, copyTarget: null };
  }
  const str = String(rawCell).trim();
  const stripped = stripMarkdownMarkers(str).trim();
  if (!stripped) return { isPureCode: false, copyTarget: null };

  // Pure code / formula / dynamic group expression / Graph path / GUID / single attribute identifier
  const isWholeBackticked = /^`[^`]+`$/.test(str);
  const isDynamicRule =
    /^\s*\(?(?:user|device)\.[A-Za-z0-9_.]+\s+-(?:eq|ne|in|notin|match|notmatch|contains|notcontains|startsWith|any|all)\b/i.test(
      stripped
    ) || /^\s*\((?:user|device)\./i.test(stripped);
  const isPureGuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(stripped);
  const isPureEndpoint = /^(\/v1\.0\/|\/beta\/|https?:\/\/|ms-appx-web:\/\/|urn:)[^\s]+$/i.test(stripped);
  const isPureIdentifier =
    colIdx === 0 && /^[A-Za-z0-9_.:/-]+$/.test(stripped) && /[._:/-]/.test(stripped) && stripped.length >= 3;

  if (isWholeBackticked || isDynamicRule || isPureGuid || isPureEndpoint || isPureIdentifier) {
    return { isPureCode: true, copyTarget: stripped };
  }

  // Extractable code-like tokens inside mixed prose + code cells
  const backtickMatches = [...str.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  if (backtickMatches.length === 1) {
    return { isPureCode: false, copyTarget: backtickMatches[0] };
  }
  if (backtickMatches.length > 1) {
    return { isPureCode: false, copyTarget: stripped };
  }

  const guidMatch = stripped.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  if (guidMatch) {
    return { isPureCode: false, copyTarget: guidMatch[0] };
  }

  const uriMatch = stripped.match(
    /(\/v1\.0\/[A-Za-z0-9_./${}-]+|\/beta\/[A-Za-z0-9_./${}-]+|ms-appx-web:\/\/[^\s)]+|https?:\/\/[^\s),]+)/i
  );
  if (uriMatch) {
    return { isPureCode: false, copyTarget: uriMatch[1] };
  }

  const embeddedRuleMatch = stripped.match(/\((?:user|device)\.[^)]+\)(?:\s+(?:and|or|-and|-or)\s+\([^)]+\))*/i);
  if (embeddedRuleMatch) {
    return { isPureCode: false, copyTarget: embeddedRuleMatch[0] };
  }

  const techTokenMatch = stripped.match(
    /\b(AADSTS\d+|[A-Z][A-Za-z0-9]+\.(?:Read|ReadWrite|Send|FullControl|Selected|AccessAsUser|Manage)[A-Za-z0-9.]*|(?:Get|Set|New|Update|Remove|Invoke|Connect|Revoke|Register)-[A-Z][A-Za-z0-9]+|(?:user|device)\.[A-Za-z0-9_]+|extension_[A-Za-z0-9_]+)\b/
  );
  if (techTokenMatch) {
    // If column 0 lists scopes like "Mail.Read / Mail.ReadWrite", copy the full stripped cell; else copy the token
    return {
      isPureCode: false,
      copyTarget: colIdx === 0 && stripped.length <= 64 ? stripped : techTokenMatch[1],
    };
  }

  // Attribute names in column 0 like "userType", "showInAddressList", "isAssignableToRole"
  if (colIdx === 0 && /^[a-z][A-Za-z0-9]+$/.test(stripped) && /[A-Z]/.test(stripped)) {
    return { isPureCode: true, copyTarget: stripped };
  }

  return { isPureCode: false, copyTarget: null };
}

function formatTableAsMarkdown(fieldTable) {
  if (!fieldTable?.headers?.length) return '';
  const headers = fieldTable.headers.map((h) => stripMarkdownMarkers(h));
  const sep = headers.map(() => '---');
  const rows = (fieldTable.rows || []).map((r) =>
    r.map((c) => stripMarkdownMarkers(c).replace(/\|/g, '\\|').replace(/\n/g, ' '))
  );
  return [
    fieldTable.title ? `### ${stripMarkdownMarkers(fieldTable.title)}` : '',
    `| ${headers.join(' | ')} |`,
    `| ${sep.join(' | ')} |`,
    ...rows.map((r) => `| ${r.join(' | ')} |`),
  ]
    .filter(Boolean)
    .join('\n');
}

export default function App() {
  const [selectedWorkflowId, setSelectedWorkflowId] = useState('CA-01');
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [collapsedDomains, setCollapsedDomains] = useState({});

  const [activeTab, setActiveTab] = useState('steps');
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [activeShotIdx, setActiveShotIdx] = useState(0);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  const searchInputRef = useRef(null);

  const wf = useMemo(
    () => ALL_WORKFLOWS.find((w) => w.id === selectedWorkflowId) || ALL_WORKFLOWS[0],
    [selectedWorkflowId]
  );

  const currentDomain = useMemo(
    () => DOMAIN_DEFINITIONS.find((d) => d.id === wf?.domainId),
    [wf?.domainId]
  );

  const domainScenarios = useMemo(
    () => ALL_WORKFLOWS.filter((w) => w.domainId === wf?.domainId),
    [wf?.domainId]
  );

  const currentScenarioIdx = useMemo(
    () => Math.max(0, domainScenarios.findIndex((w) => w.id === wf?.id)),
    [domainScenarios, wf?.id]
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

  const copyToClipboard = (txt, keyId = txt) => {
    navigator.clipboard.writeText(txt);
    setCopiedKey(keyId);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const toggleDomainCollapse = (domainId) => {
    setCollapsedDomains((prev) => ({
      ...prev,
      [domainId]: !prev[domainId],
    }));
  };

  const allCollapsed = useMemo(
    () => DOMAIN_DEFINITIONS.every((d) => collapsedDomains[d.id]),
    [collapsedDomains]
  );

  const toggleCollapseAllDomains = () => {
    if (allCollapsed) {
      setCollapsedDomains({});
    } else {
      const next = {};
      for (const d of DOMAIN_DEFINITIONS) next[d.id] = true;
      setCollapsedDomains(next);
    }
  };

  const stepCount = wf?.steps?.length || 0;
  const activeStep = wf?.steps?.[currentStepIdx] || wf?.steps?.[0];
  const activeScreenshot = activeStep?.screenshots?.[activeShotIdx] || activeStep?.screenshots?.[0];

  // Global keyboard shortcuts:
  // "/" -> Focus sidebar search
  // "ArrowLeft" / "ArrowRight" -> Prev / Next Portal Walkthrough step
  // "Escape" -> Close zoom lightbox (or blur search input)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (lightboxImg) {
          e.preventDefault();
          setLightboxImg(null);
          return;
        }
        if (document.activeElement === searchInputRef.current) {
          searchInputRef.current.blur();
          return;
        }
      }

      const tag = e.target?.tagName?.toLowerCase();
      const isEditable =
        tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;
      if (isEditable || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        if (!sidebarOpen) setSidebarOpen(true);
        requestAnimationFrame(() => {
          searchInputRef.current?.focus();
          searchInputRef.current?.select();
        });
        return;
      }

      if (!lightboxImg && activeTab === 'steps' && stepCount > 1) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setCurrentStepIdx((prev) => {
            const next = Math.max(0, prev - 1);
            if (next !== prev) setActiveShotIdx(0);
            return next;
          });
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setCurrentStepIdx((prev) => {
            const next = Math.min(stepCount - 1, prev + 1);
            if (next !== prev) setActiveShotIdx(0);
            return next;
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxImg, activeTab, stepCount, sidebarOpen]);

  const resolveAsset = (relPath) => {
    if (!relPath) return '';
    if (relPath.startsWith('http') || relPath.startsWith('/')) return relPath;
    return `${import.meta.env.BASE_URL}${relPath}`;
  };

  const DomainHeaderIcon = (currentDomain && DOMAIN_ICONS[currentDomain.icon]) || Layers;

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Left Sidebar: All Domains, Scenario Counts & Collapsible Catalog */}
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
                  {ALL_WORKFLOWS.length} Live Graphical Scenarios • {DOMAIN_DEFINITIONS.length} Domains
                </div>
              </div>
            </div>

            <button
              onClick={toggleCollapseAllDomains}
              title={allCollapsed ? 'Expand all domains' : 'Collapse all domains'}
              className="px-2 py-1 rounded bg-slate-800/90 hover:bg-slate-800 border border-slate-700/70 text-[10px] font-semibold text-slate-300 hover:text-white cursor-pointer shrink-0"
            >
              {allCollapsed ? 'Expand' : 'Collapse'}
            </button>
          </div>

          <div className="relative mt-2.5">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search scenarios, AADSTS, KQL, GUIDs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-800 pl-8 pr-11 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
            {searchTerm ? (
              <button
                onClick={() => setSearchTerm('')}
                title="Clear search"
                className="absolute right-2 top-1.5 px-1.5 py-0.5 rounded text-[10px] text-slate-400 hover:text-white bg-slate-900 cursor-pointer"
              >
                ×
              </button>
            ) : (
              <kbd
                title='Press "/" anywhere to search'
                className="pointer-events-none absolute right-2 top-1.5 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400"
              >
                /
              </kbd>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-3">
          {['PRIMARY', 'ADDITIONAL'].map((tierKey) => {
            const tierDomains = DOMAIN_DEFINITIONS.filter((d) => d.tier === tierKey);
            return (
              <div key={tierKey} className="space-y-2">
                <div
                  className={`px-2 py-1 rounded text-[10px] font-black tracking-wider uppercase ${
                    tierKey === 'PRIMARY'
                      ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                      : 'bg-slate-800/80 text-slate-400 border border-slate-800 mt-4'
                  }`}
                >
                  {tierKey === 'PRIMARY' ? '★ Primary Entra Domains' : 'Additional Supporting Domains'}
                </div>

                {tierDomains.map((domain) => {
                  const IconComp = DOMAIN_ICONS[domain.icon] || ShieldAlert;
                  const domainWorkflows = ALL_WORKFLOWS.filter((w) => w.domainId === domain.id);
                  const isSearching = Boolean(searchTerm.trim());
                  const matching = domainWorkflows.filter((w) => {
                    if (!isSearching) return true;
                    const blob = `${w.id} ${w.scenarioTag || ''} ${w.title} ${w.subtitle} ${w.oneLiner} ${JSON.stringify(
                      w.steps || []
                    )} ${JSON.stringify(w.rulesAndNuances || {})} ${JSON.stringify(
                      w.troubleshootingFixes || []
                    )}`.toLowerCase();
                    return blob.includes(searchTerm.toLowerCase());
                  });
                  if (!matching.length) return null;

                  const isActiveDomain = wf?.domainId === domain.id;
                  const isCollapsed = !isSearching && Boolean(collapsedDomains[domain.id]);

                  return (
                    <div
                      key={domain.id}
                      className={`rounded-lg border transition ${
                        isActiveDomain
                          ? 'border-sky-500/30 bg-slate-950/40'
                          : 'border-transparent hover:border-slate-800/80'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleDomainCollapse(domain.id)}
                        className="w-full flex items-center justify-between gap-1.5 px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-300 hover:text-white cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5 min-w-0">
                          {isCollapsed ? (
                            <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                          <IconComp className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          <span className="truncate">{domain.name}</span>
                        </span>
                        <span
                          className={`shrink-0 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                            isActiveDomain
                              ? 'bg-sky-500 text-slate-950'
                              : 'bg-slate-800 text-slate-300 border border-slate-700/70'
                          }`}
                          title={`${matching.length} scenarios in ${domain.name}`}
                        >
                          {isSearching && matching.length !== domainWorkflows.length
                            ? `${matching.length}/${domainWorkflows.length}`
                            : domainWorkflows.length}
                        </span>
                      </button>

                      {!isCollapsed && (
                        <div className="px-1 pb-1 space-y-0.5">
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
                                  <div className="text-xs font-semibold truncate">
                                    {item.scenarioTag || item.title}
                                  </div>
                                  <div className="text-[10px] text-slate-400 truncate">
                                    {item.scenarioTag ? item.title : item.subtitle}
                                  </div>
                                </div>
                                <span
                                  className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                                    selected ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-sky-300'
                                  }`}
                                >
                                  {item.id}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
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
        {/* Clean Enterprise Header */}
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
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                <FormattedText text={wf.oneLiner} />
              </p>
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

        {/* DOMAIN SCENARIO SWITCHER BAR (Shown whenever current domain has >1 scenario) */}
        {domainScenarios.length > 1 && (
          <div className="border-b border-slate-800 bg-slate-900/40 px-5 py-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <DomainHeaderIcon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/15 text-sky-300 border border-sky-500/30">
                  Scenario {currentScenarioIdx + 1} of {domainScenarios.length} in{' '}
                  {currentDomain?.name || wf.domainId}
                </span>
                <span className="hidden sm:inline text-[11px] text-slate-400">
                  1-click switch across all deep scenarios in this domain
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  disabled={currentScenarioIdx === 0}
                  onClick={() => selectWorkflow(domainScenarios[Math.max(0, currentScenarioIdx - 1)].id)}
                  className="inline-flex items-center gap-0.5 px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-300 disabled:opacity-35 cursor-pointer"
                  title="Previous scenario in this domain"
                >
                  <ChevronLeft className="w-3 h-3" /> Prev Scenario
                </button>
                <button
                  disabled={currentScenarioIdx === domainScenarios.length - 1}
                  onClick={() =>
                    selectWorkflow(
                      domainScenarios[Math.min(domainScenarios.length - 1, currentScenarioIdx + 1)].id
                    )
                  }
                  className="inline-flex items-center gap-0.5 px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-300 disabled:opacity-35 cursor-pointer"
                  title="Next scenario in this domain"
                >
                  Next Scenario <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {domainScenarios.map((sc) => {
                const isCurrent = sc.id === wf.id;
                const label = sc.scenarioTag || sc.title;
                return (
                  <button
                    key={sc.id}
                    onClick={() => selectWorkflow(sc.id)}
                    title={`${sc.id}: ${sc.title} — ${stripMarkdownMarkers(sc.subtitle)}`}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition cursor-pointer ${
                      isCurrent
                        ? 'bg-sky-500 text-slate-950 font-bold shadow-sm'
                        : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800'
                    }`}
                  >
                    <span
                      className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                        isCurrent ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-950 text-sky-300'
                      }`}
                    >
                      {sc.id}
                    </span>
                    <span className="truncate max-w-[230px]">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 4 Focused Non-Overlapping Enterprise Tabs */}
        <div className="p-5 space-y-4 max-w-6xl w-full mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex flex-wrap items-center gap-2">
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

            {activeTab === 'steps' && wf.steps.length > 1 && (
              <span className="hidden xl:inline-flex items-center gap-1 text-[11px] text-slate-400">
                Use{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-[10px] text-slate-300">
                  ←
                </kbd>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 font-mono text-[10px] text-slate-300">
                  →
                </kbd>{' '}
                to step
              </span>
            )}
          </div>

          {/* TAB 1: GRAPHICAL PORTAL WALKTHROUGH WITH REAL ENTRA SCREENSHOTS & REFERENCE MATRIX */}
          {activeTab === 'steps' && activeStep && (
            <div className="space-y-4">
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
                      <div key={i} className="flex items-start gap-2.5 text-xs text-slate-200 leading-relaxed">
                        <span className="w-5 h-5 rounded-full bg-sky-500 text-slate-950 font-bold flex items-center justify-center shrink-0 text-[11px] mt-0.5">
                          {i + 1}
                        </span>
                        <span className="min-w-0">
                          <FormattedText text={clk} />
                        </span>
                      </div>
                    ))}
                  </div>

                  {activeStep.copyValue && (
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                      <code className="text-sky-300 font-mono truncate" title={activeStep.copyValue}>
                        {activeStep.copyValue}
                      </code>
                      <button
                        onClick={() => copyToClipboard(activeStep.copyValue, `step-copy-${activeStep.stepNumber}`)}
                        className="inline-flex items-center gap-1 text-slate-300 hover:text-white shrink-0 cursor-pointer"
                        title="Copy value"
                      >
                        {copiedKey === `step-copy-${activeStep.stepNumber}` ? (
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
                    <span className="text-slate-300 font-medium">
                      <FormattedText text={activeScreenshot?.caption} />
                    </span>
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
                      alt={stripMarkdownMarkers(activeScreenshot?.caption)}
                      className="max-h-[480px] w-auto rounded border border-slate-800 object-contain"
                    />
                  </div>
                </div>
              </div>

              {/* FIRST-CLASS ENTERPRISE REFERENCE TABLE (activeStep.fieldTable) */}
              {activeStep.fieldTable && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 overflow-hidden shadow-sm">
                  <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-white">
                      <Table2 className="w-4 h-4 text-sky-400 shrink-0" />
                      <span>
                        <FormattedText text={activeStep.fieldTable.title || 'Enterprise Field & Architecture Matrix'} />
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-800 text-sky-300">
                        {(activeStep.fieldTable.rows || []).length} rows
                      </span>
                    </div>

                    <button
                      onClick={() =>
                        copyToClipboard(
                          formatTableAsMarkdown(activeStep.fieldTable),
                          `table-md-${wf.id}-${activeStep.stepNumber}`
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
                      title="Copy reference table as Markdown"
                    >
                      {copiedKey === `table-md-${wf.id}-${activeStep.stepNumber}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied Markdown</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Table</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-950/95 text-sky-300 border-b border-slate-800 sticky top-0 z-10">
                        <tr>
                          {(activeStep.fieldTable.headers || []).map((hdr, hIdx) => (
                            <th
                              key={hIdx}
                              className="py-2.5 px-3.5 text-[11px] font-bold uppercase tracking-wider whitespace-nowrap"
                            >
                              <FormattedText text={hdr} />
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80">
                        {(activeStep.fieldTable.rows || []).map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className={
                              rIdx % 2 === 0
                                ? 'bg-slate-900/40 hover:bg-slate-800/45 transition'
                                : 'bg-slate-950/35 hover:bg-slate-800/45 transition'
                            }
                          >
                            {row.map((cell, cIdx) => {
                              const { isPureCode, copyTarget } = analyzeTableCell(cell, cIdx);
                              const cellKey = `ft-${wf.id}-${activeStep.stepNumber}-${rIdx}-${cIdx}`;
                              return (
                                <td
                                  key={cIdx}
                                  className={`py-2.5 px-3.5 align-top leading-relaxed ${
                                    cIdx === 0 ? 'font-semibold text-white' : 'text-slate-200'
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      {isPureCode ? (
                                        <code className="inline-block px-2 py-0.5 rounded bg-slate-950 text-sky-300 border border-slate-800 font-mono text-[11px] break-all">
                                          {stripMarkdownMarkers(cell)}
                                        </code>
                                      ) : (
                                        <FormattedText text={cell} />
                                      )}
                                    </div>

                                    {copyTarget && (
                                      <button
                                        onClick={() => copyToClipboard(copyTarget, cellKey)}
                                        title={`Copy: ${copyTarget}`}
                                        className="shrink-0 p-1 rounded bg-slate-950/90 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-sky-300 cursor-pointer"
                                      >
                                        {copiedKey === cellKey ? (
                                          <Check className="w-3 h-3 text-emerald-400" />
                                        ) : (
                                          <Copy className="w-3 h-3" />
                                        )}
                                      </button>
                                    )}
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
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
                      <strong className="text-white font-semibold">
                        <FormattedText text={w.label} />:
                      </strong>{' '}
                      <FormattedText text={w.text} />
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
                    const exKey = `ex-${wf.id}-${i}`;
                    return (
                      <div key={i} className="rounded-lg bg-slate-950/70 border border-slate-800 p-3 space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${cls}`}>
                            {ex.tag}
                          </span>
                          <button
                            onClick={() =>
                              copyToClipboard(
                                `[${ex.tag}] ${stripMarkdownMarkers(ex.item)} — ${stripMarkdownMarkers(ex.note)}`,
                                exKey
                              )
                            }
                            title="Copy guardrail note"
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-400 hover:text-white cursor-pointer"
                          >
                            {copiedKey === exKey ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                        <div className="font-bold text-white pt-0.5">
                          <FormattedText text={ex.item} />
                        </div>
                        <div className="text-slate-300 leading-relaxed">
                          <FormattedText text={ex.note} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Critical Enterprise Nuances &amp; Architecture Gotchas
                  </h3>
                  <span className="text-[11px] text-slate-400">1-click copy for CAB / ticket notes</span>
                </div>
                {(wf.rulesAndNuances?.nuances || []).map((n, i) => {
                  const nKey = `nuance-${wf.id}-${i}`;
                  return (
                    <div
                      key={i}
                      className="rounded-lg bg-slate-950/70 border border-slate-800 p-3.5 space-y-1.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bold text-white leading-snug">
                          <FormattedText text={n.title} />
                        </div>
                        <button
                          onClick={() =>
                            copyToClipboard(
                              `${stripMarkdownMarkers(n.title)}\n${stripMarkdownMarkers(n.body)}`,
                              nKey
                            )
                          }
                          title="Copy nuance"
                          className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-semibold text-slate-300 hover:text-white cursor-pointer"
                        >
                          {copiedKey === nKey ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        <FormattedText text={n.body} />
                      </p>
                    </div>
                  );
                })}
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
            <span>
              <FormattedText text={lightboxImg.caption} />
            </span>
            <button
              onClick={() => setLightboxImg(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Close (Esc)
            </button>
          </div>
          <img
            src={resolveAsset(lightboxImg.src)}
            alt={stripMarkdownMarkers(lightboxImg.caption)}
            className="max-h-[85vh] max-w-[95vw] rounded-lg border border-slate-700 object-contain"
          />
        </div>
      )}
    </div>
  );
}
