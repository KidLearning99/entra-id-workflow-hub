// Theory & enterprise scenarios: Risky Users & Identity Protection core runbooks (IDP-01 .. IDP-03).
// IDP-06 (sign-in risk triage, true vs false positive) lives in theoryRiskyUsers.js; this file cross-references it.
// Grounded in Microsoft Learn: howto-identity-protection-configure-risk-policies, concept-identity-protection-policies,
// howto-identity-protection-remediate-unblock, concept-session-lifetime, concept-conditional-access-grant,
// users-revoke-access, refresh-tokens, concept-primary-refresh-token, concept-continuous-access-evaluation,
// token-theft-playbook, concept-assignment-network, concept-workload-identity-risk, workload-identity (CA).

import { LEARN_IDP } from './theoryRiskyUsers.js';

const L = {
  configure: { title: 'Configure and enable risk policies', url: 'https://learn.microsoft.com/en-us/entra/id-protection/howto-identity-protection-configure-risk-policies' },
  policies: { title: 'Risk-based access policies (Require risk remediation control)', url: 'https://learn.microsoft.com/en-us/entra/id-protection/concept-identity-protection-policies' },
  grant: { title: 'Conditional Access: Grant controls', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-grant' },
  sessionLifetime: { title: 'Conditional Access adaptive session lifetime (sign-in frequency every time)', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-session-lifetime' },
  userExperience: { title: 'Self-remediation experience with ID Protection and Conditional Access', url: 'https://learn.microsoft.com/en-us/entra/id-protection/concept-identity-protection-user-experience' },
  revokeAccess: { title: 'Revoke user access in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity/users/users-revoke-access' },
  refreshTokens: { title: 'Refresh tokens in the Microsoft identity platform (token revocation)', url: 'https://learn.microsoft.com/en-us/entra/identity-platform/refresh-tokens' },
  prt: { title: 'Understanding Primary Refresh Token (PRT)', url: 'https://learn.microsoft.com/en-us/entra/identity/devices/concept-primary-refresh-token' },
  cae: { title: 'Continuous access evaluation', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-continuous-access-evaluation' },
  inboxRule: { title: 'Get-InboxRule (Exchange PowerShell)', url: 'https://learn.microsoft.com/en-us/powershell/module/exchangepowershell/get-inboxrule' },
  workloadRisk: { title: 'Securing workload identities with ID Protection', url: 'https://learn.microsoft.com/en-us/entra/id-protection/concept-workload-identity-risk' },
  workloadCa: { title: 'Conditional Access for workload identities', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/workload-identity' },
  mdaAnomaly: { title: 'Defender for Cloud Apps anomaly detection policies (Impossible travel suppression)', url: 'https://learn.microsoft.com/en-us/defender-cloud-apps/anomaly-detection-policy' },
};

export const THEORY_RISKY_USERS_CORE = {
  // =====================================================================================
  'IDP-01': {
    theory: {
      summary:
        'Risk-based Conditional Access answers two different questions with two different policies. **Sign-in risk** asks "is this request really the owner?" and the fix is to make the person prove it again, right now, with MFA or a stronger authentication strength. **User risk** asks "is this identity known to an attacker?" and the fix is to repair the identity: a secure password change, or session revocation for passwordless users, which is what **Require risk remediation** manages for you. The design decisions are which risk levels trigger each policy (coverage versus interruptions), which grant control repairs each kind of user, and whether every cohort can actually complete the remediation you demand. A policy that demands something the user cannot do (no MFA method registered, no password writeback, a guest account) remediates nothing: it blocks the user and lands on the service desk. Learn gives 1 October 2026 as the retirement date of the legacy ID Protection user risk and sign-in risk policies, so Conditional Access is the only place to build these policies.',
      concepts: [
        {
          heading: 'How risk reaches Conditional Access, and why there are two policies',
          body: [
            'During each sign-in, ID Protection runs its real-time detections and hands Conditional Access two values: the sign-in risk level of this request and the current user risk level of the account. Policies whose risk condition matches then apply their grant and session controls. Offline detections arrive later (see IDP-06 for the 5 to 10 minute and up to 48 hour timings), so they cannot change the decision for the sign-in that already happened. They raise user risk instead, which is enforced at the user\'s next token request. For CAE-capable Microsoft 365 clients, high user risk is also a critical event, so Exchange, SharePoint, Teams and Graph can reject the existing token without waiting for it to expire.',
            'Microsoft explicitly warns against putting sign-in risk and user risk conditions in the same policy. The two conditions need different remediations, and a combined policy only applies when both conditions match at once, which quietly leaves gaps. Build one sign-in risk policy and one user risk policy (plus cohort-specific variants where needed), each targeting **All resources**.',
          ],
        },
        {
          heading: 'Choosing risk levels: coverage versus interruptions',
          body: [
            'A policy only fires when the risk level matches the levels you selected. Applying a control only at **High** keeps interruptions rare, but every Low and Medium detection passes through untouched, and some real compromises never reach High. Selecting Medium or Low adds prompts. Microsoft\'s baseline is: sign-in risk **Medium and High** requires MFA (as an authentication strength) with sign-in frequency **Every time**, and user risk **High** requires risk remediation.',
            'The cost of a Medium sign-in risk policy is low because the remediation is just an MFA prompt that the real user passes in seconds, and passing it marks the risk Remediated with the detail `User passed multifactor authentication`. That self-remediation is also what stops unremediated sign-in risk from accumulating into user risk. For user risk the remediation is heavier (a password change or a full reauthentication), which is why High is the usual threshold. Detections that never reach your configured level still need a human, which is the triage process in IDP-06.',
            'Organisations that are largely passwordless see far fewer risky users, because most detections that accrue user risk are password driven. Microsoft\'s guidance for phishing-resistant passwordless users is to investigate and act on any Medium user risk as well, and to block High risk users until they are investigated.',
          ],
        },
        {
          heading: 'Require risk remediation vs Require password change vs Block',
          body: [
            '**Require risk remediation** is the adaptive control and the current recommendation for High user risk. ID Protection picks the remediation based on the threat and the user\'s authentication method. A user with a password-related detection (leaked credentials, password spray, a session involving a compromised password) is made to complete a secure password change, after which their previous sessions are revoked. A passwordless user with a non-password detection (anomalous token, unfamiliar sign-in properties) has their sessions revoked and must sign in again. If threat intelligence shows an attacker-added device, that device object is disabled and the user\'s sessions are revoked. Selecting the control automatically adds **Require authentication strength** and makes **Sign-in frequency: Every time** mandatory, so the user is prompted to reauthenticate immediately after revocation. The risk is remediated after that second successful sign-in.',
            '**Require password change** is the older control. It only works for users who have a password and are registered for MFA, must target All resources (so an attacker cannot change the password through a different app and reset the account risk), and cannot be combined with other controls such as a compliant device. **Block access** remediates nothing; it holds the user until an administrator acts, and it is the right choice only for cohorts that cannot self-remediate at all.',
            'When a user falls into several user risk policies, precedence applies: **Block** overrides everything, and **Require risk remediation** overrides **Require password change**. Microsoft recommends assigning each user to only one of these at a time. **Require risk remediation** is not supported for external and guest users, because Entra cannot revoke sessions for them. A separate preview control, **Require Identity Verification**, remediates risk through a verified identity check and is not interchangeable with the adaptive control.',
          ],
        },
        {
          heading: 'Why sign-in frequency Every time matters',
          body: [
            'Without a sign-in frequency control, a risky request that arrives with a session or refresh token that already carries an MFA claim can satisfy "require MFA" without anyone being prompted. **Every time** forces full reauthentication whenever the session is evaluated, so a risky sign-in has to prove itself again rather than ride an earlier proof. Conditional Access allows five minutes of clock skew, so a user who just completed MFA is not prompted twice within five minutes. The `everyTime` value is only available for risky users, risky sign-ins and Intune device enrollment.',
            'Two cautions. Every time without an MFA or authentication strength grant can cause sign-in loops. And for token theft detections (Anomalous token, Attacker in the Middle, Token issuer anomaly, Verified threat actor IP, Microsoft Entra threat intelligence), Microsoft no longer auto-remediates sessions that carry an MFA claim: the user risk policy has to drive a password change or reauthentication (see IDP-06). Use the built-in **Multifactor authentication** authentication strength rather than the plain MFA checkbox so passkey and Windows Hello users satisfy the policy, and the **Passwordless MFA** or **Phishing-resistant MFA** strength for passwordless cohorts (see CA-03).',
          ],
        },
        {
          heading: 'What self-remediation needs before you switch it on',
          body: [
            'Self-remediation only works if the user can already do what the policy asks. Users must be registered for MFA before they face a remediation prompt; an unregistered user is blocked and needs an administrator. That is why an MFA registration campaign, and a check of the registration report, comes before enforcement, not after. Letting a risky user register MFA in the middle of a risky sign-in would let the attacker register their own method.',
            'The risk remediation password flow is a **password change**, not self-service password reset: the user knows their current password, passes MFA, and sets a new one. The risk detail then reads `User performed secured password reset`, which Learn calls out as a confusing system label for a secure change. A reset through SSPR also remediates user risk. But a user who simply changes their password some other way, outside the risk remediation flow, does not meet the secure password change requirement and stays at risk, unless the hybrid on-premises setting below applies.',
            'Before enabling the policies, Microsoft recommends investigating and remediating existing active risks. A tenant that switches on a High user risk policy with a backlog of old High risk users forces every one of them into remediation on day one, and some of those users will be the ones who cannot complete it.',
          ],
        },
        {
          heading: 'Hybrid users: writeback and the on-premises password change setting',
          body: [
            'For users synchronised from Active Directory, the password lives on-premises. A secure password change done in the cloud has to be written back, so **password writeback** must be enabled for synced users to self-remediate. If writeback is broken, synced users who hit the policy are stuck (see HYB-03 for the writeback pipeline).',
            'The opt-in setting **Allow on-premises password change to reset user risk** (ID Protection, Settings, configurable by at least a Security Operator) covers the other direction. With **password hash synchronisation** enabled, a hybrid user who changes their password on-premises, for example with Ctrl+Alt+Del on a hybrid-joined device, has their user risk remediated automatically. Microsoft recommends securing the on-premises change process itself (for example requiring MFA before an on-premises self-service change), because the setting means an on-premises change is now trusted to clear cloud risk.',
            'Service desk resets done in Active Directory can also remediate, but only if PHS is on with temporary password synchronisation configured, the on-premises setting is enabled, SSPR is enabled, and the admin ticks **User must change password at next logon** last. Leaked credentials detection for on-premises passwords also depends on PHS; a cloud reset then remediates it for both cloud and on-premises passwords.',
          ],
        },
        {
          heading: 'Exclusions, guests and service accounts',
          body: [
            'Exclude emergency access accounts from both policies so a misbehaving risk score can never lock out recovery. Service accounts and service principals are not stopped by user-scoped Conditional Access at all; protect service principals with Conditional Access for workload identities (see IDP-03 and APP-09) and replace scripted user accounts with managed identities where possible.',
            'Guests need their own decision because Require risk remediation is unsupported for them. A common pattern is to scope the user risk policy to members and cover guests with a sign-in risk MFA policy plus cross-tenant MFA trust (see CA-07), rather than accidentally blocking every risky guest with no way to remediate.',
            'Roll out in report-only first and review the Report-only results in the sign-in logs. Report-only shows which policies would have applied but cannot show that a user would have been able to remediate, so pair it with pilot tests using simulated detections (Anonymous IP address, generated with the Tor browser on a test account, is the easiest to produce safely).',
          ],
        },
      ],
      keyFacts: {
        title: 'Risk Policy Design Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Microsoft baseline: sign-in risk policy', 'Medium and High; MFA authentication strength; sign-in frequency Every time', 'Cheap self-remediation that stops sign-in risk rolling into user risk'],
          ['Microsoft baseline: user risk policy', 'High; Require risk remediation', 'One control that handles password and passwordless users'],
          ['Added automatically by Require risk remediation', 'Require authentication strength + Sign-in frequency Every time (mandatory)', 'User reauthenticates straight after sessions are revoked'],
          ['User risk control precedence', 'Block > Require risk remediation > Require password change', 'Overlapping policies give surprising results; one policy per user'],
          ['Require password change restrictions', 'All resources only; cannot be combined with other controls such as compliant device', 'Prevents a password change through a side app resetting risk'],
          ['Sign-in frequency Every time clock skew', '5 minutes', 'Users are not reprompted more than once in five minutes'],
          ['Require risk remediation for guests', 'Not supported', 'Guests need a separate design'],
          ['Legacy ID Protection risk policies', 'Retirement date 1 October 2026', 'Leftover legacy toggles are not a control; use Conditional Access'],
        ],
      },
      licensing: [
        '**Entra ID P2** (or Microsoft Entra Suite) is required for risk-based Conditional Access policies.',
        '**Conditional Access Administrator:** least privileged role to create or edit the risk policies.',
        '**Security Administrator:** least privileged role for ID Protection risk policy settings. **Security Operator** can enable **Allow on-premises password change to reset user risk** and dismiss user risk.',
        '**User Administrator:** reset passwords. Generating a temporary password from the ID Protection blade needs both Security Operator and User Administrator.',
        'Require Identity Verification (preview) has its own identity verification licensing; do not assume the P2 user risk licence covers it.',
      ],
      signals: [
        { source: 'SigninLogs', tells: '`RiskLevelDuringSignIn`, `RiskState`, `RiskDetail`, the `ConditionalAccessPolicies` result for each risk policy, and whether the user was prompted or blocked.' },
        { source: 'Sign-in logs Report-only tab / Conditional Access insights and reporting workbook', tells: 'Which users the risk policies would have hit before enforcement, and how many would have been blocked rather than prompted.' },
        { source: 'AADRiskyUsers', tells: 'Current user risk state and detail. `remediated` with a secure password change detail proves self-remediation works end to end for a cohort.' },
        { source: 'AADUserRiskEvents', tells: 'Which detections drive risk, their timing (real-time or offline) and level, to set thresholds with evidence.' },
        { source: 'Authentication methods: User registration details', tells: 'Users in scope who are not MFA registered and would be blocked instead of prompted.' },
        { source: 'AuditLogs', tells: 'Password changes and resets (cloud and writeback), security info registrations, and edits to the risk policies themselves.' },
      ],
      misconceptions: [
        { myth: 'One policy with both sign-in risk and user risk conditions is simpler.', reality: 'Microsoft warns against combining them. A combined policy only fires when both match and cannot apply the right remediation to each.' },
        { myth: 'Setting everything to High is the safe, low-noise choice.', reality: 'High-only leaves Low and Medium risk completely unchallenged. A Medium sign-in risk MFA prompt costs the real user seconds.' },
        { myth: 'Any password change clears user risk.', reality: 'Only a secure password change in the remediation flow, an SSPR reset, an admin temporary password, or an on-premises change with the opt-in hybrid setting and PHS remediates it.' },
        { myth: 'Passwordless users cannot be remediated, so they must be blocked.', reality: 'Require risk remediation revokes their sessions and requires a fresh sign-in with the configured authentication strength.' },
        { myth: 'Report-only proves the rollout is safe.', reality: 'It shows which policies would apply, not whether each user can complete remediation. MFA registration and writeback must be verified separately.' },
      ],
      references: [L.configure, L.policies, L.grant, L.sessionLifetime, LEARN_IDP.remediate, L.userExperience, LEARN_IDP.levels],
    },
    enterpriseScenarios: [
      {
        title: 'Designing and rolling out risk-based Conditional Access for a 6,000 person hybrid organisation',
        situation:
          'A 6,000 person healthcare group with on-premises Active Directory synced by Entra Connect (PHS on, password writeback on). About 400 clinical staff sign in passwordless with passkeys and do not know a password. There are roughly 900 B2B guests from partner clinics. The tenant relied on the legacy ID Protection risk policies, and the risky users report has a backlog of about 120 High risk users, some more than a year old.',
        objective:
          'Every member account is covered by a sign-in risk policy and a user risk policy that its cohort can actually self-remediate, with no unplanned lockouts, the backlog cleared, and guests handled by deliberate design rather than by accident.',
        planning: {
          scope: 'In: all member users, all resources. Out of the user risk policy: guests (Require risk remediation is unsupported for them; they get the sign-in risk MFA policy and cross-tenant MFA trust instead, see CA-07), the two emergency access accounts, and directory sync service accounts. Service principals are handled in IDP-03 and APP-09.',
          stakeholders: [
            'Identity engineering: owns policy design, naming and report-only analysis.',
            'Service desk: handles remediation calls during the pilot and runs the "user cannot remediate" playbook.',
            'Clinical IT lead: confirms which passwordless staff use shared workstations and how they reauthenticate.',
            'AD and sync team: confirms password writeback and PHS health and owns the on-premises password change process.',
            'SOC: works the existing High risk backlog (IDP-06) before enforcement.',
            'Change advisory board: approves each enforcement phase.',
          ],
          prerequisites: [
            'Entra ID P2 assigned to all members in scope.',
            'MFA registration report showing every in-scope member registered, or a registration campaign completed first.',
            'Password writeback tested end to end with a cloud password change on a synced test user.',
            'Decision recorded on **Allow on-premises password change to reset user risk**, with MFA in front of any on-premises self-service change.',
            'Existing High and Medium risk users investigated and remediated, or dismissed with a recorded reason.',
            'Emergency access accounts excluded and their sign-ins alerting (see AUD-01).',
          ],
          pilot: 'Two weeks with the identity team, the service desk and 50 volunteers from each cohort (hybrid office staff, cloud-only staff, passwordless clinicians). Both policies enforced for the pilot group, report-only for everyone else. Generate real detections safely: sign a pilot test account in through the Tor browser to raise Anonymous IP address sign-in risk, and use **Confirm user compromised** on a test account to force High user risk. Evidence: the risk detail shows Remediated with the expected detail for each cohort, the number of service desk calls, and any user who was blocked instead of prompted.',
          rollout: [
            'Phase 0 (week 1): clear the risky user backlog and finish the MFA registration campaign. Nothing is enforced.',
            'Phase 1 (weeks 2 to 3): create `CA-IDP01-SignInRisk-MedHigh-MFAStrength-EveryTime` and `CA-IDP01-UserRisk-High-RequireRiskRemediation` in report-only for all members. Review the Report-only results daily.',
            'Phase 2 (weeks 3 to 5): pilot enforcement as above. Fix every cohort that could not remediate before moving on.',
            'Phase 3 (week 6): enforce the sign-in risk policy for all members (low friction, MFA prompt only).',
            'Phase 4 (week 7): enforce the user risk policy for all members. Passwordless clinicians use the same policy because Require risk remediation revokes their sessions instead of asking for a password.',
            'Phase 5 (week 8): guest design live: sign-in risk MFA policy scoped to guests, user risk policy excludes guests, SOC reviews risky guests weekly.',
          ],
          rollback: 'Each policy can be switched back to report-only in seconds by a Conditional Access Administrator; the change applies at the next token evaluation. For an individual user who is stuck, the service desk escalates to an identity engineer who checks the cause (unregistered, writeback, guest) and either issues a temporary password, which remediates the risk, or dismisses the risk after a SOC review. Users are never excluded from the policy as a quick fix without a ticket and an expiry date.',
          monitoring: [
            'Daily: sign-ins where a risk policy result was `failure` (blocked rather than remediated), grouped by cohort. Any non-zero count for a cohort pauses the next phase.',
            'Daily: `AADRiskyUsers | where RiskState == "atRisk" and RiskLevel == "high"` older than 24 hours (target zero after Phase 4).',
            'Weekly: share of risky sign-ins self-remediated by MFA versus needing admin action.',
            'Alert: any change to either risk policy in AuditLogs.',
          ],
          risks: [
            { risk: 'Unregistered users are blocked instead of prompted.', mitigation: 'Registration campaign and coverage report are a hard gate before Phase 3.' },
            { risk: 'A writeback outage blocks every synced user who hits the user risk policy.', mitigation: 'Writeback health alerting and a documented manual path (admin temporary password) for the outage window.' },
            { risk: 'Overlapping old and new user risk policies apply a different control than expected.', mitigation: 'One user risk policy per user; remove leftover custom user risk policies before Phase 4. Block wins over everything.' },
            { risk: 'Guests caught by a Require risk remediation policy with no way to remediate.', mitigation: 'Guests and external users excluded from that policy by design and covered by Phase 5.' },
            { risk: 'On-premises password change trusted to clear cloud risk without MFA.', mitigation: 'Only enable the hybrid setting once the on-premises self-service change requires MFA.' },
          ],
        },
        decision: {
          title: 'Control by Cohort',
          headers: ['Cohort', 'Policy and control', 'Why'],
          rows: [
            ['Cloud-only members with passwords', 'Sign-in risk Medium+High: MFA strength + Every time. User risk High: Require risk remediation.', 'Microsoft baseline; secure password change in the cloud.'],
            ['Hybrid synced members', 'Same policies; writeback on; optionally the on-premises password change setting with PHS.', 'A cloud change must be written back; an on-premises change only clears risk with the opt-in setting.'],
            ['Passwordless members (passkeys)', 'Sign-in risk: Passwordless or Phishing-resistant MFA strength + Every time. User risk: Require risk remediation.', 'The adaptive control revokes sessions instead of demanding a password they do not know.'],
            ['B2B guests', 'Sign-in risk MFA policy; excluded from the user risk policy; SOC review.', 'Require risk remediation is not supported for guests.'],
            ['Emergency access, sync service accounts', 'Excluded and monitored.', 'Risk scoring must never block recovery or sync.'],
          ],
        },
        successCriteria: [
          'Both policies enforced for all members, with zero cohorts showing blocked-instead-of-remediated sign-ins in the final week.',
          'Risky user backlog at zero High risk users older than 24 hours.',
          'At least 90 percent of risky sign-ins self-remediated without service desk involvement.',
          'Guest handling documented and live, with no guest blocked by a policy it cannot satisfy.',
        ],
      },
      {
        title: 'After enforcement: users stuck in a password change loop and hybrid users still at risk',
        situation:
          'Two weeks after the user risk policy was enforced at a 2,500 person engineering firm, the service desk has 30 tickets. Some users are told they must change their password but are not registered, and cannot continue. A second group of hybrid users say they already changed their password at the office with Ctrl+Alt+Del but are still prompted. A third group report a prompt loop on one line-of-business web app.',
        objective:
          'Find the cause for each group, unblock the affected users safely without dismissing real risk, and fix the configuration so the pattern stops.',
        planning: {
          scope: 'The 30 users with tickets, plus anyone else with the same failure pattern in sign-in logs. The policy stays enforced unless more than one cohort is failing systemically.',
          stakeholders: [
            'Identity engineer: owns the diagnosis and configuration fixes.',
            'Service desk: collects the exact error text, time and device for each user.',
            'SOC analyst: confirms the risk on each user is not a live compromise before any dismissal.',
            'AD and sync team: checks writeback and PHS health.',
          ],
          prerequisites: [
            'Security Operator (dismiss risk), User Administrator (temporary passwords), Security Reader or Reports Reader (logs).',
            'Two weeks of sign-in logs in Log Analytics for cross-user queries (see AUD-01).',
          ],
          pilot: 'Not a rollout. Validate each fix on two affected users before applying it to the rest.',
          rollout: [
            'Group the tickets by error and cohort using sign-in logs, not ticket text.',
            'Work the investigation questions below for one user in each group.',
            'Apply the fix for each cause, then retest with the two validation users.',
            'Unblock the remaining users and close tickets with the cause recorded.',
          ],
          rollback: 'If a fix causes new problems (for example the hybrid setting is enabled before on-premises changes require MFA and the security team objects), switch the setting back off in ID Protection Settings; it only affects future on-premises changes.',
          monitoring: [
            'Daily for one week: sign-ins where the user risk policy result is a failure, by cohort. Target zero new tickets with the same cause.',
            '`AADRiskyUsers` where `RiskDetail` shows a secure password change or an admin temporary password, to confirm remediation now lands.',
          ],
          risks: [
            { risk: 'Dismissing risk to close tickets quickly hides a real compromise.', mitigation: 'SOC confirms each user\'s detections are benign (IDP-06) before any dismissal; otherwise use a temporary password, which remediates properly.' },
            { risk: 'Registering MFA for a risky user while an attacker may hold the password.', mitigation: 'Issue a Temporary Access Pass after out-of-band identity verification, not self-service registration (see AUTH-02).' },
            { risk: 'Excluding stuck users from the policy "until it is fixed" and never adding them back.', mitigation: 'No exclusions without a ticket and an expiry date; fix the cause instead and let the policy remediate.' },
          ],
        },
        investigation: [
          {
            question: 'Is the user registered for MFA at all?',
            check: 'User registration details, or the user\'s Authentication methods blade.',
            interpretation: 'Not registered means the policy cannot be satisfied and the user is blocked by design. Verify identity out of band, issue a TAP, register methods, then let the policy remediate. Then close the registration gap for the whole cohort.',
          },
          {
            question: 'Is the user synced from AD, and is password writeback working?',
            check: 'The user\'s `onPremisesSyncEnabled` value, Entra Connect writeback health, and AuditLogs for a failed writeback of the attempted change.',
            interpretation: 'A synced user with broken writeback cannot complete the cloud password change. Restore writeback; meanwhile an admin temporary password remediates.',
          },
          {
            question: 'Did the hybrid user change their password on-premises, and is the on-premises setting enabled?',
            check: 'ID Protection Settings: **Allow on-premises password change to reset user risk**; PHS status; the user\'s risk history after the change.',
            interpretation: 'If the setting is off or PHS is not running, an on-premises change does not remediate risk, so the user is still prompted. Enable it (with MFA protecting on-premises changes) or have the user complete the cloud flow.',
          },
          {
            question: 'Does the user pass MFA but stay at risk?',
            check: 'Risk history: which detections are active. Look for token theft detections (Anomalous token, Attacker in the Middle, Token issuer anomaly).',
            interpretation: 'For those detections MFA no longer remediates. The user must complete the secure password change or reauthentication the policy demands. This is working as designed; check the session evidence (IDP-06) before calling it a false positive.',
          },
          {
            question: 'Is a second user risk policy applying a different control?',
            check: 'Sign-in log Conditional Access tab: every policy that applied and its grant controls.',
            interpretation: 'A leftover Block policy overrides Require risk remediation, and Require risk remediation overrides Require password change. Consolidate to one user risk policy per user.',
          },
          {
            question: 'Is the loop on one app caused by Every time without an MFA grant?',
            check: 'The policy that applied on the looping sign-ins and its grant and session controls.',
            interpretation: 'Sign-in frequency Every time without an MFA or authentication strength grant can loop. Pair the session control with the grant.',
          },
          {
            question: 'Is the user a guest?',
            check: '`UserType` in the sign-in log.',
            interpretation: 'Require risk remediation is not supported for guests. Exclude guests from that policy and use the guest design from the first scenario.',
          },
        ],
        decision: {
          title: 'Cause and Fix',
          headers: ['Evidence', 'Cause', 'Fix'],
          rows: [
            ['Not registered for MFA', 'Registration gap', 'Verify out of band, TAP, register; registration campaign for the cohort'],
            ['Synced user, writeback errors', 'Writeback broken', 'Restore writeback; admin temporary password meanwhile'],
            ['Changed password on-premises, still at risk', 'Hybrid setting off or PHS missing', 'Enable the on-premises setting with PHS, or complete the cloud flow'],
            ['Token theft detection active, user passed MFA', 'Working as designed', 'Complete secure change or reauthentication; investigate per IDP-06'],
            ['Two user risk policies applied', 'Precedence conflict', 'One user risk policy per user'],
            ['Guest account', 'Unsupported control', 'Exclude guests from Require risk remediation'],
          ],
        },
        successCriteria: [
          'Every ticket closed with a named cause from the matrix, not "risk dismissed".',
          'No new tickets with the same cause in the following two weeks.',
          'No risk dismissed without SOC confirmation that the detections were benign.',
        ],
      },
    ],
  },

  // =====================================================================================
  'IDP-02': {
    theory: {
      summary:
        'Containing a compromised account is a race against **persistence**, and the order matters because each kind of access the attacker holds is killed by a different action. Disabling the account stops new tokens and invalidates the user\'s PRTs. Revoking sessions invalidates refresh tokens and browser session cookies. CAE then pushes the revocation to Exchange, SharePoint, Teams and Graph, typically within minutes. None of those remove the footholds the attacker built while inside: their own MFA method, a device they registered, an OAuth app the user consented to, an inbox rule or forwarding address, a change made with the victim\'s admin rights. Remove those, rotate the credential, and only then give the account back to the user through a controlled recovery. A password reset on its own, done first, mostly warns the attacker.',
      concepts: [
        {
          heading: 'The token map: what the attacker can be holding',
          body: [
            '**Access tokens** are what apps present to APIs. By default they last a random 60 to 90 minutes (75 on average). When both client and resource support CAE they can be long-lived, up to 28 hours, because the resource listens for revocation events instead of relying on expiry. **Refresh tokens** let a client get new access tokens silently, and are what token replay attacks usually steal. **Session cookies** do the same for browser sign-in. The **Primary Refresh Token (PRT)** is the device-bound token on Windows, iOS and Android that gives single sign-on across apps on that device.',
            'Separate from all of these, an application that does its own session management (most SAML SaaS apps) issues its own session cookie after Entra signs the user in. Entra cannot revoke that cookie; the app only finds out when it next sends the user back to Entra, or when provisioning deactivates the user there.',
          ],
        },
        {
          heading: 'Why a password reset alone does not contain the account',
          body: [
            'Learn\'s token revocation table shows the problem. A user changing their own password, or using SSPR, revokes password-based tokens and cookies, but **tokens and cookies obtained through non-password authentication stay alive**. An admin reset in the Entra admin center still leaves non-password cookies alive. Only **Revoke sessions** (an admin revoking all refresh tokens) revokes every class. And none of these touch an MFA method the attacker registered, so the attacker simply passes MFA again.',
            'The PRT has its own rules: it is invalidated when the user is disabled or deleted, when the device is disabled or deleted, and on password change only if the PRT was obtained with the password. A PRT on a device the attacker registered, obtained without the password, survives a password change. Disabling that device is what kills it.',
          ],
        },
        {
          heading: 'What CAE does and does not do for you',
          body: [
            'CAE lets Exchange Online, SharePoint Online, Teams and Microsoft Graph subscribe to critical events: user disabled or deleted, password changed or reset, MFA enabled for the user, admin revokes all refresh tokens, and high user risk detected by ID Protection. Critical event evaluation does not depend on Conditional Access, so it works in any tenant. The aim is near real time, but Microsoft documents latency of **up to 15 minutes** for event propagation, and `revokeSignInSessions` itself notes a small delay of a few minutes. Plan for minutes, not seconds.',
            'CAE only helps where both the client and the resource understand it. Office web apps against Exchange Online, for example, are listed as not supported. A non-CAE client keeps using its existing access token until it expires, and a third-party app keeps its own session. So after revocation, watch the logs for continued activity instead of assuming access ended at the click.',
          ],
        },
        {
          heading: 'Containment order, and the reasoning behind it',
          body: [
            'A practical order: (1) preserve evidence and scope the blast radius; (2) **block sign-in** so no new tokens can be issued; (3) **revoke sessions** so refresh tokens and cookies die and CAE fires; (4) **confirm user compromised** in ID Protection so user risk goes to High, which is itself a CAE critical event and makes the user risk policy demand remediation later; (5) **remove persistence**: attacker MFA methods, devices, OAuth grants, inbox rules and forwarding, any admin changes; (6) **reset the password**, twice in AD for hybrid accounts to mitigate pass-the-hash and replication delay; (7) **recover** the user with a Temporary Access Pass issued after out-of-band identity verification, then re-enable.',
            'Microsoft\'s token theft playbook lists a password change first in its containment list, but it also says to consider the order, and ID Protection guidance says to block the user if you suspect the attacker can reset the password or perform MFA. In a token theft or AiTM case that is almost always true, which is why blocking and revoking come before the reset here. Resetting first while the account is still enabled tells the attacker you are on to them while their tokens and methods still work.',
            'For a synced account the on-premises object is the source of authority, so Learn\'s hybrid guidance disables the account and resets the password in Active Directory as well as blocking and revoking in Entra.',
          ],
        },
        {
          heading: 'Persistence anchors to hunt before you give the account back',
          body: [
            'Attackers who get in with a stolen token or a phished session immediately try to make that access durable. Each anchor below survives revocation and a password reset unless you remove it.',
          ],
          bullets: [
            '**Authentication methods:** an Authenticator app, phone number or passkey added during the compromise window. ID Protection\'s `Suspicious credential addition` detection flags some of these. Authentication Administrator can remove methods for non-admin users; Privileged Authentication Administrator is needed for admins.',
            '**Devices:** a newly registered device gives the attacker a PRT. Disable it (Cloud Device Administrator at minimum). Disabling keeps the object for evidence; deleting also kills the PRT but loses the record (see DEV-03).',
            '**OAuth consents:** an app the user consented to with mail or file scopes is a foothold of its own that does not depend on the user\'s session. Revoke the grant and investigate the app (see APP-05).',
            '**Mailbox:** inbox rules that move, delete or forward mail, mailbox forwarding addresses, and rules hidden from Outlook. Use `Get-InboxRule -Mailbox <UPN> -IncludeHidden`. Global Reader and View-Only Organization Management cannot run this cmdlet.',
            '**Privileged changes:** role assignments, new app credentials or owners, Conditional Access edits made with the victim\'s rights. Roll back from AuditLogs (see AUD-02).',
            '**Outside Entra:** sessions in SAML SaaS apps and data the attacker already took. Deprovision or revoke in each app; Entra app provisioning typically runs every 20 to 40 minutes.',
          ],
        },
        {
          heading: 'Scoping: one account is rarely the whole incident',
          body: [
            'Before closing, pivot from the victim to the attacker: every user who signed in from the attacker\'s IPs or user agent, everyone who received the same phishing message, and every other account with new methods or devices registered from those IPs. Microsoft\'s playbook says to iterate until no new affected accounts or devices appear.',
            'In limited cases Microsoft Threat Intelligence takes remediation action itself when it has high-confidence evidence of an active campaign. Those actions appear in AuditLogs with Microsoft as the initiator and can be reversed after your own investigation. Check for them so you do not misread them as attacker activity.',
          ],
        },
        {
          heading: 'When to contain immediately and when to watch first',
          body: [
            'The playbook notes that sometimes collecting attacker details matters more than responding instantly, for example to see which other accounts the attacker touches, and that you should weigh the business effect of disabling accounts. That is a deliberate decision for the incident manager, not a default. For a business email compromise with payments at risk, or any privileged account, contain immediately. Disabling a shared production account or a key executive may need a coordinated window, but a compromised account is not left fully enabled while you decide: at minimum revoke sessions and block the attacker IPs.',
          ],
        },
      ],
      keyFacts: {
        title: 'Containment Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Default access token lifetime', 'Random 60 to 90 minutes (75 average)', 'Non-CAE apps can keep working this long after revocation'],
          ['CAE-session access token lifetime', 'Long-lived, up to 28 hours', 'Revocation depends on CAE events, not expiry'],
          ['CAE critical event latency', 'Near real time, up to 15 minutes', 'Watch the logs; do not assume an instant cut-off'],
          ['Tokens that survive a user password change or SSPR', 'Non-password-based cookies and tokens', 'Always Revoke sessions, not just reset'],
          ['PRT invalidated by', 'User disabled or deleted; device disabled or deleted; password change if the PRT was password based', 'Attacker device PRTs need the device disabled'],
          ['revokeSignInSessions and external users', 'Not revoked for B2B users; revoke in their home tenant', 'Compromised guests need their home tenant to act'],
          ['Least privileged Graph permission to revoke sessions', '`User.RevokeSessions.All`', 'Automation does not need Directory.ReadWrite.All'],
          ['Hybrid password reset during compromise', 'Reset twice in AD', 'Mitigates pass-the-hash and replication delay'],
        ],
      },
      licensing: [
        'Disable, revoke sessions, device disable and method removal work in every Entra tier. CAE critical event evaluation does not depend on Conditional Access.',
        '`Admin confirmed user compromised` is a non-premium detection; full risk detail and risk-based policies that act on the resulting High risk need **Entra ID P2**.',
        '**User Administrator:** disable non-admin users and reset their passwords. **Privileged Authentication Administrator:** disable admin accounts and manage methods for all users. **Authentication Administrator:** manage methods for non-admin users. **Cloud Device Administrator:** disable devices. **Security Operator:** confirm compromised.',
        'Exchange Online: a role that can run inbox rule cmdlets (Global Reader cannot run `Get-InboxRule`). Device isolation needs Microsoft Defender for Endpoint.',
      ],
      signals: [
        { source: 'SigninLogs and AADNonInteractiveUserSignInLogs', tells: 'Attacker IPs, ASN, user agent and session IDs. After revocation, failures with `AADSTS50173` (grant revoked) from the attacker IP show they are still trying with old tokens.' },
        { source: 'AuditLogs', tells: 'Security info registered, devices registered, consent to application, role and credential changes in the compromise window, and any Microsoft-initiated remediation.' },
        { source: 'AADUserRiskEvents / Risky users risk history', tells: 'Which detections fired (Attacker in the Middle, Anomalous token, Suspicious credential addition) and who confirmed compromise.' },
        { source: 'OfficeActivity / CloudAppEvents', tells: 'Inbox rule creation, forwarding changes, mail access and file downloads from attacker IPs, including activity with no matching sign-in row.' },
        { source: 'Exchange Online (`Get-InboxRule -IncludeHidden`, mailbox forwarding properties)', tells: 'Rules and forwarding that hide or exfiltrate mail, including rules Outlook does not show.' },
        { source: 'Defender XDR incidents and device timeline', tells: 'Phishing URL click, AiTM alert, PRT access attempts, and the device to isolate.' },
      ],
      misconceptions: [
        { myth: 'Resetting the password contains the account.', reality: 'Non-password tokens and cookies, attacker MFA methods, attacker device PRTs, OAuth grants and inbox rules all survive it.' },
        { myth: 'Revoke sessions cuts off access instantly everywhere.', reality: 'CAE can take up to 15 minutes; non-CAE clients keep access tokens until expiry; SaaS apps keep their own sessions.' },
        { myth: 'The attacker cannot come back because MFA is required.', reality: 'They registered their own method or device. Remove methods and devices added in the compromise window before re-enabling.' },
        { myth: 'If Outlook shows no suspicious rules, the mailbox is clean.', reality: 'Hidden rules do not appear in Outlook or a plain `Get-InboxRule`. Use `-IncludeHidden` and check forwarding.' },
        { myth: 'Disabling the user is enough to stop a consented app.', reality: 'Treat the OAuth grant as a separate foothold: revoke it and investigate the app.' },
      ],
      references: [L.revokeAccess, L.refreshTokens, L.prt, L.cae, LEARN_IDP.tokenTheft, LEARN_IDP.remediate, L.inboxRule],
    },
    enterpriseScenarios: [
      {
        title: 'AiTM phishing of an accounts payable officer with a vendor payment change in progress',
        situation:
          'A 1,500 person logistics company. At 10:20 Defender XDR raises an Attacker in the Middle alert and ID Protection moves an accounts payable officer to High user risk. The officer clicked a "shared invoice" link at 09:55. Since then a new Authenticator app was registered from an overseas IP, an inbox rule moves mail containing "invoice" or "bank" to RSS Feeds, and a reply went to a supplier asking to update bank details. Finance has a payment run at 15:00.',
        objective:
          'Evict the attacker completely before the payment run, stop the fraudulent bank change, preserve evidence, find any other affected accounts, and return a clean account to the officer the same day.',
        planning: {
          scope: 'The officer\'s account, mailbox, devices and consents; any account that signed in from the attacker IPs or received the same phishing email; the supplier thread. Out: full forensic imaging of the officer\'s laptop unless Defender shows malware on it.',
          stakeholders: [
            'Incident manager: owns the timeline and approvals, informs leadership.',
            'SOC analyst: runs containment and hunting.',
            'Finance controller: freezes the bank detail change and calls the supplier on a known number.',
            'Exchange administrator: removes rules and forwarding and runs a message trace.',
            'Service desk: verifies the officer\'s identity in person or by video and issues the Temporary Access Pass.',
            'Legal or privacy: assesses notification duties if mail containing personal data was read.',
          ],
          prerequisites: [
            'Pre-approved containment authority for the SOC (disable, revoke, remove methods) under the incident response policy.',
            'Roles available: User Administrator, Authentication Administrator, Cloud Device Administrator, Security Operator, and an Exchange role for inbox rules.',
            'Sign-in, audit and Office logs in Log Analytics or Sentinel (AUD-01).',
            'Temporary Access Pass enabled in the authentication methods policy (AUTH-02).',
          ],
          pilot: 'Not applicable for a live incident. Rehearse this exact sequence quarterly on a test account as a tabletop, timing each step.',
          rollout: [
            'Minute 0 to 5: export the officer\'s sign-in and audit events for the last 7 days and snapshot `Get-InboxRule -IncludeHidden` output and forwarding settings before changing anything. Finance freezes the bank change.',
            'Minute 5 to 10: block sign-in, revoke sessions, confirm user compromised. Add the attacker IPs to a named location used by a block policy.',
            'Minute 10 to 30: remove the attacker Authenticator registration, disable any device registered in the window, revoke OAuth grants created in the window, delete the hidden rule and any forwarding.',
            'Minute 30 to 60: hunt for other users signing in from the attacker IPs and for other recipients of the phishing message; contain any found the same way.',
            'Minute 60 to 90: reset the password, verify identity out of band, issue a one-time TAP, the officer registers a new method, re-enable, and confirm the user risk is remediated.',
            'Following 48 hours: monitor the attacker infrastructure and recheck risk history for late offline detections.',
          ],
          rollback: 'If evidence shows an action was not malicious (for example the new Authenticator was the officer\'s replacement phone), re-enable the account, let the officer re-register the method, and record why. Containment is designed to be reversible; deleted evidence is not, which is why the snapshot comes first.',
          monitoring: [
            'Sign-ins from the attacker IPs or ASN across the tenant: alert on any success for 14 days.',
            'Failures with `AADSTS50173` from attacker IPs after revocation: expected, and confirms old tokens are rejected.',
            'New `User registered security info` or device registration events for the officer over the next 7 days.',
            'Any new forwarding or inbox rule on finance mailboxes for 30 days.',
          ],
          risks: [
            { risk: 'A password reset first tips off the attacker while their method and tokens still work.', mitigation: 'Block and revoke first; reset after persistence is removed.' },
            { risk: 'Deleting the inbox rule destroys evidence of what was hidden.', mitigation: 'Snapshot rules and run a message trace before removal.' },
            { risk: 'Verifying identity by Teams or email while the attacker reads them.', mitigation: 'In person or video with ID, or a call to a number from HR records.' },
            { risk: 'Payment fraud succeeds on the supplier side even after the account is clean.', mitigation: 'Finance confirms bank details with the supplier on a known number and holds the payment until confirmed.' },
          ],
        },
        investigation: [
          {
            question: 'Was MFA bypassed by token theft, or did the attacker pass MFA themselves?',
            check: 'Sign-in details for the attacker IP: authentication requirement, `Previously satisfied` versus fresh MFA, and the Attacker in the Middle detection.',
            interpretation: 'AiTM relays the user\'s own MFA and steals the session, so attacker sign-ins show MFA satisfied. MFA is not evidence of safety here (see IDP-06).',
          },
          {
            question: 'What did the attacker register?',
            check: 'AuditLogs for the officer since 09:55: security info registered, device registered, consent to application.',
            interpretation: 'Each item is a persistence anchor to remove before re-enabling. Record the initiating IP for each to prove it was the attacker.',
          },
          {
            question: 'What is hidden in the mailbox?',
            check: '`Get-InboxRule -Mailbox <UPN> -IncludeHidden`, mailbox forwarding properties, and a message trace for the supplier thread.',
            interpretation: 'A rule moving finance keywords to an obscure folder is classic business email compromise. The trace shows which supplier emails the officer never saw.',
          },
          {
            question: 'Is the attacker still active after revocation?',
            check: 'Interactive and non-interactive sign-ins from attacker IPs after the revoke time; OfficeActivity from those IPs.',
            interpretation: 'Failures with grant revoked errors are expected. Any success means a foothold remains: an unremoved method, device or app grant, or a non-CAE client still holding an access token.',
          },
          {
            question: 'Are other accounts affected?',
            check: 'Sign-ins from the attacker IPs and user agent across all users; recipients of the phishing message in Defender.',
            interpretation: 'Any other success from the same infrastructure is a new victim: contain it the same way and widen the hunt.',
          },
          {
            question: 'Did the attacker use any elevated rights?',
            check: 'Role assignments for the officer; AuditLogs initiated by the officer for app, policy or user changes.',
            interpretation: 'An AP officer should have none. Any admin change made in the window is rolled back from AuditLogs (AUD-02).',
          },
        ],
        decision: {
          title: 'Finding to Action',
          headers: ['Finding', 'Action', 'Why this order'],
          rows: [
            ['Attacker session active', 'Block sign-in, revoke sessions, confirm compromised', 'Stops new tokens and fires CAE before anything else'],
            ['Attacker-registered MFA method', 'Delete before the password reset', 'Otherwise the attacker passes MFA with the new password'],
            ['Device registered in the window', 'Disable the device', 'Invalidates its PRT and keeps the object as evidence'],
            ['OAuth consent in the window', 'Revoke the grant, investigate the app (APP-05)', 'App access is a separate foothold'],
            ['Hidden inbox rule or forwarding', 'Snapshot, then remove', 'Evidence first, then stop exfiltration'],
            ['Other users on attacker IPs', 'Contain each one and widen the hunt', 'Campaigns rarely hit one person'],
          ],
        },
        successCriteria: [
          'Attacker sign-in blocked and sessions revoked within 10 minutes of the alert.',
          'All persistence anchors removed before the password reset and before re-enabling.',
          'No successful sign-in from attacker infrastructure for 14 days after containment.',
          'Fraudulent bank change stopped and the 15:00 payment run unaffected.',
          'Officer back in service the same day with a newly registered, verified method.',
        ],
      },
      {
        title: 'Building a repeatable containment runbook and automation for an MSP across customer tenants',
        situation:
          'An MSP manages 40 customer tenants through GDAP. Account compromise response is done by hand, differently by each engineer. In one recent case the engineer reset the password first and the attacker signed straight back in with their own Authenticator. In another, a mailbox forwarding rule was missed for a week.',
        objective:
          'One documented containment sequence, a script that performs and logs it consistently in any customer tenant, clear approval rules, and measured time to contain.',
        planning: {
          scope: 'Member accounts in customer tenants where the GDAP relationship includes the needed roles. Out: revocation in customer-owned third-party SaaS (handed to the customer with a checklist) and guests (revocation must happen in their home tenant).',
          stakeholders: [
            'Security practice lead: owns the runbook and approval rules.',
            'Automation engineer: builds and tests the script.',
            'Customer success managers: agree with each customer who approves containment and who verifies end users.',
            'Service desk: first responders who trigger the runbook.',
            'Customer security contacts: receive the incident report and handle their SaaS apps.',
          ],
          prerequisites: [
            'GDAP relationships include User Administrator, Authentication Administrator, Cloud Device Administrator, Security Operator and an Exchange role, or a documented escalation path where they do not.',
            'An automation identity using least privilege (for example `User.RevokeSessions.All` rather than `Directory.ReadWrite.All`), protected by PIM or certificate credentials.',
            'An agreed per-customer contact for out-of-band user verification.',
          ],
          pilot: 'Three customer tenants that volunteer, using dedicated test accounts with a deliberately planted Authenticator method, registered device, OAuth consent and hidden inbox rule. Run the script, then verify every anchor is gone and the test account is cleanly recoverable. Evidence: per-step timings and the generated log.',
          rollout: [
            'Phase 1: publish the containment order (evidence, block, revoke, confirm compromised, remove persistence, reset, recover) and the reasons for it.',
            'Phase 2: script steps 1 to 4 (evidence export, disable, revoke, confirm compromised) with a mandatory evidence snapshot.',
            'Phase 3: script the persistence report (methods, devices, grants, rules with `-IncludeHidden`, forwarding) so the engineer reviews it before anything is removed.',
            'Phase 4: pilot in the three tenants, fix gaps, then roll out to all tenants with the required roles.',
            'Phase 5: quarterly tabletop per customer tier and a review of time to contain.',
          ],
          rollback: 'Every scripted action is logged with before and after values so it can be reversed (re-enable the account, re-enable a device, let the user re-register a legitimate method). The script never deletes devices or rules without the reviewed persistence report, so automation never destroys evidence.',
          monitoring: [
            'Per incident: time from alert to block, and from block to persistence removed. Targets under 15 and 60 minutes.',
            'Per incident: successful sign-ins from attacker infrastructure in the 14 days after containment (target zero).',
            'Monthly: incidents where the account was re-compromised, which signals a missed anchor.',
          ],
          risks: [
            { risk: 'The automation identity becomes a high-value target across 40 tenants.', mitigation: 'Least-privilege permissions, certificate credentials, Conditional Access for the workload identity (APP-09), and sign-in alerting.' },
            { risk: 'GDAP lacks a needed role in some tenants and the script half completes.', mitigation: 'Preflight role check per tenant; missing roles trigger the escalation path before an incident.' },
            { risk: 'Engineers skip the review and bulk-delete legitimate methods.', mitigation: 'Removal requires the reviewed report, and a second engineer for executives and admins.' },
            { risk: 'Customer SaaS apps keep attacker sessions.', mitigation: 'The incident report includes the customer\'s SaaS checklist and confirms completion.' },
          ],
        },
        successCriteria: [
          'Every in-scope compromise contained with the same sequence and a complete log.',
          'Median time to block under 15 minutes across tenants.',
          'Zero re-compromises caused by a missed persistence anchor in the first two quarters.',
          'Every customer tenant has either the required GDAP roles or a tested escalation path.',
        ],
      },
    ],
  },

  // =====================================================================================
  'IDP-03': {
    theory: {
      summary:
        'Most Identity Protection false positives are a data problem, not a model problem. The risk engine sees the **public egress IP** of a request, not the user\'s laptop, so corporate NAT, VPN and SASE egress, split tunnels, mobile carriers and privacy relays all distort what "familiar" looks like. Good tuning fixes the inputs: tell Entra which egress ranges are genuinely yours (trusted named locations), give accurate verdict feedback, and tag the same ranges in Defender for Cloud Apps. Bad tuning loosens the outputs: excluding noisy users, raising thresholds, or trusting shared infrastructure. Every trust you add is something an attacker can inherit, so only trust what is provably dedicated to your organisation. Workload identities need their own approach because they cannot do MFA, their detections are offline, and Conditional Access can only block them.',
      concepts: [
        {
          heading: 'What the risk engine actually sees',
          body: [
            'Location and network evidence come from the public IP that reached Entra. For a device on a private network that is the NAT address, not its `10.x` address. When a cloud proxy or VPN is in the path, Entra evaluates the proxy\'s IP. The `X-Forwarded-For` header is deliberately not used, because nothing proves it came from a trusted source, so a vendor cannot fix this by inserting the user\'s address.',
            'Three patterns dominate false positives as a result. One egress IP carries hundreds of users, so a user arriving there for the first time looks unfamiliar. A split tunnel sends identity traffic out one city and app traffic out another, which can look like travel. And egress pools that rotate across regions make one user appear to jump between cities. Atypical travel already filters some of this: its model weeds out familiar devices and VPNs used by other users in the directory, and it needs about 14 days or 10 sign-ins of history before it fires.',
          ],
        },
        {
          heading: 'Trusted named locations: what marking a range trusted does',
          body: [
            'A named location of IPv4 or IPv6 ranges can be marked **trusted**. Conditional Access can then include or exclude it and, importantly for tuning, sign-ins from trusted named locations **improve the accuracy of ID Protection\'s risk calculation and lower the user\'s sign-in risk**. Learn says trusted locations are used in "some" detections to reduce false positives; trust does not suppress every detection, and detections such as Leaked credentials or threat intelligence are not about location at all.',
            'Limits: up to 195 named locations, up to 2,000 IP ranges per location, and only CIDR masks larger than /8. A location marked trusted cannot be deleted until the trusted flag is removed. The legacy **MFA trusted IPs** list also counts as trusted, accepts IPv4 only, and is not recommended; move those ranges into named locations.',
            'Named locations matter to CAE too. When the egress seen by Entra and the egress seen by Exchange or SharePoint differ, Learn\'s guidance is that named locations must contain **all** dedicated egress IPs seen by both Entra and the resource providers, and that non-dedicated or non-enumerable IPs must never be added because that weakens security. If only the identity egress is enumerable, clients get default one-hour tokens instead of long-lived CAE tokens (see CA-05).',
          ],
        },
        {
          heading: 'Dedicated versus shared SASE egress',
          body: [
            'A SASE or secure web gateway service usually egresses from a pool of IPs shared by every customer in that region. Marking that pool trusted lowers the risk of every sign-in from it, including sign-ins by other tenants\' users and by an attacker who buys a seat on the same service. If any Conditional Access policy also relaxes MFA or device requirements for trusted locations, the damage is larger still. So the rule is: trust an IP only if it is **contractually dedicated** to your organisation and you can enumerate it.',
            'Options when the egress is shared: buy dedicated egress IPs from the vendor; use a product that restores the original source IP (Microsoft\'s Global Secure Access offers **source IP restoration** so Entra sees the user\'s real public IP); or stop relying on IP trust and use device-based conditions, which Learn notes are easier to manage than keeping a cloud proxy\'s IP list current. Leaving a shared range untrusted is a perfectly good outcome; the noise it causes is usually self-remediated by the Medium sign-in risk MFA prompt from IDP-01.',
          ],
        },
        {
          heading: 'Privacy relays, consumer VPNs and anonymizers',
          body: [
            '**Anonymous IP address** is a real-time detection, available even on Free and P1, for sign-ins from IPs associated with Tor or anonymous VPNs. Consumer VPN apps and privacy relays such as Apple\'s iCloud Private Relay route traffic through shared exit infrastructure, so legitimate users can trigger anonymizer or unfamiliar-property detections. These ranges are shared by definition: never add them to a named location, trusted or otherwise, as an exception.',
            'The practical handling is a mix. The sign-in risk MFA policy absorbs the occasional prompt; users learn that personal VPNs on corporate devices cause prompts; and the endpoint team decides whether managed corporate devices should allow privacy relays at all. For a user who is noisy only because of a relay, confirming the sign-in safe after checking device and session evidence (IDP-06) is the right verdict. Excluding them from the risk policy is not.',
          ],
        },
        {
          heading: 'Fix detections where they are generated: Defender for Cloud Apps',
          body: [
            'Several risk detections, including Impossible travel, New country and Activity from anonymous IP address, come from Defender for Cloud Apps and are tuned there, not in Entra. Its Impossible travel policy has its own suppression: when the IPs on both sides of the travel are considered safe (for example **tagged as corporate** in Defender for Cloud Apps) and the sensitivity slider is not set to High, the travel is excluded. If only one side is safe, it still fires. It also has a seven day learning period and compares at country or region level.',
            'So when a VPN or egress range is confirmed as yours, Learn\'s investigation guidance is to add it to **both** Entra named locations and Defender for Cloud Apps. Doing only one leaves half the noise.',
          ],
        },
        {
          heading: 'Tuning without blinding yourself',
          body: [
            'Work from data. Group risky sign-ins by IP and ASN and count distinct users: one IP with many risky users over many weeks is usually an unmapped egress. But the same pattern also fits a password spray from one attacker IP, so check failure rates, user agents, and whether the IP is in your network team\'s inventory before you trust anything.',
            'Feedback is part of tuning. **Confirm safe** tells the model the detection was a false positive so similar sign-ins are not considered risky; **Dismiss** clears the risk but keeps evaluating similar activity and is meant for benign true positives such as a pen test (see IDP-06). Confirming safe in bulk without evidence teaches the model the wrong thing.',
            'What not to do: exclude noisy users or groups from risk policies, drop the sign-in risk policy to High only, or trust a range "temporarily". Each removes protection for everyone the change touches, and temporary trust is rarely removed.',
          ],
        },
        {
          heading: 'Workload identity risk is a different model',
          body: [
            'Service principals cannot do MFA, often have no formal lifecycle, and store secrets somewhere, so ID Protection scores them separately. Their detections (Leaked credentials, Suspicious sign-ins, Anomalous service principal activity, Suspicious API traffic, Malicious and Suspicious application, threat intelligence, admin confirmed compromised) are all **offline**. ID Protection covers single-tenant, non-Microsoft SaaS and multitenant apps; **managed identities are not in scope**.',
            '**Suspicious sign-ins** learns each service principal\'s baseline over 2 to 60 days and fires on a new IP or ASN, target resource, user agent, hosting versus non-hosting IP, country, or credential type. Learn notes that sign-ins after an **authorized configuration change** can trigger it, and that is the main false positive source: a pipeline moved to a new region, a switch from secret to certificate, a new hosting provider. Tune by routing planned changes to the security team and reviewing the detection against the change, not by ignoring the report.',
            'Conditional Access for workload identities can **only block**. It applies to single-tenant service principals registered in your tenant, must be assigned to the service principal directly (assignment through a group is not enforced), and needs Workload Identities Premium to create or edit. Without that licence you still receive the detections, with limited detail. Remediation is credential hygiene: inventory credentials on the application and service principal, add a new credential (Microsoft recommends x509 certificates), remove the compromised ones, and rotate any Key Vault secrets the service principal can read (see APP-06 and APP-09).',
          ],
        },
      ],
      keyFacts: {
        title: 'Tuning Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Effect of a trusted named location on risk', 'Improves accuracy and lowers sign-in risk', 'The main legitimate lever for egress-driven noise'],
          ['Named location limits', '195 locations; 2,000 ranges each; CIDR mask larger than /8', 'Plan large egress inventories'],
          ['X-Forwarded-For header', 'Not used for location', 'Cloud proxies show their own IP to Entra'],
          ['Atypical travel history needed', 'About 14 days or 10 sign-ins', 'New users and new egress settle over time'],
          ['Defender for Cloud Apps Impossible travel', '7 day learning; excluded when both sides are safe (for example corporate-tagged) and sensitivity is not High', 'Tag VPN and egress ranges in MDA as well as in Entra'],
          ['Workload Suspicious sign-ins baseline', '2 to 60 days; authorized configuration changes can trigger it', 'Coordinate pipeline changes with the SOC'],
          ['Workload identity CA grant', 'Block only; single-tenant SPs assigned directly', 'No MFA or self-remediation for service principals'],
          ['Workload risk scope', 'Managed identities not covered', 'Govern managed identities with access reviews instead'],
        ],
      },
      licensing: [
        '**Entra ID P2** for detection detail, risky sign-in feedback and risk-based Conditional Access.',
        '**Workload Identities Premium** for full workload risk detail and to create or edit Conditional Access policies for service principals; without it detections arrive with limited reporting detail.',
        '**Defender for Cloud Apps** (standalone or Microsoft 365 E5) for Impossible travel, New country and Activity from anonymous IP address detections and their IP range tagging.',
        '**Conditional Access Administrator:** create and edit named locations. **Security Operator:** confirm safe or dismiss. **Security Reader:** view risky workload identities.',
      ],
      signals: [
        { source: 'SigninLogs', tells: 'Risky sign-ins summarised by `IPAddress`, `AutonomousSystemNumber` and distinct users to find unmapped egress; `NetworkLocationDetails` shows which named location matched.' },
        { source: 'AADUserRiskEvents', tells: 'Detection type per IP (`unfamiliarFeatures`, `unlikelyTravel`, `anonymizedIPAddress`), so you know which detection the noise comes from.' },
        { source: 'AADServicePrincipalSignInLogs', tells: 'Service principal sign-in IPs, resources and credential types, to compare a Suspicious sign-ins detection with the baseline.' },
        { source: 'AADRiskyServicePrincipals and AADServicePrincipalRiskEvents', tells: 'Workload risk state and raw detections, exported through diagnostic settings.' },
        { source: 'AuditLogs', tells: 'Named location and Conditional Access changes (who trusted which range, when), and service principal credential or configuration changes that explain a workload detection.' },
        { source: 'Defender for Cloud Apps IP ranges and activity log', tells: 'Which ranges are tagged corporate and which MDA anomaly detections are firing.' },
      ],
      misconceptions: [
        { myth: 'Marking our SASE provider\'s egress as trusted is a safe way to cut noise.', reality: 'Only ranges dedicated to your organisation. A shared pool lowers risk for every customer of that service, attackers included.' },
        { myth: 'Excluding noisy users from the risk policy fixes false positives.', reality: 'It removes protection from exactly the users producing detections. Fix the cause: egress, MDA tags, verdicts.' },
        { myth: 'Sign-ins from a trusted location cannot be risky.', reality: 'Trust lowers sign-in risk in some detections; leaked credentials, threat intelligence and token detections still apply.' },
        { myth: 'We can require MFA for a risky service principal.', reality: 'Workload identity Conditional Access only supports Block; remediation is credential rotation.' },
        { myth: 'Workload risk covers all non-human identities.', reality: 'Managed identities are out of scope, and workload Conditional Access only covers single-tenant service principals.' },
      ],
      references: [LEARN_IDP.namedLocations, LEARN_IDP.levels, LEARN_IDP.feedback, L.cae, L.mdaAnomaly, L.workloadRisk, L.workloadCa],
    },
    enterpriseScenarios: [
      {
        title: 'Cutting false positives after a move to a SASE gateway without trusting shared infrastructure',
        situation:
          'An 8,000 person retailer moved all store and office traffic to a cloud SASE gateway. The sign-in risk policy from IDP-01 ran in report-only for 14 days and risky sign-ins tripled, mostly Unfamiliar sign-in properties and Atypical travel, concentrated on about 30 egress IPs in two regions. The network team proposes marking the provider\'s published IP list as trusted.',
        objective:
          'Bring false positives back to the pre-migration level before enforcing the sign-in risk policy, without trusting any IP that is not dedicated to the organisation.',
        planning: {
          scope: 'All member sign-ins through the SASE gateway, the two head office NAT ranges, and the legacy VPN still used by 200 engineers. Out: guest sign-ins (their egress is not ours) and changes to the SASE routing design beyond egress options.',
          stakeholders: [
            'Identity engineer: analysis, named locations and Defender for Cloud Apps tags.',
            'Network architect: authoritative inventory of egress ranges and which are dedicated.',
            'SASE vendor account team: confirms in writing which IPs are dedicated and quotes dedicated egress or source IP restoration.',
            'SOC lead: signs off verdict rules and reviews the tuning evidence.',
            'Procurement: handles any dedicated-egress add-on.',
          ],
          prerequisites: [
            '14 days of report-only data in Log Analytics (AUD-01).',
            'Written confirmation from the vendor of dedicated versus shared egress IPs.',
            'A change record template for every named location change that includes the evidence of dedication.',
          ],
          pilot: 'One region\'s stores (about 1,200 users) for two weeks after their dedicated egress IPs are added as trusted. Compare daily risky sign-ins per 1,000 users with the untouched region, and review every remaining detection from the pilot IPs with the IDP-06 walk to prove nothing real is being suppressed.',
          rollout: [
            'Phase 1: run the egress analysis and classify every IP with more than 5 distinct risky users as corporate NAT, dedicated SASE, shared SASE, or unknown.',
            'Phase 2: add the head office NAT and legacy VPN ranges as a trusted named location, and tag the same ranges as corporate in Defender for Cloud Apps.',
            'Phase 3: obtain dedicated egress (or source IP restoration) from the vendor for both regions. Shared pool IPs stay untrusted.',
            'Phase 4: trust the pilot region for two weeks, measure, review residual detections.',
            'Phase 5: trust the second region and enforce the sign-in risk policy (IDP-01).',
            'Ongoing: monthly reconciliation of named locations with the vendor\'s dedicated IP list.',
          ],
          rollback: 'Remove the trusted flag from the affected named location; a Conditional Access Administrator can do this in minutes, and a trusted location must be untrusted before it can be deleted. Then re-review sign-ins from that range for the period it was trusted, because any risk it lowered was not acted on.',
          monitoring: [
            'Daily: `SigninLogs | where RiskLevelDuringSignIn in ("medium","high") | summarize Users=dcount(UserPrincipalName) by IPAddress, AutonomousSystemNumber | where Users > 5` for review.',
            'Weekly: risky sign-ins per 1,000 active users by region (target: back to the pre-migration baseline).',
            'Alert: any AuditLogs change to a named location, cross-checked against a change record.',
            'Alert: any successful sign-in from a trusted named location by a user who is at High user risk.',
          ],
          risks: [
            { risk: 'Trusting the vendor\'s shared pool lets other customers and attackers inherit lower risk.', mitigation: 'Only IPs the vendor confirms in writing as dedicated are trusted; shared IPs stay untrusted.' },
            { risk: 'A spray from one attacker IP is mistaken for an unmapped egress.', mitigation: 'Every candidate IP must be in the network inventory; check failure ratios and user agents first.' },
            { risk: 'Entra and Exchange see different egress, breaking CAE location enforcement.', mitigation: 'Named locations include every dedicated egress used for both identity and resource traffic (CA-05).' },
            { risk: 'The vendor changes egress IPs and the list drifts.', mitigation: 'Monthly reconciliation and vendor change notifications routed to identity engineering.' },
          ],
        },
        decision: {
          title: 'Egress Trust Decisions',
          headers: ['Egress type', 'Trust in Entra?', 'Action'],
          rows: [
            ['Corporate NAT owned by the organisation', 'Yes', 'Trusted named location and MDA corporate tag'],
            ['SASE egress contractually dedicated', 'Yes', 'Trusted named location and MDA corporate tag, with written vendor evidence'],
            ['SASE shared regional pool', 'No', 'Buy dedicated egress or source IP restoration; otherwise rely on MFA self-remediation'],
            ['Consumer VPN or privacy relay', 'No', 'Never add; handle with MFA prompts and endpoint policy'],
            ['Unknown IP with many risky users', 'No', 'Investigate as a possible spray before anything else'],
          ],
        },
        successCriteria: [
          'Risky sign-ins per 1,000 users back to the pre-migration baseline in both regions.',
          'Every trusted range backed by a change record with evidence of dedication.',
          'Zero shared or consumer ranges in any named location.',
          'Sign-in risk policy enforced without a rise in service desk calls.',
        ],
      },
      {
        title: 'Risky workload identity: Suspicious sign-ins on a payroll integration service principal',
        situation:
          'ID Protection flags the service principal used by a payroll integration at a 3,000 person company with a Medium Suspicious sign-ins detection. It authenticated from a new cloud region with a certificate credential, where it normally uses a client secret from one on-premises IP. The integration has `User.Read.All` and access to a Key Vault holding payroll API keys. The DevOps team mentions they "were moving some pipelines" that week.',
        objective:
          'Decide quickly whether this is an authorized change or a credential compromise, contain if needed without breaking payroll unnecessarily, and stop the same false positive pattern recurring.',
        planning: {
          scope: 'This service principal, its application object credentials, its Key Vault access, and any other service principals changed by the same pipeline. Out: managed identities, which workload risk does not cover.',
          stakeholders: [
            'SOC analyst: owns the verdict.',
            'Application owner: confirms what changed and when.',
            'DevOps lead: provides the pipeline change record and the new egress IPs.',
            'Payroll operations: confirms acceptable downtime if the service principal is disabled.',
            'Identity engineer: owns workload identity Conditional Access (APP-09).',
          ],
          prerequisites: [
            'Workload Identities Premium for full detection detail and workload Conditional Access.',
            'Security Operator to confirm or dismiss workload risk; Application Administrator or the app owner to manage credentials.',
            '`AADServicePrincipalSignInLogs` and AuditLogs in Log Analytics.',
          ],
          pilot: 'Not a rollout. After the verdict, validate the prevention step (advance notice of pipeline changes) on the next two planned changes.',
          rollout: [
            'Triage (0 to 30 minutes): read the detection and compare with the service principal\'s sign-in baseline.',
            'Verify (30 to 60 minutes): match AuditLogs credential changes against the DevOps change record.',
            'Act: dismiss the risk with the change reference, or confirm compromised, contain and rotate.',
            'Prevent: route pipeline and credential changes for privileged service principals to the SOC in advance, and add a location-based workload Conditional Access policy for this service principal.',
          ],
          rollback: 'If the service principal was disabled and the verdict is benign, re-enable it and record the verdict. If credentials were rotated, the new certificate stays and the application owner updates the pipeline. A workload Conditional Access policy can be switched to report-only immediately if it blocks legitimate traffic.',
          monitoring: [
            '`AADServicePrincipalSignInLogs` for this AppId: alert on any IP outside the approved list for 30 days.',
            'AuditLogs: alert on any credential addition to this application or service principal.',
            'Key Vault access logs for the payroll secrets: reads by any identity other than the expected ones.',
          ],
          risks: [
            { risk: 'Treating "we were moving pipelines" as proof without matching the details.', mitigation: 'The credential, its creation time and creator, and the new IPs must all match the change record.' },
            { risk: 'Disabling the service principal stops payroll.', mitigation: 'Payroll operations agrees the window; if compromise is likely, disable anyway and run the fallback process.' },
            { risk: 'Rotating only the leaked secret while an attacker-added certificate stays.', mitigation: 'Inventory every credential on both the application and service principal objects and remove all that are not accounted for.' },
          ],
        },
        investigation: [
          {
            question: 'Which properties were unfamiliar?',
            check: 'Risky workload identities report: detection detail and timestamp; compare with the `AADServicePrincipalSignInLogs` baseline (IP, ASN, resource, credential type).',
            interpretation: 'A new region and a new credential type together fit a pipeline migration, but they are also what a stolen credential used from attacker infrastructure looks like. Keep going.',
          },
          {
            question: 'Who added the certificate credential, and when?',
            check: 'AuditLogs: certificate and secret changes on the application or service principal, with initiator and IP.',
            interpretation: 'Added by a known DevOps engineer from a corporate IP shortly before the new sign-ins, matching the change record: supports benign. Added by an unexpected identity, or no matching audit event at all: likely compromise.',
          },
          {
            question: 'Do the new sign-in IPs belong to the organisation\'s own cloud environment in that region?',
            check: 'DevOps confirms the pipeline agent egress IPs; compare with the sign-in IPs and ASN.',
            interpretation: 'Matching IPs from your own subscription: benign. A hosting ASN that is not yours: true positive.',
          },
          {
            question: 'Did the service principal do anything new?',
            check: 'Graph activity and directory operations by this service principal; Key Vault reads; any Suspicious API traffic detection.',
            interpretation: 'Same resources and volumes as before: consistent with a move. Enumeration or new resources: compromise, whatever the change record says.',
          },
          {
            question: 'Are there other credentials nobody can account for?',
            check: 'Credential inventory on the application and service principal objects.',
            interpretation: 'Any unexplained credential is treated as attacker persistence and removed.',
          },
        ],
        decision: {
          title: 'Workload Risk Verdict',
          headers: ['Evidence', 'Verdict', 'Action'],
          rows: [
            ['Credential added by DevOps per change record, IPs are your own, behaviour unchanged', 'False positive (authorized change)', 'Dismiss the service principal risk with the change reference (the workload report offers dismiss or confirm compromised); add the new IPs to the workload location policy'],
            ['Change record exists but an extra unexplained credential is present', 'Treat as compromise', 'Confirm compromised, remove all unexplained credentials, rotate Key Vault secrets'],
            ['No matching change, hosting ASN not yours', 'True positive', 'Disable the service principal, confirm compromised, rotate everything, hunt for data access'],
            ['New resources or enumeration activity', 'True positive', 'Contain as above and review every permission the service principal holds'],
          ],
        },
        successCriteria: [
          'Verdict reached within one hour, with the credential and IP evidence recorded.',
          'If compromised: every credential not accounted for removed and Key Vault secrets rotated the same day.',
          'If benign: the next planned pipeline change is notified in advance and does not raise an unreviewed detection.',
          'A location-based workload Conditional Access policy in place for this service principal (APP-09).',
        ],
      },
    ],
  },
};
