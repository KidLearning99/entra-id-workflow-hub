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
  ListOrdered,
  BookOpen,
  BookOpenText,
  Wrench,
  Code2,
  Menu,
  Table2,
  Layers,
  Sun,
  Moon,
  GraduationCap,
  Building2,
} from 'lucide-react';
import { ALL_WORKFLOWS, DOMAIN_DEFINITIONS } from './data/allWorkflows.js';
import { FormattedText, stripMarkdownMarkers } from './components/FormattedText.jsx';
import OverviewTab from './components/OverviewTab.jsx';
import SignInLogAnalyzerTab from './components/SignInLogAnalyzerTab.jsx';
import PolicyAsCodeTab from './components/PolicyAsCodeTab.jsx';
import TheoryTab from './components/TheoryTab.jsx';
import EnterpriseScenariosTab from './components/EnterpriseScenariosTab.jsx';
import ScenarioLibrary from './components/ScenarioLibrary.jsx';
import AppToolbar, { TEXT_SIZES } from './components/AppToolbar.jsx';
import SignInExplorer from './components/SignInExplorer.jsx';
import PolicySimulator from './components/PolicySimulator.jsx';

const readTextSize = () => {
  try {
    const v = window.localStorage.getItem('hub-text-size');
    return TEXT_SIZES.includes(v) ? v : 'large';
  } catch {
    return 'large';
  }
};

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
  GraduationCap,
};

/**
 * Inspects a fieldTable cell to determine:
 * 1) Whether the entire cell is a pure formula / code / rule / endpoint / GUID (monospace highlight)
 * 2) Whether the cell contains an extractable technical value for 1-click copy
 */
function analyzeTableCell(rawCell, colIdx) {
  if (rawCell === null || rawCell === undefined) {
    return { isPureCode: false, copyTarget: null };
  }
  const str = String(rawCell).trim();
  const stripped = stripMarkdownMarkers(str).trim();
  if (!stripped) return { isPureCode: false, copyTarget: null };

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
    return {
      isPureCode: false,
      copyTarget: colIdx === 0 && stripped.length <= 64 ? stripped : techTokenMatch[1],
    };
  }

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

const hasOverview = (w) => (Array.isArray(w?.theory) && w.theory.length > 0) || (w?.examples || []).length > 0;
const hasTheoryTab = (w) => Boolean(w?.deepTheory || (w?.communityInsights || []).length > 0);
// Guides open on the Portal Walkthrough (screenshots) first, as they did before Dec 20.
const firstTabFor = (w) => ((w?.steps || []).length > 0 ? 'steps' : hasOverview(w) ? 'overview' : hasTheoryTab(w) ? 'theory' : 'steps');

