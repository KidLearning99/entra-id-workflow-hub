// Theory & enterprise scenarios: Groups, licensing and device identity (GRP-01 .. GRP-04, DEV-01 .. DEV-03).
// Grounded in Microsoft Learn: groups-dynamic-membership, manage-dynamic-group, groups-dynamic-rule-advanced,
// groups-create-rule, groups-troubleshooting, manage-group-licenses (Microsoft 365 admin), groups-concept (role-assignable),
// groups-lifecycle, groups-naming-policy, manage-creation-of-groups, group-directory-settings, manage-device-identities,
// manage-stale-devices, concept-soft-delete-devices, howto-manage-local-admin-passwords, hybrid-join-plan,
// device-registration-how-it-works, devices FAQ, Intune device cleanup rules.

const LEARN = {
  dynRules: { title: 'Manage rules for dynamic membership groups', url: 'https://learn.microsoft.com/en-us/entra/identity/users/groups-dynamic-membership' },
  dynProcessing: { title: 'Understand and manage dynamic group processing', url: 'https://learn.microsoft.com/en-us/entra/identity/users/manage-dynamic-group' },
  dynAdvanced: { title: 'MemberOf Next and Transitive Reports To (preview)', url: 'https://learn.microsoft.com/en-us/entra/identity/users/groups-dynamic-rule-advanced' },
  dynCreate: { title: 'Create or update a dynamic membership group (processing status)', url: 'https://learn.microsoft.com/en-us/entra/identity/users/groups-create-rule' },
  dynValidate: { title: 'Validate rules for dynamic membership groups', url: 'https://learn.microsoft.com/en-us/entra/identity/users/groups-dynamic-rule-validation' },
  groupsTroubleshoot: { title: 'Troubleshoot and resolve groups issues', url: 'https://learn.microsoft.com/en-us/entra/identity/users/groups-troubleshooting' },
  dynPause: { title: 'Troubleshooting dynamic membership processing (pause and resume)', url: 'https://learn.microsoft.com/en-us/troubleshoot/entra/entra-id/dir-dmns-obj/troubleshoot-dynamic-group-processing' },
  gbl: { title: 'Assign or unassign licenses to a group in the Microsoft 365 admin center', url: 'https://learn.microsoft.com/en-us/microsoft-365/admin/manage/manage-group-licenses' },
  gblPs: { title: 'Group-based licensing PowerShell examples', url: 'https://learn.microsoft.com/en-us/entra/identity/users/licensing-powershell-graph-examples' },
  servicePlans: { title: 'Product names and service plan identifiers for licensing', url: 'https://learn.microsoft.com/en-us/entra/identity/users/licensing-service-plan-reference' },
  mailboxDelete: { title: 'Delete or restore user mailboxes in Exchange Online', url: 'https://learn.microsoft.com/en-us/exchange/recipients-in-exchange-online/delete-or-restore-mailboxes' },
  delicensing: { title: 'Exchange Online Delicensing Resiliency', url: 'https://learn.microsoft.com/en-us/exchange/recipients-in-exchange-online/manage-user-mailboxes/exchange-online-delicensing-resiliency' },
  roleGroups: { title: 'Use Microsoft Entra groups to manage role assignments', url: 'https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/groups-concept' },
  pimGroups: { title: 'Privileged Identity Management (PIM) for Groups', url: 'https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/concept-pim-for-groups' },
  rmau: { title: 'Restricted management administrative units', url: 'https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/admin-units-restricted-management' },
  lifecycle: { title: 'Configure the expiration policy for Microsoft 365 groups', url: 'https://learn.microsoft.com/en-us/entra/identity/users/groups-lifecycle' },
  naming: { title: 'Enforce a naming policy on Microsoft 365 groups', url: 'https://learn.microsoft.com/en-us/entra/identity/users/groups-naming-policy' },
  creation: { title: 'Manage who can create Microsoft 365 Groups', url: 'https://learn.microsoft.com/en-us/microsoft-365/enterprise/manage-creation-of-groups' },
  groupSettings: { title: 'Overview of group settings (Group.Unified)', url: 'https://learn.microsoft.com/en-us/graph/group-directory-settings' },
  manageDevices: { title: 'Manage device identities using the Microsoft Entra admin center', url: 'https://learn.microsoft.com/en-us/entra/identity/devices/manage-device-identities' },
  staleDevices: { title: 'How To: Manage stale devices in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity/devices/manage-stale-devices' },
  softDelete: { title: 'Device soft delete overview (preview)', url: 'https://learn.microsoft.com/en-us/entra/identity/devices/concept-soft-delete-devices' },
  laps: { title: 'Windows LAPS in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity/devices/howto-manage-local-admin-passwords' },
  lapsPolicy: { title: 'Configure policy settings for Windows LAPS', url: 'https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-management-policy-settings' },
  bitlockerRecovery: { title: 'BitLocker recovery process', url: 'https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/recovery-process' },
  hybridPlan: { title: 'Plan your Microsoft Entra hybrid join implementation', url: 'https://learn.microsoft.com/en-us/entra/identity/devices/hybrid-join-plan' },
  regHowItWorks: { title: 'How it works: Device registration', url: 'https://learn.microsoft.com/en-us/entra/identity/devices/device-registration-how-it-works' },
  deviceFaq: { title: 'Microsoft Entra device management FAQ', url: 'https://learn.microsoft.com/en-us/entra/identity/devices/faq' },
  dsregcmd: { title: 'Troubleshoot devices by using the dsregcmd command', url: 'https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd' },
  pending: { title: 'Pending devices in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/troubleshoot/entra/entra-id/dir-dmns-obj/pending-devices' },
  aadsts700003: { title: 'Error AADSTS700003: device object was not found', url: 'https://learn.microsoft.com/en-us/troubleshoot/entra/entra-id/app-integration/error-code-aadsts700003-device-object-not-found' },
  intuneCleanup: { title: 'Intune device cleanup rules', url: 'https://learn.microsoft.com/en-us/intune/governance/configure-cleanup-rules' },
};

