export const PLATFORM_DOMAINS = [
  {
    id: 'conditional-access',
    name: 'Conditional Access',
    icon: 'ShieldAlert',
    workflows: [
      {
        id: 'CA-AUTH-001',
        title: 'Block Device Code Sign-In',
        subtitle: 'Stop devicelogin phishing codes',
        status: 'LIVE_PILOT',
        license: 'Entra ID P1',
        minRole: 'Conditional Access Admin',
      },
      {
        id: 'CA-AUTH-002',
        title: 'Block QR Session Transfer',
        subtitle: 'Block desktop-to-mobile QR login transfer',
        status: 'QUEUED',
        license: 'Entra ID P1',
        minRole: 'Conditional Access Admin',
      },
      {
        id: 'CA-AUTH-003',
        title: 'Block Legacy Auth',
        subtitle: 'Disable POP, IMAP, SMTP basic auth',
        status: 'QUEUED',
        license: 'Entra ID P1',
        minRole: 'Conditional Access Admin',
      },
      {
        id: 'CA-MFA-004',
        title: 'Passkeys / FIDO2 for Admins',
        subtitle: 'Phishing-resistant MFA for admin roles',
        status: 'QUEUED',
        license: 'Entra ID P1',
        minRole: 'Conditional Access Admin',
      },
      {
        id: 'CA-DEV-005',
        title: 'Require Compliant Device',
        subtitle: 'Allow M365 only on Intune/Hybrid PCs',
        status: 'QUEUED',
        license: 'Entra ID P1 + Intune',
        minRole: 'Conditional Access Admin',
      },
    ],
  },
  {
    id: 'pim-tier0',
    name: 'Admin Roles & PIM',
    icon: 'KeyRound',
    workflows: [
      {
        id: 'PIM-001',
        title: 'Just-In-Time Global Admin (PIM)',
        subtitle: '4-hour time-boxed admin elevation',
        status: 'QUEUED',
        license: 'Entra ID P2',
        minRole: 'Privileged Role Admin',
      },
      {
        id: 'PIM-003',
        title: 'Break-Glass Emergency Accounts',
        subtitle: '2 cloud-only recovery accounts + alerting',
        status: 'QUEUED',
        license: 'Entra ID P1',
        minRole: 'Global Admin',
      },
    ],
  },
  {
    id: 'auth-methods',
    name: 'MFA & Passwordless',
    icon: 'Fingerprint',
    workflows: [
      {
        id: 'AUTH-001',
        title: 'Migrate Off Legacy MFA Blade',
        subtitle: 'Cut over to unified Auth Methods policy',
        status: 'QUEUED',
        license: 'Entra ID P1',
        minRole: 'Auth Policy Admin',
      },
      {
        id: 'AUTH-002',
        title: 'Temporary Access Pass (TAP)',
        subtitle: 'Passwordless Day-1 onboarding codes',
        status: 'QUEUED',
        license: 'Entra ID P1',
        minRole: 'Auth Policy Admin',
      },
    ],
  },
  {
    id: 'id-protection',
    name: 'Incident Response & Apps',
    icon: 'Radar',
    workflows: [
      {
        id: 'APP-001',
        title: 'Block User OAuth App Consent',
        subtitle: 'Require admin approval for 3rd-party apps',
        status: 'QUEUED',
        license: 'Entra ID P1',
        minRole: 'Application Admin',
      },
      {
        id: 'IDP-003',
        title: 'Revoke All Active User Tokens',
        subtitle: 'Instant kick-out for compromised accounts',
        status: 'QUEUED',
        license: 'Entra ID P1',
        minRole: 'Authentication Admin',
      },
    ],
  },
];

