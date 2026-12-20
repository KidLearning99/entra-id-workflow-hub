// Builds a beginner Conditional Access runbook from a short spec, so every CAB guide
// has the same easy shape: Before you start → Who and what → The control → Test → Switch on.

export const CA_PORTAL = 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/Policies';

export const LEARN_CA_BASICS = {
  templates: { title: 'Conditional Access policy templates', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-policy-common' },
  reportOnly: { title: 'Report-only mode', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-report-only' },
  whatIf: { title: 'The What If tool', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/what-if-tool' },
  grant: { title: 'Conditional Access: Grant controls', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-grant' },
  session: { title: 'Conditional Access: Session controls', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-session' },
  conditions: { title: 'Conditional Access: Conditions', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-conditions' },
  targets: { title: 'Conditional Access: Target resources', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-cloud-apps' },
  network: { title: 'Conditional Access: Network assignment (locations)', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-assignment-network' },
  authStrength: { title: 'Conditional Access authentication strength', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-authentication-strengths' },
  troubleshoot: { title: 'Troubleshoot sign-in problems with Conditional Access', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/troubleshoot-conditional-access' },
};

export const AUTH_STRENGTH_IDS = {
  mfa: '00000000-0000-0000-0000-000000000002',
  passwordless: '00000000-0000-0000-0000-000000000003',
  phishingResistant: '00000000-0000-0000-0000-000000000004',
};

const EMERGENCY_EXCLUSION = {
  tag: 'MUST EXCLUDE',
  color: 'rose',
  item: 'Emergency access (break-glass) group',
  note: 'Excluded from every policy so a mistake can always be undone (see CAB-00 step 2).',
};

export function makeBeginnerPolicy(s) {
  const n = String(Number(s.id.split('-')[1]));
  const steps = [
    {
      stepNumber: 1,
      title: 'Before You Start',
      where: s.beforeWhere || 'Entra ID → Conditional Access → Policies',
      screenshots: [{ src: 'screenshots/ms-ca-policies-list.png', caption: 'Look at the policies you already have before adding a new one' }],
      clicks: [
        '**Check your safety net:** Make sure your two emergency access accounts and the `CA-Exclude-EmergencyAccess` group exist (CAB-00 step 2).',
        ...s.before,
      ],
    },
    {
      stepNumber: 2,
      title: 'Create the Policy: Who and What',
      where: 'Entra ID → Conditional Access → Policies → + New policy',
      screenshots: [{ src: 'screenshots/ms-ca-blank-policy.png', caption: 'A new policy: Users and Target resources say who and what the rule is about' }],
      clicks: [
        '**Start a new policy:** Go to `Entra ID → Conditional Access → Policies` and select **+ New policy**. (You can also use **Create new policy from templates**; it fills most of this in for you.)',
        `**Name it:** Type \`${s.policyName}\`.`,
        ...s.assign,
      ],
      fieldTable: { title: 'Settings summary', headers: ['Setting', 'Value', 'Why'], rows: s.settings },
    },
    {
      stepNumber: 3,
      title: `Set the Control: ${s.controlTitle}`,
      where: s.controlWhere || 'New policy → Access controls → Grant',
      screenshots: s.controlShots || [{ src: 'screenshots/ca-auth-strength-grant.png', caption: 'Access controls: what the user must do (or whether they are blocked)' }],
      clicks: s.control,
    },
    {
      stepNumber: 4,
      title: 'Save in Report-Only and Test',
      where: 'Enable policy → Report-only → Create  |  Policies → What If  |  Monitoring & health → Sign-in logs',
      screenshots: [
        { src: 'screenshots/ms-what-if-result.png', caption: 'What If: check the policy applies to the right people and skips the emergency accounts' },
        { src: 'screenshots/ms-report-only-signin.png', caption: 'A real sign-in: the Report-only tab shows what this policy would have done' },
      ],
      clicks: [
        '**Save safely:** Set **Enable policy** to `Report-only` and select **Create**. Nobody is blocked or prompted yet.',
        `**Run What If for a normal user:** In \`Policies\`, select **What If**, pick a user and the details below, then select **What If**. \`${s.policyName}\` should be in **Policies that will apply**.`,
        '**Run What If for an emergency access account:** The policy should be under **Policies that will not apply**.',
        ...(s.test || []),
        '**Read real sign-ins after a few days:** `Monitoring & health → Sign-in logs` → open sign-ins → **Report-only** tab. `Report-only: Failure` means "would be blocked". Find out why before you switch on.',
      ],
    },
    {
      stepNumber: 5,
      title: 'Switch It On',
      where: `Entra ID → Conditional Access → Policies → ${s.policyName} → Enable policy`,
      screenshots: [{ src: 'screenshots/ca-policies-list.png', caption: 'After go-live the State column shows On' }],
      clicks: [
        '**Tell people first:** Send a short note saying what will change and who to contact if something breaks.',
        '**Optional pilot:** Change `Include` to a small test group for a few days, then back to the full scope.',
        '**Turn it on:** Open the policy, set **Enable policy** to `On`, and select **Save**.',
        '**Watch for a week:** Check the sign-in logs each day for failures caused by this policy.',
        ...(s.goLive || []),
      ],
    },
  ];

  const kql =
    s.kql ||
    `// How often did ${s.policyName} apply, and with what result, in the last 7 days?
SigninLogs
| where TimeGenerated > ago(7d)
| mv-expand CA = ConditionalAccessPolicies
| where tostring(CA.displayName) == "${s.policyName}"
| summarize SignIns = count(), Users = dcount(UserPrincipalName) by Result = tostring(CA.result)
// Results: success, failure, notApplied, reportOnlySuccess, reportOnlyFailure, reportOnlyInterrupted ...`;

  const diagnosticPs = `Connect-MgGraph -Scopes "Policy.Read.All" -NoWelcome
# Show the settings of ${s.policyName} so you can check them against the Settings summary
$P = Get-MgIdentityConditionalAccessPolicy -All | Where-Object DisplayName -eq "${s.policyName}"
$P | Select-Object DisplayName, State
$P.Conditions | ConvertTo-Json -Depth 6
$P.GrantControls | ConvertTo-Json -Depth 6
$P.SessionControls | ConvertTo-Json -Depth 6`;

  const deployPs = `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess", "Policy.Read.All" -NoWelcome
# Creates ${s.policyName} in REPORT-ONLY mode. Nobody is blocked until you switch it to On.
# Replace <EMERGENCY-ACCESS-GROUP-ID> with the object ID of your CA-Exclude-EmergencyAccess group first.
$Policy = @{
    DisplayName = "${s.policyName}"
    State       = "enabledForReportingButNotEnforced"
${s.psBody}
}
New-MgIdentityConditionalAccessPolicy -BodyParameter $Policy`;

  const r = s.rollout;
  const t = s.trouble;

  return {
    id: s.id,
    domainId: 'ca-basics',
    scenarioTag: `${n}. ${s.short}`,
    title: s.title,
    subtitle: s.subtitle,
    oneLiner: s.oneLiner,
    license: s.license || 'Entra ID P1 (included in Microsoft 365 Business Premium, E3 and E5)',
    minRole: s.minRole || 'Conditional Access Administrator',
    portalUrl: CA_PORTAL,
    steps,
    rulesAndNuances: {
      whenToApply: s.when,
      exclusions: [EMERGENCY_EXCLUSION, ...(s.exclusions || [])],
      nuances: s.nuances,
    },
    troubleshootingFixes: s.fixes,
    diagnosticKql: kql,
    diagnosticPs,
    deployPs,
    theory: {
      summary: s.summary,
      concepts: [
        { heading: 'What problem this solves', body: s.problem },
        { heading: 'How Entra applies it, step by step', body: s.how.body || [], bullets: s.how.bullets },
        { heading: 'What the user sees', body: s.userSees },
        { heading: 'Who to leave out, and why', body: s.whoOut },
        { heading: 'How it fits with your other policies', body: s.fits },
        ...(s.extraConcepts || []),
      ],
      keyFacts: { title: 'Key facts', headers: ['Fact', 'Value', 'Why it matters'], rows: s.facts },
      licensing: [
        s.licenseNote || '**Entra ID P1** for Conditional Access (included in Microsoft 365 Business Premium, E3 and E5).',
        '**Conditional Access Administrator:** create and edit the policy. **Security Reader:** look only.',
      ],
      signals: [
        { source: 'Sign-in logs → Conditional Access tab', tells: 'Whether this policy applied to a sign-in, and if it succeeded or failed.' },
        { source: 'Sign-in logs → Report-only tab', tells: 'What the policy would have done while it is in report-only.' },
        { source: 'What If tool', tells: 'Whether the policy would apply to a user, app and device you choose.' },
        ...(s.signals || []),
      ],
      misconceptions: s.myths,
      references: [...s.refs, LEARN_CA_BASICS.templates, LEARN_CA_BASICS.reportOnly],
    },
    enterpriseScenarios: [
      {
        title: r.title,
        situation: r.situation,
        objective: r.objective,
        planning: {
          scope: r.scope,
          stakeholders: r.stakeholders || [
            'You (admin): build, test and switch on the policy.',
            'Manager or owner: approves the change and the date.',
            'Service desk: knows what users will see and how to help.',
          ],
          prerequisites: r.prerequisites,
          pilot: r.pilot,
          rollout: r.phases,
          rollback: r.rollback || 'Set **Enable policy** back to `Report-only`. New sign-ins stop being affected within minutes, and nothing is deleted, so you can switch it on again later.',
          monitoring: [
            `Sign-in logs filtered to failures from \`${s.policyName}\`, daily for the first two weeks.`,
            ...(r.monitoring || []),
          ],
          risks: r.risks,
        },
        successCriteria: r.success,
      },
      {
        title: t.title,
        situation: t.situation,
        objective: t.objective || 'Find the cause from the logs, fix it, and avoid a permanent exclusion.',
        planning: {
          scope: t.scope || 'The affected user or users and the failed sign-ins. Look wider only if the same error shows up for others.',
          stakeholders: ['The user: gives the time, app and device.', 'You (admin): read the logs and fix.', 'Policy owner: approves any change to the policy.'],
          prerequisites: ['Reports Reader or Security Reader to read sign-in logs.'],
          pilot: 'Not applicable.',
          rollout: ['Get the details from the user.', 'Find the failed sign-in.', 'Read why the policy failed.', 'Fix the cause and confirm the user can sign in.'],
          rollback: 'If you change the policy, record what you changed so it can be put back.',
          monitoring: ['Confirm the user signs in successfully afterwards.', 'Search for others with the same failure that day.'],
          risks: [{ risk: 'Excluding the user "to make it work" and forgetting about it.', mitigation: 'Fix the cause instead. If an exception is unavoidable, use a named exception group with an owner and an end date.' }],
        },
        investigation: [
          { question: 'What error did the user see?', check: 'Ask for a screenshot of the error, including the `More details` section (error code and correlation ID).', interpretation: t.errorMeaning || '`53003` = blocked by a Conditional Access policy. `50074` / `50076` = MFA required. `53000` = compliant or managed device required.' },
          { question: 'Did this policy cause it?', check: 'Sign-in logs → find the sign-in → **Conditional Access** tab.', interpretation: `If \`${s.policyName}\` shows **Failure**, this policy caused it. If another policy failed, go to that policy\'s guide.` },
          ...t.questions,
        ],
        decision: { title: 'What to do next', headers: ['What you found', 'What it means', 'Action'], rows: t.decision },
        successCriteria: ['Cause proven from the sign-in log, not guessed.', 'User working without a permanent exclusion.', 'Any policy change recorded.'],
      },
    ],
  };
}