export const THEORY_GROUPS_DEVICES = {
  // ===================================================================== GRP-01
  'GRP-01': {
    theory: {
      summary:
        'A dynamic membership group is a **standing query** that Entra re-runs whenever a user or device attribute changes. Nobody adds or removes members by hand: whoever can write the attributes in the rule controls the membership, and therefore everything the group grants (apps, licences, Conditional Access scope, Intune policy). Processing is asynchronous and queued per tenant, so a change usually lands within a few hours but can take longer than 24 hours when many objects or groups change at once. Good dynamic design therefore has three parts: a rule that is **correct** (guards against guests, disabled accounts and nulls), an attribute source that is **trustworthy** (HR or Autopilot data that users cannot edit), and an **operational brake** (pause processing) for the day a bulk import goes wrong.',
      concepts: [
        {
          heading: 'How evaluation is triggered and queued',
          body: [
            'When an attribute of a user or device changes, Entra evaluates every dynamic rule in the tenant to see whether that change adds or removes the object from any group. Changes for one tenant are processed sequentially, in order, rather than all at once. That is why one large HR import or an Intune change that touches thousands of devices can delay membership updates for unrelated groups: they all share the same queue.',
            'Microsoft documents three factors that drive processing time: the **number of dynamic groups**, the **number of object changes** (bulk user updates, extension attribute writes, device additions) and **rule configuration** (inefficient operators such as `-match` and `-contains`, and overall complexity). Typical changes are processed within a few hours; more than 24 hours is possible. Plan anything time-critical, such as leaver access removal, so that it does not depend on dynamic processing finishing in minutes.',
            'When a rule is changed, Entra re-evaluates the group. Only members who no longer satisfy the new rule are removed. Users who satisfy both the old and the new rule stay in the group, and their licence and role assignments are not temporarily removed. This matters for licensing groups: an edit to a rule does not cause a licence flap for people who still qualify.',
          ],
        },
        {
          heading: 'Rule language, precedence and nulls',
          body: [
            'A rule is `<object>.<property> <operator> <value>` joined with `-and`, `-or` and `-not`. String and regex comparisons are not case sensitive, but property names are. Precedence from highest to lowest is: comparison operators, then `-not`, then `-and`, then `-or`, then `-any`/`-all`. Without parentheses, `A -or B -and C` means `A -or (B -and C)`, which is the most common reason a guard clause such as `userType -eq "Member"` silently stops applying to half of the rule. Always parenthesise the business part of a rule and AND the guard clauses around it.',
            'Use `-in` with an array instead of a chain of `-or` expressions: Microsoft recommends it for processing efficiency, and it is easier to review. Null checks use `-eq null` or `-ne null` without quotes; quoting `"null"` compares with the literal string. The rule body is limited to 3,072 characters. The rule builder in the portal supports up to five expressions and only user rules; device rules, `-contains`, precedence control and complex `-any` expressions require the text box.',
            'A rule can target users or devices, never both, and a device rule can only use device attributes. You cannot, for example, build a device group from the department of the device owner. Microsoft 365 groups can contain only users, so device rules always live in security groups.',
          ],
        },
        {
          heading: 'Attribute trust: the person who can edit the attribute owns the group',
          body: [
            'Microsoft\'s own security guidance for dynamic rules is to evaluate who can write each attribute, both in Entra and in the source directory, before using it. Some on-premises Active Directory attributes can be configured with SELF write permission, which means a user could edit their own `department` or `extensionAttribute` and join a group that grants access. An HR connector, a provisioning service principal or a delegated admin who can write `jobTitle` can do the same at scale.',
            'For that reason role-assignable groups cannot use dynamic membership at all (see GRP-03), and dynamic groups should not gate Tier 0 access or Conditional Access exclusions. A safe rule of thumb: use dynamic groups for **birthright** access where a wrong attribute causes inconvenience, not for privileged access where a wrong attribute causes a breach.',
            'Guests and disabled accounts are in scope of any user rule that does not exclude them. `user.objectId -ne null` adds every member and every B2B guest. Guard every employee rule with `user.accountEnabled -eq true` and `user.userType -eq "Member"` unless the group deliberately includes guests. There is an operational reason too: if a dynamic Microsoft 365 group tries to add a guest while the tenant setting blocks guest addition to groups, that error can block processing for that group and other groups in the tenant.',
          ],
        },
        {
          heading: 'Device rules, Autopilot attributes and stale objects',
          body: [
            'Device rules are commonly used for Autopilot profile assignment, Conditional Access and licensing scenarios outside Intune. `devicePhysicalIds` holds Autopilot values such as `[ZTDId]`, `[OrderID]` (the group tag) and `[PurchaseOrderId]`, which are present on the Autopilot device object before the device has ever completed setup. That is why Autopilot targeting rules use `devicePhysicalIds` rather than `deviceOSType`, which describes the running OS.',
            'Two value mismatches cause silent empty groups. `deviceTrustType` uses `AzureAD`, `ServerAD` and `Workplace` (joined, hybrid joined, registered). `deviceOwnership` must be `Company` in a rule even though Intune shows `Corporate`. The `organizationalUnit` attribute is no longer supported and adds nothing, and `systemLabels` is read-only.',
            'For Intune app and policy assignment specifically, Microsoft now recommends **assignment filters** where they meet the need, because filters include or exclude devices within an assigned group without creating more dynamic groups. Stale devices and inactive users stay in scope of dynamic rules, so poor device hygiene (see DEV-03) directly inflates dynamic device groups.',
          ],
        },
        {
          heading: 'Processing states and the pause brake',
          body: [
            'The group Overview shows **Dynamic rule processing status** (Evaluating, Processing, Update complete, Processing error, Update paused, Not started) and **Last membership change**. While the status is Processing error, members from the last successful evaluation stay and no new members are added, so policies scoped to that group stop covering new joiners without anything visibly breaking.',
            '**Pause processing** sets `membershipRuleProcessingState` to `Paused`. It needs at least Groups Administrator; group owners without the role cannot pause. Microsoft suggests pausing nonessential groups before planned large changes (its examples are changes to more than 500 groups or more than 20,000 membership changes) and when processing is delayed. After pausing, wait at least 24 hours, check audit logs are back to baseline, and resume in phases, critical groups first. The published sample scripts resume noncritical collections up to 100 per run.',
            'There is no on-demand "process now" button. Microsoft\'s documented workaround is to edit the rule and add whitespace, which triggers a fresh evaluation of that group. Do not use it on hundreds of groups at once, because each one adds work to the same tenant queue.',
          ],
        },
        {
          heading: 'MemberOf: the old preview ended, MemberOf Next replaced it',
          body: [
            'The earlier `memberOf` preview could slow dynamic processing for the whole tenant and ended on 3 November 2026. **MemberOf Next** keeps the same syntax (`user.memberOf -any (group.objectId -in [...])`) but runs on separate processing at **Standard priority**, updating on a Microsoft-managed schedule twice a day. It needs Microsoft Entra ID Governance licences, allows up to 1,000 such groups and administrative units per tenant (shared with Transitive Reports To), up to 50 source groups per rule, and can now be combined with other expressions.',
            'Source groups must have assigned membership and only their direct members are included, so nesting does not flow through. Validate Rules cannot test these rules. Because membership can be up to half a day stale, Microsoft says not to rely on Standard priority groups when access must be granted or removed immediately, such as revoking a leaver.',
          ],
        },
        {
          heading: 'Testing before you trust a rule',
          body: [
            'The **Validate Rules** tab evaluates up to 20 chosen users or devices against a rule and shows, per expression, why each object would or would not be a member. Pick deliberately: one person who must match, one disabled leaver, one guest, one person with a null attribute and one edge case such as a contractor. Graph also exposes an evaluate-dynamic-membership action (`Test-MgBetaGroupDynamicMembership`) for scripted checks.',
            'A deleted and restored dynamic group is treated as a new group and repopulated from the rule, which can take time. If the group drives licences or policy, restoring it is not instant recovery.',
          ],
        },
      ],
      keyFacts: {
        title: 'Dynamic Membership Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Dynamic membership groups per tenant', '15,000', 'Count includes MemberOf Next groups; sprawl slows everyone'],
          ['Maximum rule length', '3,072 characters', 'Use `-in` arrays rather than long `-or` chains'],
          ['Rule builder', 'Up to 5 expressions, user rules only', 'Device rules must be written in the text box'],
          ['Validate Rules', 'Up to 20 users or devices at a time', 'Test a match, a guest, a disabled user and a null'],
          ['Typical processing time', 'A few hours; can exceed 24 hours', 'Do not depend on it for urgent revocation'],
          ['Pause guidance', 'Before changes to more than 500 groups or more than 20,000 memberships; wait at least 24 hours before resuming', 'The emergency brake for bulk HR or device changes'],
          ['MemberOf Next limits', '1,000 groups per tenant, 50 source groups per rule, updates twice daily', 'Governance licence; never for time-critical access'],
          ['Licence for dynamic user groups', 'Entra ID P1 per unique user member (possessed, not assigned)', 'Device-only dynamic groups need no licence'],
        ],
      },
      licensing: [
        '**Entra ID P1** (or Intune for Education) for each unique user who is a member of one or more dynamic groups. Licences must exist in the tenant but do not have to be assigned to each user. Dynamic device groups need no licence.',
        '**Microsoft Entra ID Governance** for MemberOf Next and Transitive Reports To, counted for each unique member and each admin who configures those groups.',
        '**Groups Administrator**: create and edit dynamic groups and pause or resume processing. **User Administrator** can also manage them. **Intune Administrator** can manage dynamic security groups but not Microsoft 365 groups.',
        '**Privileged Role Administrator** is needed to pause dynamic administrative units with the published scripts.',
      ],
      signals: [
        { source: 'Group Overview (Dynamic rule processing status, Last membership change)', tells: 'Whether the group is current, paused or in Processing error, and when membership last moved.' },
        { source: '`AuditLogs` (Category `GroupManagement`)', tells: 'Rule edits (`Update group` with the changed `membershipRule`), and bulk `Add member to group` / `Remove member from group` events that show the size and timing of a membership swing.' },
        { source: 'Validate Rules tab / evaluateDynamicMembership', tells: 'Per-expression true/false for a specific user or device, which pinpoints the clause that excludes them.' },
        { source: 'User and device attribute history (`AuditLogs` `Update user`, `AADProvisioningLogs`)', tells: 'Which connector or admin changed the attribute that moved someone in or out of the group.' },
        { source: 'Tenant banner above All groups', tells: 'Appears when pending dynamic updates for the whole tenant have not been processed for more than 24 hours.' },
        { source: 'Downstream consumers (licence errors, Intune assignment status, CA sign-in results)', tells: 'The business impact of a membership change, usually noticed before the group itself is checked.' },
      ],
      misconceptions: [
        { myth: 'A dynamic group updates within minutes, so it is safe for leaver revocation.', reality: 'Processing is queued per tenant and can exceed 24 hours. Disable the account and revoke sessions for leavers; let the group catch up.' },
        { myth: 'Editing a rule removes everyone and re-adds them, so licences flap.', reality: 'Only members who no longer match are removed. Users who match both rules keep their licence and role assignments.' },
        { myth: '`user.objectId -ne null` means all employees.', reality: 'It also includes every B2B guest and disabled account. Add `userType` and `accountEnabled` guards.' },
        { myth: 'memberOf rules still cannot be combined with other conditions.', reality: 'That was the old preview, which ended on 3 November 2026. MemberOf Next can be combined, but needs ID Governance and updates only twice a day.' },
        { myth: 'Pausing a group freezes its members and the pause is risk free.', reality: 'Members are frozen, which also means joiners get nothing. Resume after at least 24 hours and in phases, critical groups first.' },
      ],
      references: [LEARN.dynRules, LEARN.dynProcessing, LEARN.dynCreate, LEARN.dynAdvanced, LEARN.dynValidate, LEARN.groupsTroubleshoot, LEARN.dynPause],
    },
    enterpriseScenarios: [
      {
        title: 'Replacing 300 ticket-maintained groups with HR-driven dynamic groups',
        situation:
          'A 6,000 person retail and logistics company maintains about 300 assigned security groups by service desk ticket: app access, Intune rings and licence groups. Joiners wait two to five days for access and leavers often keep group membership for weeks. HR data flows from the HR system into on-premises AD and then to Entra through Entra Connect. HR data quality is mixed: about 4 percent of users have an empty `department`.',
        objective:
          'Convert birthright groups to dynamic rules driven by trustworthy attributes, cut joiner time to access to under one business day, and never grant privileged access by attribute.',
        planning: {
          scope: 'In scope: department and location based app groups, licence base groups (GRP-02), Intune pilot and broad rings. Out of scope: any group used for Entra roles, Conditional Access exclusions or Azure Owner rights (they stay assigned and role-assignable, see GRP-03), and groups whose membership is a business decision rather than an attribute (project teams).',
          stakeholders: [
            'Identity lead: owns rule design standards and approves every production rule.',
            'HR systems owner: guarantees which attributes are authoritative and fixes the 4 percent with empty department before go-live.',
            'AD team: confirms which synced attributes have SELF write or broad delegated write and removes it for rule attributes.',
            'Endpoint team: owns device rules and the move of Intune targeting to assignment filters where possible.',
            'Service desk: stops manual membership tickets for converted groups and routes "missing access" tickets to an attribute check.',
          ],
          prerequisites: [
            'Entra ID P1 count covers all users who will be in any dynamic group.',
            'Attribute write audit completed for `department`, `physicalDeliveryOfficeName`, the attribute that holds employee type, and any `extensionAttribute` used.',
            'A rule standard: every employee rule wrapped as `(user.accountEnabled -eq true) -and (user.userType -eq "Member") -and (...)`.',
            'A baseline export of current assigned membership for every group to be converted, so the new rule can be diffed.',
          ],
          pilot: 'Ten low-impact app groups, two weeks. For each, create the dynamic group in parallel next to the assigned one (not a conversion), wait for processing to complete, and diff membership. Evidence: number of users only in the old group (usually stale or manual exceptions), number only in the new group (usually missing tickets or bad HR data), and Validate Rules output for a guest, a disabled user and a null-department user.',
          rollout: [
            'Phase 1: fix HR data gaps found in the pilot diff and lock down attribute write permissions.',
            'Phase 2: create dynamic twins for the remaining app groups in batches of 25, each batch diffed before switching assignments.',
            'Phase 3: point app assignments and licence assignments at the dynamic twin, keeping the assigned group in place but unused for 14 days.',
            'Phase 4: Intune rings moved to dynamic device groups or assignment filters; Autopilot groups use `devicePhysicalIds`.',
            'Phase 5: delete the old assigned groups after 14 quiet days and update the service desk knowledge base.',
          ],
          rollback: 'Because the old assigned groups are kept for 14 days, rollback is re-pointing the app or licence assignment back to the old group, which takes minutes. For licence groups, add the old group back before removing the dynamic one so users never sit unlicensed.',
          monitoring: [
            'Daily: dynamic groups not in `Update complete` (target zero for more than 24 hours).',
            'AuditLogs: alert when more than 500 `Remove member from group` events for one group occur within one hour, which signals an attribute mistake.',
            'Weekly: count of users with null values in rule attributes, trending to zero.',
          ],
          risks: [
            { risk: 'An HR import blanks `department` for a whole division, removing access.', mitigation: 'Bulk HR change runbook includes pausing affected groups first (see the next scenario) and the removal-rate alert.' },
            { risk: 'A self-editable AD attribute lets users join a group.', mitigation: 'Attribute write audit is a prerequisite; rules only use attributes the HR connector alone can write.' },
            { risk: 'Rule precedence error lets guests in.', mitigation: 'Peer review of every rule and a Validate Rules test with a guest before switching assignments.' },
            { risk: 'Processing delay is mistaken for a broken rule and admins repeatedly edit rules.', mitigation: 'Service desk checks processing status first; whitespace re-evaluation only by the identity team.' },
          ],
        },
        successCriteria: [
          'Joiner time to birthright access under one business day for 95 percent of hires.',
          'Zero manual membership tickets for converted groups after phase 5.',
          'No dynamic group grants an Entra role, a CA exclusion or Azure Owner.',
          'Membership diff between old and new groups explained for every difference before cutover.',
        ],
      },
      {
        title: 'HR re-organisation import strips access from 9,000 users mid-morning',
        situation:
          'At 09:10 an HR re-organisation import renames departments (for example "Ops" to "Operations"). By 10:30 the service desk has 180 tickets: users have lost access to line-of-business apps, and some report Teams and mailbox warnings. Dozens of dynamic groups use `user.department -in [...]` with the old names, and two licence groups are dynamic.',
        objective:
          'Stop further damage, determine exactly which groups and users were affected, restore access safely, and change the process so the next re-organisation does not repeat it.',
        planning: {
          scope: 'All dynamic groups that reference `department`, prioritised by what they grant: licences first, then CA-scoped groups, then app access. Static groups and role-assignable groups are unaffected and out of scope.',
          stakeholders: [
            'Identity on-call engineer: pauses processing and leads the investigation.',
            'HR systems owner: confirms the intended new values and whether the import can be reversed.',
            'Messaging team: watches for mailboxes affected by licence loss.',
            'Incident manager: communications to users and leadership.',
            'Service desk: tags tickets to the incident instead of fixing users one by one.',
          ],
          prerequisites: [
            'Groups Administrator available through PIM.',
            'Microsoft\'s pause-specific and resume sample scripts staged and tested in a lab.',
            'Audit logs streamed to Log Analytics (see AUD-01) so membership changes can be queried at scale.',
          ],
          pilot: 'Not applicable for a live incident. After the incident, rehearse the same import in a test tenant with paused groups to prove the new runbook.',
          rollout: [
            'Contain (first 15 minutes): pause every dynamic group whose rule contains `department`, starting with the licence groups.',
            'Assess (15 to 60 minutes): quantify removals per group from AuditLogs and identify which old values map to which new values.',
            'Fix the data or the rules: either HR reverts the import, or the rules are updated with the new values (add new values first, remove old ones later).',
            'Resume in phases: licence and CA groups first, after the rule or data fix is confirmed with Validate Rules; noncritical groups in batches.',
            'Recover users: confirm licence reassignment and mailbox reconnection; reprocess any licence errors (GRP-02).',
          ],
          rollback: 'Pausing is itself the rollback brake and is reversible at any time. If a rule change made things worse, restore the previous rule text from the `Update group` audit event, which records the old and new values.',
          monitoring: [
            'AuditLogs: hourly count of `Remove member from group` per dynamic group compared with the 30-day hourly average; more than 10 times the average triggers a page.',
            'Group processing status for all resumed groups until each shows `Update complete`.',
            'Exchange: users in the delicensed state (with Delicensing Resiliency, `Get-PendingDelicenseUser`) trending to zero.',
          ],
          risks: [
            { risk: 'Resuming everything at once floods the tenant queue and delays the critical groups.', mitigation: 'Resume critical groups first; Microsoft recommends waiting at least 24 hours after a mass pause and resuming in phases.' },
            { risk: 'Mailbox access is cut for users who lost an Exchange licence.', mitigation: 'Exchange keeps the data for 30 days after licence removal; restoring the licence reconnects it. Prioritise licence groups.' },
            { risk: 'Engineers edit rules while groups are paused and the edits are saved unchecked.', mitigation: 'Validate the new rule on a test group before applying it to a paused production group.' },
          ],
        },
        investigation: [
          {
            question: 'Is this a rule problem, a data problem, or processing delay?',
            check: 'Open three affected users: compare their current `department` with the values in the rule; check group processing status.',
            interpretation: 'If the attribute value changed to something not in the rule, it is a data or rule mismatch. If the values match and the status is Evaluating, it is processing delay.',
          },
          {
            question: 'Which groups lost members, and how many?',
            check: 'AuditLogs, `Remove member from group` since 09:00, summarised by target group.',
            interpretation: 'Groups with thousands of removals are the blast radius. Groups with normal volume can stay unpaused.',
          },
          {
            question: 'Which actor changed the attribute?',
            check: 'AuditLogs `Update user` or `AADProvisioningLogs` for affected users: initiator and modified properties.',
            interpretation: 'The HR connector account confirms the import. Any other actor (an admin, an unknown app) turns this into a security investigation.',
          },
          {
            question: 'Did licence groups remove product licences?',
            check: 'Microsoft 365 admin center product Errors & issues, and user licence assignment paths for a sample of affected users.',
            interpretation: 'If the inherited licence is gone and no direct licence exists, the user lost the service; restore that group first.',
          },
          {
            question: 'Are the new values final and complete?',
            check: 'HR owner provides the old-to-new value map; test the updated rule with Validate Rules against 20 users from different old departments.',
            interpretation: 'Every test user who should match must show true before the group is resumed.',
          },
          {
            question: 'Has the group caught up after resume?',
            check: 'Processing status `Update complete` and member count back to the pre-incident baseline.',
            interpretation: 'If counts stay low after 24 hours, check for a Processing error banner or remaining null values.',
          },
        ],
        decision: {
          title: 'Response Decision Matrix',
          headers: ['Evidence', 'Decision', 'Action'],
          rows: [
            ['Import was wrong and HR can revert within hours', 'Revert the data', 'Keep groups paused, HR reverts, resume critical groups once attributes are back.'],
            ['Import is correct (planned re-organisation), rules use old names', 'Update the rules', 'Add new values alongside old ones, validate, resume; remove old values after a week.'],
            ['Removals are within normal range for a group', 'No action', 'Leave unpaused and monitor.'],
            ['Attribute changed by an unexpected actor', 'Security incident', 'Keep groups paused, preserve logs, involve SOC, review connector credentials.'],
            ['Licence group affected', 'Highest priority', 'Fix and resume first, then reprocess licence errors and confirm mailbox access.'],
          ],
        },
        successCriteria: [
          'Further removals stopped within 15 minutes of detection.',
          'All affected users have access restored within one business day.',
          'Every re-organisation import from now on follows a runbook that pauses affected groups first and resumes in phases.',
          'No mailbox data lost.',
        ],
      },
    ],
  },

  // ===================================================================== GRP-02
  'GRP-02': {
    theory: {
      summary:
        'Group-based licensing (GBL) turns a group into a licence **policy**: assign a product, with chosen service plans switched on or off, to a group, and Entra keeps every member\'s licence state in line with it in the background. A user can hold the same product through several paths at once (direct and one or more groups), and each path is tracked separately. Because the work is asynchronous, failures do not appear at assignment time; they are written to the user object and surface later as errors such as not enough licences, conflicting service plans or missing dependencies. The safe operating model is therefore: **add before remove** when moving users, monitor the error view continuously, and treat any licence removal for an Exchange user as a mailbox event.',
      concepts: [
        {
          heading: 'Where GBL lives now and how it processes',
          body: [
            'Group-based licensing is a Microsoft Entra feature, but assignment and unassignment are managed in the **Microsoft 365 admin center** (Billing, Licenses) or through Graph (`Set-MgGroupLicense`). Security groups, mail-enabled groups and Microsoft 365 groups can carry licences.',
            'Assigning or changing a product on a group starts background processing for every member. In large groups (Microsoft\'s example is 100,000 users) or under high load, processing of the group change, or of membership changes on licensed groups, can take a long time. Unlike a direct assignment, which fails immediately and visibly, a group assignment records failures on each affected user and shows them later in the product\'s **Errors & issues** view.',
          ],
        },
        {
          heading: 'Assignment paths: direct and inherited side by side',
          body: [
            'Each licence on a user records how it got there. A direct assignment has no source group; an inherited assignment references the group that granted it (in Graph, `licenseAssignmentStates` with `assignedByGroup`). A user can hold the same product directly and through one or more groups at the same time, which is exactly the state you want during a migration: the user keeps the service while you remove the redundant direct path.',
            'Microsoft\'s PowerShell examples include a script that removes direct licences only for users who already inherit the same licence from a group, with an important caveat: PowerShell cannot show which service plans are enabled by an inherited licence versus a direct one, so before removing a direct licence confirm it does not enable more services than the group licence. A direct E5 with Teams Phone enabled, replaced by a group E5 with Teams Phone disabled, is a service loss even though the product name is identical.',
          ],
        },
        {
          heading: 'Moving users between licensed groups: order of operations',
          body: [
            'When a user is moved from one licensed group to another, Microsoft\'s guidance is: add the user to the destination group, confirm the new licence is applied on the user\'s Licenses page, and only then remove them from the source group. Removing first leaves the user unlicensed until processing of the new group finishes, which in a large tenant or under load can take longer than expected.',
            'For Exchange Online that gap matters. When an Exchange licence is removed from a regular mailbox with no hold, the mailbox is disconnected and mail access stops; the data is kept for 30 days and reconnects if a licence is reassigned in that window. With the Exchange Online Delicensing Resiliency feature enabled, an additional 30-day delay protects against accidental mass delicensing. Either way, a brief unlicensed gap is an outage, not data loss, but a mass mistake left unnoticed for 30 days is data loss.',
          ],
        },
        {
          heading: 'Error states and what each one really means',
          body: [
            'The errors Microsoft documents map to distinct root causes. **Not enough licences**: the product has no free units, so members beyond the available count fail; buy more, remove unused direct assignments or free licences elsewhere. **Conflicting service plans**: a plan in one product conflicts with a plan the user already has from another product, such as Exchange Online Plan 1 from E1 and Plan 2 from E3 (PowerShell reports `MutuallyExclusiveViolation`); disable one plan or remove the redundant licence. **Other products depend on this licence**: removing a prerequisite plan would break an add-on the user still has, for example Audio Conferencing depending on Skype for Business.',
            '**Usage location isn\'t allowed**: some services are not available in some countries. If a user has no usage location, group-based licensing uses the tenant location, so a missing value does not by itself block assignment; the error appears when the location is not allowed for a service. **Duplicate proxy addresses** block Exchange licensing until the duplicate is fixed and the user reprocessed. `LicenseAssignmentAttributeConcurrencyException` in audit logs happens when several groups assign the same licence at once and resolves itself.',
            'One subtle rule: if a group carries several products and one product fails for a user (not enough licences, a conflict or a dependency), the other products in that group might not be assigned to that user either. This is a strong argument for one product per licence group, plus add-ons in their own groups.',
          ],
        },
        {
          heading: 'Group design: flat, layered and dependency-aware',
          body: [
            'GBL does not support nested groups. If a licensed group contains another group, only the first-level user members get licences. Use flat groups, dynamic groups (see GRP-01), or assign the product to each departmental group directly.',
            'Add-on products that require a prerequisite plan fail if the add-on is assigned alone. Microsoft\'s documented pattern is to assign the prerequisite and the add-on in the same group, for example a base product with only the needed plan enabled together with the add-on, so users who already have the full suite elsewhere do not consume an extra suite licence.',
            'Deleting a licensed group first requires removing its licences. During that removal, if a user has a direct licence that depends on a plan inherited from the group, Entra might convert the inherited licence into a direct assignment so the dependent service keeps working. After cleaning up a licensed group, check affected users for unexpected direct assignments.',
          ],
        },
        {
          heading: 'Reprocessing and capacity planning',
          body: [
            'After fixing the cause of an error (buying licences, fixing a proxy address, changing a plan), use **Reprocess** on the group or user. The admin center reprocesses up to 20 users at a time and assigns licences to at most 20 groups at a time; Graph or PowerShell (`Invoke-MgLicenseUser`) is the scalable path.',
            'Capacity is the most common production failure. A licence group backed by a dynamic rule grows automatically, so a hiring wave or an attribute mistake can consume the remaining units and start failing new joiners. Monitor available units per product and alert before they reach zero.',
          ],
        },
      ],
      keyFacts: {
        title: 'Group-Based Licensing Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Where assignments are managed', 'Microsoft 365 admin center (Billing, Licenses) or Graph', 'The old Entra group Licenses blade is not where this is done any more'],
          ['Nested groups', 'Not supported; only first-level members get licences', 'Nesting a department group inside a licence group licenses nobody in it'],
          ['Admin center batch limits', 'Assign to max 20 groups at a time; Reprocess max 20 users at a time', 'Use Graph for bulk reprocessing'],
          ['Missing usage location', 'Group-based licensing uses the tenant location', 'Wrong for multi-country tenants; set it at user creation'],
          ['Exchange licence removed (no hold)', 'Mailbox disconnected; data kept 30 days', 'Reassign within 30 days to reconnect'],
          ['Delicensing Resiliency (opt-in)', 'Extra 30-day delay before Exchange removal takes effect', 'About 60 days total before data loss'],
          ['Least privilege to assign', 'License Administrator (also Groups or User Administrator)', 'Separate licence duty from user admin'],
        ],
      },
      licensing: [
        'Group-based licensing only distributes units you own: the products must be purchased in sufficient quantity, and a dynamic licence group additionally needs Entra ID P1 coverage for its members (see GRP-01).',
        '**License Administrator**: assign and reprocess licences without broader user rights. **Groups Administrator** or **User Administrator** can also assign. Group membership changes need rights on the group itself.',
        'Exchange holds and retention policies need the relevant Purview licensing; they decide whether a delicensed mailbox is preserved.',
      ],
      signals: [
        { source: 'Microsoft 365 admin center product page (Errors & issues)', tells: 'Every user with a failed group assignment for that product and the error type.' },
        { source: 'User `licenseAssignmentStates` (Graph)', tells: 'Each assignment path per SKU, the source group (`assignedByGroup`), `state` and `error`.' },
        { source: '`AuditLogs` (licence and group management events)', tells: 'Who changed a group\'s licence or plans, and when users were added to or removed from licensed groups.' },
        { source: 'Subscribed SKUs (`Get-MgSubscribedSku`)', tells: 'Prepaid versus consumed units per product, for capacity alerts.' },
        { source: 'Exchange Online (`Get-PendingDelicenseUser`, mailbox state)', tells: 'Which mailboxes are in a delicensed grace period after licence loss.' },
        { source: 'Dynamic group processing status (GRP-01)', tells: 'Whether a licence change is waiting on membership processing rather than licence processing.' },
      ],
      misconceptions: [
        { myth: 'Removing a user from a licence group for two minutes deletes their mailbox.', reality: 'Mail access stops immediately, but the data is kept for 30 days and reconnects when a licence is reassigned. It is an outage risk, and a data risk only if unnoticed.' },
        { myth: 'A missing usage location always causes a licence error.', reality: 'Group-based licensing uses the tenant location when a user has none. The error is about locations where a service is not allowed.' },
        { myth: 'Nesting groups inside a licence group licenses everyone in them.', reality: 'Only direct members of the licensed group get licences.' },
        { myth: 'If direct and group licences show the same product name, removing the direct one is always safe.', reality: 'The direct licence may enable plans the group licence disables. Compare enabled plans first.' },
        { myth: 'Errors show up when you assign the licence to the group.', reality: 'Group assignment is asynchronous; errors are recorded on users later. You need ongoing monitoring.' },
      ],
      references: [LEARN.gbl, LEARN.gblPs, LEARN.servicePlans, LEARN.mailboxDelete, LEARN.delicensing],
    },
    enterpriseScenarios: [
      {
        title: 'Migrating 8,000 users from direct licences to layered group-based licensing',
        situation:
          'An 8,000 person financial services company has assigned Microsoft 365 E5 and several add-ons directly for years. Service plans were switched on and off per user by tickets, so two users with "E5" may have different plans enabled. The aim is to move to a base licence group per role plus add-on groups, without any user losing a service.',
        objective:
          'Every licence inherited from a group, no direct assignments except documented exceptions, and zero service loss during cutover.',
        planning: {
          scope: 'In scope: all member users with E5 and the main add-ons. Out of scope for this project: shared mailboxes, resource accounts and service accounts (reviewed separately), guest users, and any user on litigation hold until legal confirms the plan.',
          stakeholders: [
            'Licensing owner (finance and IT): approves the role bundles and capacity.',
            'Identity team: builds the licence groups and dynamic rules (GRP-01).',
            'Messaging team: confirms Exchange plans and holds; enables Delicensing Resiliency as a safety net before the project.',
            'Teams voice team: owns phone system plans that differ between users.',
            'Service desk: aware of the cutover waves and the escalation path for "lost a feature" tickets.',
          ],
          prerequisites: [
            'Export of every user\'s enabled and disabled service plans per SKU, grouped into distinct plan combinations.',
            'Role bundles agreed: each distinct combination is either mapped to a bundle or flagged as an exception.',
            'Usage location set correctly for every user (do not rely on the tenant location for a multi-country workforce).',
            'Duplicate proxy addresses resolved; they block Exchange licensing.',
            'Free units checked against prepaid and consumed counts before each wave, especially for new add-on groups.',
          ],
          pilot: 'IT department, about 150 users, two weeks. Add them to the target groups, wait for every user to show the inherited assignment as active with no error, compare enabled plans per user before and after, then remove direct licences with the script that only removes a direct SKU when an active inherited copy exists. Evidence: plan diff per user (target zero unintended losses), error count, consumed units before and after, and any service desk tickets.',
          rollout: [
            'Wave 1: pilot (IT).',
            'Wave 2: users whose direct plans exactly match a bundle, by department, 1,000 users per wave.',
            'Wave 3: users with extra plans: either add them to an add-on group or record an approved exception before touching direct licences.',
            'Wave 4: remove direct assignments in batches, 24 hours after each batch is verified.',
            'Wave 5: block direct assignment in the service desk process; all new joiners licensed only through groups.',
          ],
          rollback: 'Before removing direct licences, rollback is simply removing users from the new groups (the direct path still applies). After removal, re-add the direct licence with the exact plans from the pre-project export; Exchange data is safe for 30 days (longer with Delicensing Resiliency), so speed matters for mail access, not data.',
          monitoring: [
            'Daily: count of users with any group licence error, by error type; target zero by the end of each wave.',
            'Daily: available units per product; alert below 2 percent.',
            'After each removal batch: users whose enabled plan set shrank compared with the pre-project export (target zero).',
          ],
          risks: [
            { risk: 'Direct licence removed before the inherited one is active.', mitigation: 'Removal script checks for an active inherited copy of the same SKU per user.' },
            { risk: 'Group licence enables fewer plans than the user\'s direct licence.', mitigation: 'Plan diff in prerequisites; extra plans handled by add-on groups or exceptions before removal.' },
            { risk: 'A multi-product group fails all products for a user because one add-on is short of units.', mitigation: 'One product per group; add-ons in separate groups.' },
            { risk: 'Exchange conflicts between plan levels.', mitigation: 'Bundles disable the lower Exchange plan where users receive two products.' },
          ],
        },
        successCriteria: [
          'More than 99 percent of licences inherited from groups; remaining direct licences documented.',
          'Zero users with an unintended reduction in enabled service plans.',
          'Group licence error count at zero at project close and alerted on afterwards.',
          'New joiners licensed by group membership within one business day.',
        ],
      },
      {
        title: 'Monday morning: 220 new joiners in licence errors and 15 mailboxes unreachable',
        situation:
          'After a weekend intake of graduates and a contractor conversion, 220 users show licence errors on the E3 product and 15 existing staff report that Outlook says their mailbox cannot be found. The licence groups are dynamic and grew over the weekend. Someone also "tidied" a licence group on Friday.',
        objective:
          'Restore mail access for the 15 staff first, license the joiners, and prevent the same capacity failure next intake.',
        planning: {
          scope: 'The E3 licence groups and their members. Other products are checked only if the error view shows them.',
          stakeholders: [
            'Identity on-call engineer: investigation and fixes.',
            'Licensing owner: approves buying units or reclaiming them.',
            'Messaging team: confirms mailbox state for the 15 staff.',
            'HR onboarding: told when joiners will have access.',
          ],
          prerequisites: [
            'License Administrator role through PIM.',
            'Access to the Microsoft 365 admin center product Errors & issues view and Graph PowerShell.',
          ],
          pilot: 'Not applicable for an incident. Afterwards, rehearse the capacity alert in a test tenant.',
          rollout: [
            'Triage the 15 staff: confirm whether they lost their licence and why.',
            'Restore their licence path (re-add to the correct group or assign directly as a temporary measure).',
            'Free or buy units for the joiners, then reprocess the group.',
            'Fix the root cause in group design and monitoring.',
          ],
          rollback: 'Any temporary direct licence given to the 15 staff is removed only after their inherited licence is active again, following the add-before-remove order.',
          monitoring: [
            'Available E3 units, alert at 2 percent free and page at zero.',
            'Errors & issues count for E3 checked hourly until zero.',
          ],
          risks: [
            { risk: 'Reclaiming licences from "inactive" users who are actually on leave.', mitigation: 'Only reclaim from disabled accounts that HR confirms as leavers, with mailboxes on hold or converted first.' },
            { risk: 'Fixing joiners first while staff mailboxes stay disconnected.', mitigation: 'Existing staff mail access is restored first; it is the bigger business impact.' },
            { risk: 'A temporary direct licence for the 15 staff is forgotten and becomes permanent.', mitigation: 'Each temporary assignment is logged on the incident with a removal date and removed after the inherited path is active.' },
          ],
        },
        investigation: [
          {
            question: 'Which error does each affected user have?',
            check: 'E3 product page, Errors & issues; export the list and group by error type.',
            interpretation: 'Not enough licences on joiners means capacity. Any other error type needs its own fix.',
          },
          {
            question: 'Why did the 15 existing staff lose their licence?',
            check: 'Their `licenseAssignmentStates` and AuditLogs for group membership and group licence changes since Friday.',
            interpretation: 'If they were removed from the licence group (or the group\'s rule changed), their only path disappeared. If a plan was disabled on the group, the product remains but Exchange may be off.',
          },
          {
            question: 'Was the Friday "tidy-up" a plan change or a membership change?',
            check: 'AuditLogs for changes to the group\'s assigned licences (disabled plans) and to its membership rule.',
            interpretation: 'Disabling Exchange Online on the group disconnects the mailbox of every member who has no other licence path, so that is the likely cause for mailbox errors.',
          },
          {
            question: 'Are the mailboxes recoverable?',
            check: 'Exchange mailbox state for the 15 users; with Delicensing Resiliency, `Get-PendingDelicenseUser`.',
            interpretation: 'Within 30 days of licence removal the mailbox reconnects when Exchange is licensed again. No restore job is needed.',
          },
          {
            question: 'Why did capacity run out?',
            check: 'Prepaid versus consumed units, and membership growth of the dynamic licence groups.',
            interpretation: 'Growth from legitimate joiners means buy units. Growth from disabled or guest accounts in the group means the rule is missing guard clauses (GRP-01).',
          },
          {
            question: 'Did everything clear after the fix?',
            check: 'Reprocess the group (or users through Graph) and recheck Errors & issues.',
            interpretation: 'Any user still in error has a different root cause, such as a duplicate proxy address.',
          },
        ],
        decision: {
          title: 'Licence Error Decision Matrix',
          headers: ['Evidence', 'Root cause', 'Action'],
          rows: [
            ['Not enough licences, consumed equals prepaid', 'Capacity', 'Reclaim from confirmed leavers or buy units, then reprocess.'],
            ['Licence group contains disabled users or guests', 'Rule design', 'Add `accountEnabled` and `userType` guards; units free up as they drop out.'],
            ['Conflicting service plans (Exchange Plan 1 and Plan 2)', 'Overlapping products', 'Disable the lower plan in one product or remove the redundant licence.'],
            ['Group plan change disabled Exchange', 'Configuration change', 'Re-enable the plan on the group; mailboxes reconnect within the 30-day window.'],
            ['Duplicate proxy address', 'Directory data', 'Fix the duplicate, then reprocess the user.'],
          ],
        },
        successCriteria: [
          'Mail access restored for the 15 staff within two hours.',
          'All joiners licensed the same day.',
          'Capacity alert in place so the next intake is licensed before day one.',
          'Licence group changes require a peer-reviewed change record.',
        ],
      },
    ],
  },

  // ===================================================================== GRP-03
  'GRP-03': {
    theory: {
      summary:
        'Whoever can change a group\'s membership effectively holds every permission the group grants. For an ordinary security group, that is a long list: owners, Groups Administrators, User Administrators and other roles that manage groups. A **role-assignable group** (`isAssignableToRole = true`) narrows that list to Privileged Role Administrators (and Global Administrators) plus any owners you add, and also protects members\' credentials from lower-tier admins. The property can only be set when the group is created, it can never be removed, the group cannot be dynamic or contain other groups, and a tenant can have at most 500 of them. Use them for anything that would let a lower-tier admin escalate: Entra role assignments, PIM for Groups that elevate into roles, and groups excluded from Conditional Access.',
      concepts: [
        {
          heading: 'The escalation problem role-assignable groups solve',
          body: [
            'Microsoft\'s own example: a group named for User Administrators is assigned the User Administrator role. An Exchange administrator who can modify groups could add themselves to it and become a User Administrator. The same logic applies far beyond directory roles. If a standard group is excluded from an MFA Conditional Access policy, anyone who can edit that group can switch MFA off for any account, including their own.',
            'Role-assignable groups break that chain. Only groups created with the property set can receive Entra role assignments, and their membership is managed by Privileged Role Administrators by default, or by owners you deliberately delegate. In Microsoft Graph, managing the membership of a role-assignable group needs `RoleManagement.ReadWrite.Directory`; `Group.ReadWrite.All` does not work, which also stops a broadly permissioned automation app from editing them.',
          ],
        },
        {
          heading: 'Credential protection for members and owners',
          body: [
            'To prevent escalation through password resets, changing credentials, resetting MFA or modifying sensitive attributes of a **member or owner** of a role-assignable group requires at least **Privileged Authentication Administrator**. A Helpdesk Administrator or User Administrator can no longer reset that person, even if the group currently grants nothing.',
            'This has a practical side effect. If you put ordinary staff into a role-assignable group, for example a travel exception group excluded from a location policy, your service desk loses the ability to reset their passwords while they are members. That is the protection working, but it surprises service desks. Keep such groups small, time-bound (PIM for Groups, see PIM-02) and documented.',
          ],
        },
        {
          heading: 'Restrictions and why each exists',
          body: [
            'The property can be set only when the group is created and is immutable; an existing group cannot be converted and a role-assignable group cannot be turned back. Creating one needs at least Privileged Role Administrator. The group can be a security group or a Microsoft 365 group.',
            'Membership must be **Assigned**: automated population of a dynamic group could add an unwanted account and assign it a role. **Nesting is not supported**: a group cannot be a member of a role-assignable group, which keeps the effective membership visible in one place. Roles cannot be assigned to on-premises synced groups, so an on-premises compromise cannot flow into an Entra role through group sync.',
            'There is a hard limit of **500 role-assignable groups per tenant**. That is plenty for role and CA exclusion groups, but not for using them as general Azure RBAC or app groups. Reserve the quota for groups that need the protection.',
          ],
        },
        {
          heading: 'Owners: the delegated back door',
          body: [
            'By default Privileged Role Administrators manage membership. You can delegate management by adding **owners**, and an owner can add anyone, including themselves. An owner of a role-assignable group that holds Global Administrator is effectively a Global Administrator. Owners are also part of the protected population for credential resets.',
            'Keep owners empty or limited to a small set of privileged admins, and if owners are needed, govern ownership itself through PIM for Groups so it is time-bound and approved. Review owners as part of every privileged access review.',
          ],
        },
        {
          heading: 'Role-assignable groups and PIM',
          body: [
            'A role-assignable group can be made **eligible** for a role through PIM, so members activate the role for a fixed time instead of holding it permanently. Microsoft recommends requiring approval for eligible member assignments used to elevate into roles: without approval, a less privileged admin who can reset a member\'s credentials could activate the role on their behalf. That is another reason the group must be role-assignable, because only Privileged Authentication Administrators can reset its members.',
            'Since January 2023 PIM for Groups no longer requires groups to be role-assignable, so it can also govern standard groups, for example for Azure resource access, without consuming the 500 quota. Microsoft still recommends considering a role-assignable group whenever the group gives access to sensitive resources, because of the extra protections. The decision is about who can edit membership: if the answer must exclude Groups Administrators, the group needs to be role-assignable or placed in a restricted management administrative unit. Note that PIM does not support groups in restricted management administrative units, and dynamic or on-premises synced groups cannot be managed by PIM for Groups.',
          ],
        },
        {
          heading: 'Delete, restore and known issues',
          body: [
            'A deleted role-assignable group is soft-deleted and can be restored within 30 days, and its owners can restore it. Because a restore can bring privileged access back, include role-assignable groups in your deleted-object monitoring.',
            'Microsoft lists known issues that affect operations: in the new Exchange admin center, members who receive an admin role through a role-assignable group cannot access Rules, Organization or Public Folders (assign that role directly instead), and the classic Azure Information Protection portal does not recognise role membership through groups.',
          ],
        },
      ],
      keyFacts: {
        title: 'Role-Assignable Group Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Maximum per tenant', '500', 'Reserve for role, PIM elevation and CA exclusion groups'],
          ['When the property can be set', 'Only at creation; immutable', 'Plan the group type before creating it'],
          ['Role needed to create', 'At least Privileged Role Administrator', 'Groups Administrators cannot create them'],
          ['Membership type', 'Assigned only; no dynamic, no nested groups', 'Effective membership is always visible and deliberate'],
          ['Resetting a member\'s or owner\'s credentials', 'At least Privileged Authentication Administrator', 'Helpdesk and User Administrators are blocked'],
          ['Graph permission to manage membership', '`RoleManagement.ReadWrite.Directory`', '`Group.ReadWrite.All` is not enough'],
          ['Delete behaviour', 'Soft-deleted, restorable for 30 days', 'A restore can bring privileged access back'],
        ],
      },
      licensing: [
        '**Entra ID P1** to assign roles to groups. **Entra ID P2** for PIM just-in-time activation of group role assignments; every user eligible for membership or ownership in PIM for Groups needs Entra ID P2 or ID Governance.',
        '**Privileged Role Administrator**: create role-assignable groups, manage membership and assign roles. **Privileged Authentication Administrator**: reset credentials of members and owners.',
        'For automation, `RoleManagement.ReadWrite.Directory` is required to manage membership, which is itself a highly privileged permission to grant to an app.',
      ],
      signals: [
        { source: '`AuditLogs` (`Add member to group`, `Add owner to group` on role-assignable groups)', tells: 'Who added whom to a protected group; any non-PIM addition outside a change window deserves review.' },
        { source: 'PIM audit history', tells: 'Eligible assignments, activations and approvals for groups used to elevate into roles.' },
        { source: 'Graph `groups?$filter=isAssignableToRole eq true`', tells: 'The inventory and count against the 500 quota, including owners.' },
        { source: 'Roles and administrators, assignments view', tells: 'Which roles are held through groups versus directly.' },
        { source: 'Conditional Access policy exclusions', tells: 'Which excluded groups are not role-assignable, meaning lower-tier admins could edit the exclusion.' },
        { source: 'Service desk failed reset attempts', tells: 'Users who have become protected because they are members of a role-assignable group.' },
      ],
      misconceptions: [
        { myth: 'A standard security group is fine for CA exclusions because only admins can see it.', reality: 'Groups Administrators, User Administrators and group owners can edit standard group membership, and therefore the exclusion.' },
        { myth: 'You can switch an existing group to role-assignable later.', reality: 'The property can only be set at creation and is immutable. Create a new group and migrate membership.' },
        { myth: 'Owners of a role-assignable group cannot change membership without Privileged Role Administrator.', reality: 'Owners can manage membership; that is how delegation works. Treat ownership as privileged.' },
        { myth: 'Role-assignable groups can be synced from on-premises AD.', reality: 'Roles cannot be assigned to on-premises groups; role-assignable groups are cloud groups.' },
      ],
      references: [LEARN.roleGroups, LEARN.pimGroups, LEARN.rmau, LEARN.dynRules],
    },
    enterpriseScenarios: [
      {
        title: 'Moving all Conditional Access exclusions and role groups to role-assignable groups',
        situation:
          'A 4,500 person engineering firm has 38 Conditional Access policies. A review found 22 exclusion groups, all standard security groups, with a combined 140 members and 9 owners from the service desk. Several Entra roles are assigned through standard groups that were created before role-assignable groups existed in the tenant. An internal audit flagged this as a privilege escalation path.',
        objective:
          'Every CA exclusion and every group that grants an Entra role is role-assignable, owner-less or PIM-governed, and as small as possible.',
        planning: {
          scope: 'In scope: CA exclusion groups, groups holding Entra roles, and groups used by PIM for role elevation. Out of scope: Azure RBAC groups for non-privileged resources (handled with PIM for Groups on standard groups to save quota) and app access groups.',
          stakeholders: [
            'Identity security lead: owns the design and approves exclusions.',
            'Conditional Access owner: swaps exclusion groups policy by policy.',
            'Service desk lead: understands that members of these groups can no longer be reset by the desk.',
            'Privileged Role Administrators: the only people who will manage membership afterwards.',
            'Internal audit: receives before and after evidence.',
          ],
          prerequisites: [
            'Inventory of every CA policy exclusion and every group-based role assignment, with members and owners.',
            'Quota check: current role-assignable group count plus the planned new groups stays well under 500.',
            'Break-glass accounts documented; their exclusion group is recreated first and tested.',
            'PIM for Groups available (P2) for time-bound exceptions.',
          ],
          pilot: 'Three low-risk CA policies in report-only copies for one week. Create role-assignable replacement groups, copy members, swap the exclusion in the report-only copy, and confirm the sign-in logs show identical results for the excluded users. Evidence: report-only results per excluded user and a test showing a Groups Administrator can no longer add themselves.',
          rollout: [
            'Phase 1: recreate the break-glass exclusion group as role-assignable with no owners; swap it into every policy; test sign-in for each break-glass account.',
            'Phase 2: review each remaining exclusion with its business owner; remove exclusions that are no longer needed instead of migrating them.',
            'Phase 3: recreate surviving exclusions as role-assignable groups; permanent exceptions become PIM for Groups eligible with a short duration and approval.',
            'Phase 4: recreate role-holding groups as role-assignable, assign the same roles (eligible through PIM where possible), then remove the old group\'s assignments.',
            'Phase 5: delete the old groups and add a detection for any CA policy that references a non role-assignable group.',
          ],
          rollback: 'Each policy swap is a single edit: put the old group back in the exclusion. Old groups are kept, unreferenced, for 14 days before deletion so the swap can be reversed in minutes.',
          monitoring: [
            'Daily query: CA policies whose excluded groups have `isAssignableToRole eq false` (target zero).',
            'AuditLogs: any `Add member to group` or `Add owner to group` on role-assignable groups not initiated through PIM triggers a review.',
            'Weekly: role-assignable group count against the 500 quota.',
          ],
          risks: [
            { risk: 'Break-glass exclusion broken during the swap, locking out emergency access.', mitigation: 'Break-glass group handled first, alone, and tested before any other change.' },
            { risk: 'Service desk cannot reset travellers who are members of an exception group.', mitigation: 'Exceptions are PIM-eligible and short; resets for active members go to Privileged Authentication Administrators.' },
            { risk: 'Owners recreated on new groups out of habit.', mitigation: 'Groups are created owner-less by script; the detection flags any owner added.' },
          ],
        },
        successCriteria: [
          'Zero CA exclusions or role assignments through standard groups.',
          'Exclusion membership reduced (target: fewer than half of the original 140 members).',
          'No owners on role-assignable groups except documented, PIM-governed cases.',
          'Audit finding closed with before and after evidence.',
        ],
      },
      {
        title: 'Investigating an unexpected Global Administrator through a group',
        situation:
          'A weekly privileged access report shows a project manager now holds Global Administrator through a group called "Platform Admins". Nobody on the identity team recognises the change. The group is role-assignable and has two owners.',
        objective:
          'Determine how the user got in, contain any misuse, and close the path that allowed it.',
        planning: {
          scope: 'The group, its owners and members, the new member\'s activity since being added, and any other role-assignable groups those owners control.',
          stakeholders: [
            'Identity security on-call: leads the investigation.',
            'SOC: reviews the new member\'s activity as a possible compromise.',
            'Owners of the group: interviewed out of band.',
            'CISO: informed if misuse is found.',
          ],
          prerequisites: [
            'Privileged Role Administrator (through PIM) to change membership.',
            'Audit and sign-in logs in Log Analytics (see AUD-01) for longer look-back.',
          ],
          pilot: 'Not applicable for an incident.',
          rollout: [
            'Contain: remove the user from the group (or remove the role from the group if the group itself is wrong) and revoke the user\'s sessions.',
            'Investigate: who added the member, how they had the right, and what the user did with the role.',
            'Remediate: remove or PIM-govern owners, review all role-assignable groups for owners.',
            'Harden: alert on out-of-PIM membership and ownership changes and on new Global Administrator assignments.',
          ],
          rollback: 'If the addition turns out to be an approved but undocumented change, re-add the user through PIM as eligible with approval, rather than as a permanent member.',
          monitoring: [
            'Alert on any member or owner added to role-assignable groups outside PIM.',
            'Alert on any new Global Administrator assignment, direct or through a group.',
          ],
          risks: [
            { risk: 'Removing the member destroys evidence.', mitigation: 'Export audit entries and the group state before changing anything.' },
            { risk: 'The owner account itself is compromised.', mitigation: 'Treat the owner as a suspect until verified out of band; check its risk state (IDP-06).' },
            { risk: 'The attacker created other persistence before removal (new app credentials, another admin).', mitigation: 'Review every change the new member made before closing; removal alone is not remediation.' },
          ],
        },
        investigation: [
          {
            question: 'Who added the user, and when?',
            check: 'AuditLogs `Add member to group` for the group: initiator, time, IP.',
            interpretation: 'A group owner as initiator means delegated ownership was used. A Privileged Role Administrator outside PIM means a standing assignment exists that should not.',
          },
          {
            question: 'Did the initiator have a legitimate reason?',
            check: 'Contact the initiator out of band and match the time with a change record.',
            interpretation: 'No change record and no recognition from the initiator points to a compromised owner account.',
          },
          {
            question: 'Was the initiator\'s sign-in risky?',
            check: 'Sign-in logs and risky sign-ins for the initiator around the time of the change.',
            interpretation: 'A new device, hosting ASN or token replay indicator around the change makes this a compromise (see IDP-06).',
          },
          {
            question: 'What did the new Global Administrator do?',
            check: 'AuditLogs initiated by the new member since the addition: role changes, app consents, CA edits, new credentials.',
            interpretation: 'Any persistence action (new app secret, new admin, CA policy change) means full incident response, not just removal.',
          },
          {
            question: 'Why could an owner add members to a Global Administrator group?',
            check: 'Group owners list and how they were granted.',
            interpretation: 'Owners of a role-assignable group can always manage membership. The design flaw is permanent ownership on a Tier 0 group.',
          },
        ],
        decision: {
          title: 'Verdict Matrix',
          headers: ['Evidence', 'Verdict', 'Action'],
          rows: [
            ['Owner added the user, change record exists, owner confirms', 'Approved but badly designed', 'Convert to PIM eligible with approval; remove permanent owners.'],
            ['Owner added the user, no record, owner confirms but no approval', 'Policy violation', 'Remove member, remove ownership, raise with management.'],
            ['Owner denies making the change', 'Likely compromise', 'Contain both accounts, revoke sessions, full incident response.'],
            ['New member made persistence changes', 'Confirmed compromise', 'Incident response, reverse every change, review all role-assignable groups.'],
          ],
        },
        successCriteria: [
          'Unauthorised role removed within 30 minutes of detection.',
          'Cause established with audit evidence.',
          'No permanent owners on any group that grants a Tier 0 role.',
          'Alerts in place for out-of-PIM changes to role-assignable groups.',
        ],
      },
    ],
  },

  // ===================================================================== GRP-04
  'GRP-04': {
    theory: {
      summary:
        'Every Team, every Microsoft 365 group-connected SharePoint site, every Planner plan and many Viva Engage communities are backed by a Microsoft 365 group. Governing sprawl therefore means governing that group\'s **lifecycle**: who can create one (`Group.Unified` settings), what it can be called (naming policy), and when it goes away (expiration policy with activity-based renewal and a 30-day restore window). Each control is tenant-wide, has exempt admin roles, and needs Entra ID P1 for the users it applies to. The goal is not to stop collaboration (Microsoft recommends allowing creation by default) but to make sure every workspace has an owner, a recognisable name and an end.',
      concepts: [
        {
          heading: 'Creation control: what EnableGroupCreation really governs',
          body: [
            'The `Group.Unified` directory setting holds `EnableGroupCreation` (default `true`) and `GroupCreationAllowedGroupId`. Microsoft\'s settings reference says `EnableGroupCreation` corresponds to the Entra admin center toggle **Users can create Microsoft 365 groups in Azure portals, API or PowerShell**. When it is `false`, only members of the one group named in `GroupCreationAllowedGroupId` (plus exempt admin roles) can create Microsoft 365 groups, and that restriction applies to every service that creates groups: Outlook, SharePoint, Viva Engage, Teams, Planner, Power BI (classic) and Project for the web.',
            'Only one group can be the allowed-creators group, but other groups can be nested inside it. Changes can take 30 minutes or more to take effect. Security group creation is a different setting: `allowedToCreateSecurityGroups` on the authorization policy. If allowed creators still cannot create groups, Microsoft points to an OWA mailbox policy as a possible blocker.',
            'Several admin roles keep their ability to create groups through some locations regardless of the restriction: for example Global Administrators through the Microsoft 365 admin center, Planner, Exchange and SharePoint (but not Teams), and Groups Administrators, User Administrators, Exchange, SharePoint and Teams administrators through their own admin centers or Entra. They can create a group and assign a restricted user as owner, which is the usual request-based workflow.',
          ],
        },
        {
          heading: 'Naming policy: prefix-suffix and blocked words',
          body: [
            'The naming policy is stored in `Group.Unified` (`PrefixSuffixNamingRequirement`, `CustomBlockedWordsList`) and is enforced on create and on edit, across Outlook, Teams, SharePoint, Planner, Exchange and PowerShell, for both the group name and its alias. The structure is `Prefix[GroupName]Suffix` with exactly one `[GroupName]`; prefixes and suffixes can be fixed strings or user attributes: `[Department]`, `[Company]`, `[Office]`, `[StateOrProvince]`, `[CountryOrRegion]` and `[Title]`. Extension and custom attributes are not supported; unsupported attributes are treated as literal text. The whole name including prefix and suffix is limited to 63 characters, and characters not allowed in an alias are dropped from the alias only.',
            'Blocked words are whole-word, case-insensitive matches with no substring search (so "Class" is allowed even if "lass" is blocked), up to 5,000 phrases. Use attributes that every user has populated: an empty `[Department]` produces odd names. Existing groups are not renamed when the policy is created; the policy applies when an owner next edits the name.',
            'The exempt roles are **Global Administrator** and **User Administrator**, which can create groups with blocked words and their own conventions. Some workloads (School Data Sync, the Classroom app) comply but do not apply the prefix automatically, so creation fails unless the name already matches.',
          ],
        },
        {
          heading: 'Expiration and activity-based renewal',
          body: [
            'One expiration policy applies to Microsoft 365 groups in the tenant, scoped to **All**, **Selected** (up to 500 groups) or **None**. The lifetime is a preset or custom value of 30 days or more. Groups with user activity are renewed automatically around 35 days before expiry, without notifying owners. Activities that count include viewing, editing or uploading SharePoint files, reading or writing group messages in Outlook, visiting a Teams channel and viewing a Viva Engage post. Renewal is flagged rather than immediate and happens within 24 hours when the group is near expiry.',
            'If a group is not auto-renewed, owners receive notices 30, 15 and 1 day before expiry (Teams owners also see them in their feed). Groups without owners send notices to the configured fallback address. Microsoft states it never deletes a group before the last notice is sent. An expired group is deleted one day after expiry.',
            'When expiration is first enabled, groups already older than the lifetime are set to 35 days until expiry unless renewed. Expiration applies only to Microsoft 365 groups, not to security groups; use access reviews for those.',
          ],
        },
        {
          heading: 'Deletion, restore and retention',
          body: [
            'A deleted Microsoft 365 group can be restored for 30 days by its owners or an administrator; the window is not configurable. Restoring a group with SharePoint content can take up to 24 hours to fully complete. A restored dynamic group is treated as new and repopulated, which can take up to 24 hours.',
            'After 30 days the group\'s data in Planner, Sites and Teams is permanently deleted, with two exceptions. A group mailbox on legal hold is retained and can be recovered with Exchange tools. If a Purview retention policy covers the group, conversations and files are kept in the retention container for the policy period and can be found through eDiscovery, but users no longer see the group. Expiration is therefore a lifecycle control, not a data retention control.',
          ],
        },
        {
          heading: 'Ownerless groups and why they break lifecycle',
          body: [
            'Expiration relies on owners to renew inactive-but-needed groups. An ownerless group sends its notices to the fallback address, which is often an unmonitored mailbox, so an important but quiet group (a yearly audit workspace, a board site used once a quarter) can expire without anyone reacting. Monitor ownerless groups and set the fallback to a monitored queue.',
            'Owners can also renew and restore their own groups without admin help, which is the main reason to keep at least two owners per group.',
          ],
        },
      ],
      keyFacts: {
        title: 'Microsoft 365 Group Lifecycle Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Allowed-creators group', 'One group only (nesting allowed)', 'Model training-based access through that one group'],
          ['Creation restriction propagation', '30 minutes or more', 'Test after a wait, not immediately'],
          ['Naming policy length', '63 characters including prefix and suffix', 'Long attribute values truncate names'],
          ['Blocked words', 'Up to 5,000; whole-word, case-insensitive', 'Substrings are not blocked'],
          ['Naming policy exempt roles', 'Global Administrator, User Administrator', 'Other admins are subject to the policy'],
          ['Expiration lifetime', '30 days or more; Selected scope up to 500 groups', 'Start Selected, then All'],
          ['Notices before expiry', '30, 15 and 1 day (only if not auto-renewed)', 'Active groups renew silently about 35 days before'],
          ['Restore window', '30 days, not configurable', 'Content can take up to 24 hours to return'],
        ],
      },
      licensing: [
        '**Entra ID P1** (or Entra Basic EDU) is required, possessed not necessarily assigned, for each unique member of Microsoft 365 groups covered by the naming policy and for members of groups covered by expiration.',
        'Restricting creation needs P1 assigned to the admin who configures it and to members of the allowed-creators group; plain group members who cannot create groups do not need it.',
        '**Groups Administrator** or **User Administrator**: configure and manage expiration and renew any group. Naming policy: Global Administrator, Groups Administrator or Directory Writers.',
      ],
      signals: [
        { source: '`AuditLogs` (`Add group`, `Delete group`, `Restore group`, auto-renewal entries)', tells: 'Who created, deleted or restored groups, and which groups were automatically renewed by activity.' },
        { source: '`Get-MgBetaDirectorySetting` (`Group.Unified` values)', tells: 'The effective creation restriction, allowed group, naming policy and blocked words.' },
        { source: '`Get-MgGroupLifecyclePolicy`', tells: 'Lifetime, scope (All, Selected, None) and fallback notification address.' },
        { source: 'Group `expirationDateTime` (Graph beta)', tells: 'Exact expiry date per group for reporting at-risk workspaces.' },
        { source: 'Ownerless group report (Graph owners expansion)', tells: 'Groups whose notices go only to the fallback address.' },
        { source: 'Microsoft 365 usage and activity reports', tells: 'Which groups are genuinely inactive before enabling expiration.' },
      ],
      misconceptions: [
        { myth: 'The Entra toggle only stops creation in the portal; Teams ignores it.', reality: 'Microsoft documents that the toggle corresponds to `EnableGroupCreation`, which is enforced for Teams, Planner, SharePoint and the other group-creating services. Scoping creation to an allowed group is the part that needs Graph or PowerShell.' },
        { myth: 'Groups Administrators are exempt from the naming policy.', reality: 'The documented exemptions are Global Administrator and User Administrator.' },
        { myth: 'Expiration emails go to every group, every cycle.', reality: 'Groups with user activity are auto-renewed silently; only inactive groups notify owners.' },
        { myth: 'An expired group is gone immediately.', reality: 'It is deleted one day after expiry and restorable for 30 days; after that, data survives only under hold or retention.' },
        { myth: 'Expiration also cleans up stale security groups.', reality: 'It applies only to Microsoft 365 groups. Use access reviews for security groups.' },
      ],
      references: [LEARN.creation, LEARN.groupSettings, LEARN.naming, LEARN.lifecycle],
    },
    enterpriseScenarios: [
      {
        title: 'Introducing naming, creation control and expiration in a tenant with 14,000 groups',
        situation:
          'A 10,000 person professional services firm has 14,000 Microsoft 365 groups, about 1,900 of them ownerless and many with names like "Test" or "Project". Copilot is being rolled out and the data protection team is worried about stale sites with broad membership. Leadership does not want to block collaboration.',
        objective:
          'Every new group follows a naming standard, creation stays open to trained staff, inactive groups expire safely, and no needed workspace is lost.',
        planning: {
          scope: 'All Microsoft 365 groups. Out of scope: security groups (handled by access reviews), groups on legal hold (expiration still applies, but legal confirms behaviour), and Viva Engage communities that are not Microsoft 365 connected.',
          stakeholders: [
            'Collaboration service owner: owns the naming standard and the creator training.',
            'Identity team: configures `Group.Unified`, the lifecycle policy and reporting.',
            'Records management (Purview): confirms retention policies cover groups before expiration is enabled.',
            'Communications: tells owners what the renewal emails mean.',
            'Service desk: handles "my Team disappeared" requests with the restore runbook.',
          ],
          prerequisites: [
            'Entra ID P1 covers all group members.',
            'Retention policy for Microsoft 365 group mailboxes and sites in place, so expired content remains discoverable.',
            'Ownerless groups assigned owners (from most active members) or flagged for review.',
            'Monitored shared mailbox or ticket queue as the fallback notification address.',
            'User attributes used in the naming policy (for example Department) populated for all users.',
          ],
          pilot: 'Expiration scoped to Selected, about 300 groups from two departments, with a 180-day lifetime, for one full cycle of notifications. Naming policy tested in a test tenant across Teams, Outlook and SharePoint creation. Evidence: number of auto-renewed versus notified groups, owner response rate, any wrongly expired group, and the restore time for one deliberately expired test group.',
          rollout: [
            'Phase 1: naming policy with a simple prefix and a blocked words list (executive titles, payroll, HR, security team names).',
            'Phase 2: allowed-creators group with a self-enrolment training path; set `EnableGroupCreation` to false only after the group contains everyone who creates groups regularly today.',
            'Phase 3: expiration for Selected groups (pilot) then All, with communications sent a week before.',
            'Phase 4: weekly ownerless group report and a clean-up of the existing ownerless backlog.',
          ],
          rollback: 'Each control can be reverted in minutes: clear the naming policy values, set `EnableGroupCreation` back to true, or set the expiration scope to None. Deleted groups are restorable for 30 days by owners or admins.',
          monitoring: [
            'Weekly: groups deleted by expiration and restore requests within 30 days (a high restore ratio means the lifetime is too short).',
            'Weekly: ownerless group count, target trending to zero.',
            'Monthly: creation requests rejected and training completion, to check the restriction is not blocking work.',
          ],
          risks: [
            { risk: 'A quarterly-use workspace expires because nobody touched it.', mitigation: 'Lifetime of 180 days or more, owners required, monitored fallback address, 30-day restore runbook.' },
            { risk: 'Teams creation blocked for people who need it.', mitigation: 'Populate the allowed-creators group before enabling the restriction; training path grants access the same day.' },
            { risk: 'Expired content lost for compliance.', mitigation: 'Retention policy in place before expiration is enabled.' },
            { risk: 'Naming attribute empty for some users.', mitigation: 'Prerequisite data check; choose attributes populated for everyone.' },
          ],
        },
        successCriteria: [
          'All new groups created after phase 1 follow the naming standard.',
          'Ownerless groups reduced below 1 percent.',
          'No business-critical workspace permanently lost through expiration.',
          'Restore requests below 2 percent of expired groups after the first cycle.',
        ],
      },
      {
        title: 'A finance Team vanished: expiration, deletion or something else?',
        situation:
          'The finance controller reports that the year-end close Team, used heavily every January and barely touched the rest of the year, has disappeared from Teams. It is December. The expiration policy is set to 365 days for All groups.',
        objective:
          'Find out what happened, restore the Team and its content, and stop it recurring for low-frequency, high-value workspaces.',
        planning: {
          scope: 'The one group and its content; then all groups with a similar usage pattern.',
          stakeholders: [
            'Identity engineer: investigation and restore.',
            'Finance controller: confirms content after restore.',
            'Records management: confirms retention coverage if restore fails.',
            'Collaboration service owner: decides how low-frequency, high-value workspaces are protected in future.',
          ],
          prerequisites: [
            'Groups Administrator (or the group owner can restore their own group).',
            'Audit logs covering the last 30 days at least.',
          ],
          pilot: 'Not applicable.',
          rollout: [
            'Locate the group in Deleted groups and confirm the deletion reason from audit logs.',
            'Restore within the 30-day window and allow up to 24 hours for content.',
            'Renew the group and fix ownership.',
            'Identify other low-activity, high-value groups and protect them.',
          ],
          rollback: 'Not applicable; restore is the recovery. If the 30-day window has passed, recovery depends on retention or hold through Purview.',
          monitoring: [
            'Monthly report of groups within 45 days of expiry that have fewer than two owners.',
            'Audit alert when a group tagged as business-critical is deleted.',
          ],
          risks: [
            { risk: 'Restore after day 30 is impossible through Entra.', mitigation: 'Act immediately; check retention coverage in parallel.' },
            { risk: 'The same group expires again next year.', mitigation: 'Owners briefed; group renewed; owners reminded before the expected quiet period.' },
            { risk: 'Users start using the Team before the SharePoint content has fully returned and assume files are lost.', mitigation: 'Tell the owner that a restore with documents can take up to 24 hours to complete.' },
          ],
        },
        investigation: [
          {
            question: 'Is the group deleted, or only hidden or renamed?',
            check: 'Groups, Deleted groups; search by name and by mail alias.',
            interpretation: 'Present in Deleted groups means it was deleted. Not present but still in All groups means a Teams client or membership issue instead.',
          },
          {
            question: 'Who or what deleted it?',
            check: 'AuditLogs `Delete group` for the object: initiator and time.',
            interpretation: 'A system initiator around one day after the expiry date points to expiration. A named user means a manual deletion by an owner or admin.',
          },
          {
            question: 'Were renewal notices sent, and to whom?',
            check: 'Group owners at the time and the lifecycle policy fallback address.',
            interpretation: 'No owners means notices went only to the fallback address. Owners who left the company means nobody received them.',
          },
          {
            question: 'Why did activity not renew it?',
            check: 'Usage reports for the group over the last year.',
            interpretation: 'A workspace used intensely once a year can be inactive for most of a 365-day lifetime, which is expected behaviour, not a fault.',
          },
          {
            question: 'Is it still within the 30-day restore window?',
            check: 'Deletion timestamp in audit logs.',
            interpretation: 'Within 30 days: restore. After 30 days: only content under hold or retention is recoverable through Purview.',
          },
        ],
        decision: {
          title: 'Recovery Decision Matrix',
          headers: ['Evidence', 'Cause', 'Action'],
          rows: [
            ['Deleted by system after expiry, within 30 days', 'Expiration', 'Restore, renew, assign two current owners.'],
            ['Deleted by a named owner or admin', 'Manual deletion', 'Restore, confirm with the deleter, review owner rights.'],
            ['Deleted more than 30 days ago, retention policy covers groups', 'Expiration or deletion, past window', 'Recover content through Purview eDiscovery into a new workspace.'],
            ['Group still exists, Team not visible', 'Not a deletion', 'Check the user\'s membership and the Teams client; no restore needed.'],
          ],
        },
        successCriteria: [
          'Team restored with content before the January close.',
          'Group has at least two active owners.',
          'Other low-frequency, high-value groups identified and owners briefed.',
        ],
      },
    ],
  },

  // ===================================================================== DEV-01
  'DEV-01': {
    theory: {
      summary:
        'A device identity is a directory object plus a key pair: Entra holds the object and its public key, the device holds the private key (ideally in the TPM) and the device ID. The **join type** (`trustType`) says how that trust was established: **Microsoft Entra registered** (`Workplace`, a user adds a work account to a personal or BYO device), **Microsoft Entra joined** (`AzureAd`, the organisation owns the device and users sign in with Entra accounts) and **Microsoft Entra hybrid joined** (`ServerAd`, an AD domain-joined computer that also registers in Entra through sync). Duplicate device objects appear when the local key pair and the directory object drift apart: the OS is reinstalled (new key, new object), a domain PC also becomes registered (dual state), or a hybrid object is deleted and re-synced (new Pending object). The rule for every cleanup decision is the same: the object whose device ID matches `dsregcmd /status` on the running machine is the live one.',
      concepts: [
        {
          heading: 'Three join types and what each is for',
          body: [
            '**Entra registered** is a per-user registration: on Windows, adding a work account under Access work or school registers the device for that user profile, and on iOS, Android and macOS it is done through Authenticator or Company Portal. It suits personal devices and gives SSO and device-based CA (for example require compliant device when enrolled in Intune). **Entra joined** is a device-level join used for corporate Windows (often through Autopilot), and users sign in to Windows with Entra accounts. **Hybrid joined** keeps the device in AD for Group Policy and on-premises authentication while also giving it an Entra identity.',
            'All three receive a device certificate from the Device Registration Service (the MS-Organization-Access certificate, with a 10-year default lifetime). For joined and hybrid joined devices it lives in the computer store, for registered devices in the user store, and it is used when the device requests a Primary Refresh Token. That is why deleting the certificate or the directory object breaks SSO and device-based CA until the device registers again.',
          ],
        },
        {
          heading: 'How hybrid join actually happens (and why devices sit in Pending)',
          body: [
            'In a managed (non-federated) domain, the Automatic-Device-Join scheduled task runs at domain join, at user sign-in and hourly. It reads the service connection point (SCP) in the AD configuration partition to find the tenant, writes a self-signed certificate to the computer object\'s `userCertificate` attribute, and waits. Entra Connect sees the attribute change and, on the next sync cycle, sends the certificate, object GUID and SID to the Device Registration Service, which creates the device object. On its next run the task authenticates with that key, receives an ID token and completes registration: a TPM-bound device key, a device ID and the device certificate.',
            'A device object in **Pending** therefore means the sync half has happened but the device has not yet completed its half. Common causes are no line of sight to the registration endpoints (`enterpriseregistration.windows.net`, `login.microsoftonline.com`, `device.login.microsoftonline.com`), TLS inspection interfering with certificate authentication, or a device that was registered before and now sees a new Pending object (for example after an OU was removed from sync scope and added back). For that last case Microsoft\'s fix is `dsregcmd /leave` elevated and a restart so the task registers again.',
            'Entra Connect version 1.4 and later only syncs computer objects that carry a valid hybrid join certificate, and deletes previously synced device objects that do not. Removing an OU from sync scope also deletes the Entra devices in it, and adding it back creates new Pending objects.',
          ],
        },
        {
          heading: 'Cause 1 of duplicates: dual state on domain-joined PCs',
          body: [
            'When a user on a domain-joined PC adds their account to an app and answers Yes to "Add account to Windows?", the device becomes Entra registered for that user. When hybrid join completes, the same machine now has two objects: one `ServerAd` and one `Workplace`. In most cases hybrid join takes precedence for authentication and CA evaluation, but Microsoft warns the dual state can produce nondeterministic evaluation and access problems.',
            'On Windows 10 1803 and later the registered state for a domain user is cleaned up automatically after the device is hybrid joined and that same user signs in. The registered state of local accounts is not cleaned up. If the registered object is managed by Intune, the directory object is not deleted immediately even though the local state is gone. To prevent the problem, set `HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\WorkplaceJoin` `BlockAADWorkplaceJoin` = 1 on domain-joined and corporate devices.',
          ],
        },
        {
          heading: 'Causes 2 and 3: reimaging, recovery and sync scope',
          body: [
            'Reinstalling Windows creates a new key pair and a new device ID, so the old object stays behind with its last activity date frozen. Sysprep images (pre-1809) and VM snapshots taken from an already hybrid joined machine cause the same trouble, and Microsoft calls them out as imaging considerations. Unified Write Filter style technologies must be applied after hybrid join, otherwise the device unjoins on every reboot.',
            'Deleting a Windows 10 or later hybrid joined device only in Entra does not remove it locally: Entra Connect re-syncs it as a new Pending object and the device must register again. Disabling a hybrid device in Entra is also undone on the next sync, because AD is authoritative for hybrid devices; disable it in AD instead.',
          ],
        },
        {
          heading: 'Reading the live record correctly',
          body: [
            '`dsregcmd /status` shows the join state (`AzureAdJoined`, `DomainJoined`, `EnterpriseJoined`) and, for joined and hybrid joined devices, `DeviceId`, certificate thumbprint, `TpmProtected` and `DeviceAuthStatus`. `DeviceAuthStatus` reports SUCCESS if the device is present and enabled in Entra, or FAILED if it is disabled or deleted. The registered (Workplace) state appears in the User State section.',
            'Every device has two IDs: the **device ID** (what the device knows, what CA device filters and sign-in logs show) and the directory **object ID** (what Graph uses). Graph cmdlets name the parameter `-DeviceId` but expect the object ID. Matching on display name is unreliable because reimaged devices keep their hostname. Always match on device ID.',
          ],
        },
        {
          heading: 'Recovering a device whose object was deleted or disabled',
          body: [
            'If the object was disabled, an admin can enable it; for hybrid devices synced by Entra Connect it is re-enabled on the next sync anyway. If the object was deleted, the device needs a manual action: for hybrid joined, `dsregcmd /debug /leave` elevated, then sign out and in so the task re-registers; for Entra joined, `dsregcmd /forcerecovery` as an administrator and sign in; for registered devices, disconnect the account under Access work or school and connect again. Users of a deleted Entra joined device can still use cached credentials for the desktop, but cannot reach resources protected by device-based CA, and see "Your organization has deleted this device" (AADSTS700003).',
            'Device soft delete is in preview: deleted devices of the three main join types move to a soft-deleted container for 30 days with BitLocker keys and LAPS passwords preserved, restorable through Graph or PowerShell only during the preview. Some device types are still hard deleted immediately, and older Azure AD Graph calls might hard delete. Until it is generally available, plan as if deletion is permanent (see DEV-03).',
          ],
        },
        {
          heading: 'Where duplicates hurt',
          body: [
            'Duplicates make it hard for the service desk to know which record is active, add unnecessary device writeback and sync load, and leave stale objects in dynamic device groups. In Intune they appear as extra devices and skew compliance reporting. In Conditional Access the risk is wrong troubleshooting: an admin looks at the stale `Compliant = No` object, not the live one that the sign-in log actually references.',
          ],
        },
      ],
      keyFacts: {
        title: 'Device Identity Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['`trustType` values', '`AzureAd` joined, `ServerAd` hybrid joined, `Workplace` registered', 'Dynamic rules use `deviceTrustType` values `AzureAD`, `ServerAD`, `Workplace`'],
          ['Automatic-Device-Join task', 'Runs at domain join, at sign-in and every hour', 'Pending devices retry on their own once connectivity is fixed'],
          ['MS-Organization-Access certificate', '10-year default lifetime', 'Deleting it breaks PRT issuance until re-registration'],
          ['Dual state auto-clean', 'Windows 10 1803 and later, after hybrid join and the same domain user signs in', 'Local accounts are not cleaned; block with `BlockAADWorkplaceJoin`'],
          ['Hybrid device deleted only in Entra', 'Re-synced as a new Pending object', 'Device must re-register; manage hybrid lifecycle in AD'],
          ['Hybrid device disabled only in Entra', 'Re-enabled at next Entra Connect sync', 'Disable in AD instead'],
          ['Entra Connect 1.4 and later', 'Syncs only computers with a valid hybrid join certificate', 'Explains objects disappearing when certificates are missing'],
        ],
      },
      licensing: [
        'Device registration and join are available with Entra ID Free. Device-based Conditional Access needs Entra ID P1; compliance needs Intune (or another MDM).',
        '**Cloud Device Administrator** (or Intune Administrator): enable, disable and delete devices; Windows 365 Administrator can also delete. **Global Reader** to inventory without write rights.',
        'Hybrid join configuration in Entra Connect needs a Hybrid Identity Administrator in Entra and Enterprise Admin rights in each AD forest for the SCP.',
      ],
      signals: [
        { source: '`dsregcmd /status` on the device', tells: 'Join state, live device ID, TPM protection, `DeviceAuthStatus` and registered state per user.' },
        { source: 'All devices export (deviceId, trustType, registrationDateTime, approximateLastSignInDateTime)', tells: 'Duplicate hostnames, which record is newer, and which is stale.' },
        { source: '`SigninLogs` `DeviceDetail` (deviceId, trustType, isCompliant, isManaged)', tells: 'Which device object a sign-in actually presented, so CA troubleshooting uses the live record.' },
        { source: '`AuditLogs` (Category `Device`: Add device, Delete device, Update device)', tells: 'When a duplicate was created and who deleted or disabled an object.' },
        { source: 'User Device Registration event log on Windows', tells: 'Why the device-side half of hybrid join or recovery failed.' },
        { source: 'Entra Connect export and connector space', tells: 'Whether a hybrid computer is in sync scope and carries a valid `userCertificate`.' },
      ],
      misconceptions: [
        { myth: 'Deleting a stale hybrid device in Entra cleans it up.', reality: 'Entra Connect re-syncs it from AD as a new Pending object. Disable or delete it in AD.' },
        { myth: 'The newest record by hostname is always the live one.', reality: 'Only the object whose device ID matches `dsregcmd /status` on the running device is live.' },
        { myth: 'Dual state is always harmless because hybrid wins.', reality: 'Usually it wins, but Microsoft warns evaluation can be nondeterministic. Block it and clean it up.' },
        { myth: 'Deleting the device in Entra signs the user out of Windows.', reality: 'Users with cached credentials still reach the desktop; they lose cloud resources protected by device-based CA.' },
      ],
      references: [LEARN.regHowItWorks, LEARN.hybridPlan, LEARN.deviceFaq, LEARN.dsregcmd, LEARN.pending, LEARN.staleDevices, LEARN.aadsts700003],
    },
    enterpriseScenarios: [
      {
        title: 'Cleaning up duplicate device objects before enforcing compliant or hybrid device CA',
        situation:
          'A 7,000 person manufacturer has 23,000 device objects for about 9,000 real devices. An export shows 4,100 hostnames that appear more than once: dual state on hybrid joined PCs, reimaged laptops and old Pending objects from an OU restructure. The security team wants to enforce "require compliant or hybrid joined device" for all cloud apps next quarter.',
        objective:
          'One live object per physical device, dual state prevented going forward, and a duplicate rate low enough that CA troubleshooting is reliable.',
        planning: {
          scope: 'Windows devices of all three join types. Out of scope: Autopilot-registered objects (managed in Intune, see DEV-03), printers (Universal Print), and mobile devices, which are handled by the stale device process.',
          stakeholders: [
            'Endpoint team: deploys `BlockAADWorkplaceJoin` and owns imaging changes.',
            'AD team: owns hybrid object lifecycle and sync scope.',
            'Identity team: owns the cleanup scripts and CA readiness.',
            'Service desk: knows the recovery commands per join type for anyone affected.',
            'Security: decides the CA enforcement date based on cleanup metrics.',
          ],
          prerequisites: [
            'Export of all devices with device ID, trust type, registration date, activity timestamp, MDM and compliance.',
            'BitLocker recovery keys for any object to be deleted confirmed as present on a newer object or no longer needed.',
            'Endpoint inventory (Intune or Configuration Manager) listing the live device ID per machine, collected from `dsregcmd /status`.',
            'Agreement that hybrid objects are removed in AD, not in Entra.',
          ],
          pilot: 'One site, about 400 PCs, two weeks. Deploy `BlockAADWorkplaceJoin`, collect live device IDs, and classify every duplicate as dual state, reimage ghost or Pending orphan. Disable (not delete) non-live cloud objects. Evidence: zero user impact tickets, CA report-only results unchanged for live devices, and the share of duplicates in each class.',
          rollout: [
            'Phase 1: deploy `BlockAADWorkplaceJoin` to all domain-joined and Entra joined corporate Windows devices.',
            'Phase 2: dual state cleanup; most clears on next user sign-in on supported Windows versions, the rest are disabled.',
            'Phase 3: reimage ghosts disabled after confirming the live object holds a current BitLocker key.',
            'Phase 4: Pending orphans where AD shows no recent logon: disable or delete the computer in AD so sync removes them.',
            'Phase 5: after a 30-day quarantine, delete the disabled cloud objects (DEV-03 process); update OSD task sequences to retire the old record when a device is reimaged.',
          ],
          rollback: 'Disabled objects can be re-enabled in seconds from the portal or Graph. Hybrid objects removed in AD are recovered by restoring the computer object (for example from the AD Recycle Bin) and letting the device re-register. Deletion only happens after the quarantine, so rollback is available throughout the risky phases.',
          monitoring: [
            'Weekly: hostnames with more than one enabled device object (target below 1 percent of devices).',
            'Daily during rollout: sign-ins with `DeviceDetail.deviceId` belonging to a disabled object (target zero; any hit means a live device was disabled).',
            'Weekly: new `Workplace` objects on corporate devices after `BlockAADWorkplaceJoin` (target zero).',
          ],
          risks: [
            { risk: 'Disabling the live object instead of the ghost.', mitigation: 'Decisions based on device ID from the live device, never on hostname or date alone; the disabled-object sign-in alert catches mistakes.' },
            { risk: 'Deleting an object that holds the only BitLocker key.', mitigation: 'Key presence checked on the live object before any deletion; deletion only after quarantine.' },
            { risk: 'Deleting hybrid objects in Entra creates more Pending objects.', mitigation: 'Hybrid cleanup is done in AD only.' },
            { risk: 'Autopilot objects deleted by the scripts.', mitigation: 'Scripts exclude objects with `[ZTDId]` physical IDs.' },
          ],
        },
        successCriteria: [
          'Duplicate enabled device objects below 1 percent of physical devices.',
          'No new dual state objects on corporate devices.',
          'Zero user lockouts caused by the cleanup.',
          'CA report-only shows the expected result for every live corporate device before enforcement.',
        ],
      },
      {
        title: 'Hybrid laptops stuck in Pending after an AD OU restructure',
        situation:
          'After the AD team reorganised computer OUs over a weekend, 600 hybrid joined laptops show as Pending in Entra and users are blocked by the "require hybrid joined device" policy with "You can\'t get there from here". Older objects with the same names have disappeared.',
        objective:
          'Restore hybrid join for the affected laptops quickly and understand how the restructure caused it.',
        planning: {
          scope: 'The 600 laptops and the OUs involved. CA policy changes are a last resort, scoped and time-bound.',
          stakeholders: [
            'Identity engineer: Entra Connect scope and device state.',
            'AD team: OU changes and sync filtering.',
            'Endpoint team: pushes the device-side fix.',
            'Security: approves any temporary CA exception.',
          ],
          prerequisites: [
            'Access to Entra Connect sync configuration and run history.',
            'Ability to run an elevated command on endpoints (Intune remediation or Configuration Manager).',
          ],
          pilot: 'Fix 10 laptops by hand to confirm the remedy before mass deployment.',
          rollout: [
            'Confirm cause from sync history and audit logs.',
            'Put the OUs back in sync scope (or add the new OUs) so computer objects sync.',
            'On affected devices run `dsregcmd /leave` elevated and restart so Automatic-Device-Join registers again.',
            'Verify `AzureAdJoined : YES` and `DeviceAuthStatus : SUCCESS` and that Entra shows the object as registered.',
          ],
          rollback: 'If a temporary CA exception was granted, remove it as soon as each wave of laptops registers. Leaving devices unregistered is the failure, not the fix.',
          monitoring: [
            'Count of `ServerAd` objects in Pending, checked hourly until it is back to baseline.',
            'CA failures for the hybrid policy by device ID, trending to zero.',
          ],
          risks: [
            { risk: 'Running `/leave` on devices that were fine.', mitigation: 'Target only devices whose `dsregcmd` shows registered locally but Pending or missing in Entra.' },
            { risk: 'Granting a broad CA exception that is never removed.', mitigation: 'Exception group with an expiry through PIM for Groups and a named owner.' },
            { risk: 'The next OU change repeats the problem.', mitigation: 'Change process requires an Entra Connect scope check for any OU move that contains computers.' },
          ],
        },
        investigation: [
          {
            question: 'Did the restructure take OUs out of sync scope?',
            check: 'Entra Connect OU filtering and run history around the change: deletes of device objects.',
            interpretation: 'Mass deletes of devices right after the OU move confirm the objects left scope and were deleted in Entra.',
          },
          {
            question: 'Why are the new objects Pending?',
            check: 'Compare with the documented sequence: moving out of scope deletes the device, moving back creates a new Pending object, and the device fails to complete because it was registered previously.',
            interpretation: 'The device still believes it is registered with the old identity, so it does not finish registering the new object.',
          },
          {
            question: 'What does the device itself report?',
            check: '`dsregcmd /status` on a sample laptop: `AzureAdJoined`, `DeviceId`, `DeviceAuthStatus`.',
            interpretation: '`DeviceAuthStatus` FAILED with a device ID that no longer exists in Entra confirms the mismatch.',
          },
          {
            question: 'Does the fix work?',
            check: 'On 10 laptops, `dsregcmd /leave` elevated, restart, sign in, then recheck Entra.',
            interpretation: 'Objects moving from Pending to registered within one or two task runs confirm the remedy for mass rollout.',
          },
          {
            question: 'Were BitLocker keys stored on the deleted objects?',
            check: 'Key availability on the new objects after re-registration and in Intune encryption reports.',
            interpretation: 'Keys stored on the deleted objects are gone unless soft delete (preview) preserved them; make sure devices escrow keys again to the new objects.',
          },
        ],
        decision: {
          title: 'Pending Device Decision Matrix',
          headers: ['Evidence', 'Cause', 'Action'],
          rows: [
            ['Pending, device was registered before, OU moved', 'Sync scope delete and re-create', '`dsregcmd /leave` elevated, restart, let the task re-register.'],
            ['Pending, brand-new device, no prior registration', 'Registration not completing', 'Check SCP, endpoint reachability and TLS inspection exclusions.'],
            ['Not in Entra at all', 'Out of sync scope or no valid certificate', 'Fix OU filtering; confirm `userCertificate` on the computer object.'],
            ['Registered and enabled but CA still fails', 'Not a join problem', 'Check the CA policy, device filters and sign-in log device ID.'],
          ],
        },
        successCriteria: [
          'All 600 laptops registered and passing the hybrid device policy within one business day.',
          'OU changes now require an Entra Connect scope review in the change process.',
          'BitLocker keys escrowed to the new device objects.',
        ],
      },
    ],
  },

  // ===================================================================== DEV-02
  'DEV-02': {
    theory: {
      summary:
        'The Device settings page is a small set of tenant-wide switches that decide **who can bring a device into the directory**, **how strongly they must prove themselves to do it**, **who becomes local administrator** on joined devices, and **who can read the secrets stored on device objects** (BitLocker recovery keys and Windows LAPS passwords). Each switch has documented scope limits: several do not apply to hybrid join or to Autopilot self-deploying mode, which explains many "the setting did nothing" surprises. The secrets are the part that matters most for security: a BitLocker recovery key read from the directory unlocks a stolen disk, and a LAPS password grants local admin, so reading them should be limited, audited and protected by Conditional Access.',
      concepts: [
        {
          heading: 'Join and register switches and their scope',
          body: [
            '**Users may join devices to Microsoft Entra ID** (default All) selects who can Entra join Windows 10 or later, macOS or Linux. It does not apply to hybrid join, to Entra joined Azure VMs or to Autopilot self-deploying mode, because those run in a userless context. **Users may register their devices** controls Entra registration of personal Windows, iOS, Android and macOS devices; if Intune or mobile device management for Microsoft 365 is configured, it is set to All and None is not available, because enrolment needs registration.',
            '**Maximum number of devices** (default 50) limits how many Entra joined or registered devices one user can have. It can be raised to 100 or set to Unlimited, and it does not count hybrid joined devices. Lowering it limits how many device identities an attacker with a user\'s credentials could register, but also produces "maximum devices reached" errors for people with old phones and VMs; pair it with stale device cleanup (DEV-03).',
          ],
        },
        {
          heading: 'MFA for device registration: Conditional Access, not the toggle',
          body: [
            'The **Require multifactor authentication to register or join devices** toggle (default No) applies to Entra joined (with exceptions) and registered devices, and not to hybrid join, Entra joined Azure VMs or Autopilot self-deploying mode. Microsoft recommends enforcing MFA through the Conditional Access **user action Register or join devices** instead, and states that the toggle must be set to No when such a CA policy is used.',
            'The CA route is better because it supports exclusions, authentication strengths, report-only testing and sign-in log evidence. Registering a device is a persistence step for an attacker (a new device identity can obtain tokens and pass device-based CA if it later becomes compliant), so requiring strong MFA for it is one of the most valuable device controls.',
          ],
        },
        {
          heading: 'Local administrators on Entra joined devices',
          body: [
            '**Manage Additional local administrators on Microsoft Entra joined devices** assigns users to the **Microsoft Entra Joined Device Local Administrator** role, which applies tenant-wide: everyone in it is local admin on every Entra joined device. Because it is a directory role, it can be made eligible through PIM so admin rights are time-bound rather than standing.',
            '**Registering user is added as local administrator on the device during Microsoft Entra join** controls whether the person who performs the join becomes a member of the local Administrators group on that device. It affects local group membership only and does not assign any directory role. With user-driven Autopilot, the deployment profile\'s user account type setting is the other lever for keeping end users standard users.',
          ],
        },
        {
          heading: 'Windows LAPS with Microsoft Entra ID',
          body: [
            'Windows LAPS rotates the password of one local administrator account per device and backs it up to Entra ID (or AD). It works on Entra joined and hybrid joined Windows devices on supported builds, not on registered devices or non-Windows platforms, and needs only Entra ID Free. Two things must both be configured: the tenant switch **Enable Microsoft Entra Local Administrator Password Solution (LAPS)** and a client policy (Intune LAPS policy, or GPO for hybrid devices) with `BackupDirectory` set to Entra ID. The tenant switch alone does nothing on devices.',
            'Reading the password needs `microsoft.directory/deviceLocalCredentials/password/read`, which the built-in Cloud Device Administrator and Intune Administrator roles have. Helpdesk Administrator, Security Administrator and Security Reader can read metadata only (rotation times), not the password. Custom roles and administrative units can scope password recovery, for example to one region\'s devices.',
            'Windows LAPS can reset the password automatically after the managed account is used. `PostAuthenticationResetDelay` defaults to 24 hours (0 to 24) and `PostAuthenticationActions` defaults to 3 (reset password and sign out). Rotation is triggered by use of the account on the device, not by an admin viewing the password. Audit events **Update device local administrator password** and **Recover device local administrator password** record rotations and retrievals.',
          ],
        },
        {
          heading: 'BitLocker recovery keys on device objects',
          body: [
            'When devices are configured to escrow keys, BitLocker recovery keys are stored on the Entra device object. Backup is not automatic: Windows policy must enable it. Device owners can view their own keys at `myaccount.microsoft.com` by default. Admins who can view keys are Cloud Device Administrator, Helpdesk Administrator, Intune Administrator, Security Administrator and Security Reader. Every **Show Recovery Key** action writes an audit entry in the `KeyManagement` category.',
            '**Restrict non-admin users from recovering the BitLocker key(s) for their owned devices** removes self-service access for owners; changing it needs at least Privileged Role Administrator. The trade-off is real: self-service avoids helpdesk calls at the BitLocker recovery screen, but a phished user session could read a key for a device the attacker has physically stolen. Many organisations restrict self-service and add a fast, identity-verified helpdesk path.',
            'Because keys live on the object, deleting the device object deletes the keys. Back them up or confirm they are no longer needed before any device deletion (see DEV-03).',
          ],
        },
        {
          heading: 'Protecting secret retrieval with Conditional Access',
          body: [
            'Microsoft supports Conditional Access policies scoped to the built-in directory roles that can recover LAPS passwords, such as requiring MFA for administrators. Policies targeting administrative unit scoped roles and custom roles are not supported for this, so if recovery is delegated through custom roles, protect those admins with user or group based policies instead.',
            'Treat LAPS and BitLocker retrieval as privileged actions: few people, PIM activation, phishing-resistant MFA, and alerts on unusual retrieval volume. A single user reading dozens of keys in an hour is either a mass recovery event or an attack.',
          ],
        },
      ],
      keyFacts: {
        title: 'Device Settings, LAPS and BitLocker Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Maximum number of devices', 'Default 50; up to 100 or Unlimited; excludes hybrid joined', 'Lower it only together with stale device cleanup'],
          ['MFA to register or join toggle', 'Default No; must be No when a CA Register or join devices policy is used', 'Enforce MFA through Conditional Access'],
          ['Join and MFA toggles do not apply to', 'Hybrid join, Entra joined Azure VMs, Autopilot self-deploying', 'Explains settings that appear to do nothing'],
          ['LAPS join types', 'Entra joined and hybrid joined only (Free licence)', 'Registered devices are not supported'],
          ['LAPS post-authentication defaults', '24-hour delay; action 3 (reset and sign out)', 'Rotation follows use of the account'],
          ['Roles that read LAPS passwords', 'Cloud Device Administrator, Intune Administrator (or custom role)', 'Helpdesk sees metadata only'],
          ['Roles that view BitLocker keys', 'Cloud Device, Helpdesk, Intune, Security Administrator, Security Reader, device owner', 'Every view is audited in `KeyManagement`'],
          ['Change BitLocker self-service restriction', 'At least Privileged Role Administrator', 'Not a Cloud Device Administrator task'],
        ],
      },
      licensing: [
        'Device settings, Windows LAPS and BitLocker key escrow are available with Entra ID Free. Conditional Access (including the Register or join devices user action) needs Entra ID P1. Custom roles for LAPS recovery need P1 or P2.',
        '**Cloud Device Administrator**: read and modify device settings, recover LAPS passwords and view BitLocker keys. **Intune Administrator** and **Windows 365 Administrator** can read device settings only.',
        '**Privileged Role Administrator**: change the BitLocker self-service restriction. **Helpdesk Administrator**: view BitLocker keys and LAPS metadata, but not LAPS passwords.',
      ],
      signals: [
        { source: '`AuditLogs` (Category `KeyManagement`, BitLocker key reads)', tells: 'Who displayed which device\'s recovery key and when.' },
        { source: '`AuditLogs` (`Recover device local administrator password`, `Update device local administrator password`)', tells: 'LAPS retrievals and rotations per device.' },
        { source: '`AuditLogs` (device registration policy changes)', tells: 'Changes to device settings such as quota, join scope and LAPS enablement.' },
        { source: '`SigninLogs` for the Register or join devices user action', tells: 'Whether registrations were challenged for MFA and which authentication method satisfied it.' },
        { source: 'Windows LAPS event log on the device (10041, 10042, 10044, 10029)', tells: 'Detected use of the account, grace period expiry, successful rotation and backup to Entra.' },
        { source: 'Intune encryption report', tells: 'Which devices are encrypted and whether their recovery key is escrowed.' },
      ],
      misconceptions: [
        { myth: 'Setting Require MFA to register or join to Yes breaks Autopilot self-deploying mode.', reality: 'That setting does not apply to self-deploying mode at all. The real reason to leave it at No is that Microsoft recommends the Conditional Access user action instead, and requires No when that policy is used.' },
        { myth: 'Turning on LAPS in Device settings starts rotating passwords.', reality: 'Devices also need a client policy that backs up to Entra ID.' },
        { myth: 'Viewing a LAPS password triggers rotation.', reality: 'Post-authentication rotation is triggered by the account being used on the device, after the configured grace period.' },
        { myth: 'Helpdesk Administrators can read LAPS passwords.', reality: 'They can read metadata only. Password read needs Cloud Device Administrator, Intune Administrator or a custom role.' },
        { myth: 'The device quota stops hybrid joined devices from being added.', reality: 'Hybrid joined devices do not count toward it.' },
      ],
      references: [LEARN.manageDevices, LEARN.laps, LEARN.lapsPolicy, LEARN.bitlockerRecovery, LEARN.softDelete],
    },
    enterpriseScenarios: [
      {
        title: 'Hardening device settings and removing standing local admin for 5,000 Entra joined devices',
        situation:
          'A 5,000 person healthcare provider has fully Entra joined Windows fleets built with Autopilot. Today 14 engineers are in the "additional local administrators" list, every user who joined a device is local admin on it, the device quota is 50, BitLocker self-service is open, LAPS is not deployed, and MFA for device registration is enforced only by the legacy toggle.',
        objective:
          'No standing local admin rights, unique rotated local admin passwords on every device, MFA for device registration through Conditional Access, and audited, minimal access to recovery secrets.',
        planning: {
          scope: 'Entra joined and hybrid joined Windows devices for LAPS; all users for the registration policy. Out of scope: shared clinical kiosks using Autopilot self-deploying mode (no user join), which are handled by their own profile, and mobile devices.',
          stakeholders: [
            'Endpoint team: builds the Intune LAPS policy and Autopilot profile changes.',
            'Identity team: device settings, CA policy and PIM for the local admin role.',
            'Service desk: new process for BitLocker recovery and local admin requests.',
            'Clinical IT: confirms no clinical application needs end users as local admins.',
            'Security: approves which roles can read recovery secrets.',
          ],
          prerequisites: [
            'Inventory of apps that fail without local admin rights, and packages or elevation tooling for them.',
            'Windows builds at or above the LAPS-supported updates.',
            'Conditional Access P1 licensing and break-glass exclusions documented.',
            'Service desk verification procedure for BitLocker recovery calls (identity proof before reading a key).',
          ],
          pilot: 'IT department devices (about 200) for three weeks. Deploy the Intune LAPS policy with backup to Entra ID, confirm event 10029 (backup succeeded) and a retrievable password on each device, and test post-authentication rotation by signing in with the account. Create the CA policy for Register or join devices in report-only and confirm expected MFA results. Evidence: LAPS coverage percentage, rotation events, CA report-only outcome, and tickets.',
          rollout: [
            'Phase 1: create the CA Register or join devices policy (report-only for one week, then on), then set the legacy toggle to No.',
            'Phase 2: Intune LAPS policy to all corporate Windows devices; tenant LAPS switch enabled.',
            'Phase 3: move the 14 engineers from additional local administrators to a PIM-eligible assignment of the Entra Joined Device Local Administrator role with approval.',
            'Phase 4: turn off "registering user is added as local administrator" and set Autopilot profiles to standard user for new builds; remove existing local admin users through an Intune account protection policy.',
            'Phase 5: restrict BitLocker self-service, lower the device quota to 15 after stale cleanup (DEV-03), and scope key and password read rights to named roles.',
          ],
          rollback: 'Each setting can be reverted in the portal within minutes. LAPS can be removed by unassigning the policy; the account keeps its last password, which stays retrievable while the device object exists. If removing local admin breaks a clinical app, add the affected users to a time-bound PIM assignment while the app is fixed.',
          monitoring: [
            'Daily: percentage of corporate Windows devices with a LAPS password backed up in the last 30 days (target above 98 percent).',
            'Alert: any user retrieving more than 10 LAPS passwords or BitLocker keys in one hour.',
            'Weekly: devices where non-admin users are still in the local Administrators group (from Intune reporting).',
          ],
          risks: [
            { risk: 'Removing local admin breaks clinical software.', mitigation: 'App inventory and pilot; time-bound PIM fallback.' },
            { risk: 'Restricting BitLocker self-service increases out-of-hours calls.', mitigation: 'Service desk has key read rights and a verification script; staffing reviewed after go-live.' },
            { risk: 'The CA registration policy blocks Autopilot user-driven deployments for users without MFA registered.', mitigation: 'Temporary Access Pass issued for new starters so they satisfy MFA at first sign-in.' },
          ],
        },
        successCriteria: [
          'Zero standing members of the Entra Joined Device Local Administrator role.',
          'More than 98 percent of corporate Windows devices with a rotated LAPS password in Entra.',
          'All device registrations show MFA in sign-in logs.',
          'BitLocker key and LAPS reads limited to named roles and alerted on volume.',
        ],
      },
      {
        title: 'Investigating a spike in BitLocker key reads by a helpdesk account',
        situation:
          'A weekly report shows one helpdesk account displayed 63 BitLocker recovery keys on Saturday night, compared with a normal of two or three per week. The account holds Helpdesk Administrator. No major outage or mass BitLocker recovery event was reported.',
        objective:
          'Decide whether this was legitimate mass recovery or credential misuse, contain if needed, and limit future exposure.',
        planning: {
          scope: 'The helpdesk account, the 63 devices, and the account\'s other activity in the same window.',
          stakeholders: [
            'SOC analyst: leads the investigation.',
            'Service desk manager: confirms whether a recovery event happened.',
            'Endpoint team: checks whether the affected devices are in hand and whether keys should be rotated.',
            'Incident manager: if the verdict is misuse.',
          ],
          prerequisites: [
            'Audit logs available for the period (Log Analytics recommended, see AUD-01).',
            'Intune access to rotate BitLocker keys on affected devices.',
          ],
          pilot: 'Not applicable for an investigation.',
          rollout: [
            'Triage: confirm the volume and pattern from audit logs.',
            'Verify: contact the account owner out of band and check ticket records.',
            'Contain if suspicious: disable the account, revoke sessions, rotate keys on affected devices.',
            'Improve: alerting on key read volume and tighter role assignment.',
          ],
          rollback: 'If the verdict is legitimate, re-enable the account and document the event. Rotated BitLocker keys do not affect users.',
          monitoring: [
            'Alert on more than 10 key reads by one account per hour.',
            'Weekly review of key read volume by account.',
          ],
          risks: [
            { risk: 'Keys already copied cannot be revoked.', mitigation: 'Rotate recovery passwords on affected devices through Intune so the copied keys stop working.' },
            { risk: 'Alerting the attacker before containment.', mitigation: 'Contain first if sign-in evidence is suspicious, then interview.' },
            { risk: 'Disabling a legitimate helpdesk account during a real recovery event leaves users stuck at recovery screens.', mitigation: 'Check for a known recovery event first and have a second key reader on call before disabling.' },
          ],
        },
        investigation: [
          {
            question: 'What exactly was read, and in what pattern?',
            check: 'AuditLogs, Category `KeyManagement`, initiated by the account: devices, timestamps.',
            interpretation: 'Steady reads matching ticket numbers suggest work. Dozens of reads within minutes across unrelated devices suggest bulk harvesting.',
          },
          {
            question: 'Was there a business reason?',
            check: 'Service desk tickets for BitLocker recovery that night; known firmware or update issues that trigger recovery screens.',
            interpretation: 'A firmware update that pushed many devices into recovery explains a spike. No tickets and no incident does not.',
          },
          {
            question: 'Was the sign-in that read the keys legitimate?',
            check: 'SigninLogs for the account: IP, ASN, device ID, compliance, MFA method, risk.',
            interpretation: 'Usual compliant device and location supports legitimacy. A new device, unusual ASN or risk detection points to compromise (see IDP-06).',
          },
          {
            question: 'What else did the account do?',
            check: 'AuditLogs for the same account and window: password resets, MFA resets, group changes.',
            interpretation: 'Key reads combined with password or MFA resets for other users is a strong compromise or insider signal.',
          },
          {
            question: 'Are the affected devices in hand?',
            check: 'Intune last check-in, assigned users, lost or stolen records.',
            interpretation: 'Keys for devices reported lost are the highest risk; rotate those keys first.',
          },
        ],
        decision: {
          title: 'Key Read Verdict Matrix',
          headers: ['Evidence', 'Verdict', 'Action'],
          rows: [
            ['Reads match tickets during a known recovery event, normal sign-in', 'Legitimate', 'Document; tune the alert for incident conditions.'],
            ['No tickets, owner confirms reads but no reason', 'Policy violation', 'Rotate keys, remove role, HR process.'],
            ['Owner denies, sign-in from new device or risky IP', 'Compromise', 'Disable account, revoke sessions, rotate all affected keys, incident response.'],
            ['Reads plus resets of other users', 'Confirmed misuse', 'Full incident response including other affected users.'],
          ],
        },
        successCriteria: [
          'Verdict reached within two hours.',
          'If suspicious: all 63 recovery passwords rotated within 24 hours.',
          'Volume alert on BitLocker and LAPS reads in place.',
          'Key read rights limited to roles that need them.',
        ],
      },
    ],
  },

  // ===================================================================== DEV-03
  'DEV-03': {
    theory: {
      summary:
        'Stale device cleanup is a lifecycle decision made with an imperfect signal. Entra\'s only built-in activity measure is the **activity timestamp** (`approximateLastSignInDateTime`), which is updated at most about every 14 days, can be blank on active devices, and says nothing about a laptop in a drawer during long leave. Microsoft\'s recommended pattern is therefore **disable, wait, then delete**: disabling stops the device authenticating and revokes its tokens, but keeps the object with its BitLocker keys and LAPS password; deletion removes all of that and, outside the soft delete preview, cannot be undone. The plan must also respect who owns each object: hybrid devices are managed from AD, Autopilot and Universal Print devices from their own portals, and Intune-managed devices should be retired in Intune first.',
      concepts: [
        {
          heading: 'What the activity timestamp really measures',
          body: [
            'The timestamp is evaluated when a device authenticates: when a Conditional Access policy requiring managed devices or approved client apps is triggered, when Entra joined or hybrid joined Windows 10 or later devices are active on the network, and when Intune-managed devices check in. It is only overwritten if the new value is more than 14 days (plus or minus 5 days) newer than the stored one, to avoid constant directory writes.',
            'Consequences: a device can look up to about 19 days staler than it is, so Microsoft advises never treating a timestamp younger than 21 days as a stale indicator. Some active devices have a blank timestamp, so scripts that treat blank as stale will disable live devices. The timestamp is a lifecycle signal, not an audit trail; use sign-in logs when you need exact recent activity.',
          ],
        },
        {
          heading: 'Why disable before delete',
          body: [
            'Disabling a device prevents it from authenticating with Entra ID, which blocks resources protected by device-based CA and Windows Hello for Business credentials, and revokes the Primary Refresh Token and refresh tokens on the device. On an Entra joined device, users cannot use the device to sign in to cloud resources; on a hybrid joined device, users might still sign in to the domain but cannot reach Microsoft 365.',
            'A disabled device can be re-enabled instantly, so a false positive (sabbatical, long sick leave, a spare laptop) costs one helpdesk call. Deleting removes BitLocker keys and LAPS passwords stored on the object and, in Microsoft\'s words, there is no way to recover deleted devices. That asymmetry is the whole design: disable is cheap to undo, delete is not, so delete only objects that have stayed disabled through a grace period without anyone asking for them back.',
          ],
        },
        {
          heading: 'Who owns the object: join type decides the cleanup path',
          body: [
            '**Hybrid joined** devices follow your on-premises stale computer policy. For Windows 10 and later, disable or delete the computer in AD and let Entra Connect synchronise the change; deleting only in Entra causes a re-sync as a new Pending object, and disabling only in Entra is undone at the next sync. **Entra joined** and **Entra registered** devices are disabled or deleted in Entra. Deleting a device object never removes the registration on the client; it only stops the device from being used as an identity.',
            '**System-managed devices**, such as Autopilot, should not be deleted from Entra: once deleted they cannot be reprovisioned. Clean them up in Intune\'s Autopilot devices list when the hardware is retired. Microsoft documents what happens if an Autopilot-associated object is deleted and the device is reused: user-driven deployments create a new device object without the ZTDID tag, and self-deploying and pre-provisioning deployments fail because the associated device cannot be found. Universal Print printers are also managed in their own portal.',
          ],
        },
        {
          heading: 'Intune and Entra are two separate records',
          body: [
            'For a device controlled by Intune or another MDM, Microsoft says to retire it in the management system before disabling or deleting it in Entra. Intune\'s own **device cleanup rules** (30 to 270 days, one rule per platform, the shorter one winning if an All platforms rule also exists) only hide stale records from the Intune portal and reports. They trigger no wipe or retire, do not remove the Entra object, and a hidden device reappears if it checks in before its device certificate expires.',
            'Coordinate the two: an Intune rule that hides devices at 90 days and an Entra process that disables at 90 days and deletes at 120 days is consistent. Note also that the Company Portal enters a remediation flow when a device has not checked in for 30 days or more, which can end with a retire so the user re-enrols.',
          ],
        },
        {
          heading: 'Effects on Conditional Access, compliance and groups',
          body: [
            'Compliance state lives on the Entra device object. A disabled object fails device-based CA immediately. A deleted object loses its compliance state; with soft delete (preview), restored devices come back with `IsCompliant` reset to False until the device checks in with its MDM again, so restoring is not an instant fix for CA either.',
            'Stale devices stay in scope of dynamic device groups (see GRP-01), so a stale cleanup reduces processing and gives accurate policy targeting. They also count toward the per-user device quota for joined and registered devices (see DEV-02), which is why users with many dead phones hit "maximum devices" errors.',
          ],
        },
        {
          heading: 'Soft delete (preview) changes the safety net, not the process',
          body: [
            'With device soft delete, deleting an Entra joined, hybrid joined or registered device moves it to a soft-deleted container for up to 30 days. BitLocker keys, LAPS passwords and key material are preserved, the device cannot authenticate, it is hidden from portals and Graph queries (404), its device ID stays reserved, and it counts toward the object quota. Restore is available through Graph or PowerShell only during the preview, by Cloud Device, Intune or Global Administrators. Entra Connect can detect a soft-deleted hybrid device on the next sync and restore it instead of creating a duplicate.',
            'Some device types are still hard deleted immediately (for example devices without a recognised trust type created through Graph, secure VMs with managed identities, non-persistent VDI and printers), and older Azure AD Graph APIs might hard delete. Treat soft delete as a seatbelt for mistakes, keep the disable quarantine, and still back up BitLocker keys you might need.',
          ],
        },
      ],
      keyFacts: {
        title: 'Stale Device Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Activity timestamp update', 'Only when more than 14 days (plus or minus 5) newer', 'Never treat less than 21 days as stale'],
          ['Blank activity timestamp', 'Possible on active devices', 'Exclude blanks from automated disable'],
          ['Microsoft example thresholds', 'Disable at 90 days inactive; delete disabled devices at 120 days', 'A documented, defensible starting point'],
          ['Disable effect', 'Blocks Entra authentication; revokes PRT and refresh tokens', 'Cheap, reversible containment'],
          ['Delete effect', 'Removes BitLocker keys and LAPS password; not recoverable outside soft delete', 'Back up keys first'],
          ['Soft delete (preview)', '30 days; keys and LAPS preserved; restore by Graph or PowerShell', 'Safety net, not a reason to skip quarantine'],
          ['Intune cleanup rules', '30 to 270 days; hide only, no wipe, no Entra delete', 'Run Entra cleanup separately'],
          ['Roles to disable or delete', 'Cloud Device Administrator or Intune Administrator (Windows 365 Administrator can delete)', 'Use a dedicated automation identity'],
        ],
      },
      licensing: [
        'Stale device management in Entra needs no premium licence. Intune device cleanup rules need Intune.',
        '**Cloud Device Administrator** or **Intune Administrator** to disable and delete devices; for automation, an app with `Device.ReadWrite.All` and nothing more.',
        'Restoring soft-deleted devices (preview): Cloud Device Administrator, Intune Administrator or Global Administrator; custom roles are not supported for it.',
        'Hybrid device cleanup needs AD permissions on the computer objects, not Entra roles.',
      ],
      signals: [
        { source: 'Device `approximateLastSignInDateTime` (Activity column)', tells: 'Coarse last activity for staleness, with up to about 19 days lag.' },
        { source: '`SigninLogs` `DeviceDetail.deviceId`', tells: 'Exact recent use of a device that looks stale, before you disable it.' },
        { source: '`AuditLogs` (`Update device` accountEnabled changes, `Delete device`)', tells: 'What the cleanup did, and who re-enabled what.' },
        { source: 'Intune device inventory and Autopilot devices list', tells: 'Last check-in, primary user, and whether the object is Autopilot-registered and must be excluded.' },
        { source: 'AD computer `lastLogonTimestamp` and `pwdLastSet`', tells: 'Authoritative activity for hybrid devices, which are cleaned up in AD.' },
        { source: 'Graph `directory/deletedItems/microsoft.graph.device` (beta)', tells: 'Soft-deleted devices still recoverable during the preview.' },
      ],
      misconceptions: [
        { myth: 'A device that shows no activity for 15 days is stale.', reality: 'The timestamp only updates about every 14 days with variance. Use at least 21 days, and realistically 90.' },
        { myth: 'Deleting a device in Entra unjoins it.', reality: 'Deletion only stops the device being used as an identity; the client still believes it is registered.' },
        { myth: 'Intune cleanup rules remove stale devices from Entra.', reality: 'They hide records in Intune only. Entra objects need their own process.' },
        { myth: 'With soft delete there is no need for a disable stage.', reality: 'Soft delete is a preview, has exclusions and a 30-day limit. Disable first remains Microsoft\'s documented best practice.' },
        { myth: 'Disabling a hybrid device in Entra quarantines it.', reality: 'Entra Connect re-enables it at the next sync. Disable it in AD.' },
      ],
      references: [LEARN.staleDevices, LEARN.softDelete, LEARN.manageDevices, LEARN.intuneCleanup, LEARN.deviceFaq],
    },
    enterpriseScenarios: [
      {
        title: 'Automating a monthly disable-then-delete device lifecycle across a 40,000 object tenant',
        situation:
          'A 12,000 person research organisation has 40,000 device objects: staff laptops (Entra joined), lab PCs (hybrid joined), BYOD phones (registered), Autopilot-registered stock and a few hundred printers. Nothing has ever been deleted. Staff on research sabbaticals are away for six to twelve months, often with encrypted laptops.',
        objective:
          'A monthly automated lifecycle that disables genuinely stale devices, deletes only after quarantine, never touches Autopilot or printer objects, and never loses a BitLocker key someone needs.',
        planning: {
          scope: 'In scope in Entra: Entra joined and registered devices. Hybrid joined lab PCs are in scope through the AD stale computer process, not through Entra. Out of scope: Autopilot-registered objects (`[ZTDId]` in physical IDs), printers, and devices of users with an HR-recorded sabbatical, who get a longer threshold.',
          stakeholders: [
            'Identity team: owns the automation identity and scripts.',
            'Endpoint team: aligns Intune cleanup rules and retires MDM records first.',
            'AD team: runs the hybrid stale computer policy on the same thresholds.',
            'HR: provides a list of staff on long leave or sabbatical.',
            'Information security: approves key backup and deletion thresholds.',
          ],
          prerequisites: [
            'Automation identity with `Device.ReadWrite.All` only, run from a secured automation account, with output logged.',
            'BitLocker key export for devices entering the delete stage, stored in a protected vault with access logging, or confirmation that the user has a newer device.',
            'Exclusion list: Autopilot hardware, printers, sabbatical users\' devices, devices with blank timestamps.',
            'Intune cleanup rule set to 90 days for Windows so both portals agree.',
          ],
          pilot: 'Run the disable stage in report-only mode (list but do not change) for two monthly cycles. For a sample of 200 candidates, check sign-in logs for any use in the last 90 days and check the owner\'s HR status. Evidence: false positive rate (target zero devices with recent sign-ins), number of candidates per join type, and the size of the exclusion list.',
          rollout: [
            'Month 1: disable stage live for registered devices (lowest impact), 90 days inactive.',
            'Month 2: add Entra joined devices, with an email to the primary user 7 days before disable.',
            'Month 3: delete stage live for devices disabled for 30 days or more and inactive 120 days or more, after key backup.',
            'Month 4: hybrid stale computers handled in AD on the same thresholds; Entra follows through sync.',
            'Ongoing: monthly report to security with counts and re-enable requests.',
          ],
          rollback: 'Disabled devices are re-enabled by the service desk in seconds; the device resumes after the user signs in again. Deleted devices are recovered through soft delete (Graph restore) within 30 days if the type is supported; otherwise the device re-registers with `dsregcmd /forcerecovery` or an Autopilot reset, and the archived BitLocker key covers the encrypted disk.',
          monitoring: [
            'Monthly: re-enable requests within 30 days of disable (target below 2 percent of disabled devices; above that, the threshold is too aggressive).',
            'Alert: any device disabled by the automation that appears in sign-in logs within 7 days (indicates a false positive).',
            'Monthly: total device objects per user and users at the device quota.',
          ],
          risks: [
            { risk: 'Sabbatical laptops deleted with their BitLocker keys.', mitigation: 'HR exclusion list, longer threshold, and key archive before delete.' },
            { risk: 'Autopilot objects deleted, breaking reprovisioning.', mitigation: 'Hard exclusion on `[ZTDId]`, and compare against the Autopilot device list every run.' },
            { risk: 'Script treats blank timestamps as stale.', mitigation: 'Blank timestamps are excluded and reviewed manually.' },
            { risk: 'Automation identity misused.', mitigation: 'Single-purpose app, certificate credential, Conditional Access for workload identities where licensed, and audit review.' },
          ],
        },
        successCriteria: [
          'Device objects reduced to within 10 percent of the real device count after six months.',
          'Zero lost BitLocker keys for devices later returned to service.',
          'Zero Autopilot or printer objects deleted by the automation.',
          'Re-enable requests below 2 percent of disabled devices.',
        ],
      },
      {
        title: 'Returning researcher\'s laptop blocked after the cleanup ran',
        situation:
          'A researcher returns from eight months of field work. Their Entra joined laptop shows "Your organization has disabled this device" for Outlook and Teams, and the BitLocker recovery screen appears after a firmware update. The cleanup automation ran last week.',
        objective:
          'Get the researcher working the same day without weakening the lifecycle process, and find out why the exclusion did not catch them.',
        planning: {
          scope: 'One user and one device, then the exclusion process that missed them.',
          stakeholders: [
            'Service desk: first contact and recovery.',
            'Identity team: device state and automation logs.',
            'HR: why the leave was not on the exclusion list.',
            'Endpoint team: re-enrolment and key escrow if the device has to recover with a new identity.',
          ],
          prerequisites: [
            'Cloud Device Administrator (or Intune Administrator) to enable the device and read its BitLocker key.',
            'Access to the automation run logs and the key archive.',
          ],
          pilot: 'Not applicable.',
          rollout: [
            'Verify the user\'s identity out of band before reading any key.',
            'Determine whether the device is disabled, soft-deleted or hard-deleted.',
            'Recover the device and the BitLocker key from the right source.',
            'Fix the exclusion feed.',
          ],
          rollback: 'Not applicable; this is the rollback path of the lifecycle process.',
          monitoring: [
            'Check sign-in logs after recovery to confirm the device authenticates and passes CA.',
            'Monthly reconciliation of HR leave records with the exclusion list.',
          ],
          risks: [
            { risk: 'Reading a BitLocker key for someone impersonating the researcher.', mitigation: 'Identity verification before key disclosure; key reads are audited.' },
            { risk: 'Deleted object means the key is gone.', mitigation: 'Check the key archive and soft-deleted items before declaring data loss.' },
            { risk: 'Fixing one user hides a systemic gap in the exclusion feed.', mitigation: 'Reconcile all current HR leave records against the latest disable run before closing.' },
          ],
        },
        investigation: [
          {
            question: 'Is the device disabled or deleted?',
            check: 'Search All devices by device ID (from Intune, or `dsregcmd /status` once the disk is unlocked); check Graph deleted items for devices.',
            interpretation: 'Present and disabled: enable it. Absent but in deleted items: restore it (preview). Absent everywhere: it was hard deleted.',
          },
          {
            question: 'Where is the BitLocker key?',
            check: 'On the device object if disabled or restored; otherwise in the cleanup key archive.',
            interpretation: 'Disabled devices keep their keys. Hard-deleted devices only have a key if the archive step ran.',
          },
          {
            question: 'Does the device work after enabling or restoring?',
            check: '`dsregcmd /status` shows `DeviceAuthStatus : SUCCESS`; user signs out and in; Intune check-in updates compliance.',
            interpretation: 'If compliance still shows False after a restore, wait for the next Intune check-in; soft delete resets compliance flags.',
          },
          {
            question: 'If hard deleted, how does the device recover?',
            check: 'Run `dsregcmd /forcerecovery` as administrator and sign in, or an Autopilot reset if the device is Autopilot-registered.',
            interpretation: 'Recovery creates a new device identity, so the device needs to re-enrol in Intune and escrow a new BitLocker key.',
          },
          {
            question: 'Why did the exclusion fail?',
            check: 'Automation logs for this device and the HR exclusion feed for the user.',
            interpretation: 'A missing HR record means a process gap; a present record but a processed device means a script bug.',
          },
        ],
        decision: {
          title: 'Recovery Decision Matrix',
          headers: ['Device state', 'Recovery', 'Follow-up'],
          rows: [
            ['Disabled', 'Enable in portal; user signs in again', 'Confirm CA passes; add user to exclusion if leave continues.'],
            ['Soft-deleted (preview), within 30 days', 'Restore through Graph or PowerShell', 'Wait for Intune check-in to clear the compliance reset.'],
            ['Hard-deleted, key archived', 'Unlock with archived key; `dsregcmd /forcerecovery` or Autopilot reset', 'Re-enrol; new key escrowed.'],
            ['Hard-deleted, no key archived', 'Data recovery depends on other backups', 'Treat as a process failure; review delete stage controls.'],
          ],
        },
        successCriteria: [
          'Researcher working the same day.',
          'Root cause of the missed exclusion fixed.',
          'Every device entering the delete stage has an archived key or a recorded reason it is not needed.',
        ],
      },
    ],
  },
};
