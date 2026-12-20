// Policy Simulator: a simplified model of how Conditional Access combines the common policies
// in the "Conditional Access for Beginners" track. It teaches the logic; it is not a copy of the
// real engine (the What If tool in Entra ID is the real check).
//
// How Conditional Access combines policies (Microsoft Learn, "What is Conditional Access"):
// 1. Every enabled policy whose conditions match the sign-in applies.
// 2. If any policy that applies says Block, access is blocked.
// 3. Otherwise every grant requirement of every applied policy must be met.
// 4. If no policy applies, nothing extra is asked (password only).

export const SIM_FIELDS = [
  {
    id: 'userType', label: 'Who is signing in?',
    options: [
      { v: 'member', label: 'Staff member' },
      { v: 'admin', label: 'Admin (privileged role)' },
      { v: 'guest', label: 'Guest from another company' },
    ],
  },
  {
    id: 'action', label: 'What are they opening?',
    options: [
      { v: 'office365', label: 'Outlook, Teams, SharePoint' },
      { v: 'adminPortals', label: 'Microsoft admin portals' },
      { v: 'azureManagement', label: 'Azure portal or Azure CLI' },
      { v: 'registerSecurityInfo', label: 'Registering MFA methods' },
      { v: 'registerDevice', label: 'Registering or joining a device' },
    ],
  },
  {
    id: 'device', label: 'Which device?',
    options: [
      { v: 'compliant', label: 'Work device, compliant in Intune' },
      { v: 'hybrid', label: 'Hybrid joined work PC' },
      { v: 'unmanaged', label: 'Personal or unknown device' },
    ],
  },
  {
    id: 'platform', label: 'Device platform',
    options: [
      { v: 'windows', label: 'Windows' },
      { v: 'macos', label: 'macOS' },
      { v: 'ios', label: 'iPhone or iPad' },
      { v: 'android', label: 'Android' },
      { v: 'linux', label: 'Linux' },
      { v: 'unknown', label: 'Unknown (spoofed or odd browser)' },
    ],
  },
  {
    id: 'client', label: 'Type of app',
    options: [
      { v: 'browser', label: 'Web browser' },
      { v: 'modern', label: 'Desktop or mobile app' },
      { v: 'legacy', label: 'Old protocol (IMAP, POP, SMTP basic)' },
    ],
  },
  {
    id: 'location', label: 'Where from?',
    options: [
      { v: 'office', label: 'Office network (trusted location)' },
      { v: 'home', label: 'Home internet in Australia' },
      { v: 'travel', label: 'Overseas, allowed country' },
      { v: 'blocked', label: 'A country you block' },
    ],
  },
  {
    id: 'signInRisk', label: 'Sign-in risk',
    options: [
      { v: 'none', label: 'None' },
      { v: 'low', label: 'Low' },
      { v: 'medium', label: 'Medium' },
      { v: 'high', label: 'High' },
    ],
  },
  {
    id: 'userRisk', label: 'User risk',
    options: [
      { v: 'none', label: 'None' },
      { v: 'low', label: 'Low' },
      { v: 'medium', label: 'Medium' },
      { v: 'high', label: 'High' },
    ],
  },
  {
    id: 'mfa', label: 'What can the user do for MFA?',
    options: [
      { v: 'none', label: 'Nothing (no method, or says no)' },
      { v: 'push', label: 'Authenticator push or code' },
      { v: 'tap', label: 'Temporary Access Pass (new starters)' },
      { v: 'phishres', label: 'Passkey or Windows Hello' },
    ],
  },
];

export const SIM_DEFAULT = {
  userType: 'member', action: 'office365', device: 'unmanaged', platform: 'windows', client: 'browser',
  location: 'home', signInRisk: 'none', userRisk: 'none', mfa: 'push',
};

export const SIM_PRESETS = [
  { id: 'office-day', label: 'Normal day at the office', state: { userType: 'member', action: 'office365', device: 'compliant', platform: 'windows', client: 'modern', location: 'office', signInRisk: 'none', userRisk: 'none', mfa: 'push' } },
  { id: 'attacker', label: 'Attacker with a stolen password', state: { userType: 'member', action: 'office365', device: 'unmanaged', platform: 'windows', client: 'browser', location: 'travel', signInRisk: 'medium', userRisk: 'none', mfa: 'none' } },
  { id: 'admin-push', label: 'Admin with only push MFA', state: { userType: 'admin', action: 'adminPortals', device: 'compliant', platform: 'windows', client: 'browser', location: 'office', signInRisk: 'none', userRisk: 'none', mfa: 'push' } },
  { id: 'old-app', label: 'Old copier sending email', state: { userType: 'member', action: 'office365', device: 'unmanaged', platform: 'unknown', client: 'legacy', location: 'office', signInRisk: 'none', userRisk: 'none', mfa: 'none' } },
  { id: 'phone-browser', label: 'Personal laptop in a browser', state: { userType: 'member', action: 'office365', device: 'unmanaged', platform: 'macos', client: 'browser', location: 'home', signInRisk: 'none', userRisk: 'none', mfa: 'push' } },
  { id: 'new-starter', label: 'New starter registering MFA at home', state: { userType: 'member', action: 'registerSecurityInfo', device: 'unmanaged', platform: 'windows', client: 'browser', location: 'home', signInRisk: 'none', userRisk: 'none', mfa: 'tap' } },
  { id: 'high-user-risk', label: 'User with leaked credentials', state: { userType: 'member', action: 'office365', device: 'compliant', platform: 'windows', client: 'modern', location: 'home', signInRisk: 'none', userRisk: 'high', mfa: 'push' } },
];

