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
    license: 'Entra ID P1 / P2',
    minRole: 'Groups Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/GroupsManagementMenuBlade/~/AllGroups',
    steps: [
      {
        stepNumber: 1,
        title: 'Select `Security` vs. `Microsoft 365` Group & Dynamic Membership Type',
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
        title: 'Author Leak-Proof Dynamic Expressions & Test in `Validate Rules`',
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
        title: 'Monitor Evaluation Status & Use `Pause processing` Before Bulk HR Changes',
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
          item: 'Never Grant Privileged Admin Roles via HR Attribute Dynamic Groups!',
          note: 'If `Global Admin` or a CA exclusion depended on `user.jobTitle -eq "IT Architect"`, an HR clerk or compromised Workday connector editing `jobTitle` would escalate an account to Tier-0.',
        },
      ],
      nuances: [
        {
          title: '`memberOf` Dynamic Rule Preview Limitations (Read Before Using!)',
          body: 'Rules using `user.memberOf -any (group.objectId -in ["<GUID>"])` have four strict limits: (1) cannot combine with any other attribute operator (like `user.department`) in the same rule, (2) does **not** evaluate nested groups recursively, (3) caps at `50` source groups per rule (`500` `memberOf` dynamic groups per tenant), and (4) cannot reference another `memberOf` dynamic group.',
        },
        {
          title: 'On-Premises `extensionAttribute1..15` Mapping in Cloud Rules',
          body: 'AD DS `extensionAttribute1` through `extensionAttribute15` sync natively via Entra Connect / Cloud Sync and are referenced in Dynamic Rules as `user.extensionAttribute1` (or `extension_<AppIdWithoutHyphens>_attrName` for custom directory schema extensions).',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Autopilot rule `(device.deviceOSType -eq "Windows")` fails to include brand-new laptops shipped by Dell/Lenovo',
        cause: 'Pre-boot Autopilot stub objects have null `deviceOSType` until Windows OOBE completes its first Entra Join.',
        fix: 'Target Autopilot pre-enrollment profiles using `(device.devicePhysicalIDs -any (_ -contains "[ZTDID]"))` or `[OrderID]:<GroupTag>`.',
      },
      {
        issue: 'Dynamic group stuck on `Evaluating` for > 24 hours after attribute change',
        cause: 'Tenant-wide directory sync storm or paused `MembershipRuleProcessingState`.',
        fix: 'Verify `MembershipRuleProcessingState == "On"` via `Get-MgGroup`; adding a harmless trailing space to `MembershipRule` and saving forces an immediate re-evaluation.',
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
# Audit all Dynamic User Groups missing mandatory "userType -eq Member" or "accountEnabled -eq true" guardrails!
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
    license: 'Entra ID P1 / P2 (or M365 Business Premium / E3 / E5)',
    minRole: 'License Administrator + Groups Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/LicensesMenuBlade/~/Products',
    steps: [
      {
        stepNumber: 1,
        title: 'Layer Base & Add-On SKU Groups Cleanly (`M365AdminCenter` / `Entra Licenses`)',
        where: 'Billing → Licenses → All products → [Product SKU] → Licensed groups → + Assign',
        screenshots: [
          {
            src: 'screenshots/grp-create-new.png',
            caption: 'Structuring dedicated flat Security Groups per Base SKU (SG-LIC-M365-E3) and Add-On SKU (SG-LIC-Copilot)',
          },
        ],
        clicks: [
          '**Design Additive License Groups:** Create dedicated flat groups per SKU (`SG-LIC-Base-M365E3`, `SG-LIC-Addon-E5Security`, `SG-LIC-Addon-Copilot`)—Entra merges enabled service plans additively across multiple groups while consuming only **1** seat per unique SKU.',
          '**Assign via M365 Admin Center or Graph:** Open `Microsoft 365 Admin Center → Billing → Licenses → [SKU] → Groups → Assign licenses` (note: Microsoft deprecated the legacy per-group `Licenses` sub-blade inside the Entra portal in favor of M365 Admin Center & `Set-MgGroupLicense`!).',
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
          '**CRITICAL ORDER OF OPERATIONS:** **Never** strip a user\'s `Direct` E3/E5 license *before* their Group-Based License finishes applying—even a 2-minute unlicensed gap can soft-delete an Exchange mailbox or trigger Teams/Intune deprovisioning!',
          '**Step A (Overlap Safely):** Add users to `SG-LIC-Base-M365E5` **first**. A user holding both `Direct` and `Inherited (Group)` paths for the exact same SKU consumes **only 1 license seat**!',
          '**Step B (Strip Direct Path Only):** Once `LicenseAssignmentStates` confirms `State == "Active"` via the Group `AssignedByGroup` GUID, remove strictly the `Direct` assignment (`AssignedByGroup == $null`).',
        ],
        fieldTable: {
          title: 'Group-Based Licensing (GBL) Error Codes & Exact Remediation Matrix',
          headers: ['GBL Error State', 'Root Cause', 'Exact Sysadmin Fix'],
          rows: [
            ['`CountViolation`', 'Purchased SKU seats exhausted (`ConsumedUnits >= PrepaidUnits`)', 'Procure additional seats or purge disabled users, then click **`Reprocess`**'],
            ['`UsageLocation` Missing', 'User\'s 2-letter ISO `UsageLocation` (`"AU"`, `"US"`) is `null`', 'Populate `UsageLocation` (or AD `msExchUsageLocation`); GBL auto-retries'],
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
          item: 'Enable Purview Retention / Litigation Hold BEFORE Auto-Stripping Leaver E3/E5 Licenses!',
          note: 'When a leaver drops out of `SG-LIC-M365-E5` on termination day, their Exchange mailbox becomes soft-deleted (purged after **30 days**) unless covered by a Purview Retention Policy or Litigation Hold (which preserves it permanently as an **Inactive Mailbox** at zero license cost!).',
        },
      ],
      nuances: [
        {
          title: 'Nested Groups Receive ZERO Group-Based Licenses!',
          body: 'Group-Based Licensing evaluates **direct flat members only**. Nesting `SG-Dept-Sales` inside `SG-LIC-M365-E5` grants **zero** licenses to Sales staff—use a Dynamic User Group or assign the SKU directly to `SG-Dept-Sales`.',
        },
        {
          title: 'Mandatory `UsageLocation` Attribute on Every Synced User',
          body: 'Microsoft legally cannot activate regional telecom/crypto service plans without a 2-letter ISO-3166 country code (`UsageLocation`, e.g. `"US"`, `"GB"`, `"AU"`). Populate `msExchUsageLocation` in on-prem AD during user creation so GBL succeeds on the very first sync.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Topped up 50 new M365 E5 seats in Billing, yet 12 users still sit in `Error: CountViolation`',
        cause: 'Failed GBL assignments retry on a slow background backoff timer unless manually reprocessed.',
        fix: 'Select the licensing group (or run `Invoke-MgLicenseUser` per affected user) to trigger immediate license reprocessing.',
      },
      {
        issue: 'Cannot find the `Licenses` blade under `Entra Admin Center → Groups → [Group]`',
        cause: 'Microsoft retired the legacy group-level `Licenses` UI blade inside `entra.microsoft.com`.',
        fix: 'Manage group license assignments in **`admin.microsoft.com → Billing → Licenses → [Product] → Groups`** or via Graph `Set-MgGroupLicense`.',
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
# SAFE ZERO-OUTAGE CUTOVER: Remove Direct SKU ONLY on users who ALREADY hold an Active Group-Inherited copy of that exact SKU!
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
    title: 'Role-Assignable Security Groups (`isAssignableToRole`), Tier-0 Protection & 500 Cap',
    subtitle: 'Stop Helpdesk/Groups Admins from hijacking Conditional Access exclusions or RBAC groups',
    oneLiner:
      'Prevents Tier-2 helpdesk privilege escalation using `isAssignableToRole` Security Groups while managing Entra\'s hard 500-group tenant quota.',
    license: 'Entra ID P1 / P2',
    minRole: 'Privileged Role Administrator / Global Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/GroupsManagementMenuBlade/~/AllGroups',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable `isAssignableToRole = Yes` at Creation for All Tier-0 & CA Exclusion Groups',
        where: 'Groups → All groups → + New group → `Microsoft Entra roles can be assigned to the group = Yes`',
        screenshots: [
          {
            src: 'screenshots/grp-role-assignable.png',
            caption: 'Enabling the immutable creation-time switch: "Microsoft Entra roles can be assigned to the group = Yes"',
          },
        ],
        clicks: [
          '**Close the Tier-2 Escalation Hole:** Any `Groups Administrator` or `User Administrator` can add themselves to a **standard** Security Group! If that standard group is excluded from a Conditional Access policy or holds Azure Subscription `Owner`, a Tier-2 helpdesk admin instantly escalates to Tier-0.',
          '**Flip Switch at Creation Time (`Immutable`):** Set `Microsoft Entra roles can be assigned to the group` = `Yes` when creating **any** group used for Entra Roles, Conditional Access exclusions, or Tier-0 Azure RBAC—even if you never attach an Entra directory role to it!',
        ],
        fieldTable: {
          title: 'Standard Security Group vs. Role-Assignable Security Group (`isAssignableToRole = true`)',
          headers: ['Security Property', 'Standard Security Group (`No`)', 'Role-Assignable Group (`Yes`)'],
          rows: [
            ['Who Can Edit Members?', '`User Admin`, `Groups Admin`, `Exchange/Intune Admin`, Owners', '**ONLY** `Global Admin`, `Privileged Role Admin`, or explicit Group Owners'],
            ['Can Helpdesk Reset a Member\'s Password?', '**Yes!** Any `Helpdesk/User Admin` can reset members', '**BLOCKED!** Only `Global Admin` or `Privileged Auth Admin` can reset members!'],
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
          '**Use `PIM for Groups` With Standard Groups for Azure/SQL RBAC:** Standard Security Groups (`isAssignableToRole = false`) work natively inside **PIM for Groups** for Azure Subscription RBAC, Intune Scope Tags, and AD Group Writeback without consuming a single slot of your `500` quota! (Place them inside a **Restricted Management AU** if you also want to block `Groups Admins` from editing them!)',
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
          item: 'Members of Role-Assignable Groups Automatically Gain Tier-0 Password Reset Protection!',
          note: 'The moment a user is an active member of **any** `isAssignableToRole = true` group, Entra automatically blocks standard `User Administrators`, `Helpdesk Administrators`, and `Authentication Administrators` from resetting their password or MFA—even if that group holds zero Entra roles!',
        },
      ],
      nuances: [
        {
          title: 'Beware Making Regular Users `Owners` of a Role-Assignable Group',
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
      },
      {
        issue: 'Group creation fails with `Directory_QuotaExceeded` when `isAssignableToRole = true` is checked',
        cause: 'Tenant hit the hard **500 Role-Assignable Groups** ceiling.',
        fix: 'Run the Tab 3 PowerShell quota audit to find unused/0-member Role-Assignable groups and replace non-Tier-0 Azure RBAC groups with standard PIM-managed Security Groups.',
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
    license: 'Entra ID P1 / P2 (Required for Creation Restriction, Naming Policy & Expiration)',
    minRole: 'Groups Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/GroupsManagementMenuBlade/~/General',
    steps: [
      {
        stepNumber: 1,
        title: 'Restrict Self-Service M365 Group & Teams Creation via `Group.Unified`',
        where: 'Groups → Settings → General  +  Graph `directorySettings` (`Group.Unified`)',
        screenshots: [
          {
            src: 'screenshots/scen-grp_exp-1.png',
            caption: 'Groups General settings: Controlling self-service Security & Microsoft 365 group creation sprawl',
          },
        ],
        clicks: [
          '**Lock Portal Security Group Creation:** Open `Groups → Settings → General` and set `Self-service group management → Restrict user ability to access groups features in My Groups` / `Users can create security groups` = `No`.',
          '**Lock Teams / Planner / SharePoint M365 Group Creation:** Portal toggles alone do **not** stop Teams/Planner from creating M365 Groups! Configure the `Group.Unified` directory setting via Graph PowerShell (Tab 4 script) setting `EnableGroupCreation = false` and delegating creation strictly to `GroupCreationAllowedGroupId` (`SG-Allowed-TeamsCreators`).',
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
            ['**Naming Policy & Blocked Words**', '`Groups → Naming policy` (P1 required)', 'Prefix `TEAM_[GroupName]_[Department]` + block `CEO, HR, Payroll, SOC` (`Global/Groups/User Admins` are exempt)'],
            ['**Group Expiration Lifetime**', '`Groups → Expiration` (`180` or `365` days)', '**`180` or `365` days**; active Teams/SPO/Outlook workspaces **auto-renew silently** with zero owner clicks!'],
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
          '**Zero Friction on Active Teams:** Entra automatically renews any M365 Group that records SharePoint file views, Teams channel messages, or Outlook group email reads—owners only receive 30/15/1-day renewal emails if a workspace is genuinely dead!',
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
          item: 'Expired M365 Groups Soft-Delete for 30 Days (Full Teams + SharePoint + Mailbox Restore!)',
          note: 'When an abandoned M365 Group expires, its Team, SharePoint site, Planner tasks, and Mailbox sit in `Groups → Deleted groups` for **30 days** (`Restore-MgDirectoryDeletedItem`) before permanent purge—and Purview Retention Policies still preserve held content.',
        },
      ],
      nuances: [
        {
          title: 'Expiration Applies ONLY to `Microsoft 365` Groups (Not `Security` Groups!)',
          body: 'Entra\'s native Group Expiration blade governs `Unified` (**Microsoft 365**) groups only. Standard **Security Groups** never auto-expire via this blade—govern Security Group memberships via **Entra Access Reviews** or **PIM for Groups**.',
        },
        {
          title: 'Exempt Admin Roles Bypass Naming Policies Automatically',
          body: '`Global Administrator`, `Groups Administrator`, `User Administrator`, and `Partner Tier 1/2 Support` bypass M365 Group Naming Policies and Blocked Words so IT can still provision clean executive groups like `HR@contoso.com` or `Board@contoso.com`.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Disabled `Users can create Microsoft 365 groups` in Entra portal, yet employees can STILL create Teams in Microsoft Teams!',
        cause: 'The Entra portal checkbox only restricts creation inside the Azure/Entra admin portal (`EnableMSStandarditled`); Microsoft Teams, Planner, and SharePoint check the Graph **`Group.Unified`** directory setting (`EnableGroupCreation`).',
        fix: 'Run the Tab 4 `Group.Unified` Graph PowerShell script setting `EnableGroupCreation = "false"` and `GroupCreationAllowedGroupId`.',
      },
      {
        issue: 'Business unit missed 30/15/1-day expiration emails and their Team vanished this morning',
        cause: 'Zero activity occurred for 180 days and the owner ignored renewal emails, placing the M365 Group into 30-day soft-delete.',
        fix: 'Navigate to `Groups → Deleted groups`, select the group within 30 days of expiration, and click **`Restore group`** (Teams/SharePoint/Planner restore completely within ~15–30 minutes).',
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

# 2. Find Ownerless Microsoft 365 Groups (Prime sprawl & abandoned data risk!)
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
    license: 'Entra ID Free / P1 + Intune',
    minRole: 'Cloud Device Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_Devices/DevicesMenuBlade/~/Devices',
    steps: [
      {
        stepNumber: 1,
        title: 'Identify Join Types (`TrustType`) & Spot Duplicate Hostname Patterns',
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
          title: 'Entra Device Join Types (`TrustType`), PRT Behavior & Deletion Authority Matrix',
          headers: ['Portal Join Type', 'Graph `TrustType`', 'Ownership & PRT Issuance', 'Source of Truth for Deletion'],
          rows: [
            ['`Microsoft Entra joined`', '`AzureAd`', 'Cloud-native corporate Windows/Autopilot; issues hardware TPM **PRT**', 'Delete in **Intune + Entra** (check Autopilot link first!)'],
            ['`Microsoft Entra hybrid joined`', '`ServerAd`', 'On-prem AD Domain-Joined + Entra Connect synced; issues **PRT**', 'Delete/move out of sync scope in **On-Premises AD DS**'],
            ['`Microsoft Entra registered`', '`Workplace`', 'Personal BYOD Windows/macOS/iOS/Android (or Dual-State ghost)', 'Safe to Disable/Delete directly in **Entra**'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Block `Dual-State` Duplicates (`BlockAADWorkplaceJoin`) & Fix `Pending` Hybrid Joins',
        where: 'Group Policy / Intune Registry  |  Endpoint `dsregcmd /status`',
        screenshots: [
          {
            src: 'screenshots/dev-details.png',
            caption: 'Correlating dsregcmd /status DeviceId against Entra Device Properties before removing duplicate ghosts',
          },
        ],
        clicks: [
          '**Stop Cause #1 (Premature Workplace Join / Dual-State):** If a user adds a work account in `Settings → Accounts → Access work or school` on an AD domain PC *before* Hybrid Join finishes, Windows creates an extra `Entra registered` (`Workplace`) duplicate. Push registry DWORD `HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\WorkplaceJoin` → `BlockAADWorkplaceJoin = 1` via GPO onto domain PCs!',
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
          item: 'Deploy Cloud-Native `Microsoft Entra Joined` Over Legacy `Hybrid Joined` for New Laptops!',
          note: 'Microsoft explicitly recommends **Entra Joined + Cloud Kerberos Trust** (`WHfB`) for new Windows 11 endpoints—accessing on-prem SMB file shares and AD printers seamlessly with **zero** Hybrid SCP/DC-line-of-sight Autopilot failures!',
        },
      ],
      nuances: [
        {
          title: 'Never Delete an Active `Hybrid joined` (`ServerAd`) Object Directly in Entra!',
          body: 'Deleting a live `ServerAd` object in the Entra portal invalidates the PC\'s TPM device certificate (`dsregcmd` still thinks it is joined locally while Entra rejects its PRT with `AADSTS700003`!), breaking Conditional Access until `dsregcmd /leave` runs elevated on the endpoint.',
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
      },
      {
        issue: 'Admin accidentally deleted a live Entra Joined / Hybrid Joined device in Entra — user is now blocked by Compliant Device CA!',
        cause: 'Entra device deletion is permanent (there is **no** Device Recycle Bin!); local TPM key points to a dead `DeviceId`.',
        fix: 'Open an **elevated** `cmd.exe` on the affected PC and run `dsregcmd /forcerecovery` (for Entra Joined) or `dsregcmd /leave` followed by reboot + `schtasks /Run /TN "\\Microsoft\\Windows\\Workplace Join\\Automatic-Device-Join"` (for Hybrid Joined).',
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
          '**Audit `Additional local administrators on all Microsoft Entra joined devices`:** Remove individual standing engineers from this global list—grant Workstation Local Admin via **PIM-eligible** role `Microsoft Entra Joined Device Local Administrator` (`9f06204d-73c1-4d4c-880a-6edb90606fd8`) or Cloud LAPS instead!',
        ],
        fieldTable: {
          title: 'Entra Device Settings Blade Hardening Baseline',
          headers: ['Device Settings Toggle', 'Recommended Value', 'Enterprise Security & Operational Reason'],
          rows: [
            ['`Users may join devices to Microsoft Entra`', '`Selected` (Autopilot/Pilot group) or `All` + Intune Enrollment Restrictions', 'Pair with Intune Platform Restrictions blocking personal Windows BYOD joins (`AzureAd`)'],
            ['`Require MFA to register or join devices`', '**`No`!** (Enforce inside Conditional Access instead!)', 'Setting `Yes` here breaks automated Autopilot self-deploying/DEM flows and conflicts with CA'],
            ['`Maximum number of devices per user`', '**`10` or `15`** (Default is `50`)', 'Limits attacker PRT minting sprawl & forces periodic stale device hygiene'],
            ['`Enable Microsoft Entra LAPS`', '**`Yes`**', 'Escrows per-PC randomized local admin passwords with full RBAC `AuditLogs` trail'],
            ['`Restrict non-admin users from recovering BitLocker`', '**`Yes`**', 'Blocks compromised standard users from reading their own BitLocker recovery key at `myaccount.microsoft.com` to mount drives offline!'],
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
          '**Block Standard User BitLocker Key Self-Read:** Toggle **`Restrict non-admin users from recovering the BitLocker key(s) for their owned devices = Yes`**! Otherwise a thief or insider with a phished user session can grab the BitLocker 48-digit recovery key from `myaccount.microsoft.com/device-list` and boot from Linux USB to bypass OS EDR!',
          '**Delegate Key Recovery Least-Privilege:** Grant helpdesk strictly the `BitLocker Keys Reader` custom role or `Cloud Device Administrator` (every Cloud LAPS password view fires a high-priority `RecoverdeviceLocalAdminPass` event in `AuditLogs` and triggers post-use password rotation via Intune LAPS policy!).',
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
          item: 'Keep `Require Multifactor Authentication to register or join devices` = `No` on the Device Settings Blade!',
          note: 'Microsoft recommends leaving this legacy blade toggle **`No`** and enforcing MFA for device registration strictly via a **Conditional Access** policy targeting `User actions → Register or join devices` (which lets you cleanly exclude Autopilot DEM accounts, MTR rooms, or trusted onboarding networks!).',
        },
      ],
      nuances: [
        {
          title: 'Who Automatically Gets Local `Administrators` Rights on an Entra Joined PC?',
          body: 'By default on an Entra Joined Windows PC, Entra adds: (1) `Global Administrators` SID, (2) `Microsoft Entra Joined Device Local Administrator` role SID, and (3) **the user who performed the join**! To ensure employees run as **Standard Users** (zero local admin), assign an **Windows Autopilot Deployment Profile** with `User account type = Standard`!',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'User enrolling a new corporate laptop hits `AADSTS50158` or `Maximum number of devices exceeded` (`80180014`)',
        cause: 'User reached the per-user Entra device quota (`15`) due to old replaced phones/VMs still registered under their UPN.',
        fix: 'Open `Users → [User] → Devices`, disable/remove retired devices (or assign the `Device Enrollment Manager` role in Intune strictly to dedicated staging accounts, never regular users).',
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
Write-Host "DefaultUser AllowedToReadBitlockerKeysForOwnedDevice: $($AuthPol.DefaultUserRolePermissions.AllowedToReadBitlockerKeysForOwnedDevice) (Target: False!)" -ForegroundColor Cyan`,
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
          '**NEVER Delete Immediately at Day 90:** Entra ID has **zero Recycle Bin for deleted device objects**—deleting an encrypted laptop sitting in a drawer during parental/medical leave permanently destroys its **BitLocker recovery keys** and **Cloud LAPS password**!',
          '**Disable First (`AccountEnabled = $false`):** Disabling immediately revokes the device\'s **Primary Refresh Token (PRT)** and blocks Conditional Access while keeping BitLocker & LAPS keys 100% recoverable if the laptop powers back on.',
          '**Exclude Protected Cohorts:** Filter out Windows Autopilot `[ZTDID]` pre-staged records and on-prem `ServerAd` Hybrid Joined objects (manage Hybrid cleanup in on-prem AD DS!).',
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
          '**Remove Intune + Entra Cleanly:** Retire/delete the corresponding Intune managed device record first (except active Autopilot hardware hashes still in your asset inventory!), then call `Remove-MgDevice`.',
        ],
        fieldTable: {
          title: '2-Stage Stale Device Cleanup Thresholds & Mandatory Exclusions Matrix',
          headers: ['Lifecycle Stage / Cohort', 'Inactivity Threshold', 'Automated Action & Safety Guardrail'],
          rows: [
            ['**Active Grace Window**', '`0 – 89 days` since `ApproximateLastSignInDateTime`', 'Keep `AccountEnabled = $true` (`ApproximateLastSignInDateTime` only updates every `~14 days` ±5d to reduce write churn!)'],
            ['**Stage 1: Quarantine (Disable)**', '**`>= 90 days`** inactive (`AzureAd` & `Workplace`)', '`Update-MgDevice -AccountEnabled:$false` — kills PRT immediately; **preserves BitLocker & Cloud LAPS keys**'],
            ['**Easy Re-Enable Rollback**', 'Days `90 – 119` (Laptop returns from leave)', 'Click **`Enable`** on Entra device blade — instant recovery with zero re-join or BitLocker loss!'],
            ['**Stage 2: Permanent Purge**', '**`>= 120 days`** inactive **AND** `AccountEnabled == $false`', '`Remove-MgDevice` — irreversible purge after 30-day silent quarantine'],
            ['**Autopilot `ZTDID` Exclusion**', '`systemLabels -contains "M365Managed"` / `[ZTDID]`', '**EXCLUDE from auto-delete!** Deleting an Autopilot-linked Entra stub breaks future Autopilot OOBE provisioning!'],
            ['**Hybrid Joined (`ServerAd`)**', 'Governed by On-Premises AD `lastLogonTimestamp`', '**EXCLUDE from cloud delete!** Disable/move stale computer in On-Prem AD so Entra Connect syncs deletion cleanly'],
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
          item: 'Never Delete an Entra Device Object Linked to an Active Windows Autopilot Serial Number!',
          note: 'Every uploaded Autopilot hardware hash generates a paired shadow Entra device object (`devicePhysicalIds` containing `[ZTDID]`). Deleting that Entra device object in `Devices → All devices` breaks future Autopilot resets on that laptop—only delete Autopilot hardware from `Intune → Devices → Enroll devices → Windows Autopilot → Devices` when physically scrapping/selling the PC!',
        },
      ],
      nuances: [
        {
          title: 'Why `ApproximateLastSignInDateTime` Only Updates Every ~14 Days',
          body: 'To prevent massive directory write replication on every hourly token refresh, Entra updates a device\'s `ApproximateLastSignInDateTime` **only when the existing timestamp is older than `14 days (±5 days jitter)`**. Never set your Stage-1 stale threshold below **`45–60 days`** (90 days is the enterprise gold standard)!',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Employee returned from 4-month parental leave; laptop was Disabled in Stage 1 and fails sign-in with `AADSTS700003 / Device is disabled`',
        cause: 'Stage-1 quarantine set `AccountEnabled = $false` at Day 90 (protecting the device without deleting it!).',
        fix: 'Open `Devices → All devices`, search the laptop hostname, and click **`Enable`**—the laptop\'s existing TPM PRT and Intune compliance resume working within 2 minutes with zero re-imaging!',
      },
      {
        issue: 'Laptop was already permanently deleted in Stage 2 (Day 120+) and now returned to service',
        cause: 'Deleted Entra device records cannot be undeleted.',
        fix: 'For Autopilot devices, wipe/Autopilot Reset; or open an elevated `cmd.exe` as local admin and run `dsregcmd /forcerecovery` to re-enroll a fresh `DeviceId`.',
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
# Preview Stage-1 (90d+ Active -> Disable) & Stage-2 (120d+ Already Disabled -> Delete), EXCLUDING Autopilot ZTDID & Hybrid ServerAd!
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
# SAFE STAGE-1 EXECUTION: Disable (Quarantine) non-Autopilot, non-Hybrid devices inactive >= 90 days (Preserves BitLocker & LAPS!)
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
