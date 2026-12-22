import { CONDITIONAL_ACCESS_WORKFLOWS } from './workflowsConditionalAccess.js';
import { APPS_DEEP_WORKFLOWS } from './workflowsAppsDeep.js';
import { EXTERNAL_DEEP_WORKFLOWS } from './workflowsExternalDeep.js';
import { GROUPS_AND_DEVICES_DEEP_WORKFLOWS } from './workflowsGroupsAndDevicesDeep.js';
import { RISK_PIM_AUDIT_SCORE_DEEP_WORKFLOWS } from './workflowsRiskPimAuditScoreDeep.js';
import { ORIGINAL_SUGGESTED_WORKFLOWS } from './workflowsOriginalDomains.js';
import { EXTRA_DEEP_WORKFLOWS } from './workflowsHybridGovAuthDeep.js';
import { EXPANSION_SECURITY_WORKFLOWS } from './workflowsExpansionSecurity.js';
import { EXPANSION_IDENTITY_WORKFLOWS } from './workflowsExpansionIdentity.js';
import { EXPANSION_GOVERNANCE_WORKFLOWS } from './workflowsExpansionGovernance.js';
import { ADOBE_SCIM_WORKFLOWS } from './workflowsAdobeScim.js';
import { RISK_TRIAGE_WORKFLOWS } from './workflowsRiskTriage.js';
import { CA_BEGINNER_WORKFLOWS } from './workflowsCaBeginner.js';
import { THEORY_BY_WORKFLOW } from './theory/index.js';
import { INSIGHTS_BY_WORKFLOW } from './communityInsights.js';
import { LATEST_SCENARIOS_BY_WORKFLOW } from './latestScenarios/index.js';

export const DOMAIN_DEFINITIONS = [
  // BEGINNER TRACK (start here)
  { id: 'ca-basics', name: 'Conditional Access for Beginners', icon: 'GraduationCap', tier: 'PRIMARY' },

  // PRIMARY DOMAINS (Ordered strictly by enterprise admin priority)
  { id: 'conditional-access', name: 'Conditional Access Policies', icon: 'ShieldAlert', tier: 'PRIMARY' },
  { id: 'risky-users', name: 'Risky Users & Identity Protection', icon: 'Radar', tier: 'PRIMARY' },
  { id: 'external-b2b', name: 'External Users & Cross-Tenant Sync', icon: 'GlobeLock', tier: 'PRIMARY' },
  { id: 'apps-oauth', name: 'App Registrations & Enterprise Apps', icon: 'Boxes', tier: 'PRIMARY' },
  { id: 'groups-licensing', name: 'Dynamic Groups & Group Licensing', icon: 'Users', tier: 'PRIMARY' },
  { id: 'devices-lifecycle', name: 'Devices & Duplicate Devices', icon: 'Laptop', tier: 'PRIMARY' },
  { id: 'pim-jit', name: 'PIM & Just-In-Time (JIT)', icon: 'KeyRound', tier: 'PRIMARY' },
  { id: 'audit-logs', name: 'Audit Logs & Change Forensics', icon: 'FileSearch', tier: 'PRIMARY' },
  { id: 'secure-score', name: 'Identity Secure Score', icon: 'BarChart3', tier: 'PRIMARY' },

  // ADDITIONAL SUPPORTING DOMAINS
  { id: 'auth-passwordless', name: 'MFA Migration, TAP & Passkeys', icon: 'Fingerprint', tier: 'ADDITIONAL' },
  { id: 'hybrid-sync', name: 'Hybrid Sync & Kerberos Trust', icon: 'Network', tier: 'ADDITIONAL' },
  { id: 'governance-jml', name: 'JML Lifecycle & Access Reviews', icon: 'UserCheck', tier: 'ADDITIONAL' },
];

