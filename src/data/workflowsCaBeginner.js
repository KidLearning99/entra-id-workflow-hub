// Conditional Access for Beginners (CAB-00 .. CAB-17).
// One runbook per common Conditional Access policy, written in plain words for people new to Entra ID.
// Grounded in Microsoft Learn: Conditional Access policy templates and the policy-* how-to articles.
import { CA_BEGINNER_A } from './workflowsCaBeginnerA.js';
import { CA_BEGINNER_B } from './workflowsCaBeginnerB.js';
import { CA_BEGINNER_C } from './workflowsCaBeginnerC.js';

const LEARN_CAB = {
  overview: { title: 'What is Conditional Access?', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/overview' },
  templates: { title: 'Conditional Access policy templates', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-policy-common' },
  reportOnly: { title: 'Report-only mode', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-report-only' },
  whatIf: { title: 'The What If tool', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/what-if-tool' },
  breakGlass: { title: 'Manage emergency access accounts', url: 'https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access' },
  policies: { title: 'Building a Conditional Access policy', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-policies' },
};

const CAB_00 = {
  id: 'CAB-00',
  domainId: 'ca-basics',
  scenarioTag: '0. Start Here: How Conditional Access Works',
  title: 'Start Here: How Conditional Access Works (and How Not to Lock Yourself Out)',
  subtitle: 'The if-then idea behind every policy, the safety net to build first, and how to test before you switch anything on',
  oneLiner:
    'Read this before any other Conditional Access runbook. It explains what a policy is, how Entra decides, and the four safety habits that stop you locking out your whole organisation.',
  license: 'Entra ID P1 (included in Microsoft 365 Business Premium, E3 and E5)',
  minRole: 'Conditional Access Administrator (Security Reader to look only)',
  portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/Policies',
  steps: [
    {
      stepNumber: 1,
      title: 'Find Conditional Access and Look Around First',
      where: 'Entra admin center → Entra ID → Conditional Access → Policies',
      screenshots: [{ src: 'screenshots/ms-ca-policies-list.png', caption: 'The Policies list: each row is one if-then rule, with its state (On, Off or Report-only)' }],
      clicks: [
        '**Sign in** to `entra.microsoft.com` with an admin account that has at least the **Conditional Access Administrator** role. If you only want to look, **Security Reader** is enough.',
        '**Open the list:** Go to `Entra ID → Conditional Access → Policies`. Each row is one policy. The **State** column tells you if it is `On` (enforced), `Off` (does nothing) or `Report-only` (records what it would do but does not block anyone).',
        '**Check for Security defaults:** If the tenant still uses **Security defaults** (a free, one-size-fits-all setting), you cannot use Conditional Access at the same time. Microsoft says to turn Security defaults off only after your replacement policies are ready.',
      ],
    },
    {
      stepNumber: 2,
      title: 'Build Your Safety Net: Two Emergency Access (Break-Glass) Accounts',
      where: 'Entra ID → Users → New user  |  Entra ID → Groups → New group',
      screenshots: [{ src: 'screenshots/orig-breakglass-1.png', caption: 'Emergency access accounts are cloud-only Global Administrators that are excluded from your policies' }],
      clicks: [
        '**Create two cloud-only accounts** (for example `breakglass1@yourtenant.onmicrosoft.com`), give them the **Global Administrator** role, long random passwords, and store the credentials somewhere safe and offline.',
        '**Put them in one group** called something like `CA-Exclude-EmergencyAccess`.',
        '**Exclude that group from every policy you create.** If a policy is set up wrong and blocks everyone, these accounts can still sign in and fix it.',
        '**Watch them:** These accounts should almost never sign in. Set up an alert when they do (see PIM-03).',
      ],
    },
    {
      stepNumber: 3,
      title: 'Create a Policy in Report-Only Mode',
      where: 'Conditional Access → Policies → + New policy (or Create new policy from templates)',
      screenshots: [{ src: 'screenshots/ms-ca-blank-policy.png', caption: 'A blank policy: Assignments (the IF part) on the left, Access controls (the THEN part) below' }],
      clicks: [
        '**Name it clearly:** Use a pattern such as `CA001-AllUsers-AllApps-RequireMFA`, so anyone can tell what it does from the list.',
        '**Fill in the IF part (Assignments):** `Users` (who), `Target resources` (which apps), and optional `Conditions` (location, device platform, risk, client app).',
        '**Fill in the THEN part (Access controls):** `Grant` (block, or allow only if MFA / compliant device / etc.) and optional `Session` controls (how long a sign-in lasts, browser restrictions).',
        '**Set Enable policy to Report-only** and select **Create**. Templates do this for you. Report-only means nobody is blocked while you watch what would happen.',
      ],
    },
    {
      stepNumber: 4,
      title: 'Test with What If and the Sign-In Logs, Then Turn It On',
      where: 'Conditional Access → Policies → What If  |  Monitoring & health → Sign-in logs → Report-only tab',
      screenshots: [
        { src: 'screenshots/ms-what-if-result.png', caption: 'What If shows which policies would apply to a chosen user, app and conditions' },
        { src: 'screenshots/ms-report-only-signin.png', caption: 'The Report-only tab of a sign-in shows what each report-only policy would have done' },
      ],
      clicks: [
        '**Run What If:** Pick a normal user, an app (for example Office 365) and any conditions, then select **What If**. It lists the policies that would apply and what they would require.',
        '**Read real sign-ins:** Open a few sign-ins in the **Sign-in logs** and look at the **Report-only** tab. `Report-only: Failure` means "this user would have been blocked". Find out why before going further.',
        '**Wait at least a week** for normal users, longer if people work shifts or travel, so you see a full cycle of sign-ins.',
        '**Turn it on for a small group first,** then everyone. Change **Enable policy** from `Report-only` to `On`. Keep the emergency access group excluded.',
      ],
    },
  ],
  rulesAndNuances: {
    whenToApply: [
      { label: 'Before your first policy', text: 'Do steps 2 to 4 once. Every other CAB runbook assumes you have emergency access accounts and test in report-only first.' },
      { label: 'When you inherit a tenant', text: 'Read every existing policy and write down what each one does before you add anything new. Policies combine, so a new one can interact with an old one.' },
    ],
    exclusions: [
      { tag: 'MUST EXCLUDE', color: 'rose', item: 'Emergency access (break-glass) group', note: 'Excluded from every policy so a mistake can always be undone.' },
      { tag: 'CHECK FIRST', color: 'sky', item: 'Service accounts and sync accounts', note: 'Accounts used by scripts or by Entra Connect Sync cannot do MFA. Find them before you target All users. Policies scoped to users do not apply to service principals (apps).' },
    ],
    nuances: [
      { title: 'All matching policies apply together', body: 'Entra does not pick one policy. It finds every policy that matches the sign-in and the user must satisfy all of them. If any one says Block, the answer is Block.' },
      { title: 'Templates exclude only you', body: 'A policy made from a template excludes only the admin who created it. Add your emergency access group yourself after it is created.' },
    ],
  },
  troubleshootingFixes: [
    { issue: 'A user says "I am blocked" after a new policy', cause: 'The user matched a policy whose grant they could not meet (for example MFA not registered, or a non-compliant device).', fix: 'Open the failed sign-in in Sign-in logs → Conditional Access tab. It names the policy and the control that failed. Fix the user side (register MFA, enrol the device) or adjust the policy.' },
    { issue: 'Cannot select Report-only or Create is greyed out', cause: 'Your account lacks the Conditional Access Administrator role, or Security defaults is still on.', fix: 'Get the role through PIM, and plan the move away from Security defaults.' },
  ],
  diagnosticKql: `// Which policies are in report-only and how often would they block?
SigninLogs
| where TimeGenerated > ago(7d)
| mv-expand CA = ConditionalAccessPolicies
| extend PolicyName = tostring(CA.displayName), Result = tostring(CA.result)
| where Result startswith "reportOnly"
| summarize SignIns = count(), Users = dcount(UserPrincipalName) by PolicyName, Result
| order by PolicyName asc, SignIns desc`,
  diagnosticPs: `Connect-MgGraph -Scopes "Policy.Read.All" -NoWelcome
# List every Conditional Access policy with its state, so you know what already exists
Get-MgIdentityConditionalAccessPolicy -All |
  Select-Object DisplayName, State, CreatedDateTime, ModifiedDateTime |
  Sort-Object DisplayName | Format-Table -AutoSize`,
  deployPs: `Connect-MgGraph -Scopes "Group.ReadWrite.All" -NoWelcome
# Create the group that holds your two emergency access accounts.
# Add the accounts to it, then exclude this group from every Conditional Access policy.
New-MgGroup -DisplayName "CA-Exclude-EmergencyAccess" -MailEnabled:$false -MailNickname "ca-exclude-emergency" -SecurityEnabled:$true \`
  -Description "Emergency access accounts. Excluded from all Conditional Access policies."`,
  theory: {
    summary:
      'Conditional Access is a set of **if-then rules** that Entra checks every time someone signs in. **If** this person, using this app, from this place or device, under these conditions, **then** let them in, ask for more proof (like MFA), or block them. Think of it as a security guard at the door who has a written list of rules: the guard reads every rule that applies to you, and you must pass all of them. Policies only run **after** the password (first factor) is checked, so Conditional Access decides what happens next, not whether the password was right.',
    concepts: [
      {
        heading: 'The two halves of every policy: IF (assignments) and THEN (access controls)',
        body: [
          '**Assignments** answer "does this policy apply to this sign-in?". They are **Users** (who, with optional exclusions), **Target resources** (which apps or actions), and **Conditions** such as user risk, sign-in risk, device platform, location, client app type, and device filters. If the sign-in matches all the assignments, the policy applies.',
          '**Access controls** answer "what must happen now?". **Grant** controls either **Block** access or **Grant** access only if requirements are met: MFA, an authentication strength, a compliant device, a hybrid joined device, an approved client app, an app protection policy, a password change, or terms of use. With several grant requirements you choose **Require all** (AND) or **Require one** (OR). **Session** controls shape the session after sign-in, such as sign-in frequency and persistent browser.',
        ],
      },
      {
        heading: 'How Entra decides when several policies match',
        body: [
          'Entra collects **every** policy that matches the sign-in. Then it combines them: the user must satisfy every requirement from every matching policy. If any matching policy says **Block**, access is blocked, whatever the others say. There is no "priority" order you can set.',
          'This is why a new policy can surprise you. A user who passed policy A yesterday may now also match policy B. Always run **What If** for a few typical users before you switch a policy on.',
        ],
      },
      {
        heading: 'Report-only, What If, and the sign-in logs: your three test tools',
        body: [
          '**Report-only** mode runs the policy and records the result in the sign-in logs, but never blocks or prompts. A result of `Report-only: Failure` means the user would have been blocked; `Report-only: User action required` means they would have been prompted (for example for MFA).',
          '**What If** lets you pick a user, app and conditions and shows which policies would apply. It is a simulation, so it is quick, but it only knows what you tell it.',
          'The **Sign-in logs** show the truth for real sign-ins. Each sign-in has a **Conditional Access** tab (policies that were on) and a **Report-only** tab. When a user is blocked, this is the first place to look.',
        ],
      },
      {
        heading: 'Why emergency access accounts come first',
        body: [
          'A Conditional Access mistake can block every admin, including you. Microsoft recommends two cloud-only emergency access accounts with Global Administrator, excluded from your policies, with credentials stored safely, and monitored so you know if they are ever used. They are your way back in if a policy goes wrong.',
          'Also check for accounts that cannot pass a policy, such as the Entra Connect Sync account or old service accounts used by scripts. Policies scoped to users do not apply to service principals (apps); to control apps you use Conditional Access for workload identities.',
        ],
      },
      {
        heading: 'Security defaults vs Conditional Access',
        body: [
          '**Security defaults** is a free on/off switch that turns on basic protection (MFA registration, MFA for admins, blocking legacy authentication) for everyone. It is good for small tenants without Entra ID P1. **Conditional Access** needs Entra ID P1 (included in Microsoft 365 Business Premium, E3 and E5) and lets you decide exactly who, what and when.',
          'You cannot use both at the same time. If you move from Security defaults to Conditional Access, build the replacement policies first (in report-only), then turn Security defaults off and your policies on, so there is no gap.',
        ],
      },
      {
        heading: 'The beginner policy set, in order',
        body: ['Microsoft groups its templates into a "Secure foundation" set that every organisation should start with. A sensible order for a beginner is:'],
        bullets: [
          '**CAB-06 Block legacy authentication** (old protocols that cannot do MFA).',
          '**CAB-02 / CAB-03 / CAB-04 MFA for admins, admin portals and Azure management.**',
          '**CAB-05 Securing security info registration** (protects how users set up MFA).',
          '**CAB-01 MFA for all users.**',
          '**CAB-07 MFA for guests.**',
          '**CAB-08 / CAB-09 device-based policies** once devices are managed in Intune.',
          '**CAB-12 / CAB-13 risk-based policies** if you have Entra ID P2.',
          '**CAB-10, CAB-11, CAB-14, CAB-15, CAB-16, CAB-17** as your needs grow.',
        ],
      },
    ],
    keyFacts: {
      title: 'Conditional Access Basics at a Glance',
      headers: ['Fact', 'Value', 'Why it matters'],
      rows: [
        ['Licence', 'Entra ID P1', 'Included in Microsoft 365 Business Premium, E3 and E5; risk conditions need P2'],
        ['When policies run', 'After the first factor (password) is checked', 'Conditional Access decides what happens next, not whether the password was right'],
        ['Several policies match', 'All apply; any Block wins', 'There is no priority order to set'],
        ['New policies from templates', 'Created in Report-only', 'Templates exclude only the admin who created them'],
        ['Security defaults', 'Cannot be on at the same time as Conditional Access', 'Plan the switch so there is no gap'],
        ['Least privilege to create policies', 'Conditional Access Administrator', 'Do not use Global Administrator for daily policy work'],
      ],
    },
    licensing: [
      '**Entra ID P1** for Conditional Access. **Entra ID P2** for user risk and sign-in risk conditions.',
      '**Conditional Access Administrator:** create and edit policies. **Security Reader** or **Global Reader:** view only.',
    ],
    signals: [
      { source: 'Sign-in logs → Conditional Access tab', tells: 'Which policies applied to a real sign-in and whether each succeeded, failed or was not applied.' },
      { source: 'Sign-in logs → Report-only tab', tells: 'What report-only policies would have done.' },
      { source: 'What If tool', tells: 'Which policies would apply to a user, app and conditions you choose.' },
      { source: 'Audit logs (category Policy)', tells: 'Who created, changed or deleted a policy, and when.' },
      { source: 'Insights and reporting workbook', tells: 'Impact of each policy across all users over time.' },
    ],
    misconceptions: [
      { myth: 'The policy at the top of the list wins.', reality: 'There is no order. Every matching policy applies and any Block wins.' },
      { myth: 'Report-only is safe, so it does not matter what I put in it.', reality: 'It is safe for users, but you still need to read its results. Turning on a policy you never reviewed is how lockouts happen.' },
      { myth: 'Excluding my own account is enough protection.', reality: 'Use two dedicated emergency access accounts. Your daily account can be lost, locked or changed.' },
    ],
    references: [LEARN_CAB.overview, LEARN_CAB.policies, LEARN_CAB.templates, LEARN_CAB.reportOnly, LEARN_CAB.whatIf, LEARN_CAB.breakGlass],
  },
  enterpriseScenarios: [
    {
      title: 'Your first three policies in a 50 person business moving off Security defaults',
      situation: 'A small accounting firm with 50 staff has Microsoft 365 Business Premium and Security defaults turned on. The owner wants MFA for everyone but also wants the office scanner and the bookkeeping app that signs in with a service account to keep working.',
      objective: 'Replace Security defaults with Block legacy authentication, MFA for admins, and MFA for all users, with no day where staff are unprotected and no surprise lockouts.',
      planning: {
        scope: 'All 50 staff and the two admins. The scanner account and the bookkeeping service account are checked first and handled separately. Guests are out of scope for now.',
        stakeholders: ['Owner: approves the change and the go-live date.', 'You (admin): build, test and switch the policies.', 'Office manager: tells staff what to expect and collects problems on day one.', 'Bookkeeping app vendor: confirms whether their app supports modern authentication.'],
        prerequisites: ['Two emergency access accounts created and excluded (step 2).', 'Every staff member registered for MFA (check the Authentication methods activity report).', 'Know which apps and devices still use old protocols (sign-in logs, Client app column).'],
        pilot: 'Create the three policies in report-only for one week. Each day read the Report-only tab for failures. Turn them on for the office manager and one admin for two days before everyone.',
        rollout: ['Day 1: create the three policies in report-only.', 'Days 2 to 7: review report-only results and fix the scanner and service account.', 'Day 8: turn the policies on for the pilot group.', 'Day 10: turn Security defaults off and the policies on for everyone in the same change window.'],
        rollback: 'Set the policy that causes trouble back to Report-only (takes effect in minutes). If many people are affected, turn Security defaults back on only after deleting or disabling the Conditional Access policies, because the two cannot run together.',
        monitoring: ['Sign-in logs filtered to Status = Failure and Conditional Access = Failure, daily for two weeks.', 'Any sign-in by the emergency access accounts.'],
        risks: [
          { risk: 'The scanner uses SMTP basic authentication and stops sending scans.', mitigation: 'Find it in report-only results first and move it to a supported method before Block legacy authentication goes live.' },
          { risk: 'A staff member never registered MFA and is stuck on day one.', mitigation: 'Check registration before go-live and have a Temporary Access Pass ready (see AUTH-02).' },
          { risk: 'Turning Security defaults off before the policies are on leaves a gap.', mitigation: 'Do both in the same change window.' },
        ],
      },
      successCriteria: ['All staff prompted for MFA by policy, no one unprotected during the switch.', 'Scanner and bookkeeping app still working.', 'No admin locked out; emergency accounts not used.'],
    },
    {
      title: 'A user says "I am blocked": reading the sign-in log like a pro',
      situation: 'The morning after you turned on a new policy, a user gets an error saying access is blocked by Conditional Access. You need to find out which policy did it and why, without turning policies off at random.',
      objective: 'Find the exact policy and the exact requirement that failed, fix the cause, and decide whether the policy needs to change.',
      planning: {
        scope: 'One user and one failed sign-in. Look wider only if the same error appears for others.',
        stakeholders: ['The user: gives the time, app and device.', 'You (admin): read the logs and fix.', 'Your senior or the policy owner: approves any change to the policy.'],
        prerequisites: ['Reports Reader or Security Reader to read sign-in logs.'],
        pilot: 'Not applicable.',
        rollout: ['Get the time and app from the user.', 'Find the sign-in.', 'Read the Conditional Access tab.', 'Fix the user side or adjust the policy.'],
        rollback: 'If you change the policy, note what you changed in the audit log comment and your ticket so it can be reverted.',
        monitoring: ['Check the same user signs in successfully afterwards.', 'Search for other users with the same failure that day.'],
        risks: [{ risk: 'Excluding the user "to make it work" and forgetting them.', mitigation: 'Prefer fixing the cause. If an exclusion is needed, use a named exception group and review it (see GOV-03).' }],
      },
      investigation: [
        { question: 'What exact error and code did the user see?', check: 'Ask for a screenshot or the "More details" text with the correlation ID and error code (for example `AADSTS53003`).', interpretation: '`53003` means a Conditional Access policy blocked access. `53000` means a compliant or managed device was required. `53001` means the device must be domain joined.' },
        { question: 'Which sign-in is it?', check: 'Sign-in logs, filter by user and the time, Status = Failure.', interpretation: 'Match the app and the correlation ID so you are looking at the right event.' },
        { question: 'Which policy failed?', check: 'Open the sign-in → Conditional Access tab. Look for Result = Failure.', interpretation: 'The row names the policy and the grant control that was not met.' },
        { question: 'Was the user supposed to be in scope?', check: 'Open the policy and compare its Users, Target resources and Conditions with the sign-in details (app, device platform, location).', interpretation: 'If the user should not be in scope, the assignments are too wide. If they should, the user needs to meet the control.' },
        { question: 'Can the user meet the control?', check: 'Authentication methods for MFA, Intune for device compliance.', interpretation: 'Not registered or non-compliant means fix the user side. Registered and compliant but still failing means look at the policy settings again.' },
      ],
      decision: {
        title: 'What to do next',
        headers: ['What you found', 'What it means', 'Action'],
        rows: [
          ['Policy says Block and user is in scope by design', 'Working as intended', 'Explain to the user why; offer the approved way (for example a managed device)'],
          ['Policy requires MFA, user has no method registered', 'User-side gap', 'Issue a Temporary Access Pass so they can register (AUTH-02)'],
          ['Policy requires compliant device, device is not compliant', 'Device-side gap', 'Check Intune compliance for the device and fix the failing setting'],
          ['User should never have been in scope', 'Policy assignment too wide', 'Adjust the assignments, test with What If, record the change'],
        ],
      },
      successCriteria: ['Cause found from the logs, not guessed.', 'User working without a permanent exclusion.', 'Change recorded if the policy was edited.'],
    },
  ],
};

export const CA_BEGINNER_WORKFLOWS = [CAB_00, ...CA_BEGINNER_A, ...CA_BEGINNER_B, ...CA_BEGINNER_C];
