import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { PLATFORM_DOMAINS, PILOT_WORKFLOW_DEVICE_CODE } from './workflowData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));

app.use('/screenshots', express.static(path.join(ROOT_DIR, 'public', 'screenshots')));

const SAMPLE_SIGNIN_LOGS = [
  {
    id: 'e1a90110-4b1a-4f88-9a01-000000000001',
    createdDateTime: '2026-12-18T08:42:11Z',
    userPrincipalName: 'cfo.victoria@contoso.com',
    userDisplayName: 'Victoria Vance (CFO)',
    appDisplayName: 'Microsoft Office',
    appId: 'd3590ed6-52b3-4102-aeff-aad2292ab01c',
    resourceDisplayName: 'Microsoft Graph',
    resourceId: '00000003-0000-0000-c000-000000000000',
    ipAddress: '203.0.113.45',
    location: { city: 'Sydney', countryOrRegion: 'AU' },
    authenticationProtocol: 'deviceCode',
    originalTransferMethod: 'deviceCodeFlow',
    isInteractive: true,
    clientAppUsed: 'Mobile Apps and Desktop clients',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edg/131.0.0.0',
    correlationId: 'c0rr-storm2372-9981-aaaa',
    status: { errorCode: 0, failureReason: 'Other.' },
    conditionalAccessStatus: 'notApplied',
    appliedConditionalAccessPolicies: [
      {
        displayName: 'CA014-Global-AuthFlows-AllApps-AnyPlatform-BlockDeviceCode',
        result: 'reportOnlyFailure',
      },
    ],
  },
  {
    id: 'e1a90110-4b1a-4f88-9a01-000000000002',
    createdDateTime: '2026-12-18T08:42:19Z',
    userPrincipalName: 'cfo.victoria@contoso.com',
    userDisplayName: 'Victoria Vance (CFO)',
    appDisplayName: 'Microsoft Office',
    appId: 'd3590ed6-52b3-4102-aeff-aad2292ab01c',
    resourceDisplayName: 'Exchange Online',
    resourceId: '00000002-0000-0ff1-ce00-000000000000',
    ipAddress: '185.220.101.34',
    location: { city: 'Frankfurt', countryOrRegion: 'DE' },
    authenticationProtocol: 'none',
    originalTransferMethod: 'deviceCodeFlow',
    isInteractive: false,
    clientAppUsed: 'Mobile Apps and Desktop clients',
    userAgent: 'python-requests/2.32.3 TokenTacticsV2',
    correlationId: 'c0rr-storm2372-9981-aaaa',
    status: { errorCode: 0, failureReason: 'Other.' },
    conditionalAccessStatus: 'notApplied',
    appliedConditionalAccessPolicies: [
      {
        displayName: 'CA014-Global-AuthFlows-AllApps-AnyPlatform-BlockDeviceCode',
        result: 'reportOnlyFailure',
      },
    ],
  },
  {
    id: 'e1a90110-4b1a-4f88-9a01-000000000003',
    createdDateTime: '2026-12-18T07:15:04Z',
    userPrincipalName: 'mtr-boardroom-lvl12@contoso.com',
    userDisplayName: 'MTR Boardroom Level 12',
    appDisplayName: 'Microsoft Teams',
    appId: '1fec8e78-bce4-4aaf-ab1b-5451cc387264',
    resourceDisplayName: 'Device Registration Service',
    resourceId: '01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9',
    ipAddress: '203.0.113.12',
    location: { city: 'Sydney', countryOrRegion: 'AU' },
    authenticationProtocol: 'deviceCode',
    originalTransferMethod: 'deviceCodeFlow',
    isInteractive: true,
    clientAppUsed: 'Mobile Apps and Desktop clients',
    userAgent: 'TeamsRoomsAndroid/1449/1.0.96.2026',
    correlationId: 'c0rr-mtr-drs-0012-bbbb',
    status: { errorCode: 0, failureReason: 'Other.' },
    conditionalAccessStatus: 'notApplied',
    appliedConditionalAccessPolicies: [
      {
        displayName: 'CA014-Global-AuthFlows-AllApps-AnyPlatform-BlockDeviceCode',
        result: 'reportOnlyFailure',
      },
    ],
  },
  {
    id: 'e1a90110-4b1a-4f88-9a01-000000000004',
    createdDateTime: '2026-12-18T06:50:33Z',
    userPrincipalName: 'liam.devops@contoso.com',
    userDisplayName: 'Liam Chen (Cloud Platform)',
    appDisplayName: 'Microsoft Azure CLI',
    appId: '04b07795-8ddb-461a-bbee-02f9e1bf7b46',
    resourceDisplayName: 'Windows Azure Service Management API',
    resourceId: '797f4846-ba00-4fd7-ba43-dac1f8f63013',
    ipAddress: '203.0.113.88',
    location: { city: 'Melbourne', countryOrRegion: 'AU' },
    authenticationProtocol: 'deviceCode',
    originalTransferMethod: 'deviceCodeFlow',
    isInteractive: true,
    clientAppUsed: 'Mobile Apps and Desktop clients',
    userAgent: 'AZURECLI/2.67.0 azsdk-python-core/1.31.0',
    correlationId: 'c0rr-azcli-8821-cccc',
    status: {
      errorCode: 53003,
      failureReason: 'Access has been blocked by Conditional Access policies. The access policy does not allow token issuance.',
    },
    conditionalAccessStatus: 'failure',
    appliedConditionalAccessPolicies: [
      {
        displayName: 'CA014-Global-AuthFlows-AllApps-AnyPlatform-BlockDeviceCode',
        result: 'failure',
      },
    ],
  },
  {
    id: 'e1a90110-4b1a-4f88-9a01-000000000005',
    createdDateTime: '2026-12-18T05:31:50Z',
    userPrincipalName: 'priya.data@contoso.com',
    userDisplayName: 'Priya Nair (Data Engineering)',
    appDisplayName: 'Microsoft Graph Command Line Tools',
    appId: '14d82eec-204b-4c2f-b7e8-296a70dab67e',
    resourceDisplayName: 'Microsoft Graph',
    resourceId: '00000003-0000-0000-c000-000000000000',
    ipAddress: '203.0.113.91',
    location: { city: 'Sydney', countryOrRegion: 'AU' },
    authenticationProtocol: 'none',
    originalTransferMethod: 'deviceCodeFlow',
    isInteractive: false,
    clientAppUsed: 'Mobile Apps and Desktop clients',
    userAgent: 'PowerShell/7.4.6 Microsoft.Graph.Authentication/2.25.0',
    correlationId: 'c0rr-proto-track-4410-dddd',
    status: {
      errorCode: 53003,
      failureReason: 'Access has been blocked by Conditional Access policies. The access policy does not allow token issuance.',
    },
    conditionalAccessStatus: 'failure',
    appliedConditionalAccessPolicies: [
      {
        displayName: 'CA014-Global-AuthFlows-AllApps-AnyPlatform-BlockDeviceCode',
        result: 'failure',
      },
    ],
  },
  {
    id: 'e1a90110-4b1a-4f88-9a01-000000000006',
    createdDateTime: '2026-12-18T04:12:09Z',
    userPrincipalName: 'alex.avtech@contoso.com',
    userDisplayName: 'Alex Mercer (AV Technician)',
    appDisplayName: 'Microsoft Teams',
    appId: '1fec8e78-bce4-4aaf-ab1b-5451cc387264',
    resourceDisplayName: 'Device Registration Service',
    resourceId: '01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9',
    ipAddress: '203.0.113.15',
    location: { city: 'Sydney', countryOrRegion: 'AU' },
    authenticationProtocol: 'deviceCode',
    originalTransferMethod: 'deviceCodeFlow',
    isInteractive: true,
    clientAppUsed: 'Mobile Apps and Desktop clients',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)',
    correlationId: 'c0rr-wrong-acct-7712-eeee',
    status: {
      errorCode: 53003,
      failureReason: 'Access has been blocked by Conditional Access policies. The access policy does not allow token issuance.',
    },
    conditionalAccessStatus: 'failure',
    appliedConditionalAccessPolicies: [
      {
        displayName: 'CA014-Global-AuthFlows-AllApps-AnyPlatform-BlockDeviceCode',
        result: 'failure',
      },
    ],
  },
];