export const RAW_WORKFLOWS = [
  ...CONDITIONAL_ACCESS_WORKFLOWS,
  ...APPS_DEEP_WORKFLOWS,
  ...EXTERNAL_DEEP_WORKFLOWS,
  ...GROUPS_AND_DEVICES_DEEP_WORKFLOWS,
  ...RISK_PIM_AUDIT_SCORE_DEEP_WORKFLOWS,
  ...ORIGINAL_SUGGESTED_WORKFLOWS,
  ...EXTRA_DEEP_WORKFLOWS,
  ...EXPANSION_SECURITY_WORKFLOWS,
  ...EXPANSION_IDENTITY_WORKFLOWS,
  ...EXPANSION_GOVERNANCE_WORKFLOWS,
  ...ADOBE_SCIM_WORKFLOWS,
  ...RISK_TRIAGE_WORKFLOWS,
  ...CA_BEGINNER_WORKFLOWS,
];

function deduplicateAndOrderWorkflows(items, domains) {
  const seen = new Set();
  const unique = [];
  for (const item of items) {
    if (!item || !item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    unique.push(item);
  }

  const domainOrder = new Map(domains.map((d, idx) => [d.id, idx]));
  return unique.sort((a, b) => {
    const rankA = domainOrder.get(a.domainId) ?? 999;
    const rankB = domainOrder.get(b.domainId) ?? 999;
    if (rankA !== rankB) return rankA - rankB;
    return a.id.localeCompare(b.id, undefined, { numeric: true });
  });
}

function attachTheory(items, theoryMap) {
  return items.map((item) => {
    const extra = theoryMap[item.id] || {};
    return {
      ...item,
      deepTheory: extra.theory || (item.theory && !Array.isArray(item.theory) ? item.theory : undefined),
      enterpriseScenarios: [
        ...(LATEST_SCENARIOS_BY_WORKFLOW[item.id] || []),
        ...(item.enterpriseScenarios || extra.enterpriseScenarios || []),
      ],
      communityInsights: INSIGHTS_BY_WORKFLOW[item.id],
    };
  });
}

export const ALL_WORKFLOWS = attachTheory(
  deduplicateAndOrderWorkflows(RAW_WORKFLOWS, DOMAIN_DEFINITIONS),
  THEORY_BY_WORKFLOW
);

export const SAMPLE_SIGNIN_LOGS = [
  {
    id: 'evt-1',
    createdDateTime: '2026-12-18T08:42:11Z',
    userPrincipalName: 'cfo.victoria@contoso.com',
    appDisplayName: 'Microsoft Office',
    resourceDisplayName: 'Microsoft Graph',
    resourceId: '00000003-0000-0000-c000-000000000000',
    ipAddress: '203.0.113.45',
    location: { city: 'Sydney', countryOrRegion: 'AU' },
    authenticationProtocol: 'deviceCode',
    originalTransferMethod: 'deviceCodeFlow',
    isInteractive: true,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edg/131.0.0.0',
    correlationId: 'c0rr-storm2372-9981',
    status: { errorCode: 0 },
  },
  {
    id: 'evt-2',
    createdDateTime: '2026-12-18T08:42:19Z',
    userPrincipalName: 'cfo.victoria@contoso.com',
    appDisplayName: 'Microsoft Office',
    resourceDisplayName: 'Exchange Online',
    resourceId: '00000002-0000-0ff1-ce00-000000000000',
    ipAddress: '185.220.101.34',
    location: { city: 'Frankfurt', countryOrRegion: 'DE' },
    authenticationProtocol: 'none',
    originalTransferMethod: 'deviceCodeFlow',
    isInteractive: false,
    userAgent: 'python-requests/2.32.3 TokenTacticsV2',
    correlationId: 'c0rr-storm2372-9981',
    status: { errorCode: 0 },
  },
  {
    id: 'evt-3',
    createdDateTime: '2026-12-18T07:15:04Z',
    userPrincipalName: 'mtr-boardroom-lvl12@contoso.com',
    appDisplayName: 'Microsoft Teams',
    resourceDisplayName: 'Device Registration Service',
    resourceId: '01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9',
    ipAddress: '203.0.113.12',
    location: { city: 'Sydney', countryOrRegion: 'AU' },
    authenticationProtocol: 'deviceCode',
    originalTransferMethod: 'deviceCodeFlow',
    isInteractive: true,
    userAgent: 'TeamsRoomsAndroid/1449/1.0.96.2026',
    correlationId: 'c0rr-mtr-drs-0012',
    status: { errorCode: 0 },
  },
  {
    id: 'evt-4',
    createdDateTime: '2026-12-18T06:50:33Z',
    userPrincipalName: 'liam.devops@contoso.com',
    appDisplayName: 'Microsoft Azure CLI',
    resourceDisplayName: 'Azure Resource Manager',
    resourceId: '797f4846-ba00-4fd7-ba43-dac1f8f63013',
    ipAddress: '203.0.113.88',
    location: { city: 'Melbourne', countryOrRegion: 'AU' },
    authenticationProtocol: 'deviceCode',
    originalTransferMethod: 'deviceCodeFlow',
    isInteractive: true,
    userAgent: 'AZURECLI/2.67.0',
    correlationId: 'c0rr-azcli-8821',
    status: { errorCode: 53003 },
  },
  {
    id: 'evt-5',
    createdDateTime: '2026-12-18T05:31:50Z',
    userPrincipalName: 'mtr-confroom-3a@contoso.com',
    appDisplayName: 'Microsoft Teams',
    resourceDisplayName: 'Exchange Online',
    resourceId: '00000002-0000-0ff1-ce00-000000000000',
    ipAddress: '203.0.113.14',
    location: { city: 'Sydney', countryOrRegion: 'AU' },
    authenticationProtocol: 'none',
    originalTransferMethod: 'deviceCodeFlow',
    isInteractive: false,
    userAgent: 'TeamsRoomsWindows/5.2.110',
    correlationId: 'c0rr-proto-track-4410',
    status: { errorCode: 53003 },
  },
];

export function analyzeSignInLogsClient(rawLogs = SAMPLE_SIGNIN_LOGS) {
  const normalized = rawLogs.map((entry, idx) => {
    const upn = entry.userPrincipalName || entry.UserPrincipalName || 'unknown@tenant';
    const appName = entry.appDisplayName || entry.AppDisplayName || 'Unknown App';
    const resourceName = entry.resourceDisplayName || entry.ResourceDisplayName || 'Unknown Resource';
    const resourceId = entry.resourceId || entry.ResourceIdentity || '';
    const authProto = String(entry.authenticationProtocol || entry.AuthenticationProtocol || 'none');
    const origTransfer = String(entry.originalTransferMethod || entry.OriginalTransferMethod || 'none');
    const errorCode = Number(entry.status?.errorCode ?? entry.ResultType ?? entry.errorCode ?? 0);
    const ip = entry.ipAddress || entry.IPAddress || '0.0.0.0';
    const country = entry.location?.countryOrRegion || entry.LocationDetails?.countryOrRegion || 'Unknown';
    const userAgent = entry.userAgent || entry.UserAgent || '';
    const correlationId = entry.correlationId || entry.CorrelationId || `row-${idx}`;
    const isDeviceCodeDirect = authProto.toLowerCase() === 'devicecode';
    const isProtocolTracked = origTransfer.toLowerCase() === 'devicecodeflow';
    const isDrs =
      resourceId.toLowerCase() === '01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9' ||
      resourceName.toLowerCase().includes('device registration');

    return {
      id: entry.id || `evt-${idx}`,
      upn,
      appName,
      resourceName,
      ip,
      country,
      userAgent,
      correlationId,
      errorCode,
      isDeviceCodeDirect,
      isProtocolTracked,
      isDrs,
    };
  });

  const byCorr = new Map();
  for (const ev of normalized) {
    if (!byCorr.has(ev.correlationId)) byCorr.set(ev.correlationId, []);
    byCorr.get(ev.correlationId).push(ev);
  }

  const phishingAlerts = [];
  for (const [corrId, group] of byCorr.entries()) {
    const ips = [...new Set(group.map((g) => g.ip))];
    const suspiciousUA = group.find((g) => /tokentactics|roadtools|python-requests|curl/i.test(g.userAgent));
    if (ips.length > 1 || suspiciousUA) {
      phishingAlerts.push({
        correlationId: corrId,
        upn: group[0].upn,
        ips,
        suspiciousUserAgent: suspiciousUA?.userAgent || 'Multi-IP Token Redemption',
      });
    }
  }

  return { phishingAlerts, events: normalized };
}
