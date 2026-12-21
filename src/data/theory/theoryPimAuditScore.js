// Theory & enterprise scenarios: PIM (PIM-01..03), Audit & Forensics (AUD-01..02), Identity Secure Score (SEC-01..02).
// Grounded in Microsoft Learn: pim-how-to-change-default-settings, pim-approval-workflow, concept-pim-for-groups,
// security-emergency-access, protected-actions-overview, admin-units-restricted-management,
// reference-reports-data-retention, concept-diagnostic-settings-logs-options, logs-table-plans, basic-logs-query,
// troubleshoot-policy-changes-audit-log, reference-audit-activities, concept-identity-secure-score, microsoft-secure-score,
// and the Microsoft Graph secureScore / secureScoreControlProfile resources.

const LEARN = {
  pimSettings: { title: 'Configure Microsoft Entra role settings in PIM', url: 'https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-how-to-change-default-settings' },
  pimApproval: { title: 'Approve or deny requests for Microsoft Entra roles in PIM', url: 'https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-approval-workflow' },
  pimActivate: { title: 'Activate a Microsoft Entra role in PIM', url: 'https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-how-to-activate-role' },
  pimLicensing: { title: 'Microsoft Entra ID Governance licensing fundamentals', url: 'https://learn.microsoft.com/en-us/entra/id-governance/licensing-fundamentals' },
  pimAudit: { title: 'View audit history for Microsoft Entra roles in PIM', url: 'https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-how-to-use-audit-log' },
  auditActivities: { title: 'Microsoft Entra audit log categories and activities', url: 'https://learn.microsoft.com/en-us/entra/identity/monitoring-health/reference-audit-activities' },
  pimGroups: { title: 'Privileged Identity Management (PIM) for Groups', url: 'https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/concept-pim-for-groups' },
  groupsSettings: { title: 'Configure PIM for Groups settings', url: 'https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/groups-role-settings' },
  groupsApproval: { title: 'Approve activation requests for group members and owners', url: 'https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/groups-approval-workflow' },
  groupsAssign: { title: 'Assign eligibility for a group in PIM', url: 'https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/groups-assign-member-owner' },
  caPolicies: { title: 'Build a Conditional Access policy', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-policies' },
  cloudSyncGroups: { title: 'Provision groups to AD DS with Microsoft Entra Cloud Sync', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/cloud-sync/tutorial-group-provisioning' },
  emergency: { title: 'Manage emergency access accounts in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access' },
  protectedActions: { title: 'What are protected actions in Microsoft Entra ID?', url: 'https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/protected-actions-overview' },
  rmau: { title: 'Restricted management administrative units', url: 'https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/admin-units-restricted-management' },
  retention: { title: 'Microsoft Entra data retention', url: 'https://learn.microsoft.com/en-us/entra/identity/monitoring-health/reference-reports-data-retention' },
  diagSettings: { title: 'Configure Microsoft Entra diagnostic settings', url: 'https://learn.microsoft.com/en-us/entra/identity/monitoring-health/howto-configure-diagnostic-settings' },
  logOptions: { title: 'What are the identity logs you can stream to an endpoint?', url: 'https://learn.microsoft.com/en-us/entra/identity/monitoring-health/concept-diagnostic-settings-logs-options' },
  accessLogs: { title: 'How to access activity logs in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity/monitoring-health/howto-access-activity-logs' },
  tablePlans: { title: 'Configure a table plan in a Log Analytics workspace', url: 'https://learn.microsoft.com/en-us/azure/azure-monitor/logs/logs-table-plans' },
  basicQuery: { title: 'Query data in Basic and Auxiliary tables', url: 'https://learn.microsoft.com/en-us/azure/azure-monitor/logs/basic-logs-query' },
  laRetention: { title: 'Manage data retention in a Log Analytics workspace', url: 'https://learn.microsoft.com/en-us/azure/azure-monitor/logs/data-retention-configure' },
  sentinelConnector: { title: 'Microsoft Entra ID data connector for Microsoft Sentinel', url: 'https://learn.microsoft.com/en-us/azure/sentinel/connect-azure-active-directory' },
  auditConcept: { title: 'What are Microsoft Entra audit logs?', url: 'https://learn.microsoft.com/en-us/entra/identity/monitoring-health/concept-audit-logs' },
  caAudit: { title: 'Use audit logs to troubleshoot Conditional Access policy changes', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/troubleshoot-policy-changes-audit-log' },
  planCA: { title: 'Plan a Conditional Access deployment', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/plan-conditional-access' },
  pimCorrelation: { title: 'View activity and audit history for Azure resource roles in PIM', url: 'https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/azure-pim-resource-rbac' },
  identityScore: { title: 'What is Identity Secure Score?', url: 'https://learn.microsoft.com/en-us/entra/identity/monitoring-health/concept-identity-secure-score' },
  msScore: { title: 'Microsoft Secure Score', url: 'https://learn.microsoft.com/en-us/defender-xdr/microsoft-secure-score' },
  scoreHistory: { title: 'Track your Microsoft Secure Score history and meet goals', url: 'https://learn.microsoft.com/en-us/defender-xdr/microsoft-secure-score-history-metrics-trends' },
  graphScore: { title: 'secureScore resource type (Microsoft Graph)', url: 'https://learn.microsoft.com/en-us/graph/api/resources/securescore?view=graph-rest-1.0' },
  graphControl: { title: 'secureScoreControlProfile resource type (Microsoft Graph)', url: 'https://learn.microsoft.com/en-us/graph/api/resources/securescorecontrolprofile?view=graph-rest-1.0' },
  securityDefaults: { title: 'Security defaults in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/fundamentals/security-defaults' },
  passwordPolicy: { title: 'Password policies and account restrictions in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-sspr-policy' },
};

export const THEORY_PIM_AUDIT_SCORE = {
  // ============================================================ PIM-01 ============================================================
  'PIM-01': {
    theory: {
      summary:
        'PIM separates **holding** a privilege from **using** it. An **eligible** assignment is a standing right to ask for a role; an **active** assignment is the role itself. When an eligible admin activates, PIM writes a real, time-boxed active assignment within seconds and removes it within seconds when the activation ends. Everything that makes JIT secure happens at that activation moment: the role settings (PIM policy) decide how long the window lasts, whether a justification, ticket or approver is needed, and, most importantly, what authentication is demanded. The strongest gate is an **authentication context** bound to a Conditional Access policy, because it can require a phishing-resistant method and a compliant device even when the user already has an MFA claim. The security payoff is that a phished admin session holds no admin role at rest, so the attacker has to beat the activation gate as well as the sign-in.',
      concepts: [
        {
          heading: 'Eligible vs active, and what activation actually does',
          body: [
            'An **eligible** assignment gives no permissions. It is a record that this principal may request the role, optionally between a start and end date. An **active** assignment is an ordinary directory role assignment and grants permissions immediately. Activation converts eligibility into a temporary active assignment: PIM creates it within seconds and removes it within seconds when the window expires or the user deactivates (a user cannot deactivate within five minutes of activating).',
            'Because the resulting assignment is a normal role assignment, everything downstream treats it the same way: the role appears in the `wids` claim of a newly issued token, Conditional Access policies that target directory roles start applying at the next token issuance, and workload portals see the role once they refresh their own view. Microsoft is explicit that applications may cache the fact that a user did or did not hold a role, so access can lag in both directions. Signing out and back in (or a fresh InPrivate window, or `Disconnect-MgGraph` then `Connect-MgGraph`) forces a new token.',
            'There are two assignment duration policies per role: one for eligible assignments and one for active assignments. Each can allow permanent assignments or force an expiry. Forcing eligible assignments to expire turns PIM into a recertification engine: every eligibility must be renewed (by an admin or through a self-service extend request), which is the hook for access reviews.',
          ],
        },
        {
          heading: 'Role settings are per role, not per person',
          body: [
            'PIM role settings (also called PIM policies, or "rules" in Microsoft Graph `unifiedRoleManagementPolicy`) are defined once per role and apply to every assignment of that role. You cannot give one Global Administrator a 1 hour window and another an 8 hour window for the same role. This is why tiering is done by role: Tier 0 roles (Global Administrator, Privileged Role Administrator, Privileged Authentication Administrator, Conditional Access Administrator, Security Administrator) get the strictest settings, workload roles get lighter ones.',
            'The activation maximum duration can be from 1 to 24 hours. Shorter is not automatically better: if the window is shorter than a typical task, admins re-activate repeatedly, approvers get fatigued and the approval becomes a rubber stamp. Size the window to the task, and lean on the authentication context and approval to provide the security rather than an extreme timer.',
          ],
        },
        {
          heading: 'Why "require MFA" is weaker than an authentication context',
          body: [
            'The legacy **On activation, require multifactor authentication** setting checks for an MFA claim. Microsoft documents that users might not be prompted if they authenticated with strong credentials or provided MFA earlier in the session. So an admin who approved a push notification at 08:00 can activate Global Administrator at 14:00 without any new proof, and so can an attacker replaying that session.',
            '**On activation, require Microsoft Entra Conditional Access authentication context** instead sends the activation through a Conditional Access policy that targets the context (for example `c1`). That policy can require an authentication strength such as phishing-resistant MFA, a compliant device and a sign-in frequency of **Every time**. With sign-in frequency set to Every time, the user must re-authenticate on each activation; a 10 minute window then applies across Entra roles, Azure resource roles and PIM for Groups so a burst of activations does not prompt repeatedly.',
            'Two design rules come from how evaluation works. First, scope the authentication context policy to all users (or all eligible users), never to the directory role itself, because during activation the user does not hold the role yet so a role-scoped policy would not apply. Second, create and enable the CA policy **before** setting the context in PIM. If no policy targets the context, PIM falls back to plain MFA, but that safety net does not trigger if the policy exists but is off, in report-only, or excludes the user.',
          ],
        },
        {
          heading: 'The activation gate does not protect the session afterwards',
          body: [
            'The authentication context is evaluated at activation only. Microsoft gives the example of a user who activates from an Intune-compliant device and then uses the activated role from a different, non-compliant device. If you need the protection to persist, add a second Conditional Access policy that targets the **directory roles** themselves (for example: require phishing-resistant MFA and a compliant device for anyone holding Tier 0 roles). The first policy guards entry; the second guards use.',
            'This also explains a subtle risk: anyone who can edit Conditional Access policies can weaken or remove the activation requirement. Microsoft states that principals who can manage CA policies should be treated as highly privileged. Protect the CA policies themselves with protected actions (see PIM-03) and alert on their modification (see AUD-02).',
          ],
        },
        {
          heading: 'Approval: what it protects and how it deadlocks',
          body: [
            'Approval adds a second human. Delegated approvers have 24 hours to act; after that the request expires and must be resubmitted, and the 24 hour window is not configurable. The first approver to approve or deny resolves the request. Approvers cannot approve their own requests and service principals cannot approve at all. Approvers do not need any admin role, but they do need a P2 or ID Governance licence.',
            'If you enable approval but select no approvers, the active Privileged Role Administrators and Global Administrators become default approvers. Microsoft warns that you will be locked out if all of those holders are eligible (none active), approval is required, and no approvers are configured. That is exactly the state a strict zero standing privilege rollout can create, which is why emergency access accounts must remain permanently active and why at least two named approvers (or an approver group with on-call coverage) are recommended.',
          ],
        },
        {
          heading: 'Justification, ticket and notifications are evidence, not controls',
          body: [
            'Justification and ticket number are recorded in the audit log, but the ticket field is information only: PIM does not validate it against your ITSM. Treat them as investigative evidence (who claimed what reason) and correlate them with your change system during reviews, rather than as a control that stops misuse.',
            'Notifications are configurable per role and per event type. One event can notify at most 1,000 recipients. For Tier 0 roles send activation alerts to a monitored SOC mailbox or, better, alert from the audit log in Sentinel, because email notifications are easy to filter and miss.',
          ],
        },
      ],
      keyFacts: {
        title: 'PIM Role Settings Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Activation maximum duration', '1 to 24 hours, per role', 'Size it to the task; extreme short windows cause approval fatigue'],
          ['Approval window', '24 hours, not configurable', 'Unapproved requests expire and must be resubmitted'],
          ['Self-approval', 'Not allowed; service principals cannot approve', 'Always configure at least two approvers'],
          ['Default approvers when none selected', 'Active Privileged Role Admins / Global Admins', 'If none are active you can lock the tenant'],
          ['Re-authentication grace window', '10 minutes across Entra roles, Azure roles and PIM for Groups', 'Batch activations do not prompt repeatedly'],
          ['Earliest manual deactivation', '5 minutes after activation', 'A user cannot instantly drop and re-take a role'],
          ['Ticket number field', 'Information only, not validated', 'Correlate with ITSM manually or by automation'],
          ['Licence lapse', 'Eligible Entra role assignments are removed', 'Keep break-glass permanently active so expiry cannot lock you out'],
        ],
      },
      licensing: [
        '**Microsoft Entra ID P2** or **Microsoft Entra ID Governance** is required for PIM, including PIM Conditional Access controls.',
        'Licence every user with an eligible or time-bound assignment and every user who can approve or reject activation requests.',
        'The Conditional Access policy behind the authentication context needs **Entra ID P1** (included in P2).',
        '**Privileged Role Administrator**: least privilege to manage PIM role settings and assignments for Entra roles.',
        '**Conditional Access Administrator** or **Security Administrator**: create the authentication context and its policy. Treat these roles as Tier 0 because they can weaken activation requirements.',
        '**Global Reader / Security Reader**: view PIM resource audit history for investigations.',
      ],
      signals: [
        { source: 'AuditLogs (LoggedByService == "PIM")', tells: 'Activation requests, approvals, denials, completions, expiries, and settings changes. Activity names such as `Add member to role requested (PIM activation)` and `Add member to role completed (PIM activation)`.' },
        { source: 'AuditLogs: `Add member to role outside of PIM (permanent)`', tells: 'Someone created a standing assignment directly, bypassing PIM. This is the zero standing privilege regression to alert on.' },
        { source: 'PIM Resource audit and My audit blades', tells: '30 days of role assignment changes, activations and policy changes for the role, with reason, ticket and approver.' },
        { source: 'SigninLogs (AuthenticationContextClassReferences, ConditionalAccessPolicies)', tells: 'Whether the activation sign-in actually satisfied authentication context `c1` and which method and device were used.' },
        { source: 'AuditLogs AdditionalDetails `roleAssignmentRequestId`', tells: 'The stable key to stitch together request, approval and completion events, which can carry different CorrelationIds.' },
        { source: 'Graph `roleAssignmentScheduleInstances` / `roleEligibilityScheduleInstances`', tells: 'Point-in-time view of who is active vs eligible right now, with end dates.' },
      ],
      misconceptions: [
        { myth: 'Requiring MFA on activation means every activation is freshly verified.', reality: 'Users may not be prompted if they already satisfied MFA in the session. Use an authentication context with sign-in frequency Every time for a guaranteed step-up.' },
        { myth: 'Scope the activation CA policy to the Global Administrator role.', reality: 'During activation the user does not hold the role yet, so a role-scoped policy does not apply. Scope the context policy to users; add a separate role-scoped policy to protect the session after activation.' },
        { myth: 'A short activation window is the main security control.', reality: 'The window limits exposure time, but a hijacked session can do a lot in 30 minutes. The authentication context and approval stop the attacker getting the role at all.' },
        { myth: 'PIM shows Activated, so Exchange and Intune portals will work instantly.', reality: 'PIM creates the assignment within seconds, but applications cache role state. A new token or a fresh browser session is often needed.' },
        { myth: 'Zero standing privilege means no permanent Global Administrators at all.', reality: 'Microsoft recommends emergency access accounts with permanent active Global Administrator so a PIM, approver or MFA outage cannot lock the tenant.' },
      ],
      references: [LEARN.pimSettings, LEARN.pimApproval, LEARN.pimActivate, LEARN.pimLicensing, LEARN.pimAudit, LEARN.auditActivities, LEARN.emergency],
    },
    enterpriseScenarios: [
      {
        title: 'Converting 38 standing administrators to JIT for a 4,000 person financial services firm',
        situation:
          'An internal audit found 38 accounts with permanent active Entra roles, including 11 Global Administrators. Several are shared "admin-" accounts used from ordinary laptops. The regulator expects evidence of least privilege and of strong authentication for privileged access before the next review in four months. P2 licences are already owned through Microsoft 365 E5.',
        objective:
          'No permanent active human assignments except two emergency access accounts; every Tier 0 activation gated by phishing-resistant MFA through authentication context, with approval for the most powerful roles, and an audit trail the regulator can sample.',
        planning: {
          scope: 'In: all human assignments to Entra directory roles, starting with Tier 0. Out for this phase: Azure resource roles (separate PIM for Azure workstream), service principals and managed identities (they cannot activate interactively and are governed by workload identity controls), and the two emergency access accounts (kept permanent active by design).',
          stakeholders: [
            'IAM lead: owns the role tiering, PIM settings and the change.',
            'Security operations: receives activation alerts and acts as the 24x7 approver group for Tier 0.',
            'Each admin team lead (Messaging, Endpoint, Identity): confirms which roles their engineers really need, so eligibility is not simply copied from today\'s standing access.',
            'Service desk: first line for "my portal says access denied after activation" calls.',
            'Internal audit / risk: defines the evidence package and signs off success criteria.',
          ],
          prerequisites: [
            'Two cloud-only emergency access accounts with FIDO2 passkeys, permanent active Global Administrator, excluded from blocking CA policies and alerting on every sign-in (PIM-03).',
            'Every engineer has a registered phishing-resistant method (passkey or Windows Hello for Business) before their standing role is removed, otherwise they cannot satisfy `c1`.',
            'Authentication context `c1` published and its CA policy **enabled** (not report-only) targeting all users before it is set in any PIM role.',
            'Audit logs streaming to Log Analytics (AUD-01) so evidence outlives the 30-day portal retention.',
            'A licence count: every eligible user and every approver needs P2 or ID Governance.',
          ],
          pilot: 'Two weeks with the Identity team only (6 engineers) on Privileged Role Administrator and Conditional Access Administrator. Evidence collected: number of activations per engineer per day, median time from request to usable role, number of failed `c1` step-ups and why, approval turnaround, and any task that needed more than the configured window. Adjust durations before widening.',
          rollout: [
            'Phase 1 (week 1): inventory with the script in the Automation & Code tab, classify every role into Tier 0 / Tier 1 / Tier 2, and agree eligibility per engineer with team leads (remove, do not convert, access nobody can justify).',
            'Phase 2 (week 2): configure role settings for all tiers (durations, `c1`, justification, ticket, approval for Global Administrator and Privileged Role Administrator) and add a second CA policy that targets the Tier 0 directory roles to protect post-activation sessions.',
            'Phase 3 (weeks 3 to 4): pilot with the Identity team.',
            'Phase 4 (weeks 5 to 6): add eligible assignments for all other admins first, confirm each one activates successfully once, then remove their active assignments. Never remove before a successful test activation.',
            'Phase 5 (week 7): retire shared admin accounts; replace with named eligible accounts.',
            'Phase 6 (ongoing): quarterly access review of eligibility; eligible assignments expire after 180 days (Tier 0) or 365 days (Tier 1) so unreviewed access ages out.',
          ],
          rollback: 'Per engineer: add a temporary time-bound active assignment (for example 7 days) through PIM so there is still an end date, then fix the root cause. For a policy problem (for example `c1` cannot be satisfied by anyone): set the affected role back to plain MFA on activation in PIM role settings, which takes effect immediately, and use the emergency access accounts if no admin can sign in. Restoring access takes minutes because the eligible assignments remain in place.',
          monitoring: [
            'Daily: `AuditLogs | where OperationName == "Add member to role outside of PIM (permanent)"` should return zero rows outside approved change windows.',
            'Daily: activation sign-ins where `AuthenticationContextClassReferences` does not show `c1` satisfied for a Tier 0 activation (indicates a misconfigured role setting).',
            'Weekly: activations per admin and median activation duration; a single admin activating Global Administrator every day suggests the role is too broad for their work.',
            'Alert: any Global Administrator activation outside business hours or without a ticket value.',
          ],
          risks: [
            { risk: 'Approval deadlock at night: all approvers asleep, incident in progress.', mitigation: 'Use a security operations approver group with on-call coverage, at least two approvers, and documented emergency account procedure.' },
            { risk: 'Engineers cannot satisfy `c1` because they never registered a passkey.', mitigation: 'Make method registration a prerequisite checked by report before their standing role is removed.' },
            { risk: 'Downstream portals deny access after activation and engineers ask for standing access back.', mitigation: 'Train the fresh-session habit and publish expected propagation behaviour; do not concede standing access for convenience.' },
            { risk: 'Removing standing access breaks scripts that ran under an admin\'s account.', mitigation: 'Inventory sign-ins by those accounts from non-interactive logs first; move automation to service principals or managed identities with app permissions.' },
          ],
        },
        successCriteria: [
          'Permanent active human role assignments reduced from 38 to 2 (the emergency access accounts).',
          '100% of Tier 0 activations in the sample show authentication context `c1` satisfied with a phishing-resistant method.',
          'Zero `Add member to role outside of PIM` events without a linked change ticket over 30 days.',
          'Median time from activation request to usable role under 10 minutes for non-approval roles.',
          'Regulator evidence pack produced from Log Analytics covering 90 days of activations.',
        ],
      },
      {
        title: 'Investigating a 02:47 Global Administrator activation: legitimate on-call or attacker?',
        situation:
          'A Sentinel rule fires: an engineer activated Global Administrator at 02:47 local time with justification "P1 incident" and ticket "INC-0000". The role requires approval, and a security operations approver approved it at 02:51. The engineer is on the on-call roster this week, but there is no P1 incident open in the ITSM tool and the ticket number looks like a placeholder.',
        objective:
          'Decide within 20 minutes whether this is an on-call engineer cutting corners (a process problem) or an attacker with a hijacked session who socially engineered the approver (an incident), and contain proportionately.',
        planning: {
          scope: 'One activation request, the engineer\'s account, the approver\'s decision, and every directory change made during the activation window. Out of scope until the verdict: wider tenant hunting, which starts only if the verdict is compromise.',
          stakeholders: [
            'SOC analyst on shift: owns the investigation and verdict.',
            'Security operations approver who approved: interviewed on what they verified before approving.',
            'On-call manager: confirms whether an incident bridge actually existed.',
            'IAM lead: authority to deactivate the role assignment and remove eligibility.',
          ],
          prerequisites: [
            'Security Reader or Global Reader to read PIM audit and sign-in logs; Privileged Role Administrator (activated) to remove the active assignment if needed.',
            'Audit and sign-in logs in Log Analytics for KQL pivots (AUD-01).',
            'Engineer\'s phone number from HR records for out-of-band contact.',
          ],
          pilot: 'Not applicable for a live investigation. Rehearse the walk quarterly with a test eligible account activating at an unusual time.',
          rollout: [
            'Triage (0 to 5 minutes): pull the request, approval and completion events by `roleAssignmentRequestId`.',
            'Evidence (5 to 15 minutes): activation sign-in details, session origin, actions performed during the window.',
            'Verification (in parallel): call the engineer and on-call manager out of band.',
            'Verdict and action (15 to 20 minutes): deactivate and contain, or close as a process breach with follow-up.',
          ],
          rollback: 'If the role was removed and the activity proves legitimate, the engineer simply activates again (eligibility is untouched unless you removed it). Re-adding a removed eligibility takes minutes through PIM.',
          monitoring: [
            'For 7 days after: any further activation by this account outside business hours.',
            'Any directory change by this account during future activations (role grants, CA edits, app credentials).',
          ],
          risks: [
            { risk: 'Assuming the approval makes it safe.', mitigation: 'An approval proves a second person clicked approve, not that they verified identity. Interview the approver.' },
            { risk: 'Relying on CorrelationId and missing the approval or completion events.', mitigation: 'Stitch the activation together by `roleAssignmentRequestId`.' },
            { risk: 'Contacting the engineer through Teams when their account may be controlled by the attacker.', mitigation: 'Out-of-band phone only.' },
            { risk: 'Deactivating too late while an attacker creates persistence.', mitigation: 'If evidence is mixed after 10 minutes, deactivate first; legitimate users can re-activate.' },
          ],
        },
        investigation: [
          {
            question: 'What exactly was requested, approved and completed, and when?',
            check: 'AuditLogs where `AdditionalDetails has "<roleAssignmentRequestId>"`. Read the requester, approver, justification, ticket, requested duration and completion time.',
            interpretation: 'A request and approval four minutes apart at night means the approver acted fast. Note whether the requested duration is the maximum; attackers usually take the maximum.',
          },
          {
            question: 'Did the activation sign-in satisfy the authentication context with a phishing-resistant method on a known device?',
            check: 'SigninLogs around 02:45 for the user: `AuthenticationContextClassReferences`, `AuthenticationDetails`, `DeviceDetail` (device ID, compliant, join type), IP and ASN.',
            interpretation: 'A passkey or Windows Hello on the engineer\'s known compliant laptop strongly suggests the real engineer. If the role only requires plain MFA and the step showed "Previously satisfied" from a new IP, a hijacked session is plausible.',
          },
          {
            question: 'Is the session the activation came from consistent with the engineer\'s baseline?',
            check: 'Compare the activation session IP, ASN, user agent and device with the last 30 days. Check the session ID for use from a second location (see IDP-06 techniques).',
            interpretation: 'Home ISP and known device fit an on-call engineer. A hosting ASN or a second ASN using the same session points to token theft.',
          },
          {
            question: 'What did the account do while it held Global Administrator?',
            check: 'AuditLogs where `InitiatedBy.user.userPrincipalName == "<upn>"` between activation and now: role grants, CA policy changes, app or service principal credentials, federation changes, new MFA methods.',
            interpretation: 'Ordinary incident work (restarting a sync, unlocking a user) supports legitimacy. Any persistence action (new credential on an app, new role assignment, CA exclusion, federation change) is a compromise indicator and goes straight to containment.',
          },
          {
            question: 'Was there really an incident?',
            check: 'On-call manager and ITSM: is there a P1 or bridge call at that time, and was this engineer on it?',
            interpretation: 'A real bridge with the engineer on it plus a fake ticket number is a process breach. No incident at all and the engineer denies activating is a true positive.',
          },
          {
            question: 'What did the approver verify before approving?',
            check: 'Interview the approver. Did they call the engineer, check the incident, or approve from the email link?',
            interpretation: 'Approval from the email without verification means the approval control was not working. That is a finding regardless of verdict.',
          },
        ],
        decision: {
          title: 'Activation Verdict Matrix',
          headers: ['Evidence pattern', 'Verdict', 'Action'],
          rows: [
            ['Known compliant device, passkey satisfied `c1`, real bridge call, only routine changes', 'Legitimate, process breach (bad ticket)', 'Close; require a real ticket reference; coach the engineer and approver.'],
            ['Known device and method, no incident but engineer confirms out of band they were testing', 'Legitimate but unauthorised use', 'Deactivate; report to manager; review whether eligibility is still justified.'],
            ['New IP or hosting ASN, MFA previously satisfied, engineer denies activating', 'Compromise', 'Deactivate role, revoke sessions, block account, IDP-02 containment, reverse every change made in the window.'],
            ['Any persistence change during the window (app credential, role grant, CA exclusion, federation)', 'Compromise', 'Same as above plus AUD-02 tamper hunt across the tenant and rotate affected app credentials.'],
            ['Evidence mixed, engineer unreachable', 'Unresolved', 'Deactivate now, keep eligibility, re-verify at business hours, keep the ticket open.'],
          ],
        },
        successCriteria: [
          'Verdict recorded with request ID, sign-in evidence and change list within 20 minutes.',
          'No Tier 0 role left active on an unverified session for more than 20 minutes.',
          'If legitimate: the approval process gap (verification before approve) is fixed and tested.',
          'If compromise: every change made during the window identified and reversed.',
        ],
      },
    ],
  },

  // ============================================================ PIM-02 ============================================================
  'PIM-02': {
    theory: {
      summary:
        '**PIM for Groups** makes group **membership** or **ownership** just-in-time instead of permanent. Whatever the group grants (an Entra role, an Azure role, an app role, a Conditional Access exclusion, an on-premises AD group through Cloud Sync) becomes time-boxed too. Each PIM-enabled group has two independent policies, one for member activation and one for owner activation. The power is reach: one PIM control plane for anything that understands groups. The cost is indirection and latency: each downstream system notices the membership change on its own schedule, so the group is only as "just in time" as the slowest consumer. Use it where a group is the natural unit of access, and prefer direct PIM for Entra roles where Microsoft says groups add delay.',
      concepts: [
        {
          heading: 'Two independent properties: role-assignable and PIM-enabled',
          body: [
            'A group can be **role-assignable** (`isAssignableToRole = true`, set at creation only) and it can be **PIM-enabled**. These are independent. Any security group or Microsoft 365 group can be PIM-enabled, except dynamic membership groups and groups synchronised from on-premises. Only role-assignable groups can be assigned Entra directory roles, and a tenant can have at most 500 role-assignable groups, while more than 500 groups can be PIM-enabled.',
            'Role-assignable groups carry extra protection that matters for privilege: only Global Administrators, Privileged Role Administrators or the group owner can manage them, and no other admin can change the credentials of their members or owners, including eligible members who have not activated. Without that protection, a Helpdesk or User Administrator could reset an eligible member\'s password and then activate on their behalf. Microsoft therefore recommends role-assignable groups for anything granting sensitive access, even when no Entra role is attached, and recommends approval for member activation on groups used to elevate into Entra roles.',
          ],
        },
        {
          heading: 'Two ways to make a group of users eligible for an Entra role',
          body: [
            'Option 1: make users **active** members of the group and assign the group to the role as **eligible**. Option 2: assign the role to the group as **active** and make users **eligible** members of the group. Both produce JIT, but they behave differently downstream.',
            'Microsoft specifically warns that for roles with permissions in SharePoint, Exchange or the Microsoft Purview portal (for example Exchange Administrator), option 2 can take significant time before all permissions are usable, and recommends option 1, or simply PIM for Entra roles directly, to avoid activation delays. The "empty group holds Exchange Admin + Teams Admin, engineers are eligible members" bundle pattern is option 2, so expect and test for this latency before you rely on it for incident response.',
          ],
        },
        {
          heading: 'Why a group-based Conditional Access exclusion needs a new token',
          body: [
            'Conditional Access policies that target roles or groups are evaluated when a token is issued. Newly added members are not subject to (or excluded from) the policy until they get a new token, and a user who already holds a valid token is not affected retroactively. So a JIT exclusion group works like this: the user activates membership, then signs in again (or the client requests a new token) and the exclusion applies.',
            'The reverse is the important security property. When the activation expires, the membership is removed, but tokens issued during the window remain valid until they expire or are re-evaluated. Continuous Access Evaluation re-evaluates some critical events for supporting apps, but do not assume that removing someone from an exclusion group instantly re-imposes the control. Keep exclusion windows short, pair them with sign-in frequency on sensitive apps, and record every activation.',
          ],
        },
        {
          heading: 'Downstream latency: provisioning, Cloud Sync and app caches',
          body: [
            'If the group is used for SCIM app provisioning, PIM activation triggers provisioning of the membership within 2 to 10 minutes, throttled at five requests per 10 seconds per enterprise application. The sixth and later activations in that 10 second window wait for the next regular cycle, which runs every 40 minutes. A team of 20 activating at the start of a change window will therefore see uneven access.',
            'Cloud Sync group provisioning to Active Directory, which is how cloud group membership reaches on-premises AD groups, is scheduled every 20 minutes. Groups provisioned that way can only contain users synchronised from on-premises (with `onPremisesObjectIdentifier` set). A 4 hour PIM activation therefore becomes "up to 20 minutes late in AD, and removed up to 20 minutes after expiry in AD", plus whatever Kerberos ticket lifetime the user already holds. Plan the window and the evidence around that.',
          ],
        },
        {
          heading: 'Nesting, ownership and edge cases',
          body: [
            'Role-assignable groups cannot have other groups as active members. However one group can be an **eligible** member of another, even role-assignable, group. If a user is an active member of Group A and Group A is eligible for Group B, the user can activate their own membership of Group B; this does not make the whole of Group A active.',
            'PIM will not remove the last active owner of a group. If an eligible owner activates and the only other active owner is later removed, PIM keeps trying to deactivate the eligible owner for up to 30 days, then stops, and that person remains an active owner. Always keep a durable active owner (or no owners, managed by Privileged Role Administrators) on privileged groups.',
            'Assignments cannot be shorter than five minutes and cannot be removed within five minutes of being made. Groups in a restricted management administrative unit cannot be managed with PIM for Groups.',
          ],
        },
        {
          heading: 'Approvals and settings are per group, per member/owner',
          body: [
            'Each PIM-enabled group has a member policy and an owner policy, each with the same option set as Entra role settings: activation duration, MFA or authentication context, justification, ticket, approval and notifications. Lock down both. A group whose owner activation needs no approval lets a less-privileged eligible owner add themselves as a permanent member.',
            'Approval requests for groups expire after 24 hours, are not configurable, cannot be self-approved and cannot be approved by service principals, exactly like Entra role requests.',
          ],
        },
      ],
      keyFacts: {
        title: 'PIM for Groups Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Role-assignable groups per tenant', 'Maximum 500', 'PIM-enable ordinary groups for Azure RBAC and apps to stay under the cap'],
          ['Groups that cannot be PIM-enabled', 'Dynamic membership groups, groups synced from on-premises', 'Create cloud groups for JIT'],
          ['Policies per group', 'Two: member and owner', 'Harden owner activation too'],
          ['Minimum assignment / removal', 'At least 5 minutes; cannot remove within 5 minutes', 'Very short test windows are rejected'],
          ['App provisioning after activation', '2 to 10 minutes; 5 requests per 10 seconds per app, then 40 minute cycle', 'Bulk activations see staggered app access'],
          ['Cloud Sync group provisioning to AD', 'Every 20 minutes', 'On-premises JIT is late on grant and late on removal'],
          ['Last active owner deactivation', 'Retried up to 30 days, then stops', 'An eligible owner can become permanent'],
          ['Approval window', '24 hours, not configurable', 'Same as Entra role requests'],
        ],
      },
      licensing: [
        '**Microsoft Entra ID P2** or **Microsoft Entra ID Governance** for PIM for Groups. Every user eligible for membership or ownership needs a licence, as do approvers.',
        'Conditional Access (for exclusions and authentication context) needs **Entra ID P1**.',
        'Cloud Sync group provisioning to AD DS is part of Microsoft Entra Cloud Sync; group provisioning is generally available, user provisioning to AD is in preview.',
        'Managing membership of a **role-assignable** group: Privileged Role Administrator or Global Administrator (or active group owner). Non-role-assignable group: Groups Administrator or Identity Governance Administrator.',
        'Changing credentials of members of role-assignable groups needs at least **Privileged Authentication Administrator**.',
      ],
      signals: [
        { source: 'AuditLogs (LoggedByService == "PIM", target type Group)', tells: 'Member and owner activation requests, approvals and expiries for PIM-enabled groups.' },
        { source: 'AuditLogs GroupManagement: Add member to group / Remove member from group', tells: 'The actual membership change PIM made; compare timing with the PIM event.' },
        { source: 'SigninLogs ConditionalAccessPolicies', tells: 'Whether a sign-in during the window was excluded from a policy because of the JIT group, and whether a later sign-in after expiry was again subject to it.' },
        { source: 'AADProvisioningLogs', tells: 'When the membership was actually provisioned to a SCIM app or to AD through Cloud Sync, and any failures.' },
        { source: 'PIM → Groups → Resource audit', tells: 'Per-group history of assignments, activations and settings changes.' },
        { source: 'Graph `privilegedAccess/group/assignmentScheduleInstances`', tells: 'Who is an active member or owner right now and until when.' },
      ],
      misconceptions: [
        { myth: 'A PIM-enabled group must be role-assignable.', reality: 'That was true before January 2023. Now any non-dynamic cloud security or Microsoft 365 group can be PIM-enabled; role-assignable is only needed to hold Entra roles, though it is recommended for sensitive groups.' },
        { myth: 'Bundling Exchange and Teams admin roles on one group gives the fastest JIT.', reality: 'Microsoft warns that active role on group with eligible members can take significant time for Exchange, SharePoint and Purview permissions. Direct PIM for Entra roles avoids the delay.' },
        { myth: 'When the exclusion window expires the user is immediately back under the CA policy.', reality: 'Policies are evaluated at token issuance. Tokens issued during the window stay valid until they expire or are re-evaluated.' },
        { myth: 'Cloud-to-AD JIT removes the AD group membership the instant PIM expires.', reality: 'Cloud Sync group provisioning runs every 20 minutes, and existing Kerberos tickets keep their group SIDs until renewed.' },
      ],
      references: [LEARN.pimGroups, LEARN.groupsSettings, LEARN.groupsApproval, LEARN.groupsAssign, LEARN.caPolicies, LEARN.cloudSyncGroups],
    },
    enterpriseScenarios: [
      {
        title: 'Replacing permanent Conditional Access exclusion groups with 2 hour JIT exclusions',
        situation:
          'A 6,000 person engineering company has 14 CA exclusion groups that have grown to 230 members over three years: travellers excluded from the country block, developers excluded from the compliant device policy, vendors excluded from MFA. Nobody knows why most members are there. A red team used one excluded developer account to sign in from an unmanaged device.',
        objective:
          'Every CA exclusion group is empty at rest. Users who need an exception activate a 2 hour, approved, logged membership. Permanent exclusions exist only for emergency access accounts and documented service accounts.',
        planning: {
          scope: 'In: user exclusion groups on enforced CA policies. Out: emergency access account exclusions (stay permanent by design), service accounts and workload identities (user CA policies do not apply to service principals; govern them with workload identity CA), and report-only policies (they block nothing).',
          stakeholders: [
            'IAM lead: owns the group design and PIM settings.',
            'Security operations: approvers for exclusion activations, 24x7.',
            'Travel and HR: provide the known-traveller feed so legitimate travel requests can be approved fast.',
            'Engineering managers: justify which developers genuinely need an unmanaged-device exception.',
            'Service desk: handles "I activated but I am still blocked" calls (token refresh).',
          ],
          prerequisites: [
            'New cloud-only, role-assignable exclusion groups (so helpdesk roles cannot tamper with membership or reset members\' credentials).',
            'An inventory of current members with last sign-in and the policy each group exempts them from.',
            'Approvers licensed for P2 or ID Governance; all eligible members licensed.',
            'A short user guide: activate, then sign out and back in, because CA is evaluated at token issuance.',
          ],
          pilot: 'One policy (country block) and one cohort (the 25 most frequent travellers) for three weeks. Evidence: activations per week, approval turnaround, blocked sign-ins that should have been allowed (the token refresh problem), and any sign-in that used the exclusion after expiry.',
          rollout: [
            'Phase 1: for each exclusion group, create a matching PIM-enabled role-assignable group with member policy: 2 hours maximum, approval by security operations, justification required, authentication context `c1` for activation.',
            'Phase 2: add the new JIT group to the policy exclusions alongside the old group, so both work during migration.',
            'Phase 3: make current members eligible (180 day expiry) only if their manager re-justifies; others get nothing.',
            'Phase 4: empty the old group, wait one week, then remove it from the policy exclusions.',
            'Phase 5: monthly access review of eligibility per group; quarterly review of the exclusions list on every CA policy.',
          ],
          rollback: 'Per user: an admin can assign time-bound active membership (for example 3 days) through PIM, which keeps an end date. Per policy: re-add the old group to the exclusions; it still exists until phase 4 is complete. Both take effect at the user\'s next token issuance.',
          monitoring: [
            'Daily: count of active members per exclusion group; anything above zero outside an activation is a finding.',
            'Daily: `AuditLogs | where OperationName == "Add member to group"` on exclusion groups where `LoggedByService != "PIM"` (direct adds bypassing PIM).',
            'Weekly: activations per user; a user activating every day needs a permanent fix (a compliant device, a named location), not a permanent exception.',
            'Alert: a sign-in excluded from a policy by an exclusion group more than 2 hours after the related activation started.',
          ],
          risks: [
            { risk: 'Travellers stranded at an airport at night with nobody to approve.', mitigation: '24x7 approver group plus pre-approved scheduled activation: users can request an activation to start at a future time before they fly.' },
            { risk: 'Users activate but stay blocked because their app keeps its old token.', mitigation: 'User guide and service desk script: sign out and back in, or close and reopen the app.' },
            { risk: 'Tokens issued during the window outlive it.', mitigation: 'Keep windows short and apply sign-in frequency to sensitive apps.' },
            { risk: 'Approvers rubber stamp requests.', mitigation: 'Approvers check the traveller feed or the change ticket; sample decisions monthly.' },
          ],
        },
        successCriteria: [
          'Standing members across user exclusion groups reduced from 230 to zero.',
          'Every exclusion use in sign-in logs maps to an approved PIM activation.',
          'Median approval time under 15 minutes during business hours.',
          'Red team retest cannot use an excluded account from an unmanaged device without an approved activation.',
        ],
      },
      {
        title: 'Engineer activated the "Messaging Ops" PIM group but Exchange admin center still says access denied',
        situation:
          'During a mail flow incident, an engineer activated membership of a PIM-enabled role-assignable group that holds Exchange Administrator and Teams Administrator as active assignments. PIM shows the membership Active. Twenty minutes later the Exchange admin center still denies access. The incident manager wants standing Exchange Administrator restored for the whole team.',
        objective:
          'Find out why access lags, restore the engineer\'s access quickly without reintroducing standing privilege, and decide whether the bundle design is fit for incident use.',
        planning: {
          scope: 'One engineer, one group, Exchange and Teams admin access. Out of scope: redesign of every PIM group, which becomes a follow-up if the root cause is architectural.',
          stakeholders: [
            'On-call engineer: affected user.',
            'IAM engineer: diagnoses PIM and directory state.',
            'Incident manager: needs a working path in minutes.',
            'Messaging team lead: decides between the bundle group and direct role eligibility.',
          ],
          prerequisites: [
            'Read access to PIM audit, group audit and sign-in logs.',
            'An eligible direct Exchange Administrator assignment available as a fallback path for incident responders.',
          ],
          pilot: 'Not applicable. After the incident, measure time to usable access for both designs (group bundle vs direct role) five times each and keep the numbers.',
          rollout: [
            'Confirm the PIM state and the directory membership.',
            'Confirm the token and browser session are fresh.',
            'Apply the fast workaround if the bundle is the cause.',
            'Decide the long-term design with evidence.',
          ],
          rollback: 'If a temporary time-bound direct assignment was added during the incident, it expires on its own; remove it early once the incident is closed.',
          monitoring: [
            'Track time from activation completion to first successful Exchange admin action for the next 10 activations.',
            'Alert if anyone adds a permanent active Exchange Administrator assignment as a "fix".',
          ],
          risks: [
            { risk: 'Restoring standing access to the whole team because of one bad night.', mitigation: 'Offer direct eligible Exchange Administrator as the incident path; keep the group for planned work if it helps.' },
            { risk: 'Assuming PIM is broken and re-activating repeatedly.', mitigation: 'Check the directory membership first; PIM creates the assignment within seconds.' },
            { risk: 'A temporary direct assignment added during the incident becomes permanent by neglect.', mitigation: 'Add it as time-bound active through PIM with an end date, never as permanent, and list it in the incident closure checklist.' },
          ],
        },
        investigation: [
          {
            question: 'Did PIM really add the engineer to the group?',
            check: 'AuditLogs: PIM member activation completed for the group, then GroupManagement `Add member to group` with the engineer as target. Also check the group\'s members list.',
            interpretation: 'Both present means PIM did its part. Missing directory membership points to a failed request (check status reason).',
          },
          {
            question: 'Is the group role-assignable and does it really hold Exchange Administrator as active?',
            check: 'Group properties `isAssignableToRole`; Roles and administrators → Exchange Administrator → Assignments.',
            interpretation: 'If the group is not role-assignable it cannot hold the role at all; if the role is eligible on the group, the group itself must also be activated.',
          },
          {
            question: 'Is the engineer using a token issued after the activation?',
            check: 'SigninLogs for the engineer to Exchange admin center after the activation time; ask them to open a fresh InPrivate window.',
            interpretation: 'If a fresh session works, the problem was a cached token or app cache. If it still fails, it is downstream role propagation.',
          },
          {
            question: 'Is this the documented delay for active role on group with eligible members?',
            check: 'Compare with Microsoft guidance for Exchange, SharePoint and Purview roles: option 2 (active role on group, eligible members) can take significant time.',
            interpretation: 'If a direct Exchange Administrator activation works in minutes while the group path does not, the design is the cause, not a fault.',
          },
          {
            question: 'Does Teams Administrator work while Exchange Administrator does not?',
            check: 'Ask the engineer to open Teams admin center in the same fresh session.',
            interpretation: 'Working Teams and failing Exchange is consistent with Exchange-side propagation delay of group-based role membership.',
          },
        ],
        decision: {
          title: 'Root Cause and Fix',
          headers: ['Finding', 'Cause', 'Action'],
          rows: [
            ['No `Add member to group` event after activation', 'Activation did not complete', 'Read status reason; re-request; check approval state.'],
            ['Membership present, fresh session works', 'Stale token or browser cache', 'Teach the fresh-session step; no design change.'],
            ['Membership present, fresh session fails for Exchange only, direct role activation works quickly', 'Documented delay for group-held Exchange role', 'Give incident responders direct eligible Exchange Administrator; keep the bundle for planned work only, or retire it.'],
            ['Group not role-assignable or role is eligible on group', 'Design error', 'Rebuild as role-assignable with the role active on the group, or switch to direct role PIM.'],
          ],
        },
        successCriteria: [
          'Engineer has working Exchange access within 10 minutes of the IAM engineer engaging, without any permanent assignment.',
          'Measured time to usable access recorded for both designs.',
          'A documented decision on which design incident responders use.',
        ],
      },
    ],
  },

  // ============================================================ PIM-03 ============================================================
  'PIM-03': {
    theory: {
      summary:
        'PIM-01 and PIM-02 decide **who can become an admin**. PIM-03 adds three controls that hold even when that decision fails. **Emergency access accounts** guarantee that a broken policy, an MFA outage or a federation failure cannot lock the tenant. **Protected actions** attach a Conditional Access requirement to a specific high-impact permission (such as editing CA policies), so even an already active admin with a stolen session must step up at the moment of the change. **Restricted management administrative units** remove tenant-wide admins\' power over selected users, groups and devices, so a compromised helpdesk role cannot reset the CEO\'s password. Each control trades convenience for blast-radius reduction, and each can break existing workflows, so they must be designed together and tested.',
      concepts: [
        {
          heading: 'Emergency access accounts: designed to work when everything else fails',
          body: [
            'Microsoft recommends two or more emergency access accounts that are cloud-only on the `*.onmicrosoft.com` domain, not federated and not synchronised, with Global Administrator assigned **permanent active** in PIM. The failure modes they cover include a federation or identity provider outage, all admin MFA devices or the MFA service unavailable, the last Global Administrator leaving, and the PIM deadlock where all Global and Privileged Role Administrators are eligible, approval is required and no approver can act.',
            'They must use phishing-resistant passwordless methods that satisfy mandatory MFA: passkey (FIDO2) is recommended, or certificate-based authentication if you already run a PKI. The method should differ from the one your normal admins use, so one method failure cannot take out both. Credentials (for example security keys) go in separate, secure, fireproof locations, and the accounts must not be tied to any individual\'s phone.',
            'Exclude them from Conditional Access policies that block or restrict sign-in; report-only policies do not need an exclusion. A practical pattern is a dedicated group (for example `EmergencyAccess`) excluded from blocking policies. The phishing-resistant method is what protects the account, plus monitoring: alert on every sign-in, and validate sign-in and admin capability at least every 90 days and after staff changes.',
          ],
        },
        {
          heading: 'Protected actions: Conditional Access on a permission, not a sign-in',
          body: [
            'A protected action is a permission that has an authentication context assigned. When a user tries to perform it, they must satisfy the CA policy for that context at that moment, regardless of which role granted the permission or how. Because enforcement happens at the action, not at sign-in or activation, users are only prompted when they actually do something dangerous.',
            'The supported set is limited: Conditional Access policy create, update and delete; cross-tenant access policy settings (default and partner); named location create, update and delete; hard deletion of soft-deleted directory objects (`microsoft.directory/deletedItems/delete`); and updating the authentication context of protected actions themselves. Protecting that last permission stops an attacker from simply removing the protection.',
            'Client support matters. The Entra admin center, Microsoft Graph PowerShell and Graph Explorer handle the step-up. Azure PowerShell fails when it attempts a protected action, and creating a new terms of use page or custom control fails because those register with Conditional Access. Custom apps calling Graph must handle the claims challenge. Configure in order: CA policy for the context first (exclude an emergency account), then assign the context to permissions, then test, otherwise you can get repeated re-authentication prompts.',
          ],
        },
        {
          heading: 'Protected actions vs PIM activation context',
          body: [
            'PIM activation context protects the moment a role is obtained. Protected actions protect the moment a specific permission is used. They complement each other: an attacker who steals the session of an admin who activated Conditional Access Administrator an hour ago gets the role, but still cannot edit a CA policy without a fresh passkey tap.',
            'Microsoft also advises not to use protected actions to block people by identity or group membership. Who may hold a permission is an authorisation decision made by role assignment; protected actions add a requirement for how strongly the holder must authenticate.',
          ],
        },
        {
          heading: 'Restricted management administrative units: taking power away from tenant admins',
          body: [
            'In a normal administrative unit you delegate extra power to scoped admins. A **restricted management** administrative unit does the opposite: objects inside it (users, devices, and security groups; not Microsoft 365, mail-enabled or distribution groups) can only have their Entra properties changed by admins assigned a role **at that AU scope** (or another restricted AU containing the object). Tenant-scoped Global Administrators, Privileged Role Administrators, User Administrators, Helpdesk Administrators and group owners are all blocked from modifying them, resetting passwords or deleting them.',
            'Some things are not blocked because they are not Entra property changes: Exchange mailbox settings, Intune policy on devices, SharePoint site ownership, licence assignment and usage location, and adding the object to other groups. Global and Privileged Role Administrators still manage the AU itself: they can add or remove members and assign roles at the AU scope, including to themselves, which is an auditable event. The protection is therefore against silent abuse by tenant admins, not against a determined Global Administrator.',
            'The restricted setting is chosen at creation and cannot be changed. A tenant can have at most 100 restricted management AUs. Deleting one can take up to 30 minutes to remove all protections. Applications cannot modify the objects through Graph application permissions; an app needs a role assigned at the AU scope.',
          ],
        },
        {
          heading: 'Restricted AU side effects you must design for',
          body: [
            'Users and groups in a restricted management AU cannot be managed with ID Governance features such as PIM for Groups, entitlement management, lifecycle workflows and access reviews, and PIM does not support groups in restricted AUs. Role-assignable groups added to a restricted AU cannot have their membership modified except by Global or Privileged Role Administrators.',
            'A Global Administrator placed in a restricted AU cannot have their password reset by anyone, because no role that can reset a Global Administrator password can be assigned at AU scope; they must be removed from the AU first. So putting your admins or SOC staff into a restricted AU to protect them can make their own recovery harder. Design a named, AU-scoped support path (for example two AU-scoped Helpdesk or Authentication Administrators who verify identity by video) before you add anyone.',
          ],
        },
      ],
      keyFacts: {
        title: 'Tier 0 Guardrail Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Emergency access accounts', 'Two or more, cloud-only `*.onmicrosoft.com`, permanent active Global Admin', 'Survives federation, PIM and MFA failures'],
          ['Emergency account methods', 'Passkey (FIDO2) recommended, or certificate-based auth', 'Satisfies mandatory MFA without depending on a phone'],
          ['Emergency account validation', 'At least every 90 days and after staff changes', 'Untested break-glass is not break-glass'],
          ['Restricted management AUs per tenant', 'Maximum 100', 'Group protected objects by support model, not by person'],
          ['Restricted setting', 'Chosen at creation, cannot be changed', 'Create a new AU to change the model'],
          ['Removing protections after AU deletion', 'Up to 30 minutes', 'Plan rollback timing'],
          ['Protected actions clients', 'Admin center, Graph PowerShell, Graph Explorer supported; Azure PowerShell fails', 'Check automation before enabling'],
          ['Protected actions licence', 'Entra ID P1', 'Available without P2'],
        ],
      },
      licensing: [
        '**Protected actions**: Microsoft Entra ID P1.',
        '**Restricted management AUs**: P1 for each AU administrator; Free for AU members.',
        'Emergency account alerting needs sign-in logs in a Log Analytics workspace (sign-in log export needs P1 or P2) and an Azure Monitor action group.',
        '**Conditional Access Administrator** or **Security Administrator** to configure protected actions; **Privileged Role Administrator** or **Global Administrator** to create restricted AUs and assign AU-scoped roles.',
        '**Monitoring Contributor** on the workspace to create the emergency access alert rule.',
      ],
      signals: [
        { source: 'SigninLogs where UserId is an emergency account', tells: 'Every sign-in attempt, success or failure, with IP and result. Alert on any row.' },
        { source: 'AuditLogs where the initiator is an emergency account', tells: 'What was done with the account. Feed into the post-use review.' },
        { source: 'AuditLogs AdministrativeUnit category: `Add administrative unit` with `IsMemberManagementRestricted = true`, `Add member to restricted management administrative unit`', tells: 'Who changed which objects are protected.' },
        { source: 'AuditLogs RoleManagement: `Add member to role scoped over Restricted Management Administrative Unit`', tells: 'Someone (possibly a Global Admin assigning themselves) gained power over protected objects.' },
        { source: 'SigninLogs AuthenticationContextClassReferences', tells: 'Whether a CA edit was preceded by satisfying the protected action context.' },
        { source: 'Graph resourceActions with `authenticationContextId`', tells: 'Which permissions are currently protected and by which context. A missing entry means protection was removed.' },
      ],
      misconceptions: [
        { myth: 'Emergency accounts should be excluded from all Conditional Access including MFA so they always work.', reality: 'They should be excluded from policies that block or restrict sign-in, and protected by a phishing-resistant method that satisfies mandatory MFA. Password-only emergency accounts no longer meet requirements.' },
        { myth: 'Protected actions can protect any directory permission, such as custom security attribute definitions.', reality: 'Only a limited set is supported: Conditional Access policies, cross-tenant access settings, named locations, hard deletion of deleted items, and the protected action context itself.' },
        { myth: 'A restricted AU makes its members untouchable by Global Administrators.', reality: 'Global Admins cannot modify the objects directly but can manage the AU and assign themselves an AU-scoped role. The value is that this is visible in the audit log.' },
        { myth: 'Put all admins in a restricted AU for extra safety.', reality: 'A Global Administrator in a restricted AU cannot have their password reset by anyone, and PIM for Groups and access reviews do not work for objects in restricted AUs.' },
      ],
      references: [LEARN.emergency, LEARN.protectedActions, LEARN.rmau, LEARN.pimSettings, LEARN.auditActivities],
    },
    enterpriseScenarios: [
      {
        title: 'Shielding executives and payment approvers with a restricted AU at a 2,500 person retailer',
        situation:
          'A business email compromise attempt targeted the CFO: the attacker phoned the service desk pretending to be the CFO and almost got a password reset and a Temporary Access Pass. Twelve people approve supplier payments. The service desk has 40 staff with Helpdesk Administrator, and two outsourced staff hold User Administrator.',
        objective:
          'No tenant-wide helpdesk or user admin can reset passwords, issue a Temporary Access Pass or change methods for executives and payment approvers. A small, named support team can, after video identity verification.',
        planning: {
          scope: 'In: 9 executives, 12 payment approvers and their primary devices. Out: their Microsoft 365 groups and distribution lists (cannot be members of a restricted AU), the IT admins themselves (to avoid the Global Administrator reset trap), and objects managed by access reviews or PIM for Groups (not supported in restricted AUs).',
          stakeholders: [
            'CISO: sponsor; accepts that support for these users becomes slower and more formal.',
            'Executive assistants: the human channel for verification and scheduling.',
            'Service desk manager: changes the call script so these users are routed, not refused.',
            'Two senior IAM engineers: become the AU-scoped Helpdesk Administrator and Authentication Administrator holders, eligible through PIM.',
            'Finance: confirms the list of payment approvers and notifies changes.',
          ],
          prerequisites: [
            'Check none of the users are in groups governed by access reviews, entitlement management or lifecycle workflows, because those stop working for restricted AU objects.',
            'Confirm no automation (HR provisioning, scripts) writes Entra properties to these users; apps need an AU-scoped role or they will fail.',
            'AU-scoped roles assigned as PIM eligible to the two IAM engineers, with approval.',
            'Documented video verification procedure.',
          ],
          pilot: 'Create the restricted AU with two volunteer executives for two weeks. Evidence: a tenant-scope Helpdesk Administrator attempting a reset is blocked with the restricted AU message; an AU-scoped engineer can reset; HR provisioning updates (title, manager) still succeed or fail as predicted.',
          rollout: [
            'Phase 1: create `AU-Restricted-Executives` with restricted management on (cannot be changed later).',
            'Phase 2: assign AU-scoped Helpdesk Administrator and Authentication Administrator as eligible to the two engineers.',
            'Phase 3: add pilot users, run the tests, fix provisioning by assigning the provisioning app a role at AU scope if needed.',
            'Phase 4: add all 21 users and their primary devices.',
            'Phase 5: update service desk scripts and inform executive assistants of the new path.',
          ],
          rollback: 'Remove members from the AU (Global or Privileged Role Administrator), or delete the AU. Allow up to 30 minutes for protections to be removed after deletion.',
          monitoring: [
            'Alert on `Add member to role scoped over Restricted Management Administrative Unit` (someone gaining power over protected users).',
            'Alert on `Remove member from restricted management administrative unit` outside a change ticket.',
            'Monthly: compare AU membership with Finance\'s current approver list.',
          ],
          risks: [
            { risk: 'An executive is locked out at night and nobody can reset them.', mitigation: 'Two eligible AU-scoped engineers with on-call coverage, plus Global Administrator can assign themselves at AU scope in an emergency (audited).' },
            { risk: 'HR or provisioning writes start failing silently.', mitigation: 'Pilot with provisioning logs watched; assign AU-scoped roles to the provisioning app where needed.' },
            { risk: 'A protected user is a Global Administrator and becomes unresettable.', mitigation: 'Keep admins out of this AU; protect admin accounts with PIM and role-assignable groups instead.' },
          ],
        },
        successCriteria: [
          'Tenant-scope helpdesk reset attempts on protected users fail in testing, 100% of the time.',
          'Every password reset or TAP for a protected user in 90 days was done by an AU-scoped engineer with a linked verification record.',
          'No unplanned changes to AU membership or AU-scoped role assignments.',
          'Zero provisioning failures left unresolved for protected users.',
        ],
      },
      {
        title: 'Emergency access account sign-in alert at 11:14: drill, real emergency, or misuse?',
        situation:
          'The severity 0 alert fires: one of the two emergency access accounts signed in successfully at 11:14 from an office IP. No drill is scheduled in the calendar. Five minutes later a Conditional Access policy is updated by the same account.',
        objective:
          'Within 15 minutes, establish who used the account and why, whether the actions were appropriate, and whether the account credential must be considered compromised.',
        planning: {
          scope: 'Both emergency accounts, the 11:14 session, every action taken by the account, and the physical credential custody. Out of scope until verdict: wider tenant hunting.',
          stakeholders: [
            'SOC lead: owns the investigation.',
            'Credential custodians: confirm whether the key or safe was accessed.',
            'IAM lead: confirms whether any admin outage or lockout was in progress.',
            'CISO: informed immediately; decides on post-mortem.',
          ],
          prerequisites: [
            'Emergency account object IDs known and used in the alert query.',
            'Audit and sign-in logs in Log Analytics.',
            'A custody log for safes and keys.',
          ],
          pilot: 'Not applicable. The quarterly validation drill is the rehearsal; announce drills to the SOC in advance so a real use stands out.',
          rollout: [
            'Preserve logs immediately.',
            'Identify the person through custody and out-of-band calls.',
            'Review every action taken in the session.',
            'Decide and, if needed, rotate the credential.',
          ],
          rollback: 'If an inappropriate CA change was made, restore the prior configuration from the audit log `oldValue` (AUD-02). If the credential is suspect, register a new passkey and remove the old one using the second emergency account.',
          monitoring: [
            'Both accounts: any further sign-in for 30 days triggers immediate escalation.',
            'Any new authentication method registered on either account.',
          ],
          risks: [
            { risk: 'Assuming an office IP means a drill.', mitigation: 'An insider at the office is still misuse. Verify the person and the reason.' },
            { risk: 'Disabling the account and leaving the tenant without break-glass.', mitigation: 'Rotate the credential using the other account rather than disabling both.' },
            { risk: 'Logs needed for the post-mortem age out or are overwritten by later activity.', mitigation: 'Export the relevant sign-in and audit rows to the incident record immediately; rely on Log Analytics retention (AUD-01), not the 30 day portal window.' },
          ],
        },
        investigation: [
          {
            question: 'Was a drill or a real lockout in progress?',
            check: 'Change calendar, IAM lead, and recent SigninLogs failures for normal admins (MFA outage, CA block).',
            interpretation: 'Widespread admin sign-in failures just before 11:14 support a genuine emergency. Normal admin sign-ins succeeding all morning make an emergency unlikely.',
          },
          {
            question: 'Which credential was used, and was its custody touched?',
            check: 'SigninLogs AuthenticationDetails (passkey or certificate), and the custody log for the safe holding that key.',
            interpretation: 'A logged safe access by an authorised person supports legitimate use. A sign-in with a method that should be locked in a safe that nobody opened suggests a copied credential or an extra registered method.',
          },
          {
            question: 'Were any new methods registered on the account recently?',
            check: 'AuditLogs `User registered security info` and method changes on both emergency accounts over 90 days.',
            interpretation: 'Any method not in the custody record is a strong compromise indicator.',
          },
          {
            question: 'What did the account do?',
            check: 'AuditLogs where the initiator is the account: the CA update (diff `oldValue` vs `newValue`), role assignments, app credentials.',
            interpretation: 'Fixing a broken policy that was locking admins out fits an emergency. Adding exclusions for other users, granting roles or adding app credentials does not.',
          },
          {
            question: 'Does the person who used it confirm, and was the use authorised?',
            check: 'Out-of-band call to the person identified from custody; their manager or CISO confirms authority.',
            interpretation: 'Confirmed person and authorised reason closes as legitimate with a post-mortem. Nobody admits it, or the reason does not fit, is misuse or compromise.',
          },
        ],
        decision: {
          title: 'Emergency Account Use Verdict',
          headers: ['Evidence pattern', 'Verdict', 'Action'],
          rows: [
            ['Admin lockout in progress, custody record matches, actions limited to the fix', 'Legitimate emergency', 'Post-mortem; confirm fix; consider rotating the credential after use.'],
            ['Unannounced drill by an authorised custodian', 'Legitimate, process gap', 'Remind that drills must be announced; no rotation needed.'],
            ['No lockout, actions beyond the fix, person has authority', 'Misuse', 'Revert extra changes; escalate to management; review custody list.'],
            ['Unknown method or custody not touched, actions grant access', 'Compromise', 'Use the other emergency account to remove methods, rotate, revert all changes, full incident response.'],
          ],
        },
        successCriteria: [
          'Person and reason identified within 15 minutes.',
          'Every action taken by the account reviewed and either justified or reversed.',
          'Post-mortem completed within 5 working days, as Microsoft recommends after any emergency account use.',
        ],
      },
    ],
  },

  // ============================================================ AUD-01 ============================================================
  'AUD-01': {
    theory: {
      summary:
        'Entra keeps its own activity logs for a short, licence-dependent period: 7 days on Free and 30 days on P1 or P2 for audit and sign-in logs. After that they are gone. **Diagnostic settings** are the only built-in way to copy them somewhere durable, and they copy **forward only** from the moment you save. You choose log categories (audit, interactive, non-interactive, service principal, managed identity, provisioning, risk, Graph activity and more) and destinations: a **Log Analytics workspace** (KQL, alerts, Sentinel), a **storage account** (cheap long-term archive), an **Event Hub** (third-party SIEM), or a partner solution. Inside Log Analytics, each table has a plan (Analytics, Basic, Auxiliary) that trades query capability for cost. The design question is: which logs do you need to detect in real time, which do you need to investigate occasionally, and which do you need only to prove compliance years later.',
      concepts: [
        {
          heading: 'What Entra keeps by itself, and for how long',
          body: [
            'Built-in retention depends on licence. Audit logs and sign-in logs: 7 days on Free, 30 days on P1 and P2. Risky sign-ins: 7, 30 and 90 days respectively. Risky users are kept until remediated. Microsoft Graph activity logs are not retained at all unless you send them to a destination. Upgrading from Free to P1 does not recover older data: you only see what was still within the 7 day window.',
            'This means an investigation that starts on day 31 has no Entra evidence unless diagnostic settings were already in place. Organisations with Microsoft 365 E5 or the Purview Audit premium add-on can also retain Entra audit records through Purview Audit (Premium), but the Entra logs and the Microsoft 365 Unified Audit Log are separate systems with separate retention.',
          ],
        },
        {
          heading: 'Log categories and what each one is for',
          body: [
            '`AuditLogs` record directory changes: users, groups, apps, roles, policies. Low volume, highest forensic value. `SignInLogs` are interactive user sign-ins where the user provided a credential or passed MFA. `NonInteractiveUserSignInLogs` are sign-ins made on a user\'s behalf with a token or code, such as refresh token use; they are essential for token replay investigations and are usually the largest category. `ServicePrincipalSignInLogs` and `ManagedIdentitySignInLogs` cover workload identities using secrets, certificates or managed credentials.',
            'Other categories include `ProvisioningLogs`, `ADFSSignInLogs`, `RiskyUsers`, `UserRiskEvents`, `RiskyServicePrincipals`, `ServicePrincipalRiskEvents`, `MicrosoftGraphActivityLogs` (every HTTP request to Graph for your tenant, ideal alongside sign-in logs), Global Secure Access network logs, and custom security attribute audit logs (configured separately and needing Attribute Log Administrator). Microsoft advises that `MicrosoftServicePrincipalSignInLogs` (first-party service-to-service, preview) are high volume and not necessary for most investigations.',
          ],
        },
        {
          heading: 'Choosing destinations: Log Analytics, storage, Event Hub',
          body: [
            '**Log Analytics** is the right place for anything you query or alert on: KQL, workbooks, Azure Monitor alerts, and Microsoft Sentinel, which uses the same workspace. Sending Entra logs to a workspace automatically enables the Microsoft Entra data connector in Sentinel. **Azure Storage** is cheapest for data you rarely read, such as multi-year compliance retention; Microsoft recommends a general purpose storage account. The old diagnostic settings retention option is deprecated; use storage lifecycle management to age data. **Event Hub** is required to feed third-party SIEMs such as Splunk.',
            'You can create multiple diagnostic settings with different categories and destinations, which is how you split: for example all categories to Log Analytics and a copy of `AuditLogs` and `SignInLogs` to storage for seven years. The destination must exist before you create the setting. Data can take some time to appear after you save: Microsoft documents around 15 minutes in some articles and up to three days in the diagnostic settings article, so do not treat an empty table in the first hour as a failure.',
          ],
        },
        {
          heading: 'Table plans: Analytics, Basic, Auxiliary',
          body: [
            '**Analytics** supports everything: fast interactive queries with no per-query charge, alerts, and Sentinel analytics. Its analytics retention is 30 days by default (90 in Sentinel workspaces) and can be extended up to two years; total retention including low-cost long-term retention can go up to 12 years. **Basic** has discounted ingestion, queries are billed per GB scanned, and the interactive query window is 30 days; older data needs a search job. **Auxiliary** (or the Sentinel data lake) has the lowest ingestion price, unoptimised queries billed per GB, and alerts stop working for that table.',
            'Entra tables including `AADNonInteractiveUserSignInLogs`, `AADServicePrincipalSignInLogs`, `AADManagedIdentitySignInLogs` and `SigninLogs` support Basic and Auxiliary plans. Plan changes are limited to one switch per table per week. When you move a table from Analytics to Basic, the total retention does not change but data older than 30 days becomes long-term retention. Queries that include Basic tables cannot use cross-service queries, `externaldata` or resource-context scope.',
            'The practical rule: keep tables you write detection rules against (`AuditLogs`, `SigninLogs`, risk tables) on Analytics. Consider Basic for high-volume tables you only search during incidents, accepting per-query cost and the 30-day interactive window. Do not move a table to Auxiliary if any alert or scheduled rule depends on it.',
          ],
        },
        {
          heading: 'Permissions and licences are split across two planes',
          body: [
            'Creating the diagnostic setting is an Entra action: at least **Security Administrator**. Choosing the destination is an Azure action: the admin also needs permission on the workspace, storage account or event hub in the subscription (for storage, `ListKeys`). Changing table plans needs `Microsoft.OperationalInsights/workspaces/tables/write`, for example Log Analytics Contributor.',
            'Licensing differs by log type. For Sentinel, Microsoft states that P1 or P2 is required to ingest sign-in logs, while any Entra licence is sufficient for the other log types. Graph activity logs and provisioning logs need P1 or P2. Azure Monitor and Sentinel ingestion are billed separately per GB.',
          ],
        },
        {
          heading: 'Entra logs do not show what happened inside workloads',
          body: [
            'Entra logs record authentication and directory changes. They do not record mailbox reads, inbox rule creation, file downloads or Teams messages; those are in the Microsoft 365 Unified Audit Log (and Sentinel\'s Office 365 connector) and in Defender XDR. A forensic programme needs both: Entra to answer "who got in and what did they change in the directory", Microsoft 365 audit to answer "what did they do with the access".',
          ],
        },
      ],
      keyFacts: {
        title: 'Log Retention and Plan Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Audit and sign-in retention in Entra', 'Free 7 days; P1/P2 30 days', 'Export before the window rolls'],
          ['Risky sign-ins retention', 'Free 7; P1 30; P2 90 days', 'Risk evidence ages out too'],
          ['Graph activity logs retention', 'None unless exported (P1/P2)', 'Turn on before you need them'],
          ['Diagnostic settings', 'Forward only from save; can take time to start', 'Historical days must be downloaded manually'],
          ['Basic plan interactive query window', '30 days; queries billed per GB scanned', 'Older data needs a search job'],
          ['Analytics retention', '30 days default (90 for Sentinel), up to 2 years', 'Size for your hunt window'],
          ['Total retention', 'Up to 12 years', 'Compliance retention can stay in the workspace'],
          ['Table plan changes', 'One switch per table per week', 'Do not flip plans during an incident'],
        ],
      },
      licensing: [
        'Diagnostic settings need an Azure subscription for the destination. Sentinel ingestion of **sign-in logs needs Entra ID P1 or P2**; other Entra log types can be ingested with any licence.',
        'Provisioning logs and Microsoft Graph activity logs need **P1 or P2**.',
        'Risky service principal logs need **Workload ID Premium**.',
        '**Security Administrator**: least privilege to configure diagnostic settings. **Attribute Log Administrator** plus Security Administrator for custom security attribute logs.',
        'Azure side: Log Analytics Contributor (or equivalent) on the workspace; `ListKeys` on a storage account; Microsoft Sentinel Contributor to manage the connector.',
        '**Reports Reader**: least privilege to read activity logs in the admin center.',
      ],
      signals: [
        { source: 'Usage table in Log Analytics', tells: 'Ingested GB per table per day. The basis for cost tiering decisions and for spotting a category that stopped arriving.' },
        { source: '`AuditLogs` (Core Directory, DiagnosticSettings)', tells: 'Changes to diagnostic settings themselves, including deletion, which attackers do to blind you.' },
        { source: 'Azure Activity Log for the workspace', tells: 'Table plan and retention changes, and workspace deletion.' },
        { source: '`AADNonInteractiveUserSignInLogs`', tells: 'Token refresh activity; where token replay shows up.' },
        { source: '`MicrosoftGraphActivityLogs`', tells: 'What a token was used for in Graph after sign-in.' },
        { source: 'Sentinel Data connectors page', tells: 'Connection status of the Entra connector and which log types are flowing.' },
      ],
      misconceptions: [
        { myth: 'Turning on diagnostic settings during an investigation recovers the last 30 days.', reality: 'Diagnostic settings are forward only. Download or query the existing window through the portal or Graph immediately.' },
        { myth: 'Moving non-interactive sign-ins to Basic has no downside.', reality: 'Queries are billed per GB scanned, the interactive window is 30 days, and some KQL features are unavailable. Keep any table used by detections on Analytics.' },
        { myth: 'Entra logs show what an attacker read in the mailbox.', reality: 'Entra logs cover authentication and directory changes. Mailbox and file activity are in the Microsoft 365 audit log.' },
        { myth: 'A P1 upgrade extends retention for the past month.', reality: 'Retention changes are not retroactive; only data still inside the Free 7-day window remains.' },
      ],
      references: [LEARN.retention, LEARN.diagSettings, LEARN.logOptions, LEARN.accessLogs, LEARN.tablePlans, LEARN.basicQuery, LEARN.sentinelConnector],
    },
    enterpriseScenarios: [
      {
        title: 'Designing identity log retention for a regulated 10,000 user insurer with a fixed SIEM budget',
        situation:
          'The insurer must keep identity audit evidence for seven years and wants 180 days of fast hunting in Sentinel. The first month of streaming every category to Analytics cost far more than budgeted, with non-interactive sign-ins the largest table. Finance wants the bill cut; security wants no loss of detection.',
        objective:
          'Seven-year retention of audit and sign-in evidence, 180 days of interactive hunting for detection tables, and a measurable cost reduction without disabling any detection rule.',
        planning: {
          scope: 'In: all Entra log categories for the production tenant. Out: Microsoft 365 Unified Audit Log retention (handled by Purview), test tenants, and Graph activity logs for now (volume study first).',
          stakeholders: [
            'Security architect: owns the tiering design.',
            'Detection engineering: lists every analytics rule and the tables it reads.',
            'Compliance officer: confirms the seven-year requirement and acceptable formats.',
            'Cloud platform team: owns the workspace, storage accounts and lifecycle policies.',
            'Finance: tracks the monthly ingestion bill against target.',
          ],
          prerequisites: [
            'Thirty days of Usage data to see real volume per table.',
            'An inventory of every Sentinel analytics rule, workbook and hunting query, mapped to tables.',
            'A storage account with immutability policy and lifecycle management for the archive copy.',
            'Security Administrator in Entra and Log Analytics Contributor on the workspace for the implementer.',
          ],
          pilot: 'Two weeks: switch `AADManagedIdentitySignInLogs` (low risk, no rules depend on it) to Basic and measure ingestion change and the experience of running three typical incident queries against it, including query cost. Use the result to decide on larger tables.',
          rollout: [
            'Phase 1: create a second diagnostic setting that sends `AuditLogs`, `SignInLogs` and `NonInteractiveUserSignInLogs` to the immutable storage account for seven-year compliance.',
            'Phase 2: set Analytics retention to 180 days on `AuditLogs`, `SigninLogs`, risk tables and service principal sign-ins that have rules.',
            'Phase 3: for each high-volume table with no dependent rule, switch to Basic (one switch per table per week, so schedule changes).',
            'Phase 4: replace any rule that needed raw non-interactive data with a summary rule into an Analytics table, or keep that table on Analytics.',
            'Phase 5: monthly review of Usage and rule health.',
          ],
          rollback: 'Switch the table back to Analytics (allowed once per week). Data ingested while on Basic stays accessible through its own access path. Deleting the extra diagnostic setting stops the storage copy immediately; previously written blobs remain.',
          monitoring: [
            'Daily: `Usage | where TimeGenerated > ago(1d) | summarize GB=sum(Quantity)/1024 by DataType` against budget.',
            'Daily: any table with zero rows in the last 6 hours that normally has data (setting broken or deleted).',
            'Alert: AuditLogs operations that update or delete diagnostic settings.',
            'Weekly: analytics rule health in Sentinel; any rule failing after a plan change is reverted.',
          ],
          risks: [
            { risk: 'A detection silently stops because its table moved to a plan that does not support it.', mitigation: 'Rule-to-table inventory before every change; Auxiliary never for tables with alerts.' },
            { risk: 'Incident queries against Basic data produce surprise query bills.', mitigation: 'Scope time ranges tightly; use search jobs for large historical pulls; track query cost.' },
            { risk: 'Attacker deletes the diagnostic setting.', mitigation: 'Alert on diagnostic setting changes; restrict Security Administrator through PIM.' },
            { risk: 'Archive copy not readable when the auditor asks in year five.', mitigation: 'Annual restore test from storage into a scratch workspace.' },
          ],
        },
        successCriteria: [
          'Seven-year archive for audit and sign-in logs verified by a restore test.',
          '180 days of interactive query on every table that feeds a detection rule.',
          'Monthly ingestion cost reduced against the first-month baseline, with the saving per table documented.',
          'Zero analytics rules failing because of a table plan change.',
        ],
      },
      {
        title: 'Breach discovered on day 41: what evidence still exists, and how do you prove a sign-in was not the user?',
        situation:
          'A partner reports fraudulent invoices sent from a finance user\'s mailbox about six weeks ago. The tenant has P1, but diagnostic settings were configured only 25 days ago, to Log Analytics, with `SignInLogs` and `AuditLogs` but not non-interactive sign-ins. The user insists they never signed in from abroad.',
        objective:
          'Establish what identity evidence covers the period of the fraud, identify the gaps honestly, and determine with the evidence available whether the suspicious access was the user or an attacker.',
        planning: {
          scope: 'One user account, the fraud window, and the identity logs and Microsoft 365 audit that still exist. Out of scope: re-creating logs that no longer exist (impossible).',
          stakeholders: [
            'Incident lead: owns the timeline and the gap statement.',
            'Messaging admin: pulls Microsoft 365 audit and mailbox evidence.',
            'Legal: needs to know what can and cannot be proved.',
            'Platform team: fixes the diagnostic setting gaps so this does not recur.',
          ],
          prerequisites: [
            'Reports Reader to view portal logs; Log Analytics Reader on the workspace.',
            'Purview Audit access for the Microsoft 365 Unified Audit Log.',
          ],
          pilot: 'Not applicable to the investigation. Afterwards, run a "day 45" tabletop every year to prove evidence exists for a late-discovered incident.',
          rollout: [
            'Inventory evidence per day across sources.',
            'Analyse what exists.',
            'State the gaps.',
            'Close the gaps for the future.',
          ],
          rollback: 'Not applicable; the investigation changes nothing. Configuration fixes (adding categories) are additive and can be removed.',
          monitoring: [
            'After the fix: daily check that `AADNonInteractiveUserSignInLogs` and `MicrosoftGraphActivityLogs` are receiving rows.',
            'Quarterly: confirm every required category is still selected in diagnostic settings.',
          ],
          risks: [
            { risk: 'Over-claiming certainty in the report.', mitigation: 'State explicitly which days and log types have no data.' },
            { risk: 'Missing that the attacker used refresh tokens, which only non-interactive logs show.', mitigation: 'Use the Microsoft 365 audit log client IPs and session IDs to fill part of the gap.' },
            { risk: 'The remaining 30-day portal window keeps rolling while the team debates.', mitigation: 'Download the portal sign-in and audit logs for the user on day one, before any analysis.' },
          ],
        },
        investigation: [
          {
            question: 'Which days does each source cover?',
            check: 'Entra portal: last 30 days only (P1). Log Analytics: from the setting date, 25 days. `SigninLogs | summarize min(TimeGenerated)`. Microsoft 365 audit: per Purview retention.',
            interpretation: 'Days 26 to 41 back have no Entra sign-in evidence anywhere. The fraud window may fall in that gap; say so plainly.',
          },
          {
            question: 'Do the interactive sign-ins that remain show the attacker getting in?',
            check: '`SigninLogs` for the user: IP, ASN, country, device ID and compliance, MFA detail, user agent.',
            interpretation: 'A first interactive sign-in from a hosting ASN with no device ID, followed by normal activity, matches an AiTM or password compromise. If nothing unusual appears in the covered period, the attacker may have relied on tokens obtained earlier.',
          },
          {
            question: 'Is there evidence of token use without an interactive sign-in?',
            check: 'Non-interactive logs were not collected, so use the Microsoft 365 audit log: `MailItemsAccessed`, `Send`, `New-InboxRule` with ClientIP and session identifiers.',
            interpretation: 'Mail actions from an IP that never appears in interactive sign-in logs indicate token replay. This is the strongest available proof that it was not the user at their device.',
          },
          {
            question: 'Did anything change in the directory that the user would not do?',
            check: '`AuditLogs` for the user as target or initiator: security info registered, device registered, app consent.',
            interpretation: 'A new MFA method or device registration from the suspect IP is close to proof of compromise.',
          },
          {
            question: 'What can be stated, and with what confidence?',
            check: 'Build a day-by-day table: source, covered yes/no, finding.',
            interpretation: 'Compromise can be shown if mail actions came from an IP absent from the user\'s sign-ins and inconsistent with their location. How initial access happened may be unknowable if it predates log coverage.',
          },
        ],
        decision: {
          title: 'Evidence Strength Matrix',
          headers: ['Evidence available', 'Confidence it was not the user', 'Report wording'],
          rows: [
            ['Mail sends from a hosting ASN IP never seen in sign-ins, plus new inbox rule from the same IP', 'High', 'Unauthorised access via a session not originating from the user\'s devices.'],
            ['Interactive sign-in from unfamiliar ASN without device ID in covered period', 'High for that sign-in', 'Credential or session compromise on that date.'],
            ['Suspicious mail activity only in the uncovered period, no IP data', 'Low', 'Activity consistent with compromise; identity evidence for that period was not retained.'],
            ['All activity from the user\'s known device and home ISP', 'Low (points to the user or a device compromise)', 'Investigate the endpoint; identity evidence does not show an external session.'],
          ],
        },
        successCriteria: [
          'A written timeline that marks every day as covered or not covered by each source.',
          'A verdict with a stated confidence level, not an assumption.',
          'Diagnostic settings updated within 24 hours to include non-interactive, service principal and Graph activity logs.',
          'A retention design (scenario 1) approved so a day-41 discovery is fully covered next time.',
        ],
      },
    ],
  },

  // ============================================================ AUD-02 ============================================================
  'AUD-02': {
    theory: {
      summary:
        'The audit log is the directory\'s change journal. Every create, update and delete of users, groups, apps, roles and policies writes an entry with **who** did it (`InitiatedBy`, a user or an app), **what** was affected (`TargetResources`), **how** it changed (`modifiedProperties` with `oldValue` and `newValue`), the **service** and **category** that logged it, and a **CorrelationId**. Entries are system generated and cannot be changed or deleted. For forensics, that makes the audit log the source of truth for questions like "who removed this CA exclusion", "when did this app get a new secret" and "was this role granted through PIM or around it". It also makes it a recovery tool: for Conditional Access policies, the modified properties show the old and new policy JSON, so you can see and restore the previous state. The skill is reading the schema correctly, especially for actions taken by apps and asynchronous services like PIM.',
      concepts: [
        {
          heading: 'Anatomy of an audit record',
          body: [
            'Key fields: `ActivityDateTime` / `TimeGenerated`; `LoggedByService` (for example Core Directory, Conditional Access, PIM); `Category` (for example UserManagement, RoleManagement, Policy, ApplicationManagement); `OperationName` / `activityDisplayName`; `Result` and `ResultReason`; `InitiatedBy`; `TargetResources`; `AdditionalDetails`; and `CorrelationId`. The full list of activity names per service is in the audit activity reference, which is the place to check exact spelling before writing a rule.',
            '`InitiatedBy` holds either a `user` object (id, userPrincipalName, ipAddress) or an `app` object (appId, displayName, servicePrincipalId). Never key detections only on `InitiatedBy.user.userPrincipalName`: changes made by a compromised service principal or automation have an empty user and would be invisible. The IP address in an audit record is the OAuth client IP, the TCP peer of the service endpoint.',
            '`TargetResources` is an array. Each element has a type, id, displayName and `modifiedProperties`, an array of `displayName`, `oldValue` and `newValue`. Values are JSON-encoded strings, so in KQL you often need `parse_json(tostring(...))` twice. Do not assume the property you want is at index 0; filter `modifiedProperties` by `displayName`.',
          ],
        },
        {
          heading: 'Conditional Access changes: diff and restore',
          body: [
            'For Conditional Access, the audit entry (Service: Conditional Access, Category: Policy) has a **Modified Properties** tab listing the old and new JSON. Comparing them tells you exactly what changed: a removed grant control, a new excluded group, a state flip from enabled to report-only. In Log Analytics the same data is under `TargetResources` → `modifiedProperties`.',
            'Two recovery paths exist. A **deleted** CA policy or named location can be restored within the 30 day soft-delete period. An **edited** policy is restored by re-applying the previous configuration, which the `oldValue` gives you. When patching from `oldValue`, send only writable properties (conditions, grant controls, session controls, state, display name) and test in report-only first if the old state is uncertain. Better still, keep CA as code with nightly exports (SEC-02) so the audit log is your evidence and your backup is your source of truth.',
          ],
        },
        {
          heading: 'PIM events are asynchronous: correlate by request ID',
          body: [
            'One PIM activation can produce several audit events: requested, approval requested, approved, completed, then later expired or deactivated. Because scheduled activation and approval are processed asynchronously, these can carry **different CorrelationIds**. Microsoft recommends correlating by `roleAssignmentRequestId` in `AdditionalDetails`, which stays the same across the stages.',
            'Activity names make the provenance visible. `Add member to role completed (PIM activation)` is JIT. `Add member to role in PIM completed (permanent)` is a standing assignment made through PIM. `Add member to role outside of PIM (permanent)` is a standing assignment made directly through the roles blade or API, bypassing PIM, and is the signal that zero standing privilege is eroding. The PIM service principal (MS-PIM) also appears as an actor in role management events, which is expected.',
          ],
        },
        {
          heading: 'High-value operations for detection',
          body: [
            'A small set of operations accounts for most identity persistence techniques and deserves near real-time alerts: role assignments outside PIM; adding credentials (secrets or certificates) to applications or service principals; app role assignments that grant application permissions such as `Mail.*`, `Directory.*` or `RoleManagement.*`; consent grants; changes to domain federation or authentication; Conditional Access policy updates and deletions; cross-tenant access and authorisation policy changes; and changes to diagnostic settings (an attacker blinding you).',
            'Context turns alerts into verdicts. The same operation is benign from the IaC pipeline\'s service principal during a change window and malicious from an admin session at 03:00 from a new ASN. Join audit events to sign-in logs for the initiator around the same time, and to your change system, before deciding.',
          ],
        },
        {
          heading: 'Actors you will see that are not people',
          body: [
            'Some actions appear as performed by first-party Microsoft services. Exchange Online write-back appears as **Microsoft Substrate Management**; these entries are informational. Portals sometimes call Graph through their own first-party app, so the initiator is an app display name rather than an admin UPN. In those cases pivot on `CorrelationId` and on sign-ins for admins active at that minute to identify the human.',
            'Changes made by automation through a service principal show the app as initiator. That is correct and desirable, as long as you know which service principals are allowed to change what. Keep a register of automation identities and their expected operations, and alert on anything outside it.',
          ],
        },
      ],
      keyFacts: {
        title: 'Audit Log Forensics Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Audit entry mutability', 'System generated; cannot be changed or deleted', 'Reliable evidence of record'],
          ['Portal retention', 'Free 7 days; P1/P2 30 days', 'Export with AUD-01 for longer investigations'],
          ['Deleted CA policy restore', 'Within 30 day soft-delete period', 'Edited policies need the `oldValue` instead'],
          ['PIM event correlation key', '`roleAssignmentRequestId` in AdditionalDetails', 'CorrelationId can differ across stages'],
          ['Bypass signal', '`Add member to role outside of PIM (permanent)`', 'Direct standing assignment'],
          ['Audit record IP address', 'OAuth client IP (TCP peer of the service endpoint)', 'Compare with sign-in logs to place the actor'],
          ['Least privilege to read', 'Reports Reader', 'Investigators need no write roles'],
        ],
      },
      licensing: [
        'Audit logs are available on all editions; retention depends on licence (7 days Free, 30 days P1/P2). Longer retention needs AUD-01 export.',
        'Audit logs exist for features you have licensed (for example PIM events need P2).',
        '**Reports Reader**: least privilege to view audit logs. **Security Reader** / **Global Reader** for broader security views.',
        '**Conditional Access Administrator**: restore soft-deleted policies and patch policies from `oldValue`.',
        'Graph `AuditLog.Read.All` to read `directoryAudits` programmatically.',
      ],
      signals: [
        { source: '`AuditLogs` (Log Analytics) / Graph `directoryAudits`', tells: 'Every directory change with actor, targets, modified properties and correlation ID.' },
        { source: 'Audit log Modified Properties tab (Conditional Access)', tells: 'Old and new policy JSON for a precise diff.' },
        { source: '`SigninLogs` for the initiator ±10 minutes', tells: 'Where the actor\'s session came from: IP, ASN, device, MFA method. Turns "who" into "was it really them".' },
        { source: '`AADServicePrincipalSignInLogs`', tells: 'Sign-ins by the service principal that made a change, to confirm it ran from its expected host.' },
        { source: 'PIM Resource audit', tells: 'Requester, approver, reason and ticket for role events.' },
        { source: 'Conditional Access → Deleted policies', tells: 'Soft-deleted policies that can still be restored.' },
      ],
      misconceptions: [
        { myth: 'Filtering on `InitiatedBy.user.userPrincipalName` catches every change.', reality: 'App-initiated changes have no user. Use `coalesce` across user UPN, app display name and service principal ID.' },
        { myth: 'A PIM activation has one CorrelationId from request to completion.', reality: 'Asynchronous stages can carry different CorrelationIds. Use `roleAssignmentRequestId`.' },
        { myth: 'The first element of `modifiedProperties` is always the property you want.', reality: 'It is an array; filter by `displayName` and parse the JSON strings.' },
        { myth: 'An edited CA policy can be restored from the Deleted policies blade.', reality: 'That blade only holds deleted policies. Edited policies are restored from the previous JSON in the audit log or from your own backups.' },
      ],
      references: [LEARN.auditConcept, LEARN.caAudit, LEARN.auditActivities, LEARN.pimAudit, LEARN.pimCorrelation, LEARN.planCA, LEARN.retention],
    },
    enterpriseScenarios: [
      {
        title: 'Building a Tier 0 directory tampering detection pack for an MSP managing 30 customer tenants',
        situation:
          'An MSP manages identity for 30 customer tenants of 200 to 5,000 users each, all streaming `AuditLogs` into customer workspaces that the MSP queries through Sentinel. Detections are inconsistent: some tenants alert on CA deletion only, none alert on service principal credential additions, and false positives from the MSP\'s own automation drown the queue.',
        objective:
          'One standard set of high-value audit detections deployed to every tenant, tuned so known automation and approved changes do not alert, with a documented triage path for each.',
        planning: {
          scope: 'In: audit-log detections for role grants outside PIM, app and service principal credential additions, application permission grants, CA policy update and delete, cross-tenant access policy changes, federation changes, and diagnostic settings changes. Out: sign-in risk detections (IDP-06) and workload activity in Microsoft 365.',
          stakeholders: [
            'Detection engineering lead: writes and versions the rules.',
            'SOC analysts: triage and feed back false positives.',
            'Automation owners: register every service principal that legitimately makes changes, per tenant.',
            'Customer change managers: provide approved change windows.',
            'Account managers: communicate the new alerting to customers.',
          ],
          prerequisites: [
            'Every tenant streaming `AuditLogs` and `SigninLogs` to its workspace (AUD-01).',
            'Per-tenant watchlist of approved automation service principal IDs and expected operations.',
            'Exact operation names checked against the audit activity reference (casing differs between services; use `=~` or `in~`).',
            'GDAP relationships that include the read roles analysts need.',
          ],
          pilot: 'Three tenants of different sizes for three weeks with rules in alert-only (no paging). Evidence: alerts per rule per day, share explained by registered automation, share explained by change tickets, and any true positive. Tune before rollout.',
          rollout: [
            'Phase 1: write each rule with a coalesced actor and an automation watchlist exclusion.',
            'Phase 2: pilot on three tenants and tune.',
            'Phase 3: deploy to all tenants through repository-based content management, versioned.',
            'Phase 4: enable paging for the critical set (federation changes, role grants outside PIM, credentials on privileged apps).',
            'Phase 5: monthly review of rule performance and watchlists.',
          ],
          rollback: 'Disable a noisy rule per tenant in minutes while keeping it as a hunting query; redeploy the previous version from the repository.',
          monitoring: [
            'Per rule: alerts per week and true-positive rate; any rule above the agreed noise threshold is tuned within a week.',
            'Rule health: any rule that returns errors or has not run is flagged daily.',
            'Coverage: each tenant has every rule enabled; drift reported weekly.',
          ],
          risks: [
            { risk: 'Exact-match operation names miss events because of casing or renamed activities.', mitigation: 'Use case-insensitive operators and test each rule against a generated event in a lab tenant.' },
            { risk: 'Watchlist exclusions become a hiding place for an attacker who compromises the automation identity.', mitigation: 'Exclude by service principal and expected operation only, and separately alert when that service principal signs in from an unexpected IP.' },
            { risk: 'Alert fatigue leads to ignored critical alerts.', mitigation: 'Small critical set pages; the rest go to a daily review queue.' },
          ],
        },
        successCriteria: [
          'All 30 tenants run the same versioned rule set.',
          'Over 80% reduction in alerts explained by registered automation compared with the pilot baseline.',
          'Every critical alert triaged within 30 minutes with a recorded verdict.',
          'A purple-team test in a lab tenant triggers every critical rule.',
        ],
      },
      {
        title: 'Overnight, the "Require MFA for all users" policy lost its grant control: mistake, automation bug, or attacker?',
        situation:
          'At 07:30 the service desk notices no users are being prompted for MFA. The CA policy that requires MFA for all users is still On, but its grant control now shows block with nothing selected or has been changed to a different control. The audit log shows `Update conditional access policy` at 01:12, initiated by an app, not a user.',
        objective:
          'Restore protection within 15 minutes, then determine who or what made the change and whether it is part of an intrusion.',
        planning: {
          scope: 'One CA policy, the initiating identity, and every change that identity made in the last 7 days. Out of scope until verdict: other tenants or unrelated policies.',
          stakeholders: [
            'SOC analyst: owns the investigation.',
            'Conditional Access owner: restores the policy.',
            'IaC pipeline owner: confirms whether a deployment ran at 01:12.',
            'Incident manager: engaged if the verdict is compromise.',
          ],
          prerequisites: [
            'Conditional Access Administrator (through PIM) to patch the policy; protected actions will demand step-up.',
            'Access to the pipeline run history.',
            'Nightly policy JSON exports, if they exist (SEC-02).',
          ],
          pilot: 'Not applicable. Rehearse "restore a CA policy from oldValue" quarterly in a lab tenant.',
          rollout: [
            'Restore first (0 to 15 minutes): take the `oldValue` JSON, patch the policy, verify with the What If tool.',
            'Identify the actor.',
            'Establish intent: pipeline bug or intrusion.',
            'Harden based on the finding.',
          ],
          rollback: 'If the restored policy causes unexpected blocks, set it to report-only while investigating rather than reverting to the broken version.',
          monitoring: [
            'Alert on any further update to this policy for 14 days.',
            'Alert on sign-ins of the initiating service principal from any IP outside its known runner range.',
          ],
          risks: [
            { risk: 'Restoring an `oldValue` that was itself a bad state.', mitigation: 'Compare with the last known good export and with the policy owner before patching.' },
            { risk: 'The attacker re-applies the change through the same credential.', mitigation: 'If the actor is suspect, remove its credentials or disable the service principal before or right after restoring.' },
            { risk: 'The restore itself is blocked because the responder cannot satisfy the protected action step-up.', mitigation: 'Responders keep a registered phishing-resistant method; emergency access accounts are the fallback (PIM-03).' },
          ],
        },
        investigation: [
          {
            question: 'Exactly what changed?',
            check: 'Audit entry Modified Properties: diff `oldValue` and `newValue` for grant controls, conditions, exclusions and state.',
            interpretation: 'A single removed control looks like a template error; added exclusions for specific users, or several policies weakened together, look deliberate.',
          },
          {
            question: 'Which identity made the change?',
            check: '`InitiatedBy.app.displayName`, `appId` and `servicePrincipalId`. Is it in the automation register?',
            interpretation: 'Registered IaC service principal suggests a pipeline run. A first-party portal app means a human admin used a portal; pivot by CorrelationId and admin sign-ins at 01:12. An unknown app is suspicious by default.',
          },
          {
            question: 'Did the pipeline actually run at 01:12, and what did it deploy?',
            check: 'Pipeline run history and the commit or pull request deployed.',
            interpretation: 'A run with a commit that contains this change is a code bug: fix in the repository and add a policy test. No run at that time means someone else used the credential.',
          },
          {
            question: 'Where did the service principal authenticate from?',
            check: '`AADServicePrincipalSignInLogs` for the servicePrincipalId around 01:05 to 01:15: IP, credential type and key ID.',
            interpretation: 'The runner\'s known egress IP fits the pipeline. Any other IP, or a credential key ID that the pipeline does not use, indicates a stolen or newly added credential.',
          },
          {
            question: 'Was a new credential added to that app recently?',
            check: '`AuditLogs` `Add service principal credentials` or `Update application – Certificates and secrets management` for the app over 30 days.',
            interpretation: 'A recent credential added by an unexpected actor, then used for the CA change, is an intrusion chain.',
          },
          {
            question: 'What else did the identity do?',
            check: '`AuditLogs` where the initiator is the service principal, last 7 days.',
            interpretation: 'Only expected CA deployments support the bug theory. Role grants, other policy changes or consent grants support compromise.',
          },
        ],
        decision: {
          title: 'Change Attribution Matrix',
          headers: ['Evidence pattern', 'Verdict', 'Action'],
          rows: [
            ['Pipeline run at 01:12 with a commit containing the change, known runner IP', 'Automation bug', 'Fix in code, add a pre-deployment policy test, require review for CA changes.'],
            ['Portal app as initiator, admin session at 01:12 from known device', 'Human change', 'Interview the admin; enforce change control; protected actions already require step-up.'],
            ['Service principal sign-in from unknown IP or unknown key ID, no pipeline run', 'Compromise', 'Remove credentials, disable the service principal, hunt for other changes, rotate secrets, incident response.'],
            ['New credential added to the app recently by an unexpected actor', 'Compromise', 'As above, plus investigate the actor that added the credential.'],
          ],
        },
        successCriteria: [
          'MFA policy restored and verified within 15 minutes of detection.',
          'Initiating identity and its authentication source identified with evidence.',
          'Root cause fixed (code test, credential removal or process control) and recorded.',
          'Detection added for weakening of this policy so the next occurrence alerts within minutes, not at 07:30.',
        ],
      },
    ],
  },

  // ============================================================ SEC-01 ============================================================
  'SEC-01': {
    theory: {
      summary:
        'Identity Secure Score is a percentage that shows how closely your tenant matches Microsoft\'s identity security recommendations. Roughly every 24 hours Microsoft evaluates your configuration against a list of improvement actions (MFA for admins, MFA for all users, block legacy authentication, risk policies, no password expiry, least privileged admin roles, and others) and awards each action full points, partial points in proportion to coverage, or none. It is a **posture** measure, not a breach probability: it counts features adopted, not whether they are well designed. Its value comes from using it as a prioritised to-do list and as a trend, and its accuracy depends on you recording honestly when a control is met another way (alternate mitigation or third party) and when you have decided not to do it (risk accepted).',
      concepts: [
        {
          heading: 'How points are calculated',
          body: [
            'Each improvement action has a maximum score. Some are binary: configure the setting and you get 100%. Others are proportional to coverage. Microsoft\'s example: if the MFA action is worth 10.71% and 5 of 100 users are protected, you get about 0.53%. In Microsoft Secure Score (of which Identity Secure Score is the identity category) each action is worth 10 points or less, and the same proportional rule applies.',
            'Proportional scoring is why "the policy is On but I only got partial points" happens. The denominator is the population Microsoft counts for that action, so exclusions, unregistered users and accounts that cannot complete MFA all reduce the score. Look at the action detail to see which users or objects are counted as not compliant before assuming a scoring bug.',
          ],
        },
        {
          heading: 'Status overrides and what they do to the score',
          body: [
            '**To address** is the default and includes partially complete actions. **Planned** records that work is scheduled; it does not add points. **Risk accepted** removes the action from the improvement list, awards no points, and appears in the risk acceptance trend; you can undo it. **Resolved through third party** and **Resolved through alternate mitigation** award the points the action is worth, so the score reflects controls Microsoft cannot see, such as a non-Microsoft MFA provider or a custom Conditional Access design. Microsoft notes it has no visibility into how complete such an implementation is.',
            'This makes the two "resolved" statuses governance decisions, not clicks. Each one should reference evidence (a policy ID, an architecture decision, a third-party control) and an owner, and be re-validated periodically, because if the alternate control is removed the score will not notice.',
          ],
        },
        {
          heading: 'Security defaults and Conditional Access',
          body: [
            'Security defaults and Conditional Access are not meant to be combined: if one or more CA policies exist in any state (on, off or report-only), you cannot turn on security defaults, and organisations moving to CA must disable security defaults. Enabling security defaults awards full points for three actions: ensure all users can complete MFA (nine points), require MFA for administrative roles (10 points) and enable policy to block legacy authentication (seven points).',
            'Because security defaults provide protection similar to the sign-in risk and user risk policy actions, Microsoft recommends marking those two actions as resolved through alternate mitigation rather than building risk policies on top. For CA tenants, the equivalent CA policies earn the points directly when they are detected.',
          ],
        },
        {
          heading: 'Recalculation timing and why a fix does not show immediately',
          body: [
            'Identity Secure Score is recalculated every 24 hours. In Microsoft Secure Score the score is updated as data arrives and syncs daily, and the state of Entra related recommendations is updated when configuration changes and also refreshed once a week. In practice, allow at least a day after a change before judging whether it earned points, and check the action detail rather than the headline percentage.',
            'The headline percentage moves for reasons other than your own changes: new recommendations added by Microsoft, populations growing (new unregistered users), or objects changing state. Read the History tab, which lists the actions that changed and their points, before reporting a rise or fall as an achievement or a regression.',
          ],
        },
        {
          heading: 'Prioritising improvement actions in an enterprise',
          body: [
            'Sort by points and by user impact, then group into work packages that share a rollout: MFA registration and enforcement; legacy authentication block; admin hardening (MFA for admin roles, more than one but few Global Administrators, least privileged roles); consent governance (do not let users consent to unreliable apps); risk policies (P2); hybrid hygiene (password hash sync, Entra Connect account permissions, Kerberos delegation, LAPS) which come from Defender for Identity signals.',
            'Microsoft\'s own advice is to focus on high-importance recommendations relevant to you rather than a target number. A tenant with 70% made of strong admin and MFA controls is safer than one with 85% made of low-impact items.',
          ],
        },
        {
          heading: 'Password expiry: why "Do not expire passwords" scores points',
          body: [
            'One improvement action is **Do not expire passwords**. Forced periodic rotation tends to produce predictable variants. The domain-level setting is `passwordValidityPeriodInDays`; `Get-MgDomain` showing 2147483647 means never expire. Tenants created before 2021 default to 90 days. `Update-MgDomain` does not work on federated domains, and synchronised users follow on-premises policy unless cloud password policy for synced users is enabled.',
            'Remove expiry only alongside the controls that make it safe: MFA for all users and leaked credential detection, so a compromised password is caught by risk rather than by a calendar.',
          ],
        },
      ],
      keyFacts: {
        title: 'Identity Secure Score Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Recalculation', 'Every 24 hours (Identity Secure Score)', 'Wait at least a day before judging a change'],
          ['Points per action (Microsoft Secure Score)', '10 or less; binary or proportional', 'Partial coverage earns partial points'],
          ['Risk accepted', 'No points; hidden from improvement list; reversible', 'Use for real, documented exceptions'],
          ['Resolved through third party / alternate mitigation', 'Full points for the action', 'Requires your own evidence; Microsoft cannot verify it'],
          ['Security defaults points', 'MFA for all users 9, admin MFA 10, block legacy auth 7', 'Small tenants can score quickly without P1'],
          ['Security defaults vs CA', 'Cannot enable security defaults while any CA policy exists', 'Pick one model'],
          ['Least privilege to view / update status (Entra)', 'Service Support Administrator / SharePoint Administrator', 'Delegate status updates without Global Admin'],
          ['Password never expires value', '`passwordValidityPeriodInDays` = 2147483647', 'How to read the domain setting'],
        ],
      },
      licensing: [
        'Identity Secure Score is available to **free and paid** tenants. Some recommendations need a paid licence to view and act on (for example risk policies need **P2**).',
        'Many hybrid recommendations come from **Defender for Identity** signals.',
        'View improvement actions: at least **Service Support Administrator** (Entra) or **Global Reader** to open the dashboard. Update status: at least **SharePoint Administrator** per the Entra article; in Microsoft Secure Score, Security Administrator, Exchange Administrator and SharePoint Administrator can edit status and notes.',
        'Defender Unified RBAC can grant **Exposure Management (read)** or **(manage)** for Secure Score in the Defender portal without Entra admin roles; Graph access still uses Entra roles.',
      ],
      signals: [
        { source: 'Identity Secure Score → improvement action detail', tells: 'Points earned vs max, and which users or objects are not compliant for proportional actions.' },
        { source: 'Microsoft Secure Score → History tab', tells: 'Every action that changed in a date range and the resulting points.' },
        { source: 'Metrics and trends → Regression trend / Risk acceptance trend', tells: 'Points lost to configuration, user or device changes; actions marked risk accepted over time.' },
        { source: 'Graph `secureScoreControlProfiles` → `controlStateUpdates`', tells: 'Who set which status (ignored, third party, reviewed) and when.' },
        { source: 'Graph `secureScores` → `controlScores`', tells: 'Daily per-control score for trend and drift analysis (SEC-02).' },
        { source: 'Authentication methods registration report', tells: 'Why the MFA action is partial: users who have not registered.' },
      ],
      misconceptions: [
        { myth: 'A high Secure Score means we are unlikely to be breached.', reality: 'Microsoft states the score does not measure breach likelihood; it measures adoption of features that offset risk.' },
        { myth: 'Marking actions as alternate mitigation is a harmless way to lift the score.', reality: 'It awards full points with no verification. Without evidence and periodic review it hides real gaps from leadership and auditors.' },
        { myth: 'Risk accepted keeps the points while documenting the exception.', reality: 'Risk accepted awards no points and removes the action from the list.' },
        { myth: 'You can run security defaults alongside a few CA policies.', reality: 'Security defaults cannot be enabled while any CA policy exists, in any state.' },
      ],
      references: [LEARN.identityScore, LEARN.msScore, LEARN.scoreHistory, LEARN.securityDefaults, LEARN.passwordPolicy],
    },
    enterpriseScenarios: [
      {
        title: 'Raising identity posture before a cyber insurance renewal at a 1,800 person manufacturer',
        situation:
          'The insurer\'s questionnaire asks for MFA on all users, admin MFA, legacy authentication blocked, and evidence of privileged access controls. Identity Secure Score is 48%. The tenant uses Conditional Access with 22 policies built over time, a third-party PAM product for on-premises admin, and has 160 enabled shared and service accounts. Renewal is in 10 weeks.',
        objective:
          'Close the high-impact identity gaps for real, record honest statuses for controls met elsewhere, and produce an evidence pack that maps each insurer question to a configuration, not just to a score.',
        planning: {
          scope: 'In: identity improvement actions in Identity Secure Score. Out: device, data and app categories of Microsoft Secure Score (separate workstreams), and on-premises AD hardening beyond what Defender for Identity flags.',
          stakeholders: [
            'IT security manager: owns the plan and the evidence pack.',
            'IAM engineer: implements CA, MFA registration and admin changes.',
            'Application owners: confirm which apps still use legacy authentication.',
            'Service desk: supports the MFA registration campaign.',
            'CFO / risk: signs any risk acceptance.',
          ],
          prerequisites: [
            'Export of current improvement actions with points and status.',
            'Sign-in log analysis of legacy authentication clients over 30 days (client app column).',
            'Inventory of the 160 shared and service accounts: which sign in interactively, which are mailboxes only.',
            'Emergency access accounts in place and excluded from blocking policies (PIM-03).',
          ],
          pilot: 'Legacy authentication block in report-only for two weeks, then On for IT staff only for one week. Evidence: report-only "would block" results by app and user, and helpdesk tickets during the IT-only week.',
          rollout: [
            'Weeks 1 to 2: MFA registration campaign; disable sign-in for shared mailboxes that do not need interactive sign-in; remove stale accounts.',
            'Weeks 2 to 4: legacy authentication block (report-only, then IT, then all).',
            'Weeks 3 to 5: admin hardening: MFA (phishing-resistant) for admin roles, reduce Global Administrators, move to least privileged roles (PIM-01).',
            'Weeks 5 to 6: user consent restricted to verified publishers and low-risk permissions, with admin consent workflow.',
            'Week 7: review every action marked third party or alternate mitigation; attach evidence or revert to To address.',
            'Weeks 8 to 10: evidence pack: for each insurer question, the CA policy ID, screenshot or export, and current Secure Score action state.',
          ],
          rollback: 'Each CA change can be set back to report-only immediately. Status overrides can be changed back at any time. Disabled shared mailbox sign-ins can be re-enabled per account in seconds.',
          monitoring: [
            'Daily during the campaign: MFA registration percentage from the authentication methods report.',
            'Daily: legacy authentication sign-ins by client app after the block (should be failures only).',
            'Weekly: Secure Score History tab to confirm points arrived for completed work, allowing at least 24 hours.',
          ],
          risks: [
            { risk: 'Blocking legacy authentication breaks scanners or line-of-business apps.', mitigation: 'Report-only analysis and app owner sign-off; move devices to modern authentication or supported relay methods before the block.' },
            { risk: 'Score inflated by unsupported "alternate mitigation" claims that the insurer later challenges.', mitigation: 'Evidence required for every override; reviewed by the security manager.' },
            { risk: 'Disabling sign-in on the wrong shared account stops a business process.', mitigation: 'Check sign-in logs for each account before disabling; communicate to owners.' },
          ],
        },
        successCriteria: [
          'Every enabled user able to complete MFA, verified in the registration report.',
          'Zero successful legacy authentication sign-ins for 14 days.',
          'Global Administrators reduced to a small number of named eligible accounts plus emergency access.',
          'Every third-party or alternate mitigation status has attached evidence and an owner.',
          'Evidence pack accepted by the insurer without follow-up questions on identity.',
        ],
      },
      {
        title: 'MFA action stuck at partial points despite the CA MFA policy being On',
        situation:
          'The action "Ensure all users can complete MFA" shows partial points for a 3,000 user tenant even though a CA policy requiring MFA for all users is On. Leadership asks whether Secure Score is wrong.',
        objective:
          'Explain exactly which accounts cause the partial score, fix the real gaps, and document any that are justified.',
        planning: {
          scope: 'The MFA improvement action and the accounts it counts. Out of scope: other improvement actions.',
          stakeholders: [
            'IAM engineer: performs the analysis.',
            'Service desk: chases unregistered users.',
            'Mailbox owners: confirm whether shared accounts need interactive sign-in.',
            'Security manager: approves any documented exception.',
          ],
          prerequisites: [
            'Global Reader to view the action detail and the authentication methods registration report.',
            'Sign-in log access to check which accounts actually sign in.',
          ],
          pilot: 'Not applicable; this is an analysis. Re-check the action 24 to 48 hours after each fix to confirm the effect.',
          rollout: [
            'Read the action detail for the counted population.',
            'Classify each non-compliant account.',
            'Fix or document.',
            'Re-check after recalculation.',
          ],
          rollback: 'Not applicable; fixes such as disabling sign-in for an unused shared account can be reversed per account.',
          monitoring: [
            'Weekly: number of enabled users without a registered MFA method.',
            'Alert: new exclusions added to the MFA policy.',
          ],
          risks: [
            { risk: 'Treating the score as the goal and disabling accounts blindly.', mitigation: 'Check sign-in activity and owners before disabling anything.' },
            { risk: 'Large CA exclusion groups hiding real unprotected users.', mitigation: 'Review exclusions; move to JIT exclusions (PIM-02).' },
            { risk: 'Marking the action as resolved through third party to make the number look right.', mitigation: 'Only with evidence that every counted user is protected by that provider; reviewed by the security manager.' },
          ],
        },
        investigation: [
          {
            question: 'Which users does the action count as not able to complete MFA?',
            check: 'Improvement action detail and the authentication methods registration report filtered to users not registered.',
            interpretation: 'If the list is mostly real staff who never registered, the score is right and the fix is a registration campaign.',
          },
          {
            question: 'Are shared, room or service accounts enabled and counted?',
            check: 'Filter the list by account type and check `SigninLogs` for interactive sign-ins by those accounts.',
            interpretation: 'Enabled accounts that never sign in interactively can often have sign-in blocked, which removes them from risk and from the count.',
          },
          {
            question: 'Are users excluded from the MFA policy?',
            check: 'CA policy exclusions and the size of each excluded group.',
            interpretation: 'A large permanent exclusion group means the policy is On but not universal. That is a real gap, not a scoring error.',
          },
          {
            question: 'Has the score had time to update after recent fixes?',
            check: 'When the last fix was made versus the 24-hour recalculation; History tab for the action.',
            interpretation: 'Changes in the last day may not be reflected yet.',
          },
          {
            question: 'Is a third-party MFA provider protecting some users?',
            check: 'Federation or external authentication method configuration.',
            interpretation: 'If users are genuinely protected by another provider, the status can be set to resolved through third party with evidence.',
          },
        ],
        decision: {
          title: 'Partial Score Root Causes',
          headers: ['Finding', 'Real gap?', 'Action'],
          rows: [
            ['Staff with no registered method', 'Yes', 'Registration campaign with deadline; registration policy.'],
            ['Enabled shared mailboxes with no interactive sign-in', 'Unnecessary exposure', 'Block sign-in after owner confirmation.'],
            ['Large permanent exclusion group on MFA policy', 'Yes', 'Shrink to emergency accounts; JIT exclusions for the rest.'],
            ['Fix applied less than 24 hours ago', 'No', 'Wait for recalculation, re-check.'],
            ['Users protected by a third-party MFA provider', 'No, if evidenced', 'Resolved through third party with evidence attached.'],
          ],
        },
        successCriteria: [
          'Every non-compliant account classified with a reason.',
          'Unregistered real users reduced to near zero within the campaign window.',
          'Leadership receives an explanation that separates real gaps from scoring effects.',
        ],
      },
    ],
  },

  // ============================================================ SEC-02 ============================================================
  'SEC-02': {
    theory: {
      summary:
        'A secure configuration decays. Ad-hoc exceptions, a new Global Administrator for a project, a CA policy flipped to report-only during troubleshooting and never flipped back: each is small, and the headline score barely moves. **Drift tracking** catches these by comparing today with a known-good baseline at two levels. Microsoft Graph `secureScores` gives a daily snapshot of the tenant and per-control scores (90 days kept by default), which tells you **which control** regressed. Configuration exports and the audit log tell you **which object and which person** caused it. Alerting on the first without the second creates noise; using both turns a score drop into a ticket that names the change to revert.',
      concepts: [
        {
          heading: 'What Graph gives you: secureScores and control profiles',
          body: [
            '`/security/secureScores` returns one object per day with `currentScore`, `maxScore`, `createdDateTime`, `licensedUserCount`, `activeUserCount`, `enabledServices`, `averageComparativeScores` and a `controlScores` array (control name, category, score). By default 90 days are held, sorted newest first, so `$top=n` gives the last n days. The least privileged permission is `SecurityEvents.Read.All` (delegated or application).',
            '`/security/secureScoreControlProfiles` describes each control: `maxScore`, `title`, `service`, `tier`, `rank`, `userImpact`, `implementationCost`, `threats`, `deprecated`, and `controlStateUpdates` (who marked it ignored, third party or reviewed). Joining today\'s `controlScores` to the profiles gives earned vs maximum points per control, and the `controlStateUpdates` history shows whether a jump came from a configuration change or a status override.',
          ],
        },
        {
          heading: 'Why the headline number is a poor alarm',
          body: [
            'The percentage is `currentScore / maxScore`, and both move. `maxScore` changes when Microsoft adds or deprecates recommendations; `currentScore` changes for proportional controls when the population changes (for example 50 new joiners who have not registered MFA). Microsoft also refreshes the state of Entra recommendations when configuration changes and on a weekly cycle, so a fix and its points may arrive on different days.',
            'Therefore alert on **per-control regressions** (a control whose score dropped) rather than on the overall percentage, and record `maxScore` with each snapshot so you can tell "we got worse" from "the yardstick changed". Microsoft Secure Score shows the full set of recommendations for a product regardless of licence edition, so a licence purchase is not by itself a reason for the yardstick to move; check `maxScore` and the control list rather than assuming.',
          ],
        },
        {
          heading: 'From "which control" to "which change"',
          body: [
            'A control regression tells you the symptom: `AdminMFA` dropped, for example. The cause lives elsewhere: a new admin without a phishing-resistant method, an admin excluded from the policy, a policy set to report-only. Two sources answer that. The **audit log** (AUD-02) shows the change, the actor and the old and new values. **Configuration exports** (nightly JSON of CA policies, authorisation policy, role assignments, named locations) give a diff against yesterday that does not depend on log retention.',
            'Configuration-as-code tools take this further by declaring the desired state and reporting drift. Whatever the tool, the principle is the same: the baseline must be stored outside the tenant (a private repository or storage account), versioned, and readable only by the people who should see your security design.',
          ],
        },
        {
          heading: 'Status overrides are drift too',
          body: [
            'A score can rise because someone marked a control as resolved through alternate mitigation, without any configuration change. Track `controlStateUpdates` along with scores, and treat a new override without an attached justification as a finding. Equally, a control marked risk accepted disappears from the list and earns no points; the Risk acceptance trend in Metrics and trends shows how many controls have been accepted over time.',
          ],
        },
        {
          heading: 'Running the collector safely',
          body: [
            'The collector should run as a dedicated identity with only read permissions: a managed identity (Azure Automation, Functions) or a service principal with certificate credentials, granted `SecurityEvents.Read.All` for scores and `Policy.Read.All` / directory read permissions for exports. Avoid secrets in pipeline variables, and never grant write permissions to a reporting job.',
            'Store snapshots daily even though Graph holds 90 days, because 90 days is not enough to show quarterly trends to a board or to compare year on year. A small table in Log Analytics or a storage container is sufficient.',
          ],
        },
      ],
      keyFacts: {
        title: 'Drift Tracking Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['secureScores history held by Graph', '90 days by default, newest first', 'Store your own copy for longer trends'],
          ['Least privileged Graph permission', '`SecurityEvents.Read.All`', 'Reporting jobs need no write access'],
          ['Per-control data', '`controlScores` (score) + control profiles (`maxScore`, `controlStateUpdates`)', 'Join them to get earned vs max and who overrode what'],
          ['Entra recommendation state refresh', 'On configuration change and weekly', 'Expect lag between a change and its points'],
          ['Identity Secure Score recalculation', 'Every 24 hours', 'Daily snapshots are the right granularity'],
          ['Regression visibility in portal', 'Metrics and trends → Regression trend; History tab', 'Manual cross-check for automated alerts'],
        ],
      },
      licensing: [
        'Secure Score data is available to all tenants; the controls you see depend on the products you have.',
        'Graph: `SecurityEvents.Read.All` for `secureScores` and `secureScoreControlProfiles`. Updating a control profile status needs `SecurityEvents.ReadWrite.All` (do not give this to a reporting job).',
        'Configuration export: `Policy.Read.All` for CA and authorisation policies; `RoleManagement.Read.Directory` for role assignments.',
        'Portal: **Global Reader** or **Security Reader** can view Secure Score; Defender Unified RBAC **Exposure Management (read)** in the Defender portal.',
        'Azure Automation or Functions for scheduling, with a managed identity.',
      ],
      signals: [
        { source: 'Graph `secureScores` (daily)', tells: 'Tenant and per-control scores per day, plus maxScore and user counts.' },
        { source: 'Graph `secureScoreControlProfiles`', tells: 'Control metadata and status override history.' },
        { source: 'Nightly configuration exports (CA, authorisation policy, role assignments)', tells: 'Exact object-level diff against yesterday.' },
        { source: '`AuditLogs`', tells: 'Who changed the object that caused the regression, and the old value to restore.' },
        { source: 'Microsoft Secure Score → History and Regression trend', tells: 'Microsoft\'s own explanation of which action changed and when.' },
      ],
      misconceptions: [
        { myth: 'Alert whenever the Secure Score percentage drops.', reality: 'The percentage moves when Microsoft changes the maximum or when populations change. Alert on per-control regressions and record maxScore.' },
        { myth: 'Buying P2 licences lowers your percentage because new controls are added.', reality: 'Microsoft Secure Score shows the full set of recommendations for a product regardless of licence edition. Check maxScore and the control list before attributing a change to licensing.' },
        { myth: 'Graph keeps all score history.', reality: 'By default 90 days are held. Store snapshots yourself for longer trends.' },
        { myth: 'A rising score always means the tenant got safer.', reality: 'Status overrides (third party, alternate mitigation) raise the score with no configuration change. Track overrides as their own signal.' },
      ],
      references: [LEARN.graphScore, LEARN.graphControl, LEARN.msScore, LEARN.scoreHistory, LEARN.identityScore, LEARN.caAudit],
    },
    enterpriseScenarios: [
      {
        title: 'Standing up daily identity drift reporting across a 12-tenant group after a hardening project',
        situation:
          'A holding company with 12 subsidiary tenants finished a hardening sprint that took identity scores from the 40s to the 70s. Six months later two subsidiaries have slipped back by 10 points and nobody noticed until the annual audit. The group CISO wants drift caught within a day.',
        objective:
          'Daily per-control snapshots for all tenants stored for at least two years, a daily drift report that names the regressed control and the likely change, and a ticket for each confirmed regression.',
        planning: {
          scope: 'In: Identity category controls and configuration exports for CA, authorisation policy and privileged role assignments in all 12 tenants. Out: non-identity Secure Score categories (phase 2) and automatic remediation (reporting only at first).',
          stakeholders: [
            'Group CISO: sponsor and consumer of the monthly trend.',
            'Platform engineer: builds and runs the collector.',
            'Subsidiary IT leads: receive and close drift tickets.',
            'Audit: uses the stored history as evidence.',
          ],
          prerequisites: [
            'One read-only app registration or managed identity per tenant (or a multi-tenant app consented in each) with `SecurityEvents.Read.All`, `Policy.Read.All` and `RoleManagement.Read.Directory`, certificate credentials.',
            'A storage location outside the tenants (private repository or storage account) with restricted access, because exports describe each tenant\'s defences.',
            'Agreement with subsidiaries on ticket ownership and response times.',
          ],
          pilot: 'Two tenants for 30 days. Evidence: drift reports produced daily without failure, number of regressions flagged, and how many were explained by population changes, Microsoft maxScore changes, status overrides or real configuration changes.',
          rollout: [
            'Phase 1: collector stores daily `secureScores` (including maxScore and controlScores) and control profiles for each tenant.',
            'Phase 2: nightly configuration exports with a diff against the previous night.',
            'Phase 3: drift report joins control regressions to configuration diffs and audit log changes for the same day.',
            'Phase 4: tickets opened automatically for regressions that map to a configuration change; others go to a weekly review.',
            'Phase 5: monthly trend to the CISO per tenant, with maxScore shown alongside currentScore.',
          ],
          rollback: 'The collector is read-only; stopping it changes nothing in the tenants. Ticket automation can be switched to report-only if it generates noise.',
          monitoring: [
            'Collector health: a missing snapshot for any tenant raises an alert the same day.',
            'Drift: any Identity control score lower than its 7-day maximum.',
            'Overrides: any new `controlStateUpdates` entry, reported weekly with the person who made it.',
          ],
          risks: [
            { risk: 'Exports leak the security design of every subsidiary.', mitigation: 'Private storage, least access, no secrets in exports, access logged.' },
            { risk: 'Noise from maxScore and population changes erodes trust.', mitigation: 'Classify each regression before ticketing; only configuration-linked regressions auto-ticket.' },
            { risk: 'Collector credential is compromised.', mitigation: 'Read-only permissions, certificate credentials, sign-in monitoring for the service principal.' },
          ],
        },
        successCriteria: [
          'Daily snapshots for all 12 tenants with no gaps over 30 days.',
          'Every configuration-linked regression ticketed within 24 hours.',
          'Two years of history available for audit after rollout matures.',
          'No subsidiary loses more than 3 points in a quarter without a ticket explaining why.',
        ],
      },
      {
        title: 'Identity score dropped 8 points overnight: real regression or measurement change?',
        situation:
          'The drift report shows a tenant\'s identity score fell by 8 points between yesterday and today. The service desk says nothing changed. The CISO wants to know before the weekly leadership meeting whether security actually got worse.',
        objective:
          'Determine within one hour whether the drop is a configuration regression, a population change, a status override change, or a change in how Microsoft measures, and act only on real regressions.',
        planning: {
          scope: 'Identity controls for one tenant, yesterday versus today. Out of scope: other categories unless they share a root cause.',
          stakeholders: [
            'Security analyst: performs the analysis.',
            'IAM engineer: reverts configuration if needed.',
            'Service desk lead: confirms which tickets or changes were handled overnight.',
            'CISO: receives the explanation.',
          ],
          prerequisites: [
            'Stored daily snapshots with maxScore and controlScores.',
            'Nightly configuration exports and audit log access.',
          ],
          pilot: 'Not applicable. Keep this walk as the standard drift triage procedure.',
          rollout: [
            'Compare snapshots.',
            'Identify the controls that moved.',
            'Find the cause for each.',
            'Act and explain.',
          ],
          rollback: 'If a configuration change is reverted and that was wrong, the export from the previous night is the reference to restore.',
          monitoring: [
            'Re-check the snapshot after the next daily calculation to confirm the reverted control recovered.',
          ],
          risks: [
            { risk: 'Reverting a legitimate change because the score dropped.', mitigation: 'Confirm the change was unapproved before reverting.' },
            { risk: 'Reporting a measurement change as a security regression to leadership.', mitigation: 'Always show maxScore and control-level detail.' },
            { risk: 'Judging too early, before the daily recalculation has picked up a fix.', mitigation: 'Compare snapshots at the same time of day and re-check after the next calculation.' },
          ],
        },
        investigation: [
          {
            question: 'Did maxScore change between the two snapshots?',
            check: 'Compare `maxScore` yesterday and today.',
            interpretation: 'A higher maxScore with unchanged currentScore means the yardstick changed (new recommendations), not your configuration.',
          },
          {
            question: 'Which controls lost points?',
            check: 'Diff `controlScores` by control name between the two snapshots.',
            interpretation: 'Concentrated loss in one or two controls points to a specific change. Small losses across many proportional controls point to population changes.',
          },
          {
            question: 'Did a status override change?',
            check: '`controlStateUpdates` on the affected controls in the last two days.',
            interpretation: 'A control moved from third party or alternate mitigation back to To address (or to risk accepted) explains the loss without any technical change.',
          },
          {
            question: 'Did the configuration behind the control change?',
            check: 'Configuration export diff and `AuditLogs` for the related objects (for example AdminMFA: role assignments and CA policies targeting admins).',
            interpretation: 'A policy set to report-only, an admin added outside PIM, or an exclusion added is a real regression with an actor and a time.',
          },
          {
            question: 'Did the population change?',
            check: '`licensedUserCount` and `activeUserCount` in the snapshots; new users without MFA registration.',
            interpretation: 'A batch of new joiners lowers proportional controls until they register. Real but expected; fix through onboarding, not rollback.',
          },
        ],
        decision: {
          title: 'Score Drop Classification',
          headers: ['Finding', 'Classification', 'Action'],
          rows: [
            ['maxScore rose, currentScore steady', 'Measurement change', 'Explain to leadership; plan the new recommendations.'],
            ['Override removed or changed to risk accepted', 'Governance change', 'Confirm who and why; record decision.'],
            ['CA policy weakened or admin added outside PIM', 'Real regression', 'Revert or justify; ticket with actor from audit log.'],
            ['New users not yet registered for MFA', 'Expected population effect', 'Check onboarding registration; no rollback.'],
          ],
        },
        successCriteria: [
          'The 8-point drop explained per control within one hour.',
          'Any real regression reverted or formally justified the same day.',
          'Leadership update shows currentScore, maxScore and causes, not just the percentage.',
        ],
      },
    ],
  },
};