app.get('/api/catalog', (_req, res) => {
  const totalWorkflows = PLATFORM_DOMAINS.reduce((acc, d) => acc + d.workflows.length, 0);
  const liveWorkflows = PLATFORM_DOMAINS.reduce(
    (acc, d) => acc + d.workflows.filter((w) => w.status === 'LIVE_PILOT').length,
    0
  );
  res.json({
    platform: 'EntraOps Enterprise — Microsoft Entra ID Graphical Workflow & Runbook Hub',
    totalDomains: PLATFORM_DOMAINS.length,
    totalWorkflows,
    liveWorkflows,
    domains: PLATFORM_DOMAINS,
  });
});

app.get('/api/workflows/:id', (req, res) => {
  if (req.params.id === 'CA-AUTH-001') {
    return res.json({ status: 'LIVE_PILOT', workflow: PILOT_WORKFLOW_DEVICE_CODE });
  }
  for (const domain of PLATFORM_DOMAINS) {
    const found = domain.workflows.find((w) => w.id === req.params.id);
    if (found) {
      return res.json({
        status: 'QUEUED',
        domain: { id: domain.id, name: domain.name },
        workflow: found,
      });
    }
  }
  return res.status(404).json({ error: 'Workflow not found' });
});

app.get('/api/sample-signin-logs', (_req, res) => {
  res.json({ logs: SAMPLE_SIGNIN_LOGS });
});

