// Theory & enterprise scenarios: Identity Governance (GOV-01 .. GOV-04).
// Grounded in Microsoft Learn: licensing-fundamentals, what-are-lifecycle-workflows,
// understanding-lifecycle-workflows, lifecycle-workflow-tasks, governance-service-limits,
// customize-workflow-schedule, how-to-lifecycle-workflow-sync-attributes, on-demand-workflow,
// lifecycle-workflow-execution-limits, entitlement-management-access-package-incompatible,
// entitlement-management-access-package-approval-policy, entitlement-management-external-users,
// entitlement-management-access-package-resources, entitlement-management-catalog-create,
// create-access-review, review-recommendations-access-reviews, governance-custom-alerts,
// reference-audit-activities.

export const LEARN_GOV = {
  licensing: { title: 'Microsoft Entra ID Governance licensing fundamentals', url: 'https://learn.microsoft.com/en-us/entra/id-governance/licensing-fundamentals' },
  lcw: { title: 'What are lifecycle workflows?', url: 'https://learn.microsoft.com/en-us/entra/id-governance/what-are-lifecycle-workflows' },
  lcwUnderstand: { title: 'Understanding lifecycle workflows', url: 'https://learn.microsoft.com/en-us/entra/id-governance/understanding-lifecycle-workflows' },
  lcwTasks: { title: 'Lifecycle Workflow built-in tasks', url: 'https://learn.microsoft.com/en-us/entra/id-governance/lifecycle-workflow-tasks' },
  limits: { title: 'Microsoft Entra ID Governance service limits', url: 'https://learn.microsoft.com/en-us/entra/id-governance/governance-service-limits' },
  lcwSchedule: { title: 'Customize the schedule of workflows', url: 'https://learn.microsoft.com/en-us/entra/id-governance/customize-workflow-schedule' },
  lcwSync: { title: 'How to synchronize attributes for Lifecycle workflows', url: 'https://learn.microsoft.com/en-us/entra/id-governance/how-to-lifecycle-workflow-sync-attributes' },
  lcwOnDemand: { title: 'Run a workflow on-demand', url: 'https://learn.microsoft.com/en-us/entra/id-governance/on-demand-workflow' },
  lcwQuarantine: { title: 'Configure execution limits and quarantine for Lifecycle Workflows', url: 'https://learn.microsoft.com/en-us/entra/id-governance/lifecycle-workflow-execution-limits' },
  emIncompatible: { title: 'Configure separation of duties checks for an access package', url: 'https://learn.microsoft.com/en-us/entra/id-governance/entitlement-management-access-package-incompatible' },
  emApproval: { title: 'Change approval and requestor information settings for an access package', url: 'https://learn.microsoft.com/en-us/entra/id-governance/entitlement-management-access-package-approval-policy' },
  emExternal: { title: 'Govern access for external users in entitlement management', url: 'https://learn.microsoft.com/en-us/entra/id-governance/entitlement-management-external-users' },
  emResources: { title: 'Change resource roles for an access package', url: 'https://learn.microsoft.com/en-us/entra/id-governance/entitlement-management-access-package-resources' },
  emCatalog: { title: 'Create and manage a catalog of resources in entitlement management', url: 'https://learn.microsoft.com/en-us/entra/id-governance/entitlement-management-catalog-create' },
  createReview: { title: 'Create an access review of groups and applications', url: 'https://learn.microsoft.com/en-us/entra/id-governance/create-access-review' },
  reviewRecs: { title: 'Review recommendations for Access reviews', url: 'https://learn.microsoft.com/en-us/entra/id-governance/review-recommendations-access-reviews' },
  customAlerts: { title: 'Microsoft Entra ID Governance custom alerts', url: 'https://learn.microsoft.com/en-us/entra/id-governance/governance-custom-alerts' },
  auditActivities: { title: 'Microsoft Entra audit log categories and activities', url: 'https://learn.microsoft.com/en-us/entra/identity/monitoring-health/reference-audit-activities' },
};
const LEARN = LEARN_GOV;

