import React, { useState, useMemo } from 'react';
import { Code2, Copy, Check, Download, KeyRound, ShieldCheck } from 'lucide-react';
import { stripMarkdownMarkers } from './FormattedText.jsx';

function buildCa01PacClient(cfg) {
  const excludeGroups = [cfg.breakGlassGroupId];
  if (cfg.includeTeamsExclusion && cfg.teamsRoomsGroupId) excludeGroups.push(cfg.teamsRoomsGroupId);
  const excludeApps = cfg.includeTeamsExclusion ? ['01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9'] : [];

  const graphJson = JSON.stringify(
    {
      displayName: cfg.policyName,
      state: cfg.state,
      conditions: {
        users: { includeUsers: ['All'], excludeGroups },
        applications: { includeApplications: ['All'], excludeApplications: excludeApps },
        authenticationFlows: { transferMethods: 'deviceCodeFlow' },
      },
      grantControls: { operator: 'OR', builtInControls: ['block'] },
    },
    null,
    2
  );

  const powershell = `# Requires -Modules Microsoft.Graph.Identity.SignIns
Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome

New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName = "${cfg.policyName}"
    State       = "${cfg.state}"
    Conditions  = @{
        Users = @{
            IncludeUsers  = @("All")
            ExcludeGroups = @(${excludeGroups.map((g) => `"${g}"`).join(', ')})
        }
        Applications = @{
            IncludeApplications = @("All")
            ExcludeApplications = @(${excludeApps.map((a) => `"${a}"`).join(', ')})
        }
        AuthenticationFlows = @{ TransferMethods = "deviceCodeFlow" }
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("block") }
}`;

  const terraform = `resource "azuread_conditional_access_policy" "ca01_block_device_code" {
  display_name = "${cfg.policyName}"
  state        = "${cfg.state}"

  conditions {
    client_app_types = ["all"]
    users {
      included_users  = ["All"]
      excluded_groups = [${excludeGroups.map((g) => `"${g}"`).join(', ')}]
    }
    applications {
      included_applications = ["All"]
      excluded_applications = [${excludeApps.map((a) => `"${a}"`).join(', ')}]
    }
    authentication_flows {
      transfer_methods = ["deviceCodeFlow"]
    }
  }
  grant_controls {
    operator          = "OR"
    built_in_controls = ["block"]
  }
}`;

  return { graphJson, powershell, terraform };
}

function extractGraphScopes(scriptText) {
  if (!scriptText) return [];
  const match = scriptText.match(/-Scopes\s+([^\r\n]+)/i);
  if (!match) return [];
  const matches = [...match[1].matchAll(/"([^"]+)"|'([^']+)'/g)];
  return matches.map((m) => m[1] || m[2]).filter(Boolean);
}