export const PILOT_WORKFLOW_DEVICE_CODE = {
  id: 'CA-AUTH-001',
  title: 'Block Device Code Sign-In',
  oneLiner:
    'Blocks 9-letter microsoft.com/devicelogin phishing codes (which bypass MFA & Passkeys) across your tenant.',
  metadata: {
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/Policies',
    licenseRequired: 'Entra ID P1',
    leastPrivilegeRole: 'Conditional Access Admin',
  },

  // TAB 1: ONLY PORTAL CONFIGURATION CLICKS (5 crisp steps, zero overlap with logs/troubleshooting)
  steps: [
    {
      stepNumber: 1,
      title: 'Create Policy',
      where: 'Protection → Conditional Access → + Create new policy',
      screenshots: [
        {
          src: '/screenshots/ad-ca-create-new.png',
          caption: 'Protection (1) → Conditional Access (2) → + Create new policy (3)',
        },
      ],
      clicks: [
        'Open Protection → Conditional Access.',
        'Click + Create new policy.',
        'Name it: CA014-Block-DeviceCodeFlow',
      ],
      copyValue: 'CA014-Block-DeviceCodeFlow',
    },
    {
      stepNumber: 2,
      title: 'Users & Resources',
      where: 'Assignments → Users & Target resources',
      screenshots: [
        {
          src: '/screenshots/ja-img-14.png',
          caption: '(1) All users + exclusions, (2) All resources, (3) Condition, (4) Block access',
        },
      ],
      clicks: [
        'Users → Include: All users.',
        'Users → Exclude: Select your 2 Break-Glass accounts (plus remote-paired room accounts only if needed).',
        'Target resources → Include: All resources (formerly All cloud apps).',
      ],
    },
    {
      stepNumber: 3,
      title: 'Pick Device Code Condition',
      where: 'Conditions → Authentication flows',
      screenshots: [
        {
          src: '/screenshots/ad-block-device-code.png',
          caption: 'Conditions (1) → Authentication flows (2) → Yes (3) → Device code flow (4) → Save (5)',
        },
      ],
      clicks: [
        'Click Conditions → Authentication flows.',
        'Set Configure to Yes.',
        'Check Device code flow and click Save.',
      ],
    },
    {
      stepNumber: 4,
      title: 'Block & Test in Report-Only',
      where: 'Access controls → Grant → Enable policy',
      screenshots: [
        {
          src: '/screenshots/ms-report-only-impact.png',
          caption: 'Grant: Block access → Test impact in Report-only before turning On',
        },
      ],
      clicks: [
        'Click Grant → select Block access → click Select.',
        'Set Enable policy to Report-only and click Create.',
        'Check impact after a few days, then flip Enable policy to On.',
      ],
    },
    {
      stepNumber: 5,
      title: 'Verify 53003 Block',
      where: 'Monitoring & health → Sign-in logs',
      screenshots: [
        {
          src: '/screenshots/ja-img-21.png',
          caption: 'Confirmed block: Sign-in error code 53003 in Entra Sign-in logs',
        },
      ],
      clicks: [
        'Test once with a non-exempt account at microsoft.com/devicelogin.',
        'Confirm login is denied and Sign-in logs show error code 53003.',
      ],
    },
  ],

  // TAB 2: RULES, EXCLUSIONS & NUANCES (Single unified view — zero repetition)
  rulesAndNuances: {
    whenToApply: [
      { label: 'Default Rule', text: 'Apply to All Users & All Resources in every tenant (MFA/Passkeys alone do NOT stop users typing an attacker\'s code into real microsoft.com/devicelogin).' },
      { label: 'Rollout Order', text: 'Run in Report-only for 3–7 days first, then switch to On during a maintenance window because old device-code sessions will drop on their next refresh.' },
    ],
    exclusions: [
      { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: '2 Break-Glass Accounts', note: 'Prevents tenant lockout.' },
      { tag: 'ONLY IF REMOTE-PAIRED', color: 'sky', item: 'Headless / Android Room Accounts + Device Registration Service (01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9)', note: 'Only needed if the hardware FORCES you to pair via microsoft.com/devicelogin. Pair with a 2nd policy locking those accounts to Office IPs.' },
      { tag: 'NEVER EXCLUDE', color: 'rose', item: 'IT Admins, Technicians, or Rooms Signed In Locally on Touch Screen', note: 'Local touch-screen / keyboard login does NOT use Device Code Flow and needs zero exclusion!' },
    ],
    nuances: [
      {
        title: 'Why Meeting Rooms Get Signed Out — Yet Sign Back In Without Any Exclusion!',
        body: 'If a Meeting Room was originally set up months ago using microsoft.com/devicelogin, Entra permanently stamped its token ("Original transfer method = Device code flow"). Turning the policy ON kills that old token on its next refresh. When you walk to the room and sign back in directly on the touch console / keyboard (or via Office IP exclusion), it uses standard Interactive OAuth — NOT Device Code — minting a clean token that works without any exclusion group!',
      },
      {
        title: 'Why Partial App Exclusions Fail ("Protocol Tracking")',
        body: 'Never allow Device Code for one app (e.g. SharePoint) while blocking others. Once a session starts via Device Code, every silent refresh for Outlook/Teams in that same session inherits the Device Code tag and gets blocked.',
      },
      {
        title: 'Sept 2024+ Device Registration Service (01cb2876...) Enforcement',
        body: 'For Android appliances that strictly have no local keyboard/webview and MUST use devicelogin to register hardware, exclude App ID 01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9 under Target Resources.',
      },
      {
        title: 'Developers Using "az login --use-device-code" Over SSH',
        body: 'Switch them to standard "az login" (using SSH port forwarding -L 8400:localhost:8400) or Azure Managed Identities so no human exclusion is needed.',
      },
    ],
  },

  // TAB 3: TROUBLESHOOTING (Concise 3-row table paired with Log Query & Analyzer)
  troubleshootingFixes: [
    {
      issue: 'Meeting Room or CLI app suddenly signed out right after enabling policy',
      cause: 'Old token was originally created via Device Code ("Protocol Tracking").',
      fix: 'Sign back in directly on the device screen / normal browser prompt to mint a clean non-device-code token.',
    },
    {
      issue: 'Headless Android bar has NO local login screen and fails at microsoft.com/devicelogin (53003)',
      cause: 'Appliance strictly requires Device Code Flow + Device Registration Service.',
      fix: 'Sign in with the Room UPN (not your IT admin UPN!), exclude the Room group, and exclude App 01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9.',
    },
    {
      issue: 'Terminal hangs on "authorization_pending" instead of showing blocked message',
      cause: 'Browser leg was blocked with 53003, so Microsoft never releases a token to the polling terminal.',
      fix: 'Check Interactive Sign-in logs for that user to confirm the 53003 policy match.',
    },
  ],
};