export const THEORY_GOVERNANCE = {
  // ---------------------------------------------------------------------------
  'GOV-01': {
    theory: {
      summary:
        'Identity governance answers four questions Learn puts plainly: which users should have access to which resources, what are they doing with that access, is there effective control over it, and can auditors verify that control. Joiner-mover-leaver (JML) automation is the plumbing that keeps the answers true over time. **HR is the source of truth**, provisioning writes that truth into user attributes, **Lifecycle Workflows** act on attribute timing (hire date, leave date, department change), **entitlement management** grants requested and birthright access with expiry, **access reviews** recertify whatever is left, and the audit log proves each step. Every layer consumes the one below it, so a wrong leave date or missing manager breaks everything above it. Most JML failures are data failures, not product failures.',
      concepts: [
        {
          heading: 'The governance stack and how data flows through it',
          body: [
            'Start from the HR system. HR-driven or API-driven inbound provisioning creates and updates users and sets the attributes governance depends on: `employeeHireDate`, `employeeLeaveDateTime`, `department`, `jobTitle`, `employeeType`, `manager` and any extension attributes. Lifecycle Workflows evaluate those attributes on a schedule. Entitlement management uses them for automatic assignment policies, manager approvals and sponsors. Access reviews use `manager` for manager reviews and for the user-to-group affiliation recommendation.',
            'That chain means the first deliverable of any JML project is attribute quality: every active employee has a hire date, a manager and a department; every leaver gets a leave date with a time, not just a day. Measure it before building workflows, and keep measuring it, because HR data changes in ways nobody tells IT about.',
          ],
        },
        {
          heading: 'Three kinds of access, three different controls',
          body: [
            '**Birthright access** is what everyone in a role gets on day one: the department group, the intranet, the standard licences. It belongs in rules: dynamic groups, entitlement management automatic assignment policies, or Lifecycle Workflow tasks that add users to groups or assign licences. **Requested access** is anything someone has to ask for: a finance app role, a project site. It belongs in access packages with approval and an expiry (GOV-02). **Privileged access** belongs in PIM as eligible assignments, which access packages can grant through PIM for Groups.',
            'Any access granted outside these three paths, such as an admin adding someone to a group directly, is drift. Drift is what access reviews (GOV-03) and drift alerts exist to catch. A useful test for a mature design: for any access a user holds, can you name which rule, package or PIM assignment justifies it?',
          ],
        },
        {
          heading: 'Joiner: being ready on day one without opening the door early',
          body: [
            'Pre-hire workflows use the **Time based attribute** trigger on `employeeHireDate` with an offset in days (the API accepts -180 to 180). Typical tasks: enable the account, generate a Temporary Access Pass and email it to the manager (or the user), add to groups and Teams, assign licences, request an access package. Learn recommends setting the hire time early in the day and configuring TAP with a maximum lifetime of 24 hours so it has not expired by the time a new hire in another time zone uses it.',
            'Workflows do not run earlier than the attribute time, and the tenant schedule can add up to one interval of delay. New workflows that use the updated time-based trigger with **Equal to** only process users on the matching UTC day and no longer have the automatic three-day catch-up window, so if HR data sometimes arrives late, use **Between** or **Within** to give the workflow a window.',
          ],
        },
        {
          heading: 'Mover: the phase most organisations never automate',
          body: [
            'A move changes `department`, `jobTitle` or manager. Dynamic groups and rule-based assignments follow automatically. Static group memberships, requested access packages and direct app role assignments do not, which is how long-serving staff accumulate access from every team they ever worked in. Mover workflows use the **Attribute changes** trigger and can notify the manager, remove access package assignments (in mover templates the default is a scheduled removal after 15 days, giving a handover period), remove or add groups and licences, and request new access packages.',
            'There is no built-in task that starts an access review. If you want the new or old manager to recertify what the mover kept, use a custom task extension (Logic App) or a scheduled review of the affected resources. GOV-04 covers mover design in depth.',
          ],
        },
        {
          heading: 'Leaver: scheduled, real-time, and the limits of the built-in tasks',
          body: [
            'Scheduled leaver workflows trigger on `employeeLeaveDateTime`, which is stored in UTC. Learn recommends an end-of-day time such as 9 PM or 11 PM so nobody is cut off during their last afternoon. Real-time leaver workflows are run on demand (up to 10 users at a time) and by design cannot be scheduled. Typical tasks are disable account, revoke all refresh tokens, remove from groups and Teams, remove access package assignments, cancel pending requests, remove licences, and later delete the user.',
            'Know what the tasks cannot do. **Disable user account** does not support users with Microsoft Entra role assignments, or users who are members or owners of role-assignable groups. **Remove users from all groups** handles Microsoft 365 and cloud-only security groups only, not mail-enabled, distribution, dynamic or role-assignable groups. **Remove all license assignments** removes direct assignments only; group-based licences go when the user leaves the group. For synced users, disabling is best done by HR-driven provisioning to Active Directory. The privileged people you most need to offboard cleanly are exactly the ones the built-in tasks skip, so the leaver design needs a privileged-user branch (GOV-04).',
          ],
        },
        {
          heading: 'Recertification closes the loop',
          body: [
            'JML automation handles changes HR knows about. Access reviews handle everything else: Conditional Access exclusions that were meant to be temporary, guests, privileged roles, app assignments made by hand. Configure them to fail closed (auto-apply, remove on no response) for exceptions and guests, and keep emergency access accounts out of any review that can remove them, because they are supposed to be idle. GOV-03 covers review design.',
          ],
        },
        {
          heading: 'Guardrails for automation that can disable people',
          body: [
            'A JML engine that can disable accounts can disable the wrong ones at scale if HR data goes wrong, for example a bulk import that blanks every leave date or sets them all to today. Lifecycle Workflows offer **execution limits**: a tenant-wide or per-workflow threshold, as a percentage of users, a number, or both (evaluated with OR logic). If a scheduled run would exceed it, the workflow is quarantined and admins are notified; it runs again only after an admin approves. Limits do not apply to on-demand runs. Combine this with scope rules that exclude emergency access and service accounts, and with audit log export, because Lifecycle Workflow audit events are kept for 30 days in the portal.',
          ],
        },
      ],
      keyFacts: {
        title: 'JML Engine Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Workflow schedule', 'Default every 3 hours; 1 to 24 hours', 'Scheduled leavers are never instant'],
          ['On-demand run', 'Up to 10 users; ignores execution conditions', 'The emergency path, and a test tool'],
          ['Time-based offset range', '-180 to 180 days', 'Pre-hire and post-leave tasks fit in this window'],
          ['Tasks per workflow', '25', 'Split very long workflows'],
          ['Custom task extensions', '100 per tenant', 'Reuse extensions across workflows'],
          ['Mover template access package removal', 'Scheduled after 15 days by default', 'Built-in handover period'],
          ['TAP lifetime recommendation for joiners', 'Maximum 24 hours', 'Avoids expired passes across time zones'],
          ['Lifecycle Workflows audit retention in portal', '30 days', 'Export to Log Analytics for audits'],
        ],
      },
      licensing: [
        '**Entra ID Governance** or Entra Suite for Lifecycle Workflows, entitlement management features beyond the P2 set (automatic assignment policies, custom extensions, sponsors as approvers), inactive-user and machine-learning review features. Licences must cover all member users in scope of or configuring the features; guests use monthly active user billing with a linked Azure subscription.',
        '**Entra ID P2** still covers the access review and entitlement management capabilities that were generally available in P2, and PIM, but Microsoft has said no new governance features will be added to P2.',
        'Roles: **Lifecycle Workflows Administrator** for workflows; **Identity Governance Administrator** for entitlement management and access reviews; **Privileged Role Administrator** for reviews of Entra roles in PIM.',
      ],
      signals: [
        { source: 'Lifecycle Workflows history (users, runs, tasks)', tells: 'Which users each run processed, which tasks failed and why.' },
        { source: 'AuditLogs, Lifecycle Workflows categories `WorkflowManagement` and `TaskManagement`', tells: 'Workflow changes, schedule changes, on-demand and scheduled execution events, with the actor.' },
        { source: 'AuditLogs category `EntitlementManagement`', tells: 'Requests, approvals, deliveries, expiries and direct admin assignments for access packages.' },
        { source: 'AuditLogs, access review activities (`Approve decision`, `Deny decision`, `Apply decision`)', tells: 'Who decided what in each review and when results were applied.' },
        { source: '`AADProvisioningLogs` for the HR inbound provisioning app', tells: 'Whether hire dates, leave dates and departments were written correctly and when.' },
        { source: 'Graph: users with `employeeLeaveDateTime` in the past and `accountEnabled` true', tells: 'Leavers the chain missed, the single most useful JML health query.' },
      ],
      misconceptions: [
        { myth: 'A scheduled leaver workflow disables the user at the leave time.', reality: 'It runs at the first schedule interval after the leave time, default up to 3 hours later. Use on-demand for terminations that must be immediate.' },
        { myth: 'The leaver template fully offboards admins.', reality: 'Disable user account does not support users with Entra role assignments or role-assignable group membership. Privileged leavers need their own path.' },
        { myth: 'Removing all licences in a workflow strips every licence.', reality: 'Only direct assignments are removed. Group-based licences go when the user leaves the licensing group.' },
        { myth: 'Mover is handled by dynamic groups.', reality: 'Dynamic groups follow attributes, but static groups, requested access and direct app assignments stay until something removes them.' },
      ],
      references: [LEARN.lcw, LEARN.lcwUnderstand, LEARN.lcwTasks, LEARN.lcwSync, LEARN.limits, LEARN.lcwQuarantine, LEARN.licensing],
    },
    enterpriseScenarios: [
      {
        title: 'Replacing ticket-driven onboarding and offboarding with HR-driven JML at a 5,000-person healthcare provider',
        situation:
          'A regional healthcare provider with 12 sites onboards about 80 staff a month and loses about 70. Onboarding is a chain of service desk tickets; offboarding relies on managers remembering to raise one. An audit found 140 enabled accounts belonging to people who had left, three with access to the clinical records system. HR uses a cloud HR system already connected to Entra through inbound provisioning, but leave dates are filled in inconsistently.',
        objective:
          'Within one quarter: every leaver disabled and tokens revoked within 4 hours of their leave time (immediately for terminations), every joiner productive on day one, and zero enabled accounts with a leave date in the past.',
        planning: {
          scope: 'In scope: employees and fixed-term staff mastered in HR. Out of scope: agency nurses and locums (managed through access packages with expiry, GOV-02), guests (EXT-04), emergency access and service accounts (excluded by scope rule), and administrators with Entra role assignments, who follow the privileged leaver procedure in GOV-04 because the built-in disable task does not support them.',
          stakeholders: [
            'HR systems owner: owns attribute quality, especially leave date with an end-of-day time.',
            'Identity engineering: builds workflows, scope rules, execution limits and monitoring.',
            'Site IT leads: validate joiner bundles for each site and role.',
            'Clinical systems owner: confirms how the clinical records system is deprovisioned (app provisioning or custom extension).',
            'Information governance: signs off the leaver SLA and the audit evidence.',
          ],
          prerequisites: [
            'Entra ID Governance licences for all employees in scope.',
            'HR mapping writes `employeeLeaveDateTime` with an end-of-day time and `employeeHireDate` with an early time, in UTC, verified on 20 sample records.',
            'Attribute quality report: percentage of active users with manager, department and hire date. Target above 98 percent before go-live.',
            'Scope rule agreed, for example `employeeType eq \'Employee\'` and excluding emergency access account naming patterns.',
            'Tenant execution threshold set (for example 2 percent of users or 100 users, whichever is reached first).',
          ],
          pilot: 'Four weeks at one site (about 400 staff). Run the pre-hire joiner and scheduled leaver workflows with scope limited to that site\'s department values. Evidence collected: workflow history for every processed user, the time between leave time and disable, joiner day-one readiness survey from managers, any task failures by type, and a weekly check for enabled accounts with a past leave date at that site.',
          rollout: [
            'Phase 1: data quality fixes in HR and the quality report; no workflows yet.',
            'Phase 2: pilot site, joiner and scheduled leaver.',
            'Phase 3: real-time leaver workflow published to HR business partners and the SOC for terminations, run on demand.',
            'Phase 4: all sites for joiner and leaver, in three waves of four sites.',
            'Phase 5: mover workflow (GOV-04) and access packages for requested access (GOV-02).',
            'Phase 6: quarterly reviews of residual access and exceptions (GOV-03).',
          ],
          rollback: 'Disable the workflow schedule (one toggle) to stop further scheduled processing immediately; on-demand runs remain available. Users wrongly disabled are re-enabled manually or with an enable-account workflow run on demand. Because workflow changes create versions, a bad task change is reversed by creating a version with the previous tasks.',
          monitoring: [
            'Daily: enabled users whose `employeeLeaveDateTime` is more than 4 hours in the past. Any result is a P2 incident for identity engineering.',
            'After every run: users with failed tasks in workflow history; more than 2 percent failures pauses rollout.',
            'Quarantine notifications from execution limits go to the identity on-call mailbox and are reviewed within one hour.',
            'Weekly: attribute quality report trend.',
          ],
          risks: [
            { risk: 'Leave dates entered as midnight UTC cut people off the evening before their last day.', mitigation: 'HR mapping applies an end-of-day time; sample-tested before go-live.' },
            { risk: 'A bad HR import triggers mass disables.', mitigation: 'Execution threshold quarantines the run; scope rule limits workflows to HR-mastered users.' },
            { risk: 'Admins are not disabled because the task does not support role holders.', mitigation: 'Privileged leavers are routed to the GOV-04 procedure; a weekly report lists leavers with role assignments.' },
            { risk: 'The clinical system keeps local accounts the workflow cannot see.', mitigation: 'App provisioning to the clinical system, or a custom task extension that calls its deprovisioning API.' },
          ],
        },
        successCriteria: [
          'Zero enabled accounts with a leave date more than 4 hours in the past, sustained for 60 days.',
          'Terminations disabled within 15 minutes of HR\'s request through the on-demand workflow.',
          'At least 95 percent of joiners report full access on day one.',
          'Audit evidence produced from workflow history and AuditLogs without manual reconstruction.',
        ],
      },
      {
        title: 'Investigation: a leaver still had access three days after their last day. Where did the chain break?',
        situation:
          'An information governance check finds that a ward manager who left on Friday still signed in to the clinical portal on Monday morning from home. The leaver workflow is live and HR insists the leave date was entered. Leadership wants to know whether this is a one-off or a systemic gap.',
        objective:
          'Find the broken link in the HR to provisioning to workflow to task chain, contain the account if needed, and fix the cause for everyone it affects.',
        planning: {
          scope: 'This user, then every leaver in the last 30 days. The clinical system\'s own account store is checked with its owner.',
          stakeholders: [
            'Identity engineer: owns the investigation and the fix.',
            'HR systems owner: confirms what was entered and when.',
            'Clinical systems owner: checks whether the portal session came from Entra or a local account.',
            'Information governance lead: decides whether this is a reportable incident.',
          ],
          prerequisites: [
            'Lifecycle Workflows Administrator (read workflow history), Reports Reader (sign-in and provisioning logs).',
            'AuditLogs and sign-in logs in Log Analytics beyond 30 days.',
          ],
          pilot: 'Not applicable. After the fix, run the scheduled leaver workflow on a test user with a leave date one hour ahead and confirm it processes on the next interval.',
          rollout: [
            'Contain first: disable the account and revoke sessions on demand (0 to 15 minutes).',
            'Walk the chain from HR to task (15 to 90 minutes).',
            'Fix the cause and back-fill affected leavers (same day).',
            'Report root cause and evidence (next day).',
          ],
          rollback: 'If the account was disabled in error (for example the leave date was wrong in HR), re-enable it and correct the date in HR first so the workflow does not run again.',
          monitoring: [
            'Daily for 30 days: the past-leave-date-but-enabled query, target zero.',
            'Workflow history failures reviewed every morning for two weeks.',
          ],
          risks: [
            { risk: 'Fixing the account but not the cause, so the next leaver repeats it.', mitigation: 'Investigation continues after containment until the broken link is named.' },
            { risk: 'Assuming Entra is the only identity store.', mitigation: 'Ask the clinical system owner whether it has local accounts.' },
            { risk: 'Blaming HR without evidence.', mitigation: 'Use provisioning log timestamps to show when the value arrived.' },
          ],
        },
        investigation: [
          {
            question: 'What value is in `employeeLeaveDateTime` now, and when did it arrive?',
            check: '`Get-MgUser -UserId <upn> -Property EmployeeLeaveDateTime`; `AADProvisioningLogs` for the HR app and this user.',
            interpretation: 'Empty means HR or the mapping never sent it. A value written on Monday means HR entered it late. A value in the future means a wrong date. A correct Friday value points further up the chain.',
          },
          {
            question: 'Was the user in the workflow\'s scope?',
            check: 'Compare the user\'s attributes with the scope rule (for example `employeeType`, department, naming exclusions).',
            interpretation: 'A user outside scope, such as a different `employeeType` for fixed-term staff, is never processed. Scope design gap.',
          },
          {
            question: 'Is the workflow scheduled and did it run?',
            check: 'Workflow overview: Scheduled column, last run, next run. Workflow history runs since Friday. Check for quarantine.',
            interpretation: 'Scheduling off, or the workflow quarantined by an execution limit, means no user was processed. Check whether others were missed too.',
          },
          {
            question: 'Did the workflow process the user and did each task succeed?',
            check: 'Workflow history → Users → this user → task results.',
            interpretation: 'A failed Disable user account task on a user with an Entra role assignment or role-assignable group membership is expected behaviour of the task. The user needs the privileged path.',
          },
          {
            question: 'Was the Monday sign-in through Entra at all?',
            check: 'SigninLogs and AADNonInteractiveUserSignInLogs for the user on Monday; ask the clinical system owner for its own logon record.',
            interpretation: 'No Entra sign-in but a portal logon means a local account in the application. Entra controls cannot see it; app provisioning or an API call is needed.',
          },
          {
            question: 'Did existing tokens outlive the disable?',
            check: 'If the account was disabled on Friday evening, look at the Monday sign-in type and token details.',
            interpretation: 'A disabled account with a refresh token revoked cannot get new tokens. If the Revoke all refresh tokens task was missing, add it. An access token issued just before disable can still work until it expires on apps that do not support continuous access evaluation.',
          },
        ],
        decision: {
          title: 'Broken Link Matrix',
          headers: ['Evidence', 'Broken link', 'Fix'],
          rows: [
            ['Leave date empty or arrived late', 'HR process or mapping', 'HR process fix; reconcile last 30 days of leavers.'],
            ['Leave date correct, user out of scope', 'Workflow scope rule', 'Widen scope (for example all employee types); back-fill on demand.'],
            ['Workflow not scheduled or quarantined', 'Workflow operations', 'Re-enable schedule or clear quarantine after review; back-fill.'],
            ['Disable task failed, user holds Entra roles', 'Task limitation', 'Remove roles through PIM, then disable; add privileged leaver branch (GOV-04).'],
            ['Portal logon with no Entra sign-in', 'Local application account', 'App provisioning or custom extension to deprovision in the app.'],
          ],
        },
        successCriteria: [
          'Account contained within 15 minutes of discovery.',
          'Broken link named with log evidence.',
          'All leavers in the last 30 days checked for the same gap, and fixed.',
          'Control added so the same gap raises an alert next time.',
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  'GOV-02': {
    theory: {
      summary:
        'Entitlement management turns access into a product with a lifecycle. A **catalog** is a container of resources and a delegation boundary. An **access package** bundles resource roles (group memberships, app roles, SharePoint site roles) into one thing a person can hold. A **policy** on the package decides who may get it, who must approve, what they must answer, how long it lasts and whether it is reviewed. An **assignment** is the record that someone holds it, which is what expiry, reviews and separation of duties work on. These guarantees only cover access that flows through the package: anyone who adds a user directly to the underlying group bypasses approval, expiry and SoD checks alike, so the design job includes locking the side doors.',
      concepts: [
        {
          heading: 'Catalogs are delegation boundaries, not folders',
          body: [
            'A resource must be in a catalog before it can be used in a package. Catalog owners and access package managers can then build and manage packages without directory-wide admin roles, which is how app teams govern their own access. An access package manager cannot add resources to a catalog, even ones they own; that needs a catalog owner or admin, and a catalog owner can add a group only if they own it (or hold a role that can manage groups).',
            'Treat catalogs that contain role-assignable groups as Tier 0. Learn warns that once a role-assignable group is in a catalog, anyone who can manage that catalog, including catalog owners, can decide who is added to the group, and therefore who gets the directory roles it holds. New catalogs are **enabled for external users** by default; turn that off for internal-only catalogs so an external policy can never be attached by mistake.',
          ],
        },
        {
          heading: 'What can be a resource, and what cannot',
          body: [
            'Groups must be cloud-created Microsoft 365 or security groups. Groups synchronised from on-premises Active Directory and Exchange distribution groups cannot be resources, because Entra cannot change their membership; for AD-based apps, create a cloud group and use group writeback. Dynamic groups can be added, but only the owner role is offered, because membership is decided by the rule. Applications contribute their app roles, SharePoint Online sites contribute site roles, and Entra roles (preview) can be granted, with roles tagged privileged available only as eligible. Eligible membership of PIM for Groups requires Governance licensing.',
            'When an assignment expires, the user is removed from each resource role unless another of their package assignments grants the same role. Remember that adding a user to a group or Team lets them see the other members, which matters for guest packages.',
          ],
        },
        {
          heading: 'Policies: who can request, who approves, and what happens on silence',
          body: [
            'A package can have several policies, typically one per audience: employees in specific groups, users from specific connected organisations, or administrator direct assignment only. Approval can be single-stage or up to **three stages**. Any one approver in a stage is enough to move the request on; a deny by any approver, or no decision within the stage\'s timeout, ends the request and the requestor must ask again. Approvers cannot approve their own requests.',
            'If **Manager as approver** is used, add a fallback approver: it receives the request when entitlement management cannot find a manager attribute. Alternate approvers receive requests forwarded after a set number of days if the primary approvers do nothing; forwarding can happen at least a day after the request and needs a request timeout of at least four days. Requestor justification, custom questions and required attributes (stamped on the user object) give approvers context. Expiry should always be set; extension requests can require approval again.',
          ],
        },
        {
          heading: 'Separation of duties: how incompatibility is checked',
          body: [
            'On a package you can list **incompatible access packages** and **incompatible groups**. A user who already holds an incompatible package assignment, or is a member of an incompatible security group, cannot request the package, and an access package manager cannot directly assign it to them either. The check is made at request or assignment time against current holdings.',
            'Each incompatibility relationship is **one-way**. If package A lists B as incompatible, holders of B cannot request A, but holders of A can still request B unless you also list A as incompatible on B. Configure both directions for a true mutual exclusion. Incompatibility does not remove access people already hold: the separation of duties page shows an **Additional access** count of users who hold both, which you can download (or read through the `additionalAccess` API), and those users must be remediated by hand or by review.',
            'For genuine exceptions, Learn suggests a separate combined package (for example "Production and development environments") with a direct-assignment or extra-approval policy and a shorter expiry, so exceptional access is visible as exceptional to approvers, reviewers and auditors.',
          ],
        },
        {
          heading: 'External users: connected organisations and automatic lifecycle',
          body: [
            'For partners, a policy "for users not in your directory" can target specific connected organisations, all connected organisations, or all users. When a request is approved, entitlement management invites the user as a B2B guest without sending an invitation email, subject to the B2B allow or block list and cross-tenant access settings. Send partners the package\'s My Access link, which includes your tenant, so they request in the right directory. A policy for all users requires email one-time passcode to be enabled.',
            'Supporting settings matter: set **Guests can invite** to no so guests are created only through governed routes; exclude the Entitlement Management app from Conditional Access policies that guests cannot satisfy (such as device compliance), or they cannot reach My Access. When an external user loses their last assignment, the default lifecycle blocks sign-in and deletes the guest after 30 days; this applies only to guests invited by entitlement management or marked as governed.',
          ],
        },
        {
          heading: 'Drift: detecting access that bypassed the package',
          body: [
            'Entitlement management writes group changes as the service identity **Azure AD Identity Governance - User Management**. Learn\'s custom alert for direct additions filters `Add member to group` events on your governed groups where the actor is anything else. The **Application role assignment activity** workbook, with entitlement activity omitted, shows app role assignments made outside entitlement management. Remove ad-hoc owners from governed groups so the package is the only writer, and alert on what slips through.',
          ],
        },
      ],
      keyFacts: {
        title: 'Entitlement Management Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Approval stages', 'Up to 3; one approver per stage is enough', 'Design stages for oversight, not headcount'],
          ['Request timeout', 'Request is denied if no decision in time', 'Requestors must resubmit; set realistic timeouts'],
          ['Alternate approvers', 'Need a request timeout of at least 4 days', 'Short timeouts cannot use forwarding'],
          ['Incompatibility direction', 'One-way per relationship', 'Configure both packages for mutual exclusion'],
          ['Existing overlap', 'Shown as Additional access; not removed', 'SoD rules do not fix the past'],
          ['External user lifecycle default', 'Block, then delete after 30 days', 'Only for guests the service invited or governs'],
          ['On-premises synced groups', 'Cannot be resources', 'Use cloud groups with group writeback'],
          ['New catalog external setting', 'Enabled for external users = Yes', 'Turn off for internal-only catalogs'],
        ],
      },
      licensing: [
        '**Entra ID P2** covers the entitlement management capabilities that were generally available in P2 (packages, multi-stage approval, expiry, SoD, external user lifecycle). **Entra ID Governance** or Suite adds automatic assignment policies, custom extensions, sponsors from the user profile as approvers, PIM for Groups eligibility in packages, manager requests on behalf, and other newer features. Guests are billed through monthly active users.',
        'Roles: **Identity Governance Administrator** across entitlement management; delegated **Catalog owner**, **Access package manager** and **Access package assignment manager** within a catalog. Adding a group to a catalog needs ownership of the group or a groups admin role.',
      ],
      signals: [
        { source: 'AuditLogs category `EntitlementManagement`', tells: 'Every request, approval, denial, fulfilment, expiry, direct admin assignment and incompatibility change.' },
        { source: 'AuditLogs `Add member to group` where the actor is not the governance service', tells: 'Direct additions that bypass packages, approval and SoD.' },
        { source: 'Access package → Separation of duties → Additional access', tells: 'Users who already hold an incompatible package.' },
        { source: 'Access Package Activity and Application role assignment activity workbooks', tells: 'History of a package and app role changes made outside entitlement management.' },
        { source: 'Access package → Assignments (Delivered, Delivering, Failed)', tells: 'Whether access actually reached every resource.' },
      ],
      misconceptions: [
        { myth: 'Marking A incompatible with B blocks the combination both ways.', reality: 'Each relationship is one-way. Mark each package incompatible with the other.' },
        { myth: 'SoD rules remove people who already hold both packages.', reality: 'They only block new requests and assignments. Existing overlaps show as Additional access and must be remediated.' },
        { myth: 'If a group is in an access package, every member got there through the package.', reality: 'Owners and admins can still add members directly, bypassing approval and expiry. Remove ad-hoc owners and alert on direct adds.' },
        { myth: 'An approved request means the user has access.', reality: 'Delivery can take time and can fail per resource. Check the assignment state.' },
      ],
      references: [LEARN.emIncompatible, LEARN.emApproval, LEARN.emResources, LEARN.emCatalog, LEARN.emExternal, LEARN.customAlerts],
    },
    enterpriseScenarios: [
      {
        title: 'Enforcing separation of duties for a finance ERP at a 3,500-person manufacturer before a SOX audit',
        situation:
          'A manufacturer\'s ERP grants access through Entra app roles. External auditors flagged that 22 people can both create vendors and approve payments, and that access requests are emails to the service desk with no expiry. The audit is in four months. The ERP team wants self-service with approval, and finance leadership wants proof that the toxic combination cannot recur.',
        objective:
          'All ERP finance roles granted only through access packages with two-stage approval and 180-day expiry; vendor creation and payment approval mutually exclusive; existing overlaps remediated; and evidence that no direct assignments bypass the packages.',
        planning: {
          scope: 'In scope: ERP app roles for accounts payable, vendor master and treasury, and the cloud groups that feed them. Out of scope: ERP administrator roles (PIM, separate project), other finance apps (next quarter), and AD-synced groups still used by a legacy reporting tool (to be replaced by cloud groups with writeback).',
          stakeholders: [
            'Finance controller: owns the SoD matrix and approves exceptions.',
            'ERP application owner: second-stage approver and catalog owner for the finance catalog.',
            'Line managers: first-stage approvers.',
            'Internal audit: defines the evidence needed and samples it.',
            'Identity governance team: builds packages, incompatibilities, alerts and reports.',
          ],
          prerequisites: [
            'A finance catalog with **Enabled for external users** set to no, owned by the ERP application owner.',
            'App roles for each duty, one access package per duty, each with one policy: employees in finance groups, manager then app owner approval, fallback approver, justification required, 180-day expiry with re-approval on extension.',
            'Current holders of each role exported, to measure overlap before enforcement.',
            'Owners removed from the underlying groups so the governance service is the only writer.',
          ],
          pilot: 'Three weeks with the accounts payable team at one plant (about 40 users). Migrate their existing access into packages by direct admin assignment, configure incompatibility in both directions between Vendor Create and Payment Approve, and test: a holder of each package tries to request the other in My Access, and an access package manager tries to directly assign it. Collect request-to-delivery times, approver response times and the Additional access report.',
          rollout: [
            'Week 1 to 3: pilot as above.',
            'Week 4: export overlaps across all plants; finance controller decides for each of the 22 users which duty they keep, or approves a documented exception package.',
            'Week 5 to 6: migrate all current holders into packages with direct assignment; remove access for the duty each overlap user gives up.',
            'Week 7: configure incompatibility both ways for every toxic pair in the SoD matrix; open self-service requests.',
            'Week 8: switch on the direct-add alert and the app role activity workbook review; schedule quarterly access reviews on each package.',
          ],
          rollback: 'Incompatibility relationships can be removed from the package\'s Separation of duties page immediately. Policies can be disabled to stop new requests while assignments continue. If migration into packages goes wrong, direct assignments can be removed and the original app role assignments restored from the export.',
          monitoring: [
            'Daily: `Add member to group` on governed groups where the actor is not `Azure AD Identity Governance - User Management`. Any hit is investigated the same day.',
            'Weekly: Additional access count on each package with incompatibilities. Target zero except approved exceptions.',
            'Weekly: requests timed out without a decision; more than 10 percent means approvers or timeouts need fixing.',
          ],
          risks: [
            { risk: 'Configuring incompatibility in one direction only.', mitigation: 'Checklist requires both relationships per pair; the pilot tests both directions.' },
            { risk: 'Assuming the SoD rule cleans up the 22 existing overlaps.', mitigation: 'Explicit remediation step using the Additional access report before go-live.' },
            { risk: 'Direct group additions by the ERP support team bypass the controls.', mitigation: 'Owners removed; direct-add alert; support team given access package assignment manager rights instead.' },
            { risk: 'Missing managers stall first-stage approval.', mitigation: 'Fallback approver on every policy.' },
          ],
        },
        successCriteria: [
          'Zero users hold both Vendor Create and Payment Approve outside an approved, time-limited exception package.',
          '100 percent of finance ERP role holders have an access package assignment with an expiry.',
          'No direct additions to governed groups for 60 days, evidenced by the alert query.',
          'Auditor sample of 25 assignments shows justification, two approvals and expiry for each.',
        ],
      },
      {
        title: 'Investigation: the auditor finds users who hold both toxic packages despite the SoD rule',
        situation:
          'Two months after go-live, internal audit samples ERP access and finds four users who can both create vendors and approve payments. The SoD rule is configured. Finance leadership asks whether the control has failed.',
        objective:
          'Explain how each of the four users came to hold both duties, decide whether the control or the process failed, and close every path that produced the overlap.',
        planning: {
          scope: 'The four users, both packages, the underlying groups and app roles, and all other users with the same pattern.',
          stakeholders: [
            'Identity governance analyst: owns the investigation.',
            'Finance controller: decides on remediation and any exception.',
            'ERP application owner: confirms whether ERP roles were changed inside the app.',
            'Internal audit: receives the explanation and evidence.',
          ],
          prerequisites: [
            'Identity Governance Administrator or catalog owner to read package configuration and assignments.',
            'AuditLogs for the period since go-live in Log Analytics.',
          ],
          pilot: 'Not applicable. Confirm the classification on the first user before working through the rest.',
          rollout: [
            'For each user, list how they hold each duty: package assignment, group membership, or direct app role.',
            'Read the audit trail for when and by whom each was granted.',
            'Classify each case and remediate.',
            'Close the path and report.',
          ],
          rollback: 'If a duty is removed from the wrong user, restore it by direct assignment of the right package with justification recorded.',
          monitoring: [
            'Weekly Additional access report and direct-add alert, reviewed by the finance controller for three months.',
          ],
          risks: [
            { risk: 'Declaring the product broken when the configuration is one-way.', mitigation: 'Check both packages\' incompatible lists first.' },
            { risk: 'Removing a duty that keeps a critical process running.', mitigation: 'Finance controller decides which duty each user keeps.' },
            { risk: 'Overlooking ERP-internal role changes.', mitigation: 'ERP owner checks the application\'s own role audit.' },
          ],
        },
        investigation: [
          {
            question: 'Is the incompatibility configured in both directions?',
            check: 'Vendor Create → Separation of duties → Incompatible access packages; then the same on Payment Approve. Also check Incompatible With.',
            interpretation: 'If only one side lists the other, holders of one package could still request the other. One-way configuration explains overlaps that arrived after go-live.',
          },
          {
            question: 'Did the user already hold both when the rule was configured?',
            check: 'Assignment creation dates for each package versus the `Create incompatible access package` audit event.',
            interpretation: 'Both assignments older than the rule means a pre-existing overlap that the rule never removes. A remediation step was missed.',
          },
          {
            question: 'Does the user hold one duty through a direct group or app role assignment?',
            check: 'Group membership and app role assignments for the user; AuditLogs `Add member to group` or app role assignment events and their actor.',
            interpretation: 'An actor other than the governance service means a side door. The SoD check only sees package assignments and listed incompatible groups.',
          },
          {
            question: 'Is the duty granted through a group that is not on the incompatible groups list?',
            check: 'Which groups carry the ERP app roles; compare with the Incompatible groups tab.',
            interpretation: 'A second group granting the same role, not listed as incompatible, lets the combination through.',
          },
          {
            question: 'Was an approved exception package used?',
            check: 'Assignments of the combined exception package, with justification and expiry.',
            interpretation: 'If present and in date, this is the designed exception, not a failure. Confirm it is reviewed and short-lived.',
          },
          {
            question: 'Was the role changed inside the ERP itself?',
            check: 'ERP application audit for role changes on these users.',
            interpretation: 'App-internal assignments bypass Entra entirely; govern by provisioning roles from Entra only.',
          },
        ],
        decision: {
          title: 'Overlap Cause Matrix',
          headers: ['Evidence', 'Cause', 'Action'],
          rows: [
            ['Incompatibility only on one package', 'One-way configuration', 'Add the reverse relationship; remediate overlaps.'],
            ['Both assignments predate the rule', 'Pre-existing overlap never remediated', 'Remove one duty per finance decision; document.'],
            ['Group or app role added by a non-governance actor', 'Side door', 'Remove the direct grant; remove ad-hoc owners; keep the alert.'],
            ['Second group grants the same role', 'Incomplete incompatible groups list', 'Add the group as incompatible, or remove it from the role.'],
            ['Exception package assignment, in date, justified', 'Designed exception', 'No change; confirm review cadence.'],
            ['Role assigned inside the ERP', 'Application-side bypass', 'ERP owner removes; provision roles from Entra only.'],
          ],
        },
        successCriteria: [
          'Each of the four users has a documented cause and outcome.',
          'Every path that produced an overlap is closed or alerted.',
          'Additional access shows zero outside the exception package for the next three months.',
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  'GOV-03': {
    theory: {
      summary:
        'An access review is a time-boxed instance of a recurring definition. At the start it takes a **snapshot** of who has access, works out who the reviewers are, calculates recommendations, and emails reviewers. During the review, reviewers approve or deny each person. At the end, decisions (and the chosen default for anyone not reviewed) are applied, automatically if auto-apply is on. A review is only as good as three things: whether reviewers know enough to decide, what happens when they say nothing, and whether the result can actually be applied to the resource. Fail-closed settings are right for temporary exceptions and guests, and wrong for anything meant to sit idle, such as emergency access accounts.',
      concepts: [
        {
          heading: 'Anatomy of a review: definition, instance and snapshot',
          body: [
            'A recurring review is a definition (the series) that spawns instances. Each instance captures access at the moment it begins; changes made during the review are picked up by the next instance. The start time can slip a few hours behind the scheduled time because of system processing. Settings can be changed for the **current** instance only or for the **series**, so a fix made to the current instance will not carry into the next cycle unless you also change the series.',
            'Group reviews flatten nested groups: members of nested groups appear as individual users, but if they are denied they are removed only from the reviewed group\'s direct membership, not from the nested group. Selecting several groups or apps when creating a review creates one review per resource.',
          ],
        },
        {
          heading: 'Who reviews: owners, managers, selected people, or self',
          body: [
            'Reviewer options are group owners (for group reviews), managers of users, selected users or groups, and users reviewing their own access. For owners and managers, add **fallback reviewers**: they get the review when a group has no owner or a user has no manager. Group owners are fixed at the start of an instance; owners added during the review are not reviewers until the next one. For PIM for Groups reviews with owners as reviewers, a fallback is mandatory and only active owners count.',
            '**Multi-stage reviews** add two or three sequential stages with their own reviewers and durations. You choose which reviewees go on to the next stage (approved, denied, not reviewed, marked "Don\'t know", or all), and whether later stages see earlier decisions. A common pattern is self-review or manager review first, then a resource owner reviewing only the approvals. In a single-stage review with several reviewers, the last decision submitted is the one that counts.',
          ],
        },
        {
          heading: 'Decision helpers and their blind spots',
          body: [
            'The **inactive user** recommendation marks users with no sign-in to the tenant in the last 30 days for denial, counting interactive and non-interactive sign-ins, and shows reviewers the last sign-in date. It is calculated once when the review starts and is not refreshed. For an application review, it uses the last sign-in to that application instead of the tenant. Accepting recommendations does not overwrite decisions already made.',
            '**User-to-group affiliation** (Governance) recommends denial for users far from the rest of the group in the reporting structure. It needs a populated `manager` attribute and does not support groups with more than 600 users. Both helpers are evidence, not verdicts: an inactive recommendation can be wrong for seasonal users, people on leave, accounts used only by an application, and apps whose users sign in through a path Entra does not see.',
            'A separate option scopes the review to **inactive users only** (Governance), with an inactivity period of up to 730 days. Users created within the inactivity period are skipped, so a new hire or recently invited guest is never removed before they have had a chance to sign in.',
          ],
        },
        {
          heading: 'Completion settings: auto-apply, silence, and guests',
          body: [
            '**Auto apply results to resource** removes denied users when the review ends; without it, someone must apply results manually. **If reviewers don\'t respond** decides what happens to people nobody reviewed: no change, remove access, approve access, or take recommendations. Learn warns that remove access or take recommendations combined with auto-apply can remove everyone if reviewers ignore the review. Denied users are not removed at the moment of the decision, but when the review ends or an administrator stops it.',
            'For reviews scoped to guests only, **Action to apply on denied guest users** can remove membership or block sign-in for 30 days and then delete the guest. That option is not available on reviews that include more than guests, or on the all Microsoft 365 groups with guests review (EXT-04).',
          ],
        },
        {
          heading: 'What a review cannot change',
          body: [
            'Applying a decision means Entra changing the resource. It cannot change membership of groups mastered in on-premises Active Directory or Exchange distribution groups, and dynamic groups are governed by their rule. Groups and users in a restricted management administrative unit cannot be managed with access reviews. Plan reviews around cloud-native groups, and migrate exception groups (for example Conditional Access exclusions) out of AD before you rely on auto-apply.',
            'Privileged roles are reviewed in PIM: Microsoft Entra roles and Azure resource roles, covering eligible and active assignments. Access package assignments are reviewed in entitlement management. Guests and group or app access are reviewed under Access reviews. Pick the right surface so the decision lands on the right object.',
          ],
        },
        {
          heading: 'Designing fail-closed reviews safely',
          body: [
            'Classify resources before choosing settings. **Exception groups** (CA exclusions, MFA registration exemptions) should fail closed with short cycles, because their members should be few and temporary. **Guests** should fail closed with owner review and a fallback. **Privileged roles** should be reviewed by people who understand the role, with justification required. **Emergency access accounts** must be outside any review that can remove them, because they are idle by design and every helper will recommend removing them.',
            'Reviewer fatigue destroys quality. Keep the reviewed population small with good scope, give reviewers the context they need in the additional email content, require justification for approvals on sensitive resources, use reminders (sent at the midpoint), and track how many decisions are reversed after the review as a quality metric.',
          ],
        },
      ],
      keyFacts: {
        title: 'Access Review Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Inactive user recommendation', 'No sign-in in 30 days, evaluated at review start', 'Not refreshed during the review'],
          ['Inactive-users-only scope', 'Up to 730 days; new users skipped', 'Prevents removal before first use'],
          ['User-to-group affiliation', 'Needs manager attribute; groups up to 600 users', 'Large groups get no affiliation advice'],
          ['Multi-stage', 'Two or three stages', 'Escalation or filtering of reviewer load'],
          ['Reminders', 'Sent at the midpoint of the review', 'Plan escalations around it'],
          ['When denied users are removed', 'At review end, or when an admin stops the review', 'Stopping is not a safe pause'],
          ['Group owners creating reviews', 'Off by default; enabled in Access Reviews settings', 'Decide delegation deliberately'],
        ],
      },
      licensing: [
        '**Entra ID Governance** or Entra Suite for the member users reviewing or being reviewed; the access review capabilities generally available in **Entra ID P2** continue to work there. Inactive-users-only reviews, user-to-group affiliation, PIM for Groups reviews and catalog reviews need Governance.',
        'PIM role reviews need P2 or Governance for users assigned to and performing the review. Guests are billed through monthly active users.',
        'Roles: **Identity Governance Administrator** (or User Administrator) for group and app reviews; **Privileged Role Administrator** for Entra role reviews in PIM.',
      ],
      signals: [
        { source: 'Review results and per-reviewer decisions', tells: 'Who approved or denied whom, with justification and whether recommendations were accepted.' },
        { source: 'AuditLogs access review activities: `Approve decision`, `Deny decision`, `Apply decision`, `Access review ended`', tells: 'Timeline of decisions and when results were applied.' },
        { source: 'AuditLogs `Delete member from group` after apply', tells: 'Whether removals actually happened, and failures for synced or dynamic groups.' },
        { source: 'User `signInActivity` and sign-in logs (interactive and non-interactive)', tells: 'Ground truth to test an inactive recommendation before trusting it.' },
        { source: 'Application audit and sign-in data for the reviewed app', tells: 'Activity the tenant does not see, such as local app logons.' },
        { source: 'contactedReviewers API', tells: 'Which reviewers were actually notified, useful when a review stalls.' },
      ],
      misconceptions: [
        { myth: 'Denied users lose access the moment the reviewer clicks Deny.', reality: 'Removal happens when the review ends or is stopped, and only if results are applied.' },
        { myth: 'An inactive recommendation proves the user does not need access.', reality: 'It reflects sign-ins Entra saw in 30 days. Seasonal users, people on leave and app-local logons are common false positives.' },
        { myth: 'Fail-closed is always safer.', reality: 'For emergency access and dormant-by-design accounts, fail-closed removes exactly what you need in a crisis.' },
        { myth: 'Auto-apply works on any group.', reality: 'It cannot change AD-synced or distribution groups, and dynamic group members are set by rule.' },
        { myth: 'Fixing settings on the current review fixes future cycles.', reality: 'Current and series settings are separate. Change the series for future instances.' },
      ],
      references: [LEARN.createReview, LEARN.reviewRecs, LEARN.licensing, LEARN.auditActivities],
    },
    enterpriseScenarios: [
      {
        title: 'Fail-closed recertification of CA exclusions, privileged roles and app access at a 7,000-user insurer',
        situation:
          'An insurer has 34 Conditional Access exclusion groups created over five years, 60 people with standing or eligible Entra admin roles, and a claims platform whose licences cost more than any other app. Regulators expect periodic recertification. Nothing has ever been removed by a review because the one attempt, two years ago, had no fallback reviewers and stalled.',
        objective:
          'Monthly reviews of CA exclusion groups, quarterly reviews of privileged roles and the claims platform, all completing on time, with auto-apply on and no emergency access account ever touched.',
        planning: {
          scope: 'In scope: cloud CA exclusion groups (emergency access group excluded), Entra roles through PIM, the claims platform app assignment. Out of scope: AD-synced exclusion groups (migrated to cloud groups first), guests (EXT-04), access packages (reviewed through their own policies, GOV-02).',
          stakeholders: [
            'CISO: owns the risk acceptance for fail-closed settings.',
            'IAM leads: reviewers for CA exclusion groups (not the people who requested the exclusions).',
            'Privileged access owners: reviewers for role assignments, with justification required.',
            'Claims platform owner: reviewer for app access and licence reclaim.',
            'Service desk: handles reinstatement requests with a 4-hour target.',
          ],
          prerequisites: [
            'Every CA exclusion group is a cloud group with an owner and a documented purpose; AD-synced ones recreated in the cloud.',
            'Emergency access accounts in a group that is excluded from every review and has its own sign-in alert.',
            'Fallback reviewer group defined.',
            'Governance licences confirmed for reviewers and reviewed users.',
          ],
          pilot: 'One full cycle with **If reviewers don\'t respond** set to **No change** and auto-apply off. Measure response rate, deny rate, how many denials are reversed within two weeks, and for the claims platform how many inactive recommendations were false positives when checked against the app\'s own logs (scenario 2). Use the results to set the production defaults.',
          rollout: [
            'Month 1: pilot cycle as above.',
            'Month 2: CA exclusion reviews move to auto-apply with no-response set to **Remove access**, 7-day duration, justification required.',
            'Month 3: privileged role reviews in PIM, quarterly, 10-day duration, no-response set to **No change** with escalation, because removing an unreviewed Global Administrator unattended is a decision the CISO wants a human to make.',
            'Month 3: claims platform review quarterly with auto-apply and **Take recommendations** for no response, after scenario 2 tuning.',
            'Month 4 onward: quality metrics in the monthly governance report.',
          ],
          rollback: 'Turn off auto-apply on the series to stop future automatic removals. Users wrongly removed from a group are re-added; role assignments are re-created in PIM. Avoid stopping a running review as a pause: denied users are removed when a review is stopped.',
          monitoring: [
            'Per cycle: completion rate; below 70 percent at the midpoint reminder triggers escalation to the reviewer\'s manager.',
            'Per cycle: reversals within 14 days of apply; above 3 percent means reviewer guidance or scope is wrong.',
            'Daily: sign-ins by emergency access accounts and any change to their group membership.',
            'Monthly: count of members across CA exclusion groups; target a sustained reduction.',
          ],
          risks: [
            { risk: 'Emergency access accounts removed by a fail-closed review.', mitigation: 'Their group is never in scope; a daily check confirms membership.' },
            { risk: 'Reviews stall because owners left.', mitigation: 'Fallback reviewers on every series.' },
            { risk: 'Self-review by the people who benefit from exclusions.', mitigation: 'IAM leads review exclusions, not the requesters.' },
            { risk: 'Auto-apply fails silently on an AD-synced group.', mitigation: 'Only cloud groups are in scope; apply errors checked in results.' },
          ],
        },
        successCriteria: [
          'All reviews complete on time for three consecutive cycles.',
          'CA exclusion membership reduced by at least 50 percent within two quarters.',
          'Claims platform licences reclaimed equal to at least 10 percent of assignments, with under 3 percent reinstated.',
          'Zero changes to emergency access accounts caused by reviews.',
        ],
      },
      {
        title: 'Investigation: the decision helper recommends Deny for 340 of 900 claims platform users. How many are false positives?',
        situation:
          'The pilot review of the claims platform shows 340 users recommended for denial because they have not signed in to the app for 30 days. The claims director says that cannot be right: catastrophe claims teams work in surges, and some adjusters use the platform\'s mobile tool. Taking recommendations would free 340 licences; being wrong would stop claims handling during the next storm.',
        objective:
          'Establish how many of the 340 are genuine non-users, how many are false positives, and why, so the production setting (and the reviewer guidance) can be chosen on evidence.',
        planning: {
          scope: 'The 340 flagged users, the app\'s sign-in data in Entra, and the platform\'s own usage records.',
          stakeholders: [
            'IAM governance analyst: owns the analysis.',
            'Claims director: confirms surge teams and leave patterns.',
            'Claims platform owner: provides the app\'s own logon and usage records.',
            'HR: confirms long-term leave without sharing reasons.',
          ],
          prerequisites: [
            'App sign-in data for at least 180 days in Log Analytics.',
            'Export of the review\'s recommendations with last sign-in date.',
            'Platform usage export by user for the same period.',
          ],
          pilot: 'Classify a random sample of 40 users by hand first, then automate the same rules across the 340.',
          rollout: [
            'Export the 340 and enrich with Entra sign-ins over 180 days, HR status and platform usage.',
            'Apply the checks below to classify each user.',
            'Report the false-positive rate and causes.',
            'Choose the production setting and adjust the reviewer email content.',
          ],
          rollback: 'Nothing is applied during the pilot. In production, any user removed in error is reinstated by the service desk within 4 hours.',
          monitoring: [
            'Next cycle: false-positive rate on a 40-user sample; target under 5 percent before allowing Take recommendations.',
          ],
          risks: [
            { risk: 'Removing surge staff before a catastrophe event.', mitigation: 'Surge roles identified and given a longer-lived access path or excluded from Take recommendations.' },
            { risk: 'Trusting Entra sign-in data for an app that authenticates some users elsewhere.', mitigation: 'Compare with the platform\'s own logon records.' },
            { risk: 'Exposing why people are on leave.', mitigation: 'HR provides only a yes or no for long-term leave.' },
          ],
        },
        investigation: [
          {
            question: 'Is the recommendation based on app sign-ins or tenant sign-ins?',
            check: 'Review type: an application review uses last sign-in to the app; a group review uses tenant sign-ins.',
            interpretation: 'If access is granted by a group and the review is on the group, users active in other apps look active. If the review is on the app, only app sign-ins count. Know which you are reading.',
          },
          {
            question: 'Do the users sign in to the app through another registration?',
            check: 'SigninLogs over 180 days for the 340 users, filtered to every app ID the platform uses (web, mobile, API).',
            interpretation: 'Activity under a different app registration, such as the mobile tool, means the user is active but the review is looking at only one of the platform\'s apps: false positive.',
          },
          {
            question: 'Does the platform have activity Entra cannot see?',
            check: 'Platform usage export: logons and transactions per user.',
            interpretation: 'Usage in the app without Entra sign-ins means local accounts or long-lived sessions. False positive for the helper, and a separate finding for the app owner.',
          },
          {
            question: 'Is the inactivity seasonal?',
            check: 'Entra and platform activity in the last 180 days, not only the last 30.',
            interpretation: 'Users active in surges in the last six months are surge staff. A 30-day window is the wrong signal for them.',
          },
          {
            question: 'Are they on long-term leave?',
            check: 'HR yes or no for long-term leave.',
            interpretation: 'On leave and expected back is a business decision: keep access, or remove and restore on return through the joiner process.',
          },
          {
            question: 'Are any of them service or shared accounts?',
            check: 'Account naming, `employeeType`, and whether the account has a manager.',
            interpretation: 'Service accounts should not be in a user review at all. Move them to a workload identity or a separate review.',
          },
          {
            question: 'Who is left with no activity anywhere?',
            check: 'Users with no Entra sign-ins to any platform app in 180 days, no platform usage, not on leave, not surge staff.',
            interpretation: 'These are true positives. Their count over 340 is the helper\'s real precision for this app.',
          },
        ],
        decision: {
          title: 'Recommendation Verdict Matrix',
          headers: ['Evidence', 'Verdict', 'Action'],
          rows: [
            ['No activity in any app registration or in the platform for 180 days, not on leave', 'True positive', 'Deny; reclaim licence.'],
            ['Activity under the mobile or API registration only', 'False positive (wrong scope)', 'Approve; change the review to cover all platform app registrations or review the access group.'],
            ['Platform usage without Entra sign-ins', 'False positive (invisible activity)', 'Approve; raise a finding to remove local accounts.'],
            ['Surge activity within 180 days', 'False positive (seasonal)', 'Approve; give surge staff a dedicated access path with its own review cadence.'],
            ['Long-term leave', 'Business decision', 'Claims director decides keep or remove-and-restore.'],
            ['Service or shared account', 'Out of scope', 'Remove from the user review; govern as a workload.'],
          ],
        },
        successCriteria: [
          'All 340 users classified with evidence.',
          'False-positive rate and causes reported to the CISO and claims director.',
          'Production setting chosen on measured precision, not assumption.',
          'Review scope fixed so the next cycle\'s false-positive rate is under 5 percent.',
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  'GOV-04': {
    theory: {
      summary:
        'Lifecycle Workflows is a scheduler plus a task runner. On each tenant interval it checks every scheduled workflow\'s trigger and scope, re-checks each user just before processing, and runs the workflow\'s ordered tasks for them; an on-demand run skips the trigger and scope and processes chosen users immediately. Precision comes from attribute timing (UTC leave dates with an end-of-day time), from scope rules, and from knowing exactly what each built-in task does and does not do. That last part matters most for hostile leavers, because the built-in disable task does not support users with Entra role assignments: the privileged people you most need to remove quickly need a containment path designed in advance.',
      concepts: [
        {
          heading: 'The execution model: schedule, re-check, run',
          body: [
            'New workflows are enabled by default, but **scheduling** must be switched on per workflow. All scheduled workflows run on one tenant-wide interval: every 3 hours by default, configurable from 1 to 24 hours in Workflow settings. When a user meets the execution conditions, the engine evaluates them again just before processing; if they no longer match, they are skipped. Real-time leaver and mover templates cannot be scheduled by design.',
            '**Run on demand** processes up to 10 selected users at once and ignores whether they meet the workflow\'s execution conditions. The workflow must be enabled to run on demand. That makes on-demand both the emergency path for terminations and the safest way to test a workflow against named test users.',
          ],
        },
        {
          heading: 'Triggers and scope',
          body: [
            'Supported scheduled triggers are **Time based attribute** (for example `employeeHireDate`, `employeeLeaveDateTime` or `createdDateTime`, with an offset of up to 180 days either side), **Attribute changes** (for example `department`), **Group membership change**, and **Sign-in inactivity**. Time-based triggers support exact day offsets and relative ranges: **Equal to**, **Between** and **Within**. New workflows using **Equal to** only process users on the matching UTC day, without the three-day catch-up window older workflows had; use **Between** or **Within** to tolerate late HR data.',
            'Scope rules filter which users a scheduled workflow considers, using a wide set of user properties, and each workflow can have up to five administrative scopes. Build exclusions for emergency access, service and test accounts into every scope rule rather than relying on HR data never touching them.',
          ],
        },
        {
          heading: 'Time: UTC storage, end-of-day leave times and schedule delay',
          body: [
            '`employeeLeaveDateTime` is a UTC timestamp. Learn\'s guidance is to give leave dates an end-of-day time, such as 9 PM or 11 PM, and hire dates an early time, such as 1 AM or 5 AM, and to understand how your HR source handles time zones. A date-only value written as midnight UTC fires at the start of that UTC day, which in the Americas is the previous afternoon or evening. Workflows never run before the attribute time, but the tenant interval can delay them by up to one interval, so leave the gap you need between the attribute time and the business deadline.',
          ],
        },
        {
          heading: 'What the built-in tasks actually do',
          body: [
            'Read each task\'s limits before you rely on it, because a task that fails or skips silently is the usual cause of an incomplete offboarding.',
          ],
          bullets: [
            '**Disable user account:** not supported for users with Microsoft Entra role assignments, or users who are members or owners of role-assignable groups. Synced users are best disabled through HR-driven provisioning to Active Directory.',
            '**Revoke all refresh tokens for user:** invalidates refresh and browser session tokens issued to applications for the user (external user sessions excepted). Already-issued access tokens can work until they expire on apps that do not support continuous access evaluation.',
            '**Remove users from all groups:** Microsoft 365 and cloud-only security groups only; mail-enabled, distribution, dynamic and role-assignable groups are not supported.',
            '**Remove all license assignments from user:** direct assignments only; group-based licences are removed by removing the user from the licensing group.',
            '**Remove all access package assignments for user:** can be immediate or scheduled; in mover templates the default is scheduled removal after 15 days.',
            '**Cancel all pending access package assignment requests:** stops approvals landing after the user has gone.',
            '**Run a custom task extension:** calls a Logic App for anything else (mailbox conversion, device wipe, ITSM tickets, app deprovisioning).',
          ],
        },
        {
          heading: 'Designing the mover phase',
          body: [
            'A mover keeps their account but should lose what belonged to the old role. Dynamic groups and rule-based assignments follow the new attributes on their own. Everything else (static groups, requested access packages, direct app role assignments, licences assigned for the old job) stays unless a workflow removes it. Use the **Attribute changes** trigger on `department` (and perhaps `jobTitle` or cost centre), notify the old and new managers, remove the old role\'s access packages on a short grace period so handover can happen, and request the new role\'s packages.',
            'Removing "all groups" is wrong for movers because it would strip birthright groups too. Target the specific static groups and packages of the old role, or use a custom extension that compares holdings with the new role\'s baseline. There is no built-in task to start an access review; a custom extension or a scheduled review of the affected resources fills that gap.',
          ],
        },
        {
          heading: 'Custom task extensions: extending safely',
          body: [
            'A custom task extension calls an Azure Logic App. **Launch and continue** fires and moves on; **launch and wait** pauses the workflow until the Logic App calls back or the timeout expires (Learn\'s service limits give a 30 minute to 3 hour range for `durationBeforeTimeout`). A tenant can have up to 100 custom task extensions. Give the Logic App a managed identity with the narrowest permissions for its job, never stored secrets, and decide per task whether a failure should stop the workflow (`continueOnError` false) or not.',
          ],
        },
        {
          heading: 'Guardrails: execution limits, quarantine and versioning',
          body: [
            'Execution limits protect against a bad HR feed. Set a tenant-wide or per-workflow threshold as a percentage of users, a number of users, or both (either one exceeding triggers it). When a scheduled run would exceed the limit, the workflow is **quarantined** and administrators are notified; it does not run again until an administrator approves. Limits apply to scheduled runs only, not on-demand runs, and a workflow-specific limit overrides the tenant limit for that workflow.',
            'Execution conditions and tasks of an existing workflow are changed by creating a **new version**, which keeps history readable in logs. Audit events for workflows are kept for 30 days in the portal, under categories `WorkflowManagement`, `TaskManagement` and `Other` (custom extensions), so export them for audit evidence.',
          ],
        },
      ],
      keyFacts: {
        title: 'Lifecycle Workflows Limits and Behaviours',
        headers: ['Item', 'Value', 'Why it matters'],
        rows: [
          ['Tenant schedule interval', '1 to 24 hours, default 3', 'Worst-case delay for scheduled leavers'],
          ['On-demand users per run', '10', 'Bulk emergencies need several runs or a scheduled path'],
          ['Time-based offset', '-180 to 180 days', 'Range for pre-hire and post-leave tasks'],
          ['Tasks per workflow', '25', 'Keep workflows focused'],
          ['Custom task extensions per tenant', '100', 'Reuse extensions'],
          ['Custom extension timeout', '30 minutes to 3 hours', 'Launch-and-wait blocks the workflow up to this long'],
          ['Administrative scopes per workflow', '5', 'Delegated workflows have a scope ceiling'],
          ['Disable user account', 'Not supported for Entra role holders or role-assignable group members/owners', 'Privileged leavers need a separate path'],
        ],
      },
      licensing: [
        '**Entra ID Governance** or Entra Suite for Lifecycle Workflows and custom task extensions, for all member users in scope.',
        '**Lifecycle Workflows Administrator** to create, edit and run workflows; Logic Apps need their own Azure permissions and a managed identity with the specific Graph or Intune permissions each extension uses.',
        'Privileged leaver containment also needs **Privileged Role Administrator** (remove role assignments in PIM) and **User Administrator** or higher to disable and revoke for users the workflow cannot process.',
      ],
      signals: [
        { source: 'Workflow history: users, runs and tasks views', tells: 'Per-user task outcomes, failure reasons and processing times.' },
        { source: 'AuditLogs `WorkflowManagement` (for example `On-demand workflow execution completed`, `Schedule workflow execution completed`)', tells: 'When runs happened, who triggered on-demand runs, and schedule changes.' },
        { source: 'AuditLogs `Disable account` and `Update user` events', tells: 'Whether the account was really disabled and by which actor.' },
        { source: 'SigninLogs and AADNonInteractiveUserSignInLogs after the leave time', tells: 'Any successful sign-in after containment, which means a gap.' },
        { source: 'Quarantine notifications and workflow settings', tells: 'Runs held by execution limits, waiting for approval.' },
        { source: 'Logic App run history', tells: 'Whether custom extensions completed and called back.' },
      ],
      misconceptions: [
        { myth: 'Run on demand respects the workflow\'s scope, so it is safe to pick anyone.', reality: 'On-demand ignores execution conditions and applies the tasks to whoever you select.' },
        { myth: 'The hostile leaver workflow disables everyone.', reality: 'Users with Entra role assignments or role-assignable group membership are not supported by the disable task.' },
        { myth: 'Revoking refresh tokens ends every session instantly.', reality: 'New tokens are refused, but existing access tokens can work until they expire on apps without continuous access evaluation.' },
        { myth: 'Execution limits protect against mistakes in on-demand runs.', reality: 'Limits apply to scheduled runs only.' },
      ],
      references: [LEARN.lcwUnderstand, LEARN.lcwTasks, LEARN.limits, LEARN.lcwSchedule, LEARN.lcwSync, LEARN.lcwOnDemand, LEARN.lcwQuarantine],
    },
    enterpriseScenarios: [
      {
        title: 'Rolling out mover automation at a 12,000-person retailer with about 300 department changes a month',
        situation:
          'A retailer moves store staff between departments and stores constantly and promotes many into head office roles. Joiner and leaver workflows are live; movers are not. A review found head office staff holding store system access from every store they ever worked in, and store managers who moved to head office still approving store payroll.',
        objective:
          'Every department change removes the previous role\'s requested and static access within the agreed grace period, and grants the new role\'s baseline, with both managers informed and no wrongful mass removals.',
        planning: {
          scope: 'In scope: employees whose `department` changes, the access packages and static groups mapped to each department, and manager notifications. Out of scope: dynamic-group access (already follows attributes), privileged roles (PIM, GOV-03 reviews), and job title changes within a department (phase 2).',
          stakeholders: [
            'HR operations: confirms department changes are entered with an effective date and on time.',
            'Retail operations: defines the store baseline and which store access must go on transfer.',
            'Head office app owners: confirm their packages and grace periods.',
            'Identity engineering: builds the workflow, mapping table and custom extension.',
            'Store and head office managers: receive move notifications and act on them.',
          ],
          prerequisites: [
            'A mapping of each department to its access packages and static groups (the role baseline).',
            'Requested access delivered through access packages, so removal is clean (GOV-02).',
            'A workflow-specific execution threshold (for example 50 users per run) so a reorganisation does not flood the engine unnoticed.',
            'A custom task extension that removes static groups belonging to the old department\'s baseline, with a managed identity limited to group membership changes.',
          ],
          pilot: 'Four weeks limited by scope rule to movers out of one region\'s stores (about 40 moves). Tasks: notify old and new managers, remove the old department\'s access packages after a 7-day grace period, run the static group extension, request the new department\'s packages. Evidence: per-user task results, a before-and-after access snapshot for each mover, manager feedback on notifications, and any reinstatement requests.',
          rollout: [
            'Phase 1: pilot region.',
            'Phase 2: all stores, with the execution threshold in place.',
            'Phase 3: head office departments, with longer grace periods agreed with app owners.',
            'Phase 4: a quarterly access review of residual access for anyone who moved in the quarter (GOV-03).',
            'Phase 5: job title changes within departments.',
          ],
          rollback: 'Disable the workflow schedule to stop all mover processing at once. Access packages removed by mistake are re-requested or directly re-assigned; scheduled removals still pending can be cancelled before they run. Static groups removed by the extension are restored from the before snapshot the extension writes to its log.',
          monitoring: [
            'After each run: movers with failed tasks; any failure on the static group extension is reviewed the same day.',
            'Weekly: reinstatement requests from movers; above 5 percent of moves signals a wrong baseline mapping.',
            'Quarantine notifications reviewed within one hour; a reorganisation is expected to trip the threshold and needs a human to approve.',
          ],
          risks: [
            { risk: 'Using "remove from all groups" for movers and stripping birthright access.', mitigation: 'Only the old department\'s mapped groups and packages are removed.' },
            { risk: 'HR enters department changes late, so the old access persists longer than expected.', mitigation: 'Attribute-change trigger fires on arrival; HR SLA for entering changes; quarterly residual review.' },
            { risk: 'A reorganisation changes thousands of departments at once.', mitigation: 'Execution threshold quarantines the run for review.' },
            { risk: 'The custom extension has broad permissions.', mitigation: 'Managed identity limited to the needed group operations; no stored secrets.' },
          ],
        },
        successCriteria: [
          'At least 95 percent of movers lose the previous department\'s mapped access within the grace period plus one schedule interval.',
          'Reinstatement requests below 5 percent of moves.',
          'No run processes more users than the threshold without human approval.',
          'Quarterly residual review finds a falling number of leftover entitlements.',
        ],
      },
      {
        title: 'Incident: hostile termination of a privileged cloud engineer at 4:30 PM',
        situation:
          'HR calls the SOC: a senior cloud engineer is being dismissed for cause in a meeting that starts in 15 minutes. The engineer holds an active Global Administrator assignment through PIM, owns several app registrations and is a member of a role-assignable group for Exchange administration. The real-time leaver workflow exists. Leadership wants all access gone before the meeting ends.',
        objective:
          'All of the engineer\'s access, sessions and standing footholds removed within 30 minutes, with evidence, and nothing left that the engineer could use afterwards.',
        planning: {
          scope: 'The engineer\'s user account, role assignments, group memberships, devices, owned applications and any other identities (accounts in sister tenants, guest accounts, break-glass knowledge). Business impact on systems the engineer owns is handled by the platform lead.',
          stakeholders: [
            'SOC incident lead: owns the timeline and the evidence.',
            'Privileged Role Administrator on call: removes PIM assignments and role-assignable group membership.',
            'HR business partner: confirms the go time and is the only trigger for action.',
            'Platform lead: takes ownership of the engineer\'s apps and automation.',
            'Endpoint team: retires or wipes corporate devices through the custom extension or Intune.',
          ],
          prerequisites: [
            'A pre-built real-time leaver workflow with disable, revoke tokens, remove groups and Teams, remove access packages, cancel requests, and a custom extension for device and mailbox actions.',
            'A documented privileged branch: remove PIM eligible and active assignments and role-assignable group membership first, because the disable task does not support those users.',
            'Emergency access accounts whose credentials the engineer may know are listed, so their secrets can be rotated.',
          ],
          pilot: 'Not applicable to the live incident. The privileged branch is rehearsed every six months on a test account that holds a role and a role-assignable group membership.',
          rollout: [
            'T-5 minutes: confirm go time with HR; open the incident; list the engineer\'s roles, groups, devices and owned apps.',
            'T+0: remove PIM role assignments (active and eligible) and role-assignable group membership.',
            'T+2: run the real-time leaver workflow on demand for the user; if the disable task still fails, disable the account and revoke sessions manually.',
            'T+10: rotate secrets on apps the engineer owns, remove them as owner, and rotate emergency access credentials they could know.',
            'T+20: verify with logs; hand over owned assets to the platform lead.',
          ],
          rollback: 'If HR calls off the dismissal before T+0, nothing has been changed. After action, reinstatement is a deliberate re-provisioning through PIM and access packages, not a reversal of the workflow.',
          monitoring: [
            'For 30 days: any sign-in attempt by the account, any use of credentials on apps it owned, and any sign-in to emergency access accounts.',
            'For 7 days: AuditLogs for changes made by the engineer in the hours before the meeting (new app credentials, new admins, new federation or CA changes).',
          ],
          risks: [
            { risk: 'Running the workflow first, and the disable task failing because the user holds roles.', mitigation: 'The privileged branch removes roles and role-assignable group membership first.' },
            { risk: 'Existing access tokens still working for a short time.', mitigation: 'Disable and revoke immediately; apps supporting continuous access evaluation reject sooner; monitor sign-ins.' },
            { risk: 'Persistence through owned app registrations or secrets.', mitigation: 'Rotate secrets and change ownership as part of the runbook, not afterwards.' },
            { risk: 'Acting before HR confirms, tipping the engineer off.', mitigation: 'HR\'s go call is the only trigger.' },
          ],
        },
        investigation: [
          {
            question: 'What privileged access does the engineer hold right now?',
            check: 'PIM: active and eligible Entra role and Azure role assignments; role-assignable group memberships; ownership of groups and apps.',
            interpretation: 'Any role assignment or role-assignable group membership means the built-in disable task will not process the user until it is removed.',
          },
          {
            question: 'Did every workflow task succeed?',
            check: 'Workflow history → this run → task results.',
            interpretation: 'A failed disable task means manual disable is needed now. Failed group removals for dynamic, mail-enabled or AD groups need their own owners or AD action.',
          },
          {
            question: 'Is the account actually disabled and are sessions revoked?',
            check: 'User `accountEnabled`; AuditLogs for disable and revoke events; sign-in logs for any success after T+2.',
            interpretation: 'Disabled with no successes afterwards is contained. Any success after containment is an active gap to chase immediately.',
          },
          {
            question: 'What could survive the account being disabled?',
            check: 'App registrations and service principals owned by the engineer and their credentials; automation accounts; personal access tokens in DevOps; emergency access credentials known to the engineer.',
            interpretation: 'Secrets created by the engineer keep working regardless of the user account. Rotate them.',
          },
          {
            question: 'Does the engineer have other identities?',
            check: 'Synced copies in sister tenants (EXT-03), guest accounts in partner tenants, local accounts on infrastructure.',
            interpretation: 'A synced copy is blocked when the source account is disabled; guest and local accounts need separate action.',
          },
          {
            question: 'Did the engineer prepare anything before the meeting?',
            check: 'AuditLogs for the last 72 hours initiated by the engineer: new credentials, role assignments, CA or federation changes, new devices.',
            interpretation: 'Any unexplained change is treated as persistence and reversed.',
          },
        ],
        decision: {
          title: 'Containment Outcome Matrix',
          headers: ['Observed state', 'Meaning', 'Next action'],
          rows: [
            ['Roles removed, workflow tasks all succeeded, no sign-ins after T+2', 'Contained', 'Complete secret rotation and asset handover; close with evidence.'],
            ['Disable task failed', 'User still had a role or role-assignable group', 'Remove the remaining role or membership; disable and revoke manually.'],
            ['Successful sign-in after containment', 'Token still valid or another identity', 'Revoke again, find the identity used, block it.'],
            ['Owned app credentials created in last 72 hours', 'Possible persistence', 'Remove credentials, review app permissions and usage.'],
            ['Group removal failed for AD or mail-enabled groups', 'Task limitation', 'Remove in AD or Exchange; confirm sync.'],
          ],
        },
        successCriteria: [
          'Account disabled and sessions revoked within 10 minutes of HR\'s go call.',
          'All privileged roles and role-assignable group memberships removed before the workflow ran.',
          'All secrets the engineer could use rotated within 30 minutes.',
          'No successful sign-in or credential use by the engineer in the 30 days after.',
        ],
      },
    ],
  },
};
