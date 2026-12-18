import React, { useState } from 'react';
import { Terminal, Upload, Download, Copy, Check, ShieldAlert, ShieldCheck } from 'lucide-react';
import { analyzeSignInLogsClient, SAMPLE_SIGNIN_LOGS } from '../data/allWorkflows.js';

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

  const ps = `# Requires -Modules Microsoft.Graph.Authentication (Least-Privilege: Reports Reader / AuditLog.Read.All)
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
Write-Host "[+] Saved $($Report.Count) events to Entra-DeviceCode-Audit.csv & .json" -ForegroundColor Green`;

  return { kql, ps };
}

export default function SignInLogAnalyzerTab({ workflow }) {
  const isDeviceCode = workflow.id === 'CA-01';
  const [mode, setMode] = useState('all_device_code');
  const [days, setDays] = useState(30);
  const [activeCodeTab, setActiveCodeTab] = useState('powershell');
  const [copied, setCopied] = useState(false);

  const [showAnalyzer, setShowAnalyzer] = useState(false);
  const [analysis, setAnalysis] = useState(() => analyzeSignInLogsClient(SAMPLE_SIGNIN_LOGS));

  const dynamicHarvester = isDeviceCode ? buildDeviceCodeHarvesterClient(days, mode) : null;
  const currentCode = isDeviceCode
    ? activeCodeTab === 'powershell'
      ? dynamicHarvester.ps
      : dynamicHarvester.kql
    : activeCodeTab === 'powershell'
    ? workflow.diagnosticPs
    : workflow.diagnosticKql;

  const copyCode = () => {
    navigator.clipboard.writeText(currentCode || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = () => {
    const ext = activeCodeTab === 'powershell' ? 'ps1' : 'kql';
    const blob = new Blob([currentCode || ''], { type: 'text/plain;charset=utf-8' });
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
        const parsed = JSON.parse(ev.target.result);
        const arr = Array.isArray(parsed) ? parsed : parsed.value || parsed.logs || [parsed];
        setAnalysis(analyzeSignInLogsClient(arr));
        setShowAnalyzer(true);
      } catch {}
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4">
      {/* 1. Symptom -> Cause -> Fix Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden">
        <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-xs font-bold text-white">
          Common Issues, Root Causes &amp; Direct Fixes
        </div>
        <div className="divide-y divide-slate-800 text-xs">
          {(workflow.troubleshootingFixes || []).map((f, i) => (
            <div key={i} className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-4 font-semibold text-rose-300">{f.issue}</div>
              <div className="md:col-span-4 text-slate-300">{f.cause}</div>
              <div className="md:col-span-4 text-emerald-300 font-medium">{f.fix}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Diagnostic PowerShell & Sentinel KQL */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden">
        <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Terminal className="w-4 h-4 text-emerald-400" />
            Diagnostic PowerShell Harvester &amp; Log Analytics KQL ({workflow.id})
          </div>

          {workflow.hasSignInAnalyzer && (
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Upload Sign-In JSON
                <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
              </label>
              <button
                onClick={() => {
                  setAnalysis(analyzeSignInLogsClient(SAMPLE_SIGNIN_LOGS));
                  setShowAnalyzer(!showAnalyzer);
                }}
                className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
              >
                {showAnalyzer ? 'Hide Log Analyzer' : 'Open Sign-In Log Analyzer'}
              </button>
            </div>
          )}
        </div>

        <div className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {isDeviceCode && (
                <>
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value)}
                    className="rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value="all_device_code">All Device Code Logins &amp; Failures</option>
                    <option value="successes_only">Allowed Logins Only (Code 0)</option>
                    <option value="failures_53003">Blocked / Failed Only (53003)</option>
                    <option value="drs_check">Device Registration Service (01cb2876) Check</option>
                    <option value="split_ip_hunt">2-IP Phishing Hunt (KQL)</option>
                  </select>
                  <select
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className="rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value={1}>Last 24h</option>
                    <option value={7}>Last 7d</option>
                    <option value={30}>Last 30d</option>
                  </select>
                </>
              )}

              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                {[
                  { id: 'powershell', label: 'PowerShell (.ps1)' },
                  { id: 'kql', label: 'Sentinel / Log Analytics KQL' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveCodeTab(t.id)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      activeCodeTab === t.id ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={copyCode}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                onClick={downloadFile}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          </div>

          <pre className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 text-xs text-emerald-300 font-mono overflow-x-auto max-h-64 overflow-y-auto leading-relaxed">
            {currentCode}
          </pre>
        </div>

        {workflow.hasSignInAnalyzer && showAnalyzer && analysis && (
          <div className="border-t border-slate-800 p-4 space-y-3 bg-slate-950/50">
            {analysis.phishingAlerts?.map((al, i) => (
              <div
                key={i}
                className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-2 flex items-center gap-2.5 text-xs text-rose-200"
              >
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                <span>
                  <strong>2-IP Phishing Alert:</strong> {al.upn} ({al.ips.join(' → ')}) via{' '}
                  <code>{al.suspiciousUserAgent}</code> — revoke refresh tokens immediately.
                </span>
              </div>
            ))}

            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2 px-3">User</th>
                    <th className="py-2 px-3">App &rarr; Resource</th>
                    <th className="py-2 px-3">IP / Country</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3">Finding</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {analysis.events.map((ev) => (
                    <tr key={ev.id}>
                      <td className="py-2 px-3 font-medium text-white">{ev.upn}</td>
                      <td className="py-2 px-3 text-slate-300">
                        {ev.appName} &rarr; {ev.resourceName}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-300">
                        {ev.ip} ({ev.country})
                      </td>
                      <td className="py-2 px-3">
                        {ev.errorCode === 53003 ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                            <ShieldCheck className="w-3.5 h-3.5" /> Blocked (53003)
                          </span>
                        ) : (
                          <span className="text-amber-300 font-semibold">Allowed</span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-slate-300">
                        {ev.userAgent.toLowerCase().includes('tokentactics')
                          ? 'Suspicious 2nd-IP token grab'
                          : !ev.isDeviceCodeDirect && ev.isProtocolTracked
                          ? 'Old Device-Code session blocked on refresh'
                          : ev.isDrs
                          ? 'Device Registration Service hit'
                          : 'Direct Device Code attempt'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
