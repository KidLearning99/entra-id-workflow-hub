import React, { useState } from 'react';
import {
  Terminal,
  Upload,
  Download,
  Copy,
  Check,
  ShieldAlert,
  ShieldCheck,
  Wrench,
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

  const copyCode = () => {
    if (!currentCode) return;
    navigator.clipboard.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyTroubleshootingRow = (f, idx) => {
    const clean = [
      `Issue: ${stripMarkdownMarkers(f.issue)}`,
      `Root Cause: ${stripMarkdownMarkers(f.cause)}`,
      `Remediation: ${stripMarkdownMarkers(f.fix)}`,
    ].join('\n');
    navigator.clipboard.writeText(clean);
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

  const fixes = workflow.troubleshootingFixes || [];

  return (
    <div className="space-y-4">
      {/* 1. Symptom -> Root Cause -> Remediation Matrix */}
      <section className="rounded-lg border border-slate-800 bg-slate-900/60 overflow-hidden">
        <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
            <Wrench className="w-3.5 h-3.5 text-slate-400" />
            <span>Troubleshooting &amp; Remediation</span>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono tabular-nums bg-slate-950 text-slate-400 border border-slate-800">
              {fixes.length} {fixes.length === 1 ? 'item' : 'items'}
            </span>
          </div>
          <span className="text-[11px] text-slate-400">Copy any row for incident notes</span>
        </div>

        {fixes.length > 0 ? (
          <>
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-4 py-2 bg-slate-950 border-b border-slate-800 text-[11px] font-semibold text-slate-400">
              <div className="md:col-span-4">Symptom / Error Code</div>
              <div className="md:col-span-4">Root Cause</div>
              <div className="md:col-span-4">Remediation</div>
            </div>

            <div className="divide-y divide-slate-800 text-xs">
              {fixes.map((f, i) => (
                <div
                  key={i}
                  className="px-4 py-3 grid grid-cols-1 md:grid-cols-12 gap-4 items-start hover:bg-slate-800/20 transition-colors"
                >
                  <div className="md:col-span-4 font-medium text-slate-100 leading-relaxed">
                    <span className="md:hidden block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">
                      Symptom
                    </span>
                    <FormattedText text={f.issue} />
                  </div>
                  <div className="md:col-span-4 text-slate-300 leading-relaxed">
                    <span className="md:hidden block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">
                      Root Cause
                    </span>
                    <FormattedText text={f.cause} />
                  </div>
                  <div className="md:col-span-4 flex items-start justify-between gap-3 text-slate-200 leading-relaxed">
                    <div className="min-w-0">
                      <span className="md:hidden block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-0.5">
                        Remediation
                      </span>
                      <FormattedText text={f.fix} />
                    </div>
                    <button
                      type="button"
                      onClick={() => copyTroubleshootingRow(f, i)}
                      title="Copy symptom, root cause, and remediation"
                      aria-label={`Copy troubleshooting item ${i + 1}: ${stripMarkdownMarkers(f.issue)}`}
                      className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer"
                    >
                      {copiedFixIdx === i ? (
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
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="px-4 py-6 text-xs text-slate-400">
            No troubleshooting entries recorded for this scenario.
          </div>
        )}
      </section>

      {/* 2. Diagnostic PowerShell & Sentinel KQL */}
      {(hasPs || hasKql || workflow.hasSignInAnalyzer) && (
        <section className="rounded-lg border border-slate-800 bg-slate-900/60 overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
              <Terminal className="w-3.5 h-3.5 text-slate-400" />
              <span>Diagnostic Queries ({workflow.id})</span>
            </div>

            {workflow.hasSignInAnalyzer && (
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 cursor-pointer focus-within:outline-2 focus-within:outline-sky-400">
                  <Upload className="w-3.5 h-3.5 text-slate-400" />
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
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                >
                  {showAnalyzer ? 'Hide Sample Log Audit' : 'Inspect Sample Logs'}
                </button>
              </div>
            )}
          </div>

          {uploadError && (
            <div className="px-4 py-2 bg-rose-950/30 border-b border-rose-900/50 text-xs text-rose-200">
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
                        className="rounded-md bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200"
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
                        className="rounded-md bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200"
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
                      className="flex items-center gap-1 bg-slate-950 p-1 rounded-md border border-slate-800"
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
                              ? 'bg-slate-800 text-white border border-slate-700'
                              : 'text-slate-400 hover:text-slate-200 border border-transparent'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className="px-2.5 py-1 rounded-md bg-slate-950 border border-slate-800 text-xs font-medium text-slate-300">
                      {hasPs ? 'PowerShell (.ps1)' : 'Log Analytics KQL'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={copyCode}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy Query'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={downloadFile}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 cursor-pointer"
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
            <div className="border-t border-slate-800 p-4 space-y-3 bg-slate-950/50">
              {analysis.phishingAlerts?.map((al, i) => (
                <div
                  key={i}
                  className="rounded-md border border-rose-800/60 bg-rose-950/25 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-200"
                >
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-100 font-semibold">Split-IP session anomaly:</strong>{' '}
                    <span className="font-mono">{al.upn}</span> ({al.ips.join(' → ')}) with user agent{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-950 text-rose-200 border border-rose-900/60 font-mono text-[11px]">
                      {al.suspiciousUserAgent}
                    </code>
                    . Revoke active refresh tokens and review session correlation IDs.
                  </span>
                </div>
              ))}

              <div className="overflow-x-auto rounded-md border border-slate-800">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-2 px-3 font-semibold">User</th>
                      <th className="py-2 px-3 font-semibold">Application &rarr; Resource</th>
                      <th className="py-2 px-3 font-semibold">IP / Country</th>
                      <th className="py-2 px-3 font-semibold">Result</th>
                      <th className="py-2 px-3 font-semibold">Classification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {(analysis.events || []).map((ev) => (
                      <tr key={ev.id} className="hover:bg-slate-900/50">
                        <td className="py-2 px-3 font-medium text-slate-100">{ev.upn}</td>
                        <td className="py-2 px-3 text-slate-300">
                          {ev.appName} &rarr; {ev.resourceName}
                        </td>
                        <td className="py-2 px-3 font-mono text-slate-300 tabular-nums">
                          {ev.ip} ({ev.country})
                        </td>
                        <td className="py-2 px-3">
                          {ev.errorCode === 53003 ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                              <ShieldCheck className="w-3.5 h-3.5" /> Blocked (53003)
                            </span>
                          ) : (
                            <span className="text-amber-300 font-medium">Allowed (0)</span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-slate-300">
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