const isResourceApp = (s) => ['office365', 'adminPortals', 'azureManagement'].includes(s.action);
const atLeast = (level, min) => ['none', 'low', 'medium', 'high'].indexOf(level) >= ['none', 'low', 'medium', 'high'].indexOf(min);

// Each policy: applies(state) -> null | reason it does not apply (string starting with 'skip:')
// grant: { block } or { any: [requirement ids] } or { session: text }
export const SIM_POLICIES = [
  {
    id: 'CAB-01', name: 'Require MFA for all users', on: true,
    check: (s) => (isResourceApp(s) ? null : 'It targets apps, and this is a user action'),
    grant: { any: ['mfa'] },
  },
  {
    id: 'CAB-02', name: 'Require MFA for administrators', on: false,
    check: (s) => (s.userType !== 'admin' ? 'Only for people in admin roles' : !isResourceApp(s) ? 'It targets apps, and this is a user action' : null),
    grant: { any: ['mfa'] },
  },
  {
    id: 'CAB-03', name: 'MFA for Microsoft admin portals', on: false,
    check: (s) => (s.userType !== 'admin' ? 'Only for people in admin roles' : s.action !== 'adminPortals' ? 'Only for the admin portals' : null),
    grant: { any: ['mfa'] },
  },
  {
    id: 'CAB-04', name: 'Require MFA for Azure management', on: false,
    check: (s) => (s.action !== 'azureManagement' ? 'Only for Azure portal, CLI and PowerShell' : null),
    grant: { any: ['mfa'] },
  },
  {
    id: 'CAB-05', name: 'Securing security info registration', on: true,
    check: (s) => (s.action !== 'registerSecurityInfo' ? 'Only when registering MFA methods' : s.userType === 'guest' ? 'Guests are excluded' : s.location === 'office' ? 'Trusted office network is excluded' : null),
    grant: { any: ['mfa'] },
    note: 'A Temporary Access Pass from the service desk counts as MFA here.',
  },
  {
    id: 'CAB-06', name: 'Block legacy authentication', on: true,
    check: (s) => (s.client !== 'legacy' ? 'Only for old protocols' : null),
    grant: { block: true },
  },
  {
    id: 'CAB-07', name: 'Require MFA for guest access', on: false,
    check: (s) => (s.userType !== 'guest' ? 'Only for guests' : !isResourceApp(s) ? 'It targets apps, and this is a user action' : null),
    grant: { any: ['mfa'] },
  },
  {
    id: 'CAB-08', name: 'Compliant or hybrid joined device, or MFA', on: false,
    check: (s) => (!isResourceApp(s) ? 'It targets apps, and this is a user action' : null),
    grant: { any: ['compliant', 'hybrid', 'mfa'] },
  },
  {
    id: 'CAB-09', name: 'Require a compliant device', on: false,
    check: (s) => (!isResourceApp(s) ? 'It targets apps, and this is a user action' : s.userType === 'guest' ? 'Guests are excluded' : null),
    grant: { any: ['compliant'] },
    note: 'On phones the real policy also accepts an app protection policy. This simulator keeps it simple.',
  },
  {
    id: 'CAB-10', name: 'Block unknown or unsupported platforms', on: false,
    check: (s) => (['windows', 'macos', 'ios', 'android'].includes(s.platform) ? 'Supported platforms are excluded' : null),
    grant: { block: true },
  },
  {
    id: 'CAB-11', name: 'No persistent browser on unmanaged devices', on: false,
    check: (s) => (s.client !== 'browser' ? 'Only for web browsers' : s.device !== 'unmanaged' ? 'Only for unmanaged devices' : null),
    grant: { session: 'Browser does not stay signed in, and the user signs in again after 1 hour.' },
  },
  {
    id: 'CAB-17', name: 'App enforced restrictions on unmanaged devices', on: false,
    check: (s) => (s.client !== 'browser' ? 'Only for web browsers' : s.device !== 'unmanaged' ? 'Only for unmanaged devices' : s.action !== 'office365' ? 'Only for Exchange Online and SharePoint' : null),
    grant: { session: 'Outlook on the web and SharePoint open in limited mode: view online, no download.' },
  },
  {
    id: 'CAB-12', name: 'Require MFA for risky sign-ins', on: true,
    check: (s) => (!atLeast(s.signInRisk, 'medium') ? 'Only for medium or high sign-in risk' : null),
    grant: { any: ['mfa'] },
    note: 'Also sets sign-in frequency to Every time, so the user must prove it again.',
  },
  {
    id: 'CAB-13', name: 'Require risk remediation for high-risk users', on: false,
    check: (s) => (s.userRisk !== 'high' ? 'Only for high user risk' : s.userType === 'guest' ? 'Guests are not supported' : null),
    grant: { any: ['remediation'] },
    note: 'The user does MFA and then fixes the risk, for example by changing the password. The risk then clears by itself.',
  },
  {
    id: 'CAB-14', name: 'Block countries you do not work from', on: true,
    check: (s) => (s.location !== 'blocked' ? 'Only for the blocked countries' : null),
    grant: { block: true },
  },
  {
    id: 'CAB-15', name: 'Require MFA to register or join devices', on: false,
    check: (s) => (s.action !== 'registerDevice' ? 'Only when registering or joining a device' : null),
    grant: { any: ['mfa'] },
  },
  {
    id: 'CAB-16', name: 'Phishing-resistant MFA for admins', on: false,
    check: (s) => (s.userType !== 'admin' ? 'Only for people in admin roles' : !isResourceApp(s) ? 'It targets apps, and this is a user action' : null),
    grant: { any: ['phishres'] },
  },
];