app.post('/api/analyze-logs', (req, res) => {
  const rawLogs = Array.isArray(req.body?.logs) ? req.body.logs : SAMPLE_SIGNIN_LOGS;

  // Normalize either Microsoft Graph JSON export or Azure Monitor / Log Analytics SigninLogs schema
  const normalized = rawLogs.map((entry, idx) => {
    const upn = entry.userPrincipalName || entry.UserPrincipalName || entry.user || 'unknown@tenant';
    const appName = entry.appDisplayName || entry.AppDisplayName || entry.application || 'Unknown App';
    const resourceName =
      entry.resourceDisplayName || entry.ResourceDisplayName || entry.resource || 'Unknown Resource';
    const resourceId = entry.resourceId || entry.ResourceIdentity || entry.ResourceId || '';
    const authProto = (
      entry.authenticationProtocol ||
      entry.AuthenticationProtocol ||
      'none'
    ).toString();
    const origTransfer = (
      entry.originalTransferMethod ||
      entry.OriginalTransferMethod ||
      'none'
    ).toString();
    const errorCode = Number(
      entry.status?.errorCode ?? entry.ResultType ?? entry.errorCode ?? 0
    );
    const failureReason =
      entry.status?.failureReason || entry.ResultDescription || entry.failureReason || '';
    const ip = entry.ipAddress || entry.IPAddress || '0.0.0.0';
    const country =
      entry.location?.countryOrRegion ||
      entry.LocationDetails?.countryOrRegion ||
      entry.country ||
      'Unknown';
    const city = entry.location?.city || entry.LocationDetails?.city || '';
    const userAgent = entry.userAgent || entry.UserAgent || '';
    const correlationId = entry.correlationId || entry.CorrelationId || `row-${idx}`;
    const timestamp = entry.createdDateTime || entry.TimeGenerated || new Date().toISOString();
    const isInteractive =
      typeof entry.isInteractive === 'boolean'
        ? entry.isInteractive
        : entry.IsInteractive !== undefined
        ? Boolean(entry.IsInteractive)
        : true;

    const caPolicies =
      entry.appliedConditionalAccessPolicies ||
      entry.conditionalAccessPolicies ||
      (typeof entry.ConditionalAccessPolicies === 'string'
        ? (() => {
            try {
              return JSON.parse(entry.ConditionalAccessPolicies);
            } catch {
              return [];
            }
          })()
        : entry.ConditionalAccessPolicies) ||
      [];

    const reportOnlyHit = caPolicies.some(
      (p) => (p.result || '').toString().toLowerCase() === 'reportonlyfailure'
    );

    const isDeviceCodeDirect = authProto.toLowerCase() === 'devicecode';
    const isProtocolTracked = origTransfer.toLowerCase() === 'devicecodeflow';
    const isDrs = resourceId.toLowerCase() === '01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9' ||
      resourceName.toLowerCase().includes('device registration');

    return {
      id: entry.id || `evt-${idx}`,
      timestamp,
      upn,
      userDisplayName: entry.userDisplayName || entry.UserDisplayName || upn,
      appName,
      resourceName,
      resourceId,
      ip,
      country,
      city,
      userAgent,
      correlationId,
      authProto,
      origTransfer,
      errorCode,
      failureReason,
      isInteractive,
      reportOnlyHit,
      isDeviceCodeDirect,
      isProtocolTracked,
      isDrs,
    };
  });

  const relevant = normalized.filter((e) => e.isDeviceCodeDirect || e.isProtocolTracked);

  // Detect Split-IP / Split-Country CorrelationId Phishing Clusters (Storm-2372 signature)
  const byCorr = new Map();
  for (const ev of relevant) {
    if (!byCorr.has(ev.correlationId)) byCorr.set(ev.correlationId, []);
    byCorr.get(ev.correlationId).push(ev);
  }

  const phishingAlerts = [];
  for (const [corrId, group] of byCorr.entries()) {
    const ips = [...new Set(group.map((g) => g.ip))];
    const countries = [...new Set(group.map((g) => g.country))];
    const suspiciousUA = group.find((g) =>
      /python|tokentactics|roadtools|curl|go-http|powershell/i.test(g.userAgent)
    );
    if (ips.length > 1 || countries.length > 1 || suspiciousUA) {
      if (ips.length > 1 || /tokentactics|roadtools|python-requests/i.test(suspiciousUA?.userAgent || '')) {
        phishingAlerts.push({
          severity: 'CRITICAL',
          correlationId: corrId,
          upn: group[0].upn,
          appName: group[0].appName,
          ips,
          countries,
          suspiciousUserAgent: suspiciousUA?.userAgent || 'Multi-IP Token Redemption',
          recommendation:
            'Immediate Action: Revoke refresh tokens (Revoke-MgUserSignInSession), audit newly registered Entra devices for rogue PRT persistence, and enforce CA014 Block Access.',
        });
      }
    }
  }

  const drsEvents = relevant.filter((e) => e.isDrs);
  const protocolTrackedOnly = relevant.filter((e) => !e.isDeviceCodeDirect && e.isProtocolTracked);
  const blocked53003 = relevant.filter((e) => e.errorCode === 53003);
  const successful = relevant.filter((e) => e.errorCode === 0);
  const reportOnlyWouldBlock = relevant.filter((e) => e.reportOnlyHit && e.errorCode === 0);

  const recommendations = [];
  if (phishingAlerts.length > 0) {
    recommendations.push({
      type: 'CRITICAL_THREAT',
      title: `${phishingAlerts.length} Storm-2372 Split-IP / Suspicious Polling Anomaly Detected`,
      detail: `Correlation ID(s) ${phishingAlerts.map((a) => a.correlationId).join(', ')} show interactive browser login and non-interactive token redemption from mismatched IPs/User-Agents while policy was not enforced.`,
    });
  }
  if (drsEvents.length > 0) {
    const drsUsers = [...new Set(drsEvents.map((d) => d.upn))];
    recommendations.push({
      type: 'DRS_DEPENDENCY',
      title: 'Device Registration Service (01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9) Usage Detected',
      detail: `Found ${drsEvents.length} Device Code call(s) targeting DRS by [${drsUsers.join(', ')}]. Exclude App ID 01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9 in CA014 Target Resources AND place legitimate Teams Room resource accounts (never human technicians!) into SG-Entra-CA-Allow-TeamsRooms-ResourceAccounts.`,
    });
  }
  if (protocolTrackedOnly.length > 0) {
    recommendations.push({
      type: 'PROTOCOL_TRACKING',
      title: `${protocolTrackedOnly.length} Protocol-Tracked Refresh Token Event(s) Found`,
      detail:
        'Non-interactive refresh token requests failed or matched CA014 because OriginalTransferMethod == deviceCodeFlow persisted from an earlier session. Affected CLI/PowerShell users must clear token cache (az account clear / Disconnect-MgGraph) and re-authenticate interactively.',
    });
  }

  res.json({
    summary: {
      totalUploaded: normalized.length,
      deviceCodeRelevant: relevant.length,
      successfulLogins: successful.length,
      blocked53003: blocked53003.length,
      reportOnlyWouldBlock: reportOnlyWouldBlock.length,
      protocolTrackedRefreshes: protocolTrackedOnly.length,
      drsHits: drsEvents.length,
      criticalPhishingAlerts: phishingAlerts.length,
    },
    phishingAlerts,
    recommendations,
    events: relevant,
  });
});

