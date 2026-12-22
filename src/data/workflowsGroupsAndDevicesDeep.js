export const GROUPS_AND_DEVICES_DEEP_WORKFLOWS = [
  // ==================== DYNAMIC GROUPS & GROUP LICENSING (4 DEEP SCENARIOS) ====================
  {
    id: 'GRP-01',
    domainId: 'groups-licensing',
    scenarioTag: '1. Dynamic User & Device Rules',
    title: 'Dynamic User & Device Groups: Leak-Proof Rules, Validation & Emergency Pause',
    subtitle: 'Author guest-proof user queries, Autopilot ZTDID device rules, pre-save validation & 24h sync brakes',
    oneLiner:
      'Builds leak-proof Dynamic User and Device membership rules with pre-save validation and 24-hour emergency processing pause controls.',
    theory: [
      {
        heading: "What Dynamic Groups Are and the Problem They Solve",
        body: "Dynamic membership groups in Microsoft Entra ID automatically add and remove users or devices based on directory attribute expressions rather than manual administrator assignment. In organizations with frequent hiring, department transfers, hardware refreshes, or contractor onboarding, manual group maintenance creates ticket backlogs and stale access. When an employee leaves or changes roles, static groups often retain outdated memberships long after HR records update. Dynamic groups tie membership directly to authoritative attributes synchronized from HR systems such as Workday or SuccessFactors, on-premises Active Directory, or Intune device enrollment records. Security groups and Microsoft 365 groups both support dynamic membership, though device rules require Security groups. By encoding eligibility criteria as a declarative rule, administrators ensure access, policies, and licenses stay aligned with current identity state without human intervention.",
      },
      {
        heading: "How Rule Evaluation Works Under the Hood",
        body: "Entra ID runs an asynchronous background evaluation service whenever a user or device object is created, updated, or deleted, or when a group's `membershipRule` changes. The evaluator parses the rule expression against directory properties stored in the tenant's identity store. Simple attribute changes on a user or device trigger incremental evaluation for affected dynamic groups, whereas editing a rule or toggling `membershipRuleProcessingState` from `Paused` to `On` triggers a full tenant-wide evaluation pass. During evaluation, the group's `membershipRuleProcessingState` transitions through `Evaluating` and returns to `Succeeded` once membership writes complete. Evaluation latency depends on tenant size, rule complexity, and directory churn, typically completing within minutes for small changes and up to 24 hours during large bulk directory imports.",
      },
      {
        heading: "Key Concepts: Operators, Physical IDs, and Processing States",
        body: "Dynamic rules use a binary and unary expression syntax supporting operators such as `-eq`, `-ne`, `-in`, `-notIn`, `-contains`, `-startsWith`, `-match` (regex), and `-any` for multi-valued collections. Every rule must target either `user` or `device` properties exclusively, as mixed user-device dynamic groups are unsupported. For Windows Autopilot, `device.devicePhysicalIDs` holds bracketed tags such as `[ZTDID]` for Zero Touch Deployment ID and `[OrderID]:<Tag>` for Autopilot Group Tags, which exist on the stub device object before first OOBE sign-in. The `membershipRuleProcessingState` property accepts `On` or `Paused`; pausing halts all adds and removes for up to 24 hours (or until resumed) while preserving existing members, acting as a circuit breaker during bulk HR or AD attribute migrations.",
      },
      {
        heading: "Interactions with Conditional Access, Intune, Licensing, and PIM",
        body: "Dynamic groups are widely used as target scopes for Conditional Access policies, Group-Based Licensing, Intune configuration profiles, and enterprise application assignments. Because evaluation is asynchronous, newly provisioned users or freshly enrolled devices may experience a brief delay before receiving group-targeted Conditional Access exclusions or Intune apps. Dynamic groups cannot be marked `isAssignableToRole` (`Role-assignable = Yes`), so they cannot directly hold Microsoft Entra built-in roles or be used as Privileged Identity Management (PIM) role-eligible groups. However, PIM for Groups can manage eligible assignments to a separate static role-assignable group, while dynamic groups handle birthright application and device policies. Never reference a dynamic group driven by mutable HR attributes inside a Conditional Access break-glass exclusion.",
      },
      {
        heading: "Licensing, Scale Limits, and Rule Ceilings",
        body: "Dynamic membership requires **Microsoft Entra ID P1 or P2** (or a bundle such as Microsoft 365 E3, E5, or Business Premium) for every unique user who is a member of one or more dynamic groups; dynamic device groups also require P1/P2 licensing in the tenant. A single dynamic rule has a hard maximum length of **3,072 characters**; the portal's visual rule builder supports up to **5 expressions**, while the raw `Rule syntax` editor supports unlimited expressions within the 3,072-character limit. Tenants can create up to **15,000** dynamic groups by default. Rules using `user.memberOf` now run as **MemberOf Next** (preview), because the older memberOf preview ended on November 3, 2026. MemberOf Next needs Microsoft Entra ID Governance and the group set to **Standard** priority. Its limits: at most **50** source groups per rule, **1,000** MemberOf Next and Transitive Reports To groups per tenant combined, only direct members of each source group, source groups must have assigned membership (not dynamic), and membership updates twice a day. You can combine it with other expressions, but not with `-match` or `-notMatch`.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A frequent misconception is that `(user.department -eq \"Sales\")` excludes guests and disabled accounts; in reality, B2B `#EXT#` guests and disabled leavers can carry populated `department` values and will match unless `(user.accountEnabled -eq true)` and `(user.userType -eq \"Member\")` are explicitly included. Another misconception is that `Validate Rules` evaluates the entire tenant; it only tests up to 20 manually selected sample users or devices. For rule design, prefer `-in [\"A\", \"B\", \"C\"]` over chained `-or` clauses to stay under the 3,072-character limit and improve readability. Use `device.devicePhysicalIDs -any (_ -contains \"[ZTDID]\")` for Autopilot pre-provisioning rather than `deviceOSType`, because pre-boot Autopilot stub records have a null `deviceOSType` until OOBE completes.",
      },
    ],
    examples: [
      {
        title: "8,500-Employee Healthcare Network: Leak-Proof Department Licensing",
        situation:
          "A regional hospital system syncs 8,500 staff, 1,200 disabled leaver accounts retained for 90 days, and 600 external physician B2B guests into Entra ID. Previously, a rule of `(user.department -eq \"Clinical\")` accidentally assigned paid M365 E3 licenses to disabled leavers and external guests.",
        configuration:
          "Group type: `Security` | Membership type: `Dynamic User` | `isAssignableToRole`: `No`\nRule syntax:\n`(user.accountEnabled -eq true) and (user.userType -eq \"Member\") and (user.department -in [\"Clinical\", \"Nursing\", \"Pharmacy\"])`\nValidated against 1 active nurse, 1 disabled leaver, and 1 B2B guest in `Validate Rules`.",
        result:
          "The 142 disabled accounts and 38 B2B guests with `Clinical` in their department attribute were immediately excluded, reclaiming 180 M365 E3 seats within one evaluation cycle.",
      },
      {
        title: "Global Manufacturing Firm: Pre-Boot Autopilot Device Routing",
        situation:
          "A manufacturer orders 400 factory-floor kiosks and 600 corporate laptops with hardware hashes uploaded by the OEM. Kiosks need a self-deploying Autopilot profile, while laptops need a user-driven profile before any user signs in.",
        configuration:
          "Kiosk group (`Dynamic Device`):\n`(device.devicePhysicalIDs -any (_ -eq \"[OrderID]:Factory-Kiosk\"))`\nCorporate laptop group (`Dynamic Device`):\n`(device.devicePhysicalIDs -any (_ -contains \"[ZTDID]\")) and not (device.devicePhysicalIDs -any (_ -eq \"[OrderID]:Factory-Kiosk\"))`",
        result:
          "All 1,000 pre-staged hardware hashes populated both groups in Intune within 15 minutes of OEM upload, allowing Autopilot profiles to assign before devices left the warehouse.",
      },
      {
        title: "3,200-Seat Financial Services Firm: Safe Workday Department Rename",
        situation:
          "HR planned a weekend Workday reorganization renaming `Wealth Management` to `Private Banking` across 900 employees. Licensing and Conditional Access groups depended on `user.department`.",
        configuration:
          "1. Before the Friday evening Workday export, ran `Update-MgGroup -GroupId $grpId -MembershipRuleProcessingState \"Paused\"` on 4 department-driven dynamic groups.\n2. Executed the Workday rename and verified `user.department` in Entra.\n3. Updated each dynamic rule to include `\"Private Banking\"` and set `MembershipRuleProcessingState` back to `\"On\"`.",
        result:
          "Zero users lost Exchange, Teams, or VPN access during the 14-hour HR sync window, and all 900 users transitioned cleanly once rules were updated and unpaused.",
      },
    ],
    license: 'Entra ID P1 / P2',
    minRole: 'Groups Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/GroupsManagementMenuBlade/~/AllGroups',
    steps: [
      {
        stepNumber: 1,
        title: 'Select Security vs. Microsoft 365 Group & Dynamic Membership Type',
        where: 'Groups → All groups → + New group',
        screenshots: [
          {
            src: 'screenshots/grp-create-new.png',
            caption: 'Creating a Security group with Membership type = Dynamic User or Dynamic Device',
          },
        ],
        clicks: [
          '**Use `Security` Groups for IAM/Intune:** Pick `Group type = Security` for Conditional Access, Licensing, RBAC, and Intune policies (`Microsoft 365` groups provision a Teams/SharePoint/Exchange workspace and cannot contain devices).',
          '**Keep `Role-assignable` = `No`:** Leave `Microsoft Entra roles can be assigned to the group` = `No`—toggling `Yes` permanently disables Dynamic Membership on that group.',
          '**Pick `Dynamic User` or `Dynamic Device`:** Users and devices can never mix inside the same dynamic group.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Author Leak-Proof Dynamic Expressions & Test in Validate Rules',
        where: 'Dynamic membership rules → Edit → Rule syntax  |  Validate Rules (Preview)',
        screenshots: [
          {
            src: 'screenshots/grp-add-dyn-rule.png',
            caption: 'Authoring leak-proof dynamic syntax and verifying sample users before saving',
          },
          {
            src: 'screenshots/grp-update-dyn-rule.png',
            caption: 'Editing complex multi-operator expressions inside the Rule Syntax box',
          },
        ],
        clicks: [
          '**Enforce Both Guardrail Clauses:** Start every employee dynamic query with `(user.accountEnabled -eq true) and (user.userType -eq "Member")` so disabled leavers and B2B `#EXT#` guests never inherit internal apps or licenses.',
          '**Prefer `-in` Arrays Over Chains of `-or`:** Keep total expression length below Entra\'s `3,072-character` rule ceiling and max `5` expressions in the visual builder (unlimited up to `3,072` chars in raw `Rule syntax`).',
          '**Test Before Saving:** Open the `Validate Rules` tab and test `1` matching employee, `1` disabled account, and `1` B2B guest to confirm green-check / red-X accuracy.',
        ],
        copyValue: '(user.accountEnabled -eq true) and (user.userType -eq "Member") and (user.department -in ["Finance", "Legal"])',
        fieldTable: {
          title: 'Production Dynamic User & Device Membership Rule Reference',
          headers: ['Target Scenario', 'Exact Dynamic Rule Syntax', 'Critical Nuance'],
          rows: [
            ['Active Internal Staff Only', '`(user.accountEnabled -eq true) and (user.userType -eq "Member")`', 'Prevents B2B guests & disabled ex-staff from consuming paid licenses'],
            ['Multi-Department Array', '`(user.department -in ["Engineering", "IT", "SecOps"])`', 'Case-insensitive; cleaner and faster to evaluate than chained `-or` clauses'],
            ['All Windows Autopilot PCs', '`(device.devicePhysicalIDs -any (_ -contains "[ZTDID]"))`', 'Matches pre-staged Autopilot hardware hashes even **before** first OOBE boot'],
            ['Autopilot Group Tag (`OrderID`)', '`(device.devicePhysicalIDs -any (_ -eq "[OrderID]:PAW-Tier0"))`', 'Routes specific Autopilot deployment profiles by vendor/Intune Group Tag'],
            ['Corporate Intune Windows 11', '`(device.deviceOSType -eq "Windows") and (device.deviceOwnership -eq "Company")`', 'Separates corporate laptops from personal BYOD (`Personal`) registrations'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Monitor Evaluation Status & Use Pause processing Before Bulk HR Changes',
        where: 'Groups → [Group] → Overview (`Dynamic rule processing status`)  |  Groups → General',
        screenshots: [
          {
            src: 'screenshots/grp-status.png',
            caption: 'Inspecting Dynamic rule processing status (Succeeded / Evaluating) and Last membership change timestamp',
          },
        ],
        clicks: [
          '**Check `Dynamic rule processing status`:** Confirm `Succeeded` and inspect `Last membership change` on the group `Overview` blade after rule edits.',
          '**Engage Emergency 24h Brake Before HR Migrations:** Before running bulk Workday/AD `department` renames, open the group\'s `Dynamic membership rules` (or tenant `Groups → General`) and toggle **`Pause processing`** (`MembershipRuleProcessingState = "Paused"`) so an HR typo cannot strip 10,000 employee accesses mid-day.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Zero Manual Ticket-Driven Group Maintenance',
          text: 'Drive birthright app access, Intune device rings, and SKU licensing directly from authoritative HR (`Workday`/`SuccessFactors`) and device hardware attributes.',
        },
      ],
      exclusions: [
        {
          tag: 'NEVER USE FOR TIER-0 RBAC',
          color: 'rose',
          item: 'Never Grant Privileged Admin Roles via HR Attribute Dynamic Groups',
          note: 'If `Global Admin` or a CA exclusion depended on `user.jobTitle -eq "IT Architect"`, an HR clerk or compromised Workday connector editing `jobTitle` would escalate an account to Tier-0.',
        },
      ],
      nuances: [
        {
          title: 'MemberOf Next Limitations (Read Before Using)',
          body: 'Rules using `user.memberOf -any (group.objectId -in ["<GUID>"])` now run as MemberOf Next (preview), which needs Microsoft Entra ID Governance and Standard priority. (1) You can combine it with other expressions like `user.accountEnabled`, but not with `-match` or `-notMatch`, (2) it does **not** include members of nested groups, (3) it caps at `50` source groups per rule (`1,000` MemberOf Next and Transitive Reports To groups per tenant combined), (4) source groups must have assigned membership, so a dynamic group cannot be a source, and (5) membership updates twice a day, so do not use it where access must change straight away.',
        },
        {
          title: 'On-Premises extensionAttribute1..15 Mapping in Cloud Rules',
          body: 'AD DS `extensionAttribute1` through `extensionAttribute15` sync natively via Entra Connect / Cloud Sync and are referenced in Dynamic Rules as `user.extensionAttribute1` (or `extension_<AppIdWithoutHyphens>_attrName` for custom directory schema extensions).',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Autopilot rule `(device.deviceOSType -eq "Windows")` fails to include brand-new laptops shipped by Dell/Lenovo',
        cause: 'Pre-boot Autopilot stub objects have null `deviceOSType` until Windows OOBE completes its first Entra Join.',
        fix: 'Target Autopilot pre-enrollment profiles using `(device.devicePhysicalIDs -any (_ -contains "[ZTDID]"))` or `[OrderID]:<GroupTag>`.',
        verify: "Open the group in Entra Admin Center (`Members`) or run `Get-MgGroupMember -GroupId <Id>` and confirm the pre-boot device stub appears before OOBE.",
      },
      {
        issue: 'Dynamic group stuck on `Evaluating` for > 24 hours after attribute change',
        cause: 'Tenant-wide directory sync storm or paused `MembershipRuleProcessingState`.',
        fix: 'Verify `MembershipRuleProcessingState == "On"` via `Get-MgGroup`; adding a harmless trailing space to `MembershipRule` and saving forces an immediate re-evaluation.',
        verify: "Check `Overview -> Dynamic rule processing status` transitions to `Succeeded` and `Last membership change` updates to the current timestamp.",
      },
      {
        issue: "B2B guests or disabled leaver accounts appear in an employee-only dynamic group",
        cause: "The rule filters only on `user.department` or `user.companyName` without checking `accountEnabled` or `userType`, and external guests or leavers carry matching attributes.",
        fix: "Prepend `(user.accountEnabled -eq true) and (user.userType -eq \"Member\") and (...)` to the `MembershipRule` and save.",
        verify: "Use `Validate Rules` with a known `#EXT#` guest and a disabled account to confirm red X results, then verify `Members` count drops after evaluation finishes.",
      },
      {
        issue: "Portal rejects rule save with `Dynamic membership rule validation error` or `Rule syntax error`",
        cause: "Rule exceeds the 3,072-character ceiling, uses unsupported operators, or mixes `user.` and `device.` attributes in the same expression.",
        fix: "Replace long `-or` chains with `-in [\"val1\", \"val2\"]`, remove any cross-object (`user.` + `device.`) references, and ensure total length is <= 3,072 characters.",
        verify: "Click `Validate Rules` in the portal or run `Update-MgGroup` and confirm HTTP 204 with no syntax error returned.",
      },
      {
        issue: "`Role-assignable` toggle is greyed out or `Dynamic` membership option is missing when creating a group",
        cause: "`Microsoft Entra roles can be assigned to the group` (`isAssignableToRole`) is mutually exclusive with Dynamic Membership.",
        fix: "Create a standard Security group with `isAssignableToRole = No` for dynamic rules, or use a static role-assignable group if Entra RBAC assignment is required.",
        verify: "Confirm `Membership type` dropdown offers `Dynamic User` and `Dynamic Device` once `Role-assignable` is set to `No`.",
      },
      {
        issue: "`user.memberOf` dynamic rule won't save, or saves but never fills",
        cause: "MemberOf Next needs Microsoft Entra ID Governance and the group set to Standard priority. It also refuses more than 50 source groups, a dynamic group as a source, and the `-match` or `-notMatch` operators.",
        fix: "Check the tenant has ID Governance, set the group to Standard priority, use only assigned source groups (50 at most), and swap any `-match` for `-eq` or `-startsWith`. Combining with `(user.accountEnabled -eq true)` is allowed now.",
        verify: "Rule validation does not work for MemberOf Next, so wait for the next twice-daily update and check **Last membership change** on the group `Overview` blade.",
      },
      {
        issue: "Members were not added or removed for 12+ hours after an HR sync completed",
        cause: "Group `MembershipRuleProcessingState` was left in `Paused` following an earlier maintenance window.",
        fix: "Open `Dynamic membership rules` in the portal and click `Resume processing`, or run `Update-MgGroup -GroupId <Id> -MembershipRuleProcessingState \"On\"`.",
        verify: "Run `(Get-MgGroup -GroupId <Id> -Property MembershipRuleProcessingState).MembershipRuleProcessingState` and confirm it returns `On` and `Last membership change` updates.",
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(14d)
| where Category == "GroupManagement" and OperationName in ("Update group", "Add member to group", "Remove member from group")
| extend Actor = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName)),
         GroupName = tostring(TargetResources[0].displayName)
| project TimeGenerated, OperationName, Actor, GroupName, Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Group.Read.All" -NoWelcome
# Audit all Dynamic User Groups missing mandatory "userType -eq Member" or "accountEnabled -eq true" guardrails
Get-MgGroup -Filter "groupTypes/any(g:g eq 'DynamicMembership')" -All -Property Id,DisplayName,MembershipRule,MembershipRuleProcessingState |
  Where-Object {
      $_.MembershipRule -match "user\\." -and ($_.MembershipRule -notmatch "userType" -or $_.MembershipRule -notmatch "accountEnabled")
  } | Select-Object DisplayName, MembershipRuleProcessingState, MembershipRule | Format-Table -Wrap`,
    deployPs: `Connect-MgGraph -Scopes "Group.ReadWrite.All" -NoWelcome
# Create a leak-proof Dynamic User Group AND demonstrate Emergency Pause toggle
$Grp = New-MgGroup -BodyParameter @{
    DisplayName                   = "SG-DYN-Dept-FinanceAndLegal"
    Description                   = "Active internal Members in Finance or Legal"
    MailEnabled                   = $false
    MailNickname                  = "sg-dyn-finance-legal"
    SecurityEnabled               = $true
    GroupTypes                    = @("DynamicMembership")
    MembershipRule                = '(user.accountEnabled -eq true) and (user.userType -eq "Member") and (user.department -in ["Finance", "Legal"])'
    MembershipRuleProcessingState = "On"
}
# Emergency brake before bulk HR import: Update-MgGroup -GroupId $Grp.Id -MembershipRuleProcessingState "Paused"`,
  },

  {
    id: 'GRP-02',
    domainId: 'groups-licensing',
    scenarioTag: '2. Group-Based Licensing & Cutover',
    title: 'Group-Based Licensing (GBL): Additive Layering, Zero-Outage Cutover & Error Triage',
    subtitle: 'Migrate off direct user licenses without dropping mailboxes & resolve CountViolation / MutuallyExclusive errors',
    oneLiner:
      'Automates M365 license assignment via additive Group-Based Licensing, executes zero-outage direct-license cutovers, and resolves SKU conflict errors.',
    theory: [
      {
        heading: "What Group-Based Licensing Is and the Problem It Solves",
        body: "Group-Based Licensing (GBL) in Microsoft Entra ID binds Microsoft 365, Entra ID, Intune, and Defender product SKUs (and their individual service plans) to security or Microsoft 365 groups rather than individual user accounts. In organizations without GBL, helpdesk teams assign licenses manually per user or via brittle PowerShell scripts that often leave orphaned seats on leavers or omit service plans during department transfers. When a user joins a licensed group, Entra automatically provisions the configured service plans; when the user is removed, Entra automatically reclaims the seat. Combining GBL with Dynamic User Groups or HR-driven provisioning creates an automated joiner-mover-leaver licensing pipeline with auditable assignment paths.",
      },
      {
        heading: "How Additive Evaluation and License Paths Work Under the Hood",
        body: "Entra ID tracks each user's licenses through `licenseAssignmentStates`, where every SKU entry records whether it was assigned directly (`assignedByGroup == null`) or inherited from a specific group (`assignedByGroup == <GroupObjectId>`). When a user receives the same SKU from multiple groups—or from both a direct assignment and a group—Entra merges the enabled service plans additively using a logical union while consuming **only 1 license seat** for that SKU. Service plans disabled in one group remain enabled if another assigned group enables them. When a user leaves one group, Entra recalculates the union across remaining assignment paths before deprovisioning any service plan, which enables zero-downtime cutovers from direct to group-inherited licensing.",
      },
      {
        heading: "Key Concepts: SKUs, Service Plans, UsageLocation, and Error States",
        body: "Every Microsoft product SKU (for example `SPE_E5` for Microsoft 365 E5) contains dozens of granular service plans (such as `EXCHANGE_S_ENTERPRISE`, `MCOSTANDARD`, and `INTUNE_A`). Every licensed user needs a two-letter ISO 3166-1 alpha-2 `UsageLocation` (such as `US`, `GB`, or `AU`). With group-based licensing, a user who has none gets the **tenant's** location, which can be wrong for staff in other countries, and assignment fails if a service isn't offered in that location. If a license assignment fails, `licenseAssignmentStates` records `State = Error` alongside a specific error string: `CountViolation` (insufficient available seats), `MutuallyExclusiveViolation` (conflicting plans across SKUs), `DependencyViolation` (a required prerequisite plan was unchecked), or a usage location where the service isn't available. Failed assignments sit in an error state until the underlying condition is fixed and reprocessed.",
      },
      {
        heading: "Interactions with Exchange Online, Teams, Intune, and Purview",
        body: "Because Exchange Online, SharePoint, Teams, and Intune continuously read provisioned service plans from Entra ID, even a brief unlicensed gap during a migration can trigger soft-deletion of an Exchange Online mailbox (permanently purged after 30 days) or Intune device retirement. Before automating license removal for leavers, organizations must configure Microsoft Purview Retention Policies or Litigation Hold on mailboxes and OneDrive sites; with a hold in place, removing the E3/E5 license converts the mailbox into an **Inactive Mailbox** at zero license cost while preserving data. In addition, Microsoft deprecated the legacy per-group `Licenses` blade in the Entra portal, moving GBL management to the Microsoft 365 Admin Center (`Billing -> Licenses`) and Microsoft Graph (`Set-MgGroupLicense`).",
      },
      {
        heading: "Licensing Requirements and Scale Constraints",
        body: "Group-Based Licensing requires **Microsoft Entra ID P1 or P2** (included in Microsoft 365 E3, E5, Business Premium, and F3) for every user who receives a license through a group. A single group can hold multiple product SKUs, and a user can inherit licenses from multiple groups, though GBL evaluates **direct members only** and never traverses nested groups. There is no hard per-tenant cap on the number of licensing groups, but large tenants should avoid creating hundreds of overlapping licensing groups for the same SKU because each group membership change triggers license recalculation. When `CountViolation` occurs after purchasing more seats, automatic background retries run on a slower backoff schedule, so administrators should trigger manual reprocessing via the portal `Reprocess` action or `Invoke-MgLicenseUser`.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A common misconception is that removing a direct license and adding a group license in the same minute is safe; if the direct removal executes before the group evaluation finishes, the user drops to zero licenses and workloads begin deprovisioning. Always add the group path first, verify `State == Active` on the inherited path, and only then strip the direct assignment. Another misconception is that nested security groups work with GBL; they yield zero licenses to child group members. For clean architecture, create flat, purpose-named Security groups per base SKU (`SG-LIC-Base-M365E3`) and per add-on (`SG-LIC-Addon-Copilot`), never mix base and add-on toggles arbitrarily, and populate `msExchUsageLocation` in on-premises AD during account creation.",
      },
    ],
    examples: [
      {
        title: "4,500-Seat Law Firm: Zero-Outage Direct-to-GBL Cutover",
        situation:
          "A legal firm had 4,500 lawyers and staff holding directly assigned Microsoft 365 E5 licenses, causing frequent license drift and manual offboarding misses. They needed to move 100% of users to Group-Based Licensing without interrupting Exchange or Teams.",
        configuration:
          "1. Created `SG-LIC-Base-M365E5` (Dynamic User: `(user.accountEnabled -eq true) and (user.userType -eq \"Member\")`).\n2. Assigned `SPE_E5` to `SG-LIC-Base-M365E5` in M365 Admin Center.\n3. Waited until all 4,500 users showed `AssignedByGroup != null` and `State == \"Active\"`.\n4. Executed Graph script calling `Set-MgUserLicense -RemoveLicenses @($SkuId)` only where both Direct and Active Inherited paths existed.",
        result:
          "Zero mailboxes were soft-deleted, zero Teams sessions dropped, and consumed E5 seat count remained exactly 4,500 throughout the cutover.",
      },
      {
        title: "12,000-Employee Retail Group: Additive Base + Add-On Layering",
        situation:
          "Store associates used Microsoft 365 F3, corporate staff used M365 E3, and 800 analysts across both populations required Microsoft 365 Copilot and Power BI Pro.",
        configuration:
          "Created four flat Security groups:\n- `SG-LIC-Base-M365F3`\n- `SG-LIC-Base-M365E3`\n- `SG-LIC-Addon-Copilot`\n- `SG-LIC-Addon-PowerBIPro`\nAssigned each SKU to its corresponding group with all required prerequisite service plans enabled.",
        result:
          "Helpdesk ticket volume for license changes dropped by 82%, and analysts moving between retail and corporate retained their Copilot and Power BI Pro add-ons seamlessly.",
      },
      {
        title: "1,800-Seat Biotech Company: Resolving Post-Acquisition MutuallyExclusiveViolation",
        situation:
          "After acquiring a 400-person startup, IT added acquired users to `SG-LIC-Base-M365E5` while they were still in a legacy `SG-LIC-EXO-Plan1` group, triggering `MutuallyExclusiveViolation` errors for 400 users.",
        configuration:
          "1. Audited `LicenseAssignmentStates` via `Get-MgUser` to identify `MutuallyExclusiveViolation`.\n2. Removed `SG-LIC-EXO-Plan1` assignment (or unchecked `Exchange Online (Plan 1)` in the legacy group).\n3. Ran `Invoke-MgLicenseUser` across the 400 affected users.",
        result:
          "All 400 users cleared `MutuallyExclusiveViolation` within 10 minutes and transitioned cleanly to `Exchange Online (Plan 2)` under M365 E5.",
      },
    ],
    license: 'Entra ID P1 / P2 (or M365 Business Premium / E3 / E5)',
    minRole: 'License Administrator + Groups Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/LicensesMenuBlade/~/Products',
    steps: [
      {
        stepNumber: 1,
        title: 'Layer Base & Add-On SKU Groups Cleanly (M365AdminCenter / Entra Licenses)',
        where: 'Billing → Licenses → All products → [Product SKU] → Licensed groups → + Assign',
        screenshots: [
          {
            src: 'screenshots/grp-create-new.png',
            caption: 'Structuring dedicated flat Security Groups per Base SKU (SG-LIC-M365-E3) and Add-On SKU (SG-LIC-Copilot)',
          },
        ],
        clicks: [
          '**Design Additive License Groups:** Create dedicated flat groups per SKU (`SG-LIC-Base-M365E3`, `SG-LIC-Addon-E5Security`, `SG-LIC-Addon-Copilot`)—Entra merges enabled service plans additively across multiple groups while consuming only **1** seat per unique SKU.',
          '**Assign via M365 Admin Center or Graph:** Open `Microsoft 365 Admin Center → Billing → Licenses → [SKU] → Groups → Assign licenses` (note: Microsoft deprecated the legacy per-group `Licenses` sub-blade inside the Entra portal in favor of M365 Admin Center & `Set-MgGroupLicense`).',
        ],
      },
      {
        stepNumber: 2,
        title: 'Execute Zero-Downtime Cutover From Direct User Licenses to GBL',
        where: 'Users → [User] → Licenses (`Assignment Paths: Inherited vs Direct`)',
        screenshots: [
          {
            src: 'screenshots/grp-status.png',
            caption: 'Verifying group processing completion before stripping legacy Direct license assignments',
          },
          {
            src: 'screenshots/grp-processing-error.png',
            caption: 'Triaging Group-Based Licensing errors (CountViolation, MutuallyExclusive, DependencyViolation) & clicking Reprocess',
          },
        ],
        clicks: [
          '**CRITICAL ORDER OF OPERATIONS:** **Never** strip a user\'s `Direct` E3/E5 license *before* their Group-Based License finishes applying—even a 2-minute unlicensed gap can soft-delete an Exchange mailbox or trigger Teams/Intune deprovisioning.',
          '**Step A (Overlap Safely):** Add users to `SG-LIC-Base-M365E5` **first**. A user holding both `Direct` and `Inherited (Group)` paths for the exact same SKU consumes **only 1 license seat**!',
          '**Step B (Strip Direct Path Only):** Once `LicenseAssignmentStates` confirms `State == "Active"` via the Group `AssignedByGroup` GUID, remove strictly the `Direct` assignment (`AssignedByGroup == $null`).',
        ],
        fieldTable: {
          title: 'Group-Based Licensing (GBL) Error Codes & Exact Remediation Matrix',
          headers: ['GBL Error State', 'Root Cause', 'Exact Sysadmin Fix'],
          rows: [
            ['`CountViolation`', 'Purchased SKU seats exhausted (`ConsumedUnits >= PrepaidUnits`)', 'Procure additional seats or purge disabled users, then click **`Reprocess`**'],
            ['Usage location not allowed', 'The user\'s `UsageLocation` (or the tenant location GBL falls back to when it is empty) is a country where the service isn\'t offered', 'Set the correct `UsageLocation` (or AD `msExchUsageLocation`), or remove the user from the licence group'],
            ['`MutuallyExclusiveViolation`', 'Two groups enable incompatible plans (e.g. `EXO Plan 1` + `EXO Plan 2`)', 'Uncheck `Exchange Online (Plan 1)` on the lower-tier SKU group so `Plan 2` wins'],
            ['`DependencyViolation`', 'Admin unchecked a prerequisite plan required by another checked plan', 'Re-enable prerequisite service plan (e.g. `SharePoint` / `Entra ID P1`) in SKU options'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: '100% Automated Joiner / Mover / Leaver SKU Governance',
          text: 'Eliminates manual helpdesk license clicks and automatically reclaims `$57/mo` E5 + `$30/mo` Copilot seats the hour an employee\'s `accountEnabled` flips to `false`.',
        },
      ],
      exclusions: [
        {
          tag: 'DATA RETENTION GUARDRAIL',
          color: 'rose',
          item: 'Enable Purview Retention / Litigation Hold BEFORE Auto-Stripping Leaver E3/E5 Licenses',
          note: 'When a leaver drops out of `SG-LIC-M365-E5` on termination day, their Exchange mailbox is disconnected and kept for **30 days** (another 30 if Exchange delicensing resiliency is turned on), then deleted for good. A mailbox on hold cannot be disconnected this way: removing the licence errors, and it becomes an **Inactive Mailbox** (no licence needed) only once the user account itself is deleted.',
        },
      ],
      nuances: [
        {
          title: 'Nested Groups Receive ZERO Group-Based Licenses',
          body: 'Group-Based Licensing evaluates **direct flat members only**. Nesting `SG-Dept-Sales` inside `SG-LIC-M365-E5` grants **zero** licenses to Sales staff—use a Dynamic User Group or assign the SKU directly to `SG-Dept-Sales`.',
        },
        {
          title: 'Mandatory UsageLocation Attribute on Every Synced User',
          body: 'Microsoft legally cannot activate regional telecom/crypto service plans without a 2-letter ISO-3166 country code (`UsageLocation`, e.g. `"US"`, `"GB"`, `"AU"`). Populate `msExchUsageLocation` in on-prem AD during user creation so GBL succeeds on the very first sync.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Topped up 50 new M365 E5 seats in Billing, yet 12 users still sit in `Error: CountViolation`',
        cause: 'Failed GBL assignments retry on a slow background backoff timer unless manually reprocessed.',
        fix: 'Select the licensing group (or run `Invoke-MgLicenseUser` per affected user) to trigger immediate license reprocessing.',
        verify: "Check `Get-MgUser -UserId <Id> -Property LicenseAssignmentStates` and confirm `Error` equals `None` and `State` equals `Active`.",
      },
      {
        issue: 'Cannot find the `Licenses` blade under `Entra Admin Center → Groups → [Group]`',
        cause: 'Microsoft retired the legacy group-level `Licenses` UI blade inside `entra.microsoft.com`.',
        fix: 'Manage group license assignments in **`admin.microsoft.com → Billing → Licenses → [Product] → Groups`** or via Graph `Set-MgGroupLicense`.',
        verify: "Confirm the group appears under `Billing -> Licenses -> [Product] -> Groups` in `admin.microsoft.com` with status `Active`.",
      },
      {
        issue: "Users in a nested child group receive zero licenses from the parent licensing group",
        cause: "Group-Based Licensing evaluates direct flat members only and never expands nested groups.",
        fix: "Assign the license SKU directly to the child group, or replace the nested structure with a flat Dynamic User Group.",
        verify: "Inspect `Users -> [User] -> Licenses` and confirm the SKU shows `Inherited (<GroupName>)` with `State = Active`.",
      },
      {
        issue: "Newly synced employees fail GBL with `UsageLocation` missing error",
        cause: "The user's `UsageLocation` property is null, preventing Microsoft from activating country-regulated service plans.",
        fix: "Set `UsageLocation` (2-letter ISO code such as `US` or `GB`) via `Update-MgUser -UsageLocation \"US\"` or populate `msExchUsageLocation` in on-premises AD.",
        verify: "Run `(Get-MgUser -UserId <Id> -Property UsageLocation,LicenseAssignmentStates)` and confirm `UsageLocation` is populated and `Error` clears to `None`.",
      },
      {
        issue: "User shows `MutuallyExclusiveViolation` after being added to a new M365 E3/E5 group",
        cause: "Another assigned group enables an incompatible service plan (for example `Exchange Online (Plan 1)` alongside `Exchange Online (Plan 2)`).",
        fix: "Remove the user from the legacy lower-tier licensing group or disable the conflicting service plan in that group's SKU options, then reprocess.",
        verify: "Check `M365 Admin Center -> Billing -> Licenses -> [SKU] -> Groups` for `0` users in error state and verify `LicenseAssignmentStates` shows `Active`.",
      },
      {
        issue: "GBL assignment fails with `DependencyViolation` when assigning an add-on or customized E3/E5 SKU",
        cause: "An administrator unchecked a prerequisite service plan (such as `SharePoint Online` or `Entra ID P1`) required by another enabled plan (such as `Teams` or `Defender`).",
        fix: "Edit the group's license assignment service plans to re-enable the required prerequisite plan, then click `Reprocess`.",
        verify: "Confirm the `DependencyViolation` error disappears from `LicenseAssignmentStates` and the dependent service shows `Success` on the user's `Licenses` blade.",
      },
      {
        issue: "User's Exchange mailbox was soft-deleted during migration from Direct to Group-Based Licensing",
        cause: "The direct license was stripped before the group-inherited license finished evaluating, leaving the user temporarily unlicensed.",
        fix: "Immediately complete the group license assignment (or temporarily re-add the direct license) within 30 days to reconnect the soft-deleted mailbox.",
        verify: "Run `Get-Mailbox -Identity <UPN>` in Exchange Online PowerShell and confirm the mailbox is active and no longer listed under `Get-Mailbox -SoftDeletedMailbox`.",
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(14d)
| where OperationName in ("Change user license", "Assign license to group", "Remove license from group")
| extend Actor = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName)),
         Target = tostring(TargetResources[0].userPrincipalName, TargetResources[0].displayName)
| project TimeGenerated, OperationName, Actor, Target, Result, ResultDescription
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "User.Read.All", "Directory.Read.All" -NoWelcome
# Find ALL users across the tenant currently failing Group-Based License assignment
Get-MgUser -All -Property Id,UserPrincipalName,UsageLocation,LicenseAssignmentStates |
  Where-Object {
      $_.LicenseAssignmentStates | Where-Object { $_.Error -and $_.Error -ne "None" }
  } | ForEach-Object {
      $Errs = ($_.LicenseAssignmentStates | Where-Object { $_.Error -ne "None" } | ForEach-Object { "$($_.Error) (Group:$($_.AssignedByGroup))" }) -join '; '
      [PSCustomObject]@{
          UPN           = $_.UserPrincipalName
          UsageLocation = $_.UsageLocation
          GBLErrors     = $Errs
      }
  } | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "User.ReadWrite.All", "Directory.Read.All" -NoWelcome
# SAFE ZERO-OUTAGE CUTOVER: Remove Direct SKU ONLY on users who ALREADY hold an Active Group-Inherited copy of that exact SKU
$TargetSkuId = "<SKU-GUID-E.G.-SPE_E5>"
Get-MgUser -All -Property Id,UserPrincipalName,LicenseAssignmentStates | ForEach-Object {
    $Direct    = $_.LicenseAssignmentStates | Where-Object { $_.SkuId -eq $TargetSkuId -and $null -eq $_.AssignedByGroup }
    $Inherited = $_.LicenseAssignmentStates | Where-Object { $_.SkuId -eq $TargetSkuId -and $null -ne $_.AssignedByGroup -and $_.State -eq "Active" }
    if ($Direct -and $Inherited) {
        Set-MgUserLicense -UserId $_.Id -AddLicenses @() -RemoveLicenses @($TargetSkuId) | Out-Null
        Write-Host "[+] Stripped redundant Direct SKU from $($_.UserPrincipalName) (Group-Inherited remains Active)" -ForegroundColor Green
    }
}`,
  },

  {
    id: 'GRP-03',
    domainId: 'groups-licensing',
    scenarioTag: '3. Role-Assignable Groups & 500 Cap',
    title: 'Role-Assignable Security Groups (isAssignableToRole), Tier-0 Protection & 500 Cap',
    subtitle: 'Stop Helpdesk/Groups Admins from hijacking Conditional Access exclusions or RBAC groups',
    oneLiner:
      'Prevents Tier-2 helpdesk privilege escalation using `isAssignableToRole` Security Groups while managing Entra\'s hard 500-group tenant quota.',
    theory: [
      {
        heading: "What Role-Assignable Groups Are and the Problem They Solve",
        body: "Role-assignable groups (`isAssignableToRole = true`) are special Microsoft Entra ID security or Microsoft 365 groups engineered to hold Microsoft Entra built-in and custom directory roles, as well as to protect sensitive Conditional Access exclusions. In a standard security group, any `Groups Administrator`, `User Administrator`, or delegated group owner can add or remove members. If a standard group holds an Entra role, Azure Subscription `Owner`, or a Conditional Access MFA exclusion, a lower-privileged helpdesk administrator could add themselves to that group and escalate to Tier-0 privileges. Setting `isAssignableToRole = true` at creation time isolates the group's membership and credential-management surface so only `Global Administrator`, `Privileged Role Administrator`, or explicitly designated group owners can modify it.",
      },
      {
        heading: "How Protection and Immutability Work Under the Hood",
        body: "The `isAssignableToRole` flag is an immutable boolean property stored on the directory group object at creation time; it cannot be toggled on or off afterward. When `isAssignableToRole` is `true`, Entra ID's authorization layer enforces stricter RBAC checks on every Graph API call targeting the group's `/members` or `/owners` navigation properties, rejecting calls from `Groups Administrator` or `User Administrator` unless they are explicit owners. In addition, Entra ID applies **Tier-0 credential protection** to every active member of a role-assignable group, regardless of whether any Entra role is actually assigned to that group. As a result, standard `Helpdesk Administrators` and `Authentication Administrators` are blocked from resetting passwords or MFA methods for any active member.",
      },
      {
        heading: "Key Concepts: Cloud-Only Scope, Flat Membership, and Group Owners",
        body: "Role-assignable groups are strictly **cloud-only**; on-premises Active Directory groups synchronized through Entra Connect or Cloud Sync cannot be marked `isAssignableToRole = true`, preventing an on-premises Active Directory compromise from propagating into Entra Global Administrator. Role-assignable groups only support `Assigned` membership—both Dynamic User/Device rules and nested child groups are prohibited—and only users or service principals can be direct members. Because any designated `Owner` of a role-assignable group can add members without holding `Privileged Role Administrator`, leaving the `Owners` list empty (or governing ownership through PIM for Groups) is essential to maintain Tier-0 integrity.",
      },
      {
        heading: "Interactions with PIM, Conditional Access, and Restricted Management AUs",
        body: "Role-assignable groups integrate directly with **Privileged Identity Management (PIM) for Groups**, allowing users to hold eligible rather than standing membership and activate into the group only after MFA, justification, and approval. For Conditional Access, every `Exclude groups` target should be a role-assignable group (ideally empty at rest and populated via short-lived PIM activations) so Tier-2 admins cannot silently bypass MFA or device compliance policies. For workloads that do not require Entra directory roles—such as Azure Subscription RBAC, Intune Scope Tags, or SQL access—administrators can instead place standard (`isAssignableToRole = false`) groups inside a **Restricted Management Administrative Unit (RMAU)** to block `Groups Administrators` without consuming the 500-group quota.",
      },
      {
        heading: "Licensing and the Hard 500-Group Tenant Ceiling",
        body: "Creating and assigning roles to role-assignable groups works with Entra ID Free, but governing them through **PIM for Groups** and **Restricted Management Administrative Units** requires **Microsoft Entra ID P2** (or Entra ID Governance) for every eligible or assigned user. Every Entra tenant has a hard, non-increasable ceiling of **500 role-assignable groups**, including deleted groups sitting in the 30-day soft-deleted recycle bin. Once a tenant reaches 500 role-assignable groups, any creation request with `isAssignableToRole = true` fails with `Directory_QuotaExceeded` until existing role-assignable groups are permanently purged.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A frequent misconception is that `isAssignableToRole` is only needed when assigning an Entra directory role; in practice, any Conditional Access exclusion group or Tier-0 Azure RBAC group built as a standard security group remains editable by `Groups Administrators`. Another misconception is that soft-deleting an unused role-assignable group immediately frees a quota slot; it still counts toward the 500 limit until permanently deleted from `Deleted groups`. Reserve the 500-group quota strictly for Entra role groups and Conditional Access exclusions, use PIM for Groups with standard groups (inside RMAUs if needed) for Azure/app RBAC, and audit `Owners` regularly.",
      },
    ],
    examples: [
      {
        title: "6,000-Seat Financial Institution: Locking Down Conditional Access Exclusions",
        situation:
          "An audit found that 14 Conditional Access exclusion groups (including the MFA bypass group for break-glass and travel exceptions) were standard Security groups, meaning 45 regional Helpdesk and Groups Administrators could add themselves.",
        configuration:
          "Created replacement groups with `IsAssignableToRole = $true`, `Owners = @()` (empty), and `MembershipType = Assigned`.\nOnboarded each group into **PIM for Groups** requiring MFA + Manager approval + 2-hour max activation.\nUpdated all 14 Conditional Access policies to reference the new `PAG-CA-*` groups and deleted the legacy standard groups.",
        result:
          "Penetration test attempts using a compromised `Groups Administrator` account to add itself to the MFA exclusion group failed with HTTP 403 `Authorization_RequestDenied`.",
      },
      {
        title: "20,000-Employee Enterprise: Reclaiming Exhausted 500-Group Quota",
        situation:
          "An enterprise hit `Directory_QuotaExceeded` at 500/500 role-assignable groups because app teams had been creating `isAssignableToRole = true` groups for every Azure Resource Group `Contributor` assignment.",
        configuration:
          "1. Queried `Get-MgGroup -Filter \"isAssignableToRole eq true\" -All` and identified 340 groups holding only Azure RBAC roles (zero Entra roles, zero CA policies).\n2. Migrated those 340 Azure RBAC assignments to standard Security groups placed inside a Restricted Management Administrative Unit.\n3. Deleted and permanently purged the 340 legacy groups from `Deleted groups`.",
        result:
          "Consumed role-assignable quota dropped from 500/500 to 160/500, restoring headroom for Entra RBAC and Conditional Access governance.",
      },
      {
        title: "1,500-Seat SaaS Company: Protecting Helpdesk From Tier-0 Password Resets",
        situation:
          "Support engineers who held temporary `Global Reader` or `Security Reader` access via a role-assignable group were blocked from getting routine password resets from the Tier-1 Helpdesk when locked out.",
        configuration:
          "Converted the standing role-assignable group memberships into **PIM for Groups** eligible assignments (4-hour max duration).\nUsers remained standard accounts at rest and only entered the `isAssignableToRole = true` group during active troubleshooting.",
        result:
          "Tier-1 Helpdesk regained self-service/assisted password reset capability for those engineers during normal work hours while preserving Tier-0 protection during active elevated sessions.",
      },
    ],
    license: 'Entra ID P1 / P2',
    minRole: 'Privileged Role Administrator / Global Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/GroupsManagementMenuBlade/~/AllGroups',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable isAssignableToRole = Yes at Creation for All Tier-0 & CA Exclusion Groups',
        where: 'Groups → All groups → + New group → `Microsoft Entra roles can be assigned to the group = Yes`',
        screenshots: [
          {
            src: 'screenshots/grp-role-assignable.png',
            caption: 'Enabling the immutable creation-time switch: "Microsoft Entra roles can be assigned to the group = Yes"',
          },
        ],
        clicks: [
          '**Close the Tier-2 Escalation Hole:** Any `Groups Administrator` or `User Administrator` can add themselves to a **standard** Security Group. If that standard group is excluded from a Conditional Access policy or holds Azure Subscription `Owner`, a Tier-2 helpdesk admin instantly escalates to Tier-0.',
          '**Flip Switch at Creation Time (`Immutable`):** Set `Microsoft Entra roles can be assigned to the group` = `Yes` when creating **any** group used for Entra Roles, Conditional Access exclusions, or Tier-0 Azure RBAC—even if you never attach an Entra directory role to it.',
        ],
        fieldTable: {
          title: 'Standard Security Group vs. Role-Assignable Security Group (isAssignableToRole = true)',
          headers: ['Security Property', 'Standard Security Group (`No`)', 'Role-Assignable Group (`Yes`)'],
          rows: [
            ['Who Can Edit Members?', '`User Admin`, `Groups Admin`, `Exchange/Intune Admin`, Owners', '**ONLY** `Global Admin`, `Privileged Role Admin`, or explicit Group Owners'],
            ['Can Helpdesk Reset a Member\'s Password?', '**Yes:** Any `Helpdesk/User Admin` can reset members', '**Blocked:** Only `Global Admin` or `Privileged Auth Admin` can reset members'],
            ['Supports Dynamic Membership?', 'Yes (`Dynamic User` / `Dynamic Device`)', '**No** (`Assigned` only — supports **PIM for Groups** JIT)'],
            ['Supports Nested Child Groups?', 'Yes (in supported workloads)', '**No** (Flat user/SPN members only)'],
            ['Tenant Quota Ceiling', 'Unlimited (directory object quota)', '**Hard limit: `500` groups per Entra tenant**'],
            ['Can Toggle Switch After Creation?', '**Never** (Immutable)', '**Never** (Immutable)'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Conserve Your 500 Role-Assignable Group Quota Across Large Tenants',
        where: 'PIM → Groups  |  Roles & admins → Administrative units',
        screenshots: [
          {
            src: 'screenshots/pim-roles-list.png',
            caption: 'Consolidating role assignments and monitoring usage against the 500 Role-Assignable Group tenant cap',
          },
        ],
        clicks: [
          '**Reserve the 500 Quota Strictly for Entra Roles & CA Exclusions:** Do **not** waste `isAssignableToRole = true` on hundreds of Tier-2 Azure Resource Group `Reader`/`Contributor` groups.',
          '**Use `PIM for Groups` With Standard Groups for Azure/SQL RBAC:** Standard Security Groups (`isAssignableToRole = false`) work natively inside **PIM for Groups** for Azure Subscription RBAC, Intune Scope Tags, and AD Group Writeback without consuming a single slot of your `500` quota. (Place them inside a **Restricted Management AU** if you also want to block `Groups Admins` from editing them.)',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: '100% of Conditional Access Exclusion Groups & Entra Role Groups',
          text: 'Every group referenced under `Exclude groups` in Conditional Access **must** be created with `isAssignableToRole = true` (and ideally kept empty via `PIM-02` JIT) so a compromised `User Administrator` cannot add themselves to bypass MFA or Device Code blocks.',
        },
      ],
      exclusions: [
        {
          tag: 'HIDDEN PASSWORD-RESET SHIELD',
          color: 'emerald',
          item: 'Members of Role-Assignable Groups Automatically Gain Tier-0 Password Reset Protection',
          note: 'The moment a user is an active member of **any** `isAssignableToRole = true` group, Entra automatically blocks standard `User Administrators`, `Helpdesk Administrators`, and `Authentication Administrators` from resetting their password or MFA—even if that group holds zero Entra roles.',
        },
      ],
      nuances: [
        {
          title: 'Beware Making Regular Users Owners of a Role-Assignable Group',
          body: 'An `Owner` of a Role-Assignable Group can add anyone (including themselves) as a member without `Privileged Role Administrator`. Leave `Owners` **empty** (managed solely by PIM-elevated `Privileged Role Admins`) or govern the `Owner` role itself via **PIM for Groups**.',
        },
        {
          title: 'Cannot Sync Role-Assignable Groups From On-Premises AD',
          body: '`isAssignableToRole = true` groups are strictly **cloud-only**. On-premises AD groups synced via Entra Connect cannot be marked role-assignable (preventing an on-prem Domain Admin compromise from escalating directly into Entra Global Admin via group membership sync).',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Helpdesk Admin gets `Insufficient privileges` trying to reset password for a non-admin traveler',
        cause: 'Traveler is currently an active member of a Conditional Access exclusion group built with `isAssignableToRole = true`, which elevates the user into Tier-0 credential protection.',
        fix: 'Move CA exclusion groups to 2-hour auto-expiring **PIM for Groups** (`PIM-02`) so users drop out after travel, or escalate the reset to a `Privileged Authentication Administrator`.',
        verify: "Remove the user from the active role-assignable group (or wait for PIM expiration) and confirm `Helpdesk Administrator` can open `Reset password` without an authorization error.",
      },
      {
        issue: 'Group creation fails with `Directory_QuotaExceeded` when `isAssignableToRole = true` is checked',
        cause: 'Tenant hit the hard **500 Role-Assignable Groups** ceiling.',
        fix: 'Run the PowerShell quota audit in the Troubleshooting & KQL tab to find unused/0-member Role-Assignable groups and replace non-Tier-0 Azure RBAC groups with standard PIM-managed Security Groups.',
        verify: "Run `(Get-MgGroup -Filter \"isAssignableToRole eq true\" -All).Count` plus soft-deleted role-assignable groups and confirm total is below 500, then retry group creation.",
      },
      {
        issue: "Deleted 20 unused role-assignable groups, yet `Directory_QuotaExceeded` still blocks creating a new one",
        cause: "Soft-deleted Microsoft 365 and security groups in the 30-day recycle bin continue counting toward the 500 role-assignable group limit.",
        fix: "Open `Entra Admin Center -> Groups -> Deleted groups` (or use `Remove-MgDirectoryDeletedItem`) and permanently delete the obsolete role-assignable groups.",
        verify: "Confirm `Get-MgDirectoryDeletedItem -DirectoryObjectId` / `Deleted groups` shows 0 obsolete role-assignable groups and `New-MgGroup -IsAssignableToRole:$true` succeeds.",
      },
      {
        issue: "Cannot enable `Microsoft Entra roles can be assigned to the group` on an existing Security group",
        cause: "The `isAssignableToRole` property is immutable after group creation and cannot be modified on existing or on-premises synced groups.",
        fix: "Create a new cloud-only Security group with `IsAssignableToRole = $true`, migrate the role/policy references, and retire the legacy group.",
        verify: "Run `(Get-MgGroup -GroupId <NewId> -Property IsAssignableToRole).IsAssignableToRole` and confirm it returns `True`.",
      },
      {
        issue: "Non-admin user listed as Group Owner can add themselves to a Tier-0 role-assignable group",
        cause: "Group `Owners` on a role-assignable group have full permission to manage its membership, bypassing `Privileged Role Administrator` restrictions.",
        fix: "Remove regular users from `Owners` on all role-assignable groups (`Remove-MgGroupOwnerByRef`) or govern ownership itself via PIM for Groups.",
        verify: "Run `Get-MgGroupOwner -GroupId <Id>` and confirm `Owners` is empty (or contains only governed Tier-0 accounts).",
      },
      {
        issue: "Attempt to add a nested Security group into a role-assignable group fails",
        cause: "Role-assignable groups do not support nested groups; only direct user and service principal members are allowed.",
        fix: "Flatten the membership by adding individual users directly or onboarding users as eligible members in PIM for Groups.",
        verify: "Confirm all direct members in `Get-MgGroupMember -GroupId <Id>` are `#microsoft.graph.user` or `#microsoft.graph.servicePrincipal` objects.",
      },
      {
        issue: "Dynamic membership option is unavailable when creating a role-assignable group",
        cause: "`isAssignableToRole = true` is mutually exclusive with Dynamic User/Device rules to prevent attribute-based privilege escalation.",
        fix: "Keep `Membership type = Assigned` and use PIM for Groups or Access Packages for governed, time-bound membership.",
        verify: "Confirm the group is created with `IsAssignableToRole = True` and `GroupTypes` does not contain `DynamicMembership`.",
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName in ("Add member to group", "Add owner to group")
| where tostring(TargetResources) has "PAG-" or tostring(TargetResources) has "Role"
| extend Actor = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName)),
         GroupName = tostring(TargetResources[0].displayName)
| project TimeGenerated, OperationName, Actor, GroupName, Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Group.Read.All" -NoWelcome
# Check Tenant Quota Usage Against the Hard 500 Role-Assignable Groups Ceiling & Flag Risky Group Owners
$RAGroups = Get-MgGroup -Filter "isAssignableToRole eq true" -All -Property Id,DisplayName,CreatedDateTime -ExpandProperty Owners
Write-Host ("Role-Assignable Groups Consumed: {0} / 500 ({1} remaining)" -f $RAGroups.Count, (500 - $RAGroups.Count)) -ForegroundColor Cyan
$RAGroups | Select-Object DisplayName, CreatedDateTime, @{N='OwnerCount';E={$_.Owners.Count}} |
  Sort-Object OwnerCount -Descending | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "RoleManagement.ReadWrite.Directory", "Group.ReadWrite.All" -NoWelcome
# Create a Protected Role-Assignable Security Group (Zero Standing Owners — Managed Only by Privileged Role Admins)
New-MgGroup -BodyParameter @{
    DisplayName        = "PAG-CA-TempException-JIT"
    Description        = "Protected Role-Assignable CA exception group (Blocks User/Groups Admin tampering)"
    MailEnabled        = $false
    MailNickname       = "pag-ca-tempexception-jit"
    SecurityEnabled    = $true
    IsAssignableToRole = $true
}`,
  },

  {
    id: 'GRP-04',
    domainId: 'groups-licensing',
    scenarioTag: '4. Sprawl Lockdown, Naming & Expiration',
    title: 'M365 Group & Teams Sprawl Control: Creation Lockdown, Naming Policy & Auto-Expiration',
    subtitle: 'Stop uncontrolled Teams/SharePoint sprawl, enforce prefix/blocked-word naming & auto-expire dead workspaces',
    oneLiner:
      'Stops Teams and M365 Group sprawl by restricting self-service creation, enforcing prefix/blocked-word naming policies, and auto-expiring inactive workspaces.',
    theory: [
      {
        heading: "What M365 Group Governance Is and the Problem It Solves",
        body: "By default, every user in a Microsoft 365 tenant can create Microsoft 365 (`Unified`) groups from Microsoft Teams, SharePoint, Planner, Outlook, and Viva Engage. Each created group provisions an Exchange mailbox, a SharePoint team site, a Teams workspace, and a shared calendar. Without governance controls, tenants accumulate thousands of duplicate, abandoned, or ambiguously named workspaces (`Test`, `HR`, `Payroll`), creating SharePoint oversharing risks—especially when Microsoft 365 Copilot indexes accessible sites. Entra ID provides three complementary controls: self-service creation restriction via `Group.Unified` directory settings, automated prefix/suffix naming policies with blocked-word lists, and activity-based group expiration.",
      },
      {
        heading: "How Creation Lockdown, Naming Policies, and Expiration Work Under the Hood",
        body: "Self-service creation for Teams, SharePoint, and Planner is governed by the tenant-wide `Group.Unified` directory setting object in Microsoft Graph (`EnableGroupCreation = false` and `GroupCreationAllowedGroupId = <GUID>`). When a user attempts to create a Team, the workload calls Entra's group creation endpoint, which checks membership in `GroupCreationAllowedGroupId` (including nested groups) before allowing provisioning. Naming policies evaluate at creation and rename time, automatically prepending or appending fixed strings and user attributes (such as `[Department]`) while rejecting names containing blocked words. The Group Expiration service tracks workspace activity signals across SharePoint file views/edits, Teams channel messages, and Outlook group mailbox reads, silently extending `expirationDateTime` whenever activity occurs.",
      },
      {
        heading: "Key Concepts: Group.Unified, Blocked Words, and Silent Auto-Renewal",
        body: "It is important to distinguish the portal toggle `Users can create security groups` (`AuthorizationPolicy.DefaultUserRolePermissions.AllowedToCreateSecurityGroups`) from `Group.Unified`, because the portal toggle in `Groups -> Settings -> General` does not stop Teams or Planner from creating Microsoft 365 groups. Naming policies support custom text and Entra user attributes (`[Department]`, `[Company]`, `[CountryOrRegion]`, `[Office]`), plus a CSV list of up to **5,000 blocked words** (case-insensitive, and only an exact match blocks a name, so blocking `lass` doesn't block `Class`). Group Expiration sets a lifetime (commonly 180 or 365 days) and sends renewal emails 30, 15, and 1 day before expiration only if the group had zero qualifying activity during that period.",
      },
      {
        heading: "Interactions with Teams, SharePoint, Copilot, and Purview",
        body: "Restricting `Group.Unified` creation immediately removes the `Create a team` button for non-authorized users in Microsoft Teams, Planner, and SharePoint, steering requests through an IT-approved intake form or Power Automate workflow. Auto-expiration directly improves Microsoft 365 Copilot security posture by purging stale, unmonitored SharePoint sites that might otherwise surface outdated documents in Copilot grounded search. When an inactive M365 Group expires, it enters a **30-day soft-delete window** where its Team, SharePoint site, and mailbox remain recoverable; if a Microsoft Purview Retention Policy covers the SharePoint site or mailbox, Purview preserves the held content even after the 30-day permanent purge.",
      },
      {
        heading: "Licensing, Limits, and Exempt Roles",
        body: "M365 Group creation restriction, Group Naming Policy (both prefix/suffix and custom blocked words), and Group Expiration Policy all require **Microsoft Entra ID P1 or P2** for every user who is a member of governed M365 groups or allowed to create groups. The custom blocked words list supports up to **5,000 words**, and the `Selected` pilot scope for Group Expiration supports up to **500 groups** before switching to `All`. Admin roles such as `Global Administrator`, `Groups Administrator` and `User Administrator` can still create groups when creation is restricted. The naming policy and blocked words exemption is narrower: only `Global Administrator` and `User Administrator` (plus `Partner Tier 1/2 Support`) are exempt. A `Groups Administrator` still gets the prefix, suffix and blocked words check.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A common misconception is that Group Expiration deletes active Teams; in practice, any SharePoint file view, Teams message, or Outlook group email read resets the expiration clock silently without bothering owners. Another misconception is that Group Expiration applies to Security groups; it applies **only** to Microsoft 365 (`Unified`) groups, whereas Security groups must be governed with Entra Access Reviews or PIM for Groups. For deployment, lock down `Group.Unified` to a trained `SG-Allowed-TeamsCreators` group (or service principal), pilot Expiration on `Selected` groups for 30 days, configure an `it-governance@` fallback address for ownerless groups, and enable the M365 Admin Center ownerless group policy.",
      },
    ],
    examples: [
      {
        title: "7,500-Seat University: Stopping 400 New Teams per Month",
        situation:
          "Students and faculty were creating hundreds of duplicate Teams (`CS101`, `CS101-Fall`, `Test-Team`) every semester, leaving 2,800 abandoned SharePoint sites before a Copilot rollout.",
        configuration:
          "1. Set `Group.Unified` `EnableGroupCreation = \"false\"` and `GroupCreationAllowedGroupId = <SG-Faculty-And-IT-Creators>`.\n2. Deployed Naming Policy: `TEAM_[GroupName]_[Department]`.\n3. Uploaded 120 blocked words (`Dean`, `Payroll`, `Registrar`, `Security`, `Official`).\n4. Enabled Group Expiration = `180 days` for `All` M365 groups with fallback `iam-ops@university.edu`.",
        result:
          "New monthly Team creation dropped by 74%, 1,450 genuinely inactive workspaces auto-expired cleanly over 6 months, and active course Teams auto-renewed with zero owner intervention.",
      },
      {
        title: "3,000-Seat Insurance Firm: Automated Intake Bot With Exemption",
        situation:
          "The firm wanted to block ad-hoc Teams creation by employees while still letting them request standardized workspaces through ServiceNow in under 5 minutes.",
        configuration:
          "Set `EnableGroupCreation = \"false\"` on `Group.Unified` and added only the ServiceNow automation service principal (plus `SG-IT-CollaborationAdmins`) to `GroupCreationAllowedGroupId`.\nConfigured `AllowedToCreateSecurityGroups = $false` in `AuthorizationPolicy`.",
        result:
          "Employees could no longer create shadow Teams or Security groups, while ServiceNow provisioned 100% of approved Teams with sensitivity labels and two named owners.",
      },
      {
        title: "1,200-Seat Media Agency: Recovering an Expired Client Workspace",
        situation:
          "A seasonal campaign Team had no activity for 180 days and its two project managers left the company, so the 30/15/1-day renewal notices went to the ownerless fallback mailbox and the group expired.",
        configuration:
          "1. Located the expired group in `Entra Admin Center -> Groups -> Deleted groups` within 12 days of expiration.\n2. Clicked `Restore group` (equivalent to `Restore-MgDirectoryDeletedItem`).\n3. Assigned two active account directors as owners and renewed the group.",
        result:
          "The Teams channels, 42 GB SharePoint document library, and Planner board were restored intact within 25 minutes.",
      },
    ],
    license: 'Entra ID P1 / P2 (Required for Creation Restriction, Naming Policy & Expiration)',
    minRole: 'Groups Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/GroupsManagementMenuBlade/~/General',
    steps: [
      {
        stepNumber: 1,
        title: 'Restrict Self-Service M365 Group & Teams Creation via Group.Unified',
        where: 'Groups → Settings → General  +  Graph `directorySettings` (`Group.Unified`)',
        screenshots: [
          {
            src: 'screenshots/scen-grp_exp-1.png',
            caption: 'Groups General settings: Controlling self-service Security & Microsoft 365 group creation sprawl',
          },
        ],
        clicks: [
          '**Lock Portal Security Group Creation:** Open `Groups → Settings → General` and set `Self-service group management → Restrict user ability to access groups features in My Groups` / `Users can create security groups` = `No`.',
          '**Lock Teams / Planner / SharePoint M365 Group Creation:** Portal toggles alone do **not** stop Teams/Planner from creating M365 Groups. Configure the `Group.Unified` directory setting via Graph PowerShell (the script in the Automation & Code tab) setting `EnableGroupCreation = false` and delegating creation strictly to `GroupCreationAllowedGroupId` (`SG-Allowed-TeamsCreators`).',
        ],
      },
      {
        stepNumber: 2,
        title: 'Enforce M365 Group Naming Policy (Prefix/Suffix) & Custom Blocked Words',
        where: 'Groups → Settings → Naming policy → Group naming policy & Blocked words',
        screenshots: [
          {
            src: 'screenshots/scen-grp_exp-2.png',
            caption: 'Configuring automated M365 Group Prefix-Suffix naming rules and Blocked Words CSV protection',
          },
        ],
        clicks: [
          '**Standardize Prefix/Suffix:** Open `Groups → Settings → Naming policy → Group naming policy` and enforce `GRP_[GroupName]_[Department]` so every self-created Team, SharePoint site, and group email inherits clean taxonomy automatically.',
          '**Upload Blocked Words CSV:** Open the `Blocked words` tab, download the CSV template, add reserved impersonation terms (`CEO`, `Payroll`, `HR`, `Board`, `Security`, `Helpdesk`, `Legal` — up to `5,000` words), and upload.',
        ],
        fieldTable: {
          title: 'M365 Group Creation, Naming Policy & Expiration Settings Matrix',
          headers: ['Governance Control', 'Exact Configuration Target', 'Recommended Enterprise Baseline & Nuance'],
          rows: [
            ['**Security Group Creation**', '`AuthorizationPolicy` (`AllowedToCreateSecurityGroups`)', 'Set to **`$false`** — prevents employees from creating shadow security groups'],
            ['**M365 Group / Teams Creation**', '`Group.Unified` (`EnableGroupCreation` + `AllowedGroupId`)', '`EnableGroupCreation = false`; allow only trained `SG-Allowed-TeamsCreators` (or IT Request Bot)'],
            ['**Naming Policy & Blocked Words**', '`Groups → Naming policy` (P1 required)', 'Prefix `TEAM_[GroupName]_[Department]` + block `CEO, HR, Payroll, SOC` (`Global` and `User Admins` are exempt; `Groups Admins` are not)'],
            ['**Group Expiration Lifetime**', '`Groups → Expiration` (`180` or `365` days)', '**`180` or `365` days**; active Teams/SPO/Outlook workspaces **auto-renew silently** with zero owner clicks'],
            ['**Ownerless Fallback Contact**', '`Email contact for groups with no owners`', '`it-governance@contoso.com` (+ turn on M365 Admin Center **Ownerless Group Policy** to prompt active members)'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Enable M365 Group Expiration Policy (Silent Activity-Based Auto-Renewal)',
        where: 'Groups → Settings → Expiration',
        screenshots: [
          {
            src: 'screenshots/scen-grp_exp-3.png',
            caption: 'Enabling 180/365-day M365 Group Expiration with ownerless fallback email notification',
          },
          {
            src: 'screenshots/scen-grp_exp-4.png',
            caption: 'Selecting Pilot ("Selected") vs Tenant-Wide ("All") M365 Group Expiration scope',
          },
        ],
        clicks: [
          '**Configure Lifetime & Fallback DL:** Open `Groups → Settings → Expiration`, set `Group lifetime (in days)` = `180` (or `365`), and set `Email contact for groups with no owners` = `iam-governance@contoso.com`.',
          '**Pilot Then Expand to `All`:** Start with `Enable expiration for these Microsoft 365 groups` = `Selected` (up to `500` pilot groups), then switch to `All`.',
          '**Zero Friction on Active Teams:** Entra automatically renews any M365 Group that records SharePoint file views, Teams channel messages, or Outlook group email reads—owners only receive 30/15/1-day renewal emails if a workspace is genuinely dead.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Copilot Readiness & SharePoint Oversharing Hygiene',
          text: 'Uncontrolled M365 Group sprawl creates thousands of abandoned `Public` SharePoint sites that surface stale data inside **Microsoft 365 Copilot** searches—auto-expiration archives/purges dead project workspaces cleanly.',
        },
      ],
      exclusions: [
        {
          tag: '30-DAY RESTORE SAFETY NET',
          color: 'emerald',
          item: 'Expired M365 Groups Soft-Delete for 30 Days (Full Teams + SharePoint + Mailbox Restore)',
          note: 'When an abandoned M365 Group expires, its Team, SharePoint site, Planner tasks, and Mailbox sit in `Groups → Deleted groups` for **30 days** (`Restore-MgDirectoryDeletedItem`) before permanent purge—and Purview Retention Policies still preserve held content.',
        },
      ],
      nuances: [
        {
          title: 'Expiration Applies ONLY to Microsoft 365 Groups (Not Security Groups)',
          body: 'Entra\'s native Group Expiration blade governs `Unified` (**Microsoft 365**) groups only. Standard **Security Groups** never auto-expire via this blade—govern Security Group memberships via **Entra Access Reviews** or **PIM for Groups**.',
        },
        {
          title: 'Exempt Admin Roles Bypass Naming Policies Automatically',
          body: '`Global Administrator`, `User Administrator` and `Partner Tier 1/2 Support` bypass M365 Group Naming Policies and Blocked Words. `Groups Administrator` does not. This lets IT provision clean executive groups like `HR@contoso.com` or `Board@contoso.com`.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Disabled `Users can create Microsoft 365 groups` in Entra portal, yet employees can STILL create Teams in Microsoft Teams.',
        cause: 'The Entra portal checkbox only restricts creation inside the Azure/Entra admin portal (`EnableMSStandarditled`); Microsoft Teams, Planner, and SharePoint check the Graph **`Group.Unified`** directory setting (`EnableGroupCreation`).',
        fix: 'Run the `Group.Unified` Graph PowerShell script in the Automation & Code tab setting `EnableGroupCreation = "false"` and `GroupCreationAllowedGroupId`.',
        verify: "Run `Get-MgBetaDirectorySetting | Where-Object {$_.DisplayName -eq \"Group.Unified\"} | Select-Object -ExpandProperty Values` and confirm `EnableGroupCreation` is `false`, then test with a non-exempt user in Teams.",
      },
      {
        issue: 'Business unit missed 30/15/1-day expiration emails and their Team vanished this morning',
        cause: 'Zero activity occurred for 180 days and the owner ignored renewal emails, placing the M365 Group into 30-day soft-delete.',
        fix: 'Navigate to `Groups → Deleted groups`, select the group within 30 days of expiration, and click **`Restore group`** (Teams/SharePoint/Planner restore completely within ~15–30 minutes).',
        verify: "Confirm the group reappears in `Groups -> All groups` and that the Teams workspace and SharePoint document library are accessible.",
      },
      {
        issue: "Naming policy prefix `GRP_` was not applied when an IT admin created a new Microsoft 365 group",
        cause: "Users holding `Global Administrator` or `User Administrator` are automatically exempt from M365 Group naming policies and blocked words. (`Groups Administrator` is not exempt.)",
        fix: "Test the naming policy using a standard non-admin user who is a member of `GroupCreationAllowedGroupId`, or manually include the desired prefix when creating groups as an admin.",
        verify: "Have a non-admin member of `SG-Allowed-TeamsCreators` create a test Team and confirm `DisplayName` automatically receives the configured prefix/suffix.",
      },
      {
        issue: "Naming policy `[Department]` suffix evaluates to blank or underscores for certain creators",
        cause: "The creator's Entra user object has an empty `Department` attribute, so Entra omits that segment from the generated group name.",
        fix: "Populate `Department` on all user accounts via HR sync or AD, or switch the naming policy attribute to a reliably populated field such as `[Company]` or `[CountryOrRegion]`.",
        verify: "Check `Get-MgUser -UserId <CreatorUPN> -Property Department` is non-empty, then create a test M365 group and inspect its `DisplayName`.",
      },
      {
        issue: "Cannot add more than 500 groups to the `Selected` list in Group Expiration",
        cause: "Entra ID enforces a 500-group ceiling when Group Expiration scope is set to `Selected`.",
        fix: "Switch `Enable expiration for these Microsoft 365 groups` from `Selected` to `All` once the initial pilot is validated.",
        verify: "Open `Groups -> Settings -> Expiration` and confirm `Enable expiration for these Microsoft 365 groups` is set to `All` and saved without error.",
      },
      {
        issue: "Ownerless M365 groups expire without any internal team member noticing",
        cause: "No fallback notification email was configured under `Email contact for groups with no owners`, and the M365 Admin Center ownerless group policy is disabled.",
        fix: "Set `Email contact for groups with no owners` to a monitored governance distribution list and enable the M365 Admin Center ownerless group policy to prompt active members.",
        verify: "Check `Groups -> Settings -> Expiration` confirms the fallback email address is populated and `AuditLogs` shows renewal notifications delivered.",
      },
      {
        issue: "Security groups created last year did not auto-expire after 180 days",
        cause: "Entra Group Expiration only applies to Microsoft 365 (`Unified`) groups; standard Security groups never expire via this setting.",
        fix: "Create recurring **Entra ID Access Reviews** on Security groups (or move privileged Security groups to PIM for Groups) to prune stale memberships.",
        verify: "Confirm Security groups appear under `Identity Governance -> Access Reviews` with an active recurring review schedule.",
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName in ("Add group", "Delete group", "Renew group", "Restore group")
| extend Actor = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName)),
         GroupName = tostring(TargetResources[0].displayName)
| project TimeGenerated, OperationName, Actor, GroupName, Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Directory.Read.All", "Group.Read.All" -NoWelcome
# 1. Verify active Group.Unified directory setting (Teams/M365 Group creation lockdown)
Get-MgBetaDirectorySetting | Where-Object { $_.DisplayName -eq "Group.Unified" } |
  Select-Object -ExpandProperty Values | Format-Table Name, Value -AutoSize

# 2. Find Ownerless Microsoft 365 Groups (Prime sprawl & abandoned data risk)
Get-MgGroup -Filter "groupTypes/any(c:c eq 'Unified')" -All -Property Id,DisplayName,CreatedDateTime -ExpandProperty Owners |
  Where-Object { $_.Owners.Count -eq 0 } | Select-Object DisplayName, CreatedDateTime, Id | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Directory.ReadWrite.All" -NoWelcome
# Lock down self-service Teams / Planner / M365 Group creation strictly to SG-Allowed-TeamsCreators via Group.Unified
$AllowedCreatorsGroupId = "<OBJECT-ID-OF-SG-ALLOWED-TEAMSCREATORS>"
$Template = Get-MgBetaDirectorySettingTemplate | Where-Object { $_.DisplayName -eq "Group.Unified" }
$Existing = Get-MgBetaDirectorySetting | Where-Object { $_.TemplateId -eq $Template.Id }

$Values = @(
    @{ Name = "EnableGroupCreation"; Value = "false" }
    @{ Name = "GroupCreationAllowedGroupId"; Value = $AllowedCreatorsGroupId }
)
if ($Existing) {
    Update-MgBetaDirectorySetting -DirectorySettingId $Existing.Id -Values $Values
} else {
    New-MgBetaDirectorySetting -TemplateId $Template.Id -Values $Values
}`,
  },

  // ==================== DEVICES & DUPLICATE DEVICES (3 DEEP SCENARIOS) ====================
  {
    id: 'DEV-01',
    domainId: 'devices-lifecycle',
    scenarioTag: '1. Join Types & Duplicate Devices',
    title: 'Entra Join Architectures & Eliminating Duplicate Device Objects',
    subtitle: 'Fix Dual-State (Registered + Hybrid) duplicates, re-imaged hostname ghosts & stuck Pending Hybrid joins',
    oneLiner:
      'Resolves duplicate Hybrid and Entra Registered device ghosts using `dsregcmd`, `BlockAADWorkplaceJoin`, and clean Autopilot re-image workflows.',
    theory: [
      {
        heading: "What Entra Device Join Types Are and the Problem Duplicates Cause",
        body: "Microsoft Entra ID supports three device identity states: **Microsoft Entra joined** (`TrustType = AzureAd`), **Microsoft Entra hybrid joined** (`ServerAd`), and **Microsoft Entra registered** (`Workplace`). In enterprise environments, devices frequently accumulate duplicate Entra records for the same physical hostname—most commonly when an Active Directory domain-joined PC is registered as `Workplace` before Hybrid Join completes, or when a PC is bare-metal re-imaged without retiring its prior Entra and Intune objects. Duplicate device records fragment Intune compliance reporting, confuse Dynamic Device Groups, and cause Conditional Access `Require device to be marked as compliant` checks to fail if an authentication flow binds to the stale non-compliant record.",
      },
      {
        heading: "How Device Registration and Primary Refresh Tokens (PRT) Work Under the Hood",
        body: "When a Windows device completes Entra Join or Hybrid Entra Join, the OS generates an asymmetric key pair bound to its hardware **TPM 2.0** and receives an X.509 device certificate from Entra ID containing the device's cryptographic `DeviceId`. During interactive sign-in, Windows presents a device-signed assertion to obtain a **Primary Refresh Token (PRT)**—a JSON Web Token (JWT) containing both user claims and device claims (`deviceId`, compliance, and join state). Conditional Access evaluates `DeviceDetail.deviceId` from the PRT against the corresponding Entra device object. If an administrator deletes the live Entra device object—or if a dual-state `Workplace` registration intercepts sign-in—the TPM certificate no longer matches a valid compliant record and Entra rejects device authentication with `AADSTS700003` or `AADSTS53000`.",
      },
      {
        heading: "Key Concepts: DeviceId vs. ObjectId, SCP, and Pending State",
        body: "Every Entra device carries two distinct GUIDs: `DeviceId` (printed in `dsregcmd /status` and used by Conditional Access `device.deviceId` filters) and `Id` (the directory `ObjectId` expected by Microsoft Graph cmdlets such as `Update-MgDevice -DeviceId <ObjectId>`). For Hybrid Entra Join, domain-joined PCs discover their target Entra tenant through a **Service Connection Point (SCP)** in Active Directory, while Entra Connect synchronizes the computer object. A device showing `Registered = Pending` in Entra means Entra Connect created the stub object before the endpoint ran its `Automatic-Device-Join` scheduled task to upload its TPM certificate into the AD `userCertificate` attribute.",
      },
      {
        heading: "Interactions with Conditional Access, Intune, and Cloud Kerberos Trust",
        body: "Conditional Access policies requiring `Compliant device` or `Microsoft Entra hybrid joined device` rely on accurate `TrustType` and `IsCompliant` synchronization from Intune to Entra ID. Dual-state duplicates (`Hybrid joined` + `Entra registered`) can skew Intune device counts and confuse helpdesk engineers during `Sign-in logs` triage. For new Windows 11 deployments, Microsoft recommends cloud-native **Microsoft Entra joined** paired with **Cloud Kerberos Trust** for Windows Hello for Business rather than Hybrid Entra Join; Entra-joined devices still obtain Kerberos tickets for on-premises SMB file shares and printers without requiring domain controller line-of-sight during Autopilot OOBE.",
      },
      {
        heading: "Licensing, Object Permanence, and Deletion Authority",
        body: "Device registration and Entra Join are included in **Entra ID Free**, while Conditional Access device-compliance enforcement and Dynamic Device Groups require **Entra ID P1/P2** plus **Microsoft Intune**. Device soft delete is now in **preview**: an Entra joined, hybrid joined or registered device that you delete is kept for **30 days** with its BitLocker keys and LAPS password, and you restore it with PowerShell or Microsoft Graph. Other device types, and deletes through older Azure AD Graph tools, are still permanent at once, so treat any delete as possibly final. Deletion authority depends on `TrustType`: `Workplace` (`Entra registered`) ghosts can be deleted directly in Entra; `AzureAd` (`Entra joined`) devices should be retired/wiped in Intune and Entra together; and `ServerAd` (`Hybrid joined`) objects must be deleted or moved out of sync scope in on-premises AD DS rather than deleted directly in Entra.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A frequent misconception is that deleting a `ServerAd` (Hybrid joined) device in the Entra portal cleans up a duplicate; if the PC is still active in AD, deleting it in Entra breaks its live TPM certificate and causes `AADSTS700003` until `dsregcmd /leave` and re-registration occur. Another misconception is that `BlockAADWorkplaceJoin` blocks Intune MAM on personal BYOD PCs; when deployed via domain GPO to corporate AD-joined PCs, it only prevents domain-joined machines from creating redundant `Workplace` registrations. Always verify the live `DeviceId` using `dsregcmd /status` before disabling or deleting any duplicate row, and automate old-object cleanup in bare-metal OSD task sequences.",
      },
    ],
    examples: [
      {
        title: "5,000-Endpoint Healthcare System: Eliminating 1,400 Dual-State Ghosts",
        situation:
          "During a Conditional Access `Require Compliant Device` rollout, 1,400 domain-joined laptops appeared twice in Entra: once as `Microsoft Entra hybrid joined` (`Compliant = Yes`) and once as `Microsoft Entra registered` (`Compliant = N/A`), causing Office 365 sign-in prompts.",
        configuration:
          "1. Deployed GPO setting `HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\WorkplaceJoin\\BlockAADWorkplaceJoin = 1` to all AD workstation OUs.\n2. Ran Graph PowerShell comparing `TrustType == \"Workplace\"` against active `TrustType == \"ServerAd\"` records sharing the same `DisplayName`.\n3. Disabled `Workplace` duplicates for 14 days, then deleted them.",
        result:
          "Dual-state duplicates dropped from 1,400 to 0 within 3 weeks, and Conditional Access `53000` (device not compliant) false-positive blocks fell by 94%.",
      },
      {
        title: "2,200-Seat Engineering Firm: Fixing 180 Stuck 'Pending' Hybrid Devices",
        situation:
          "Remote laptops imaged over VPN showed `Registered = Pending` in Entra `All devices` for weeks and failed Hybrid-only Conditional Access policies.",
        configuration:
          "1. Verified `dsregcmd /status` showed `AzureAdJoined : NO` and `EnterpriseJoined : NO` with `SCP` pointing to the production tenant.\n2. Allowed outbound HTTPS (`443`) to `enterpriseregistration.windows.net` and `login.microsoftonline.com` over split-tunnel VPN, and verified Entra Connect `userCertificate` sync.\n3. Triggered `schtasks /Run /TN \"\\Microsoft\\Windows\\Workplace Join\\Automatic-Device-Join\"`.",
        result:
          "All 180 endpoints completed TPM certificate registration within two Entra Connect sync cycles and transitioned from `Pending` to a valid registration timestamp.",
      },
      {
        title: "3,500-Seat University: Stopping SCCM Bare-Metal Re-Image Ghosts",
        situation:
          "Lab PCs were re-imaged via PXE every semester, leaving 900 orphaned `AzureAd` / `ServerAd` device objects in Entra ID that polluted Dynamic Device Groups.",
        configuration:
          "Added a pre-wipe Graph cleanup step in the OSD/Autopilot reset workflow that queries the retiring machine's `DeviceId` (from `dsregcmd /status`) and retires the Intune/Entra record before re-imaging.\nEnabled an Intune Device Cleanup Rule (90 days inactive) as a secondary safety net.",
        result:
          "Orphaned re-image device records dropped by 88% across the next semester turnover.",
      },
    ],
    license: 'Entra ID Free / P1 + Intune',
    minRole: 'Cloud Device Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_Devices/DevicesMenuBlade/~/Devices',
    steps: [
      {
        stepNumber: 1,
        title: 'Identify Join Types (TrustType) & Spot Duplicate Hostname Patterns',
        where: 'Devices → All devices → Manage view → Columns (`Join Type`, `Enabled`, `MDM`, `Activity`, `Registered`)',
        screenshots: [
          {
            src: 'screenshots/dev-all-devices.png',
            caption: 'Entra All devices blade comparing Microsoft Entra joined, Hybrid joined & Entra registered records',
          },
          {
            src: 'screenshots/dev-details.png',
            caption: 'Inspecting cryptographic Device ID vs Object ID, OS version, MDM & Approximate last activity',
          },
        ],
        clicks: [
          '**Sort by Display Name:** Open `Devices → All devices` to spot identical hostnames appearing twice with different `Join Type` or `Activity` dates.',
          '**Identify Which Record Is Live:** On the physical PC, run `dsregcmd /status` and read `DeviceId` under `Device State`—the Entra row matching that exact `Device ID` is the live OS; the non-matching row is the orphaned ghost.',
        ],
        fieldTable: {
          title: 'Entra Device Join Types (TrustType), PRT Behavior & Deletion Authority Matrix',
          headers: ['Portal Join Type', 'Graph `TrustType`', 'Ownership & PRT Issuance', 'Source of Truth for Deletion'],
          rows: [
            ['`Microsoft Entra joined`', '`AzureAd`', 'Cloud-native corporate Windows/Autopilot; issues hardware TPM **PRT**', 'Delete in **Intune + Entra** (check Autopilot link first)'],
            ['`Microsoft Entra hybrid joined`', '`ServerAd`', 'On-prem AD Domain-Joined + Entra Connect synced; issues **PRT**', 'Delete/move out of sync scope in **On-Premises AD DS**'],
            ['`Microsoft Entra registered`', '`Workplace`', 'Personal BYOD Windows/macOS/iOS/Android (or Dual-State ghost)', 'Safe to Disable/Delete directly in **Entra**'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Block Dual-State Duplicates (BlockAADWorkplaceJoin) & Fix Pending Hybrid Joins',
        where: 'Group Policy / Intune Registry  |  Endpoint `dsregcmd /status`',
        screenshots: [
          {
            src: 'screenshots/dev-details.png',
            caption: 'Correlating dsregcmd /status DeviceId against Entra Device Properties before removing duplicate ghosts',
          },
        ],
        clicks: [
          '**Stop Cause #1 (Premature Workplace Join / Dual-State):** If a user adds a work account in `Settings → Accounts → Access work or school` on an AD domain PC *before* Hybrid Join finishes, Windows creates an extra `Entra registered` (`Workplace`) duplicate. Push registry DWORD `HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\WorkplaceJoin` → `BlockAADWorkplaceJoin = 1` via GPO onto domain PCs.',
          '**Fix Stuck `Registered = Pending` Hybrid Devices:** `Pending` means Entra Connect synced the AD computer object, **before** the PC completed TPM certificate registration (`userCertificate` attribute in AD). Verify line-of-sight to AD + `login.microsoftonline.com`, check SCP via `dsregcmd /status`, and let scheduled task `Automatic-Device-Join` run.',
          '**Stop Cause #2 (USB/PXE Re-Image Ghosts):** Wiping a PC via bare-metal USB/SCCM without retiring its old Entra/Intune record mints a brand-new `DeviceId`—decommission the old `DeviceId` during OSD task sequences.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Before Enforcing `Require Compliant Device` in Conditional Access',
          text: 'Duplicate device objects poison Dynamic Device Groups and distort Intune compliance reporting when stale `Compliant = No` ghosts linger alongside the live `Compliant = Yes` endpoint.',
        },
      ],
      exclusions: [
        {
          tag: 'NEW CORPORATE DEPLOYMENTS',
          color: 'emerald',
          item: 'Deploy Cloud-Native `Microsoft Entra Joined` Over Legacy `Hybrid Joined` for New Laptops',
          note: 'Microsoft explicitly recommends **Entra Joined + Cloud Kerberos Trust** (`WHfB`) for new Windows 11 endpoints—accessing on-prem SMB file shares and AD printers seamlessly with **zero** Hybrid SCP/DC-line-of-sight Autopilot failures.',
        },
      ],
      nuances: [
        {
          title: 'Never Delete an Active Hybrid joined (ServerAd) Object Directly in Entra',
          body: 'Deleting a live `ServerAd` object in the Entra portal invalidates the PC\'s TPM device certificate (`dsregcmd` still thinks it is joined locally while Entra rejects its PRT with `AADSTS700003`), breaking Conditional Access until `dsregcmd /leave` runs elevated on the endpoint.',
        },
        {
          title: 'Device ID vs. Object ID in PowerShell Cmdlets',
          body: 'Just like Apps, every Entra device has **two GUIDs**: `DeviceId` (matches `dsregcmd /status` and Conditional Access `device.deviceId` filters) and `Id` (`ObjectId`, required by Graph cmdlets like `Update-MgDevice -DeviceId <ObjectId>`—confusingly named `-DeviceId` in the Graph SDK even though it expects the directory **Object ID**!).',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Same corporate laptop shows 2 rows: `Microsoft Entra hybrid joined` (`Compliant`) and `Microsoft Entra registered` (`N/A`)',
        cause: 'Dual-State remnant created when the user signed into Office/Teams (`WorkplaceJoin`) prior to Hybrid Join completion.',
        fix: 'Confirm `AzureAdJoined : YES` via `dsregcmd /status` on the PC, push `BlockAADWorkplaceJoin = 1` via GPO, and Disable/Delete the `Microsoft Entra registered` (`TrustType == Workplace`) row.',
        verify: "Search the hostname in `Entra Admin Center -> Devices -> All devices` and confirm only one `Microsoft Entra hybrid joined` row remains with `Enabled = Yes`.",
      },
      {
        issue: 'Admin accidentally deleted a live Entra Joined / Hybrid Joined device in Entra — user is now blocked by Compliant Device CA.',
        cause: 'The device object was deleted, so the local TPM key points to a `DeviceId` that Entra no longer has as active. (With device soft delete in preview, a joined device can be restored with PowerShell or Graph within 30 days.)',
        fix: 'Open an **elevated** `cmd.exe` on the affected PC and run `dsregcmd /forcerecovery` (for Entra Joined) or `dsregcmd /leave` followed by reboot + `schtasks /Run /TN "\\Microsoft\\Windows\\Workplace Join\\Automatic-Device-Join"` (for Hybrid Joined).',
        verify: "Run `dsregcmd /status` and confirm `AzureAdJoined : YES` and `AzureAdPrt : YES`, then check Entra `Sign-in logs` (`Device info`) shows the new `Device ID` and `Compliant = Yes`.",
      },
      {
        issue: "User sign-in fails with `AADSTS700003: The device object was not found in the tenant` on a corporate laptop",
        cause: "The device's Entra object was deleted or disabled while the local OS still holds its old TPM device certificate.",
        fix: "Confirm whether the device object exists by `DeviceId` via `Get-MgDevice -Filter \"deviceId eq '<GUID>'\"`; if missing, re-register the device with `dsregcmd /forcerecovery` (or `dsregcmd /leave` + re-join).",
        verify: "Check `Entra Sign-in logs` for the user and confirm `AADSTS700003` is gone and `Primary Refresh Token` status shows `Yes`.",
      },
      {
        issue: "Hybrid Entra Joined devices remain stuck in `Registered = Pending` for days",
        cause: "Entra Connect synced the AD computer object, but the endpoint cannot reach `enterpriseregistration.windows.net`, lacks a valid SCP, or Entra Connect has not synced `userCertificate` back.",
        fix: "Run `dsregcmd /status` to verify `DomainJoined : YES` and `TenantId` under SCP, ensure HTTPS access to `enterpriseregistration.windows.net` and `login.microsoftonline.com`, and run `Automatic-Device-Join`.",
        verify: "Confirm `Entra Admin Center -> Devices -> All devices` shows a valid date/time under `Registered` instead of `Pending`.",
      },
      {
        issue: "Conditional Access blocks a compliant laptop with `AADSTS53000: Device is not in required device state: compliant`",
        cause: "The user is authenticating through a stale duplicate `DeviceId` or Intune compliance has not synced to the active Entra `DeviceId`.",
        fix: "Compare `DeviceId` in `dsregcmd /status` against `DeviceDetail.deviceId` in Entra `Sign-in logs`, remove any stale duplicate device objects, and trigger an Intune policy sync (`Settings -> Accounts -> Access work or school -> Info -> Sync`).",
        verify: "Confirm `Get-MgDevice -Filter \"deviceId eq '<LiveDeviceId>'\"` shows `IsCompliant = True` and subsequent sign-ins pass Conditional Access.",
      },
      {
        issue: "`Update-MgDevice -DeviceId <GUID>` fails with `Request_ResourceNotFound` even though `dsregcmd /status` shows that exact GUID",
        cause: "Microsoft Graph PowerShell's `-DeviceId` parameter expects the Entra directory `Id` (`ObjectId`), not the cryptographic `DeviceId` from `dsregcmd`.",
        fix: "Look up the directory `Id` first via `$d = Get-MgDevice -Filter \"deviceId eq '<DsregcmdDeviceId>'\"`, then pass `$d.Id` to `Update-MgDevice -DeviceId $d.Id`.",
        verify: "Confirm `Update-MgDevice` completes with exit code 0 and `Get-MgDevice -DeviceId $d.Id` reflects the updated property.",
      },
      {
        issue: "Hybrid-joined device deleted in Entra reappears as `Pending` or fails to re-sync after `dsregcmd /leave`",
        cause: "The on-premises AD computer object was not moved out of sync scope or Entra Connect delta sync has not completed after `dsregcmd /leave`.",
        fix: "Run `dsregcmd /leave` elevated on the PC, run `Start-ADSyncSyncCycle -PolicyType Delta` on the Entra Connect server, reboot the PC, and trigger `Automatic-Device-Join`.",
        verify: "Run `dsregcmd /status` to confirm `AzureAdJoined : YES` and `AzureAdPrt : YES` with a newly minted `DeviceId`.",
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(7d)
| where ResultType in (50135, 700003, 53000, 53003)
| extend DeviceId = tostring(DeviceDetail.deviceId), DisplayName = tostring(DeviceDetail.displayName), TrustType = tostring(DeviceDetail.trustType)
| project TimeGenerated, UserPrincipalName, DisplayName, DeviceId, TrustType, ResultType, ResultDescription
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Device.Read.All" -NoWelcome
# Detect ALL Duplicate Device Hostnames (Dual-State Registered+Hybrid or Re-Image Ghosts) Across Tenant
$AllDevices = Get-MgDevice -All -Property Id,DeviceId,DisplayName,TrustType,AccountEnabled,ApproximateLastSignInDateTime,IsCompliant,OperatingSystem
$AllDevices | Group-Object DisplayName | Where-Object { $_.Count -gt 1 -and $_.Name } | ForEach-Object {
    foreach ($D in $_.Group) {
        [PSCustomObject]@{
            Hostname      = $D.DisplayName
            TrustType     = $D.TrustType # ServerAd=Hybrid | AzureAd=EntraJoined | Workplace=Registered
            Enabled       = $D.AccountEnabled
            Compliant     = $D.IsCompliant
            LastActive    = $D.ApproximateLastSignInDateTime
            CertDeviceId  = $D.DeviceId
            GraphObjectId = $D.Id
        }
    }
} | Sort-Object Hostname, LastActive -Descending | Format-Table -AutoSize`,
    deployPs: `# Run via Domain GPO Startup Script / SCCM on On-Premises AD Domain-Joined PCs to prevent Dual-State Workplace Join duplicates:
$RegPath = "HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\WorkplaceJoin"
if (-not (Test-Path $RegPath)) { New-Item -Path $RegPath -Force | Out-Null }
Set-ItemProperty -Path $RegPath -Name "BlockAADWorkplaceJoin" -Type DWord -Value 1
Write-Host "[+] Enabled BlockAADWorkplaceJoin = 1 (Prevents Dual-State Entra Registered duplicates on Hybrid PCs)" -ForegroundColor Green`,
  },

  {
    id: 'DEV-02',
    domainId: 'devices-lifecycle',
    scenarioTag: '2. Device Settings, LAPS & BitLocker',
    title: 'Device Settings Hardening: Quota Limits, Local Admin Elevation, Cloud LAPS & BitLocker',
    subtitle: 'Lower per-user device quota, eliminate standing local admins with Windows LAPS & avoid the MFA join trap',
    oneLiner:
      'Hardens Entra Device Settings by capping per-user device quotas, rotating local admin passwords via Cloud LAPS, and avoiding enrollment MFA traps.',
    theory: [
      {
        heading: "What Entra Device Settings Hardening Is and the Problem It Solves",
        body: "Microsoft Entra ID's tenant-wide `Device settings` blade controls who can join or register devices, how many devices a user can enroll, who receives local administrator privileges on Entra-joined Windows PCs, and whether users can self-recover BitLocker keys or use Cloud LAPS. Out of the box, Entra defaults allow any user to join up to 50 devices, allow standard users to read BitLocker recovery keys for their owned devices, and grant local administrator rights to whichever user performed the Windows OOBE join. Left unhardened, a compromised account can mint rogue device registrations, extract BitLocker keys from `myaccount.microsoft.com` to mount encrypted drives offline, or retain standing local admin rights across endpoints.",
      },
      {
        heading: "How Local Admin SIDs, LAPS Encryption, and BitLocker Escrow Work",
        body: "During Entra Join, Entra ID embeds specific security identifiers (SIDs) into the device's Primary Refresh Token and local `Administrators` group: `Global Administrators`, the `Microsoft Entra Joined Device Local Administrator` role (`9f06204d-73c1-4d4c-880a-6edb90606fd8`), and by default the joining user unless Windows Autopilot sets `User account type = Standard`. With **Microsoft Entra LAPS** enabled, Intune configures the Windows LAPS CSP on each endpoint to generate a unique randomized local administrator password, encrypt it, and escrow it directly to the Entra device object. BitLocker recovery keys are similarly escrowed to the Entra device object, and setting `AllowedToReadBitlockerKeysForOwnedDevice = false` blocks non-admin users from querying their own keys.",
      },
      {
        heading: "Key Concepts: Device Quota, DEM Accounts, and the Enrollment MFA Trap",
        body: "The `Maximum number of devices per user` setting caps Entra Joined and Entra Registered objects owned by a single user (recommended `10` or `15` instead of the default `50`). Dedicated Intune **Device Enrollment Manager (DEM)** service accounts bypass this Entra per-user cap up to **1,000** Intune-enrolled devices, making them suitable for kiosk/shared staging. On the `Device settings` blade, `Require Multifactor Authentication to register or join devices` is a legacy global toggle that should stay set to **`No`**; enforcing MFA through a **Conditional Access** policy targeting `User actions -> Register or join devices` provides granular exclusions for Autopilot self-deploying profiles, Microsoft Teams Rooms, and trusted staging networks.",
      },
      {
        heading: "Interactions with Intune, PIM, and Audit Logging",
        body: "Device Settings hardening works hand-in-hand with Microsoft Intune and Privileged Identity Management (PIM). Intune Platform Restrictions block personal Windows BYOD joins while allowing corporate Autopilot enrollments, and Intune LAPS policies define password complexity, rotation intervals (such as 30 days), and post-authentication grace periods. Instead of adding standing engineers to `Additional local administrators on all Microsoft Entra joined devices`, organizations assign engineers as **PIM-eligible** for `Microsoft Entra Joined Device Local Administrator`, which activates local admin rights across Entra-joined PCs for a time-bound window. Every Cloud LAPS password view (`RecoverdeviceLocalAdminPass`) and BitLocker key read (`Read BitLocker key`) writes an immutable event to Entra `AuditLogs`.",
      },
      {
        heading: "Licensing, Role Permissions, and Operational Limits",
        body: "Core `Device settings` toggles, Cloud LAPS escrow, and `AllowedToReadBitlockerKeysForOwnedDevice` are supported with **Entra ID Free** and **Microsoft Intune**, while Conditional Access `Register or join devices` policies and PIM eligibility for `Microsoft Entra Joined Device Local Administrator` require **Entra ID P1** and **Entra ID P2** respectively. Intune DEM accounts support up to **1,000** enrolled devices per DEM account (maximum 150 DEM accounts per tenant). Only `Global Administrator` or `Cloud Device Administrator` can view Cloud LAPS passwords by default, while `BitLocker Keys Reader` (custom role) or `Helpdesk Administrator` (when granted permission) can read BitLocker recovery keys.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A common misconception is that enabling `Require MFA to register or join devices = Yes` on the Device Settings blade is the best way to enforce MFA for enrollment; in reality, it has no exclusion mechanism and frequently breaks Autopilot self-deploying, white-glove pre-provisioning, and bulk provisioning packages. Always keep that toggle `No` and use Conditional Access instead. Another misconception is that Autopilot alone removes local admin rights; if a user joins a PC manually through `Settings -> Accounts -> Access work or school`, they still become local admin unless Autopilot `Standard` user mode or an Intune Account Protection policy strips them. Pair Cloud LAPS with standard user accounts and block self-service BitLocker key reads.",
      },
    ],
    examples: [
      {
        title: "4,000-Seat Hospital Network: Eliminating Standing Local Admins & BitLocker Self-Read",
        situation:
          "Clinical workstations had a shared local admin password across 4,000 PCs, and standard users could view their BitLocker recovery keys in `myaccount.microsoft.com`, failing CIS Level 1 compliance.",
        configuration:
          "1. Set `Maximum number of devices per user` = `10` and `Enable Microsoft Entra LAPS` = `Yes` in `Devices -> Device settings`.\n2. Executed `Update-MgPolicyAuthorizationPolicy` with `AllowedToReadBitlockerKeysForOwnedDevice = $false`.\n3. Deployed Intune Windows LAPS policy rotating a dedicated `LocalAdmin` account every 30 days (16 chars).\n4. Moved IT support from `Additional local administrators` to PIM-eligible `Microsoft Entra Joined Device Local Administrator`.",
        result:
          "All 4,000 workstations rotated to unique escrowed LAPS passwords within 72 hours, standard users received `Access Denied` on BitLocker key self-read, and CIS audit findings closed.",
      },
      {
        title: "2,500-Employee Logistics Company: Fixing Broken Autopilot Self-Deploying Kiosks",
        situation:
          "Warehouse barcode kiosks using Autopilot Self-Deploying mode failed mid-OOBE after an admin enabled `Require MFA to register or join devices = Yes` on the Entra Device Settings blade.",
        configuration:
          "1. Reverted `Require MFA to register or join devices` = `No` on `Devices -> Device settings`.\n2. Created a Conditional Access policy targeting `User actions -> Register or join devices`, `All users`, `Grant -> Require multifactor authentication`, excluding `SG-CA-Exclude-AutopilotDEM` and trusted warehouse staging IPs.",
        result:
          "Interactive employee BYOD and laptop enrollments continued requiring MFA, while unattended warehouse kiosks completed Autopilot Self-Deploying enrollment without error.",
      },
      {
        title: "900-Seat Software Firm: Resolving User Device Quota Exhaustion (80180014)",
        situation:
          "QA engineers frequently spun up Windows 11 test VMs and enrolled them in Entra/Intune, hitting the lowered per-user limit of `15` devices and blocking replacement laptop enrollment.",
        configuration:
          "1. Audited `Users -> [User] -> Devices` for QA engineers and disabled/deleted 48 stale VM objects.\n2. Created a dedicated `dem-staging@contoso.com` account assigned as an Intune `Device Enrollment Manager` for shared QA lab provisioning.",
        result:
          "QA engineers immediately enrolled their new corporate laptops without raising the tenant-wide `15`-device cap for general staff.",
      },
    ],
    license: 'Entra ID Free / P1 / P2 + Intune',
    minRole: 'Cloud Device Administrator / Global Administrator (Device Settings)',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_Devices/DevicesMenuBlade/~/DeviceSettings',
    steps: [
      {
        stepNumber: 1,
        title: 'Harden Per-User Device Quota, Cloud LAPS & Additional Local Admins',
        where: 'Devices → Overview → Device settings',
        screenshots: [
          {
            src: 'screenshots/dev-settings.png',
            caption: 'Entra Device settings: Lowering Max devices per user, enabling Windows LAPS & avoiding the Enrollment MFA toggle trap',
          },
        ],
        clicks: [
          '**Lower `Maximum number of devices per user` (`50 → 15`):** Caps rogue PRT device registrations if a user account is compromised (default `50` is far too permissive; Dedicated Intune DEM enrollment accounts ignore this cap up to `1,000` devices).',
          '**Enable `Microsoft Entra Local Administrator Password Solution (LAPS)` = `Yes`:** Unlocks native encrypted backup and automatic rotation of unique local admin passwords on Windows 10/11 endpoints via Intune.',
          '**Audit `Additional local administrators on all Microsoft Entra joined devices`:** Remove individual standing engineers from this global list—grant Workstation Local Admin via **PIM-eligible** role `Microsoft Entra Joined Device Local Administrator` (`9f06204d-73c1-4d4c-880a-6edb90606fd8`) or Cloud LAPS instead.',
        ],
        fieldTable: {
          title: 'Entra Device Settings Blade Hardening Baseline',
          headers: ['Device Settings Toggle', 'Recommended Value', 'Enterprise Security & Operational Reason'],
          rows: [
            ['`Users may join devices to Microsoft Entra`', '`Selected` (Autopilot/Pilot group) or `All` + Intune Enrollment Restrictions', 'Pair with Intune Platform Restrictions blocking personal Windows BYOD joins (`AzureAd`)'],
            ['`Require MFA to register or join devices`', '**`No`** (Enforce inside Conditional Access instead)', 'Setting `Yes` here breaks automated Autopilot self-deploying/DEM flows and conflicts with CA'],
            ['`Maximum number of devices per user`', '**`10` or `15`** (Default is `50`)', 'Limits attacker PRT minting sprawl & forces periodic stale device hygiene'],
            ['`Enable Microsoft Entra LAPS`', '**`Yes`**', 'Escrows per-PC randomized local admin passwords with full RBAC `AuditLogs` trail'],
            ['`Restrict non-admin users from recovering BitLocker`', '**`Yes`**', 'Blocks compromised standard users from reading their own BitLocker recovery key at `myaccount.microsoft.com` to mount drives offline'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Lock Self-Service BitLocker Recovery & Audit LAPS Key Retrievals',
        where: 'Devices → Device settings (`BitLocker`)  |  Devices → All devices → [Device] → BitLocker keys / Local administrator password recovery',
        screenshots: [
          {
            src: 'screenshots/dev-bitlocker.png',
            caption: 'Inspecting escrowed BitLocker recovery keys & Cloud LAPS audited retrieval on the Entra Device object',
          },
        ],
        clicks: [
          '**Block Standard User BitLocker Key Self-Read:** Toggle **`Restrict non-admin users from recovering the BitLocker key(s) for their owned devices = Yes`**! Otherwise a thief or insider with a phished user session can grab the BitLocker 48-digit recovery key from `myaccount.microsoft.com/device-list` and boot from Linux USB to bypass OS EDR.',
          '**Delegate Key Recovery Least-Privilege:** Grant helpdesk strictly the `BitLocker Keys Reader` custom role or `Cloud Device Administrator` (every Cloud LAPS password view fires a high-priority `RecoverdeviceLocalAdminPass` event in `AuditLogs` and triggers post-use password rotation via Intune LAPS policy).',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'CIS Microsoft 365 & Intune Endpoint Baseline',
          text: 'Eliminates shared static local administrator passwords across your fleet and closes the self-service BitLocker offline-boot bypass.',
        },
      ],
      exclusions: [
        {
          tag: 'FAMOUS AUTOPILOT TRAP',
          color: 'rose',
          item: 'Keep `Require Multifactor Authentication to register or join devices` = `No` on the Device Settings Blade',
          note: 'Microsoft recommends leaving this legacy blade toggle **`No`** and enforcing MFA for device registration strictly via a **Conditional Access** policy targeting `User actions → Register or join devices` (which lets you cleanly exclude Autopilot DEM accounts, MTR rooms, or trusted onboarding networks).',
        },
      ],
      nuances: [
        {
          title: 'Who Automatically Gets Local Administrators Rights on an Entra Joined PC?',
          body: 'By default on an Entra Joined Windows PC, Entra adds: (1) `Global Administrators` SID, (2) `Microsoft Entra Joined Device Local Administrator` role SID, and (3) **the user who performed the join**! To ensure employees run as **Standard Users** (zero local admin), assign an **Windows Autopilot Deployment Profile** with `User account type = Standard`.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'User enrolling a new corporate laptop hits `AADSTS50158` or `Maximum number of devices exceeded` (`80180014`)',
        cause: 'User reached the per-user Entra device quota (`15`) due to old replaced phones/VMs still registered under their UPN.',
        fix: 'Open `Users → [User] → Devices`, disable/remove retired devices (or assign the `Device Enrollment Manager` role in Intune strictly to dedicated staging accounts, never regular users).',
        verify: "Check `Users -> [User] -> Devices` shows fewer active devices than the tenant quota, then retry OOBE/Company Portal enrollment and confirm `80180014` clears.",
      },
      {
        issue: "Autopilot Self-Deploying or bulk provisioning fails during device registration with an MFA prompt error",
        cause: "`Require Multifactor Authentication to register or join devices` is set to `Yes` on the `Devices -> Device settings` blade, which has no exclusions.",
        fix: "Set `Require MFA to register or join devices` back to `No` on the Device Settings blade and enforce MFA via a Conditional Access policy targeting `User actions -> Register or join devices` with appropriate exclusions.",
        verify: "Re-run Autopilot Self-Deploying on a test device and confirm enrollment succeeds while `Sign-in logs` shows interactive user joins still satisfy the CA `Register or join devices` policy.",
      },
      {
        issue: "Intune LAPS policy is assigned, but `Local administrator password recovery` in Entra shows no escrowed password",
        cause: "`Enable Microsoft Entra LAPS` is still set to `No` on `Devices -> Device settings`, or the local admin account specified in the Intune policy does not exist on the Windows endpoint.",
        fix: "Toggle `Enable Microsoft Entra LAPS = Yes` in `Devices -> Device settings` and ensure the target local admin account exists (or is created via Intune Account Protection/OMA-URI) before LAPS runs.",
        verify: "Open `Devices -> All devices -> [Device] -> Local administrator password recovery` (or `Get-MgDeviceLocalCredential`) and confirm a valid `Last password rotation` timestamp appears.",
      },
      {
        issue: "Standard user can still view their 48-digit BitLocker recovery key on `myaccount.microsoft.com/device-list`",
        cause: "`AllowedToReadBitlockerKeysForOwnedDevice` in `AuthorizationPolicy` is still `$true` (the default).",
        fix: "Run `Update-MgPolicyAuthorizationPolicy -DefaultUserRolePermissions @{ AllowedToReadBitlockerKeysForOwnedDevice = $false }` (or toggle the setting in `Devices -> Device settings`).",
        verify: "Run `(Get-MgPolicyAuthorizationPolicy).DefaultUserRolePermissions.AllowedToReadBitlockerKeysForOwnedDevice` and confirm it returns `False`, then test as a standard user on `myaccount.microsoft.com`.",
      },
      {
        issue: "Newly Autopilot-provisioned employee is unexpectedly a member of the local `Administrators` group",
        cause: "The assigned Autopilot Deployment Profile has `User account type` set to `Administrator` instead of `Standard`, or the user joined manually outside Autopilot.",
        fix: "Change the Autopilot Deployment Profile `User account type` to `Standard` and use Intune Endpoint Security `Account protection` to enforce local `Administrators` membership.",
        verify: "Run `net localgroup administrators` on a newly provisioned PC and confirm the standard user's UPN is absent.",
      },
      {
        issue: "Helpdesk technician gets `Authorization_RequestDenied` when trying to view a Windows LAPS password in Entra",
        cause: "The technician holds `Helpdesk Administrator` or `User Administrator`, neither of which includes `microsoft.directory/deviceLocalCredentials/password/read`.",
        fix: "Assign the technician `Cloud Device Administrator` (or a custom Entra role containing `microsoft.directory/deviceLocalCredentials/password/read`), ideally via PIM.",
        verify: "Have the technician open `Devices -> [Device] -> Local administrator password recovery -> Show local administrator password` and confirm `AuditLogs` records `RecoverdeviceLocalAdminPass`.",
      },
      {
        issue: "Engineer with PIM-eligible `Microsoft Entra Joined Device Local Administrator` cannot elevate on a Windows PC",
        cause: "The engineer has not activated the role in PIM, or their local Primary Refresh Token (PRT) has not refreshed since PIM activation.",
        fix: "Activate `Microsoft Entra Joined Device Local Administrator` in PIM, then wait up to 4 hours or lock/unlock the workstation (or run `dsregcmd /refreshprt`) to refresh the PRT.",
        verify: "Run `whoami /groups` or test a UAC elevation prompt on the Entra-joined PC and confirm the role SID elevates successfully.",
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName has_any ("Read BitLocker key", "Recover BitLockerKey", "RecoverdeviceLocalAdminPass", "Update device settings")
| extend Actor = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName)),
         TargetDevice = tostring(TargetResources[0].displayName)
| project TimeGenerated, OperationName, Actor, TargetDevice, Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Policy.Read.All", "BitlockerKey.ReadBasic.All" -NoWelcome
# Check whether non-admin users are currently blocked from reading their own BitLocker keys (CIS L1)
$AuthPol = Get-MgPolicyAuthorizationPolicy
Write-Host "DefaultUser AllowedToReadBitlockerKeysForOwnedDevice: $($AuthPol.DefaultUserRolePermissions.AllowedToReadBitlockerKeysForOwnedDevice) (Target: False)" -ForegroundColor Cyan`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.Authorization" -NoWelcome
# CIS L1 Hardening: Block standard non-admin users from self-reading BitLocker recovery keys on owned corporate laptops
Update-MgPolicyAuthorizationPolicy -DefaultUserRolePermissions @{
    AllowedToReadBitlockerKeysForOwnedDevice = $false
}`,
  },

  {
    id: 'DEV-03',
    domainId: 'devices-lifecycle',
    scenarioTag: '3. 2-Stage Stale Device Cleanup',
    title: 'Safe 2-Stage Stale Device Hygiene (90-Day Disable Quarantine → 120-Day Delete)',
    subtitle: 'Revoke stale PRTs at Day 90 without destroying BitLocker/LAPS keys, while protecting Autopilot & Hybrid objects',
    oneLiner:
      'Executes a safe 2-stage stale device cleanup (90-day disable quarantine before 120-day deletion) without destroying BitLocker or LAPS keys.',
    theory: [
      {
        heading: "What 2-Stage Stale Device Cleanup Is and the Problem It Solves",
        body: "Over time, Microsoft Entra tenants accumulate thousands of stale device objects from retired laptops, replaced mobile phones, re-imaged VMs, and unreturned hardware. Stale devices consume per-user device quotas, distort Intune compliance and Dynamic Device Group metrics, and—if still enabled—retain valid cryptographic trust relationships. However, deleting stale device objects immediately at 90 days of inactivity is dangerous because device soft delete is only a **preview** (a 30-day window, restore by PowerShell or Graph only, and some device types skip it). A hard delete permanently destroys its escrowed BitLocker recovery keys and Cloud LAPS passwords, and breaks Windows Autopilot if the object carries a `[ZTDID]` hardware hash. A 2-stage cleanup—disabling at Day 90 and deleting only at Day 120+—revokes access immediately while preserving a 30-day recovery safety net.",
      },
      {
        heading: "How ApproximateLastSignInDateTime and Disable Quarantine Work",
        body: "Entra ID tracks device activity via `ApproximateLastSignInDateTime`. To avoid overwhelming directory replication with writes on every hourly token refresh, Entra updates `ApproximateLastSignInDateTime` **only when the stored timestamp is older than 14 days (with +/- 5 days jitter)**. When Stage 1 sets `AccountEnabled = false` at 90 days, Entra immediately invalidates the device's Primary Refresh Token (PRT) and rejects Conditional Access device checks, while keeping the device object, its `DeviceId`, its BitLocker recovery keys, and its Cloud LAPS credentials intact. If an employee returns from extended leave, re-enabling the object (`AccountEnabled = true`) restores full trust within minutes.",
      },
      {
        heading: "Key Concepts: Protected Cohorts (Autopilot ZTDID and Hybrid ServerAd)",
        body: "Automated stale device cleanup must explicitly exclude two cohorts. First, **Windows Autopilot devices** carry `[ZTDID]` in `devicePhysicalIds` (and `systemLabels` such as `M365Managed`); deleting an Autopilot-linked Entra stub breaks future Autopilot OOBE resets on that physical laptop, so Autopilot hardware should only be retired from Intune's Autopilot Devices blade when the asset is physically decommissioned. Second, **Microsoft Entra hybrid joined** (`TrustType = ServerAd`) devices are mastered in on-premises Active Directory; deleting them directly in Entra causes Entra Connect to recreate them or leaves orphaned states, so Hybrid cleanup must be driven by disabling or deleting the computer object in on-premises AD DS.",
      },
      {
        heading: "Interactions with BitLocker, Cloud LAPS, Intune, and Conditional Access",
        body: "Because BitLocker recovery keys and Windows LAPS passwords are stored as attributes/linked credentials on the Entra device object, Stage-1 disabling preserves emergency recovery access if a quarantined laptop is powered on months later with a forgotten PIN or OS boot failure. In Conditional Access, disabling a stale device immediately blocks `Require compliant device` and `Require Microsoft Entra hybrid joined device` grants—stopping stolen or lost laptops from obtaining new tokens. Before Stage-2 deletion (`Remove-MgDevice`) at Day 120+, administrators should also retire or delete the matching Intune managed device record (excluding active Autopilot hardware hashes) so Intune and Entra remain synchronized.",
      },
      {
        heading: "Licensing, Thresholds, and Operational Limits",
        body: "Viewing, disabling, and deleting Entra device objects via the portal or Microsoft Graph (`Update-MgDevice`, `Remove-MgDevice`) requires **Entra ID Free** and the `Cloud Device Administrator` or `Global Administrator` role. Because `ApproximateLastSignInDateTime` updates only every ~14 days (+/- 5 days), Microsoft recommends never setting an inactivity threshold shorter than **45 to 60 days**; **90 days** for Stage-1 disable and **120+ days** (with `AccountEnabled == false`) for Stage-2 delete is the standard enterprise baseline. Note that `ApproximateLastSignInDateTime` can be null on newly staged Autopilot devices that have never signed in—always check `$_.ApproximateLastSignInDateTime -ne $null` before comparing dates.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A common misconception is that `ApproximateLastSignInDateTime` reflects yesterday's sign-in; because of the 14-day (+/- 5 days) update throttle, a device used yesterday may still show a timestamp from 12 days ago. Another misconception is that Intune's `Device cleanup rules` delete Entra device objects; Intune cleanup rules only hide or remove the **Intune** management record and leave the Entra ID device object untouched. Implement an automated monthly Azure Automation runbook (or Logic App) that exports BitLocker/LAPS metadata if required by compliance, disables non-Autopilot, non-Hybrid cloud devices at >= 90 days, and deletes only devices that have remained disabled for >= 30 additional days.",
      },
    ],
    examples: [
      {
        title: "6,000-Endpoint Consulting Firm: Recovering a Laptop After 105-Day Sabbatical",
        situation:
          "A consultant returned from a 105-day sabbatical and their laptop failed sign-in with `AADSTS700003` because Stage-1 cleanup had disabled the device at Day 90.",
        configuration:
          "1. Helpdesk located the device in `Entra Admin Center -> Devices -> All devices` (`AccountEnabled = No`).\n2. Clicked `Enable` (`Update-MgDevice -DeviceId $id -AccountEnabled:$true`).\n3. User locked and unlocked Windows (or ran `dsregcmd /refreshprt`).",
        result:
          "The laptop's existing TPM PRT, Intune compliance, and BitLocker keys resumed working in under 3 minutes with zero re-imaging or helpdesk deskside visit.",
      },
      {
        title: "9,500-Seat Healthcare Organization: Monthly Automated 90/120-Day Runbook",
        situation:
          "Entra ID held 18,400 device objects for 9,500 active staff, causing users to hit the 15-device quota and skewing Intune compliance dashboards.",
        configuration:
          "Deployed an Azure Automation PowerShell runbook using Managed Identity (`Device.ReadWrite.All`):\n- Filtered out `TrustType == \"ServerAd\"` and `PhysicalIds -match \"\\[ZTDID\\]\"`.\n- Stage 1: Disabled devices with `ApproximateLastSignInDateTime < (Today - 90d)`.\n- Stage 2: Deleted devices with `AccountEnabled == $false` and `ApproximateLastSignInDateTime < (Today - 120d)`.",
        result:
          "Cleaned up 6,200 orphaned `Workplace` and retired `AzureAd` devices over two monthly cycles with zero Autopilot OOBE breakages and zero lost BitLocker keys.",
      },
      {
        title: "1,400-Seat FinTech: Fixing Broken Autopilot Resets After Premature Entra Deletion",
        situation:
          "A junior admin ran a bulk script that deleted all Entra devices inactive > 90 days without filtering `[ZTDID]`, breaking Autopilot OOBE on 35 spare warehouse laptops.",
        configuration:
          "1. Identified the 35 affected serial numbers in `Intune -> Devices -> Enroll devices -> Windows Autopilot -> Devices`.\n2. Re-imported their hardware hashes (or synced from OEM) to regenerate the `[ZTDID]` Entra stub objects.\n3. Updated the cleanup script to exclude `PhysicalIds -match \"\\[ZTDID\\]\"`.",
        result:
          "All 35 spare laptops completed Autopilot provisioning cleanly, and subsequent monthly cleanup runs preserved every Autopilot inventory stub.",
      },
    ],
    license: 'Entra ID Free / P1',
    minRole: 'Cloud Device Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_Devices/DevicesMenuBlade/~/Devices',
    steps: [
      {
        stepNumber: 1,
        title: 'Stage 1 (Day 90+ Inactive): Disable Device to Revoke PRT While Preserving Keys',
        where: 'Devices → All devices → Filter `Activity` > 90 days → Disable (`AccountEnabled = false`)',
        screenshots: [
          {
            src: 'screenshots/dev-stale-01.png',
            caption: 'Identifying stale devices where ApproximateLastSignInDateTime exceeds 90 days',
          },
        ],
        clicks: [
          '**NEVER Delete Immediately at Day 90:** Device soft delete is only a preview with a 30-day window, and some device types skip it. After a hard delete, an encrypted laptop sitting in a drawer during parental or medical leave loses its **BitLocker recovery keys** and **Cloud LAPS password** for good. Disable first and wait.',
          '**Disable First (`AccountEnabled = $false`):** Disabling immediately revokes the device\'s **Primary Refresh Token (PRT)** and blocks Conditional Access while keeping BitLocker & LAPS keys 100% recoverable if the laptop powers back on.',
          '**Exclude Protected Cohorts:** Filter out Windows Autopilot `[ZTDID]` pre-staged records and on-prem `ServerAd` Hybrid Joined objects (manage Hybrid cleanup in on-prem AD DS).',
        ],
      },
      {
        stepNumber: 2,
        title: 'Stage 2 (30+ Days Disabled / Day 120+): Archive Keys & Permanently Delete',
        where: 'Scheduled Azure Automation Runbook (`Update-MgDevice` → `Remove-MgDevice`)',
        screenshots: [
          {
            src: 'screenshots/dev-stale-02.png',
            caption: 'Deleting cloud-only stale devices ONLY after completing a 30-day Disabled quarantine window',
          },
        ],
        clicks: [
          '**Verify 30-Day Quarantine Completed:** Filter strictly for devices where `AccountEnabled == $false` **AND** `ApproximateLastSignInDateTime < (Today - 120 days)`.',
          '**Remove Intune + Entra Cleanly:** Retire/delete the corresponding Intune managed device record first (except active Autopilot hardware hashes still in your asset inventory), then call `Remove-MgDevice`.',
        ],
        fieldTable: {
          title: '2-Stage Stale Device Cleanup Thresholds & Mandatory Exclusions Matrix',
          headers: ['Lifecycle Stage / Cohort', 'Inactivity Threshold', 'Automated Action & Safety Guardrail'],
          rows: [
            ['**Active Grace Window**', '`0 – 89 days` since `ApproximateLastSignInDateTime`', 'Keep `AccountEnabled = $true` (`ApproximateLastSignInDateTime` only updates every `~14 days` ±5d to reduce write churn)'],
            ['**Stage 1: Quarantine (Disable)**', '**`>= 90 days`** inactive (`AzureAd` & `Workplace`)', '`Update-MgDevice -AccountEnabled:$false` — kills PRT immediately; **preserves BitLocker & Cloud LAPS keys**'],
            ['**Easy Re-Enable Rollback**', 'Days `90 – 119` (Laptop returns from leave)', 'Click **`Enable`** on Entra device blade — instant recovery with zero re-join or BitLocker loss'],
            ['**Stage 2: Permanent Purge**', '**`>= 120 days`** inactive **AND** `AccountEnabled == $false`', '`Remove-MgDevice` — irreversible purge after 30-day silent quarantine'],
            ['**Autopilot `ZTDID` Exclusion**', '`systemLabels -contains "M365Managed"` / `[ZTDID]`', '**Exclude from auto-delete:** Deleting an Autopilot-linked Entra stub breaks future Autopilot OOBE provisioning'],
            ['**Hybrid Joined (`ServerAd`)**', 'Governed by On-Premises AD `lastLogonTimestamp`', '**Exclude from cloud delete:** Disable/move stale computer in On-Prem AD so Entra Connect syncs deletion cleanly'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Monthly Automated Azure Automation Hygiene Runbook',
          text: 'Keeps tenant device counts accurate, frees per-user device quota (`15`), and ensures stolen/unreturned laptops lose PRT token validity automatically at Day 90.',
        },
      ],
      exclusions: [
        {
          tag: 'CRITICAL AUTOPILOT WARNING',
          color: 'rose',
          item: 'Never Delete an Entra Device Object Linked to an Active Windows Autopilot Serial Number',
          note: 'Every uploaded Autopilot hardware hash generates a paired shadow Entra device object (`devicePhysicalIds` containing `[ZTDID]`). Deleting that Entra device object in `Devices → All devices` breaks future Autopilot resets on that laptop—only delete Autopilot hardware from `Intune → Devices → Enroll devices → Windows Autopilot → Devices` when physically scrapping/selling the PC.',
        },
      ],
      nuances: [
        {
          title: 'Why ApproximateLastSignInDateTime Only Updates Every ~14 Days',
          body: 'To prevent massive directory write replication on every hourly token refresh, Entra updates a device\'s `ApproximateLastSignInDateTime` **only when the existing timestamp is older than `14 days (±5 days jitter)`**. Never set your Stage-1 stale threshold below **`45–60 days`** (90 days is the standard enterprise baseline).',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Employee returned from 4-month parental leave; laptop was Disabled in Stage 1 and fails sign-in with `AADSTS700003 / Device is disabled`',
        cause: 'Stage-1 quarantine set `AccountEnabled = $false` at Day 90 (protecting the device without deleting it).',
        fix: 'Open `Devices → All devices`, search the laptop hostname, and click **`Enable`**—the laptop\'s existing TPM PRT and Intune compliance resume working within 2 minutes with zero re-imaging.',
        verify: "Run `dsregcmd /status` on the laptop to confirm `AzureAdPrt : YES` and verify `Entra Sign-in logs` shows `ResultType = 0`.",
      },
      {
        issue: 'Laptop was already permanently deleted in Stage 2 (Day 120+) and now returned to service',
        cause: 'Deleted Entra device records cannot be undeleted.',
        fix: 'For Autopilot devices, wipe/Autopilot Reset; or open an elevated `cmd.exe` as local admin and run `dsregcmd /forcerecovery` to re-enroll a fresh `DeviceId`.',
        verify: "Confirm a new device record appears in `Entra Admin Center -> Devices -> All devices` with `Enabled = Yes` and a current `Registered` timestamp.",
      },
      {
        issue: "Autopilot Reset or OOBE fails on a spare laptop after a stale device cleanup script ran",
        cause: "The cleanup script deleted the Autopilot-linked Entra device stub containing `[ZTDID]` in `devicePhysicalIds`.",
        fix: "Export/delete the orphaned hardware hash in `Intune -> Windows Autopilot -> Devices`, re-upload the CSV hardware hash to regenerate the `[ZTDID]` Entra object, and exclude `[ZTDID]` from cleanup scripts.",
        verify: "Run `Get-MgDevice -Filter \"deviceId eq '<AutopilotDeviceId>'\"` and confirm the `[ZTDID]` Entra object exists with `AccountEnabled = True` before starting OOBE.",
      },
      {
        issue: "Hybrid Entra Joined (`ServerAd`) device deleted by a cloud script reappears in Entra the next day",
        cause: "On-premises Active Directory is the source of truth for `ServerAd` devices; Entra Connect recreates the object on the next sync cycle if it still exists in AD.",
        fix: "Exclude `TrustType == \"ServerAd\"` from cloud cleanup scripts and disable/move stale computer accounts out of Entra Connect sync scope in on-premises AD DS.",
        verify: "Disable/move the computer object in AD DS, run `Start-ADSyncSyncCycle -PolicyType Delta`, and confirm the object is removed from `Entra -> All devices`.",
      },
      {
        issue: "Cleanup script unexpectedly disables newly uploaded Autopilot devices or active laptops",
        cause: "The script either lacked a `$_.ApproximateLastSignInDateTime -ne $null` check (treating null as older than 90 days) or used a threshold below 45 days.",
        fix: "Add `$_.ApproximateLastSignInDateTime -ne $null` to the filter, exclude `[ZTDID]`, and keep the Stage-1 inactivity threshold at `>= 90 days`.",
        verify: "Run the diagnostic preview script in `-WhatIf` mode and confirm `Stage1Disable` contains zero null-timestamp or `[ZTDID]` devices.",
      },
      {
        issue: "Intune Device Cleanup Rules ran, but stale devices still appear in Entra `All devices` and count toward user quotas",
        cause: "Intune Device Cleanup Rules only remove/hide the Intune management record and do not disable or delete the underlying Entra ID device object.",
        fix: "Run the 2-stage Entra Graph cleanup (`Update-MgDevice` at 90d, `Remove-MgDevice` at 120d) alongside Intune cleanup rules.",
        verify: "Run `Get-MgDevice -All` and confirm stale `Workplace`/`AzureAd` records older than 120 days are removed from Entra ID.",
      },
      {
        issue: "Active laptop shows `ApproximateLastSignInDateTime` from 15 days ago even though the user signed in today",
        cause: "Entra ID throttles writes to `ApproximateLastSignInDateTime`, updating it only when the existing value is older than 14 days (+/- 5 days jitter).",
        fix: "Do not treat a 14-to-19-day-old `ApproximateLastSignInDateTime` as stale; keep Stage-1 thresholds at 90 days (minimum 60 days) and check `SigninLogs` for exact daily activity.",
        verify: "Query `SigninLogs | where DeviceDetail.deviceId == '<DeviceId>'` in Log Analytics to confirm today's interactive sign-ins are succeeding.",
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName in ("Disable account", "Enable account", "Delete device") and TargetResources[0].type == "Device"
| extend Actor = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName)),
         DeviceName = tostring(TargetResources[0].displayName)
| project TimeGenerated, OperationName, Actor, DeviceName, Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Device.Read.All" -NoWelcome
# Preview Stage-1 (90d+ Active -> Disable) & Stage-2 (120d+ Already Disabled -> Delete), EXCLUDING Autopilot ZTDID & Hybrid ServerAd
$Day90  = (Get-Date).AddDays(-90)
$Day120 = (Get-Date).AddDays(-120)

$CloudDevices = Get-MgDevice -All -Property Id,DeviceId,DisplayName,TrustType,AccountEnabled,ApproximateLastSignInDateTime,PhysicalIds |
  Where-Object {
      $_.TrustType -ne "ServerAd" -and
      -not ($_.PhysicalIds | Where-Object { $_ -match "\\[ZTDID\\]" }) -and
      $_.ApproximateLastSignInDateTime
  }

$Stage1Disable = $CloudDevices | Where-Object { $_.AccountEnabled -eq $true  -and $_.ApproximateLastSignInDateTime -lt $Day90 }
$Stage2Delete  = $CloudDevices | Where-Object { $_.AccountEnabled -eq $false -and $_.ApproximateLastSignInDateTime -lt $Day120 }
Write-Host ("Stage 1 Candidates (Disable >=90d): {0} | Stage 2 Candidates (Delete >=120d & Disabled): {1}" -f $Stage1Disable.Count, $Stage2Delete.Count) -ForegroundColor Cyan`,
    deployPs: `Connect-MgGraph -Scopes "Device.ReadWrite.All" -NoWelcome
# SAFE STAGE-1 EXECUTION: Disable (Quarantine) non-Autopilot, non-Hybrid devices inactive >= 90 days (Preserves BitLocker & LAPS)
$Cutoff90 = (Get-Date).AddDays(-90)
$Targets  = Get-MgDevice -All -Property Id,DisplayName,TrustType,AccountEnabled,ApproximateLastSignInDateTime,PhysicalIds |
  Where-Object {
      $_.AccountEnabled -eq $true -and
      $_.TrustType -ne "ServerAd" -and
      -not ($_.PhysicalIds | Where-Object { $_ -match "\\[ZTDID\\]" }) -and
      $_.ApproximateLastSignInDateTime -and $_.ApproximateLastSignInDateTime -lt $Cutoff90
  }

Write-Host "Found $($Targets.Count) devices ready for Stage-1 Disable Quarantine (Uncomment Update-MgDevice to enforce)" -ForegroundColor Yellow
# foreach ($D in $Targets) { Update-MgDevice -DeviceId $D.Id -AccountEnabled:$false }`,
  },
];

export { GROUPS_AND_DEVICES_DEEP_WORKFLOWS as GROUPS_DEVICES_DEEP_WORKFLOWS };