function workflowMatchesQuery(w, queryLower) {
  if (!queryLower) return true;
  const blob = `${w.id} ${w.scenarioTag || ''} ${w.title || ''} ${w.subtitle || ''} ${w.oneLiner || ''} ${JSON.stringify(
    w.theory || []
  )} ${JSON.stringify(w.examples || [])} ${JSON.stringify(w.steps || [])} ${JSON.stringify(
    w.rulesAndNuances || {}
  )} ${JSON.stringify(w.troubleshootingFixes || [])} ${JSON.stringify(w.deepTheory || {})} ${JSON.stringify(w.communityInsights || [])} ${JSON.stringify(
    w.enterpriseScenarios || []
  )}`.toLowerCase();
  return blob.includes(queryLower);
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('entraops-theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [selectedWorkflowId, setSelectedWorkflowId] = useState('CAB-00');
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(() => typeof window === 'undefined' || window.innerWidth >= 1024);
  const [collapsedDomains, setCollapsedDomains] = useState({});

  const [activeTab, setActiveTab] = useState(() => firstTabFor(ALL_WORKFLOWS.find((w) => w.id === 'CAB-00')));
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [activeShotIdx, setActiveShotIdx] = useState(0);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [scenarioFocus, setScenarioFocus] = useState({ id: null, index: 0, n: 0 });
  const [copiedKey, setCopiedKey] = useState('');

  const [view, setView] = useState(() => {
    const h = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : '';
    return ['explorer', 'simulator', 'scenarios'].includes(h) ? h : 'runbooks';
  });
  const [textSize, setTextSize] = useState(readTextSize);

  useEffect(() => {
    document.documentElement.dataset.textSize = textSize;
    try {
      window.localStorage.setItem('hub-text-size', textSize);
    } catch {
      // storage can be blocked; the setting still works for this visit
    }
  }, [textSize]);

  useEffect(() => {
    const next = view === 'runbooks' ? '' : `#${view}`;
    if (window.location.hash !== next) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${next}`);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [view]);

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace('#', '');
      setView(['explorer', 'simulator', 'scenarios'].includes(h) ? h : 'runbooks');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const searchInputRef = useRef(null);
  const mainWorkspaceRef = useRef(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('entraops-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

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

  const queryLower = searchTerm.trim().toLowerCase();
  const totalSearchMatches = useMemo(() => {
    if (!queryLower) return ALL_WORKFLOWS.length;
    return ALL_WORKFLOWS.filter((w) => workflowMatchesQuery(w, queryLower)).length;
  }, [queryLower]);

  // Clean scroll-to-top when switching scenarios, steps, or tabs
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    mainWorkspaceRef.current?.scrollTo?.({ top: 0, behavior: 'instant' });
  }, [selectedWorkflowId, currentStepIdx, activeTab]);

  const selectWorkflow = (id) => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) setSidebarOpen(false);
    setScenarioFocus((f) => ({ ...f, id: null, index: 0 }));
    setSelectedWorkflowId(id);
    setActiveTab(firstTabFor(ALL_WORKFLOWS.find((w) => w.id === id)));
    setCurrentStepIdx(0);
    setActiveShotIdx(0);
  };

  const selectStep = (idx) => {
    setCurrentStepIdx(idx);
    setActiveShotIdx(0);
  };

  const copyToClipboard = (txt, keyId = txt) => {
    if (!txt) return;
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

  const steps = wf?.steps || [];
  const stepCount = steps.length;
  const activeStep = steps[currentStepIdx] || steps[0] || null;
  const stepScreenshots = activeStep?.screenshots || [];
  const activeScreenshot = stepScreenshots[activeShotIdx] || stepScreenshots[0] || null;

  // Global keyboard shortcuts:
  // "/" -> Focus sidebar search
  // "ArrowLeft" / "ArrowRight" -> Prev / Next Portal Walkthrough step
  // "Escape" -> Close zoom lightbox (or blur search input)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (view !== 'runbooks') return;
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
  }, [lightboxImg, activeTab, stepCount, sidebarOpen, view]);

  const resolveAsset = (relPath) => {
    if (!relPath) return '';
    if (relPath.startsWith('http') || relPath.startsWith('/')) return relPath;
    return `${import.meta.env.BASE_URL}${relPath}`;
  };

  const DomainHeaderIcon = (currentDomain && DOMAIN_ICONS[currentDomain.icon]) || Layers;
  const metaBadges = [wf?.license, wf?.minRole].filter(Boolean).map((v) => stripMarkdownMarkers(v));

  const toolbarProps = { view, setView, theme, setTheme, textSize, setTextSize };
  const openGuide = (id) => {
    if (!ALL_WORKFLOWS.some((w) => w.id === id)) return;
    selectWorkflow(id);
    const target = ALL_WORKFLOWS.find((w) => w.id === id);
    setActiveTab(firstTabFor(target));
    setView('runbooks');
  };

  const openScenario = (id, index) => {
    if (!ALL_WORKFLOWS.some((w) => w.id === id)) return;
    selectWorkflow(id);
    setActiveTab('enterprise');
    setScenarioFocus((f) => ({ id, index, n: f.n + 1 }));
    setView('runbooks');
  };

  const VIEW_HEADINGS = {
    explorer: ['Sign-in Explorer', 'Watch a Microsoft Entra sign-in happen step by step, and see what each service does.'],
    simulator: ['Policy Simulator', 'Pick who, where and what device, and see which Conditional Access policies apply.'],
    scenarios: ['Real Enterprise Scenarios', 'Practical Entra admin situations, sorted Simple, Intermediate and Advanced, each one step by step.'],
  };

  if (view !== 'runbooks') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 dark:border-slate-800 dark:bg-slate-900/90 backdrop-blur px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-lg font-semibold">{VIEW_HEADINGS[view]?.[0]}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">{VIEW_HEADINGS[view]?.[1]}</p>
          </div>
          <div className="dark-first">
            <AppToolbar {...toolbarProps} />
          </div>
        </header>
        <div className="dark-first">
          {view === 'explorer' && <SignInExplorer onOpenGuide={openGuide} />}
          {view === 'simulator' && <PolicySimulator onOpenGuide={openGuide} />}
          {view === 'scenarios' && <ScenarioLibrary onOpenScenario={openScenario} />}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100">
      {/* Left Sidebar: Domain Catalog */}
      <aside
        aria-label="Runbook catalog"
        className={`${
          sidebarOpen ? 'w-72 sm:w-80 border-r border-slate-200 dark:border-slate-800 max-lg:shadow-2xl' : 'w-0 overflow-hidden border-r-0'
        } shrink-0 sticky top-0 h-screen max-lg:fixed max-lg:left-0 max-lg:z-40 bg-white dark:bg-slate-900/75 flex flex-col transition-all duration-150`}
      >
        <div className="p-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-md bg-blue-50 border border-blue-200 text-blue-700 dark:bg-slate-800 dark:border-slate-700 dark:text-sky-400 flex items-center justify-center font-mono font-semibold text-xs shrink-0">
                EO
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
                  EntraOps Runbooks
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums truncate">
                  {ALL_WORKFLOWS.length} scenarios across {DOMAIN_DEFINITIONS.length} domains
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleCollapseAllDomains}
              title={allCollapsed ? 'Expand all domains' : 'Collapse all domains'}
              aria-label={allCollapsed ? 'Expand all domains' : 'Collapse all domains'}
              className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-medium text-slate-700 hover:text-slate-900 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-300 dark:hover:text-white cursor-pointer shrink-0"
            >
              {allCollapsed ? 'Expand' : 'Collapse'}
            </button>
          </div>

          <div className="relative mt-3">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              aria-label="Search scenarios, AADSTS codes, KQL, or GUIDs"
              placeholder="Filter scenarios, AADSTS, KQL..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-md bg-slate-50 border border-slate-300 pl-8 pr-9 py-1.5 text-xs text-slate-900 placeholder-slate-500 focus:border-blue-700 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-200 dark:focus:border-sky-500"
            />
            {searchTerm ? (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                title="Clear search"
                aria-label="Clear search filter"
                className="absolute right-1.5 top-1.5 p-0.5 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-200 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd
                title='Press "/" to focus search'
                className="pointer-events-none absolute right-2 top-1.5 px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[0.7rem] font-mono text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400"
              >
                /
              </kbd>
            )}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-2.5 space-y-3" aria-label="Entra ID domains">
          {totalSearchMatches === 0 ? (
            <div className="px-3 py-6 text-center space-y-2">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                No scenarios match &ldquo;{searchTerm.trim()}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Clear filter
              </button>
            </div>
          ) : (
            ['PRIMARY', 'ADDITIONAL'].map((tierKey) => {
              const tierDomains = DOMAIN_DEFINITIONS.filter((d) => d.tier === tierKey);
              const tierHasMatch = tierDomains.some((domain) =>
                ALL_WORKFLOWS.some((w) => w.domainId === domain.id && workflowMatchesQuery(w, queryLower))
              );
              if (!tierHasMatch) return null;

              return (
                <div key={tierKey} className="space-y-1">
                  <div className="px-2 pt-1.5 pb-1 text-[0.7rem] font-semibold tracking-wider uppercase text-slate-600 dark:text-slate-500">
                    {tierKey === 'PRIMARY' ? 'Core Domains' : 'Supporting Domains'}
                  </div>

                  {tierDomains.map((domain) => {
                    const IconComp = DOMAIN_ICONS[domain.icon] || ShieldAlert;
                    const domainWorkflows = ALL_WORKFLOWS.filter((w) => w.domainId === domain.id);
                    const isSearching = Boolean(queryLower);
                    const matching = domainWorkflows.filter((w) => workflowMatchesQuery(w, queryLower));
                    if (!matching.length) return null;

                    const isActiveDomain = wf?.domainId === domain.id;
                    const isCollapsed = !isSearching && Boolean(collapsedDomains[domain.id]);

                    return (
                      <div
                        key={domain.id}
                        className={`rounded-md border transition-colors ${
                          isActiveDomain
                            ? 'border-blue-200 bg-blue-50/30 dark:border-slate-800 dark:bg-slate-950/40'
                            : 'border-transparent'
                        }`}
                      >
                        <button
                          type="button"
                          aria-expanded={!isCollapsed}
                          onClick={() => toggleDomainCollapse(domain.id)}
                          className="w-full flex items-center justify-between gap-1.5 px-2 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white cursor-pointer"
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            {isCollapsed ? (
                              <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 shrink-0" />
                            )}
                            <IconComp
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isActiveDomain
                                  ? 'text-blue-700 dark:text-sky-400'
                                  : 'text-slate-600 dark:text-slate-400'
                              }`}
                            />
                            <span className="truncate">{domain.name}</span>
                          </span>
                          <span
                            className={`shrink-0 px-1.5 py-0.5 rounded text-[0.7rem] font-mono tabular-nums border ${
                              isActiveDomain
                                ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/30'
                                : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800'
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
                              const primaryLabel = stripMarkdownMarkers(item.scenarioTag || item.title);
                              const secondaryLabel = stripMarkdownMarkers(
                                item.scenarioTag ? item.title : item.subtitle || ''
                              );
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => selectWorkflow(item.id)}
                                  aria-current={selected ? 'page' : undefined}
                                  className={`w-full text-left px-2.5 py-1.5 rounded-md transition-colors cursor-pointer flex items-start justify-between gap-2 border ${
                                    selected
                                      ? 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-slate-800/90 dark:border-slate-700 dark:text-white'
                                      : 'border-transparent hover:bg-slate-100 text-slate-800 dark:hover:bg-slate-800/45 dark:text-slate-300'
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-medium truncate">{primaryLabel}</div>
                                    {secondaryLabel && (
                                      <div
                                        className={`text-xs truncate ${
                                          selected
                                            ? 'text-blue-700/80 dark:text-slate-400'
                                            : 'text-slate-600 dark:text-slate-400'
                                        }`}
                                      >
                                        {secondaryLabel}
                                      </div>
                                    )}
                                  </div>
                                  <span
                                    className={`shrink-0 px-1.5 py-0.5 rounded text-[0.7rem] font-mono tabular-nums border ${
                                      selected
                                        ? 'bg-white text-blue-700 border-blue-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30'
                                        : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800'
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
            })
          )}
        </nav>
      </aside>

      {/* Main Workspace */}
      <main ref={mainWorkspaceRef} className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 px-5 py-4 flex flex-col-reverse gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label={sidebarOpen ? 'Hide scenario catalog sidebar' : 'Show scenario catalog sidebar'}
              aria-expanded={sidebarOpen}
              title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
              className="p-1.5 rounded-md bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-300 dark:hover:text-white cursor-pointer shrink-0 mt-0.5"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded text-xs font-mono font-semibold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/30">
                  {wf.id}
                </span>
                <h1 className="text-xl font-semibold leading-snug text-slate-900 dark:text-slate-100">
                  {stripMarkdownMarkers(wf.title)}
                </h1>
                {metaBadges.length > 0 && (
                  <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800">
                    {metaBadges.join(' · ')}
                  </span>
                )}
              </div>
              {wf.oneLiner && (
                <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
                  <FormattedText text={wf.oneLiner} />
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <div className="dark-first">
              <AppToolbar {...toolbarProps} showTheme={false} />
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-slate-100 dark:border-slate-700 cursor-pointer transition-colors"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-blue-700" />
                  <span>Dark</span>
                </>
              )}
            </button>

            {wf.portalUrl && (
              <a
                href={wf.portalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-slate-100 dark:border-slate-700 transition-colors"
              >
                <span>Open in Entra</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
              </a>
            )}
          </div>
        </header>

        {/* Domain Scenario Switcher */}
        {domainScenarios.length > 1 && (
          <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/30 px-5 py-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <DomainHeaderIcon className="w-3.5 h-3.5 text-blue-700 dark:text-slate-400 shrink-0" />
                <span className="font-medium text-slate-900 dark:text-slate-200">
                  {currentDomain?.name || wf.domainId}
                </span>
                <span className="text-slate-400 dark:text-slate-600">·</span>
                <span className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  Scenario {currentScenarioIdx + 1} of {domainScenarios.length}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentScenarioIdx === 0}
                  aria-label="Previous scenario in domain"
                  onClick={() => selectWorkflow(domainScenarios[Math.max(0, currentScenarioIdx - 1)].id)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-300 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                  title="Previous scenario in this domain"
                >
                  <ChevronLeft className="w-3 h-3" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={currentScenarioIdx === domainScenarios.length - 1}
                  aria-label="Next scenario in domain"
                  onClick={() =>
                    selectWorkflow(
                      domainScenarios[Math.min(domainScenarios.length - 1, currentScenarioIdx + 1)].id
                    )
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-300 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                  title="Next scenario in this domain"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {!sidebarOpen && (
            <div className="flex flex-wrap items-center gap-1.5">
              {domainScenarios.map((sc) => {
                const isCurrent = sc.id === wf.id;
                const label = stripMarkdownMarkers(sc.scenarioTag || sc.title);
                const tooltip = [
                  sc.id,
                  stripMarkdownMarkers(sc.title),
                  sc.subtitle ? stripMarkdownMarkers(sc.subtitle) : '',
                ]
                  .filter(Boolean)
                  .join(' — ');

                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => selectWorkflow(sc.id)}
                    title={tooltip}
                    aria-pressed={isCurrent}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer border ${
                      isCurrent
                        ? 'bg-blue-50 text-blue-700 border-blue-200 font-medium dark:bg-slate-800 dark:text-white dark:border-sky-500/40'
                        : 'bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border-slate-200 dark:bg-slate-950/70 dark:hover:bg-slate-900 dark:text-slate-300 dark:hover:text-white dark:border-slate-800'
                    }`}
                  >
                    <span
                      className={`px-1.5 py-0.2 rounded text-[0.7rem] font-mono tabular-nums ${
                        isCurrent
                          ? 'bg-white text-blue-700 dark:bg-sky-500/15 dark:text-sky-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-900 dark:text-slate-400'
                      }`}
                    >
                      {sc.id}
                    </span>
                    <span className="truncate max-w-[230px]">{label}</span>
                  </button>
                );
              })}
            </div>
            )}
          </div>
        )}

        {/* Runbook Content Tabs */}
        <div className="p-5 space-y-4 max-w-6xl w-full mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div role="tablist" aria-label="Runbook sections" className="flex flex-wrap items-center gap-1.5">
              {[
                hasOverview(wf) && { id: 'overview', label: 'Overview', icon: BookOpenText },
                hasTheoryTab(wf) && { id: 'theory', label: 'Theory & Concepts', icon: GraduationCap },
                { id: 'steps', label: `Portal Walkthrough (${stepCount})`, icon: ListOrdered },
                (wf.enterpriseScenarios || []).length > 0 && {
                  id: 'enterprise',
                  label: `Enterprise Scenarios (${wf.enterpriseScenarios.length})`,
                  icon: Building2,
                },
                { id: 'rules', label: 'Scope & Guardrails', icon: BookOpen },
                { id: 'logs', label: 'Troubleshooting & KQL', icon: Wrench },
                { id: 'deploy', label: 'Automation & Code', icon: Code2 },
              ]
                .filter(Boolean)
                .map((tab, tabIdx) => ({ ...tab, label: `${tabIdx + 1}. ${tab.label}` }))
                .map((tab) => {
                const TabIcon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer border ${
                      active
                        ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-slate-800 dark:text-white dark:border-slate-700'
                        : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:border-slate-300 dark:bg-slate-950/60 dark:text-slate-400 dark:border-slate-800 dark:hover:text-slate-200 dark:hover:border-slate-700'
                    }`}
                  >
                    <TabIcon
                      className={`w-3.5 h-3.5 ${
                        active ? 'text-blue-700 dark:text-sky-400' : 'text-slate-500'
                      }`}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {activeTab === 'steps' && stepCount > 1 && (
              <span className="hidden xl:inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
                <span>Step navigation:</span>
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-mono text-[0.7rem] text-slate-700 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300">
                  ←
                </kbd>
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-mono text-[0.7rem] text-slate-700 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300">
                  →
                </kbd>
              </span>
            )}
          </div>

          {/* TAB 1: OVERVIEW (THEORY & WORKED EXAMPLES) */}
          {activeTab === 'overview' && <OverviewTab key={wf.id} workflow={wf} />}

          {activeTab === 'theory' && hasTheoryTab(wf) && (
            <div className="dark-first">
              <TheoryTab key={wf.id} workflow={wf} />
            </div>
          )}

          {activeTab === 'enterprise' && (wf.enterpriseScenarios || []).length > 0 && (
            <div className="dark-first">
              <EnterpriseScenariosTab
                key={`${wf.id}-${scenarioFocus.id === wf.id ? scenarioFocus.n : 0}`}
                workflow={wf}
                initialIndex={scenarioFocus.id === wf.id ? scenarioFocus.index : 0}
                focusToken={scenarioFocus.id === wf.id ? scenarioFocus.n : 0}
                onOpenScenario={openScenario}
              />
            </div>
          )}

          {/* TAB 2: PORTAL WALKTHROUGH & CONFIGURATION REFERENCE */}
          {activeTab === 'steps' && activeStep && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {steps.map((st, idx) => {
                  const cleanTitle = stripMarkdownMarkers(st.title);
                  const isCurrentStep = idx === currentStepIdx;
                  return (
                    <button
                      key={st.stepNumber ?? idx}
                      type="button"
                      onClick={() => selectStep(idx)}
                      title={`${st.stepNumber}. ${cleanTitle}`}
                      aria-current={isCurrentStep ? 'step' : undefined}
                      className={`text-left px-3 py-2 rounded-md border text-xs transition-colors cursor-pointer ${
                        isCurrentStep
                          ? 'bg-blue-50 border-blue-200 text-blue-700 font-medium dark:bg-slate-800/90 dark:border-sky-500/40 dark:text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:text-slate-900 hover:border-slate-300 dark:bg-slate-900/50 dark:border-slate-800 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-700'
                      }`}
                    >
                      <span className="text-blue-700 dark:text-sky-400 font-mono tabular-nums mr-1">
                        {st.stepNumber}.
                      </span>
                      <span>{cleanTitle}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 space-y-3.5 shadow-xs dark:shadow-none">
                  <div className="space-y-1.5">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      Step {activeStep.stepNumber}: <FormattedText text={activeStep.title} />
                    </h2>
                    {activeStep.where && (
                      <div className="text-xs text-slate-700 dark:text-slate-300 font-mono bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800">
                        {stripMarkdownMarkers(activeStep.where)}
                      </div>
                    )}
                  </div>

                  <ol className="space-y-2.5">
                    {(activeStep.clicks || []).map((clk, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                        <span className="w-5 h-5 rounded bg-blue-50 border border-blue-200 text-blue-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 font-mono font-medium flex items-center justify-center shrink-0 text-xs mt-0.5 tabular-nums">
                          {i + 1}
                        </span>
                        <span className="min-w-0">
                          <FormattedText text={clk} />
                        </span>
                      </li>
                    ))}
                  </ol>

                  {activeStep.copyValue && (
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                      <code className="text-slate-800 dark:text-slate-200 font-mono truncate" title={activeStep.copyValue}>
                        {activeStep.copyValue}
                      </code>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(activeStep.copyValue, `step-copy-${activeStep.stepNumber}`)}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-300 dark:hover:text-white shrink-0 cursor-pointer text-xs"
                        title="Copy value"
                        aria-label={`Copy ${activeStep.copyValue}`}
                      >
                        {copiedKey === `step-copy-${activeStep.stepNumber}` ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                            <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2.5 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      disabled={currentStepIdx === 0}
                      onClick={() => selectStep(Math.max(0, currentStepIdx - 1))}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-white hover:bg-slate-100 border border-slate-200 disabled:opacity-35 disabled:pointer-events-none text-slate-800 dark:bg-slate-950 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-200 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>
                    <span className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                      Step {currentStepIdx + 1} of {stepCount}
                    </span>
                    <button
                      type="button"
                      disabled={currentStepIdx === stepCount - 1}
                      onClick={() => selectStep(Math.min(stepCount - 1, currentStepIdx + 1))}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-blue-700 hover:bg-blue-800 border border-blue-700 text-white disabled:opacity-35 disabled:pointer-events-none dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-slate-100 cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden shadow-xs dark:shadow-none">
                  {activeScreenshot ? (
                    <>
                      <div className="border-b border-slate-200 dark:border-slate-800 px-3.5 py-2 bg-slate-50/80 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-slate-700 dark:text-slate-300">
                          <FormattedText text={activeScreenshot.caption} />
                        </span>
                        <div className="flex items-center gap-1.5">
                          {stepScreenshots.length > 1 &&
                            stepScreenshots.map((_, sIdx) => (
                              <button
                                key={sIdx}
                                type="button"
                                onClick={() => setActiveShotIdx(sIdx)}
                                className={`px-2 py-0.5 rounded text-xs font-medium cursor-pointer border ${
                                  activeShotIdx === sIdx
                                    ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-slate-800 dark:text-white dark:border-slate-700'
                                    : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800 dark:hover:text-slate-200'
                                }`}
                              >
                                View {sIdx + 1}
                              </button>
                            ))}
                          <button
                            type="button"
                            onClick={() => setLightboxImg(activeScreenshot)}
                            aria-label="Open screenshot in zoom dialog"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white hover:bg-slate-100 border border-slate-200 text-xs text-slate-700 hover:text-slate-900 dark:bg-slate-950 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-300 dark:hover:text-white font-medium cursor-pointer"
                          >
                            <ZoomIn className="w-3.5 h-3.5" />
                            <span>Zoom</span>
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLightboxImg(activeScreenshot)}
                        aria-label={`Zoom screenshot: ${stripMarkdownMarkers(
                          activeScreenshot.caption || activeStep.title
                        )}`}
                        className="w-full p-3 bg-slate-100 dark:bg-slate-950 flex items-center justify-center cursor-zoom-in min-h-[320px]"
                      >
                        <img
                          src={resolveAsset(activeScreenshot.src)}
                          alt={stripMarkdownMarkers(activeScreenshot.caption || activeStep.title)}
                          className="max-h-[480px] w-auto rounded border border-slate-200 dark:border-slate-800 object-contain"
                        />
                      </button>
                    </>
                  ) : (
                    <div className="p-8 bg-slate-50 dark:bg-slate-950 flex items-center justify-center min-h-[240px] text-sm text-slate-600 dark:text-slate-500">
                      No screenshot attached for this step.
                    </div>
                  )}
                </div>
              </div>

              {/* Configuration Reference Table (optional activeStep.fieldTable) */}
              {activeStep.fieldTable?.headers?.length > 0 && (
                <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden shadow-xs dark:shadow-none">
                  <div className="px-4 py-2.5 bg-slate-50/80 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      <Table2 className="w-4 h-4 text-blue-700 dark:text-slate-400 shrink-0" />
                      <span>
                        <FormattedText text={activeStep.fieldTable.title || 'Configuration Reference'} />
                      </span>
                      <span className="px-2 py-0.5 rounded text-xs font-mono tabular-nums bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800">
                        {(activeStep.fieldTable.rows || []).length} rows
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        copyToClipboard(
                          formatTableAsMarkdown(activeStep.fieldTable),
                          `table-md-${wf.id}-${activeStep.stepNumber}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-800 dark:bg-slate-950 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-200 cursor-pointer"
                      title="Copy reference table as Markdown"
                    >
                      {copiedKey === `table-md-${wf.id}-${activeStep.stepNumber}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                          <span className="text-emerald-700 dark:text-emerald-400">Copied Markdown</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Markdown</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="overflow-x-auto max-h-[440px] overflow-y-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-100 text-slate-700 border-b border-slate-200 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-800 sticky top-0 z-10">
                        <tr>
                          {(activeStep.fieldTable.headers || []).map((hdr, hIdx) => (
                            <th
                              key={hIdx}
                              className="py-2.5 px-3.5 text-xs font-semibold tracking-wide whitespace-nowrap"
                            >
                              <FormattedText text={hdr} />
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {(activeStep.fieldTable.rows || []).map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className={
                              rIdx % 2 === 0
                                ? 'bg-white hover:bg-blue-50/40 dark:bg-slate-900/30 dark:hover:bg-slate-800/35 transition-colors'
                                : 'bg-slate-50/70 hover:bg-blue-50/40 dark:bg-slate-950/35 dark:hover:bg-slate-800/35 transition-colors'
                            }
                          >
                            {row.map((cell, cIdx) => {
                              const { isPureCode, copyTarget } = analyzeTableCell(cell, cIdx);
                              const cellKey = `ft-${wf.id}-${activeStep.stepNumber}-${rIdx}-${cIdx}`;
                              return (
                                <td
                                  key={cIdx}
                                  className={`py-2.5 px-3.5 align-top leading-relaxed text-sm ${
                                    cIdx === 0
                                      ? 'font-medium text-slate-900 dark:text-slate-100'
                                      : 'text-slate-800 dark:text-slate-300'
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      {isPureCode ? (
                                        <code className="inline-block px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-800 font-mono text-xs break-all">
                                          {stripMarkdownMarkers(cell)}
                                        </code>
                                      ) : (
                                        <FormattedText text={cell} />
                                      )}
                                    </div>

                                    {copyTarget && (
                                      <button
                                        type="button"
                                        onClick={() => copyToClipboard(copyTarget, cellKey)}
                                        title={`Copy: ${copyTarget}`}
                                        aria-label={`Copy ${copyTarget}`}
                                        className="shrink-0 p-1 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 dark:bg-slate-950 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
                                      >
                                        {copiedKey === cellKey ? (
                                          <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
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
                </section>
              )}
            </div>
          )}

          {/* TAB 3: SCOPE, EXCLUSIONS & OPERATIONAL NOTES */}
          {activeTab === 'rules' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-5 space-y-4">
                <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 space-y-2.5 shadow-xs dark:shadow-none">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    When to Apply
                  </h3>
                  {(wf.rulesAndNuances?.whenToApply || []).map((w, i) => (
                    <div key={i} className="text-sm text-slate-800 dark:text-slate-300 leading-relaxed">
                      <strong className="text-slate-900 dark:text-slate-100 font-semibold">
                        <FormattedText text={w.label} />:
                      </strong>{' '}
                      <FormattedText text={w.text} />
                    </div>
                  ))}
                </section>

                <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 space-y-3 shadow-xs dark:shadow-none">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Exclusions &amp; Scope Guardrails
                  </h3>
                  {(wf.rulesAndNuances?.exclusions || []).map((ex, i) => {
                    const cls =
                      ex.color === 'emerald'
                        ? 'text-emerald-800 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/10 dark:border-emerald-500/25'
                        : ex.color === 'rose'
                        ? 'text-rose-800 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-500/10 dark:border-rose-500/25'
                        : 'text-blue-700 bg-blue-50 border-blue-200 dark:text-sky-300 dark:bg-sky-500/10 dark:border-sky-500/25';
                    const exKey = `ex-${wf.id}-${i}`;
                    const cleanTag = stripMarkdownMarkers(ex.tag);
                    return (
                      <div
                        key={i}
                        className="rounded-md bg-slate-50/70 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold border ${cls}`}>
                            {cleanTag}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              copyToClipboard(
                                `[${cleanTag}] ${stripMarkdownMarkers(ex.item)} — ${stripMarkdownMarkers(ex.note)}`,
                                exKey
                              )
                            }
                            title="Copy guardrail note"
                            aria-label={`Copy guardrail note: ${stripMarkdownMarkers(ex.item)}`}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white hover:bg-slate-100 border border-slate-200 text-xs text-slate-600 hover:text-slate-900 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                          >
                            {copiedKey === exKey ? (
                              <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          <FormattedText text={ex.item} />
                        </div>
                        <div className="text-sm text-slate-800 dark:text-slate-300 leading-relaxed">
                          <FormattedText text={ex.note} />
                        </div>
                      </div>
                    );
                  })}
                </section>
              </div>

              <section className="lg:col-span-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 space-y-3 shadow-xs dark:shadow-none">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Operational Notes &amp; Implementation Nuances
                  </h3>
                  <span className="text-xs text-slate-600 dark:text-slate-500">Copy note for change records</span>
                </div>
                {(wf.rulesAndNuances?.nuances || []).map((n, i) => {
                  const nKey = `nuance-${wf.id}-${i}`;
                  return (
                    <div
                      key={i}
                      className="rounded-md bg-slate-50/70 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3.5 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                          <FormattedText text={n.title} />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            copyToClipboard(
                              `${stripMarkdownMarkers(n.title)}\n${stripMarkdownMarkers(n.body)}`,
                              nKey
                            )
                          }
                          title="Copy operational note"
                          aria-label={`Copy note: ${stripMarkdownMarkers(n.title)}`}
                          className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 hover:text-slate-900 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-300 dark:hover:text-white cursor-pointer"
                        >
                          {copiedKey === nKey ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                              <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-sm text-slate-800 dark:text-slate-300 leading-relaxed">
                        <FormattedText text={n.body} />
                      </p>
                    </div>
                  );
                })}
              </section>
            </div>
          )}

          {/* TAB 4: TROUBLESHOOTING, KQL & LOG AUDIT */}
          {activeTab === 'logs' && <SignInLogAnalyzerTab key={wf.id} workflow={wf} />}

          {/* TAB 5: AUTOMATION & DEPLOY SCRIPT */}
          {activeTab === 'deploy' && <PolicyAsCodeTab key={wf.id} workflow={wf} />}
        </div>
      </main>

      {/* Accessible Zoom Lightbox */}
      {lightboxImg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={stripMarkdownMarkers(lightboxImg.caption || 'Portal screenshot preview')}
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs flex flex-col items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full flex items-center justify-between gap-3 text-xs text-slate-100 mb-2.5"
          >
            <span className="truncate">
              <FormattedText text={lightboxImg.caption} />
            </span>
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              aria-label="Close screenshot preview"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span>Close (Esc)</span>
            </button>
          </div>
          <img
            onClick={(e) => e.stopPropagation()}
            src={resolveAsset(lightboxImg.src)}
            alt={stripMarkdownMarkers(lightboxImg.caption)}
            className="max-h-[85vh] max-w-[95vw] rounded-md border border-slate-700 object-contain bg-white"
          />
        </div>
      )}
    </div>
  );
}
