import { makeBeginnerPolicy, LEARN_CA_BASICS, AUTH_STRENGTH_IDS } from './workflowsCaBeginnerFactory.js';
// Conditional Access for Beginners, part A (CAB-01 .. CAB-06).
// The "Secure foundation" MFA and legacy authentication policies, written in plain words.
// Grounded in the Microsoft Learn policy-* how-to articles listed in each runbook's references.

const CA_PORTAL = 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/Policies';

const LEARN = {
  allUsersMfa: { title: 'Require MFA for all users (authentication strength)', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-mfa-strength' },
  adminMfa: { title: 'Require MFA for administrators', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-old-require-mfa-admin' },
  adminPortals: { title: 'Require MFA for admins accessing Microsoft admin portals', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-old-require-mfa-admin-portals' },
  azureMgmt: { title: 'Require MFA for Azure management', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-old-require-mfa-azure-mgmt' },
  secInfo: { title: 'Protect security info registration with Conditional Access', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-security-info-registration' },
  legacy: { title: 'Block legacy authentication with Conditional Access', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-block-legacy-authentication' },
  legacyWorkbook: { title: 'Sign-ins using legacy authentication workbook', url: 'https://learn.microsoft.com/en-us/entra/identity/monitoring-health/workbook-legacy-authentication' },
  targetResources: { title: 'Conditional Access: Target resources', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-cloud-apps' },
  authStrengths: { title: 'Conditional Access authentication strengths', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-authentication-strengths' },
  mandatoryMfa: { title: 'Mandatory MFA for Azure and admin portals', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-mandatory-multifactor-authentication' },
  rolesRef: { title: 'Microsoft Entra built-in roles', url: 'https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/permissions-reference' },
  tap: { title: 'Configure a Temporary Access Pass', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/howto-authentication-temporary-access-pass' },
  combinedReg: { title: 'Combined security information registration', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-registration-mfa-sspr-combined' },
  breakGlass: { title: 'Manage emergency access accounts', url: 'https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access' },
  reportOnly: { title: 'Report-only mode', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-report-only' },
};

// The 14 built-in roles Microsoft says to target at a minimum (CAB-02, CAB-03).
const ADMIN_ROLES_TEXT = [
  'Global Administrator',
  'Application Administrator',
  'Authentication Administrator',
  'Billing Administrator',
  'Cloud Application Administrator',
  'Conditional Access Administrator',
  'Exchange Administrator',
  'Helpdesk Administrator',
  'Password Administrator',
  'Privileged Authentication Administrator',
  'Privileged Role Administrator',
  'Security Administrator',
  'SharePoint Administrator',
  'User Administrator',
];

const EMERGENCY_EXCLUSION = {
  tag: 'MUST EXCLUDE',
  color: 'rose',
  item: 'Emergency access (break-glass) group',
  note: 'Excluded from every policy so a mistake can always be undone (see CAB-00 step 2).',
};

// ---------------------------------------------------------------------------
// CAB-01 Require MFA for all users
// ---------------------------------------------------------------------------
const CAB_01 = {
  id: 'CAB-01',
  domainId: 'ca-basics',
  scenarioTag: '1. MFA for All Users',
  title: 'Require MFA for All Users',
  subtitle: 'The baseline policy: every person, every app, a second proof of identity',
  oneLiner: 'Every user must prove who they are with a second method (like the Authenticator app) before they can use any company app.',
  license: 'Entra ID P1 (included in Microsoft 365 Business Premium, E3 and E5)',
  minRole: 'Conditional Access Administrator',
  portalUrl: CA_PORTAL,
  steps: [
    {
      stepNumber: 1,
      title: 'Before You Start: Check Who Is Ready for MFA',
      where: 'Entra ID → Authentication methods → User registration details  |  Entra ID → Conditional Access → Policies',
      screenshots: [{ src: 'screenshots/ms-ca-policies-list.png', caption: 'Check the Policies list first so you know what already exists before you add a baseline MFA policy' }],
      clicks: [
        '**Check your safety net:** Make sure your two emergency access accounts and the `CA-Exclude-EmergencyAccess` group exist (CAB-00 step 2).',
        '**See who has MFA set up:** Go to `Entra ID → Authentication methods → User registration details`. Filter **Multifactor authentication capable** = `Not capable`. These people have no second method yet and will be asked to set one up.',
        '**Find accounts that cannot do MFA:** Look for shared mailboxes people sign in to, scanner accounts and old script accounts. Write them down. They need a plan before go-live, not a permanent exclusion.',
        '**Check if you sync from on-premises:** If you use **Entra Connect Sync** or **Cloud Sync** (tools that copy users from your local Active Directory), you will exclude the `Directory Synchronization Accounts` role in the next step.',
        '**Check the order:** Turn on CAB-06 (block legacy authentication), the admin policies (CAB-02 to CAB-04) and CAB-05 (secure registration) first or at the same time. That way old protocols cannot skip MFA and nobody can register MFA with only a stolen password.',
      ],
    },
    {
      stepNumber: 2,
      title: 'Create the Policy: Who and What (Assignments)',
      where: 'Entra ID → Conditional Access → Policies → + New policy',
      screenshots: [{ src: 'screenshots/ms-ca-blank-policy.png', caption: 'A new blank policy: you fill in Users, Target resources and then Grant' }],
      clicks: [
        '**Start a new policy:** Go to `Entra ID → Conditional Access → Policies` and select **+ New policy**.',
        '**Name it:** Type `CA001-AllUsers-AllResources-RequireMFA`.',
        '**Pick users:** Under `Users`, select `Include` → `All users`.',
        '**Exclude your safety net:** Select `Exclude` → `Users and groups` → tick the `CA-Exclude-EmergencyAccess` group.',
        '**Exclude the sync account (hybrid only):** Still under `Exclude`, tick `Directory roles` and choose `Directory Synchronization Accounts`.',
        '**Guests (optional):** If you will build a separate guest policy (CAB-07), you can also exclude `Guest or external users` here. Otherwise leave guests in.',
        '**Pick apps:** Under `Target resources` → `Resources (formerly cloud apps)` → `Include`, select `All resources (formerly All cloud apps)`. Do **not** exclude any apps. Microsoft recommends this baseline has no app exclusions.',
      ],
      fieldTable: {
        title: 'Settings summary',
        headers: ['Setting', 'Value', 'Why'],
        rows: [
          ['Users: Include', '`All users`', 'MFA protects every account, not just the ones you remember'],
          ['Users: Exclude', 'Emergency access group, `Directory Synchronization Accounts` role', 'Break-glass must always work; the sync account cannot do MFA'],
          ['Target resources', '`All resources`, no exclusions', 'Any app left out is a door without a lock'],
          ['Grant', '`Require authentication strength` → `Multifactor authentication`', 'Microsoft\'s current recommended way to ask for MFA'],
          ['Enable policy', '`Report-only` first', 'Records what would happen without blocking anyone'],
        ],
      },
    },
    {
      stepNumber: 3,
      title: 'Set the Control: Require MFA (Authentication Strength)',
      where: 'New policy → Access controls → Grant',
      screenshots: [
        { src: 'screenshots/ca-auth-strength-grant.png', caption: 'Grant → Require authentication strength, then pick the built-in Multifactor authentication strength' },
        { src: 'screenshots/ca-auth-strength-defs.png', caption: 'The built-in strengths: MFA (least strict), Passwordless MFA and Phishing-resistant MFA (most strict)' },
      ],
      clicks: [
        '**Open Grant:** Under `Access controls`, select `Grant` → `Grant access`.',
        '**Choose the strength:** Tick `Require authentication strength` and pick the built-in **Multifactor authentication** strength from the list.',
        '**Do not also tick Require multifactor authentication:** The two cannot be used together in the same policy. The MFA strength means the same thing.',
        '**Exception:** If your organisation uses **external authentication methods** (a third-party MFA provider plugged into Entra), use `Require multifactor authentication` instead. Microsoft says those methods do not work with authentication strength yet.',
        '**Save the grant:** Select **Select**.',
      ],
    },
    {
      stepNumber: 4,
      title: 'Turn On Report-Only and Test',
      where: 'Enable policy → Report-only → Create  |  Policies → What If  |  Monitoring & health → Sign-in logs',
      screenshots: [
        { src: 'screenshots/ms-what-if-result.png', caption: 'What If for a normal user and Office 365: the new policy should appear under policies that will apply' },
        { src: 'screenshots/ms-report-only-signin.png', caption: 'A real sign-in: the Report-only tab shows what CA001 would have done' },
      ],
      clicks: [
        '**Create in report-only:** Set **Enable policy** to `Report-only` and select **Create**.',
        '**Run What If:** In `Policies`, select **What If**. Pick a normal user, choose any app, and select **What If**. `CA001` should be listed with `Require authentication strength`.',
        '**Check the break-glass account:** Run What If again for one emergency access account. `CA001` should be under **Policies that will not apply** with reason `Users and groups`.',
        '**Read real sign-ins:** After a day, open `Monitoring & health → Sign-in logs`, open a few sign-ins and select the **Report-only** tab. `Report-only: User action required` means "would be asked for MFA". That is expected. `Report-only: Failure` means "would be blocked" and needs a look.',
        '**Look at non-interactive sign-ins too:** Switch to the `User sign-ins (non-interactive)` tab. This is where apps quietly refresh their sign-in in the background.',
      ],
    },
    {
      stepNumber: 5,
      title: 'Switch It On',
      where: 'Entra ID → Conditional Access → Policies → CA001 → Enable policy',
      screenshots: [{ src: 'screenshots/ca-policies-list.png', caption: 'After go-live the State column shows On for CA001' }],
      clicks: [
        '**Tell people first:** Send a short note: "From Monday you will be asked to approve sign-ins with the Authenticator app. If you have not set it up you will be guided through it."',
        '**Have Temporary Access Passes ready:** A **Temporary Access Pass (TAP)** is a time-limited code an admin creates so a user can sign in and set up MFA (see AUTH-02). Keep this ready for people who lost their phone.',
        '**Turn it on:** Open the policy, change **Enable policy** from `Report-only` to `On`, then select **Save**.',
        '**Watch day one:** Check `Sign-in logs` filtered to `Status = Failure` every few hours on day one.',
      ],
    },
  ],
  rulesAndNuances: {
    whenToApply: [
      { label: 'Every tenant', text: 'This is the baseline policy Microsoft recommends for every organisation. Build it once the admin policies and the legacy authentication block are in place.' },
      { label: 'Moving off Security defaults', text: 'This policy replaces the MFA part of Security defaults. Build it in report-only before you switch Security defaults off.' },
    ],
    exclusions: [
      EMERGENCY_EXCLUSION,
      { tag: 'HYBRID ONLY', color: 'amber', item: 'Directory Synchronization Accounts role', note: 'The account Entra Connect Sync uses to copy users cannot do MFA. Microsoft lists this exclusion in its own steps.' },
      { tag: 'CHECK FIRST', color: 'sky', item: 'User accounts used as service accounts', note: 'Scripts that sign in with a username and password will fail. Move them to a managed identity or service principal. Policies scoped to users do not apply to service principals.' },
    ],
    nuances: [
      { title: 'Users with no MFA method get asked to register', body: 'A user who has never set up MFA is not simply blocked. Entra asks them to register a method right then. That is convenient but risky: someone who only stole a password could register their own phone. CAB-05 closes that gap.' },
      { title: 'All resources really means all', body: 'Choosing All resources with no exclusions also covers things you cannot pick one by one, such as the directory itself. If you exclude even one app, Entra changes how some low-level directory calls are treated. Keep this policy free of app exclusions.' },
      { title: 'Users will not be asked every time', body: 'MFA is remembered in the sign-in session. Users are usually asked again only when the session ends, they use a new device, or another policy asks for a fresh sign-in.' },
    ],
  },
  troubleshootingFixes: [
    { issue: 'User sees "More information required" and cannot finish', cause: 'They have no MFA method registered, and their phone or the Authenticator app is not available.', fix: 'Create a Temporary Access Pass for them (AUTH-02). They sign in with it and register the Authenticator app.' },
    { issue: 'Sign-in fails with `AADSTS50076` or `AADSTS50079`', cause: '`50076` means MFA is required and the app did not complete the prompt. `50079` means the user must register for MFA first.', fix: 'Ask the user to sign in through a browser or an up-to-date Office app, which can show the MFA prompt. Old apps that cannot show it need updating.' },
    { issue: 'An overnight script or old app stopped working', cause: 'It signs in as a normal user with only a password.', fix: 'Move it to a managed identity or service principal. A temporary, named exception group is a last resort and must be reviewed (GOV-03).' },
  ],
  diagnosticKql: `// Who would be asked for MFA by CA001, and who already does MFA today?
// Change the policy name if you used a different one.
SigninLogs
| where TimeGenerated > ago(7d)
| mv-expand CA = ConditionalAccessPolicies
| where tostring(CA.displayName) == "CA001-AllUsers-AllResources-RequireMFA"
| extend Result = tostring(CA.result)
| summarize SignIns = count(), Users = dcount(UserPrincipalName) by Result, AuthenticationRequirement
| order by SignIns desc
// reportOnlyInterrupted = would be prompted for MFA (expected)
// reportOnlyFailure     = would be blocked (investigate)
// reportOnlySuccess     = already met (user did MFA)`,
  diagnosticPs: `Connect-MgGraph -Scopes "AuditLog.Read.All" -NoWelcome
# List members who cannot do MFA yet. They will be asked to register when the policy goes on.
Get-MgReportAuthenticationMethodUserRegistrationDetail -All |
  Where-Object { $_.IsMfaCapable -eq $false -and $_.UserType -eq "member" } |
  Select-Object UserPrincipalName, IsMfaRegistered, IsMfaCapable, IsAdmin |
  Sort-Object UserPrincipalName | Format-Table -AutoSize`,
  deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess","Policy.Read.All" -NoWelcome
# Creates CA001 in REPORT-ONLY. Replace the placeholder with your emergency access group ID.
# 00000000-0000-0000-0000-000000000002 is the built-in "Multifactor authentication" strength.
# To confirm it in your tenant: Get-MgPolicyAuthenticationStrengthPolicy -Filter "policyType eq 'builtIn'"
$policy = @{
    DisplayName = "CA001-AllUsers-AllResources-RequireMFA"
    State       = "enabledForReportingButNotEnforced"
    Conditions  = @{
        Users = @{
            IncludeUsers  = @("All")
            ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>")
            # Directory Synchronization Accounts role (only needed if you sync from on-premises)
            ExcludeRoles  = @("d29b2b05-8046-44ba-8758-1e26182fcf32")
        }
        Applications   = @{ IncludeApplications = @("All") }
        ClientAppTypes = @("all")
    }
    GrantControls = @{
        Operator               = "OR"
        AuthenticationStrength = @{ Id = "00000000-0000-0000-0000-000000000002" }
    }
}
New-MgIdentityConditionalAccessPolicy -BodyParameter $policy`,
  theory: {
    summary:
      'Multifactor authentication (**MFA**) means proving who you are with two different things: something you know (your password) and something you have (your phone with the Authenticator app, or a security key). This policy tells Entra: **for every user and every app, a password alone is not enough**. Think of it like a bank card: the card alone does not get money out, you also need the PIN. Microsoft says an account is more than 99.9% less likely to be compromised when MFA is used.',
    concepts: [
      {
        heading: 'What problem this solves',
        body: [
          'Passwords leak. People reuse them, type them into fake login pages, and attackers try common ones across thousands of accounts (a **password spray**). Once an attacker has a password, they can sign in from anywhere in the world as that person.',
          'With MFA, the stolen password is only half of what is needed. The attacker still needs the user\'s phone or key, which they usually do not have.',
        ],
      },
      {
        heading: 'How Entra applies it',
        body: [
          'When someone signs in, Entra first checks the password. Then Conditional Access looks at every policy. This one matches every user (except the ones you excluded) and every app, so it always applies. Its grant says "authentication strength: Multifactor authentication", so Entra checks whether the user has already done MFA in this session.',
          'If they have, they go straight in. If not, they are asked for their second method. If they have none registered, they are asked to set one up.',
        ],
      },
      {
        heading: 'Authentication strength vs the old Require MFA tick box',
        body: [
          'Older guides tick **Require multifactor authentication**. Microsoft now recommends **Require authentication strength** with the built-in **Multifactor authentication** strength. They accept the same methods, but strength lets you later swap to a stricter list (for example **Phishing-resistant MFA**, which only accepts methods like passkeys and Windows Hello that cannot be tricked by a fake login page).',
          'You cannot use both in one policy. The one exception is if you use an external, third-party MFA provider: those do not work with authentication strength yet, so stay on the tick box.',
        ],
      },
      {
        heading: 'What the user sees',
        body: [
          'Users who already use the Authenticator app see a number to type into the app, then they are in. Users with no method see **More information required** and a short wizard to install the app. After that, they are not asked on every click. The sign-in session remembers that MFA was done until it ends or another policy asks again.',
        ],
      },
      {
        heading: 'Who to exclude and why',
        body: [
          'Always exclude the **emergency access group** so you can never be fully locked out. If you sync users from on-premises, exclude the **Directory Synchronization Accounts** role, because the sync service cannot answer an MFA prompt.',
          'Do not exclude people "because they complained". Use a Temporary Access Pass to get them registered instead. Accounts used by scripts should become managed identities or service principals, which this user policy does not cover.',
        ],
      },
      {
        heading: 'How it works with other policies',
        body: [
          'Every matching policy applies at once. If CAB-02 asks admins for MFA and this policy asks everyone for MFA, an admin just does MFA once and satisfies both. If you later add a stricter policy for admins (phishing-resistant, see CA-03), the admin must meet the stricter one.',
          'Old protocols like POP and IMAP cannot show an MFA prompt, so this policy cannot protect them in a useful way. That is why CAB-06 (block legacy authentication) should be on first.',
        ],
      },
    ],
    keyFacts: {
      title: 'MFA for All Users at a Glance',
      headers: ['Fact', 'Value', 'Why it matters'],
      rows: [
        ['Users', '`All users`', 'No one is forgotten'],
        ['Target resources', '`All resources`, no exclusions', 'Microsoft\'s recommended baseline'],
        ['Grant', 'Authentication strength: `Multifactor authentication`', 'Easy to upgrade later to phishing-resistant'],
        ['Must exclude', 'Emergency access group, sync account role', 'Lockout safety and hybrid sync'],
        ['Temporary Access Pass', 'Counts as MFA', 'Lets new or stuck users register'],
        ['Licence', 'Entra ID P1', 'Included in Business Premium, E3, E5'],
      ],
    },
    licensing: [
      '**Entra ID P1** for Conditional Access.',
      '**Conditional Access Administrator** to create the policy. **Authentication Administrator** (or **Privileged Authentication Administrator** for admins) to issue Temporary Access Passes.',
    ],
    signals: [
      { source: 'Sign-in logs → Report-only tab', tells: 'Who would be prompted (`User action required`) or blocked (`Failure`) before go-live.' },
      { source: 'Sign-in logs → Authentication Details tab', tells: 'Which MFA method the user actually used, and whether MFA was satisfied by a claim in the token.' },
      { source: 'Authentication methods → User registration details', tells: 'Who is not yet MFA capable.' },
      { source: 'Conditional Access → Insights and reporting', tells: 'Impact of CA001 across all users over time.' },
    ],
    misconceptions: [
      { myth: 'Users with no MFA method are blocked.', reality: 'They are asked to register one during sign-in. That is why securing registration (CAB-05) matters.' },
      { myth: 'Excluding Office 365 from this policy is fine because another policy covers it.', reality: 'Microsoft recommends no app exclusions here. Exclusions change how directory calls are treated and leave gaps.' },
      { myth: 'MFA for all users also stops POP and IMAP attacks.', reality: 'Old protocols cannot do MFA. Block them with CAB-06.' },
    ],
    references: [LEARN.allUsersMfa, LEARN.authStrengths, LEARN.targetResources, LEARN.tap, LEARN.breakGlass],
  },
  enterpriseScenarios: [
    {
      title: 'Rolling out MFA for everyone at a 120 person engineering firm',
      situation: 'Contoso Engineering has 120 staff, Microsoft 365 Business Premium, and Entra Connect Sync from a local domain controller. Admins already have MFA (CAB-02) and legacy authentication is blocked (CAB-06). About 30 site staff have never registered MFA and some share a tablet on site.',
      objective: 'Every user signs in with MFA within three weeks, with no one locked out and no permanent exclusions.',
      planning: {
        scope: 'All 120 members. Guests are covered later by CAB-07. The Entra Connect sync account is excluded by role. Two site tablets are checked to see if users sign in to them personally.',
        stakeholders: ['Operations manager: approves the date and tells site supervisors.', 'You (admin): build and test the policy, issue Temporary Access Passes.', 'Site supervisors: gather staff for a 15 minute setup session.', 'Service desk: answers calls on go-live day with a short script.'],
        prerequisites: ['Emergency access accounts excluded and tested.', 'Microsoft Authenticator enabled in the Authentication methods policy.', 'Temporary Access Pass method enabled so admins can issue passes.', 'CAB-05 (secure registration) On.', 'List of the 30 users who are not MFA capable (diagnostic PowerShell).'],
        pilot: 'Create CA001 in report-only, then for one week change Include to a pilot group (the 20 office staff) and set it On for them. Track calls and failures.',
        rollout: ['Week 1: CA001 report-only for all users; pilot group On.', 'Week 2: site registration sessions; issue a Temporary Access Pass to anyone without a phone app.', 'Week 3 Monday: change Include back to All users and set the policy On.', 'Week 3 Friday: review failures and remove the pilot group.'],
        rollback: 'Set CA001 back to Report-only. It takes effect within minutes for new sign-ins. Do not delete it, so you keep the settings.',
        monitoring: ['Daily: sign-in failures with `AADSTS50076` or `AADSTS50079` for the first week.', 'Report-only tab results reviewed daily until go-live.', 'Any sign-in by an emergency access account.'],
        risks: [
          { risk: 'Site staff without smartphones cannot use the app.', mitigation: 'Offer a hardware OATH token or FIDO2 key for those users; check the methods are enabled first.' },
          { risk: 'The sync account starts failing after go-live.', mitigation: 'Confirm the Directory Synchronization Accounts role exclusion with What If before switching On.' },
          { risk: 'Someone uses the registration prompt to add an attacker phone.', mitigation: 'Turn on CAB-05 before or with CA001 so registration needs a trusted location or a Temporary Access Pass.' },
        ],
      },
      successCriteria: ['100% of members MFA capable in User registration details.', 'No permanent user exclusions added to CA001.', 'Fewer than five service desk calls per day after the first two days.'],
    },
    {
      title: 'After go-live a team keeps getting "AADSTS50076" in an old app',
      situation: 'Two days after CA001 is switched On, the accounts team says a desktop reporting tool fails to connect with error `AADSTS50076`. Browser sign-ins work fine for the same users.',
      objective: 'Work out why the app cannot satisfy MFA and fix it without excluding the team.',
      planning: {
        scope: 'One app and the five users of it.',
        stakeholders: ['Accounts team lead: describes when and how the tool fails.', 'You (admin): read the sign-in logs.', 'App vendor: confirms modern authentication support.'],
        prerequisites: ['Reports Reader or Security Reader to read sign-in logs.'],
        pilot: 'Not applicable.',
        rollout: ['Find the failing sign-ins.', 'Identify the client app type.', 'Update or replace the client.', 'Confirm success.'],
        rollback: 'No policy change planned, so nothing to roll back.',
        monitoring: ['Same users and app show success in sign-in logs for a week.'],
        risks: [{ risk: 'Pressure to exclude the team "just for now".', mitigation: 'Agree a date with the vendor; if an exception is unavoidable, use a named group scoped to that one app and review it.' }],
      },
      investigation: [
        { question: 'What does the failed sign-in say?', check: 'Sign-in logs, filter by one of the users and Status = Failure (or Interrupted). Open the event.', interpretation: '`50076` means MFA was needed and the client did not complete it.' },
        { question: 'Which client app type was used?', check: 'Basic info tab → `Client app`.', interpretation: '`Browser` or `Mobile Apps and Desktop clients` is modern. Anything like `IMAP4` or `Other clients` is legacy and would already be blocked by CAB-06.' },
        { question: 'Which policy required MFA?', check: 'Conditional Access tab of the event.', interpretation: 'Should name CA001 with the authentication strength grant.' },
        { question: 'Is the app version current?', check: 'Ask the team for the version and check the vendor\'s notes on modern authentication.', interpretation: 'Old versions often use an embedded login that cannot show the MFA prompt.' },
      ],
      decision: {
        title: 'What to do next',
        headers: ['What you found', 'What it means', 'Action'],
        rows: [
          ['Old app version, newer version supports modern sign-in', 'App side problem', 'Update the app; no policy change'],
          ['App signs in with a shared username and password', 'It is really a service account', 'Move to a service principal or managed identity'],
          ['App cannot do modern sign-in at all', 'App needs replacing', 'Plan replacement; short, reviewed exception only if unavoidable'],
          ['Users never completed MFA registration', 'User side gap', 'Issue a Temporary Access Pass and register'],
        ],
      },
      successCriteria: ['Cause proven from the sign-in log.', 'Team working with MFA, no blanket exclusion.', 'Any temporary exception has an owner and an end date.'],
    },
  ],
};

// ---------------------------------------------------------------------------
// CAB-02 .. CAB-06 (built with the beginner factory)
// ---------------------------------------------------------------------------
const ADMIN_ROLES_PS = `        Users        = @{
            IncludeRoles  = @(
                "62e90394-69f5-4237-9190-012177145e10", # Global Administrator
                "9b895d92-2cd3-44c7-9d02-a6ac2d5ea5c3", # Application Administrator
                "c4e39bd9-1100-46d3-8c65-fb160da0071f", # Authentication Administrator
                "b0f54661-2d74-4c50-afa3-1ec803f12efe", # Billing Administrator
                "158c047a-c907-4556-b7ef-446551a6b5f7", # Cloud Application Administrator
                "b1be1c3e-b65d-4f19-8427-f6fa0d97feb9", # Conditional Access Administrator
                "29232cdf-9323-42fd-ade2-1d097af3e4de", # Exchange Administrator
                "729827e3-9c14-49f7-bb1b-9608f156bbb8", # Helpdesk Administrator
                "966707d0-3269-4727-9be2-8c3a10f19b9d", # Password Administrator
                "7be44c8a-adaf-4e2a-84d6-ab2649e08a13", # Privileged Authentication Administrator
                "e8611ab8-c189-46e8-94e1-60213ab1f814", # Privileged Role Administrator
                "194ae4cb-b126-40b2-bd5b-6091b380977d", # Security Administrator
                "f28a1f50-f6e7-4571-818b-6a12f2af6b6c", # SharePoint Administrator
                "fe930be7-5e62-47db-91af-98c3a49a38b1"  # User Administrator
            )
            ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>")
        }`;

const ROLE_CLICK = '**Pick admin roles:** Under `Users` → `Include`, choose `Select users and groups` → tick `Directory roles`, and select at least these 14 roles: ' + ADMIN_ROLES_TEXT.join(', ') + '.';

const CAB_02 = makeBeginnerPolicy({
  id: 'CAB-02',
  short: 'MFA for Admins',
  title: 'Require MFA for Administrators',
  subtitle: 'Admin accounts can change everything, so they always need a second proof of identity',
  oneLiner: 'Anyone who holds an admin role must use MFA for every app, every time they sign in.',
  policyName: 'CA002-Admins-AllResources-RequireMFA',
  before: [
    '**List your admins:** Go to `Entra ID → Roles & admins` and note who holds each admin role. Check every admin has MFA set up (`Authentication methods → User registration details`).',
    '**Know the limit:** This policy only works for **built-in** roles assigned tenant-wide. It is not enforced for custom roles or roles scoped to an administrative unit, so keep those admins in CAB-01 as well.',
  ],
  assign: [
    ROLE_CLICK,
    '**Exclude your safety net:** Under `Exclude` → `Users and groups`, tick `CA-Exclude-EmergencyAccess`.',
    '**Pick apps:** Under `Target resources` → `Resources` → `Include`, select `All resources`.',
  ],
  settings: [
    ['Users: Include', '14 admin directory roles (or more)', 'These roles can change users, policies, mail and billing'],
    ['Users: Exclude', 'Emergency access group', 'Break-glass must always work'],
    ['Target resources', '`All resources`', 'An admin signing in to any app gets MFA'],
    ['Grant', '`Require multifactor authentication`', 'A stolen admin password alone is not enough'],
  ],
  controlTitle: 'Require MFA',
  control: [
    '**Open Grant:** Under `Access controls` → `Grant`, select `Grant access`.',
    '**Tick Require multifactor authentication** and select **Select**. (Ready for stronger? See CAB-16 for phishing-resistant MFA for admins.)',
  ],
  test: ['**Test with an admin:** Run What If for a user who holds Exchange Administrator. The policy should apply.'],
  when: [{ label: 'First week of any Conditional Access project', text: 'Admin accounts are the most valuable target. Protect them first, even before all users.' }],
  nuances: [
    { title: 'Role membership is checked at sign-in', body: 'If you use PIM (see PIM-01), an admin who activates a role gets this policy on their next sign-in. Eligible but not active admins are treated as normal users.' },
    { title: 'Custom and scoped roles are not covered', body: 'Microsoft says Conditional Access is not enforced for custom roles or administrative-unit-scoped roles. Cover those people with CAB-01.' },
  ],
  fixes: [
    { issue: 'An admin is not prompted for MFA', cause: 'Their role is custom, scoped to an administrative unit, or only eligible in PIM and not active.', fix: 'Check the role assignment. Make sure CAB-01 covers everyone as a backstop.' },
    { issue: 'New admin locked out after being given a role', cause: 'They have no MFA method registered yet.', fix: 'Issue a Temporary Access Pass so they can register (AUTH-02).' },
  ],
  psBody: `    Conditions  = @{
${ADMIN_ROLES_PS}
        Applications = @{ IncludeApplications = @("All") }
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("mfa") }`,
  summary: 'Admin roles can reset passwords, change policies and read mailboxes. This policy makes sure that anyone holding one of those roles must prove who they are with MFA every time they sign in. If an attacker steals an admin\'s password, the password alone is useless.',
  problem: ['Attackers aim for admin accounts because one admin can change everything. Most account takeovers start with a stolen or guessed password. MFA stops a password on its own from working.'],
  how: { body: ['When someone signs in, Entra checks if they hold one of the roles in the policy. If they do, and they are not in the excluded group, Entra asks for MFA before giving them access to any app.'], bullets: ['Role checked at sign-in.', 'All apps are covered.', 'MFA required, or no access.'] },
  userSees: ['The admin types their password, then gets an Authenticator notification or a code prompt. Once approved, they continue as normal. If they have no MFA method, they are asked to set one up first.'],
  whoOut: ['Only your emergency access accounts. Do not exclude admins because they "always work from the office"; office networks get compromised too.'],
  fits: ['CAB-01 already asks everyone for MFA. This admin policy still matters because it keeps admins covered even if CAB-01 is changed or has exclusions. Later, swap it for CAB-16 (phishing-resistant MFA) for the strongest protection.'],
  facts: [
    ['Roles Microsoft targets at minimum', '14 built-in roles', 'Listed in the step 2 click'],
    ['Custom roles', 'Not enforced', 'Cover with CAB-01'],
    ['Administrative-unit-scoped roles', 'Not enforced', 'Cover with CAB-01'],
    ['Grant', 'Require multifactor authentication', 'Second proof of identity'],
  ],
  myths: [
    { myth: 'Our admins already have MFA, so we do not need this.', reality: 'Having MFA registered is not the same as being required to use it. This policy makes it required.' },
    { myth: 'Covering Global Administrator is enough.', reality: 'Roles like Exchange or Privileged Authentication Administrator can do serious damage too. Microsoft lists 14 roles to cover.' },
  ],
  refs: [{ title: 'Require MFA for administrators', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-old-require-mfa-admin' }],
  rollout: {
    title: 'Protecting 6 admins at a 200 person company',
    situation: 'A 200 person company has six people with admin roles, including an outside IT partner. Two admins share an old "admin@" account.',
    objective: 'Every admin role requires MFA, and no shared admin accounts remain.',
    scope: 'All accounts holding the 14 listed roles. Emergency access accounts are excluded.',
    prerequisites: ['Every admin has MFA registered.', 'The shared "admin@" account is replaced with named accounts.'],
    pilot: 'Report-only for 3 days, checking every admin sign-in shows "User action required" rather than failure.',
    phases: ['Replace the shared admin account with named accounts.', 'Create the policy in report-only.', 'Review admin sign-ins.', 'Switch on.'],
    risks: [
      { risk: 'The IT partner\'s account cannot do MFA from their tools.', mitigation: 'Check with them first; partner access through GDAP uses their own tenant\'s MFA.' },
      { risk: 'Shared admin account breaks when MFA is required.', mitigation: 'Retire it before go-live.' },
    ],
    success: ['Every admin sign-in shows MFA satisfied.', 'No shared admin accounts.', 'Emergency accounts unused.'],
  },
  trouble: {
    title: 'An admin says they were never asked for MFA',
    situation: 'A newly hired Exchange admin signs in without any MFA prompt, even though the policy is on.',
    questions: [
      { question: 'Is the role built-in and tenant-wide?', check: '`Entra ID → Roles & admins` → the user → `Assigned roles`.', interpretation: 'A custom role or one scoped to an administrative unit is not covered by this policy.' },
      { question: 'Is the role active or only eligible?', check: 'PIM → My roles or the user\'s assignments.', interpretation: 'Eligible-only means they are not an admin until they activate.' },
      { question: 'Was MFA already satisfied?', check: 'Sign-in → `Authentication details` → `Previously satisfied`.', interpretation: 'If MFA was done earlier in the session, no new prompt appears. That is normal.' },
    ],
    decision: [
      ['Custom or scoped role', 'Policy does not cover it', 'Rely on CAB-01 and review the role design'],
      ['Role only eligible in PIM', 'Working as intended', 'Policy applies once they activate'],
      ['MFA previously satisfied', 'Working as intended', 'No change needed'],
    ],
  },
});

const CAB_03 = makeBeginnerPolicy({
  id: 'CAB-03',
  short: 'MFA for Admin Portals',
  title: 'Require MFA for Admins Using Microsoft Admin Portals',
  subtitle: 'An extra lock on the admin websites themselves',
  oneLiner: 'Admins must use MFA whenever they open a Microsoft admin portal such as the Azure portal or Exchange admin center.',
  policyName: 'CA003-Admins-AdminPortals-RequireMFA',
  before: [
    '**Know what "Microsoft Admin Portals" covers:** It is a built-in app group. Microsoft lists the Exchange admin center, Azure portal, Office 365 portal and the Microsoft 365 Security and Compliance Center. Back-end services are not included.',
    '**List your admins:** Same as CAB-02.',
  ],
  assign: [
    ROLE_CLICK,
    '**Exclude your safety net:** Under `Exclude` → `Users and groups`, tick `CA-Exclude-EmergencyAccess`.',
    '**Pick the admin portals:** Under `Target resources` → `Resources` → `Include` → `Select resources`, choose **Microsoft Admin Portals**.',
  ],
  settings: [
    ['Users: Include', 'Admin directory roles', 'The people who use admin portals'],
    ['Users: Exclude', 'Emergency access group', 'Break-glass must always work'],
    ['Target resources', '`Microsoft Admin Portals`', 'Covers the admin websites as one group'],
    ['Grant', '`Require authentication strength` → `Multifactor authentication`', 'Microsoft\'s recommended way to require MFA'],
  ],
  controlTitle: 'Require MFA (Authentication Strength)',
  control: [
    '**Open Grant:** Under `Access controls` → `Grant`, select `Grant access`.',
    '**Choose the strength:** Tick `Require authentication strength` and pick **Multifactor authentication**. Select **Select**.',
  ],
  test: ['**What If tip:** What If does not match app groups like Microsoft Admin Portals. Pick a specific portal app (for example Azure portal) when you test.'],
  when: [{ label: 'Alongside CAB-02', text: 'Adds a portal-specific rule you can later make stricter (for example require a compliant admin workstation) without touching CAB-02.' }],
  nuances: [
    { title: 'Admin portals is a set of websites, not every admin tool', body: 'PowerShell and Graph calls go to back-end services that are not in this group. CAB-02 (all resources) and CAB-04 (Azure management) cover those.' },
    { title: 'Blocking admin portals for non-admins can surprise people', body: 'If you ever use this app group in a Block policy for normal users, the Microsoft 365 Office self-install page is blocked too.' },
  ],
  fixes: [{ issue: 'What If says the policy does not apply', cause: 'What If does not match the Microsoft Admin Portals group.', fix: 'Test with a specific app such as Azure portal, or check real sign-ins in the logs.' }],
  psBody: `    Conditions  = @{
${ADMIN_ROLES_PS}
        Applications = @{ IncludeApplications = @("MicrosoftAdminPortals") }
    }
    GrantControls = @{ Operator = "OR"; AuthenticationStrength = @{ Id = "${AUTH_STRENGTH_IDS.mfa}" } }`,
  summary: 'Microsoft admin portals are where admins change settings. This policy adds MFA in front of those websites specifically. It overlaps with CAB-02 on purpose: it gives you a separate rule for the portals that you can make stricter later.',
  problem: ['An admin\'s browser session is a powerful thing to steal. Requiring MFA on the admin portals keeps that door locked even if other policies change.'],
  how: { body: ['When an admin opens one of the listed portals, Entra checks their roles and asks for MFA that meets the strength you chose.'] },
  userSees: ['An MFA prompt when they open an admin portal, unless they already did MFA in this session.'],
  whoOut: ['Only your emergency access accounts.'],
  fits: ['Works together with CAB-02 (all resources) and CAB-04 (Azure management). Later you can add a device requirement for portals only (see CA-06 for privileged access workstations).'],
  facts: [
    ['Target', 'Microsoft Admin Portals app group', 'Exchange admin center, Azure portal, Office 365 portal, Security and Compliance Center'],
    ['Not included', 'Back-end services', 'PowerShell and Graph are covered by other policies'],
    ['What If', 'Does not match the app group', 'Test with a specific app'],
    ['Grant', 'Authentication strength: MFA', 'Microsoft\'s current recommended control'],
  ],
  myths: [{ myth: 'This covers every way an admin can change settings.', reality: 'It covers the admin websites. Scripts and APIs go elsewhere, so keep CAB-02 on.' }],
  refs: [{ title: 'Require MFA for admins accessing Microsoft admin portals', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-old-require-mfa-admin-portals' }],
  rollout: {
    title: 'Adding a portal lock before an audit',
    situation: 'An auditor asked for proof that admin portals require MFA. CAB-02 already exists, but the auditor wants a specific control.',
    objective: 'A named, documented policy for admin portals, switched on without disrupting admins.',
    scope: 'Admin roles; Microsoft Admin Portals only.',
    prerequisites: ['CAB-02 already on.', 'All admins registered for MFA.'],
    pilot: 'Report-only for a few days, checking admin sign-ins to the Azure portal and Exchange admin center.',
    phases: ['Create in report-only.', 'Review portal sign-ins.', 'Switch on.', 'Export the policy JSON for the auditor.'],
    risks: [{ risk: 'Confusing overlap with CAB-02.', mitigation: 'Name both clearly and document why both exist.' }],
    success: ['Policy on and evidence exported.', 'No admin locked out.', 'Auditor\'s control satisfied.'],
  },
  trouble: {
    title: 'An admin is blocked from the Azure portal',
    situation: 'An admin opens the Azure portal and sees "You cannot access this right now".',
    questions: [
      { question: 'Does the admin\'s method meet the strength?', check: 'Sign-in → Conditional Access tab → `Authentication strength` details.', interpretation: 'An unsupported method (for example an external MFA provider) does not meet authentication strength.' },
      { question: 'Is another policy also applying?', check: 'Conditional Access tab: any other Failure rows.', interpretation: 'Another policy (for example a device requirement) may be the real cause.' },
    ],
    decision: [
      ['Method does not meet strength', 'User-side gap', 'Register a supported method, or use Require MFA if you rely on an external provider'],
      ['Different policy failed', 'Not this policy', 'Follow that policy\'s guide'],
    ],
  },
});

const CAB_04 = makeBeginnerPolicy({
  id: 'CAB-04',
  short: 'MFA for Azure Management',
  title: 'Require MFA for Azure Management',
  subtitle: 'Anyone managing Azure resources, in the portal, CLI or PowerShell, needs MFA',
  oneLiner: 'Everyone who manages Azure (portal, Azure CLI, Azure PowerShell) must use MFA.',
  policyName: 'CA004-AllUsers-AzureManagement-RequireMFA',
  before: [
    '**Know what is covered:** The target is **Windows Azure Service Management API**. It covers the Azure portal and tools like Azure CLI and Azure PowerShell that manage Azure resources.',
    '**Find automation that uses user accounts:** Scripts that sign in to Azure with a username and password will break. Move them to managed identities or service principals first. Policies scoped to users do not apply to service principals.',
  ],
  assign: [
    '**Pick users:** Under `Users` → `Include`, select `All users`. (Anyone could be given Azure access later, so cover everyone.)',
    '**Exclude your safety net:** Under `Exclude` → `Users and groups`, tick `CA-Exclude-EmergencyAccess`.',
    '**Pick the app:** Under `Target resources` → `Resources` → `Include` → `Select resources`, choose **Windows Azure Service Management API**.',
  ],
  settings: [
    ['Users: Include', '`All users`', 'Anyone given Azure rights later is covered automatically'],
    ['Users: Exclude', 'Emergency access group', 'Break-glass must always work'],
    ['Target resources', '`Windows Azure Service Management API`', 'Portal, CLI and PowerShell for Azure resources'],
    ['Grant', '`Require multifactor authentication`', 'Stops a password alone from managing Azure'],
  ],
  controlTitle: 'Require MFA',
  control: [
    '**Open Grant:** Under `Access controls` → `Grant`, select `Grant access`.',
    '**Tick Require multifactor authentication** and select **Select**.',
  ],
  test: ['**Check scripts:** Look for sign-ins to Azure from user accounts with no MFA in the report-only results; those are scripts that will break.'],
  when: [{ label: 'Any tenant with an Azure subscription', text: 'Even a small Azure subscription can run up large bills or expose data if taken over.' }],
  nuances: [
    { title: 'Microsoft also enforces MFA for Azure', body: 'Microsoft has been rolling out mandatory MFA for Azure sign-ins. Your own policy keeps control in your hands and shows up in your logs.' },
    { title: 'Be careful not to lock yourself out', body: 'Microsoft warns to understand Conditional Access before targeting this app. Always keep the emergency access accounts excluded.' },
  ],
  fixes: [{ issue: 'A nightly Azure script fails after go-live', cause: 'It signs in as a user with a password and cannot do MFA.', fix: 'Move it to a managed identity or service principal (see APP-06).' }],
  psBody: `    Conditions  = @{
        Users        = @{ IncludeUsers = @("All"); ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>") }
        Applications = @{ IncludeApplications = @("797f4846-ba00-4fd7-ba43-dac1f8f63013") } # Windows Azure Service Management API
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("mfa") }`,
  summary: 'Azure is where your servers, databases and storage live. This policy makes everyone use MFA before they can manage Azure resources, whether they use the website or command-line tools.',
  problem: ['A stolen password that can manage Azure can delete servers, copy data or start expensive resources. MFA stops a password on its own from doing that.'],
  how: { body: ['When someone requests access to the Azure management API (through the portal, CLI or PowerShell), Entra applies this policy and asks for MFA.'] },
  userSees: ['An MFA prompt when they open the Azure portal or sign in with Azure CLI or PowerShell.'],
  whoOut: ['Your emergency access accounts. Automation should not use user accounts at all; move it to managed identities or service principals instead of excluding it.'],
  fits: ['CAB-01 already covers all resources. This policy is a named, Azure-specific rule you can make stricter later (for example require a compliant device for Azure management).'],
  facts: [
    ['Target app', 'Windows Azure Service Management API', 'Covers portal, CLI and PowerShell for Azure resources'],
    ['App ID', '`797f4846-ba00-4fd7-ba43-dac1f8f63013`', 'Used in PowerShell and Graph'],
    ['Service principals', 'Not affected by user policies', 'Move automation off user accounts'],
    ['Grant', 'Require multifactor authentication', 'Microsoft\'s template control'],
  ],
  myths: [{ myth: 'Only the Azure portal is covered.', reality: 'Azure CLI and Azure PowerShell use the same management API, so they are covered too.' }],
  refs: [{ title: 'Require MFA for Azure management', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-old-require-mfa-azure-mgmt' }],
  rollout: {
    title: 'A small dev team with one Azure subscription',
    situation: 'A 30 person software company has developers using Azure CLI daily and a backup script that signs in as a user.',
    objective: 'MFA for all Azure management without breaking the backup.',
    scope: 'All users; Azure management only.',
    prerequisites: ['Backup script moved to a managed identity.', 'Developers registered for MFA.'],
    pilot: 'Report-only for one week while watching CLI sign-ins.',
    phases: ['Move the backup script.', 'Create in report-only.', 'Review results.', 'Switch on.'],
    risks: [{ risk: 'Developers\' long-running CLI sessions prompt again.', mitigation: 'Tell them in advance; it is a one-time prompt per session.' }],
    success: ['All Azure management sign-ins show MFA.', 'Backup still runs.', 'No developer locked out.'],
  },
  trouble: {
    title: 'Azure CLI shows an MFA error in a pipeline',
    situation: 'A build pipeline that runs `az login` with a user account starts failing.',
    questions: [
      { question: 'Is it a user account or a service principal?', check: 'Sign-in logs: interactive/non-interactive user tabs vs service principal sign-ins.', interpretation: 'A user account in a pipeline cannot answer an MFA prompt.' },
    ],
    decision: [
      ['Pipeline uses a user account', 'Wrong identity type', 'Switch to a service principal or workload identity federation (APP-06)'],
      ['Person at a terminal', 'Expected prompt', 'Complete MFA when asked'],
    ],
  },
});

const CAB_05 = makeBeginnerPolicy({
  id: 'CAB-05',
  short: 'Secure MFA Registration',
  title: 'Securing Security Info Registration',
  subtitle: 'Stop an attacker with only a password from registering their own MFA',
  oneLiner: 'Users can only add or change their MFA methods from a trusted location, or after proving who they are.',
  policyName: 'CA005-AllUsers-RegisterSecurityInfo-TrustedOrStrongAuth',
  before: [
    '**Know the risk:** If someone steals a password before the real user sets up MFA, the attacker could register *their* phone as the user\'s MFA. This policy closes that gap.',
    '**Set up named locations:** In `Entra ID → Conditional Access → Named locations`, add your office IP ranges and tick **Mark as trusted location**.',
    '**Turn on Temporary Access Pass (TAP):** A TAP is a time-limited code an admin gives a new user so they can register securely from anywhere (AUTH-02).',
  ],
  assign: [
    '**Pick users:** `Include` → `All users`.',
    '**Exclude:** `All guest and external users` (Temporary Access Pass does not work for guests) and the `CA-Exclude-EmergencyAccess` group.',
    '**Pick the action, not an app:** Under `Target resources`, switch the drop-down to **User actions** and tick **Register security information**.',
    '**Add the location condition:** Under `Conditions` → `Locations` → `Configure: Yes` → `Include: Any location` → `Exclude: All trusted locations`.',
  ],
  settings: [
    ['Users: Include', '`All users`', 'Everyone registers MFA at some point'],
    ['Users: Exclude', 'Guests, emergency access group', 'TAP does not work for guests'],
    ['Target', 'User action: `Register security information`', 'Applies only when someone adds or changes MFA methods'],
    ['Locations', 'Any location, except trusted locations', 'From the office, registration works as normal'],
    ['Grant', '`Require authentication strength` (MFA)', 'Outside the office you must prove who you are first; a TAP counts'],
  ],
  controlTitle: 'Require Strong Proof Outside Trusted Locations',
  control: [
    '**Open Grant:** Under `Access controls` → `Grant`, select `Grant access`.',
    '**Choose the strength:** Tick `Require authentication strength` and pick the built-in **Multifactor authentication** strength (a Temporary Access Pass satisfies it).',
    '**Select** to save.',
  ],
  test: ['**Test from home:** With a test user, try to add a method at `mysignins.microsoft.com/security-info` from outside the office. Report-only should show the policy would require MFA.'],
  when: [{ label: 'Before or together with CAB-01', text: 'Lock registration down before you push everyone to register MFA.' }],
  exclusions: [{ tag: 'NOTE', color: 'sky', item: 'Guests', note: 'Temporary Access Pass does not work for guests. Microsoft gives a separate guest version: block registration outside trusted locations.' }],
  nuances: [
    { title: 'Windows Hello and macOS Platform SSO from July 6, 2026', body: 'Microsoft says policies targeting Register security information will also apply when users register Windows Hello for Business or macOS Platform SSO credentials from July 6, 2026. Test in report-only.' },
    { title: 'New starters need a TAP', body: 'A brand new user has no MFA yet. Outside the office, they need a Temporary Access Pass from IT to register.' },
  ],
  fixes: [{ issue: 'New starter working from home cannot set up MFA', cause: 'They are outside a trusted location and have no method yet.', fix: 'Issue a single-use Temporary Access Pass (AUTH-02).' }],
  psBody: `    Conditions  = @{
        Users        = @{
            IncludeUsers  = @("All")
            ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>")
            ExcludeGuestsOrExternalUsers = @{ GuestOrExternalUserTypes = "internalGuest,b2bCollaborationGuest,b2bCollaborationMember,b2bDirectConnectUser,otherExternalUser,serviceProvider"; ExternalTenants = @{ "@odata.type" = "#microsoft.graph.conditionalAccessAllExternalTenants"; MembershipKind = "all" } }
        }
        Applications = @{ IncludeUserActions = @("urn:user:registersecurityinfo") }
        Locations    = @{ IncludeLocations = @("All"); ExcludeLocations = @("AllTrusted") }
    }
    GrantControls = @{ Operator = "OR"; AuthenticationStrength = @{ Id = "${AUTH_STRENGTH_IDS.mfa}" } }`,
  summary: 'Setting up MFA is itself a security moment. This policy says: you can add or change your MFA methods freely from the office, but anywhere else you must first prove who you are (with existing MFA or a Temporary Access Pass). That stops an attacker with only a password from enrolling their own phone.',
  problem: ['If MFA registration only needs a password, a stolen password can be turned into a fully "MFA-protected" account owned by the attacker.'],
  how: { body: ['This policy targets a **user action**, not an app. It runs when a user opens the security info page to add or change methods. Entra checks where they are: inside a trusted location, nothing extra; outside, they must meet the MFA strength first.'] },
  userSees: ['In the office: the normal "add a method" screens. At home with MFA already set up: an MFA prompt first. A new starter at home: asked for the Temporary Access Pass IT gave them.'],
  whoOut: ['Guests (TAP does not work for them; use Microsoft\'s guest variant that blocks registration outside trusted locations) and the emergency access accounts.'],
  fits: ['Turn this on before CAB-01 pushes everyone to register. Pairs with AUTH-02 (Temporary Access Pass) for onboarding.'],
  facts: [
    ['Target', 'User action: Register security information', 'Not an app'],
    ['Trusted locations', 'Excluded', 'Office registrations work as normal'],
    ['Temporary Access Pass', 'Satisfies MFA', 'How new starters register remotely'],
    ['Guests', 'TAP does not work', 'Use a separate guest policy'],
    ['From July 6, 2026', 'Also applies to Windows Hello / macOS Platform SSO registration', 'Test before then'],
  ],
  myths: [{ myth: 'Registration is safe because it needs a password.', reality: 'A password is exactly what attackers steal. This policy adds a second check.' }],
  refs: [{ title: 'Protect security info registration with Conditional Access', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-security-info-registration' }, { title: 'Temporary Access Pass', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/howto-authentication-temporary-access-pass' }],
  rollout: {
    title: 'Onboarding remote new starters safely',
    situation: 'A 120 person company hires most staff remotely. New starters currently register MFA from home with only their first-day password.',
    objective: 'New starters register using a Temporary Access Pass; nobody registers with only a password from outside the office.',
    scope: 'All members, not guests.',
    prerequisites: ['Office IPs added as a trusted named location.', 'Temporary Access Pass enabled for new starters.', 'HR onboarding checklist updated.'],
    pilot: 'Report-only for two weeks including at least one new starter.',
    phases: ['Create named location and TAP policy.', 'Create this policy in report-only.', 'Update onboarding to send a TAP by phone.', 'Switch on.'],
    risks: [{ risk: 'Service desk is flooded with TAP requests.', mitigation: 'Build TAP issuing into the onboarding checklist.' }],
    success: ['No registrations from outside trusted locations without MFA or TAP.', 'New starters onboard on day one.', 'No guest complaints.'],
  },
  trouble: {
    title: 'A user cannot add a new phone after losing the old one',
    situation: 'A user lost their phone, is working from home, and cannot add the new phone to their account.',
    questions: [
      { question: 'Is the user outside a trusted location?', check: 'Sign-in → Location and IP.', interpretation: 'Outside trusted locations, the policy asks for MFA they can no longer do.' },
      { question: 'Does the user still have any other method?', check: 'User → Authentication methods.', interpretation: 'No other method means they need a TAP.' },
    ],
    decision: [
      ['Outside office, no working method', 'Expected; policy working', 'Verify identity by phone or video, then issue a TAP'],
      ['Inside office but still blocked', 'IP not in trusted location', 'Check the named location ranges'],
    ],
  },
});

const CAB_06 = makeBeginnerPolicy({
  id: 'CAB-06',
  short: 'Block Legacy Authentication',
  title: 'Block Legacy Authentication',
  subtitle: 'Turn off the old sign-in methods that cannot do MFA',
  oneLiner: 'Blocks old protocols (like basic IMAP or POP sign-ins) that only send a password and cannot do MFA.',
  policyName: 'CA006-AllUsers-AllResources-BlockLegacyAuth',
  before: [
    '**Understand legacy authentication:** Old clients and protocols (POP, IMAP, SMTP AUTH, old Office versions) send only a username and password. They cannot show an MFA prompt, so attackers use them to get around MFA.',
    '**Find who still uses it:** `Monitoring & health → Sign-in logs` → **Add filters** → `Client app` → tick everything under **Legacy authentication clients** (for example `Exchange ActiveSync`, `IMAP4`, `POP3`, `Authenticated SMTP`, `Other clients`). Look at 30 days.',
    '**Fix those first:** Update apps, move printers and scanners to a supported mail method, and replace scripts.',
  ],
  assign: [
    '**Pick users:** `Include` → `All users`. `Exclude` → `CA-Exclude-EmergencyAccess`.',
    '**Pick apps:** `Target resources` → `Include` → `All resources`.',
    '**Pick the old clients:** `Conditions` → `Client apps` → `Configure: Yes` → untick everything except **Exchange ActiveSync clients** and **Other clients**.',
  ],
  settings: [
    ['Users', '`All users`, exclude emergency access', 'Old protocols are a back door for everyone'],
    ['Target resources', '`All resources`', 'Blocks old protocols everywhere'],
    ['Client apps', '`Exchange ActiveSync clients` + `Other clients`', 'These are the legacy authentication clients'],
    ['Grant', '`Block access`', 'They cannot do MFA, so they are blocked'],
  ],
  controlTitle: 'Block Access',
  controlShots: [{ src: 'screenshots/ms-ca-blank-policy.png', caption: 'Grant → Block access' }],
  control: ['**Open Grant:** Under `Access controls` → `Grant`, select **Block access**, then **Select**.'],
  test: ['**Check the client filter:** In report-only results, every sign-in marked would-block should have a legacy `Client app`. If modern apps show up, the client apps condition is wrong.'],
  when: [{ label: 'First policy for most tenants', text: 'Microsoft lists it in the Secure foundation set. Without it, attackers can skip MFA using old protocols.' }],
  exclusions: [{ tag: 'FIX, DO NOT EXCLUDE', color: 'sky', item: 'Scanners and old apps', note: 'Move them to a supported method instead of excluding. If you must, use a named exception group with an owner and end date.' }],
  nuances: [
    { title: 'Exchange Online already turned most basic auth off', body: 'Microsoft removed basic authentication for most Exchange Online protocols in 2022; SMTP AUTH is on its own retirement path. This policy still matters because it blocks any legacy sign-in to any app.' },
    { title: 'Do not mix Client apps with other grants', body: 'Keep this a pure Block policy. Requiring MFA for legacy clients does nothing useful, because they cannot answer.' },
  ],
  fixes: [{ issue: 'The office scanner stopped emailing scans', cause: 'It used SMTP AUTH with a username and password.', fix: 'Use a supported option such as SMTP relay through a connector or a modern-auth capable scanner app.' }],
  kql: `// Who still uses legacy authentication? (last 30 days, successful sign-ins)
SigninLogs
| where TimeGenerated > ago(30d) and ResultType == 0
| where ClientAppUsed in ("Exchange ActiveSync", "IMAP4", "POP3", "Authenticated SMTP", "Other clients",
                          "Exchange Web Services", "MAPI Over HTTP", "Offline Address Book", "Outlook Anywhere (RPC over HTTP)",
                          "Exchange Online PowerShell", "AutoDiscover")
| summarize SignIns = count(), LastSeen = max(TimeGenerated) by UserPrincipalName, ClientAppUsed, AppDisplayName
| order by SignIns desc`,
  psBody: `    Conditions  = @{
        Users          = @{ IncludeUsers = @("All"); ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>") }
        Applications   = @{ IncludeApplications = @("All") }
        ClientAppTypes = @("exchangeActiveSync", "other")
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("block") }`,
  summary: 'Old email and sign-in protocols only know how to send a username and password. They cannot ask for MFA, so attackers use them to walk around your MFA policies. This policy blocks those old protocols everywhere.',
  problem: ['Password spray attacks (trying common passwords against many accounts) mostly use legacy protocols because there is no MFA to stop them.'],
  how: { body: ['Entra looks at the **client app** of each sign-in. If it is one of the legacy types (Exchange ActiveSync or "Other clients"), the policy matches and access is blocked.'] },
  userSees: ['Modern apps work as normal. An old app or device simply fails to sign in, often with a password prompt that keeps reappearing.'],
  whoOut: ['Only the emergency access accounts. Everything else that still uses legacy authentication should be fixed, not excluded.'],
  fits: ['This is the policy that makes all your MFA policies (CAB-01 to CAB-04) actually work, because it closes the door that skips them. For the advanced version, see CA-02.'],
  facts: [
    ['Client app types blocked', 'Exchange ActiveSync clients, Other clients', 'These cover legacy authentication'],
    ['Grant', 'Block access', 'Legacy clients cannot do MFA'],
    ['Where to find users first', 'Sign-in logs, Client app filter', 'Fix them before you block'],
    ['Advanced version', 'CA-02', 'More detail and edge cases'],
  ],
  myths: [{ myth: 'We have MFA, so legacy auth does not matter.', reality: 'Legacy auth never asks for MFA. It is the way around it.' }],
  refs: [{ title: 'Block legacy authentication with Conditional Access', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-block-legacy-authentication' }],
  rollout: {
    title: 'Blocking legacy auth at a 300 person manufacturer',
    situation: 'Sign-in logs show 12 accounts using legacy protocols: 3 scanners, an ERP system that sends email over SMTP AUTH, and 8 staff using an old mail app on their phones.',
    objective: 'Zero legacy sign-ins, then block them for good.',
    scope: 'All users and all apps.',
    prerequisites: ['List of the 12 accounts and what each is.', 'Replacement plan for the scanners and ERP mail.'],
    pilot: 'Report-only for two weeks while the 12 accounts are fixed one by one.',
    phases: ['Fix the 8 phones (move to Outlook mobile).', 'Move scanners and ERP to a supported mail method.', 'Confirm no legacy sign-ins for 7 days.', 'Switch on.'],
    risks: [{ risk: 'An unknown device appears after go-live.', mitigation: 'Watch for blocked legacy sign-ins daily for two weeks and fix as they appear.' }],
    success: ['No successful legacy sign-ins.', 'Scanners and ERP still send email.', 'No permanent exclusions.'],
  },
  trouble: {
    title: 'A user\'s phone mail stopped working after go-live',
    situation: 'A user says their phone keeps asking for their password and mail will not sync.',
    questions: [
      { question: 'Which client app does the failed sign-in show?', check: 'Sign-in → Basic info → `Client app`.', interpretation: '`Exchange ActiveSync` or `Other clients` means the phone uses an old mail app.' },
    ],
    decision: [
      ['Old built-in mail app using basic auth', 'Legacy client blocked as intended', 'Move the user to Outlook mobile or a modern-auth mail app'],
      ['Modern app but still blocked', 'Policy condition is wrong', 'Check Client apps only has the two legacy options ticked'],
    ],
  },
});

export const CA_BEGINNER_A = [CAB_01, CAB_02, CAB_03, CAB_04, CAB_05, CAB_06];
