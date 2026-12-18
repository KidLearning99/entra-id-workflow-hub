export const GROUPS_DEVICES_PIM_AUDIT_WORKFLOWS = [
  {
    id: 'GRP-01',
    domainId: 'groups-licensing',
    title: 'Dynamic Groups, Group-Based Licensing & Hidden Nuances',
    subtitle: 'Build leak-proof dynamic rules, automate SKU licensing, handle conflicts & role-assignable limits',
    oneLiner:
      'Automates M365 license assignment and access via Dynamic User/Device Groups while avoiding guest license leaks, service-plan conflicts, and nesting traps.',
    license: 'Entra ID P1 ( Required for Dynamic Groups & Group-Based Licensing )',
    minRole: 'Groups Administrator + License Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/GroupsManagementMenuBlade/~/AllGroups',
    steps: [
      {
        stepNumber: 1,
        title: 'Choose Group Type & Role-Assignable Switch Carefully',
        where: 'Groups → All groups → + New group',
        screenshots: [
          {
            src: 'screenshots/grp-create-new.png',
            caption: 'Creating a Security or Microsoft 365 group with Membership type = Dynamic User or Dynamic Device',
          },
          {
            src: 'screenshots/grp-role-assignable.png',
            caption: '"Microsoft Entra roles can be assigned to the group" — IMMUTABLE switch at creation!',
          },
        ],
        clicks: [
          'Pick Group type: Security (for Licensing, Conditional Access, RBAC, Intune) vs Microsoft 365 (adds Teams/Mailbox/SharePoint site — never use M365 groups for CA or Tier-0 security!).',
          'Check "Microsoft Entra roles can be assigned to the group": ONLY set Yes for privileged RBAC/PIM groups (NOTE: Setting Yes permanently BLOCKS Dynamic Membership on that group and counts toward the hard 500-group tenant limit!).',
          'Set Membership type = Dynamic User (or Dynamic Device).',
        ],
      },
      {
        stepNumber: 2,
        title: 'Write Leak-Proof Dynamic Membership Rules & Validate',
        where: 'New Group → Dynamic user members → Add dynamic query → Validate Rules',
        screenshots: [
          {
            src: 'screenshots/grp-add-dyn-rule.png',
            caption: 'Building & validating Dynamic Membership syntax in the Rule Builder',
          },
        ],
        clicks: [
          'ALWAYS include BOTH (user.accountEnabled -eq true) AND (user.userType -eq "Member") in licensing dynamic rules! Without them, disabled ex-employees and external B2B Guests matching a department attribute consume expensive E3/E5 licenses!',
          'Click the "Validate Rules (Preview)" tab, add 3 sample users (1 matching employee, 1 disabled user, 1 B2B guest), and verify green check / red X before saving.',
        ],
        copyValue: '(user.accountEnabled -eq true) and (user.userType -eq "Member") and (user.department -in ["Finance", "Legal"])',
      },
      {
        stepNumber: 3,
        title: 'Assign Group-Based Licenses & Monitor Processing Errors',
        where: 'Groups → [Licensing Group] → Licenses → + Assignments  |  Overview → Dynamic rule processing status',
        screenshots: [
          {
            src: 'screenshots/grp-status.png',
            caption: 'Checking Dynamic rule processing status & last membership evaluation timestamp',
          },
          {
            src: 'screenshots/grp-processing-error.png',
            caption: 'Detecting rule processing or license assignment conflict errors early',
          },
        ],
        clicks: [
          'Open your group → Licenses → + Assignments → select SKU (e.g. Microsoft 365 E5) and toggle sub-service plans → Save.',
          'Check Groups → All groups → Group license assignments → "Groups with errors" weekly and click Reprocess after topping up exhausted seats or fixing conflicting plans.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Zero Direct User Licenses', text: 'Never assign M365 licenses directly to individual user objects in production. Group-Based Licensing ensures HR-driven joiners/movers/leavers automatically gain and release SKUs when HR updates department/accountEnabled.' },
      ],
      exclusions: [
        { tag: 'MANDATORY GUARDRAIL', color: 'emerald', item: 'Always Filter: (user.accountEnabled -eq true) and (user.userType -eq "Member")', note: 'Immediately reclaims licenses on termination day (be sure Litigation Hold / Inactive Mailbox Retention Policy is active first so Exchange data is preserved!).' },
        { tag: 'HARD LIMITATION', color: 'rose', item: 'Nested Groups DO NOT Work in Group-Based Licensing!', note: 'If Group-Child is nested inside Group-License-E5, members of Group-Child receive ZERO licenses. Group-Based Licensing evaluates direct flat members only!' },
      ],
      nuances: [
        {
          title: 'Service Plan Dependency & Mutually Exclusive Conflict Errors',
          body: '1) Dependency Trap: Unchecking "Exchange Online" or "SharePoint" inside an E3/E5 bundle while leaving dependent apps checked fails unless prerequisite plans remain active. 2) Additive Multi-Group Licensing: You CAN layer Base-E3 Group + Addon-Copilot/Defender Group cleanly! Entra merges enabled plans across both groups — conflicts only occur if two assigned SKUs contain mutually exclusive plans (e.g., Exchange Online Plan 1 AND Plan 2 simultaneously enabled without overlapping merge support).',
        },
        {
          title: 'Safe Cutover from Direct Licenses to Group-Based Licensing (Zero Mailbox Drop!)',
          body: 'NEVER remove a user\'s direct E3/E5 license BEFORE adding them to the Group-Based License group! Assign the Group License FIRST (Entra safely holds both direct + inherited states on the user with 1 single consumed seat!), verify "Assigned via Group" appears on the user, and ONLY THEN strip the legacy direct license.',
        },
        {
          title: 'Dynamic Group Evaluation SLA & "Pause Processing" Emergency Brake',
          body: 'Simple rules evaluate within minutes, but large directory sync batches can take up to 24 hours. Before doing a massive HR attribute refactor in AD/Workday, go to Groups → General settings (or per-group) to Pause Dynamic Rule Processing for up to 24h so a typo doesn\'t wipe 10,000 M365 licenses at once!',
        },
        {
          title: 'UsageLocation Is Mandatory Before Any License Can Apply!',
          body: 'Users synced from AD without the msExchUsageLocation / UsageLocation 2-letter ISO country code (e.g., "AU", "US") fail Group-Based Licensing with "License cannot be assigned to a user without a usage location". Set a default tenant/sync UsageLocation!',
        },
        {
          title: 'memberOf Dynamic Rule Preview Caveats',
          body: 'Using user.memberOf -any (group.objectId -in [...]) cannot be combined with other attribute operators (-eq department) in the same rule, doesn\'t support nested recursion, and caps at 50 memberOf groups per rule.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'User matches dynamic group rule, is in the group, yet License tab shows "Error: CountViolation / MutuallyExclusive"',
        cause: 'Either tenant ran out of available SKU seats, user lacks UsageLocation, or another group assigns a conflicting plan.',
        fix: 'Fix UsageLocation / add seats, then open Group → Licenses → select failed users → click "Reprocess".',
      },
      {
        issue: '"Microsoft Entra roles can be assigned to the group" is greyed out on an existing group',
        cause: 'isAssignableToRole can ONLY be set at group creation time — it can never be toggled later.',
        fix: 'Create a brand-new Security Group with the switch set to Yes (and only Group Owners or Privileged Role Admins can manage its members, blocking Helpdesk User Admins from escalating themselves!).',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(14d)
| where Category == "GroupManagement" or OperationName has_any ("Change user license", "Update group", "Add member to group")
| extend Actor = tostring(InitiatedBy.user.userPrincipalName), Target = tostring(TargetResources[0].displayName)
| project TimeGenerated, OperationName, Result, Actor, Target, ResultDescription
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "User.Read.All", "Group.Read.All", "Directory.Read.All" -NoWelcome
# 1. Find all users failing Group-Based License assignment across the tenant!
Get-MgUser -Filter "assignedPlans/any(c:c/capabilityStatus eq 'Enabled')" -Property UserPrincipalName,UsageLocation,LicenseAssignmentStates -All |
  Where-Object { $_.LicenseAssignmentStates.Error -and ($_.LicenseAssignmentStates.Error | Where-Object { $_ -ne "None" }) } |
  Select-Object UserPrincipalName, UsageLocation, @{N='LicenseErrors';E={($_.LicenseAssignmentStates.Error | Select-Object -Unique) -join ','}} |
  Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Group.ReadWrite.All" -NoWelcome
# Create a leak-proof Dynamic User Group for Group-Based Licensing
New-MgGroup -BodyParameter @{
    DisplayName                   = "SG-LIC-M365-E5-AllActiveEmployees"
    Description                   = "Auto-assigns M365 E5 strictly to active internal Members with UsageLocation set"
    MailEnabled                   = $false
    MailNickname                  = "sg-lic-m365-e5-employees"
    SecurityEnabled               = $true
    GroupTypes                    = @("DynamicMembership")
    MembershipRule                = '(user.accountEnabled -eq true) and (user.userType -eq "Member") and (user.usageLocation -ne null)'
    MembershipRuleProcessingState = "On"
}`,
  },

  {
    id: 'DEV-01',
    domainId: 'devices-lifecycle',
    title: 'Device Management, Stale Cleanup & Duplicate Devices',
    subtitle: 'Resolve duplicate Hybrid/Registered objects, protect BitLocker/LAPS keys & clean stale records safely',
    oneLiner:
      'Eliminates duplicate Entra device records (Dual-State & Autopilot re-image ghosts) and safely quarantines stale devices without losing BitLocker or LAPS keys.',
    license: 'Entra ID Free / P1 + Intune',
    minRole: 'Cloud Device Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_Devices/DevicesMenuBlade/~/Devices',
    steps: [
      {
        stepNumber: 1,
        title: 'Audit Join Types & Spot Duplicate Device Records',
        where: 'Devices → All devices → Columns (Join Type, Enabled, Activity, MDM, Registered)',
        screenshots: [
          {
            src: 'screenshots/dev-all-devices.png',
            caption: 'Entra All devices blade showing Join Type (Entra joined vs Hybrid joined vs Entra registered)',
          },
          {
            src: 'screenshots/dev-details.png',
            caption: 'Inspecting Device ID vs Object ID, OS, MDM compliance & Approximate last activity',
          },
        ],
        clicks: [
          'Open Devices → All devices and sort by Name to spot duplicate hostnames.',
          'Distinguish the 3 Join Types: (1) Microsoft Entra registered = BYOD / Workplace Join; (2) Microsoft Entra joined = Cloud-native corporate Windows/Autopilot; (3) Microsoft Entra hybrid joined = On-prem AD Domain Joined + synced via Entra Connect.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Harden Device Settings (Quota, Local Admins & LAPS / BitLocker)',
        where: 'Devices → Overview → Device settings',
        screenshots: [
          {
            src: 'screenshots/dev-settings.png',
            caption: 'Configuring Device settings: Max devices per user, Local Admins & Windows LAPS',
          },
          {
            src: 'screenshots/dev-bitlocker.png',
            caption: 'Verifying BitLocker recovery keys backed up directly on the Entra device object BEFORE any deletion!',
          },
        ],
        clicks: [
          'Open Devices → Device settings → lower "Maximum number of devices per user" from 50 to 15 (blocks compromised accounts from registering dozens of rogue devices).',
          'Set "Enable Microsoft Entra Local Administrator Password Solution (LAPS)" = Yes.',
          'WATCH OUT: Leave "Require Multifactor Authentication to register or join devices with Microsoft Entra" = NO if you already enforce MFA for Device Registration inside Conditional Access (setting Yes here breaks non-interactive Autopilot/DEM enrollments!).',
        ],
      },
      {
        stepNumber: 3,
        title: 'Safe 2-Stage Stale & Duplicate Cleanup (Disable First → Delete After 30d)',
        where: 'Devices → All devices → Disable (30-Day Quarantine) → Delete',
        screenshots: [
          {
            src: 'screenshots/dev-stale-01.png',
            caption: 'Filtering devices inactive > 90 days by ApproximateLastSignInDateTime',
          },
          {
            src: 'screenshots/dev-stale-02.png',
            caption: 'Disabling stale/duplicate devices for 30 days prior to permanent deletion',
          },
        ],
        clicks: [
          'Filter devices with Activity timestamp older than 90 days (exclude Autopilot ZTDID pre-staged records & active Hybrid AD computer objects!).',
          'STAGE 1: DISABLE the device (immediately revokes its Primary Refresh Token / CA access, while keeping BitLocker & LAPS recovery keys intact if a laptop returns from maternity/medical leave!).',
          'STAGE 2: After 30+ days disabled with zero helpdesk tickets, permanently DELETE cloud-only stale records (for Hybrid Joined PCs, delete/clean up in On-Prem AD so Entra Connect syncs the deletion!).',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Monthly Hygiene Job', text: 'Duplicate and stale device objects break Dynamic Device Groups, inflate non-compliant device metrics, and target Intune policies to dead Device IDs instead of the active OS.' },
      ],
      exclusions: [
        { tag: 'NEVER DELETE DIRECTLY', color: 'rose', item: 'Deleting an Active/Encrypted Device Permanently Destroys BitLocker & LAPS Keys!', note: 'A deleted Entra device CANNOT be restored from Recycle Bin! Always Disable for 30 days first (or archive BitLocker keys to Log Analytics).' },
        { tag: 'DO NOT DELETE IN CLOUD', color: 'sky', item: 'Windows Autopilot Linked Objects & Active Hybrid AD Objects', note: 'Deleting an Autopilot-associated Entra device breaks Autopilot profile assignment unless deleted from Intune Autopilot Devices blade; deleting an active Hybrid device in Entra causes Entra Connect to re-create or orphan it until dsregcmd /leave runs.' },
      ],
      nuances: [
        {
          title: 'Why Duplicate Devices Happen (#1: "Dual-State" Registered + Hybrid Joined)',
          body: 'When a user adds their work email under Windows Settings → Accounts → Access work or school BEFORE the PC completes Hybrid Entra Join, Windows creates an "Entra Registered" object. Later, GPO/Entra Connect completes "Hybrid Entra Joined" — leaving TWO objects with the exact same hostname! Windows 10/11 automatically cleans up the dual state on newer builds, or you can prevent user Workplace Join on domain PCs via HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\WorkplaceJoin\\BlockAADWorkplaceJoin = 1.',
        },
        {
          title: 'Why Duplicate Devices Happen (#2: Bare-Metal USB / SCCM Re-Image Without Cleanup)',
          body: 'Wiping a laptop via USB/PXE and re-joining Entra mints a brand-new cryptographic Device ID & Object ID while the old Entra object sits orphaned with the identical hostname, compliant=False!',
        },
        {
          title: 'Why Hybrid Devices Stay Stuck on "Registered = Pending" Forever',
          body: 'Entra Connect synced the AD computer object to Entra, OR Federated SCP pointed the client before Entra Connect synced the userCertificate attribute! Run "dsregcmd /status" on the PC to verify AzureAdJoined : YES and userCertificate populated in local AD.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Same laptop shows 2 rows in Entra: 1 "Hybrid joined (Compliant)" and 1 "Entra registered (N/A)"',
        cause: 'Dual-State remnant from prior "Access work or school" registration.',
        fix: 'Verify active DeviceId on the laptop using "dsregcmd /status" (under Device State -> DeviceId), then Disable/Delete the non-matching Entra Registered duplicate.',
      },
      {
        issue: 'Admin accidentally deleted an Entra Joined device instead of disabling it — PC now fails CA compliance',
        cause: 'Entra device deletion is irreversible; local TPM device certificate points to a non-existent DeviceId.',
        fix: 'From elevated CMD on the PC, run "dsregcmd /forcerecovery" (or "dsregcmd /leave" + reboot for Hybrid Joined) to re-register a fresh DeviceId and re-sync Intune.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName in ("Register device", "Delete device", "Disable account", "Recover BitLockerKey", "Read BitLocker key")
| extend Actor = tostring(InitiatedBy.user.userPrincipalName), Device = tostring(TargetResources[0].displayName)
| project TimeGenerated, OperationName, Actor, Device, Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Device.Read.All" -NoWelcome
# 1. Detect ALL Duplicate Device DisplayNames (Dual-State Registered+Hybrid or Re-Imaged Ghosts!)
$AllDevices = Get-MgDevice -All -Property Id,DeviceId,DisplayName,TrustType,AccountEnabled,ApproximateLastSignInDateTime,IsCompliant,OperatingSystem
$AllDevices | Group-Object DisplayName | Where-Object { $_.Count -gt 1 -and $_.Name } | ForEach-Object {
    foreach ($D in $_.Group) {
        [PSCustomObject]@{
            Hostname   = $D.DisplayName
            JoinType   = $D.TrustType # ServerAd=Hybrid, AzureAd=EntraJoined, Workplace=Registered
            Enabled    = $D.AccountEnabled
            Compliant  = $D.IsCompliant
            LastActive = $D.ApproximateLastSignInDateTime
            DeviceId   = $D.DeviceId
            ObjectId   = $D.Id
        }
    }
} | Sort-Object Hostname, LastActive -Descending | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Device.ReadWrite.All" -NoWelcome
# SAFE STAGE-1 STALE CLEANUP: Disable (Quarantine) cloud-registered/joined devices inactive > 90 days (Preserves BitLocker/LAPS!)
$StaleCutoff = (Get-Date).AddDays(-90)
$StaleDevices = Get-MgDevice -All -Property Id,DisplayName,TrustType,AccountEnabled,ApproximateLastSignInDateTime |
    Where-Object { $_.AccountEnabled -eq $true -and $_.TrustType -ne "ServerAd" -and $_.ApproximateLastSignInDateTime -and $_.ApproximateLastSignInDateTime -lt $StaleCutoff }

Write-Host "Found $($StaleDevices.Count) stale devices >90d inactive (Run Update-MgDevice -AccountEnabled:\$false after review)" -ForegroundColor Yellow
$StaleDevices | Select-Object DisplayName, TrustType, ApproximateLastSignInDateTime, Id | Format-Table`,
  },

  {
    id: 'PIM-01',
    domainId: 'pim-jit',
    title: 'Privileged Identity Management (PIM) & Just-In-Time (JIT)',
    subtitle: 'Zero standing admin privileges, FIDO2 Auth Context on activation & PIM for Groups',
    oneLiner:
      'Eliminates 24/7 standing admin accounts by converting admins to Eligible JIT elevation (max 4–8h) gated behind FIDO2 Passkeys, justification, and approvals.',
    license: 'Entra ID P2 ( Required for every user eligible/assigned via PIM )',
    minRole: 'Privileged Role Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_Azure_PIMCommon/CommonMenuBlade/~/quickStart',
    steps: [
      {
        stepNumber: 1,
        title: 'Harden Role Activation Settings (Duration, Auth Context & Approval)',
        where: 'Identity governance → Privileged Identity Management → Microsoft Entra roles → Settings',
        screenshots: [
          {
            src: 'screenshots/pim-role-settings.png',
            caption: 'Editing PIM Role Settings: Activation maximum duration (4 hours), Justification, Ticket & Approval',
          },
          {
            src: 'screenshots/pim-auth-context.png',
            caption: 'Binding PIM activation to a Conditional Access Authentication Context (enforces FIDO2 Passkey step-up!)',
          },
        ],
        clicks: [
          'Open PIM → Microsoft Entra roles → Settings → select Global Administrator (repeat for Tier-0 roles like Privileged Role Admin, Conditional Access Admin, Security Admin, Exchange/Intune Admin).',
          'Click Edit: set Activation maximum duration = 4 hours.',
          'On activation, select "Microsoft Entra Conditional Access authentication context" → pick your c1 Auth Context (which requires Phishing-Resistant FIDO2 Passkey + PAW Compliant Device in CA!) instead of simple "Azure MFA".',
          'Check Require justification on activation (and Require approval for Global Admin with ≥2 designated peer approvers). Click Update.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Convert Permanent Admins from Active to Eligible',
        where: 'PIM → Microsoft Entra roles → Roles → [Role] → + Add assignments',
        screenshots: [
          {
            src: 'screenshots/pim-roles-list.png',
            caption: 'Selecting privileged Entra directory roles to manage Eligible vs Active assignments',
          },
          {
            src: 'screenshots/pim-add-assignment.png',
            caption: 'Assigning admins as Eligible (time-bound 6–12 month review window) instead of permanent Active',
          },
        ],
        clicks: [
          'Assign human admins as Assignment type = Eligible (uncheck "Permanently eligible" and set 1-year expiry or link Quarterly Access Reviews).',
          'Remove their old permanent "Active" role assignments — leaving ONLY your 2 cloud-only Break-Glass accounts as permanently Active Global Administrators!',
        ],
      },
      {
        stepNumber: 3,
        title: 'Activate JIT Role & Use PIM for Groups for Multi-Role Bundles',
        where: 'PIM → My roles → Activate  |  PIM → Groups → Discover groups',
        screenshots: [
          {
            src: 'screenshots/pim-jit-activate.png',
            caption: 'Admin JIT self-service activation screen requiring duration, ticket number & justification',
          },
        ],
        clicks: [
          'Admins navigate to PIM → My roles → click Activate, satisfy FIDO2 Auth Context, enter ticket/reason, and receive permissions for 4 hours before auto-revocation.',
          'PRO PATTERN (PIM for Groups): Onboard a Role-Assignable group (e.g. PAG-CloudOps-JIT) into PIM → Groups! Activating membership in that ONE group simultaneously activates Exchange Admin + Teams Admin + Azure Subscription RBAC (or grants a 2-hour temporary Conditional Access bypass!).',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Zero Standing Privilege Mandate', text: 'If a daily-driver or admin account is phished while sitting Eligible in PIM, the attacker gets ZERO admin permissions in their stolen token — and cannot activate PIM without touching the physical FIDO2 key & passing peer approval!' },
      ],
      exclusions: [
        { tag: 'MUST KEEP PERMANENT ACTIVE', color: 'emerald', item: '2 Break-Glass Global Admin Accounts', note: 'NEVER put your 2 Break-Glass accounts behind PIM! If the PIM control plane or approver chain has an outage, Break-Glass must hold permanent Active Global Admin.' },
        { tag: 'SERVICE PRINCIPALS', color: 'rose', item: 'Non-Human Service Principals Cannot Click "Activate"', note: 'Automation SPNs holding directory roles are permanently Active — minimize them to custom least-privilege roles or Graph scopes instead of Global Admin!' },
      ],
      nuances: [
        {
          title: 'Why "Conditional Access Auth Context" on Activation Beats the PIM "Azure MFA" Radio Button!',
          body: 'If an admin logged in at 8 AM with standard Authenticator Push, clicking the basic "Azure MFA" option in PIM often reuses their existing MFA claim (or accepts phishable Push)! Binding PIM activation to a Conditional Access Authentication Context (c1) lets you force hardware FIDO2 Passkey + Intune Compliant Admin Workstation ONLY at the exact moment they elevate!',
        },
        {
          title: 'Token Caching Delay After PIM Activation & Deactivation (5–15 Minute Nuance)',
          body: 'After clicking Activate in PIM, the portal auto-refreshes, but PowerShell / Azure CLI sessions opened BEFORE activation still hold old non-admin JWT tokens! Run Disconnect-MgGraph / Connect-MgGraph after activating. Similarly, when the 4-hour timer expires, existing 1-hour access tokens may linger briefly unless CAE revokes them.',
        },
        {
          title: 'Approver Self-Approval Rule & Minimum 2 Approvers',
          body: 'In Entra PIM, an admin CANNOT approve their own activation request! Always configure at least 2–3 approvers (or an Approver Group) on Global Admin so a lone on-call engineer isn\'t deadlocked at 3 AM.',
        },
        {
          title: 'Why "PIM for Groups" Solves the 500 Role-Assignable Group Limit & Multi-Portal Pain',
          body: 'Notice: A group does NOT even have to be Role-Assignable to be managed by PIM for Groups if it\'s only used for Azure RBAC, Intune scoping, or Conditional Access temporary exclusions! It ONLY needs isAssignableToRole = true if you assign Entra Directory Roles directly to that group.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Admin activated Exchange/Intune Admin in PIM, yet admin.exchange.microsoft.com still says "Access Denied"',
        cause: 'Browser tab is caching the pre-elevation OAuth token; some workload directory caches take 3–5 minutes to propagate.',
        fix: 'Sign out and back in (or open an InPrivate/Incognito tab) 2 minutes after PIM activation completes.',
      },
      {
        issue: 'On-call engineer cannot elevate Global Admin at night because no approver is awake',
        cause: 'Single approver configured, or break-glass procedure undocumented.',
        fix: 'Configure a 24x7 Security Duty Manager group as PIM Approvers, and reserve Break-Glass accounts strictly for P1 emergencies with automated SOC alerting.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where Category == "RoleManagement"
| where OperationName has_any ("Add member to role completed (PIM activation)", "Add permanent", "Add eligible")
| extend Actor = tostring(InitiatedBy.user.userPrincipalName), RoleName = tostring(TargetResources[0].displayName)
| project TimeGenerated, OperationName, Actor, RoleName, ResultReason
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "RoleManagement.Read.Directory" -NoWelcome
# Audit ALL Permanent Active Directory Role Assignments (Goal: Only 2 Break-Glass accounts in Global Admin!)
Get-MgRoleManagementDirectoryRoleAssignmentScheduleInstance -Filter "assignmentType eq 'Assigned'" -ExpandProperty Principal,RoleDefinition |
  Where-Object { $_.EndDateTime -eq $null } |
  Select-Object @{N='Role';E={$_.RoleDefinition.DisplayName}}, @{N='Principal';E={$_.Principal.AdditionalProperties.displayName}}, @{N='Type';E={$_.Principal.AdditionalProperties.'@odata.type'}} |
  Sort-Object Role | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "RoleManagement.ReadWrite.Directory" -NoWelcome
# Create a Time-Bound Eligible JIT Assignment in Entra PIM (e.g. Security Administrator for 180 days)
$Params = @{
    Action           = "adminAssign"
    Justification    = "Onboard engineer to JIT Security Admin via PIM"
    RoleDefinitionId = "194ae4cb-b126-40b2-bd5b-6091b380977d" # Security Administrator
    DirectoryScopeId = "/"
    PrincipalId      = "<USER-OR-ROLE-ASSIGNABLE-GROUP-ID>"
    ScheduleInfo     = @{
        StartDateTime = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
        Expiration    = @{ Type = "afterDuration"; Duration = "P180D" }
    }
}
New-MgRoleManagementDirectoryRoleEligibilityScheduleRequest -BodyParameter $Params`,
  },

  {
    id: 'AUD-01',
    domainId: 'audit-logs',
    title: 'Entra Audit Logs, Diagnostic Streaming & Forensics',
    subtitle: 'Beat the 30-day retention cliff, stream all 6 log tables & decode ModifiedProperties change diffs',
    oneLiner:
      'Preserves Entra Audit & Sign-In forensics past the native 30-day cliff and tracks exact before/after diffs on CA policies, roles, groups, and apps.',
    license: 'Entra ID P1 / P2 + Azure Monitor Log Analytics / Storage',
    minRole: 'Security Administrator (to configure Diagnostic Settings)',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/~/Audit',
    steps: [
      {
        stepNumber: 1,
        title: 'Filter Native Audit Logs by Category, Service & Activity',
        where: 'Identity → Monitoring & health → Audit logs',
        screenshots: [
          {
            src: 'screenshots/aud-log-tabs.png',
            caption: 'Entra Audit logs blade: Filtering Directory changes by Service, Category, Activity & Initiated By',
          },
        ],
        clicks: [
          'Open Monitoring & health → Audit logs.',
          'Filter Service = Conditional Access (to see policy edits), Core Directory (app secrets, user/group edits), or PIM (JIT activations).',
          'Click any event → open the Modified Properties tab to view exact Old Value vs New Value JSON diffs!',
        ],
      },
      {
        stepNumber: 2,
        title: 'Configure Diagnostic Settings for 365+ Day Retention',
        where: 'Monitoring & health → Diagnostic settings → + Add diagnostic setting',
        screenshots: [
          {
            src: 'screenshots/aud-diag-settings.png',
            caption: 'Streaming AuditLogs, SigninLogs, NonInteractive, ServicePrincipal & ManagedIdentity logs to Log Analytics',
          },
        ],
        clicks: [
          'Native Entra portal deletes Audit & Sign-in logs after 30 days (only 7 days on Entra Free!) — attackers routinely dwell >30 days.',
          'Open Diagnostic settings → + Add diagnostic setting → check AuditLogs, SigninLogs, NonInteractiveUserSignInLogs, ServicePrincipalSignInLogs, ManagedIdentitySignInLogs, ProvisioningLogs, RiskyUsers, and UserRiskEvents.',
          'Send to a Log Analytics Workspace (Sentinel hunting) AND/OR an immutable Azure Storage Account for low-cost 1–7 year compliance archiving.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Day-1 Tenant Baseline', text: 'Configure Diagnostic Settings on Day 1. Streaming cannot backfill logs older than what is currently in the live pipeline — once day 31 passes without Diagnostic Settings, forensic evidence is permanently gone.' },
      ],
      exclusions: [
        { tag: 'COST CONTROL TIP', color: 'sky', item: 'NonInteractiveUserSignInLogs Is 10x Higher Volume Than SigninLogs!', note: 'Background refresh-token chatter generates massive GB/day in Sentinel. Configure the NonInteractiveUserSignInLogs table in Log Analytics on the low-cost "Basic / Auxiliary Logs" tier while keeping AuditLogs & interactive SigninLogs on Analytics tier!' },
        { tag: 'LICENSE REQUIREMENT', color: 'rose', item: 'Requires At Least 1 Entra ID P1/P2 License in the Tenant', note: 'Microsoft blocks saving Entra Diagnostic Settings to Log Analytics/Storage unless the tenant holds at least one active P1 or P2 license.' },
      ],
      nuances: [
        {
          title: 'How to Read Conditional Access Policy Diffs (Old JSON vs New JSON)',
          body: 'When someone edits a Conditional Access policy (OperationName = "Update conditional access policy"), Entra writes the COMPLETE previous JSON policy into TargetResources[0].modifiedProperties[0].oldValue and the COMPLETE new JSON into newValue! Comparing those two JSON blobs lets you restore an accidentally broken CA policy in 30 seconds!',
        },
        {
          title: '"Microsoft Entra Protected Actions" Prevents Unauthorized CA / Audit Tampering',
          body: 'You can assign a Conditional Access Authentication Context to Protected Actions (such as updating/deleting Conditional Access policies or editing Cross-Tenant settings) so even an active admin must tap a hardware FIDO2 key to modify a CA policy!',
        },
        {
          title: 'Exchange / SharePoint / Teams Unified Audit Logs Live in Microsoft Purview — NOT Entra Audit Logs!',
          body: 'Entra Audit Logs ONLY record Identity & Directory plane changes (Users, Groups, Roles, Apps, CA, Devices). Mailbox forwarding rules, SharePoint file downloads, and Teams messages are logged separately in Microsoft Purview Unified Audit Log (Search-UnifiedAuditLog).',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Who modified or turned Off our Conditional Access policy yesterday?',
        cause: 'Admin change inside Protection → Conditional Access.',
        fix: 'Filter Audit logs by Service = Conditional Access (or run the KQL diff query below) and inspect ModifiedProperties oldValue vs newValue.',
      },
      {
        issue: 'Audit log shows InitiatedBy = empty user, only an AppId / ServicePrincipal',
        cause: 'Change was made via Terraform, Graph PowerShell, or a compromised OAuth Service Principal.',
        fix: 'Inspect InitiatedBy.app.displayName / servicePrincipalId in the Audit JSON and correlate against AADServicePrincipalSignInLogs.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName in ("Add conditional access policy", "Update conditional access policy", "Delete conditional access policy")
| extend Actor = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName)),
         PolicyName = tostring(TargetResources[0].displayName),
         OldJson = tostring(TargetResources[0].modifiedProperties[0].oldValue),
         NewJson = tostring(TargetResources[0].modifiedProperties[0].newValue)
| project TimeGenerated, OperationName, Actor, PolicyName, OldJson, NewJson
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "AuditLog.Read.All" -NoWelcome
# Export last 50 Conditional Access policy creations, edits, or deletions with exact Actor & JSON Diff
Get-MgAuditLogDirectoryAudit -Filter "loggedByService eq 'Conditional Access'" -Top 50 |
  Select-Object ActivityDateTime, ActivityDisplayName,
    @{N='Actor';E={ if ($_.InitiatedBy.User.UserPrincipalName) { $_.InitiatedBy.User.UserPrincipalName } else { $_.InitiatedBy.App.DisplayName } }},
    @{N='Policy';E={$_.TargetResources[0].DisplayName}}, Result | Format-Table -AutoSize`,
    deployPs: `# Configure Entra ID Diagnostic Settings via Azure Az PowerShell (Requires Az.Monitor & Security Admin + Log Analytics Contributor)
# Note: Entra ID Tenant-level diagnostic settings live under provider Microsoft.AADIAM/diagnosticSettings
$WorkspaceId = "/subscriptions/<SUB-ID>/resourceGroups/<RG>/providers/Microsoft.OperationalInsights/workspaces/<LAW-NAME>"
$Token = (Get-AzAccessToken -ResourceUrl "https://management.azure.com").Token
$Body = @{
    properties = @{
        workspaceId = $WorkspaceId
        logs = @(
            @{ category = "AuditLogs"; enabled = $true },
            @{ category = "SignInLogs"; enabled = $true },
            @{ category = "NonInteractiveUserSignInLogs"; enabled = $true },
            @{ category = "ServicePrincipalSignInLogs"; enabled = $true },
            @{ category = "ManagedIdentitySignInLogs"; enabled = $true },
            @{ category = "RiskyUsers"; enabled = $true }
        )
    }
} | ConvertTo-Json -Depth 6
Invoke-RestMethod -Method PUT -Uri "https://management.azure.com/providers/microsoft.aadiam/diagnosticSettings/Entra-To-Sentinel?api-version=2017-04-01" -Headers @{ Authorization = "Bearer $Token" } -ContentType "application/json" -Body $Body`,
  },

  {
    id: 'SEC-01',
    domainId: 'secure-score',
    title: 'Identity Secure Score Hardening & Posture Drift',
    subtitle: 'Prioritize high-impact controls, document 3rd-party/custom mitigations & track monthly score drift',
    oneLiner:
      'Turns Microsoft Identity Secure Score into an accurate executive security metric by closing high-ROI gaps and recording custom CA / 3rd-party mitigations.',
    license: 'Entra ID Free / P1 / P2',
    minRole: 'Global Reader (View) / Security Administrator (Update Action Status)',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/SecurityMenuBlade/~/IdentitySecureScore',
    steps: [
      {
        stepNumber: 1,
        title: 'Benchmark Current Score & Sort Improvement Actions by Score Impact',
        where: 'Protection → Identity Secure Score',
        screenshots: [
          {
            src: 'screenshots/sec-score-overview.png',
            caption: 'Identity Secure Score dashboard comparing tenant percentage against industry & seat-size peers',
          },
          {
            src: 'screenshots/sec-score-recs.png',
            caption: 'Sorting Improvement actions by Score impact vs User impact & implementation cost',
          },
        ],
        clicks: [
          'Open Protection → Identity Secure Score.',
          'Sort Improvement actions descending by "Score impact" — knock out Top-5 high-point / low-friction controls first (MFA for all admins, Block legacy auth, Lock user consent, No password expiration, >1 Global Admin & <5 permanent Global Admins).',
        ],
      },
      {
        stepNumber: 2,
        title: 'Mark Custom CA / Third-Party Mitigations Accurately',
        where: 'Identity Secure Score → Click an Improvement Action → Edit status',
        screenshots: [
          {
            src: 'screenshots/sec-score-override.png',
            caption: 'Setting Action status to "Addressed through third party" or "Alternate mitigation" so score reflects reality',
          },
        ],
        clicks: [
          'Click any control you enforce via an external IdP (Okta/Duo), PAM tool (CyberArk), or custom CA/PIM group architecture.',
          'Choose "Resolved through third party" or "Resolved through alternate mitigation" (awards full earned points with audit notes!) or "Risk accepted" (documents formal CISO exception without awarding unearned points) → Save.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Monthly IAM Governance Review', text: 'Track Identity Secure Score monthly alongside Microsoft Defender Secure Score — sudden 5–10% drops immediately reveal configuration drift (e.g., someone added 3 standing Global Admins or re-enabled user consent).' },
      ],
      exclusions: [
        { tag: 'DO NOT TURN ON BLINDLY', color: 'rose', item: '"Turn On Security Defaults" Recommendation!', note: 'Security Defaults and Conditional Access are MUTUALLY EXCLUSIVE! Never click "Enable Security Defaults" in a P1/P2 enterprise tenant running Conditional Access — mark it resolved via Custom Conditional Access policies instead!' },
      ],
      nuances: [
        {
          title: '48-Hour Scoring Calculation Delay!',
          body: 'Identity Secure Score is NOT real-time! After you deploy a Conditional Access policy, migrate admins into PIM, or lock down user consent, Microsoft\'s batch scoring job takes up to 24–48 hours to recalculate your updated score.',
        },
        {
          title: 'Why PIM-Eligible Global Admins Count Toward "Designate More Than One / Less Than Five Global Admins"',
          body: 'Keep total Global Administrators (2 permanent Break-Glass + 2–3 PIM Eligible senior architects) at 4–5 maximum, and delegate daily work to least-privilege roles (Conditional Access Admin, Exchange Admin, User Admin, Intune Admin) — improving both actual Tier-0 blast radius AND your Identity Secure Score!',
        },
        {
          title: 'Identity Secure Score vs. Microsoft Defender XDR Secure Score',
          body: 'Identity Secure Score inside entra.microsoft.com represents the "Identity" pillar feeding into the broader Microsoft Secure Score at security.microsoft.com (which aggregates Identity + Endpoints + Apps + Data).',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Deployed MFA Conditional Access for All Users today, yet Secure Score still shows 0/10 points for MFA',
        cause: '1) 24–48h batch scoring refresh window hasn\'t run yet, OR 2) Policy is still in Report-only mode or excludes broad user groups.',
        fix: 'Wait 48 hours after switching policy to On; check excluded user count (excluding >5% of users reduces partial credit).',
      },
      {
        issue: 'Score dropped 8% overnight without any Conditional Access policy edits',
        cause: 'Usually caused by new unassigned permanent Global Admins, newly licensed P2 features adding new denominator points, or an expired third-party attestation.',
        fix: 'Query Graph security/secureScores history (PowerShell below) to compare yesterday\'s controlScores array against today\'s.',
      },
    ],
    diagnosticKql: `// If streaming Microsoft Graph / Defender Secure Score or tracking configuration drift via AuditLogs:
AuditLogs
| where TimeGenerated > ago(30d)
| where Category in ("RoleManagement", "Policy", "AuthorizationPolicy")
| summarize Changes=count() by Category, OperationName, Actor=tostring(InitiatedBy.user.userPrincipalName)
| order by Changes desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "SecurityEvents.Read.All" -NoWelcome
# Pull latest Identity Secure Score & Top Unaddressed High-Point Controls via Microsoft Graph!
$LatestScore = Get-MgSecuritySecureScore -Top 1 | Select-Object -First 1
Write-Host ("Current Secure Score: {0} / {1} ({2:N1}%)" -f $LatestScore.CurrentScore, $LatestScore.MaxScore, (($LatestScore.CurrentScore / $LatestScore.MaxScore)*100)) -ForegroundColor Cyan

$LatestScore.ControlScores |
  Where-Object { $_.ControlCategory -eq "Identity" } |
  Select-Object ControlName, Score, @{N='Description';E={$_.Description}} |
  Sort-Object Score | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "SecurityEvents.ReadWrite.All" -NoWelcome
# Export 30-day Secure Score trend to CSV for monthly CISO / IAM Posture Governance reporting
Get-MgSecuritySecureScore -Top 30 |
  Select-Object CreatedDateTime, CurrentScore, MaxScore,
    @{N='Pct';E={[math]::Round(($_.CurrentScore / $_.MaxScore)*100, 1)}},
    ActiveUserCount, LicensedUserCount |
  Export-Csv -Path ".\\Entra-SecureScore-30DayTrend.csv" -NoTypeInformation
Write-Host "[+] Saved 30-day Secure Score trend to Entra-SecureScore-30DayTrend.csv" -ForegroundColor Green`,
  },
];