export default function PolicyAsCodeTab({ workflow }) {
  const isCa01 = workflow.id === 'CA-01';
  const [config, setConfig] = useState({
    policyName: 'CA01-Global-AuthFlows-BlockDeviceCode',
    state: 'enabledForReportingButNotEnforced',
    breakGlassGroupId: '11111111-2222-3333-4444-555555555555',
    teamsRoomsGroupId: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
    includeTeamsExclusion: false,
  });
  const [format, setFormat] = useState('powershell');
  const [copied, setCopied] = useState(false);

  const ca01Out = isCa01 ? buildCa01PacClient(config) : null;
  const activeText = isCa01
    ? format === 'powershell'
      ? ca01Out.powershell
      : format === 'terraform'
      ? ca01Out.terraform
      : ca01Out.graphJson
    : workflow.deployPs || '';

  const detectedScopes = useMemo(() => extractGraphScopes(activeText), [activeText]);
  const lineCount = useMemo(() => (activeText ? activeText.split('\n').length : 0), [activeText]);
  const ext = isCa01 && format === 'terraform' ? 'tf' : isCa01 && format === 'graph' ? 'json' : 'ps1';

  const handleCopy = () => {
    if (!activeText) return;
    navigator.clipboard.writeText(activeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!activeText) return;
    const blob = new Blob([activeText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Deploy-${workflow.id}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900/60 overflow-hidden">
      <div className="border-b border-slate-800 px-4 py-2.5 bg-slate-900 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Code2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <h3 className="font-semibold text-xs text-slate-100">
            Automation &amp; Policy-as-Code ({workflow.id}: {stripMarkdownMarkers(workflow.title)})
          </h3>
          <span className="px-2 py-0.5 rounded text-[11px] font-mono tabular-nums bg-slate-950 text-slate-400 border border-slate-800">
            {lineCount} lines
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Script'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .{ext}</span>
          </button>
        </div>
      </div>

      {/* Role & Scope Prerequisite Strip */}
      {(workflow.minRole || detectedScopes.length > 0) && (
        <div className="px-4 py-2 bg-slate-950/70 border-b border-slate-800 flex flex-wrap items-center gap-4 text-[11px] text-slate-300">
          {workflow.minRole && (
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-400">Minimum Role:</span>
              <strong className="text-slate-100 font-semibold">{stripMarkdownMarkers(workflow.minRole)}</strong>
            </span>
          )}

          {detectedScopes.length > 0 && (
            <span className="inline-flex flex-wrap items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-400">Graph Scopes:</span>
              {detectedScopes.map((sc) => (
                <code
                  key={sc}
                  className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-200 border border-slate-800 font-mono text-[10px]"
                >
                  {sc}
                </code>
              ))}
            </span>
          )}
        </div>
      )}

      <div className="p-4 space-y-4">
        {isCa01 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label htmlFor="ca01-policy-name" className="block text-slate-400 mb-1 font-medium">
                  Policy Name
                </label>
                <input
                  id="ca01-policy-name"
                  type="text"
                  value={config.policyName}
                  onChange={(e) => setConfig({ ...config, policyName: e.target.value })}
                  className="w-full rounded-md bg-slate-950 border border-slate-800 px-3 py-1.5 text-slate-100 focus:border-sky-500"
                />
              </div>
              <div>
                <label htmlFor="ca01-policy-state" className="block text-slate-400 mb-1 font-medium">
                  Enforcement State
                </label>
                <select
                  id="ca01-policy-state"
                  value={config.state}
                  onChange={(e) => setConfig({ ...config, state: e.target.value })}
                  className="w-full rounded-md bg-slate-950 border border-slate-800 px-3 py-1.5 text-slate-100 focus:border-sky-500"
                >
                  <option value="enabledForReportingButNotEnforced">Report-only</option>
                  <option value="enabled">Enabled (enforce block)</option>
                </select>
              </div>
              <div>
                <label htmlFor="ca01-bg-group" className="block text-slate-400 mb-1 font-medium">
                  Break-Glass Group Object ID
                </label>
                <input
                  id="ca01-bg-group"
                  type="text"
                  value={config.breakGlassGroupId}
                  onChange={(e) => setConfig({ ...config, breakGlassGroupId: e.target.value })}
                  className="w-full rounded-md bg-slate-950 border border-slate-800 px-3 py-1.5 font-mono text-slate-100 focus:border-sky-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={config.includeTeamsExclusion}
                  onChange={(e) => setConfig({ ...config, includeTeamsExclusion: e.target.checked })}
                  className="rounded border-slate-700 bg-slate-950"
                />
                <span>
                  Include headless Android Teams Rooms group and DRS (
                  <code className="px-1 py-0.5 rounded bg-slate-900 text-slate-200 border border-slate-800 font-mono text-[10px]">
                    01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9
                  </code>
                  ) exclusion
                </span>
              </label>

              <div
                role="tablist"
                aria-label="Policy-as-code output format"
                className="flex items-center gap-1 bg-slate-950 p-1 rounded-md border border-slate-800 ml-auto"
              >
                {[
                  { id: 'powershell', label: 'PowerShell' },
                  { id: 'graph', label: 'Graph JSON' },
                  { id: 'terraform', label: 'Terraform' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={format === tab.id}
                    onClick={() => setFormat(tab.id)}
                    className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
                      format === tab.id
                        ? 'bg-slate-800 text-white border border-slate-700'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <pre className="rounded-lg bg-slate-950 border border-slate-800 p-4 text-xs font-mono text-slate-200 overflow-x-auto max-h-[440px] overflow-y-auto leading-relaxed">
          {activeText}
        </pre>
      </div>
    </section>
  );
}