app.post('/api/build-log-query', (req, res) => {
  const {
    days = 30,
    mode = 'all_device_code', // all_device_code | successes_only | failures_53003 | report_only_would_block | drs_check | split_ip_hunt
    upnFilter = '',
    appFilter = '',
    exportPath = 'C:\\Temp\\Entra-DeviceCode-Audit',
  } = req.body || {};

  const cleanUpn = upnFilter.trim().replace(/['"]/g, '');
  const cleanApp = appFilter.trim().replace(/['"]/g, '');

  // 1. Build Sentinel / Log Analytics KQL Query
  let kqlLines = [
    `union SigninLogs, AADNonInteractiveUserSignInLogs`,
    `| where TimeGenerated > ago(${Number(days) || 30}d)`,
    `| where AuthenticationProtocol == "deviceCode" or OriginalTransferMethod =~ "deviceCodeFlow"`,
  ];
  if (cleanUpn) kqlLines.push(`| where UserPrincipalName =~ "${cleanUpn}"`);
  if (cleanApp) kqlLines.push(`| where AppDisplayName has "${cleanApp}"`);

  if (mode === 'successes_only') {
    kqlLines.push(`| where ResultType == 0`);
  } else if (mode === 'failures_53003') {
    kqlLines.push(`| where ResultType != 0 // 53003 = Blocked by Conditional Access`);
  } else if (mode === 'drs_check') {
    kqlLines.push(
      `| where ResourceIdentity == "01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9" or ResourceDisplayName has "Device Registration"`
    );
  } else if (mode === 'report_only_would_block') {
    kqlLines.push(
      `| mv-expand CAPolicy = parse_json(ConditionalAccessPolicies)`,
      `| where tostring(CAPolicy.result) == "reportOnlyFailure"`
    );
  }

  if (mode === 'split_ip_hunt') {
    kqlLines.push(
      `| where isnotempty(CorrelationId)`,
      `| extend Country = tostring(LocationDetails.countryOrRegion)`,
      `| summarize FirstSeen=min(TimeGenerated), LastSeen=max(TimeGenerated), IPs=make_set(IPAddress, 10), Countries=make_set(Country, 10), UserAgents=make_set(UserAgent, 10), ErrorCodes=make_set(ResultType, 10) by CorrelationId, UserPrincipalName, AppDisplayName`,
      `| where array_length(IPs) > 1 or array_length(Countries) > 1`,
      `| order by FirstSeen desc`
    );
  } else {
    kqlLines.push(
      `| extend Country = tostring(LocationDetails.countryOrRegion), City = tostring(LocationDetails.city), IsDRS = (ResourceIdentity == "01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9")`,
      `| project TimeGenerated, UserPrincipalName, AppDisplayName, ResourceDisplayName, IsDRS, AuthenticationProtocol, OriginalTransferMethod, ResultType, ResultDescription, ConditionalAccessStatus, IPAddress, City, Country, UserAgent, CorrelationId`,
      `| order by TimeGenerated desc`
    );
  }

  // 2. Build Microsoft Graph /beta/auditLogs/signIns OData Filter
  const odataClauses = [
    `createdDateTime ge <ISO8601_${Number(days) || 30}d_AGO>`,
    `(authenticationProtocol eq 'deviceCode' or originalTransferMethod eq 'deviceCodeFlow')`,
  ];
  if (cleanUpn) odataClauses.push(`userPrincipalName eq '${cleanUpn}'`);
  if (cleanApp) odataClauses.push(`startswith(appDisplayName, '${cleanApp}')`);
  if (mode === 'successes_only') odataClauses.push(`status/errorCode eq 0`);
  if (mode === 'failures_53003') odataClauses.push(`status/errorCode ne 0`);
  if (mode === 'drs_check') odataClauses.push(`resourceId eq '01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9'`);

  const graphEndpoint = `GET https://graph.microsoft.com/beta/auditLogs/signIns?$filter=${odataClauses.join(' and ')}&$top=999`;

  // 3. Build Enterprise PowerShell Log Harvester & Analyzer Script
  const psFilterParts = [
    `"createdDateTime ge $StartDateIso"`,
    `"(authenticationProtocol eq 'deviceCode' or originalTransferMethod eq 'deviceCodeFlow')"`,
  ];
  if (cleanUpn) psFilterParts.push(`"userPrincipalName eq '${cleanUpn}'"`);
  if (cleanApp) psFilterParts.push(`"startswith(appDisplayName, '${cleanApp}')"`);
  if (mode === 'successes_only') psFilterParts.push(`"status/errorCode eq 0"`);
  if (mode === 'failures_53003') psFilterParts.push(`"status/errorCode ne 0"`);
  if (mode === 'drs_check') psFilterParts.push(`"resourceId eq '01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9'"`);

  const powershellHarvester = `<#
.SYNOPSIS
    Enterprise Entra ID Device Code Flow & Protocol-Tracking Sign-In Log Harvester
.DESCRIPTION
    Queries Microsoft Graph Beta Sign-In Logs (/beta/auditLogs/signIns) for BOTH:
      1) Direct Device Code logins/failures (authenticationProtocol eq 'deviceCode')
      2) Protocol-Tracked refresh token logins/blocks (originalTransferMethod eq 'deviceCodeFlow')
    Flags Storm-2372 Split-IP anomalies, AADSTS53003 blocks, Report-Only would-blocks,
    and Sept 2024+ Device Registration Service (01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9) hits.
.NOTES
    Least-Privilege Role: Reports Reader, Security Reader, or Global Reader
    Required Graph Scope: AuditLog.Read.All, Directory.Read.All
    Requires Module     : Microsoft.Graph.Authentication (uses Invoke-MgGraphRequest pagination for low memory footprint)
#>

[CmdletBinding()]
param(
    [int]$DaysBack = ${Number(days) || 30},
    [string]$OutputDirectory = "${exportPath}"
)

$ErrorActionPreference = "Stop"
if (-not (Get-Module -ListAvailable -Name Microsoft.Graph.Authentication)) {
    Write-Warning "Installing Microsoft.Graph.Authentication..."
    Install-Module Microsoft.Graph.Authentication -Scope CurrentUser -Force
}

Connect-MgGraph -Scopes "AuditLog.Read.All", "Directory.Read.All" -NoWelcome

$StartDateIso = (Get-Date).ToUniversalTime().AddDays(-$DaysBack).ToString("yyyy-MM-ddTHH:mm:ssZ")
$FilterClauses = @(
    ${psFilterParts.join(',\n    ')}
)
$ODataFilter = [System.Uri]::EscapeDataString(($FilterClauses -join " and "))

# NOTE: /beta/auditLogs/signIns is required because originalTransferMethod & authenticationProtocol
# filtering + non-interactive signInEventTypes are exposed comprehensively on the beta endpoint.
$Uri = "https://graph.microsoft.com/beta/auditLogs/signIns?\`$filter=$ODataFilter&\`$top=500"

Write-Host "[*] Querying Entra Sign-In Logs since $StartDateIso (Mode: ${mode})..." -ForegroundColor Cyan
$RawEvents = [System.Collections.Generic.List[object]]::new()
$Page = 0

while ($null -ne $Uri) {
    $Page++
    $Response = Invoke-MgGraphRequest -Method GET -Uri $Uri -OutputType PSObject
    if ($Response.value) {
        foreach ($Item in $Response.value) { $RawEvents.Add($Item) }
    }
    Write-Host "    -> Page $Page fetched ($($RawEvents.Count) matching events so far)" -ForegroundColor DarkGray
    $Uri = $Response.'@odata.nextLink'
}

$Parsed = foreach ($Evt in $RawEvents) {
    $CAPolicies = @($Evt.appliedConditionalAccessPolicies)
    $ReportOnlyFailures = @($CAPolicies | Where-Object { $_.result -eq "reportOnlyFailure" } | ForEach-Object { $_.displayName })
    $EnforcedFailures   = @($CAPolicies | Where-Object { $_.result -eq "failure" } | ForEach-Object { $_.displayName })

    [PSCustomObject]@{
        CreatedDateTime        = $Evt.createdDateTime
        UserPrincipalName      = $Evt.userPrincipalName
        UserDisplayName        = $Evt.userDisplayName
        AppDisplayName         = $Evt.appDisplayName
        AppId                  = $Evt.appId
        ResourceDisplayName    = $Evt.resourceDisplayName
        ResourceId             = $Evt.resourceId
        IsDRS_01cb2876         = ($Evt.resourceId -eq "01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9")
        IsInteractive          = $Evt.isInteractive
        AuthenticationProtocol = $Evt.authenticationProtocol
        OriginalTransferMethod = $Evt.originalTransferMethod
        ErrorCode              = $Evt.status.errorCode
        Outcome                = if ($Evt.status.errorCode -eq 0) { "SUCCESS" } elseif ($Evt.status.errorCode -eq 53003) { "BLOCKED_CA_53003" } else { "FAILED_$($Evt.status.errorCode)" }
        FailureReason          = $Evt.status.failureReason
        CAStatus               = $Evt.conditionalAccessStatus
        ReportOnlyWouldBlock   = ($ReportOnlyFailures -join "; ")
        BlockingCAPolicies     = ($EnforcedFailures -join "; ")
        IPAddress              = $Evt.ipAddress
        City                   = $Evt.location.city
        Country                = $Evt.location.countryOrRegion
        UserAgent              = $Evt.userAgent
        CorrelationId          = $Evt.correlationId
    }
}${
    mode === 'report_only_would_block'
      ? `\n\n$Parsed = @($Parsed | Where-Object { -not [string]::IsNullOrWhiteSpace($_.ReportOnlyWouldBlock) })`
      : ''
  }

New-Item -ItemType Directory -Path $OutputDirectory -Force | Out-Null
$Stamp    = (Get-Date).ToString("yyyyMMdd-HHmmss")
$CsvPath  = Join-Path $OutputDirectory "Entra-DeviceCode-SignIns-$Stamp.csv"
$JsonPath = Join-Path $OutputDirectory "Entra-DeviceCode-SignIns-$Stamp.json"

$Parsed | Export-Csv -Path $CsvPath -NoTypeInformation -Encoding UTF8
$RawEvents | ConvertTo-Json -Depth 10 | Set-Content -Path $JsonPath -Encoding UTF8

Write-Host "\`n================ ENTRA DEVICE CODE EXECUTIVE SUMMARY ================" -ForegroundColor Green
Write-Host ("Total Device Code / Protocol-Tracked Events : {0}" -f $Parsed.Count)
Write-Host ("  - Successful Token Issuances (Code 0)     : {0}" -f @($Parsed | Where-Object ErrorCode -eq 0).Count) -ForegroundColor Yellow
Write-Host ("  - Blocked by Conditional Access (53003)   : {0}" -f @($Parsed | Where-Object ErrorCode -eq 53003).Count) -ForegroundColor Cyan
Write-Host ("  - Report-Only Would-Block Hits            : {0}" -f @($Parsed | Where-Object { $_.ReportOnlyWouldBlock }).Count) -ForegroundColor Magenta
Write-Host ("  - Device Registration Service (01cb2876)  : {0}" -f @($Parsed | Where-Object IsDRS_01cb2876).Count) -ForegroundColor DarkYellow

# Detect Split-IP CorrelationId Phishing Anomalies (Storm-2372 Check)
$SplitIpClusters = @($Parsed | Group-Object CorrelationId | Where-Object {
    ($_.Group | Select-Object -ExpandProperty IPAddress -Unique).Count -gt 1
})
if ($SplitIpClusters.Count -gt 0) {
    Write-Host ("  [!] CRITICAL: {0} CorrelationId(s) show Split-IP Token Redemption (Potential Device Code Phishing!)" -f $SplitIpClusters.Count) -ForegroundColor Red
    $SplitIpClusters | ForEach-Object {
        $Ips = ($_.Group | Select-Object -ExpandProperty IPAddress -Unique) -join ", "
        Write-Host ("      -> CorrelationId: {0} | User: {1} | IPs: [{2}]" -f $_.Name, $_.Group[0].UserPrincipalName, $Ips) -ForegroundColor Red
    }
}

Write-Host "\`n[+] Exported CSV : $CsvPath" -ForegroundColor Green
Write-Host "[+] Exported JSON: $JsonPath (Upload directly into EntraOps Sign-In Log Analyzer UI!)" -ForegroundColor Green`;

  res.json({
    kql: kqlLines.join('\n'),
    graphEndpoint,
    powershellHarvester,
  });
});

app.post('/api/generate-pac', (req, res) => {
  const {
    policyName = 'CA014-Global-AuthFlows-AllApps-AnyPlatform-BlockDeviceCode',
    state = 'enabledForReportingButNotEnforced',
    breakGlassGroupId = '11111111-2222-3333-4444-555555555555',
    teamsRoomsGroupId = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
    includeTeamsExclusion = true,
    excludeDrs = true,
    includeAuthTransfer = false,
    enableDualPolicyLocationFence = true,
    trustedLocationId = '99999999-8888-7777-6666-555555555555',
  } = req.body || {};

  const excludeGroups = [breakGlassGroupId];
  if (includeTeamsExclusion && teamsRoomsGroupId.trim()) {
    excludeGroups.push(teamsRoomsGroupId.trim());
  }

  const excludeApps = excludeDrs ? ['01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9'] : [];
  const transferMethods = includeAuthTransfer
    ? 'deviceCodeFlow,authenticationTransfer'
    : 'deviceCodeFlow';

  const primaryGraphPayload = {
    displayName: policyName,
    state,
    conditions: {
      users: {
        includeUsers: ['All'],
        excludeGroups,
      },
      applications: {
        includeApplications: ['All'],
        excludeApplications: excludeApps,
      },
      authenticationFlows: {
        transferMethods,
      },
    },
    grantControls: {
      operator: 'OR',
      builtInControls: ['block'],
    },
  };

  const companionGraphPayload =
    enableDualPolicyLocationFence && includeTeamsExclusion
      ? {
          displayName: 'CA015-Scoped-DeviceCodeExceptions-OutsideCorpIPs-Block',
          state,
          conditions: {
            users: {
              includeGroups: [teamsRoomsGroupId.trim()],
              excludeGroups: [breakGlassGroupId],
            },
            applications: {
              includeApplications: ['All'],
              excludeApplications: excludeApps,
            },
            locations: {
              includeLocations: ['All'],
              excludeLocations: [trustedLocationId],
            },
            authenticationFlows: {
              transferMethods: 'deviceCodeFlow',
            },
          },
          grantControls: {
            operator: 'OR',
            builtInControls: ['block'],
          },
        }
      : null;

  const graphJson = JSON.stringify(
    companionGraphPayload
      ? {
          primaryPolicy: primaryGraphPayload,
          companionLocationFencePolicy: companionGraphPayload,
        }
      : primaryGraphPayload,
    null,
    2
  );

  const psExcludeGroups = excludeGroups.map((g) => `"${g}"`).join(', ');
  const psExcludeApps = excludeApps.length ? `@("${excludeApps.join('", "')}")` : '@()';

  const powershell = `# Requires -Modules Microsoft.Graph.Identity.SignIns
# Least-Privilege Role: Conditional Access Administrator
Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess", "Application.Read.All" -NoWelcome

$PrimaryParams = @{
    DisplayName = "${policyName}"
    State       = "${state}"
    Conditions  = @{
        Users = @{
            IncludeUsers  = @("All")
            ExcludeGroups = @(${psExcludeGroups})
        }
        Applications = @{
            IncludeApplications = @("All")
            ExcludeApplications = ${psExcludeApps}
        }
        AuthenticationFlows = @{
            TransferMethods = "${transferMethods}"
        }
    }
    GrantControls = @{
        Operator        = "OR"
        BuiltInControls = @("block")
    }
}

$CreatedPrimary = New-MgIdentityConditionalAccessPolicy -BodyParameter $PrimaryParams
Write-Host "[+] Deployed Primary CA Policy: $($CreatedPrimary.DisplayName) [$($CreatedPrimary.Id)]" -ForegroundColor Green
${
  companionGraphPayload
    ? `
# Companion Dual-Policy: Fence Excluded Resource/JIT Accounts strictly to Trusted Corporate Named IPs
$CompanionParams = @{
    DisplayName = "CA015-Scoped-DeviceCodeExceptions-OutsideCorpIPs-Block"
    State       = "${state}"
    Conditions  = @{
        Users = @{
            IncludeGroups = @("${teamsRoomsGroupId.trim()}")
            ExcludeGroups = @("${breakGlassGroupId}")
        }
        Applications = @{
            IncludeApplications = @("All")
            ExcludeApplications = ${psExcludeApps}
        }
        Locations = @{
            IncludeLocations = @("All")
            ExcludeLocations = @("${trustedLocationId}")
        }
        AuthenticationFlows = @{
            TransferMethods = "deviceCodeFlow"
        }
    }
    GrantControls = @{
        Operator        = "OR"
        BuiltInControls = @("block")
    }
}

$CreatedCompanion = New-MgIdentityConditionalAccessPolicy -BodyParameter $CompanionParams
Write-Host "[+] Deployed Companion Location-Fence Policy: $($CreatedCompanion.DisplayName) [$($CreatedCompanion.Id)]" -ForegroundColor Cyan`
    : ''
}`;

  const tfTransferList = includeAuthTransfer
    ? '["deviceCodeFlow", "authenticationTransfer"]'
    : '["deviceCodeFlow"]';

  const terraform = `# Provider: hashicorp/azuread >= 3.0.0
terraform {
  required_providers {
    azuread = {
      source  = "hashicorp/azuread"
      version = ">= 3.0.0"
    }
  }
}

resource "azuread_conditional_access_policy" "ca014_block_device_code" {
  display_name = "${policyName}"
  state        = "${state}"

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
      transfer_methods = ${tfTransferList}
    }
  }

  grant_controls {
    operator          = "OR"
    built_in_controls = ["block"]
  }
}
${
  companionGraphPayload
    ? `
resource "azuread_conditional_access_policy" "ca015_fence_device_code_exceptions" {
  display_name = "CA015-Scoped-DeviceCodeExceptions-OutsideCorpIPs-Block"
  state        = "${state}"

  conditions {
    client_app_types = ["all"]

    users {
      included_groups = ["${teamsRoomsGroupId.trim()}"]
      excluded_groups = ["${breakGlassGroupId}"]
    }

    applications {
      included_applications = ["All"]
      excluded_applications = [${excludeApps.map((a) => `"${a}"`).join(', ')}]
    }

    locations {
      included_locations = ["All"]
      excluded_locations = ["${trustedLocationId}"]
    }

    authentication_flows {
      transfer_methods = ["deviceCodeFlow"]
    }
  }

  grant_controls {
    operator          = "OR"
    built_in_controls = ["block"]
  }
}`
    : ''
}`;

  res.json({ graphJson, powershell, terraform });
});

app.post('/api/simulate', (req, res) => {
  const {
    persona = 'standard_user_phished',
    excludeDrs = true,
    dualPolicyLocationFence = true,
    policyState = 'enabled',
  } = req.body || {};

  const scenarios = {
    standard_user_phished: {
      actor: 'Standard Employee (Victim of Storm-2372 Teams Phish)',
      authMethod: 'FIDO2 Passkey at genuine https://microsoft.com/devicelogin',
      resource: 'Microsoft Office / Graph (00000003-0000-0000-c000-000000000000)',
      network: 'Corporate Laptop Browser + External Attacker Polling VPS (185.220.x.x)',
      phase1Signals: [
        'User Scope: Matched (Included in All Users, not in Break-Glass or MTR Group)',
        'Target Resource: Matched (All resources)',
        'Authentication Flow Signal: deviceCodeFlow == TRUE (Protocol-Tracked Session Stamped)',
        'FIDO2 Passkey Claim: Satisfied on Browser Leg — BUT Grant Control is BLOCK',
      ],
      matchedPolicy: 'CA014-Global-AuthFlows-AllApps-AnyPlatform-BlockDeviceCode',
      outcome:
        policyState === 'enabled'
          ? 'BLOCKED (AADSTS53003)'
          : 'REPORT-ONLY FAILURE (Token Issued — Cutover Needed!)',
      isSafe: policyState === 'enabled',
      detail:
        policyState === 'enabled'
          ? 'Even though the victim completed real FIDO2 MFA on microsoft.com/devicelogin, CA014 intercepts token issuance at Phase 2 Enforcement with AADSTS53003. Attacker polling receives authorization_pending / expired_token.'
          : 'WARNING: Policy is still in Report-only mode! Sign-in log records "Report-only: Failure", allowing the attacker to harvest the token until you switch Enable policy to On.',
    },
    teams_room_drs_corp: {
      actor: 'mtr-confroom-4b@contoso.com (In SG-Entra-CA-Allow-TeamsRooms-ResourceAccounts)',
      authMethod: 'Device Code Pairing onto Device Registration Service (01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9)',
      resource: 'Device Registration Service (01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9)',
      network: 'Corporate Trusted Named Location (203.0.113.0/24)',
      phase1Signals: [
        'CA014 User Scope: Excluded via SG-Entra-CA-Allow-TeamsRooms-ResourceAccounts',
        `CA014/CA015 Target Resource DRS Exclusion: ${
          excludeDrs ? 'Excluded (01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9)' : 'NOT EXCLUDED (Included in All Resources)'
        }`,
        `CA015 Location Fence: ${
          dualPolicyLocationFence ? 'Excluded (Trusted Corporate Egress IP Matched)' : 'Not Deployed'
        }`,
      ],
      matchedPolicy: 'None (Cleanly Exempted on Corporate Network)',
      outcome: 'ALLOWED (MTR Provisioned Cleanly)',
      isSafe: true,
      detail:
        'Dedicated Teams Room resource account is exempted from CA014 and passes CA015 because pairing occurs inside Trusted Corporate Named IPs.',
    },
    teams_room_phished_external: {
      actor: 'mtr-confroom-4b@contoso.com (Resource Account Compromised / Polled Externally)',
      authMethod: 'Device Code Flow polled from Untrusted External IP (91.214.x.x)',
      resource: 'Microsoft Teams / Exchange Online',
      network: 'Untrusted External ASN (Outside Corporate Named Locations)',
      phase1Signals: [
        'CA014 User Scope: Excluded via SG-Entra-CA-Allow-TeamsRooms-ResourceAccounts',
        `CA015 Companion Location Fence: ${
          dualPolicyLocationFence
            ? 'MATCHED (User in Exception Group + Location NOT in Trusted Corporate IPs)'
            : 'NOT CONFIGURED (Single-Policy Gap!)'
        }`,
      ],
      matchedPolicy: dualPolicyLocationFence
        ? 'CA015-Scoped-DeviceCodeExceptions-OutsideCorpIPs-Block'
        : 'NONE — Bypassed Single Policy!',
      outcome:
        dualPolicyLocationFence && policyState === 'enabled'
          ? 'BLOCKED BY CA015 (AADSTS53003)'
          : 'ALLOWED (EXPOSURE — Enable Dual-Policy Location Fence!)',
      isSafe: dualPolicyLocationFence && policyState === 'enabled',
      detail: dualPolicyLocationFence
        ? 'Dual-Policy Zero Trust Architecture worked! Even though the account is in the Device Code exception group, CA015 blocked external non-corporate IP redemption.'
        : 'Without Companion Policy CA015, any account in your exclusion group can be phished via Device Code from anywhere on the internet.',
    },
    it_tech_personal_account_mtr: {
      actor: 'alex.admin@contoso.com (AV Technician using personal admin account instead of Room Account)',
      authMethod: 'Device Code Pairing onto Device Registration Service',
      resource: 'Device Registration Service (01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9)',
      network: 'Corporate Trusted Named Location',
      phase1Signals: [
        'CA014 User Scope: MATCHED (Human IT Admins are purposefully NOT in SG-TeamsRooms-ResourceAccounts)',
        `Target Resource: ${
          excludeDrs
            ? 'DRS Excluded — Step 1 DRS succeeds, Step 2 Teams/Exchange sign-in BLOCKED by CA014'
            : 'DRS Included — Immediate Block on Step 1 DRS'
        }`,
      ],
      matchedPolicy: 'CA014-Global-AuthFlows-AllApps-AnyPlatform-BlockDeviceCode',
      outcome:
        policyState === 'enabled' ? 'BLOCKED (AADSTS53003 — Wrong Account Used)' : 'REPORT-ONLY FAILURE',
      isSafe: true,
      detail:
        'Common field troubleshooting ticket: AV technicians must enter the Teams Room RESOURCE ACCOUNT credentials at microsoft.com/devicelogin, never their own admin UPN.',
    },
    protocol_tracking_refresh: {
      actor: 'dev.user@contoso.com (Session bootstrapped earlier via Device Code, now doing silent Refresh Token exchange)',
      authMethod: 'Standard OAuth2 Refresh Token Grant (Original transfer method = Device code flow)',
      resource: 'Exchange Online (00000002-0000-0ff1-ce00-000000000000)',
      network: 'Corporate Workstation',
      phase1Signals: [
        'Current Grant Type: refresh_token (Non-Interactive)',
        'Entra Protocol Tracking Flag: OriginalTransferMethod == "deviceCodeFlow" (Inherited from initial bootstrap!)',
        'CA014 Condition Match: Authentication Flows == MATCHED via Protocol Tracking',
      ],
      matchedPolicy: 'CA014-Global-AuthFlows-AllApps-AnyPlatform-BlockDeviceCode',
      outcome: policyState === 'enabled' ? 'BLOCKED ON REFRESH (AADSTS53003)' : 'REPORT-ONLY FAILURE',
      isSafe: policyState === 'enabled',
      detail:
        'Demonstrates Microsoft Entra Protocol Tracking: even non-device-code refresh requests fail with 53003 until the user clears cached tokens (az account clear / full sign-out) and authenticates interactively via WAM/browser.',
    },
    break_glass_recovery: {
      actor: 'bg-tier0-emergency01@contoso.onmicrosoft.com (Break-Glass Account)',
      authMethod: 'Any Flow (Emergency Tenant Recovery)',
      resource: 'Microsoft Entra Admin Center / Azure Resource Manager',
      network: 'Emergency Recovery Workstation',
      phase1Signals: [
        'CA014 User Scope: Explicitly Excluded via SG-Tier0-BreakGlass-Accounts',
        'CA015 User Scope: Explicitly Excluded via SG-Tier0-BreakGlass-Accounts',
        'Azure Monitor / Sentinel Rule: High-Severity P1 Page Triggered on Break-Glass Sign-In',
      ],
      matchedPolicy: 'None (Tier-0 Emergency Exclusion Guardrail)',
      outcome: 'ALLOWED + SOC P1 ALERT FIRED',
      isSafe: true,
      detail:
        'Break-glass accounts remain excluded from all Conditional Access policies to prevent administrative deadlock, compensated by 24-char random FIDO2 hardware credentials and instant Sentinel alerting.',
    },
  };

  res.json(scenarios[persona] || scenarios.standard_user_phished);
});

const distPath = path.join(ROOT_DIR, 'dist');
app.use(express.static(distPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/screenshots')) return next();
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) res.status(200).send('EntraOps API Server Running on :3178 — Use Vite UI on :5178 during dev.');
  });
});

const PORT = process.env.PORT || 3178;
app.listen(PORT, () => {
  console.log(`EntraOps Enterprise API Server listening on http://localhost:${PORT}`);
});