export const REQUIREMENT_LABELS = {
  mfa: 'MFA',
  phishres: 'Phishing-resistant MFA (passkey, Windows Hello, FIDO2 key)',
  compliant: 'Compliant device',
  hybrid: 'Hybrid joined device',
  remediation: 'MFA, then fix the risk',
};

function meets(req, s) {
  switch (req) {
    case 'mfa': return ['push', 'tap', 'phishres'].includes(s.mfa);
    case 'phishres': return s.mfa === 'phishres';
    case 'compliant': return s.device === 'compliant';
    case 'hybrid': return s.device === 'hybrid';
    case 'remediation': return ['push', 'phishres'].includes(s.mfa);
    default: return false;
  }
}

export function evaluatePolicies(state, enabled) {
  const rows = SIM_POLICIES.map((p) => {
    if (!enabled[p.id]) return { policy: p, status: 'off', reason: 'Turned off' };
    const skip = p.check(state);
    if (skip) return { policy: p, status: 'skip', reason: skip };
    if (p.grant.block) return { policy: p, status: 'block', reason: 'Conditions match, and this policy blocks' };
    if (p.grant.session) return { policy: p, status: 'session', reason: p.grant.session };
    const metBy = p.grant.any.find((r) => meets(r, state));
    if (metBy) {
      const how = metBy === 'mfa' || metBy === 'remediation' || metBy === 'phishres' ? 'prompt' : 'device';
      return { policy: p, status: 'met', metBy, how, reason: `Met by: ${REQUIREMENT_LABELS[metBy]}` };
    }
    return { policy: p, status: 'unmet', reason: `Needs: ${p.grant.any.map((r) => REQUIREMENT_LABELS[r]).join(' or ')}` };
  });

  const applied = rows.filter((r) => ['block', 'session', 'met', 'unmet'].includes(r.status));
  const blocks = rows.filter((r) => r.status === 'block');
  const unmet = rows.filter((r) => r.status === 'unmet');
  const prompts = rows.filter((r) => r.status === 'met' && r.how === 'prompt');
  const sessions = rows.filter((r) => r.status === 'session');

  let verdict;
  if (blocks.length) {
    verdict = { kind: 'blocked', title: 'Blocked', text: `"${blocks[0].policy.name}" applies and says Block. Block always wins, whatever other policies allow.` };
  } else if (unmet.length) {
    verdict = { kind: 'blocked', title: 'Blocked: requirement not met', text: `"${unmet[0].policy.name}" needs ${unmet[0].policy.grant.any.map((r) => REQUIREMENT_LABELS[r]).join(' or ')}, and this sign-in can't give it. Every applied policy must be satisfied.` };
  } else if (!applied.length) {
    verdict = { kind: 'warn', title: 'Allowed with only a password', text: 'No policy applies, so nothing extra is asked. If this were an attacker with a stolen password, they would get in. Look for a gap in your policies.' };
  } else if (prompts.length) {
    const needsPhish = prompts.some((r) => r.metBy === 'phishres');
    verdict = { kind: 'prompt', title: needsPhish ? 'Allowed after phishing-resistant MFA' : 'Allowed after MFA', text: `The user is asked to prove it is them once, and that one MFA satisfies ${prompts.length === 1 ? 'the policy' : `all ${prompts.length} policies that asked for it`}.` };
  } else {
    verdict = { kind: 'allowed', title: 'Allowed without a prompt', text: 'Every policy that applies is already satisfied, for example by a compliant device.' };
  }
  return { rows, verdict, sessions };
}
