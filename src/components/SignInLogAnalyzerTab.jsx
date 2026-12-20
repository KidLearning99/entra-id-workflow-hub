import React, { useState, useMemo } from 'react';
import {
  Terminal,
  Upload,
  Download,
  Copy,
  Check,
  ShieldAlert,
  ShieldCheck,
  Wrench,
  Search,
  X,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { analyzeSignInLogsClient, SAMPLE_SIGNIN_LOGS } from '../data/allWorkflows.js';
import { FormattedText, stripMarkdownMarkers } from './FormattedText.jsx';

function buildDeviceCodeHarvesterClient(days, mode) {
  const modeFilter =
    mode === 'successes_only'
      ? ` and status/errorCode eq 0`
      : mode === 'failures_53003'
      ? ` and status/errorCode ne 0`
      : mode === 'drs_check'
      ? ` and resourceId eq '01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9'`
      : '';

  const kqlExtra =
    mode === 'successes_only'
      ? `\n| where ResultType == 0`
      : mode === 'failures_53003'
      ? `\n| where ResultType != 0`
      : mode === 'drs_check'
      ? `\n| where ResourceIdentity == "01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9"`
      : mode === 'split_ip_hunt'
      ? `\n| summarize IPs=make_set(IPAddress,10), Countries=make_set(tostring(LocationDetails.countryOrRegion),10), UAs=make_set(UserAgent,5) by CorrelationId, UserPrincipalName, AppDisplayName\n| where array_length(IPs) > 1`
      : '';

  const kql = `union SigninLogs, AADNonInteractiveUserSignInLogs
| where TimeGenerated > ago(${days}d)
| where AuthenticationProtocol == "deviceCode" or OriginalTransferMethod =~ "deviceCodeFlow"${kqlExtra}
| order by TimeGenerated desc`;

  const ps = `# Requires -Modules Microsoft.Graph.Authentication (Role: Reports Reader / Scope: AuditLog.Read.All)
Connect-MgGraph -Scopes "AuditLog.Read.All", "Directory.Read.All" -NoWelcome
$StartIso = (Get-Date).ToUniversalTime().AddDays(-${days}).ToString("yyyy-MM-ddTHH:mm:ssZ")
$RawFilter = "createdDateTime ge $StartIso and (authenticationProtocol eq 'deviceCode' or originalTransferMethod eq 'deviceCodeFlow')${modeFilter}"
$Uri = "https://graph.microsoft.com/beta/auditLogs/signIns?\$filter=$([uri]::EscapeDataString($RawFilter))&\$top=500"

$Events = [System.Collections.Generic.List[object]]::new()
while ($null -ne $Uri) {
    $Page = Invoke-MgGraphRequest -Method GET -Uri $Uri -OutputType PSObject
    if ($Page.value) { foreach ($E in $Page.value) { $Events.Add($E) } }
    $Uri = $Page.'@odata.nextLink'
}

$Report = $Events | ForEach-Object {
    [PSCustomObject]@{
        Time                   = $_.createdDateTime
        UserPrincipalName      = $_.userPrincipalName
        App                    = $_.appDisplayName
        Resource               = $_.resourceDisplayName
        IsDRS_01cb2876         = ($_.resourceId -eq "01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9")
        AuthenticationProtocol = $_.authenticationProtocol
        OriginalTransferMethod = $_.originalTransferMethod
        ErrorCode              = $_.status.errorCode
        IPAddress              = $_.ipAddress
        Country                = $_.location.countryOrRegion
        CorrelationId          = $_.correlationId
    }
}
$Report | Export-Csv ".\\Entra-DeviceCode-Audit.csv" -NoTypeInformation
$Events | ConvertTo-Json -Depth 10 | Set-Content ".\\Entra-DeviceCode-Audit.json"
Write-Host "Saved $($Report.Count) events to Entra-DeviceCode-Audit.csv and .json"`;

  return { kql, ps };
}

export default function SignInLogAnalyzerTab({ workflow }) {
  const isDeviceCode = workflow.id === 'CA-01';
  const hasKql = Boolean(isDeviceCode || (workflow.diagnosticKql && String(workflow.diagnosticKql).trim()));
  const hasPs = Boolean(isDeviceCode || (workflow.diagnosticPs && String(workflow.diagnosticPs).trim()));

  const [mode, setMode] = useState('all_device_code');
  const [days, setDays] = useState(30);
  const [activeCodeTab, setActiveCodeTab] = useState('powershell');
  const [copied, setCopied] = useState(false);
  const [copiedFixIdx, setCopiedFixIdx] = useState(null);

  const [fixFilter, setFixFilter] = useState('');
  const [expandedFixes, setExpandedFixes] = useState({});

  const [showAnalyzer, setShowAnalyzer] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [analysis, setAnalysis] = useState(() => analyzeSignInLogsClient(SAMPLE_SIGNIN_LOGS));

  const effectiveCodeTab = effectiveTab(activeCodeTab, hasPs, hasKql);
  const dynamicHarvester = isDeviceCode ? buildDeviceCodeHarvesterClient(days, mode) : null;
  const currentCode = isDeviceCode
    ? effectiveCodeTab === 'powershell'
      ? dynamicHarvester.ps
      : dynamicHarvester.kql
    : effectiveCodeTab === 'powershell'
    ? workflow.diagnosticPs || ''
    : workflow.diagnosticKql || '';

  const fixes = workflow.troubleshootingFixes || [];
  const filterLower = fixFilter.trim().toLowerCase();

  const filteredFixes = useMemo(() => {
    const indexed = fixes.map((item, idx) => ({ item, idx }));
    if (!filterLower) return indexed;
    return indexed.filter(({ item }) => {
      const hay = `${item.issue || ''} ${item.cause || ''} ${item.fix || ''} ${item.verify || ''}`.toLowerCase();
      return hay.includes(filterLower);
    });
  }, [fixes, filterLower]);

  const allExpanded =
    filteredFixes.length > 0 && filteredFixes.every(({ idx }) => Boolean(expandedFixes[idx]));

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedFixes({});
    } else {
      const next = { ...expandedFixes };
      for (const { idx } of filteredFixes) next[idx] = true;
      setExpandedFixes(next);
    }
  };

  const toggleFix = (idx) => {
    setExpandedFixes((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const copyCode = () => {
    if (!currentCode) return;
    navigator.clipboard.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyTroubleshootingRow = (f, idx) => {
    const parts = [
      `Issue: ${stripMarkdownMarkers(f.issue)}`,
      `Root Cause: ${stripMarkdownMarkers(f.cause)}`,
      `Remediation: ${stripMarkdownMarkers(f.fix)}`,
    ];
    if (f.verify) {
      parts.push(`How to verify: ${stripMarkdownMarkers(f.verify)}`);
    }
    navigator.clipboard.writeText(parts.join('\n'));
    setCopiedFixIdx(idx);
    setTimeout(() => setCopiedFixIdx(null), 2000);
  };

  const downloadFile = () => {
    if (!currentCode) return;
    const ext = effectiveCodeTab === 'powershell' ? 'ps1' : 'kql';
    const blob = new Blob([currentCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Audit-${workflow.id}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || ''));
        const arr = Array.isArray(parsed) ? parsed : parsed.value || parsed.logs || [parsed];
        setAnalysis(analyzeSignInLogsClient(arr));
        setUploadError('');
        setShowAnalyzer(true);
      } catch {
        setUploadError('Invalid JSON file. Upload a Graph signIns array or JSON export.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      {/* 1. Expandable Troubleshooting Cards */}
      <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden shadow-xs dark:shadow-none">
        <div className="px-4 py-3 bg-slate-50/80 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Wrench className="w-4 h-4 text-blue-700 dark:text-slate-400 shrink-0" />
            <span>Troubleshooting &amp; Remediation</span>
            <span className="px-2 py-0.5 rounded text-xs font-mono tabular-nums bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800">
              {filterLower
                ? `${filteredFixes.length} / ${fixes.length}`
                : `${fixes.length} ${fixes.length === 1 ? 'item' : 'items'}`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {fixes.length > 0 && (
              <>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
                  <input
                    type="text"
                    value={fixFilter}
                    onChange={(e) => setFixFilter(e.target.value)}
                    placeholder="Filter issues..."
                    aria-label="Filter troubleshooting entries"
                    className="w-44 sm:w-56 rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 pl-8 pr-7 py-1 text-xs text-slate-900 dark:text-slate-200 placeholder-slate-500 focus:border-blue-700 dark:focus:border-sky-500"
                  />
                  {fixFilter && (
                    <button
                      type="button"
                      onClick={() => setFixFilter('')}
                      aria-label="Clear troubleshooting filter"
                      className="absolute right-1.5 top-1 p-0.5 rounded text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={toggleExpandAll}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 dark:bg-slate-950 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-300 cursor-pointer"
                >
                  {allExpanded ? 'Collapse all' : 'Expand all'}
                </button>
              </>
            )}
          </div>
        </div>

        {fixes.length > 0 ? (
          filteredFixes.length > 0 ? (
            <div className="p-3.5 space-y-2.5">
              {filteredFixes.map(({ item: f, idx }) => {
                const isOpen = Boolean(expandedFixes[idx]);
                return (
                  <div
                    key={idx}
                    className={`rounded-md border transition-colors ${
                      isOpen
                        ? 'border-blue-200 bg-white dark:border-slate-700 dark:bg-slate-950/60'
                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/35 dark:hover:bg-slate-800/35'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 px-3.5 py-2.5">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => toggleFix(idx)}
                        className="flex items-start gap-2 text-left min-w-0 flex-1 cursor-pointer"
                      >
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-blue-700 dark:text-sky-400 shrink-0 mt-0.5" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-600 dark:text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                          <FormattedText text={f.issue} />
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => copyTroubleshootingRow(f, idx)}
                        title="Copy symptom, root cause, remediation, and verification"
                        aria-label={`Copy troubleshooting item ${idx + 1}: ${stripMarkdownMarkers(f.issue)}`}
                        className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 hover:text-slate-900 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-300 dark:hover:text-white cursor-pointer"
                      >
                        {copiedFixIdx === idx ? (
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

                    {isOpen && (
                      <div className="px-4 pb-3.5 pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
                        <div className="space-y-1">
                          <div className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                            Root Cause
                          </div>
                          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                            <FormattedText text={f.cause} />
                          </p>
                        </div>

                        <div className="space-y-1">
                          <div className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                            Remediation
                          </div>
                          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                            <FormattedText text={f.fix} />
                          </p>
                        </div>

                        {f.verify && (
                          <div className="space-y-1">
                            <div className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-sky-400">
                              How to verify
                            </div>
                            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                              <FormattedText text={f.verify} />
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-4 py-6 text-sm text-slate-600 dark:text-slate-400 flex items-center justify-between gap-2">
              <span>No troubleshooting entries match &ldquo;{fixFilter.trim()}&rdquo;.</span>
              <button
                type="button"
                onClick={() => setFixFilter('')}
                className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-medium text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Clear filter
              </button>
            </div>
          )
        ) : (
          <div className="px-4 py-6 text-sm text-slate-600 dark:text-slate-400">
            No troubleshooting entries recorded for this scenario.
          </div>
        )}
      </section>

      {/* 2. Diagnostic PowerShell & Sentinel KQL */}
      {(hasPs || hasKql || workflow.hasSignInAnalyzer) && (
        <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden shadow-xs dark:shadow-none">
          <div className="px-4 py-2.5 bg-slate-50/80 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Terminal className="w-4 h-4 text-blue-700 dark:text-slate-400" />
              <span>Diagnostic Queries ({workflow.id})</span>
            </div>

            {workflow.hasSignInAnalyzer && (
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-950 dark:hover:bg-slate-800 dark:text-slate-200 dark:border-slate-800 cursor-pointer focus-within:outline-2 focus-within:outline-blue-700 dark:focus-within:outline-sky-400">
                  <Upload className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                  <span>Load Sign-In JSON</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    aria-label="Upload Microsoft Graph sign-in logs JSON file"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setUploadError('');
                    setAnalysis(analyzeSignInLogsClient(SAMPLE_SIGNIN_LOGS));
                    setShowAnalyzer(!showAnalyzer);
                  }}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  {showAnalyzer ? 'Hide Sample Log Audit' : 'Inspect Sample Logs'}
                </button>
              </div>
            )}
          </div>

          {uploadError && (
            <div className="px-4 py-2 bg-rose-50 border-b border-rose-200 text-xs text-rose-800 dark:bg-rose-950/30 dark:border-rose-900/50 dark:text-rose-200">
              {uploadError}
            </div>
          )}

          {(hasPs || hasKql) && (
            <div className="p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {isDeviceCode && (
                    <>
                      <select
                        aria-label="Device code filter mode"
                        value={mode}
                        onChange={(e) => setMode(e.target.value)}
                        className="rounded-md bg-white border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-200"
                      >
                        <option value="all_device_code">All Device Code Events</option>
                        <option value="successes_only">Allowed Sign-Ins Only (Code 0)</option>
                        <option value="failures_53003">Blocked / Failed Only (53003)</option>
                        <option value="drs_check">Device Registration Service (01cb2876)</option>
                        <option value="split_ip_hunt">Split-IP Token Replay Hunt (KQL)</option>
                      </select>
                      <select
                        aria-label="Lookback period"
                        value={days}
                        onChange={(e) => setDays(Number(e.target.value))}
                        className="rounded-md bg-white border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-200"
                      >
                        <option value={1}>Last 24 hours</option>
                        <option value={7}>Last 7 days</option>
                        <option value={30}>Last 30 days</option>
                      </select>
                    </>
                  )}

                  {hasPs && hasKql ? (
                    <div
                      role="tablist"
                      aria-label="Diagnostic query language"
                      className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-md border border-slate-200 dark:border-slate-800"
                    >
                      {[
                        { id: 'powershell', label: 'PowerShell (.ps1)' },
                        { id: 'kql', label: 'Log Analytics KQL' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          role="tab"
                          aria-selected={effectiveCodeTab === t.id}
                          onClick={() => setActiveCodeTab(t.id)}
                          className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
                            effectiveCodeTab === t.id
                              ? 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-slate-800 dark:text-white dark:border-slate-700'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs font-medium text-slate-800 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300">
                      {hasPs ? 'PowerShell (.ps1)' : 'Log Analytics KQL'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={copyCode}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 dark:bg-slate-950 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copied ? 'Copied' : 'Copy Query'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={downloadFile}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-blue-700 hover:bg-blue-800 border border-blue-700 text-white dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-slate-100 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .{effectiveCodeTab === 'powershell' ? 'ps1' : 'kql'}</span>
                  </button>
                </div>
              </div>

              <pre className="rounded-lg bg-slate-950 border border-slate-800 p-3.5 text-xs text-slate-200 font-mono overflow-x-auto max-h-80 overflow-y-auto leading-relaxed">
                {currentCode}
              </pre>
            </div>
          )}

          {workflow.hasSignInAnalyzer && showAnalyzer && analysis && (
            <div className="border-t border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/70 dark:bg-slate-950/50">
              {analysis.phishingAlerts?.map((al, i) => (
                <div
                  key={i}
                  className="rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-rose-950 dark:border-rose-800/60 dark:bg-rose-950/25 dark:text-slate-200"
                >
                  <ShieldAlert className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-rose-950 dark:text-slate-100 font-semibold">
                      Split-IP session anomaly:
                    </strong>{' '}
                    <span className="font-mono">{al.upn}</span> ({al.ips.join(' → ')}) with user agent{' '}
                    <code className="px-1.5 py-0.5 rounded bg-white text-rose-900 border border-rose-200 dark:bg-slate-950 dark:text-rose-200 dark:border-rose-900/60 font-mono text-[11px]">
                      {al.suspiciousUserAgent}
                    </code>
                    . Revoke active refresh tokens and review session correlation IDs.
                  </span>
                </div>
              ))}

              <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-transparent">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-700 border-b border-slate-200 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800">
                    <tr>
                      <th className="py-2 px-3 font-semibold">User</th>
                      <th className="py-2 px-3 font-semibold">Application &rarr; Resource</th>
                      <th className="py-2 px-3 font-semibold">IP / Country</th>
                      <th className="py-2 px-3 font-semibold">Result</th>
                      <th className="py-2 px-3 font-semibold">Classification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {(analysis.events || []).map((ev) => (
                      <tr key={ev.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                        <td className="py-2 px-3 font-medium text-slate-900 dark:text-slate-100">{ev.upn}</td>
                        <td className="py-2 px-3 text-slate-700 dark:text-slate-300">
                          {ev.appName} &rarr; {ev.resourceName}
                        </td>
                        <td className="py-2 px-3 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {ev.ip} ({ev.country})
                        </td>
                        <td className="py-2 px-3">
                          {ev.errorCode === 53003 ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                              <ShieldCheck className="w-3.5 h-3.5" /> Blocked (53003)
                            </span>
                          ) : (
                            <span className="text-amber-700 dark:text-amber-300 font-medium">Allowed (0)</span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-slate-700 dark:text-slate-300">
                          {ev.userAgent?.toLowerCase().includes('tokentactics')
                            ? 'Secondary IP token replay'
                            : !ev.isDeviceCodeDirect && ev.isProtocolTracked
                            ? 'Protocol-tracked refresh token blocked'
                            : ev.isDrs
                            ? 'Device Registration Service request'
                            : 'Direct device code request'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function effectiveTab(selected, hasPs, hasKql) {
  if (selected === 'kql' && hasKql) return 'kql';
  if (selected === 'powershell' && hasPs) return 'powershell';
  if (hasPs) return 'powershell';
  if (hasKql) return 'kql';
  return 'powershell';
}
