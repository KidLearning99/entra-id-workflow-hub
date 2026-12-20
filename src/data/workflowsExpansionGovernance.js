export const EXPANSION_GOVERNANCE_WORKFLOWS = [
  // ==================== PIM-04: PIM FOR AZURE RESOURCES (RBAC) ====================
  {
    id: 'PIM-04',
    domainId: 'pim-jit',
    scenarioTag: '4. PIM for Azure Resources (RBAC)',
    title: 'Privileged Identity Management for Azure Resources: Subscriptions, Management Groups, Owner/Contributor JIT & Access Reviews',
    subtitle: 'Eliminate standing Azure RBAC Owner and Contributor assignments using Management Group inheritance, Conditional Access Auth Context, and quarterly Access Reviews',
    oneLiner:
      'Replaces standing Azure Owner and Contributor assignments with time-bound PIM eligible activations, approval gates, and automated Access Reviews.',
    theory: [
      {
        heading: 'What PIM for Azure Resources Solves',
        body: 'Standing `Owner`, `Contributor`, and `User Access Administrator` assignments on Azure subscriptions and management groups create a permanent blast radius whenever a cloud engineer workstation or token is compromised. Unlike Microsoft Entra directory roles, Azure RBAC controls data-plane and control-plane operations across virtual machines, Key Vaults, storage accounts, AKS clusters, and networking appliances. Microsoft Entra Privileged Identity Management (PIM) for Azure resources eliminates zero-standing-access gaps by converting permanent role assignments into `Eligible` assignments. Engineers operate with read-only visibility during normal work and elevate into privileged roles only for bounded maintenance windows with documented ticket justification, peer approval, and immutable audit trails.',
      },
      {
        heading: 'How Azure Resource PIM Works Under the Hood',
        body: 'PIM for Azure resources integrates directly with the Azure Resource Manager (ARM) authorization engine (`Microsoft.Authorization/roleAssignments` and `roleEligibilityScheduleRequests`). When an administrator onboarded a subscription or management group into PIM, PIM stores eligible schedules in the ARM control plane rather than creating live role assignments. When a user requests activation, PIM evaluates policy rules—including maximum duration, Conditional Access authentication context, approval workflow, and ticketing fields—before issuing a time-bound `roleAssignmentScheduleRequest`. ARM creates a live role assignment with an explicit expiration timestamp and automatically deletes it when the timer expires. Because ARM caches RBAC tokens, newly activated permissions typically take one to five minutes to propagate across Azure portal blades and CLI sessions.',
      },
      {
        heading: 'Key Concepts: Scopes, Inheritance, and Role Setting Templates',
        body: 'Azure RBAC operates across a four-tier hierarchy: **Management Group**, **Subscription**, **Resource Group**, and **Resource**. Assigning an `Eligible` role at a parent Management Group (such as `mg-prod-workloads`) automatically cascades eligibility to every child subscription beneath it, reducing administrative sprawl while enforcing uniform activation rules. Each scope maintains its own PIM role settings, meaning `Owner` on `mg-prod-workloads` can mandate dual-person approval and a four-hour maximum duration while `Contributor` on `mg-sandbox` allows self-approved eight-hour activations. **PIM for Groups** further simplifies scale by making a role-assignable or standard security group permanently eligible for an Azure RBAC role, letting engineers activate group membership once to unlock multiple coordinated resource permissions.',
      },
      {
        heading: 'Cross-Service Interactions: Conditional Access Auth Context, ARM, and Access Reviews',
        body: 'PIM for Azure resources pairs with **Conditional Access Authentication Context** (`c1` through `c99`) to enforce phishing-resistant MFA (FIDO2 or Windows Hello for Business) and compliant Entra joined devices at the exact moment of `Owner` or `User Access Administrator` elevation, rather than relying on stale session MFA. Activation events flow into both the **Azure Activity Log** (`Microsoft.Authorization/roleAssignmentScheduleRequests/write`) and **Entra Audit Logs**, allowing Microsoft Sentinel to correlate elevation spikes with ARM deployments. Quarterly **Entra Access Reviews** scoped to Azure resource roles automatically query managers or resource owners to recertify `Eligible` and `Active` assignments, revoking unused privileges without manual spreadsheet audits.',
      },
      {
        heading: 'Licensing, Limits, and Scope Boundaries',
        body: 'Using PIM for Azure resources requires **Microsoft Entra ID P2** or **Microsoft Entra ID Governance** licenses for every user who holds an eligible or time-bound active assignment, approves activation requests, or participates in Access Reviews for Azure resources. Azure RBAC enforces a hard limit of **4,000 role assignments per subscription** (and 500 per management group); eligible schedules count separately from active assignments, but unmanaged permanent assignments can still exhaust subscription quotas. PIM does not manage classic Azure deployment model roles (`Co-Administrator` / `Service Administrator`, now retired) or local data-plane credentials such as Storage Account Shared Keys and SQL local logins, which must be disabled via Azure Policy.',
      },
      {
        heading: 'Common Misconceptions and Design Guidance',
        body: 'A common mistake is onboarding individual subscriptions one by one instead of onboarding the **Tenant Root Group** or top-level landing zone **Management Groups** (`mg-platform`, `mg-landingzones`). Onboarding at the Management Group level ensures newly vended subscriptions automatically inherit PIM eligibility and discovery visibility. Another misconception is leaving break-glass accounts or Terraform CI/CD service principals as PIM eligible; emergency accounts should retain scoped permanent access excluded from automated lockouts, while CI/CD pipelines should use **Workload Identity Federation** with least-privilege custom RBAC roles scoped to specific resource groups rather than human-style interactive PIM elevation.',
      },
    ],
    examples: [
      {
        title: '4,200-Employee FinTech Securing 38 Production Azure Subscriptions via Management Group PIM',
        situation: 'A regulated payment processor had 64 engineers holding permanent `Owner` and `Contributor` rights across 38 Azure subscriptions, failing SOC 2 Type II least-privilege controls.',
        configuration: '1. Onboarded `mg-prod-landingzones` into `PIM → Azure resources → Discover resources`.\n2. Converted all 64 standing `Owner` assignments to `Eligible` with 180-day expiration.\n3. Configured `Owner` role settings: `Max duration = 4 hours`, `Require justification = Yes`, `Require approval = Cloud Platform Approvers`, `On activation require = Authentication Context (C1-PhishingResistant-CompliantDevice)`.\n4. Scheduled quarterly Access Reviews on `Owner` and `User Access Administrator` with `Auto-apply results = Enabled` and `If reviewers don\'t respond = Remove access`.',
        result: 'Standing `Owner` count across production dropped from 64 to 2 monitored break-glass accounts, and quarterly Access Reviews automatically pruned 19 stale eligible assignments in the first cycle.',
      },
      {
        title: '1,900-Seat SaaS Engineering Org Using PIM for Groups for Multi-Subscription SRE Access',
        situation: 'Site reliability engineers needed synchronized `Contributor` on three AKS subscriptions and `Key Vault Secrets Officer` on a shared vault during P1 incidents, causing slow multi-role PIM clicks.',
        configuration: '1. Created security group `grp-PIM-SRE-ProdIncident` and onboarded it into `PIM for Groups`.\n2. Assigned `grp-PIM-SRE-ProdIncident` as `Active` (permanent) to `Contributor` on `mg-prod-aks` and `Key Vault Secrets Officer` on `kv-prod-shared`.\n3. Added 18 SREs as `Eligible` members of `grp-PIM-SRE-ProdIncident` with 2-hour activation duration, PagerDuty ticket number required, and on-call lead approval.',
        result: 'Reduced incident-response elevation time from 7 minutes across four blades to a single 30-second group activation while preserving full auditability and zero standing privileges.',
      },
      {
        title: '8,500-User Manufacturing Enterprise Locking Down Storage & Key Vault Data Planes',
        situation: 'Even after moving `Contributor` to PIM, developers were bypassing RBAC by copying Storage Account Access Keys and SAS tokens during brief elevation windows.',
        configuration: '1. Deployed Azure Policy `Storage accounts should prevent shared key access` (`allowSharedKeyAccess = false`) across `mg-prod`.\n2. Replaced broad `Owner` eligibility with `Storage Blob Data Contributor` and `Key Vault Administrator` eligible assignments in PIM.\n3. Enabled `AzureActivity` and `StorageBlobLogs` diagnostic forwarding to Log Analytics.',
        result: 'Eliminated persistent Shared Key backdoors so every storage and secret read required an active, time-bound Entra OAuth token backed by PIM elevation.',
      },
    ],
    license: 'Entra ID P2 / Entra ID Governance',
    minRole: 'Owner or User Access Administrator (on target Azure scope) + Security Admin (for Auth Context)',
    portalUrl: 'https://portal.azure.com/#view/Microsoft_Azure_PIMCommon/CommonMenuBlade/~/azurerbac',
    hasSignInAnalyzer: true,
    steps: [
      {
        stepNumber: 1,
        title: 'Discover and Onboard Management Groups & Subscriptions into PIM',
        where: 'Azure Portal → Privileged Identity Management → Azure resources → Discover resources',
        screenshots: [
          {
            src: 'screenshots/pim-roles-list.png',
            caption: 'PIM Azure resources blade listing onboarded Management Groups and Subscriptions for centralized RBAC governance',
          },
        ],
        clicks: [
          'Navigate to **Microsoft Entra Privileged Identity Management → Manage → Azure resources** and click **Discover resources**.',
          'Change the **Resource state** filter to **Unmanaged** and select your top-level landing zone **Management Groups** (`mg-platform`, `mg-landingzones`) rather than managing isolated subscriptions one by one.',
          'Click **Manage resource → Yes** to register the ARM scope with PIM and enable eligible schedule tracking.',
        ],
        fieldTable: {
          title: 'Recommended Azure PIM Scope Hierarchy Strategy',
          headers: ['Scope Level', 'When to Onboard & Assign', 'Inheritance Behavior', 'Operational Trade-off'],
          rows: [
            ['`Management Group` (`mg-prod`)', 'Platform engineering, SRE, and SecOps roles spanning multiple subscriptions', 'Cascades eligibility to all current and future child subscriptions', 'Lowest maintenance overhead; enforces uniform activation rules'],
            ['`Subscription`', 'Workload-specific DevOps teams owning a single application subscription', 'Applies to all resource groups inside that subscription only', 'Good isolation boundary; requires onboarding each new subscription'],
            ['`Resource Group`', 'Data-plane roles (`Key Vault Secrets Officer`, `Storage Blob Data Contributor`)', 'Restricted strictly to resources inside that resource group', 'Best least-privilege containment; higher assignment count'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Convert Standing Owner/Contributor Assignments to Eligible Schedules',
        where: 'PIM → Azure resources → Select Scope → Assignments',
        screenshots: [
          {
            src: 'screenshots/pim-add-assignment.png',
            caption: 'Converting active Azure RBAC assignments into time-bound Eligible assignments scoped to a Management Group or Subscription',
          },
        ],
        clicks: [
          'Open the onboarded Management Group or Subscription and select **Assignments → Active assignments**.',
          'Identify all human users holding permanent `Owner`, `Contributor`, or `User Access Administrator` roles; click **Update** on each row and switch **Assignment type** from `Active` to `Eligible` with a maximum `180-day` or `365-day` duration.',
          'Leave only documented break-glass accounts and non-interactive CI/CD managed identities/workload identities as `Active` (preferring least-privilege custom RBAC roles for automation).',
        ],
      },
      {
        stepNumber: 3,
        title: 'Harden Role Activation Settings with Auth Context & Peer Approval',
        where: 'PIM → Azure resources → Select Scope → Settings → Owner / Contributor',
        screenshots: [
          {
            src: 'screenshots/pim-role-settings.png',
            caption: 'Configuring maximum activation duration, Conditional Access Authentication Context, ticketing, and approvers for Azure Owner',
          },
          {
            src: 'screenshots/pim-jit-activate.png',
            caption: 'Engineer activation workflow enforcing business justification, ticket ID, and step-up phishing-resistant MFA',
          },
        ],
        clicks: [
          'Select **Settings → Owner → Edit** and set **Activation maximum duration** to `4 hours` (or `8 hours` for `Contributor` in non-production).',
          'Under **On activation, require**, choose **Microsoft Entra Conditional Access authentication context** and bind your `C1-PhishingResistant-Admin` context (requiring FIDO2/WHfB + compliant device).',
          'Enable **Require justification on activation**, **Require ticket information on activation**, and **Require approval to activate**, designating a security group of peer approvers (never a single individual).',
          'Under the **Assignment** tab, disable **Allow permanent active assignment** so administrators cannot silently re-introduce standing `Owner` rights.',
        ],
        fieldTable: {
          title: 'Production vs. Non-Production Azure RBAC PIM Policy Baseline',
          headers: ['PIM Setting', 'Production `Owner` / `UAA`', 'Production `Contributor`', 'Non-Prod `Contributor`'],
          rows: [
            ['`Max activation duration`', '`2–4 hours`', '`4 hours`', '`8 hours`'],
            ['`On activation, require`', 'CA Auth Context (`FIDO2/WHfB + Compliant`)', 'CA Auth Context (`Phishing-resistant MFA`)', 'Azure MFA'],
            ['`Require approval`', '**Yes** (Peer approver group)', '**Yes** (Team lead / SRE)', 'No (Justification + Ticket)'],
            ['`Allow permanent active`', '**No** (Break-glass exception only)', '**No**', 'No (Max 90 days if temporary)'],
            ['`Email notifications`', 'Alert SOC DL on every activation', 'Alert team DL on activation', 'Weekly digest / Audit log'],
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Automate Quarterly Access Reviews on Privileged Azure Roles',
        where: 'PIM → Azure resources → Select Scope → Access reviews → + New',
        screenshots: [
          {
            src: 'screenshots/gov-ar-select-scope.png',
            caption: 'Scoping a recurring quarterly Access Review to Azure Owner, Contributor, and User Access Administrator roles',
          },
          {
            src: 'screenshots/gov-ar-completion-autoapply.png',
            caption: 'Enabling auto-apply and automatic removal when reviewers do not respond before the review deadline',
          },
        ],
        clicks: [
          'Select **Access reviews → + New**, set **Review frequency** to `Quarterly`, **Duration** to `14 days`, and select `Owner`, `User Access Administrator`, and `Contributor`.',
          'Choose **Assignment type = Eligible and Active** so both standing exceptions and dormant eligible engineers are recertified.',
          'Assign **Reviewers = Selected users or groups** (Cloud Platform Owners) and enable **Decision helpers** (`No sign-in within 30 days` and `User-to-group/role peer insights`).',
          'Under **Upon completion settings**, enable **Auto apply results to resource** and set **If reviewers don\'t respond** to **Remove access**.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'All Production & Shared Platform Azure Subscriptions',
          text: 'Every enterprise running Azure workloads should eliminate standing human `Owner`, `Contributor`, and `User Access Administrator` assignments via Management Group-scoped PIM.',
        },
        {
          label: 'Regulated Audits (SOC 2, ISO 27001, PCI-DSS, HIPAA)',
          text: 'PIM activation logs combined with quarterly auto-applied Access Reviews provide direct auditor evidence for time-bound privileged access and recertification.',
        },
      ],
      exclusions: [
        {
          tag: 'BREAK-GLASS & AUTOMATION',
          color: 'emerald',
          item: 'Exclude 2 Break-Glass Accounts & Non-Interactive Workload Identities',
          note: 'Emergency accounts need deterministic recovery access without PIM approval dependencies; CI/CD pipelines should use least-privilege Workload Identity Federation rather than human JIT activation.',
        },
      ],
      nuances: [
        {
          title: 'ARM Token Caching Causes 1–5 Minute Propagation Lag After Activation',
          body: 'Even after PIM shows an Azure role as `Active`, existing Azure CLI (`az`) or Azure PowerShell (`Az`) sessions hold cached ARM access tokens minted prior to elevation. Engineers must run `az account clear && az login` or refresh their portal blade (`Ctrl+F5`) to acquire a fresh token containing the newly elevated RBAC claims.',
        },
        {
          title: 'Role Settings Do Not Cascade Automatically Between Management Groups and Child Subscriptions',
          body: 'While **eligible assignments** inherit downward from a Management Group to child subscriptions, **PIM role settings** (such as requiring approval on `Owner`) are configured per onboarded scope. If an admin creates a direct subscription-level eligible assignment, it follows the subscription\'s PIM settings unless enforced via Azure Policy or Management Group-only assignment governance.',
        },
        {
          title: 'Eligible Schedules Still Count Toward Azure RBAC Assignment Limits Differently',
          body: 'Active role assignments are capped at 4,000 per subscription and 500 per management group. Assigning PIM eligibility to **security groups** (via PIM for Groups) instead of individual users prevents hitting subscription RBAC limits in large engineering organizations.',
        },
        {
          title: 'Data-Plane Roles vs. Control-Plane Contributor Permissions',
          body: 'Granting `Contributor` on a subscription does not grant Key Vault secret read access (when RBAC authorization is enabled), but it does allow calling `listKeys` on Storage Accounts unless `allowSharedKeyAccess` is disabled via Azure Policy. Always combine PIM control-plane governance with Azure Policy data-plane guardrails.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Engineer activates `Contributor` in PIM, but `az deployment group create` still fails with `AuthorizationFailed` (HTTP 403)',
        cause: 'The local Azure CLI or browser session is still presenting an ARM access token cached before PIM wrote the `roleAssignmentScheduleRequest`, or ARM RBAC replication has not completed.',
        fix: 'Wait 60–90 seconds after activation, then force a fresh ARM token via `az account get-access-token --resource https://management.azure.com/` or sign out and back into the Azure portal.',
        verify: 'Run `az role assignment list --assignee <user-upn> --all --output table` and confirm the active role appears at the expected scope before retrying the deployment.',
      },
      {
        issue: 'Activation fails with `RoleAssignmentExists` or `RoleAssignmentScheduleRequestAlreadyExists`',
        cause: 'The user already holds a permanent active assignment (either directly or inherited via a parent Management Group or nested security group) for the exact same role and scope.',
        fix: 'Inspect `Access control (IAM) → Check access` on the target scope to locate the inherited permanent assignment, then remove the redundant permanent group or direct assignment.',
        verify: 'Confirm `PIM → Azure resources → Assignments → Active assignments` shows zero duplicate permanent rows for that user and retry activation.',
      },
      {
        issue: 'Conditional Access Auth Context prompt fails with `AADSTS53003` during Azure PIM elevation',
        cause: 'The Authentication Context policy bound to the PIM role requires a compliant device or phishing-resistant MFA, but the engineer is activating from an unmanaged browser or using SMS/push MFA.',
        fix: 'Have the engineer activate from a compliant Entra joined / Hybrid joined workstation using FIDO2 or Windows Hello for Business, and verify the CA policy excludes break-glass accounts only.',
        verify: 'Check `Entra Sign-in logs` filtered by `Authentication Context` and confirm the CA policy status returns `Success` with `Authentication strength: Phishing-resistant MFA`.',
      },
      {
        issue: 'Management Group does not appear in `PIM → Azure resources → Discover resources`',
        cause: 'The administrator lacks `Owner` or `User Access Administrator` at the Tenant Root Group (`/`), or `Access management for Azure resources` was never elevated for the Global Administrator during initial setup.',
        fix: 'Have an existing Tenant Root Group `Owner` assign `User Access Administrator` at the target Management Group, or temporarily elevate a Global Admin under `Entra ID → Properties → Access management for Azure resources` and immediately assign a dedicated RBAC group.',
        verify: 'Refresh `Discover resources`, set `Resource state = Unmanaged`, and confirm the Management Group is listed and onboarded cleanly.',
      },
      {
        issue: 'Activation request sits in `Pending approval` indefinitely because the sole approver is out of office',
        cause: 'Role settings named a single individual as approver instead of a security group with multiple active on-call approvers.',
        fix: 'Edit the role settings under `PIM → Azure resources → Settings → <Role> → Activation` and replace the individual approver with a mail-enabled security group (`grp-PIM-CloudApprovers`) containing at least three approvers.',
        verify: 'Submit a test activation and verify all group members receive the approval email and see the request under `PIM → Approve requests → Azure resources`.',
      },
      {
        issue: 'Subscription hits `RoleAssignmentLimitExceeded` (`4000` limit) when engineers activate roles',
        cause: 'Individual user-level assignments across dozens of resource groups exhausted the 4,000 active role assignment limit on the subscription.',
        fix: 'Consolidate individual assignments into `PIM for Groups` security groups assigned at the Management Group or Subscription level, and purge orphaned `Identity not found` RBAC assignments.',
        verify: 'Run `(Get-AzRoleAssignment).Count` on the subscription and confirm total active assignments are well below 3,500.',
      },
      {
        issue: 'PIM `Owner` activation succeeds, but engineer still gets `ForbiddenByRbac` inside Azure Key Vault',
        cause: 'Azure Key Vault with RBAC permission model separates control-plane (`Owner`/`Contributor`) from data-plane (`Key Vault Secrets Officer` / `Key Vault Administrator`) permissions.',
        fix: 'Grant a separate, resource-group-scoped PIM eligible assignment for `Key Vault Secrets Officer` or `Key Vault Administrator` rather than expanding control-plane privileges.',
        verify: 'Activate the data-plane role, refresh the token, and confirm `az keyvault secret list --vault-name <vault>` succeeds while audit logs record both elevations.',
      },
    ],
    diagnosticKql: `AzureActivity
| where TimeGenerated > ago(30d)
| where OperationNameValue has_any (
    "Microsoft.Authorization/roleAssignmentScheduleRequests/write",
    "Microsoft.Authorization/roleEligibilityScheduleRequests/write"
)
| extend PropertiesObj = parse_json(Properties)
| project TimeGenerated, Caller, OperationNameValue, ActivityStatusValue, ResourceGroup, SubscriptionId, RequestBody = tostring(PropertiesObj.requestbody)
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-AzAccount
# Audit all standing (permanent) Owner and User Access Administrator assignments across all accessible subscriptions
Get-AzSubscription | ForEach-Object {
    Set-AzContext -SubscriptionId $_.Id | Out-Null
    Get-AzRoleAssignment | Where-Object {
        $_.RoleDefinitionName -in @("Owner", "User Access Administrator") -and $_.ObjectType -eq "User"
    } | Select-Object @{N="Subscription";E={$_.Scope}}, DisplayName, SignInName, RoleDefinitionName, ObjectId
} | Format-Table -AutoSize`,
    deployPs: `Connect-AzAccount
# Create a 180-day PIM Eligible Owner assignment scoped to a Production Management Group
$mgScope   = "/providers/Microsoft.Management/managementGroups/mg-prod-landingzones"
$ownerRole = "/providers/Microsoft.Authorization/roleDefinitions/8e3af657-a8ff-443c-a75c-2fe8c4bcb635"
$guid      = (New-Guid).Guid

New-AzRoleEligibilityScheduleRequest -Name $guid \`
    -Scope $mgScope \`
    -PrincipalId "<ENGINEER-OR-GROUP-OBJECT-ID>" \`
    -RoleDefinitionId $ownerRole \`
    -RequestType "AdminAssign" \`
    -ScheduleInfoStartDateTime (Get-Date).ToUniversalTime().ToString("o") \`
    -ScheduleInfoExpirationType "AfterDuration" \`
    -ScheduleInfoExpirationDuration "P180D" \`
    -Justification "CHG-4021: Migrate standing Owner to Management Group PIM Eligible"`,
  },

  // ==================== PIM-05: CUSTOM ENTRA ROLES & DELEGATION VIA AUS ====================
  {
    id: 'PIM-05',
    domainId: 'pim-jit',
    scenarioTag: '5. Custom Entra Roles & Delegation',
    title: 'Custom Microsoft Entra Directory Roles: Least-Privilege App Registration, Device & Enterprise App Delegation via AUs',
    subtitle: 'Eliminate over-privileged Global Admin and Application Admin assignments by authoring granular custom directory roles scoped to Administrative Units or individual apps',
    oneLiner:
      'Replaces broad built-in Entra roles with custom least-privilege directory roles scoped to Administrative Units or single applications.',
    theory: [
      {
        heading: 'What Custom Entra Directory Roles Solve',
        body: 'Built-in Microsoft Entra directory roles such as `Application Administrator`, `Cloud Application Administrator`, and `Intune Administrator` are intentionally broad, granting tenant-wide control over hundreds of applications or thousands of devices. Delegating `Application Administrator` to a single DevOps team so they can rotate client secrets on one app registration exposes every other enterprise SSO app and Graph-privileged service principal in the tenant to credential injection. Custom Microsoft Entra directory roles allow identity architects to cherry-pick exact resource-action permissions (for example, `microsoft.directory/applications/credentials/update` only) and bind those assignments to a single application object, a single device Administrative Unit (AU), or a regional user AU.',
      },
      {
        heading: 'How Custom Roles and Scoped Assignments Work Under the Hood',
        body: 'Custom roles are stored as `unifiedRoleDefinition` objects in Microsoft Graph (`roleManagement/directory/roleDefinitions`) with `isBuiltIn = false` and an explicit `rolePermissions[].allowedResourceActions` array. When assigned via `unifiedRoleAssignment` (or `unifiedRoleEligibilityScheduleRequest` in PIM), Entra evaluates authorization against the `directoryScopeId` property: `/` grants tenant-wide reach, `/administrativeUnits/<au-id>` restricts actions strictly to members of that Administrative Unit, and `/<application-object-id>` restricts actions to a single app registration or enterprise app. Entra evaluates custom role permissions in parallel with built-in roles using an additive union model—there are no explicit `Deny` actions inside Entra custom role definitions, so every additional assignment expands effective privileges.',
      },
      {
        heading: 'Key Concepts: Resource Actions, Administrative Units, and Restricted Management AUs',
        body: 'Every Entra custom permission follows the structured namespace format `microsoft.directory/<entity>/<property-or-subentity>/<action>` (such as `microsoft.directory/applications/basic/update`, `microsoft.directory/applications/credentials/update`, or `microsoft.directory/bitlockerKeys/key/read`). **Administrative Units (AUs)** act as logical delegation containers for users, groups, and devices—supporting both static assigned membership and dynamic membership rules based on directory attributes (e.g., `user.country -eq "Germany"` or `device.displayName -startsWith "EMEA-"`). **Restricted Management Administrative Units (RMAUs)** invert normal tenant-wide role inheritance by explicitly blocking even tenant-wide `User Administrators`, `Helpdesk Administrators`, and `Authentication Administrators` from modifying protected executive, Tier-0, or break-glass accounts unless the administrator holds a role scoped directly to that RMAU.',
      },
      {
        heading: 'Cross-Service Interactions: PIM, App Governance, and Dynamic AUs',
        body: 'Custom directory roles natively integrate with **Microsoft Entra PIM**, allowing organizations to make custom roles `Eligible` with approval workflows and Conditional Access Authentication Context just like built-in roles. For **App Registrations**, pairing a custom `App Credential Rotator` role with single-object scoping eliminates the need to make developers `Owners` of sensitive apps (since owners can add arbitrary redirect URIs or federated credentials). For **Device Operations**, scoping a custom `BitLocker Recovery Reader` role to a dynamic regional Device AU lets local deskside engineers retrieve BitLocker keys for their region without seeing keys for executive laptops or servers in other geographies.',
      },
      {
        heading: 'Licensing, Limits, and Supported Entities',
        body: 'Creating and assigning custom Microsoft Entra directory roles requires **Microsoft Entra ID P1** (or P2 if paired with PIM eligibility and activation governance). A single tenant can define up to **100 custom directory roles**, and each custom role supports permissions across supported namespaces including **App Registrations**, **Enterprise Applications**, **BitLocker Keys**, **Devices**, **Authentication Methods**, and **Service Principals**. Custom roles cannot currently include permissions for Microsoft 365 workload-specific services (such as Exchange Online mailbox rules or SharePoint site collections)—those remain governed by workload RBAC. Dynamic Administrative Units support up to 500 dynamic AUs per tenant and require Entra ID P1.',
      },
      {
        heading: 'Common Misconceptions and Design Guidance',
        body: 'A common mistake is granting `microsoft.directory/applications/allProperties/update` inside a custom role thinking it is safer than built-in `Application Administrator`; in reality, `allProperties/update` allows modifying `appRoles`, `requiredResourceAccess`, and `web.redirectUris`, which still enables OAuth token hijacking and privilege escalation. Always choose the narrowest leaf action such as `credentials/update` or `standard/read` and reuse one parameterized custom role definition across multiple scoped assignments to stay well under the 100-role tenant limit. Another frequent pitfall is forgetting that **Restricted Management AUs** cannot use dynamic membership rules—they require explicit static membership managed by Tier-0 automation or Privileged Role Administrators and should be reserved for VIPs, break-glass accounts, and sensitive admins.',
      },
    ],
    examples: [
      {
        title: '5,000-Employee Retail Enterprise Isolating App Secret Rotation to Single App Registrations',
        situation: 'Twelve product squads requested `Application Administrator` so they could rotate expiring client secrets and certificates on their own API app registrations, which would have exposed the company\'s HR and Payroll SSO apps.',
        configuration: '1. Created custom role `Custom-App-SecretRotator` with only `microsoft.directory/applications/credentials/update`, `microsoft.directory/applications/standard/read`, and `microsoft.directory/applications.myOrganization/basic/read`.\n2. Assigned each squad\'s security group as `Eligible` in PIM for `Custom-App-SecretRotator` with `directoryScopeId = /<app-object-id>` for their own app only.\n3. Removed all developer accounts from built-in `Application Administrator` and `Cloud Application Administrator`.',
        result: 'Squads self-service secret and certificate rotations via PIM without touching redirect URIs, API permissions, or any other squad\'s applications.',
      },
      {
        title: '14,000-Seat Global Logistics Firm Delegating Regional BitLocker Key Recovery via Dynamic Device AUs',
        situation: 'Regional L2 deskside technicians held tenant-wide `Cloud Device Administrator` just to read BitLocker recovery keys, enabling any regional contractor to delete or disable executive devices globally.',
        configuration: '1. Created dynamic Device Administrative Units `AU-Devices-NA`, `AU-Devices-EMEA`, and `AU-Devices-APAC` using rule `(device.displayName -startsWith "EMEA-")`.\n2. Created custom role `Custom-BitLocker-KeyReader` containing only `microsoft.directory/bitlockerKeys/key/read` and `microsoft.directory/devices/standard/read`.\n3. Assigned regional deskside groups to `Custom-BitLocker-KeyReader` scoped strictly to their respective regional AU.',
        result: 'Eliminated 110 tenant-wide `Cloud Device Administrator` assignments and restricted BitLocker key retrieval to regional boundaries with full `AuditLogs` visibility.',
      },
      {
        title: '2,800-User Financial Institution Protecting C-Suite & Break-Glass Accounts with a Restricted Management AU',
        situation: 'Helpdesk technicians with tenant-wide `Authentication Administrator` could reset MFA methods on C-suite executives and IT admins, creating a social-engineering takeover vector.',
        configuration: '1. Created Restricted Management AU `RMAU-Tier0-Executives` (`isMemberManagementRestricted = true`).\n2. Added 25 executive accounts and 2 break-glass accounts as static members.\n3. Scoped `Privileged Authentication Administrator` strictly to `RMAU-Tier0-Executives` for a 4-person Tier-0 IAM group via PIM.',
        result: 'Tenant-wide Helpdesk and Authentication Administrators now receive `Authorization_RequestDenied` if they attempt to reset passwords or MFA on any RMAU member.',
      },
    ],
    license: 'Entra ID P1 (P2 for PIM Eligibility)',
    minRole: 'Privileged Role Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/RolesManagementMenuBlade/~/AllRoles',
    hasSignInAnalyzer: false,
    steps: [
      {
        stepNumber: 1,
        title: 'Author a Granular Custom Directory Role Definition',
        where: 'Entra Admin Center → Identity → Roles & admins → Roles & admins → + New custom role',
        screenshots: [
          {
            src: 'screenshots/pim-roles-list.png',
            caption: 'Entra Roles & admins catalog where custom directory roles are authored alongside built-in templates',
          },
        ],
        clicks: [
          'Open **Identity → Roles & admins → + New custom role** and enter a descriptive name (e.g., `Custom-App-CredentialManager` or `Custom-BitLocker-KeyReader`).',
          'Choose **Start from scratch** (avoid cloning broad built-in roles) and filter the permissions table by entity namespace (`microsoft.directory/applications/credentials/update` or `microsoft.directory/bitlockerKeys/key/read`).',
          'Verify that **no** `allProperties/update` or `roleAssignments/create` permissions are checked unless explicitly required, then click **Create**.',
        ],
        fieldTable: {
          title: 'High-Value Least-Privilege Custom Role Blueprints',
          headers: ['Custom Role Name', 'Exact Allowed Resource Actions', 'Recommended Scope', 'Built-In Role Replaced'],
          rows: [
            ['`Custom-App-SecretRotator`', '`applications/credentials/update`, `applications/standard/read`', 'Single App Registration (`/<appId>`)', '`Application Administrator`'],
            ['`Custom-EntApp-SSO-Operator`', '`servicePrincipals/credentials/update`, `servicePrincipals/synchronizationCredentials/update`, `servicePrincipals/standard/read`', 'Single Enterprise App (`/<spId>`)', '`Cloud Application Administrator`'],
            ['`Custom-BitLocker-KeyReader`', '`bitlockerKeys/key/read`, `devices/standard/read`', 'Regional Dynamic Device AU', '`Cloud Device Administrator` / `Helpdesk Admin`'],
            ['`Custom-App-ReadOnlyAuditor`', '`applications/standard/read`, `servicePrincipals/standard/read`, `applications/credentials/read`', 'Tenant-wide (`/`)', '`Security Reader` + custom scripts'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Create Target Administrative Units or Locate Single-App Object Scopes',
        where: 'Entra Admin Center → Identity → Roles & admins → Administrative units (or Applications → App registrations)',
        screenshots: [
          {
            src: 'screenshots/app-create-reg.png',
            caption: 'App registration overview showing the Object ID used for single-application custom role scoping',
          },
          {
            src: 'screenshots/app-ent-apps-list.png',
            caption: 'Enterprise Applications inventory where SSO certificate and provisioning delegation can be scoped per service principal',
          },
        ],
        clicks: [
          'For **Device or User delegation**, navigate to **Roles & admins → Administrative units → + Add**, set **Membership type** to `Dynamic Device` or `Dynamic User`, and author a deterministic rule (e.g., `device.devicePhysicalIds -any (_ -contains "[OrderID]:EMEA-Corp")`).',
          'For **VIP / Break-Glass protection**, toggle **Restricted management administrative unit = Yes** (static membership only).',
          'For **Single-App delegation**, open **Applications → App registrations → <Target App>** and open its **Roles and administrators** blade directly, or copy its **Object ID** for Graph/PIM assignment.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Bind the Custom Role to the Narrowest Scope via PIM Eligibility',
        where: 'PIM → Microsoft Entra roles → Assignments → + Add assignments',
        screenshots: [
          {
            src: 'screenshots/pim-add-assignment.png',
            caption: 'Assigning a custom directory role as PIM Eligible with scope restricted to a specific Administrative Unit or Application',
          },
          {
            src: 'screenshots/dev-all-devices.png',
            caption: 'Validating delegated device visibility scoped strictly to the target Administrative Unit',
          },
        ],
        clicks: [
          'In **PIM → Microsoft Entra roles**, select your custom role (e.g., `Custom-BitLocker-KeyReader`) and click **+ Add assignments**.',
          'Under **Select scope**, change the default **Directory** (`/`) to the specific **Administrative Unit** or **Single Application** object.',
          'Select the target role-assignable security group (`grp-Deskside-EMEA`), choose **Assignment type = Eligible**, and set an expiration of `180 days`.',
        ],
        fieldTable: {
          title: 'Administrative Unit vs. Restricted Management AU Capabilities',
          headers: ['Capability', 'Standard Administrative Unit (AU)', 'Restricted Management AU (RMAU)'],
          rows: [
            ['`Membership type`', 'Static OR Dynamic User / Dynamic Device', '**Static only** (Dynamic rules unsupported)'],
            ['`Tenant-wide User/Auth Admin access`', 'Tenant-wide admins can still modify AU members', '**Blocked** (`Authorization_RequestDenied`)'],
            ['`Global Administrator access`', 'Full access', 'Can manage RMAU membership; still audited'],
            ['`Primary use case`', 'Regional helpdesk & device BitLocker delegation', 'Protecting C-suite, Tier-0 admins, and break-glass accounts'],
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Configure PIM Role Settings & Verify Least-Privilege Enforcement',
        where: 'PIM → Microsoft Entra roles → Settings → <Custom Role>',
        screenshots: [
          {
            src: 'screenshots/pim-role-settings.png',
            caption: 'Configuring activation duration, MFA/Auth Context, and audit justification for the custom Entra role',
          },
        ],
        clicks: [
          'Open **PIM → Microsoft Entra roles → Settings**, select your custom role, and require **Azure MFA** (or **CA Auth Context** for app credential rotators) plus **Justification** on activation.',
          'Test with a pilot account inside the delegated group: activate the role, confirm the permitted action succeeds on an in-scope object, and confirm an out-of-scope object returns `Insufficient privileges to complete the operation`.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Decentralized App Teams & Multi-Region IT Operations',
          text: 'Use custom roles with single-app or AU scoping whenever teams need targeted operational tasks (secret rotation, SAML cert renewal, BitLocker key lookup) without tenant-wide blast radius.',
        },
        {
          label: 'Tier-0 & Executive Account Hardening',
          text: 'Combine Restricted Management Administrative Units (RMAUs) with PIM-scoped roles to stop compromised regional helpdesks from resetting MFA on executives or Tier-0 admins.',
        },
      ],
      exclusions: [
        {
          tag: 'SUPPORTED SCOPE BOUNDARIES',
          color: 'amber',
          item: 'Avoid Mixing Workload RBAC (Exchange/SharePoint) into Entra Custom Roles',
          note: 'Entra custom roles only govern `microsoft.directory/*` actions. Use Exchange RBAC for Applications/Management Scopes and Purview role groups for M365 data workloads.',
        },
      ],
      nuances: [
        {
          title: 'App Registration Object ID vs. Enterprise App (Service Principal) Object ID',
          body: 'Scoping a custom role to an App Registration (`microsoft.directory/applications/*`) uses the Application Object ID, whereas scoping SAML/OIDC SSO or provisioning permissions (`microsoft.directory/servicePrincipals/*`) requires the Enterprise Application (Service Principal) Object ID. Scoping to the wrong ID results in `403 Forbidden` even when the custom role has the right action.',
        },
        {
          title: '100 Custom Role Tenant Cap Requires Parameterized Reuse via Scoping',
          body: 'Do not create `Custom-AppSecret-AppA`, `Custom-AppSecret-AppB`, etc. Create **one** reusable custom role definition (`Custom-App-SecretRotator`) and create separate scoped assignments (`directoryScopeId = /<appId>`) per squad—there is no 100-item cap on scoped assignments.',
        },
        {
          title: 'Reading BitLocker Keys Triggers High-Value Audit Events',
          body: 'Every time a custom-role holder reads a recovery key (`microsoft.directory/bitlockerKeys/key/read`), Entra writes a `Read BitLocker key` event to `AuditLogs`. Pair this with a Sentinel analytic rule alerting if a single technician reads more than five keys in an hour.',
        },
        {
          title: 'Cannot Scope Built-In Application Administrator to an Administrative Unit',
          body: 'Administrative Units currently hold Users, Groups, and Devices—not Applications. To scope application administration, assign the custom role directly at the individual Application or Service Principal scope (`/<object-id>`), not at an AU.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Delegated developer activates `Custom-App-SecretRotator` but receives `Insufficient privileges` when adding a client secret',
        cause: 'The custom role was scoped to the Enterprise Application (Service Principal) Object ID instead of the App Registration Object ID, or `applications/standard/read` was omitted so the portal blade failed to load.',
        fix: 'Verify `directoryScopeId` matches the App Registration `id` (`Get-MgApplication`), and include `microsoft.directory/applications/standard/read` alongside `microsoft.directory/applications/credentials/update`.',
        verify: 'Have the developer refresh the Entra portal, open the specific App Registration, and confirm `+ New client secret` succeeds while another app registration remains read-only.',
      },
      {
        issue: 'Attempt to create a Dynamic Restricted Management AU fails with `InvalidRequest`',
        cause: 'Restricted Management Administrative Units (`isMemberManagementRestricted = true`) only support static (`Assigned`) membership to prevent dynamic attribute manipulation from moving accounts out of protection.',
        fix: 'Set `Membership type` to `Assigned` when enabling `Restricted management administrative unit`, and manage membership via a vetted Tier-0 provisioning script or Privileged Role Admin workflow.',
        verify: 'Run `Get-MgDirectoryAdministrativeUnit -AdministrativeUnitId <id>` and confirm `IsMemberManagementRestricted : True` and `MembershipType : Assigned`.',
      },
      {
        issue: 'Tenant-wide Helpdesk Admin can still reset passwords on a user placed inside a standard Administrative Unit',
        cause: 'Standard Administrative Units are additive delegation boundaries, not security deny boundaries; tenant-wide roles still apply across all standard AUs.',
        fix: 'Move protected executive or admin accounts into a **Restricted Management Administrative Unit (RMAU)** so tenant-wide `Helpdesk Administrator` and `Authentication Administrator` roles are blocked.',
        verify: 'Attempt a test password or MFA reset using a tenant-wide Helpdesk Admin account and confirm Entra rejects the action with `Authorization_RequestDenied`.',
      },
      {
        issue: 'Custom role creation fails with `MaxCustomRoleDefinitionsExceeded`',
        cause: 'The tenant reached the hard limit of 100 custom directory role definitions, usually due to creating duplicate per-app or per-region role definitions.',
        fix: 'Consolidate duplicate role definitions into reusable functional templates and differentiate access using `directoryScopeId` on the role assignments instead.',
        verify: 'Run `(Get-MgRoleManagementDirectoryRoleDefinition -Filter "isBuiltIn eq false").Count` and confirm the count is well below 100.',
      },
      {
        issue: 'Regional technician cannot see BitLocker recovery keys on a newly autopilot-enrolled laptop',
        cause: 'The Dynamic Device Administrative Unit rule has not yet processed the new device, or the device naming convention/OrderID did not match the dynamic query.',
        fix: 'Inspect the Dynamic AU\'s **Dynamic membership rules → Validate rules** tab against the new device object and verify the device attribute matches the query syntax.',
        verify: 'Confirm the device appears under `AU → Devices` and that `Read BitLocker key` succeeds and logs in `AuditLogs`.',
      },
      {
        issue: 'Cannot assign a security group to a custom Entra role in PIM (`Group is not role-assignable`)',
        cause: 'The security group was created without `isAssignableToRole = $true` (this property can only be set at group creation time and cannot be retrofitted).',
        fix: 'Create a new security group with **Microsoft Entra roles can be assigned to the group = Yes** (`-IsAssignableToRole:$true`), migrate members, and assign the custom role to the new group.',
        verify: 'Run `Get-MgGroup -GroupId <id> | Select-Object DisplayName, IsAssignableToRole` and confirm `IsAssignableToRole` is `True`.',
      },
      {
        issue: 'Custom role holder for Enterprise App SSO can view the app but cannot upload a new SAML signing certificate',
        cause: 'The custom role only included `applications/credentials/update` (App Registration) and missed `servicePrincipals/credentials/update` (Enterprise Application SAML cert store).',
        fix: 'Add `microsoft.directory/servicePrincipals/credentials/update` and `microsoft.directory/servicePrincipals/standard/read` to the custom role and scope the assignment to the Enterprise App Object ID.',
        verify: 'Test SAML certificate creation under `Enterprise applications → <App> → Single sign-on → SAML Certificates` and verify `Update service principal` appears in `AuditLogs`.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName in (
    "Add role definition",
    "Update role definition",
    "Add member to role",
    "Add scoped member to role",
    "Read BitLocker key"
)
| extend Actor = tostring(InitiatedBy.user.userPrincipalName)
| extend TargetName = tostring(TargetResources[0].displayName)
| project TimeGenerated, OperationName, Actor, TargetName, Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "RoleManagement.Read.Directory","AdministrativeUnit.Read.All" -NoWelcome
# List all Custom Entra Roles, their exact allowed actions, and all scoped assignments
Get-MgRoleManagementDirectoryRoleDefinition -Filter "isBuiltIn eq false" | ForEach-Object {
    $role = $_
    $assignments = Get-MgRoleManagementDirectoryRoleAssignment -Filter "roleDefinitionId eq '$($role.Id)'"
    [PSCustomObject]@{
        CustomRoleName  = $role.DisplayName
        ActionCount     = $role.RolePermissions[0].AllowedResourceActions.Count
        AssignmentCount = $assignments.Count
        Scopes          = ($assignments.DirectoryScopeId | Select-Object -Unique) -join ", "
    }
} | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "RoleManagement.ReadWrite.Directory" -NoWelcome
# 1. Create a least-privilege Custom Role for Single-App Client Secret & Certificate Rotation
$roleDef = New-MgRoleManagementDirectoryRoleDefinition -BodyParameter @{
    DisplayName     = "Custom-App-SecretRotator"
    Description     = "Least-privilege role to rotate client secrets/certs on a scoped App Registration only."
    IsEnabled       = $true
    RolePermissions = @(
        @{
            AllowedResourceActions = @(
                "microsoft.directory/applications/credentials/update",
                "microsoft.directory/applications/standard/read"
            )
        }
    )
}

# 2. Scope a PIM Eligible assignment to ONE specific App Registration Object ID
New-MgRoleManagementDirectoryRoleEligibilityScheduleRequest -BodyParameter @{
    Action           = "adminAssign"
    Justification    = "CHG-4110: Least-privilege app secret rotation delegation"
    RoleDefinitionId = $roleDef.Id
    DirectoryScopeId = "/<APP-REGISTRATION-OBJECT-ID>"
    PrincipalId      = "<ROLE-ASSIGNABLE-GROUP-ID>"
    ScheduleInfo     = @{
        StartDateTime = (Get-Date).ToUniversalTime().ToString("o")
        Expiration    = @{ Type = "afterDuration"; Duration = "P180D" }
    }
}`,
  },

  // ==================== SEC-03: CIS BENCHMARK & CISA SCUBAGEAR ====================
  {
    id: 'SEC-03',
    domainId: 'secure-score',
    scenarioTag: '3. CIS Benchmark & CISA ScubaGear',
    title: 'Automated Compliance Auditing: CIS Microsoft 365 Benchmark & CISA ScubaGear Baseline Verification for Entra ID',
    subtitle: 'Continuously verify Entra ID hardening against CIS M365 Foundations Benchmark and CISA SCuBA baselines using ScubaGear, Maester, and Microsoft Secure Score',
    oneLiner:
      'Automates Entra ID security posture verification against CIS M365 Benchmark and CISA ScubaGear baselines with repeatable drift detection.',
    theory: [
      {
        heading: 'What Automated Baseline Auditing Solves',
        body: 'Microsoft Entra ID exposes hundreds of interdependent security toggles across Conditional Access, Authentication Methods, External Collaboration, Enterprise Applications, and PIM. Manual quarterly spreadsheet checklists inevitably miss silent configuration drift—such as an administrator temporarily enabling user app consent, adding an overly broad Conditional Access exclusion, or leaving legacy authentication open for a migration service account. Automated compliance frameworks—specifically the **CIS Microsoft 365 Foundations Benchmark** (Section 5: Identity & Entra ID) and **CISA SCuBA (Secure Cloud Business Applications) ScubaGear**—translate normative security controls into executable Microsoft Graph and PowerShell assertions that produce deterministic pass/fail evidence in minutes.',
      },
      {
        heading: 'How ScubaGear, Maester, and CIS Baselines Work Under the Hood',
        body: '**CISA ScubaGear** uses a two-stage architecture: first, read-only PowerShell providers query Microsoft Graph (`Invoke-MgGraphRequest`) and workload APIs to export a point-in-time JSON snapshot (`ProviderSettingsExport.json`) of Conditional Access policies, authorization policies, directory roles, and PIM settings; second, **Open Policy Agent (OPA)** evaluates Rego policy rules (`AADConfig.rego`) against that JSON snapshot to render an interactive HTML compliance report and machine-readable JSON/CSV output. Similarly, **Maester** (an open-source Pester-based test framework) executes modular PowerShell tests against Microsoft Graph covering CISA SCuBA, CIS M365, and Entra ID Security Config Analyzer (EIDSCA) controls, enabling native CI/CD drift alerts in GitHub Actions or Azure DevOps.',
      },
      {
        heading: 'Key Concepts: Level 1 vs. Level 2 Controls, Shall vs. Should, and Compensating Controls',
        body: 'The **CIS Microsoft 365 Benchmark** stratifies controls into **Level 1 (L1)**—practical, low-friction hardening expected for all organizations (e.g., blocking legacy auth, disabling user app consent, requiring phishing-resistant MFA for admins)—and **Level 2 (L2)**—defense-in-depth controls for high-security environments (e.g., restricting guest invitations strictly to Guest Inviter role, enforcing device compliance on all apps). **CISA SCuBA** categorizes baselines into `Shall` (mandatory requirements such as `MS.AAD.1.1v1` Legacy Auth Block and `MS.AAD.7.1v1` Max 2–8 Global Admins) and `Should` (recommended hardening). When third-party tools satisfy a control (for example, Okta or Duo EAM), organizations document a **compensating control** via ScubaGear config YAML (`AadConfig.yaml`) or Secure Score `Resolved through third party` status.',
      },
      {
        heading: 'Cross-Service Interactions: Secure Score, Log Analytics, and CI/CD Governance',
        body: 'While **Microsoft Identity Secure Score** continuously tracks Microsoft-native controls inside the portal, it does not evaluate every CIS L2 or CISA SCuBA assertion—such as exact Global Administrator headcount thresholds (`2 to 8`), specific Conditional Access exclusion hygiene, or cross-tenant sync restrictions. Running **ScubaGear** or **Maester** on a weekly schedule using a read-only **Workload Identity** (App Registration with `Policy.Read.All`, `Directory.Read.All`, `RoleManagement.Read.Directory`) bridges that gap. Exporting JSON results into Azure Log Analytics custom tables or Azure DevOps artifacts lets security teams track compliance trendlines alongside Defender Secure Score and file automated remediation tickets on drift.',
      },
      {
        heading: 'Licensing, Permissions, and Execution Limits',
        body: 'Running CIS and CISA ScubaGear assessments itself is **free and open source**, requiring only read-only Microsoft Graph permissions (`Global Reader` for interactive runs, or least-privilege Graph application permissions for unattended pipelines). However, **passing** many CIS Level 2 and CISA `Shall` controls—such as risk-based Conditional Access (`MS.AAD.2.1v1` / `2.3v1`), PIM for Global Admins (`MS.AAD.7.4v1`), and Access Reviews—requires **Microsoft Entra ID P2** (or M365 E5). OPA Rego evaluation runs locally in seconds, though large tenants with hundreds of Conditional Access policies or thousands of role assignments may require Graph pagination throttling delays during the initial JSON export phase.',
      },
      {
        heading: 'Common Misconceptions and Design Guidance',
        body: 'A common misconception is treating a 100% ScubaGear or CIS score as an immediate day-one goal and blindly flipping tenant toggles to make the report green. Enabling `Block legacy authentication` or `Restrict non-admin users from creating tenants` without inspecting sign-in logs and developer workflows first can break SMTP relay scripts or B2B partner apps. Always run the baseline scan first in **audit-only mode**, triage failures by risk impact (`High`: Global Admin count, Legacy Auth, MFA, Consent; `Medium`: Guest restrictions, LinkedIn sync), deploy Conditional Access changes in `Report-only` mode for 14 days, and store your documented exclusions (`BreakGlassGroupId`, approved risk exceptions) in version-controlled YAML.',
      },
    ],
    examples: [
      {
        title: '3,600-Seat Healthcare System Achieving 96% CISA SCuBA Compliance via Weekly Pipeline Scans',
        situation: 'After a cyber-insurance renewal questionnaire demanded proof of CIS M365 and CISA Entra baseline adherence, the IAM team spent three weeks manually screenshotting portal blades.',
        configuration: '1. Registered read-only App Registration `sp-Compliance-ScubaGear` with OIDC federated credentials to Azure DevOps and Graph `Policy.Read.All`, `Directory.Read.All`, `RoleManagement.Read.Directory`.\n2. Authored `scuba-config.yaml` declaring break-glass exclusions (`CapExclusions`) and `ProductNames: ["aad"]`.\n3. Scheduled weekly pipeline executing `Invoke-SCuBA -ConfigFilePath scuba-config.yaml` and publishing HTML + JSON reports to SharePoint Compliance Library.',
        result: 'Uncovered 11 standing Global Administrators, 2 legacy-auth exclusions left open from a 2023 migration, and unconfigured admin consent workflow. Remediated all high-severity `Shall` controls within 30 days and cut audit prep time by 90%.',
      },
      {
        title: '1,400-Employee Defense Contractor Automating CIS M365 Drift Alerts with Maester',
        situation: 'An administrator temporarily exempted a service account from the `All Users Require MFA` Conditional Access policy during a weekend outage and forgot to revert it.',
        configuration: '1. Deployed **Maester** (`Invoke-Maester -Tag "CIS","CISA"`) in a nightly GitHub Actions workflow using a read-only Entra Workload Identity.\n2. Configured webhook notifications to Microsoft Teams SecOps channel whenever any previously passing `CIS.5.*` or `MT.1007` test regressed to `Failed`.\n3. Added custom Pester test verifying the break-glass exclusion group contained exactly two approved accounts.',
        result: 'Detected the unauthorized Conditional Access exclusion within 12 hours on the next nightly run, automatically opening a ServiceNow P2 ticket before external exposure occurred.',
      },
      {
        title: '6,000-User Financial Services Firm Reconciling Third-Party IdP Controls in Secure Score & ScubaGear',
        situation: 'The firm used Duo via External Authentication Methods and CyberArk for PAM, causing native Microsoft Secure Score and default ScubaGear checks to flag false-negative failures.',
        configuration: '1. Marked applicable Secure Score actions as `Resolved through third party` with CyberArk/Duo architecture links and quarterly review dates.\n2. Annotated `scuba-config.yaml` with `OmitPolicy` entries referencing signed Risk Acceptance IDs (`RA-2026-014`) so auditors saw explicit compensating controls rather than unexplained red flags.\n3. Re-ran `Invoke-SCuBA` to generate an auditor-ready baseline packet.',
        result: 'Passed external ISO 27001 and FFIEC identity audits with zero findings and clear traceability between native Entra controls and compensating third-party controls.',
      },
    ],
    license: 'Entra ID Free/P1 for Auditing (Entra ID P2 required to pass Risk/PIM controls)',
    minRole: 'Global Reader (Interactive) or Read-Only Graph App Permissions (CI/CD)',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/IdentitySecureScoreBlade',
    hasSignInAnalyzer: false,
    steps: [
      {
        stepNumber: 1,
        title: 'Benchmark Current Identity Posture in Microsoft Secure Score',
        where: 'Entra Admin Center → Protection → Identity Secure Score',
        screenshots: [
          {
            src: 'screenshots/sec-score-overview.png',
            caption: 'Identity Secure Score dashboard displaying baseline percentage, peer comparison, and top identity improvement actions',
          },
        ],
        clicks: [
          'Open **Protection → Identity Secure Score** and record your current percentage, total achieved points, and peer benchmark.',
          'Export the current improvement actions list to establish a day-zero snapshot before running external CIS/CISA baseline tools.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Run CISA ScubaGear Against Entra ID (`aad`) and Map Failures to CIS M365 Controls',
        where: 'PowerShell 7 / CI-CD Runner → Invoke-SCuBA (ProductNames: aad)',
        screenshots: [
          {
            src: 'screenshots/sec-score-recs.png',
            caption: 'Cross-referencing ScubaGear AAD baseline findings with Entra Identity Secure Score improvement actions',
          },
          {
            src: 'screenshots/ca-coverage-tab.png',
            caption: 'Conditional Access coverage view verifying zero gaps on Legacy Authentication and Admin MFA baselines',
          },
        ],
        clicks: [
          'Install `ScubaGear` (`Install-Module -Name ScubaGear -Scope CurrentUser`) and download the OPA binary via `Initialize-SCuBA`.',
          'Execute `Invoke-SCuBA -ProductNames aad -M365Environment commercial` as a **Global Reader** to generate the baseline HTML and JSON report without modifying any tenant state.',
          'Triage every `Failed` `Shall` control first—focusing on Legacy Auth (`MS.AAD.1.1v1`), Risk-Based CA (`MS.AAD.2.1v1` / `2.3v1`), Phishing-Resistant MFA (`MS.AAD.3.1v1`), User Consent (`MS.AAD.5.3v1`), and Global Admin Count (`MS.AAD.7.1v1`).',
        ],
        fieldTable: {
          title: 'Core CISA SCuBA & CIS M365 v3/v4 Entra ID Control Crosswalk',
          headers: ['Control Area', 'CISA SCuBA ID', 'CIS M365 Benchmark', 'Pass Criteria'],
          rows: [
            ['`Legacy Authentication`', '`MS.AAD.1.1v1` (Shall)', '`5.2.2.3` (L1)', 'CA policy blocks `Exchange ActiveSync` & `Other clients` for `All users`'],
            ['`High Risk Users & Sign-Ins`', '`MS.AAD.2.1v1` / `2.3v1` (Shall)', '`5.2.2.6` / `5.2.2.7` (L2)', 'CA blocks or forces password change on High User Risk; MFA on High Sign-In Risk'],
            ['`Phishing-Resistant MFA`', '`MS.AAD.3.1v1` (Shall)', '`5.2.2.2` (L1)', 'All users require MFA; Privileged roles require FIDO2/WHfB/CBA Authentication Strength'],
            ['`User App Consent`', '`MS.AAD.5.3v1` (Shall)', '`5.1.5.2` (L1)', 'User consent disabled (`Do not allow user consent`) + Admin Consent Workflow enabled'],
            ['`Global Admin Count & PIM`', '`MS.AAD.7.1v1` / `7.4v1` (Shall)', '`5.1.2.2` / `5.3.1` (L1/L2)', '2–8 Global Admins total; all human admins `Eligible` in PIM (except break-glass)'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Verify Audit Log Streaming & Retention Baselines',
        where: 'Entra Admin Center → Identity → Monitoring & health → Diagnostic settings',
        screenshots: [
          {
            src: 'screenshots/aud-diag-settings.png',
            caption: 'Configuring Entra Diagnostic settings to stream SignInLogs, AuditLogs, and RiskyUsers to Log Analytics for CIS/CISA retention compliance',
          },
        ],
        clicks: [
          'Open **Monitoring & health → Diagnostic settings** and confirm an active setting streams `AuditLogs`, `SignInLogs`, `NonInteractiveUserSignInLogs`, `ServicePrincipalSignInLogs`, `RiskyUsers`, and `UserRiskEvents` to Log Analytics or an immutable Storage Account.',
          'Verify workspace retention meets CIS/CISA audit requirements (minimum `90–180 days` interactive, `365+ days` archive).',
        ],
        fieldTable: {
          title: 'Automated Baseline Tooling Comparison for Entra ID',
          headers: ['Tool / Feature', 'Standards Covered', 'CI/CD Drift Support', 'Best Enterprise Role'],
          rows: [
            ['`CISA ScubaGear`', 'CISA SCuBA M365 (`AAD`, `EXO`, `SPO`, `Teams`, `Defender`)', 'Yes (PowerShell + OPA YAML config)', 'Federal / regulated formal compliance attestations'],
            ['`Maester` (Pester)', 'CISA SCuBA + CIS M365 + EIDSCA + Custom Pester', 'Native GitHub Actions / Azure DevOps', 'Continuous nightly drift detection & Teams/Slack alerts'],
            ['`Identity Secure Score`', 'Microsoft best-practice security posture', 'Portal + Graph API (`/security/secureScores`)', 'Executive KPI dashboard & peer industry benchmarking'],
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Document Compensating Controls & Schedule Recurring Drift Scans',
        where: 'Entra Admin Center → Protection → Identity Secure Score → Action Status (and CI/CD YAML)',
        screenshots: [
          {
            src: 'screenshots/sec-score-override.png',
            caption: 'Recording third-party compensating controls or risk-accepted exceptions in Identity Secure Score with audit notes',
          },
        ],
        clicks: [
          'For controls satisfied by third-party platforms (e.g., CyberArk PAM or external IdP), set the Secure Score action status to **Resolved through third party** and add the ticket/architecture reference.',
          'In your ScubaGear `scuba-config.yaml`, document approved break-glass group exclusions (`CapExclusions`) and signed risk acceptances (`OmitPolicy`) so weekly automated runs alert only on **new** unapproved drift.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Every Production Entra Tenant Seeking Measurable Hardening',
          text: 'Running ScubaGear or Maester monthly—or nightly in CI/CD—provides objective, auditor-ready evidence of CIS and CISA baseline compliance without manual portal checks.',
        },
        {
          label: 'M&A Tenant Due Diligence & Cyber-Insurance Renewals',
          text: 'A single read-only `Invoke-SCuBA -ProductNames aad` run delivers a complete gap analysis of an acquired or audited tenant in under five minutes.',
        },
      ],
      exclusions: [
        {
          tag: 'APPROVED EXCLUSION HYGIENE',
          color: 'emerald',
          item: 'Document Break-Glass Accounts Explicitly in ScubaGear Config YAML',
          note: 'ScubaGear flags Conditional Access policies that exclude users unless those IDs are explicitly listed under `CapExclusions` in your configuration file.',
        },
      ],
      nuances: [
        {
          title: 'Report-Only Conditional Access Policies Still Count as Failing in ScubaGear',
          body: 'Both CISA ScubaGear and CIS automated checks require `state eq "enabled"`. Policies left in `enabledForReportingButNotEnforced` (Report-only) are evaluated as **Fail** until switched to `On`, which prevents false confidence during stalled pilots.',
        },
        {
          title: 'OPA Binary Verification and Air-Gapped / Proxy Environments',
          body: 'ScubaGear relies on the local Open Policy Agent (`opa_windows_amd64.exe`) executable downloaded by `Initialize-SCuBA`. On hardened admin workstations behind SSL-inspecting proxies, pre-stage the verified OPA binary checksum and pass `-OPAPath` to `Invoke-SCuBA`.',
        },
        {
          title: 'Conditional Access Exclusion Sprawl Breaks CIS & CISA Checks Silently',
          body: 'Even if a policy blocks legacy authentication, excluding an unmonitored security group (`grp-Temp-LegacyBypass`) creates a permanent compliance hole. Pair ScubaGear with a custom Maester or KQL check that alerts whenever membership of any CA exclusion group changes.',
        },
        {
          title: 'Graph Beta vs. v1.0 Schema Drift in Third-Party Assessment Tools',
          body: 'Entra periodically evolves `authorizationPolicy` and `authenticationMethodsPolicy` schemas. Pin ScubaGear and Maester module versions in CI/CD pipelines and update monthly so upstream Rego/Pester rule updates stay aligned with Microsoft Graph responses.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: '`Invoke-SCuBA` fails immediately with `OPA executable not found` or checksum mismatch',
        cause: 'The Open Policy Agent binary was not initialized via `Initialize-SCuBA` or corporate proxy blocked the GitHub release download.',
        fix: 'Run `Initialize-SCuBA` from an allowed network or manually download the matching OPA release binary, verify its SHA-256 hash, and pass `-OPAPath "C:\\Tools\\opa"` to `Invoke-SCuBA`.',
        verify: 'Run `opa version` from the configured path and confirm `Invoke-SCuBA -ProductNames aad` completes the Rego evaluation phase without error.',
      },
      {
        issue: '`MS.AAD.1.1v1` (Block Legacy Authentication) reports `Fail` even though a Legacy Auth CA policy exists',
        cause: 'The Conditional Access policy is still in `Report-only` mode, targets a subset group instead of `All users`, or only selects `Other clients` while omitting `Exchange ActiveSync clients`.',
        fix: 'Update the policy to include `All users` (excluding only documented break-glass accounts), select both `Exchange ActiveSync clients` and `Other clients`, and switch State to `On`.',
        verify: 'Re-run `Invoke-SCuBA -ProductNames aad` and confirm `MS.AAD.1.1v1` transitions to `Pass` in `BaselineReports.html`.',
      },
      {
        issue: 'Unattended CI/CD ScubaGear run fails with `Authorization_RequestDenied` (`403`) on PIM or Role checks',
        cause: 'The automation App Registration has `Policy.Read.All` but is missing `RoleManagement.Read.Directory`, `PrivilegedAccess.Read.AzureADGroup`, or admin consent was not granted.',
        fix: 'Add `RoleManagement.Read.Directory`, `Directory.Read.All`, `Policy.Read.All`, `Application.Read.All`, and `UserAuthenticationMethod.Read.All` (Application permissions) and click **Grant admin consent**.',
        verify: 'Inspect `ProviderSettingsExport.json` and confirm `privileged_roles` and `conditional_access_policies` arrays populate with zero `403` warnings in stderr.',
      },
      {
        issue: '`MS.AAD.7.1v1` (Global Administrator count between 2 and 8) fails due to PIM Eligible Global Admins',
        cause: 'CISA SCuBA counts **both** active and PIM-eligible Global Administrators to prevent excessive privilege sprawl.',
        fix: 'Audit all eligible Global Administrators and migrate day-to-day operators to least-privilege roles (`Exchange Admin`, `Conditional Access Admin`, `Security Admin`, or custom roles) until total Global Admins sit between 2 and 8.',
        verify: 'Run `Get-MgRoleManagementDirectoryRoleEligibilityScheduleInstance` + active assignments for Global Admin (`62e90394-69f5-4237-9190-012177145e10`) and confirm unique principal count is `<= 8`.',
      },
      {
        issue: 'Maester or ScubaGear fails on `MS.AAD.5.3v1` (User App Consent) despite `Do not allow user consent` being set in the portal',
        cause: 'A legacy `permissionGrantPolicyIdsAssignedToDefaultUserRole` value (`ManagePermissionGrantsForSelf.microsoft-user-default-low`) remained populated in `authorizationPolicy`.',
        fix: 'Set `Enterprise applications → Consent and permissions → User consent settings` to `Do not allow user consent` and verify `permissionGrantPolicyIdsAssignedToDefaultUserRole` is empty (`[]`) via Microsoft Graph.',
        verify: 'Run `(Get-MgPolicyAuthorizationPolicy).DefaultUserRolePermissions.PermissionGrantPoliciesAssigned` and confirm it returns empty.',
      },
      {
        issue: 'ScubaGear flags break-glass accounts as unapproved Conditional Access exclusions',
        cause: 'The `scuba-config.yaml` file did not declare the break-glass User IDs or Group IDs under `Aad.CapExclusions`.',
        fix: 'Add the exact Object IDs of your two break-glass accounts (or break-glass exclusion group) to `CapExclusions` in `scuba-config.yaml` and pass `-ConfigFilePath` during execution.',
        verify: 'Re-run `Invoke-SCuBA -ConfigFilePath ./scuba-config.yaml` and confirm exclusions are recognized as documented emergency accounts.',
      },
      {
        issue: 'Identity Secure Score lags 48+ hours behind a newly remediated CIS control',
        cause: 'Microsoft Secure Score recalculates tenant control scores asynchronously once every 24–48 hours rather than instantaneously.',
        fix: 'Use ScubaGear or Maester for immediate post-change verification, and allow up to 48 hours for the portal Secure Score tile to reflect the updated points.',
        verify: 'Query `Get-MgSecuritySecureScore -Top 1` after 48 hours and confirm `CurrentScore` and `ControlScores` reflect the remediated action.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where Category in ("Policy", "RoleManagement", "ApplicationManagement")
| where OperationName has_any (
    "Update conditional access policy",
    "Delete conditional access policy",
    "Update authorization policy",
    "Add member to role"
)
| extend Actor = tostring(InitiatedBy.user.userPrincipalName)
| extend Target = tostring(TargetResources[0].displayName)
| project TimeGenerated, Category, OperationName, Actor, Target, Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Policy.Read.All","Directory.Read.All","RoleManagement.Read.Directory" -NoWelcome
# Quick CIS/CISA Pre-Flight Snapshot: Legacy Auth CA, User Consent Policy, and Global Admin Count
$authPol = Get-MgPolicyAuthorizationPolicy
$gaRoleId = "62e90394-69f5-4237-9190-012177145e10"
$activeGA = (Get-MgRoleManagementDirectoryRoleAssignment -Filter "roleDefinitionId eq '$gaRoleId'").Count
$eligGA   = (Get-MgRoleManagementDirectoryRoleEligibilityScheduleInstance -Filter "roleDefinitionId eq '$gaRoleId'").Count
$legacyCA = Get-MgIdentityConditionalAccessPolicy | Where-Object {
    $_.State -eq "enabled" -and ($_.Conditions.ClientAppTypes -contains "other") -and ($_.GrantControls.BuiltInControls -contains "block")
}

[PSCustomObject]@{
    ActiveGlobalAdmins         = $activeGA
    EligibleGlobalAdmins       = $eligGA
    UserConsentPolicies        = ($authPol.DefaultUserRolePermissions.PermissionGrantPoliciesAssigned -join ", ")
    UsersCanRegisterApps       = $authPol.DefaultUserRolePermissions.AllowedToCreateApps
    EnabledLegacyAuthBlockCA   = ($legacyCA.DisplayName -join ", ")
} | Format-List`,
    deployPs: `# Install and execute CISA ScubaGear read-only baseline audit for Entra ID (aad)
Install-Module -Name ScubaGear -Scope CurrentUser -Force
Initialize-SCuBA

# Run Entra ID baseline assessment and output HTML + JSON evidence packet
Invoke-SCuBA \`
    -ProductNames aad \`
    -M365Environment commercial \`
    -OutPath "C:\\Compliance\\ScubaGear-Reports" \`
    -OutFolderName ("Entra-Baseline-" + (Get-Date -Format "yyyy-MM-dd"))

# Optional: Run Maester CIS + CISA Pester suite for CI/CD drift alerting
# Install-Module Maester -Scope CurrentUser -Force
# Connect-Maester
# Invoke-Maester -Tag "CIS","CISA" -OutputHtmlFile "C:\\Compliance\\Maester-Report.html"`,
  },

  // ==================== SEC-04: ENTRA RECOMMENDATIONS & ATTACK PATHS ====================
  {
    id: 'SEC-04',
    domainId: 'secure-score',
    scenarioTag: '4. Entra Recommendations & Attack Paths',
    title: 'Microsoft Entra Recommendations & Security Exposure Management: Closing Identity Attack Paths',
    subtitle: 'Operationalize Entra Recommendations and Microsoft Security Exposure Management attack-graph queries to sever privilege escalation choke points',
    oneLiner:
      'Combines Entra Recommendations with Security Exposure Management attack graphs to prioritize and sever identity privilege-escalation paths.',
    theory: [
      {
        heading: 'What Entra Recommendations and Exposure Management Solve',
        body: 'Large Microsoft Entra tenants accumulate hidden structural risks over time: stale application registrations with `Application.ReadWrite.All`, forgotten service principal owners who are standard unprivileged users, over-permissioned workload identities, and deprecated ADAL or MSOnline dependencies. Flat vulnerability lists treat every finding equally, leaving IAM teams overwhelmed by low-impact hygiene alerts while critical multi-hop privilege escalation paths remain open. **Microsoft Entra Recommendations** surfaces continuously monitored tenant-health, resilience, and security findings directly via Microsoft Graph, while **Microsoft Security Exposure Management** models the entire identity, device, and cloud estate as an attack graph to highlight exact choke points leading to Tier-0 Crown Jewels such as Global Administrators or Domain Controllers.',
      },
      {
        heading: 'How Recommendations and the Exposure Graph Work Under the Hood',
        body: '**Entra Recommendations** runs scheduled backend analyzers against your directory metadata, sign-in telemetry, and app credential stores, publishing structured `recommendation` objects via the Microsoft Graph `/directory/recommendations` API. Each recommendation exposes an `impactedResources` collection identifying exact stale app IDs, over-privileged service principals, or unmigrated policies, alongside lifecycle states (`active`, `completedBySystem`, `completedByUser`, `dismissed`, `postponed`). **Microsoft Security Exposure Management** ingests Entra directory objects, Azure RBAC assignments, Defender for Endpoint device signals, and Defender for Identity AD relationships into the **Enterprise Exposure Graph** (`ExposureGraphNodes` and `ExposureGraphEdges`), executing graph traversal algorithms to compute reachable **Attack Paths** from internet-exposed or phishable entry points to critical assets.',
      },
      {
        heading: 'Key Concepts: Choke Points, Blast Radius, and Impacted Resources',
        body: 'In Exposure Management, a **Crown Jewel** (Critical Asset) is any high-value identity or resource—such as a Global Administrator, an Azure Subscription Owner, or an Entra Connect Sync Server. An **Attack Path** is a verified multi-hop chain of permissions and exposures (for example: `Compromised Standard User` → `Owner of App Registration` → `App holds RoleManagement.ReadWrite.Directory` → `Assigns self Global Admin`). A **Choke Point** is a single node or edge where dozens of attack paths converge; remediating one choke point (such as removing a non-admin user as Owner of a high-privilege app) collapses multiple attack paths simultaneously. Entra Recommendations complements this by tracking operational resilience findings such as `Remove unused applications`, `Renew expiring application credentials`, and `Migrate from ADAL to MSAL`.',
      },
      {
        heading: 'Cross-Service Interactions: Defender XDR, Graph API, and Entra Permissions Management',
        body: 'Exposure Management operates natively inside the **Microsoft Defender XDR portal** (`security.microsoft.com`), fusing identity edges from Entra ID with endpoint vulnerability edges from **Defender for Endpoint** and on-premises Kerberos delegation edges from **Defender for Identity**. IAM teams can query the exposure graph directly using Advanced Hunting KQL (`ExposureGraphNodes`, `ExposureGraphEdges`) and correlate findings with **Entra Recommendations** via Microsoft Graph PowerShell (`Get-MgDirectoryRecommendation`). Remediating a finding—such as revoking `AppRoleAssignment.ReadWrite.All` from a service principal or deleting an unused app—automatically flips the Entra Recommendation to `completedBySystem` and prunes the corresponding edges from the Exposure Graph on the next sync cycle.',
      },
      {
        heading: 'Licensing, Retention, and Access Requirements',
        body: '**Microsoft Entra Recommendations** is included in **Microsoft Entra ID Free** for core resilience and hygiene checks, while security-focused and usage-analytics recommendations (such as unused apps and over-privileged service principals) require **Microsoft Entra ID P1 or P2**. **Microsoft Security Exposure Management** is included at no additional cost for organizations with existing Microsoft Defender XDR workloads (such as Defender for Endpoint, Defender for Identity, Defender for Cloud Apps, or Defender for Cloud), with richer identity-to-cloud graph coverage unlocked when Entra ID P2 and Defender for Cloud are active. Viewing Entra Recommendations requires `Security Reader` or `Global Reader`; dismissing or postponing items requires `Security Administrator` or `Global Administrator`.',
      },
      {
        heading: 'Common Misconceptions and Design Guidance',
        body: 'A common mistake is dismissing an Entra Recommendation (like `Remove unused applications` or `Minimize standing access`) without removing the underlying permission edge—which silences the Entra blade while leaving the Exposure Management attack path wide open. Another misconception is focusing exclusively on human Global Administrators while ignoring **Service Principals with Graph Write Permissions** (`AppRoleAssignment.ReadWrite.All`, `RoleManagement.ReadWrite.Directory`, `Application.ReadWrite.All`). Attackers routinely target standard developers who are `Owners` of those service principals as a stealthy Tier-0 escalation vector. Always prioritize choke-point remediation first: strip unnecessary `Owner` assignments on high-privilege apps, right-size Graph app permissions, and retire stale credentials.',
      },
    ],
    examples: [
      {
        title: '7,200-Employee Insurance Enterprise Severing a 3-Hop App-Owner-to-Global-Admin Attack Path',
        situation: 'Exposure Management surfaced a Critical Attack Path showing 14 standard developer accounts could reach Global Administrator in three hops via an old automation app.',
        configuration: '1. Inspected the Attack Path graph in `Defender Portal → Exposure management → Attack paths` and identified choke point `sp-Legacy-HR-Automator` holding `RoleManagement.ReadWrite.Directory`.\n2. Audited app owners via `Get-MgApplicationOwner` and discovered 14 developers had been added as `Owners` during a 2022 troubleshooting ticket.\n3. Removed all 14 human owners, replaced the broad `RoleManagement.ReadWrite.Directory` permission with scoped `User.ReadWrite.All`, and converted credential auth to OIDC Workload Identity Federation.',
        result: 'Collapsed 14 distinct Tier-0 privilege-escalation paths with a single choke-point fix, dropping Exposure Management Identity Attack Path count from 22 to 8.',
      },
      {
        title: '2,900-User BioTech Firm Purging 87 Stale Applications Using Entra Recommendations API',
        situation: 'An external red team exploited an abandoned vendor app registration whose client secret had leaked in a retired CI repo.',
        configuration: '1. Queried `Get-MgDirectoryRecommendation` for `staleApps` and `applicationCredentialExpiry`.\n2. Exported all 87 `impactedResources` with zero sign-ins over the prior 90 days and correlated against `ServicePrincipalSignInLogs`.\n3. Disabled sign-in (`AccountEnabled = $false`) for 30 days as a scream test, then deleted 83 unused apps and rotated secrets on the remaining 4.',
        result: 'Entra Recommendation `Remove unused applications` automatically transitioned to `completedBySystem`, eliminating 83 dormant OAuth attack surfaces.',
      },
      {
        title: '4,500-Seat Financial Firm Closing Hybrid Entra Connect Server Lateral Movement Choke Points',
        situation: 'Exposure Management flagged that two local helpdesk technicians had local Administrator rights on the Windows Server hosting Microsoft Entra Connect Sync, creating a direct path to DCSync and cloud Global Admin takeover.',
        configuration: '1. Used Exposure Management KQL (`ExposureGraphEdges`) to trace `can authenticate as` and `has permissions to` edges targeting the Entra Connect Sync server.\n2. Removed non-Tier-0 groups from local Administrators on the sync server via Group Policy Restricted Groups and enforced PAW-only RDP.\n3. Verified Entra Recommendations `Convert from per-user MFA` and `Migrate from ADAL` were remediated.',
        result: 'Severed the highest-risk hybrid lateral-movement choke point linking on-premises workstation compromise to cloud tenant takeover.',
      },
    ],
    license: 'Entra ID P1/P2 + Microsoft Defender XDR (Exposure Management)',
    minRole: 'Security Administrator + Application Administrator (to remediate app paths)',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/RecommendationsBlade',
    hasSignInAnalyzer: false,
    steps: [
      {
        stepNumber: 1,
        title: 'Triage Active Entra Recommendations by Security Priority & Impacted Resources',
        where: 'Entra Admin Center → Identity → Overview → Recommendations',
        screenshots: [
          {
            src: 'screenshots/sec-score-recs.png',
            caption: 'Entra Recommendations queue prioritized by security impact, feature area, and exact count of impacted directory resources',
          },
        ],
        clicks: [
          'Navigate to **Identity → Overview → Recommendations** and filter by **Priority = High** and **Status = Active**.',
          'Open high-impact security items first: `Remove unused applications`, `Renew expiring application/service principal credentials`, `Minimize standing access`, and `Migrate from per-user MFA`.',
          'Click into the **Impacted resources** tab on each recommendation to export the exact Object IDs rather than guessing tenant-wide.',
        ],
        fieldTable: {
          title: 'High-Impact Entra Recommendations & Automated Remediation Actions',
          headers: ['Recommendation Type', 'Security Risk Addressed', 'Remediation Action', 'Completion Mode'],
          rows: [
            ['`staleApps` (Unused Apps)', 'Abandoned OAuth apps with lingering secrets/permissions', 'Disable (`AccountEnabled=$false`) for 30d scream test, then delete', '`completedBySystem` (auto)'],
            ['`overprivilegedApps` / High-Priv SPs', 'Service principals holding `RoleManagement.ReadWrite.Directory` or `Mail.Read` broadly', 'Right-size Graph scopes or scope Exchange RBAC for Apps', '`completedBySystem` (auto)'],
            ['`applicationCredentialExpiry`', 'Outages or unmonitored long-lived client secrets', 'Migrate to Workload Identity Federation (OIDC) or short-lived certs', '`completedBySystem` (auto)'],
            ['`adalToMsalMigration`', 'Deprecated ADAL libraries incapable of CAE & modern auth strength', 'Upgrade client SDKs to MSAL and verify zero ADAL token calls', '`completedBySystem` (auto)'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Inspect & Remediate Tier-0 Application Permission & Ownership Choke Points',
        where: 'Entra Admin Center → Applications → App registrations → API permissions / Owners',
        screenshots: [
          {
            src: 'screenshots/app-api-perms.png',
            caption: 'Auditing dangerous Microsoft Graph Application permissions such as RoleManagement.ReadWrite.Directory and Application.ReadWrite.All',
          },
          {
            src: 'screenshots/app-grant-admin-consent.png',
            caption: 'Reviewing and revoking over-privileged tenant-wide admin consent grants on workload identities',
          },
        ],
        clicks: [
          'For every application flagged as an Attack Path choke point, open **App registrations → <App> → Owners** and remove all non-Tier-0 human users (delegate secret rotation via `PIM-05` custom roles instead of `Owner`).',
          'Open **API permissions** and audit Tier-0 Graph Application permissions (`RoleManagement.ReadWrite.Directory`, `AppRoleAssignment.ReadWrite.All`, `Application.ReadWrite.All`, `Directory.ReadWrite.All`); revoke any permission not strictly required.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Analyze Multi-Hop Identity Attack Paths in Microsoft Security Exposure Management',
        where: 'Microsoft Defender Portal (security.microsoft.com) → Exposure management → Attack surface → Attack paths',
        screenshots: [
          {
            src: 'screenshots/sec-score-overview.png',
            caption: 'Correlating Exposure Management security initiatives with Identity Secure Score posture gains',
          },
          {
            src: 'screenshots/ca-policies-list.png',
            caption: 'Verifying Conditional Access policies close exposed authentication edges identified in the Attack Path graph',
          },
        ],
        clicks: [
          'Open **Microsoft Defender Portal → Exposure management → Attack paths** and filter by **Target = Identity / Critical assets** and **Choke points = Yes**.',
          'Sort by **Blast radius** (number of paths converging on a single node) to prioritize fixes that collapse the highest number of attack chains at once.',
          'Validate your **Critical asset management** rules so custom Tier-0 admin groups, Entra Connect Sync servers, and production Key Vaults are explicitly tagged as Critical Assets.',
        ],
        fieldTable: {
          title: 'Most Common Enterprise Entra ID Attack Paths & Choke-Point Fixes',
          headers: ['Attack Path Pattern', 'Entry → Choke Point → Crown Jewel', 'Deterministic Choke-Point Fix'],
          rows: [
            ['`App Owner Escalation`', 'Phished Dev → `Owner` of App → `AppRoleAssignment.ReadWrite.All` → Global Admin', 'Remove human App Owners; downgrade Graph permission; enforce OIDC federation'],
            ['`Hybrid Sync Server Takeover`', 'Compromised Endpoint → Local Admin on Sync Server → AD Sync Account → Cloud Takeover', 'Isolate Entra Connect server to Tier-0; remove non-Tier-0 local admins; enable PAW'],
            ['`Standing Role Group Nesting`', 'Group Owner → Role-Assignable Group → `Privileged Auth Admin` → Reset Global Admin MFA', 'Remove group owners on role-assignable groups; convert to PIM Eligible + RMAU'],
            ['`Unmanaged Device Token Theft`', 'Infostealer on BYOD → Stolen PRT/Cookie → No Device Compliance CA → Admin Portal', 'Enforce CA Auth Context requiring Compliant Device + Phishing-Resistant MFA'],
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Verify Path Closure via Audit Logs & Graph Lifecycle Transitions',
        where: 'Entra Admin Center → Monitoring & health → Audit logs (and Defender Advanced Hunting)',
        screenshots: [
          {
            src: 'screenshots/aud-log-tabs.png',
            caption: 'Confirming permission revocations and app deletions in Entra Audit Logs to verify attack-path closure',
          },
        ],
        clicks: [
          'Confirm all owner removals, app permission revocations, and stale app deletions appear in **Entra Audit Logs**.',
          'Re-query `ExposureGraphEdges` in Defender Advanced Hunting and `/directory/recommendations` in Graph after 24 hours to verify the attack path no longer resolves and the recommendation status flipped to `completedBySystem`.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Monthly IAM Threat-Hunting & Posture Reviews',
          text: 'Use Exposure Management choke points to prioritize IAM engineering sprints by actual attack-path reduction rather than raw alert volume.',
        },
        {
          label: 'Pre-Red-Team / Purple-Team Hardening',
          text: 'Running attack-path KQL queries before external penetration tests routinely uncovers the exact app-owner and hybrid-sync escalation chains red teams target.',
        },
      ],
      exclusions: [
        {
          tag: 'SCREAM-TEST SAFETY',
          color: 'amber',
          item: 'Never Hard-Delete Stale Applications Without a 30-Day Disablement Window',
          note: 'Some annual tax, HR, or disaster-recovery apps authenticate only once per quarter. Always set `AccountEnabled = $false` on the Service Principal first and monitor `AADSTS7000112` before permanent deletion.',
        },
      ],
      nuances: [
        {
          title: 'Service Principal `AppRoleAssignment.ReadWrite.All` Is Functionally Equivalent to Global Admin',
          body: 'Any workload identity holding `AppRoleAssignment.ReadWrite.All` can grant itself `RoleManagement.ReadWrite.Directory` and assign a user to `Global Administrator`. Treat every Service Principal holding either permission—and every human Owner of that app—as Tier-0.',
        },
        {
          title: 'Exposure Graph Sync Cadence Is Not Real-Time',
          body: 'While Entra Audit Logs record remediations within minutes, `ExposureGraphNodes` and `ExposureGraphEdges` rebuild on a periodic backend cycle (typically every 4 to 24 hours). Do not assume a fix failed if an attack path still renders 15 minutes after removing an app owner.',
        },
        {
          title: 'Postponing vs. Dismissing Entra Recommendations',
          body: 'Use `Postpone` (with a future `postponeUntilDateTime`) for actively scheduled remediation sprints so the item resurfaces automatically; reserve `Dismiss` exclusively for documented false positives or permanent architectural exceptions.',
        },
        {
          title: 'Critical Asset Classification Directly Controls Attack Path Visibility',
          body: 'If your organization uses custom Entra roles or non-standard naming for Tier-0 groups, Exposure Management may not automatically tag them as Crown Jewels. Configure custom **Critical Asset Rules** in Defender Portal so attack paths targeting your custom Tier-0 assets are computed.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Attack Path in Exposure Management still displays 2 hours after removing a dangerous App Owner',
        cause: 'The Enterprise Exposure Graph refreshes directory-to-graph edges asynchronously on a 4–24 hour batch cycle.',
        fix: 'Verify the owner removal directly in Entra (`Get-MgApplicationOwner -ApplicationId <id>`), then re-check the Attack Path blade after the next daily Exposure Graph refresh.',
        verify: 'Run the `ExposureGraphEdges` KQL query in Defender Advanced Hunting after 24 hours and confirm zero `can authenticate as` / `owner` edges remain for the removed user.',
      },
      {
        issue: 'Disabling a `staleApps` Recommendation item breaks a quarterly finance integration with `AADSTS7000112`',
        cause: 'Entra `staleApps` evaluates a 90-day inactivity window, which can flag quarterly or annual batch-job service principals.',
        fix: 'Immediately re-enable the Service Principal (`Update-MgServicePrincipal -ServicePrincipalId <id> -AccountEnabled:$true`), document the quarterly schedule, and postpone or dismiss that specific `impactedResource` in Entra Recommendations.',
        verify: 'Confirm subsequent token acquisition succeeds (`ResultType == 0`) in `ServicePrincipalSignInLogs` and add a tag/note in the Service Principal description.',
      },
      {
        issue: '`Get-MgDirectoryRecommendation` returns `403 Forbidden` (`Authorization_RequestDenied`)',
        cause: 'The Graph session lacks `DirectoryRecommendations.Read.All` (or `DirectoryRecommendations.ReadWrite.All` for status updates) or the user lacks `Security Reader` / `Global Reader`.',
        fix: 'Reconnect with `Connect-MgGraph -Scopes "DirectoryRecommendations.Read.All"` using an account holding at least `Security Reader`.',
        verify: 'Run `Get-MgDirectoryRecommendation -Top 5 | Select-Object DisplayName, Status, Priority` and confirm active recommendations return cleanly.',
      },
      {
        issue: 'Exposure Management shows zero hybrid AD-to-Entra attack paths despite running Entra Connect',
        cause: 'Microsoft Defender for Identity sensors are not deployed on Domain Controllers or the Entra Connect Sync server, leaving on-premises AD edges invisible to the Exposure Graph.',
        fix: 'Deploy the Microsoft Defender for Identity sensor on all Domain Controllers and the Entra Connect Sync server, and verify sensor health in Defender Portal.',
        verify: 'Query `ExposureGraphNodes | where NodeLabel == "active_directory_account"` in Defender Advanced Hunting and confirm hybrid AD nodes populate.',
      },
      {
        issue: 'Removing `RoleManagement.ReadWrite.Directory` from a Service Principal fails to stop privilege escalation alerts',
        cause: 'The same Service Principal still retained `AppRoleAssignment.ReadWrite.All` or `Application.ReadWrite.All`, which allows re-granting high-privilege permissions or adding credentials to another Tier-0 app.',
        fix: 'Audit the complete `Get-MgServicePrincipalAppRoleAssignment` list for the service principal and remove all Tier-0 Graph write permissions together.',
        verify: 'Confirm `Get-MgServicePrincipalAppRoleAssignment` returns only least-privilege scoped permissions and zero Tier-0 Graph write IDs.',
      },
      {
        issue: 'Entra Recommendation `Migrate from ADAL to MSAL` stays Active even after upgrading internal apps',
        cause: 'A legacy third-party desktop client or PowerShell script (`AzureAD` / `MSOnline` module) is still hitting the v1.0 ADAL endpoint somewhere in the tenant.',
        fix: 'Inspect the recommendation\'s `impactedResources` and query `SignInLogs` for legacy client App IDs (`1b730954-1685-4b74-9bfd-dac224a7b894` for MSOnline/AzureAD PowerShell) to locate the remaining host and user.',
        verify: 'Confirm zero sign-ins from deprecated ADAL App IDs over a rolling 14-day window and verify the recommendation status flips to `completedBySystem`.',
      },
      {
        issue: 'Custom Entra Tier-0 security groups do not appear as targets in Exposure Management Attack Paths',
        cause: 'Exposure Management default Critical Asset rules only flag built-in Tier-0 roles (`Global Administrator`, `Privileged Role Administrator`) unless custom rules are defined.',
        fix: 'Open `Defender Portal → Exposure management → Exposure insights → Critical asset management` and add a custom classification rule tagging your Tier-0 groups and custom admin roles as `Criticality = High`.',
        verify: 'Confirm the tagged objects display `CriticalityLevel = 0/1` in `ExposureGraphNodes` and appear in Attack Path target filters.',
      },
    ],
    diagnosticKql: `// Microsoft Defender XDR Advanced Hunting: Find non-critical users who own Critical/Tier-0 Entra Applications
ExposureGraphEdges
| where EdgeLabel in ("can authenticate as", "has permissions to", "owner")
| join kind=inner (
    ExposureGraphNodes
    | where NodeLabel in ("entra_application", "service_principal")
    | project TargetNodeId = NodeId, AppName = NodeName, AppCriticality = CriticalityLevel
) on TargetNodeId
| join kind=inner (
    ExposureGraphNodes
    | where NodeLabel == "user"
    | project SourceNodeId = NodeId, UserName = NodeName, UserCriticality = CriticalityLevel
) on SourceNodeId
| project UserName, EdgeLabel, AppName, AppCriticality
| order by AppCriticality asc`,
    diagnosticPs: `Connect-MgGraph -Scopes "DirectoryRecommendations.Read.All","Application.Read.All" -NoWelcome
# 1. List Active High-Priority Entra Recommendations with Impacted Resource Counts
Get-MgDirectoryRecommendation -Filter "status eq 'active'" |
    Select-Object DisplayName, Priority, FeatureAreas, @{N="ImpactedCount";E={$_.ImpactedResources.Count}} |
    Sort-Object Priority, ImpactedCount -Descending |
    Format-Table -AutoSize

# 2. Identify Tier-0 Graph App Permissions (RoleManagement.ReadWrite.Directory / AppRoleAssignment.ReadWrite.All)
$tier0RoleIds = @(
    "9e3f62cf-ca93-4989-b6ce-bf83c28f9fe8", # RoleManagement.ReadWrite.Directory
    "06b708a9-e830-4db3-a914-8e69da51d44f", # AppRoleAssignment.ReadWrite.All
    "1bfefb4e-e0b5-418b-a88f-73c46d2cc8e9"  # Application.ReadWrite.All
)
$graphSp = Get-MgServicePrincipal -Filter "appId eq '00000003-0000-0000-c000-000000000000'"
Get-MgServicePrincipalAppRoleAssignedTo -ServicePrincipalId $graphSp.Id -All |
    Where-Object { $_.AppRoleId -in $tier0RoleIds } |
    Select-Object PrincipalDisplayName, PrincipalId, AppRoleId |
    Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Application.ReadWrite.All","DirectoryRecommendations.ReadWrite.All" -NoWelcome
# Safely disable (scream-test) an unused Service Principal flagged by Entra Recommendations before deletion
$staleSpId = "<STALE-SERVICE-PRINCIPAL-OBJECT-ID>"
Update-MgServicePrincipal -ServicePrincipalId $staleSpId -AccountEnabled:$false
Write-Host "Service Principal $staleSpId disabled for 30-day scream test."

# Remove an unauthorized human Owner from a Tier-0 App Registration to sever an Attack Path choke point
# Remove-MgApplicationOwnerByRef -ApplicationId "<APP-OBJECT-ID>" -DirectoryObjectId "<USER-OBJECT-ID>"`,
  },

  // ==================== AUTH-05: EXTERNAL AUTHENTICATION METHODS (EAM) ====================
  {
    id: 'AUTH-05',
    domainId: 'auth-passwordless',
    scenarioTag: '5. External Auth Methods (EAM)',
    title: 'External Authentication Methods (EAM): Integrating Duo, Okta Verify, PingID & RSA via OIDC (Retiring Custom Controls)',
    subtitle: 'Replace deprecated Conditional Access Custom Controls with standards-based OpenID Connect External Authentication Methods for unified MFA and Authentication Strength',
    oneLiner:
      'Integrates Duo, Okta Verify, PingID, or RSA as native Entra MFA factors via OpenID Connect, retiring legacy Custom Controls.',
    theory: [
      {
        heading: 'What External Authentication Methods (EAM) Solves',
        body: 'Organizations that standardized on third-party MFA providers—such as **Cisco Duo**, **Okta Verify**, **PingID**, **RSA SecurID**, or **Thales SafeNet**—historically integrated them with Microsoft Entra ID using **Conditional Access Custom Controls** (in preview since 2017 and scheduled for retirement). Legacy Custom Controls had severe architectural flaws: Entra ID never received a native `mfa` claim back from the external provider, meaning third-party MFA completions did not satisfy `Require multifactor authentication`, broke Identity Protection `Sign-in risk` step-up remediation, failed PIM activation MFA checks, and could not satisfy Microsoft 365 MFA mandates. **External Authentication Methods (EAM)** solves this by integrating external MFA providers directly into Entra\'s native **Authentication Methods Policy** over standard OpenID Connect (OIDC).',
      },
      {
        heading: 'How External Authentication Methods Works Under the Hood',
        body: 'EAM implements an **OpenID Connect (OIDC) Implicit / Hybrid `id_token` authorization flow** (`response_mode=form_post`) between Microsoft Entra ID (acting as the OIDC Relying Party) and the external MFA provider (acting as the OIDC Identity Provider). During sign-in, after the user completes first-factor authentication (password, CBA, or federated SAML), Entra checks the user\'s eligible Authentication Methods and redirects the browser to the external provider\'s `discoveryEndpoint` authorization URL with a signed `id_token_hint` identifying the user and a unique `nonce`. The external provider challenges the user (e.g., Duo Push or hardware OTP), verifies the response, and posts back a signed OIDC `id_token` containing the required `acr` (Authentication Context Class Reference) and `amr` (`mfa`) claims. Entra validates the JWT signature against the provider\'s JWKS endpoint and natively stamps `mfa` into the user\'s Entra session token.',
      },
      {
        heading: 'Key Concepts: Discovery URL, Client ID, App ID, and Native MFA Satisfaction',
        body: 'Configuring an EAM provider inside `Protection → Authentication methods → Policies` requires four immutable trust parameters supplied by the vendor: **Client ID** (the Entra identifier registered at the external provider), **Discovery Endpoint** (the HTTPS `/.well-known/openid-configuration` URL exposing `authorization_endpoint` and `jwks_uri`), **App ID** (the multi-tenant Microsoft Entra Application ID owned by the vendor, requiring admin consent for `openid` and `profile`), and **Target Scope** (specific security groups or `All users`). Once enabled, EAM appears alongside Microsoft Authenticator and FIDO2 in the native Entra sign-in chooser and natively satisfies Conditional Access `Require multifactor authentication`, `Sign-in risk` step-up, and `PIM` activation prompts.',
      },
      {
        heading: 'Cross-Service Interactions: Conditional Access, PIM, SSPR, and Authentication Strength',
        body: 'Because EAM produces a genuine Entra MFA claim, it seamlessly unlocks **Conditional Access `Require multifactor authentication`**, **Identity Protection Sign-in Risk remediation**, **PIM role activation MFA**, and **Windows/Office modern auth clients**. However, EAM has specific boundary interactions: it **cannot** currently be used as a standalone **first-factor passwordless** method (users must still complete a primary factor first), it is **not** supported for **Self-Service Password Reset (SSPR)** challenges, and it does **not** currently satisfy the built-in `Phishing-resistant MFA` Authentication Strength unless Microsoft explicitly validates phishing-resistant `amr` assertions—though it does satisfy `Multifactor authentication` strength.',
      },
      {
        heading: 'Licensing, Limits, and Migration Deadlines',
        body: 'Using External Authentication Methods requires **Microsoft Entra ID P1 or P2** (the same license tier required for Conditional Access MFA enforcement), plus an active subscription with the external MFA vendor (Duo Essentials/Advantage/Premier, Okta Workforce Identity, PingID, or RSA). A single Entra tenant can configure up to **5 External Authentication Methods** simultaneously, enabling phased migrations between vendors (for example, running Duo EAM for an acquired subsidiary while migrating to Microsoft Authenticator or FIDO2). Legacy **Conditional Access Custom Controls** are deprecated; migrating to EAM is mandatory to avoid service disruption and to meet Microsoft\'s mandatory MFA enforcement for Azure Portal, Entra Admin Center, and Intune.',
      },
      {
        heading: 'Common Misconceptions and Design Guidance',
        body: 'A common mistake during migration from Custom Controls to EAM is deleting the Custom Control grant while users still have **no other MFA method registered** and before EAM is enabled for their group—which triggers an immediate `Microsoft Authenticator` registration loop (`Combined Registration`) on next sign-in. To prevent double-prompting or registration nudges, scope EAM to a pilot security group first, exclude that pilot group from the legacy Custom Control CA policy, include them in the native `Grant: Require multifactor authentication` CA policy, and pause the **Registration Campaign** nudge for EAM-targeted groups if you do not want Entra prompting them to enroll Microsoft Authenticator.',
      },
    ],
    examples: [
      {
        title: '8,000-Employee Healthcare Network Migrating Cisco Duo from Legacy Custom Controls to EAM',
        situation: 'A hospital system relied on Duo Custom Controls for 8,000 clinicians, which broke Identity Protection Sign-in Risk remediation and blocked Azure Portal mandatory MFA compliance.',
        configuration: '1. Created a new `Microsoft Entra ID External Authentication Method` application inside the Duo Admin Panel and copied the `Client ID`, `Discovery Endpoint`, and Duo `App ID`.\n2. Added `Duo MFA (EAM)` under `Entra → Authentication methods → Policies → + Add external method`, granted admin consent, and targeted pilot group `grp-Auth-DuoEAM-Pilot`.\n3. Excluded `grp-Auth-DuoEAM-Pilot` from legacy `CA-Legacy-DuoCustomControl` and added them to `CA-AllUsers-RequireNativeMFA`.\n4. After 7-day pilot validation, switched target to `All users` (excluding break-glass) and deleted the legacy Custom Control policy.',
        result: 'Clinicians kept their exact Duo Push and hardware token workflow with zero re-enrollment, while Entra Sign-in logs natively recorded `MFA completed in Entra ID` and Identity Protection risk prompts began self-remediating.',
      },
      {
        title: '3,100-Seat University Coexisting Okta Verify EAM with FIDO2 for IT Administrators',
        situation: 'Faculty used Okta Verify via EAM, while central IT administrators were required to use phishing-resistant FIDO2 YubiKeys for Privileged Identity Management.',
        configuration: '1. Enabled `Okta Verify (EAM)` scoped to `grp-Faculty-Staff` in `Authentication methods → Policies`.\n2. Enabled `FIDO2 security keys` for `grp-IT-Admins` and excluded `grp-IT-Admins` from the EAM policy.\n3. Enforced `CA-Admins-PhishingResistantMFA` (`Authentication strength = Phishing-resistant MFA`) on all admin roles and `CA-Faculty-NativeMFA` (`Grant = Require MFA`) on faculty.',
        result: 'Eliminated Okta Custom Control fragility for faculty while guaranteeing admins could not downgrade to push-based EAM during privileged activations.',
      },
      {
        title: '2,400-User Defense Supplier Running RSA SecurID EAM Without Triggering Authenticator Nudge Loops',
        situation: 'After enabling RSA SecurID via EAM, engineers without Microsoft Authenticator were repeatedly interrupted by Entra\'s Microsoft-managed Registration Campaign asking them to install Microsoft Authenticator.',
        configuration: '1. Opened `Protection → Authentication methods → Registration campaign`.\n2. Changed `State` from `Microsoft managed` to `Enabled` and added `grp-Auth-RSA-EAM` to the **Exclude** list.\n3. Verified `System-preferred MFA` did not override EAM for users who only held RSA EAM.',
        result: 'Stopped unwanted Authenticator registration prompts while maintaining 100% native MFA compliance across Microsoft 365 and Azure.',
      },
    ],
    license: 'Entra ID P1 / P2 + External MFA Provider Subscription',
    minRole: 'Authentication Policy Administrator + Conditional Access Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/AuthenticationMethodsMenuBlade/~/AdminAuthMethods',
    hasSignInAnalyzer: true,
    steps: [
      {
        stepNumber: 1,
        title: 'Configure the OIDC EAM Integration in Your External MFA Provider',
        where: 'External Provider Admin Console (Duo / Okta / PingID / RSA)',
        screenshots: [
          {
            src: 'screenshots/orig-auth_mig-1.png',
            caption: 'Entra Authentication Methods Policies blade where External Authentication Methods are registered alongside native factors',
          },
        ],
        clicks: [
          'In your external MFA provider console (e.g., Duo Admin Panel → **Applications → Protect an Application → Microsoft Entra ID External Authentication Method**), create the EAM application.',
          'Authorize the provider\'s multi-tenant **Entra App ID** by clicking the vendor\'s consent link (or consenting during Step 2 in Entra).',
          'Copy the three OIDC trust values generated by the vendor: **Client ID**, **Discovery Endpoint** (`https://.../.well-known/openid-configuration`), and **App ID**.',
        ],
        fieldTable: {
          title: 'External Authentication Methods (EAM) vs. Legacy Custom Controls',
          headers: ['Capability', 'Legacy Custom Controls (Deprecated)', 'External Authentication Methods (EAM)'],
          rows: [
            ['`Protocol`', 'Proprietary JSON + Custom CA Grant', 'Standards-based **OpenID Connect (OIDC)**'],
            ['`Satisfies Native CA Require MFA`', '**No** (Not recognized as Entra MFA)', '**Yes** (Stamps native `mfa` claim in Entra token)'],
            ['`Satisfies Azure/Entra Mandatory MFA`', '**No** (Fails mandatory admin MFA)', '**Yes**'],
            ['`Identity Protection Sign-In Risk`', '**No** (Cannot remediate risky sign-ins)', '**Yes** (Completes step-up MFA remediation)'],
            ['`PIM Role Activation MFA`', '**No** (Double-prompts native MFA)', '**Yes** (Satisfies PIM MFA check cleanly)'],
            ['`SSPR / First-Factor Passwordless`', 'No', 'No (Second-factor MFA only)'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Register & Target the External Authentication Method in Entra ID',
        where: 'Entra Admin Center → Protection → Authentication methods → Policies → + Add external method',
        screenshots: [
          {
            src: 'screenshots/orig-auth_mig-2.png',
            caption: 'Configuring OIDC Client ID, Discovery Endpoint, App ID consent, and pilot security group scope for the External Auth Method',
          },
          {
            src: 'screenshots/ca-auth-strength-defs.png',
            caption: 'Reviewing Authentication Strength definitions to confirm EAM compatibility with Multifactor Authentication strength',
          },
        ],
        clicks: [
          'Open **Protection → Authentication methods → Policies** and click **+ Add external method**.',
          'Enter the user-facing **Name** (e.g., `Duo MFA` or `Okta Verify`) and paste the vendor\'s **Client ID**, **Discovery Endpoint**, and **App ID**.',
          'Click **Request permission** to grant tenant-wide admin consent for the vendor\'s OIDC application (`openid`, `profile`).',
          'Toggle **Enable = On** and scope **Target** to your pilot group (`grp-Auth-EAM-Pilot`) before expanding to `All users`.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Cut Over Conditional Access from Custom Controls to Native Require MFA',
        where: 'Entra Admin Center → Protection → Conditional Access → Policies',
        screenshots: [
          {
            src: 'screenshots/ca-auth-strength-grant.png',
            caption: 'Replacing legacy Custom Control grants with native Grant: Require multifactor authentication (or MFA Authentication Strength)',
          },
          {
            src: 'screenshots/ca-policies-list.png',
            caption: 'Running phased pilot cutover by excluding the EAM pilot group from legacy Custom Controls while enforcing native MFA',
          },
        ],
        clicks: [
          'Open your legacy **Custom Control** Conditional Access policy and add `grp-Auth-EAM-Pilot` to **Users → Exclude** so pilot users are not double-prompted.',
          'Include `grp-Auth-EAM-Pilot` in your standard native MFA Conditional Access policy (`Grant → Require multifactor authentication`).',
          'If you do not want EAM users nudged to install Microsoft Authenticator, exclude `grp-Auth-EAM-Pilot` under **Protection → Authentication methods → Registration campaign**.',
        ],
        fieldTable: {
          title: 'OIDC Claims & Requirements Validated by Entra During EAM Sign-In',
          headers: ['OIDC Claim / Parameter', 'Required Value / Behavior', 'Failure Symptom if Mismatched'],
          rows: [
            ['`iss` (Issuer)', 'Must match `issuer` in the Discovery Endpoint metadata exactly', '`AADSTS50012` / EAM token validation failed'],
            ['`aud` (Audience)', 'Must match the configured `Client ID`', '`AADSTS50012` / Invalid audience claim'],
            ['`amr` (Auth Methods Ref)', 'Must include `["mfa"]` (or vendor-mapped MFA value)', 'Entra rejects proof; loops back to MFA chooser'],
            ['`nonce`', 'Must echo the exact `nonce` sent by Entra in the authorization request', 'Replay/nonce mismatch error during callback'],
            ['`id_token_hint`', 'Entra passes user identity (`upn`/`oid`); vendor matches user record', 'External provider returns `User not found`'],
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Validate Native MFA Claims in Sign-In Logs & Retire Custom Controls',
        where: 'Entra Admin Center → Identity → Monitoring & health → Sign-in logs',
        screenshots: [
          {
            src: 'screenshots/ad-signin-logs-filter.png',
            caption: 'Verifying External Authentication Method completion and native MFA claim satisfaction in Entra Sign-in logs',
          },
        ],
        clicks: [
          'Have a pilot user sign in to `https://myapps.microsoft.com` in an InPrivate browser, complete the external MFA challenge, and inspect the event in **Sign-in logs → Authentication Details**.',
          'Confirm **Authentication method** displays your configured EAM name (e.g., `External authentication method (Duo MFA)`), **Succeeded = true**, and **Conditional Access** shows `Require multifactor authentication = Success`.',
          'Once pilot sign-ins are 100% clean, move all remaining users to EAM, disable the legacy Custom Control CA policy, and delete the obsolete Custom Control JSON.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Any Tenant Currently Using Conditional Access Custom Controls',
          text: 'Migrate immediately to EAM before Custom Controls deprecation disrupts MFA enforcement and to unlock native Entra MFA compliance for Azure and Identity Protection.',
        },
        {
          label: 'Multi-Vendor Mergers or Coexistence Transitions',
          text: 'Use EAM (up to 5 providers per tenant) to bridge acquired subsidiaries on Duo, Okta, or PingID cleanly while planning a gradual migration to native FIDO2/Authenticator.',
        },
      ],
      exclusions: [
        {
          tag: 'BREAK-GLASS & TIER-0 RESILIENCE',
          color: 'rose',
          item: 'Never Rely Solely on an External MFA Provider for Break-Glass or Global Admin Accounts',
          note: 'If the external MFA vendor suffers a regional outage or certificate rotation error, Entra admins must retain native FIDO2 security keys or break-glass exclusions to recover the tenant.',
        },
      ],
      nuances: [
        {
          title: 'EAM Cannot Satisfy Self-Service Password Reset (SSPR) or Passwordless First-Factor',
          body: 'External Authentication Methods are strictly a **second-factor** authentication proof during interactive sign-in. Users who require SSPR must still have a native SSPR-capable method (email, phone, Authenticator, or Security Questions) configured, or reset passwords via an external HR/helpdesk workflow.',
        },
        {
          title: 'User Identity Matching (`UPN` vs. `sAMAccountName` vs. `mail`) Can Break External Lookups',
          body: 'Entra sends the user\'s `preferred_username` (UPN) and `oid` inside `id_token_hint`. If your external provider (such as Duo or RSA) indexes users by `sAMAccountName` or email address that differs from Entra UPN, enable username normalization or alias mapping inside the external provider before cutover.',
        },
        {
          title: 'EAM Does Not Automatically Satisfy Built-In `Phishing-Resistant MFA` Strength',
          body: 'Conditional Access policies enforcing `Authentication strength = Phishing-resistant MFA` require Entra-native FIDO2, Windows Hello for Business, or Certificate-Based Authentication (CBA). Do not expect push-based EAM (Duo Push / Okta Verify Push) to pass a Phishing-Resistant MFA admin policy.',
        },
        {
          title: 'Up to 5 External Authentication Methods Per Tenant',
          body: 'Entra enforces a limit of 5 EAM configurations per tenant. Each EAM can target distinct security groups, allowing clean division between business units without exposing irrelevant MFA choices to end users.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'User is prompted for MFA twice (first by Duo/Okta EAM, then again by legacy Custom Control)',
        cause: 'The pilot user is still in scope of both the old Conditional Access Custom Control policy and the new native `Require MFA` policy.',
        fix: 'Add the EAM pilot security group to **Exclude** on the legacy Custom Control Conditional Access policy until full tenant cutover is complete.',
        verify: 'Sign in with a pilot user in an InPrivate session and confirm `Sign-in logs → Conditional Access` shows the legacy Custom Control policy as `Not applied` and native MFA as `Success`.',
      },
      {
        issue: 'EAM callback fails with `AADSTS50012` or `We could not verify your external authentication method`',
        cause: 'The external provider\'s OIDC `Discovery Endpoint` returned an expired JWKS signing key, a mismatched `Client ID` (`aud`), or omitted `mfa` in the `amr` claim.',
        fix: 'Verify the exact `Client ID` and `Discovery Endpoint` URL (`/.well-known/openid-configuration`) in `Authentication methods → Policies → <EAM>`, and confirm the vendor\'s JWKS endpoint is publicly reachable over HTTPS.',
        verify: 'Fetch the Discovery Endpoint via `Invoke-RestMethod` to confirm valid JSON, then re-test sign-in and verify `ResultType == 0` in `SignInLogs`.',
      },
      {
        issue: 'Admin cannot save the new External Authentication Method (`App ID consent required` error)',
        cause: 'Tenant-wide admin consent was not granted for the external vendor\'s multi-tenant Enterprise Application (`openid` and `profile` scopes).',
        fix: 'Click **Request permission** inside the EAM configuration blade as a `Global Administrator` or `Privileged Role Administrator` to grant tenant-wide consent to the vendor App ID.',
        verify: 'Confirm the vendor\'s Service Principal appears under `Enterprise applications` with granted `openid` / `profile` permissions and that the EAM policy saves cleanly.',
      },
      {
        issue: 'External MFA provider returns `User not found` immediately after Entra redirects',
        cause: 'The user\'s Entra UPN passed in `id_token_hint` does not match the username alias stored in Duo, Okta, or RSA.',
        fix: 'Add the user\'s Entra UPN as a username alias in the external provider (or enable directory sync between Entra/AD and the external MFA platform).',
        verify: 'Re-test sign-in and confirm the external MFA challenge renders immediately without manual username re-entry.',
      },
      {
        issue: 'EAM-only users are blocked from signing in with `More information required` asking to enroll Microsoft Authenticator',
        cause: 'The user had zero native MFA methods and the tenant\'s **Registration Campaign** (or `Microsoft managed` nudge) or a `Combined Registration` Conditional Access policy forced native Authenticator enrollment.',
        fix: 'Exclude the EAM user group from `Protection → Authentication methods → Registration campaign` and confirm the user is directly or transitively included in the enabled EAM policy target.',
        verify: 'Test sign-in with an EAM-only account and confirm Entra routes directly to the external provider without showing the Authenticator setup wizard.',
      },
      {
        issue: 'Admin with Duo/Okta EAM receives `AADSTS50076` / `Authentication strength not satisfied` during PIM elevation',
        cause: 'The PIM role or Conditional Access policy requires `Phishing-resistant MFA` Authentication Strength, which EAM cannot satisfy.',
        fix: 'Enroll IT administrators in native FIDO2 security keys or Windows Hello for Business for privileged roles, reserving EAM for standard user MFA.',
        verify: 'Confirm `Sign-in logs → Authentication Details` shows `FIDO2 security key` satisfying `Phishing-resistant MFA` during PIM activation.',
      },
      {
        issue: 'External MFA vendor experiences an outage, locking all targeted users out of Microsoft 365',
        cause: 'Users had no fallback Entra-native MFA method registered and admins were included in the EAM-only target scope.',
        fix: 'Always keep break-glass accounts excluded from MFA CA policies, keep admins on native FIDO2/WHfB, and during a vendor outage temporarily disable the EAM policy or issue Temporary Access Passes (TAP) for critical staff.',
        verify: 'Confirm break-glass and admin accounts authenticate via native FIDO2 without touching the external provider\'s discovery endpoint.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(14d)
| mv-expand AuthDetail = parse_json(AuthenticationDetails)
| where tostring(AuthDetail.authenticationMethod) has "External" or tostring(AuthDetail.authenticationMethodDetail) has_any ("Duo", "Okta", "Ping", "RSA")
| project TimeGenerated, UserPrincipalName, AppDisplayName, ResultType,
    Method = tostring(AuthDetail.authenticationMethod),
    MethodDetail = tostring(AuthDetail.authenticationMethodDetail),
    Succeeded = tostring(AuthDetail.succeeded),
    IpAddress
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Policy.Read.All" -NoWelcome
# Inspect all configured External Authentication Methods (EAM) via Microsoft Graph Beta
$uri = "https://graph.microsoft.com/beta/policies/authenticationMethodsPolicy/authenticationMethodConfigurations"
(Invoke-MgGraphRequest -Method GET -Uri $uri).value |
    Where-Object { $_.'@odata.type' -eq '#microsoft.graph.externalAuthenticationMethodConfiguration' } |
    Select-Object id, displayName, state, appId,
        @{N="ClientId";E={$_.openIdConnectSetting.clientId}},
        @{N="DiscoveryUrl";E={$_.openIdConnectSetting.discoveryUrl}} |
    Format-List`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.AuthenticationMethod" -NoWelcome
# Register a new External Authentication Method (e.g., Duo / Okta / PingID) scoped to a Pilot Group
$body = @{
    "@odata.type"        = "#microsoft.graph.externalAuthenticationMethodConfiguration"
    id                   = "ExternalAuth-Duo-Pilot"
    displayName          = "Duo MFA (EAM)"
    state                = "enabled"
    appId                = "<VENDOR-MULTI-TENANT-APP-ID>"
    openIdConnectSetting = @{
        clientId     = "<VENDOR-OIDC-CLIENT-ID>"
        discoveryUrl = "https://<VENDOR-DOMAIN>/.well-known/openid-configuration"
    }
    includeTargets       = @(
        @{
            targetType = "group"
            id         = "<PILOT-SECURITY-GROUP-OBJECT-ID>"
        }
    )
} | ConvertTo-Json -Depth 6

Invoke-MgGraphRequest -Method POST \`
    -Uri "https://graph.microsoft.com/beta/policies/authenticationMethodsPolicy/authenticationMethodConfigurations" \`
    -Body $body -ContentType "application/json"`,
  },

  // ==================== HYB-05: AD FS / PTA TO PHS STAGED ROLLOUT ====================
  {
    id: 'HYB-05',
    domainId: 'hybrid-sync',
    scenarioTag: '5. AD FS / PTA to PHS Staged Rollout',
    title: 'Migrating Off AD FS or Pass-Through Authentication (PTA) to Cloud Authentication (PHS) Using Staged Rollout',
    subtitle: 'Decommission on-premises AD FS farms and PTA agents safely with zero big-bang domain cutover using group-based Staged Rollout to Password Hash Sync and Seamless SSO',
    oneLiner:
      'Migrates users incrementally from AD FS or PTA to Entra Password Hash Sync via Staged Rollout without a risky domain-wide cutover.',
    theory: [
      {
        heading: 'What Staged Rollout to Cloud Authentication Solves',
        body: 'Operating on-premises **Active Directory Federation Services (AD FS)** farms, Web Application Proxies (WAP), or **Pass-Through Authentication (PTA)** agents creates a high-maintenance single point of failure for every Microsoft 365 and Azure sign-in. AD FS requires certificate lifecycle management, exposed perimeter servers vulnerable to token-signing attacks (Golden SAML), and complex claim rules—while PTA fails if on-premises domain controllers or PTA agent hosts lose connectivity. Historically, switching a federated domain from AD FS to **Password Hash Sync (PHS)** required a risky all-or-nothing domain conversion (`Update-MgDomain -AuthenticationType Managed`) that immediately impacted thousands of users. **Microsoft Entra Staged Rollout** eliminates that big-bang risk by letting identity architects migrate specific security groups to cloud authentication (PHS + Seamless SSO) incrementally before converting the domain.',
      },
      {
        heading: 'How Staged Rollout Works Under the Hood',
        body: 'When Staged Rollout for **Password Hash Sync** is enabled and a security group is added, Microsoft Entra ID writes a per-user routing flag onto every member of that group in the cloud authentication pipeline. During Home Realm Discovery (HRD), when a user enters their UPN at `login.microsoftonline.com`, Entra checks the Staged Rollout membership table **before** consulting the domain\'s `Federated` or `PTA` configuration. If the user is in an active Staged Rollout group, Entra bypasses the AD FS redirect (or PTA agent queue) completely and validates the user\'s SHA-256 salted password hash directly in the cloud via PHS, applying Entra Conditional Access, Smart Lockout, and Identity Protection Leaked Credentials natively. Meanwhile, users not yet in a Staged Rollout group continue authenticating seamlessly through AD FS or PTA.',
      },
      {
        heading: 'Key Concepts: PHS, Seamless SSO, PRT Issuance, and Smart Lockout',
        body: '**Password Hash Sync (PHS)** synchronizes a doubly-hashed, per-user-salted PBKDF2-HMAC-SHA256 representation of the on-premises AD password hash every two minutes via Microsoft Entra Connect Sync or Cloud Sync; plaintext passwords and reversible NT hashes never leave Active Directory. Pairing PHS with **Seamless Single Sign-On (Seamless SSO)** (or **Entra Hybrid Join Primary Refresh Tokens**) preserves silent Kerberos-based corporate sign-in without AD FS Integrated Windows Authentication (IWA). Crucially, moving to PHS enables **Entra Identity Protection `Leaked credentials`** detection (which requires password hashes in the cloud) and **Entra Smart Lockout**, protecting on-premises AD from password-spray lockouts.',
      },
      {
        heading: 'Cross-Service Interactions: AD FS Claim Rules, Conditional Access, and Hybrid Join',
        body: 'Before adding any cohort to Staged Rollout, architects must translate every **AD FS Issuance Authorization Rule** (such as blocking external access, restricting Exchange ActiveSync, or requiring on-premises MFA) into equivalent **Microsoft Entra Conditional Access** policies. Because Staged Rollout users bypass AD FS completely, AD FS access-control policies no longer execute for them. Additionally, **Hybrid Entra Joined Windows devices** obtain their Primary Refresh Token (PRT) directly from Entra via the Windows CloudAP plugin instead of WS-Trust `usernamemixed` endpoints on AD FS—eliminating the need to expose AD FS extranet WS-Trust endpoints once migration finishes.',
      },
      {
        heading: 'Licensing, Quotas, and Technical Prerequisites',
        body: 'Staged Rollout to PHS and Seamless SSO is included in **Microsoft Entra ID Free** (with Entra ID P1/P2 recommended to replace AD FS claim rules using Conditional Access). Staged Rollout supports up to **10 security groups per feature** (maximum **50,000 users per group** and up to **500,000 users** per feature). Dynamic security groups and nested groups are **not** supported—only flat, static security groups containing synced hybrid users. Prerequisites include enabling **Password Hash Sync** in Microsoft Entra Connect (even while the domain is still Federated or PTA) at least 24 hours before piloting so every user has a valid cloud password hash ready.',
      },
      {
        heading: 'Common Misconceptions and Design Guidance',
        body: 'A common misconception is that Staged Rollout automatically converts the domain or lets you leave AD FS running forever. Staged Rollout is strictly a **migration bridge**: once 100% of users (and non-Microsoft relying-party SaaS apps still pointed at AD FS) have been validated on PHS and migrated to Entra Enterprise Apps, you must execute the final domain conversion (`Managed`) and decommission the AD FS farm. Another pitfall is forgetting that **AD FS relying-party apps** (like on-prem SharePoint or third-party SAML apps authenticating directly to `adfs.contoso.com`) are unaffected by Entra Staged Rollout; migrate those apps to Entra Enterprise Apps before powering off AD FS.',
      },
    ],
    examples: [
      {
        title: '12,000-Employee Manufacturing Group Retiring a 6-Server AD FS + WAP Farm with Zero Downtime',
        situation: 'A global manufacturer faced recurring AD FS token-signing certificate outages and could not detect leaked credentials in Entra Identity Protection because PHS was disabled.',
        configuration: '1. Enabled `Password Hash Sync` in Microsoft Entra Connect Sync (keeping AD FS active) and verified 100% hash sync completion via `Invoke-ADSyncDiagnostics`.\n2. Translated 4 AD FS claim rules (extranet lockout, corporate IP bypass, MFA) into Entra Conditional Access policies.\n3. Enabled `Staged rollout → Password hash sync` + `Seamless SSO` for Wave 1 (`grp-PHS-Pilot-IT`, 150 users), Wave 2 (`grp-PHS-Wave2-Corporate`, 4,000 users), and Wave 3 (`grp-PHS-Wave3-Plants`, 7,850 users) over 4 weeks.\n4. Migrated 19 remaining third-party AD FS relying parties to Entra Enterprise Apps, converted `contoso.com` to `Managed`, and retired AD FS.',
        result: 'Zero helpdesk spikes across all 12,000 users, retired 6 Windows Servers and 2 public VIPs, and immediately caught 31 compromised accounts via Identity Protection `Leaked credentials`.',
      },
      {
        title: '3,500-Seat Healthcare Organization Moving Off Pass-Through Authentication (PTA) to PHS for DR Resilience',
        situation: 'A regional datacenter fiber cut took both PTA agent servers offline for 4 hours, halting all Microsoft Teams and Exchange Online logins across 14 clinics.',
        configuration: '1. Enabled `Password Hash Sync` alongside PTA in Entra Connect Sync.\n2. Enabled `Staged rollout → Password hash sync` and migrated clinicians in three 1,200-user waves using static security groups.\n3. Verified `Authentication Processing Details` in Sign-in logs showed `Home Realm Discovery: Managed (Staged Rollout)` and zero PTA agent calls.\n4. Switched Entra Connect sign-in method from `PTA` to `PHS` globally and uninstalled legacy PTA agents.',
        result: 'Clinical cloud authentication became 100% resilient to on-premises WAN and datacenter outages while preserving seamless Kerberos SSO on hospital workstations.',
      },
      {
        title: '4,800-User Financial Services Firm Fixing Stale AD FS Relying Parties Before Domain Cutover',
        situation: 'After 100% of users were successfully in Staged Rollout for M365, turning off AD FS in a test window broke the firm\'s payroll portal and VPN SAML login.',
        configuration: '1. Audited AD FS `Get-AdfsRelyingPartyTrust` and Entra Connect Health AD FS Application Reports to inventory non-M365 relying parties.\n2. Re-pointed the payroll portal and Palo Alto GlobalProtect VPN SAML metadata to Entra Enterprise Applications.\n3. Monitored AD FS Security Event `1200` / `1202` until zero non-M365 token issuances occurred for 14 consecutive days, then executed `Update-MgDomain -AuthenticationType Managed`.',
        result: 'Completed final domain cutover and AD FS server retirement with zero broken third-party SAML applications.',
      },
    ],
    license: 'Entra ID Free (Entra ID P1/P2 recommended for Conditional Access & Leaked Credentials)',
    minRole: 'Hybrid Identity Administrator + Global Administrator (for final domain conversion)',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_Connect_Provisioning/HybridManagementBlade',
    hasSignInAnalyzer: true,
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Password Hash Sync (PHS) Prerequisites Without Changing Domain Federation',
        where: 'Microsoft Entra Connect Sync Server (or Cloud Sync) → Change user sign-in / Optional features',
        screenshots: [
          {
            src: 'screenshots/hyb-phs-architecture.png',
            caption: 'Entra Connect Password Hash Sync architecture showing secure salted SHA-256 hash replication independent of AD FS',
          },
        ],
        clicks: [
          'On your active **Microsoft Entra Connect Sync** server, open the wizard → **Customize synchronization options → Optional features** and check **Password hash synchronization** (leaving User sign-in on `AD FS` or `PTA` for now).',
          'Wait for a full sync cycle and verify in **Entra Connect Health → Sync Services** that Password Hash Sync is **Healthy** and last synced within the past 2 minutes.',
          'Audit all **AD FS Relying Party Trusts** and **Issuance Authorization Rules** and verify equivalent **Entra Conditional Access** policies are enabled before migrating users.',
        ],
        fieldTable: {
          title: 'Cloud Authentication (PHS) vs. AD FS & Pass-Through Authentication (PTA)',
          headers: ['Dimension', 'AD FS (Federated)', 'Pass-Through Auth (PTA)', 'Password Hash Sync (PHS)'],
          rows: [
            ['`On-Premises Outage Impact`', '**Total M365 sign-in outage**', '**Total M365 sign-in outage**', '**None** (Cloud auth continues independently)'],
            ['`Leaked Credentials Detection`', 'Unavailable unless PHS also enabled', 'Unavailable unless PHS also enabled', '**Native** (Entra ID P2)'],
            ['`Infrastructure Footprint`', '4+ Servers (AD FS + WAP + Load Balancers)', '2–3 Windows Agent Servers', '**Zero** auth servers (Sync agent only)'],
            ['`Seamless Corporate SSO`', 'AD FS IWA', 'Entra Seamless SSO / PRT', 'Entra Seamless SSO / Hybrid Join PRT'],
            ['`On-Prem AD Password Policy`', 'Enforced real-time by AD', 'Enforced real-time by AD', 'Enforced on next sync (`ForcePasswordChangeOnLogOn` optional)'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Enable Staged Rollout for PHS & Seamless SSO and Add Pilot Static Security Groups',
        where: 'Entra Admin Center → Identity → Hybrid management → Microsoft Entra Connect → Connect Sync → Enable staged rollout',
        screenshots: [
          {
            src: 'screenshots/hyb-phs-signin-flow.png',
            caption: 'Cloud authentication sign-in flow for Staged Rollout users bypassing AD FS/PTA directly to Entra ID',
          },
          {
            src: 'screenshots/hyb-cloud-sync-pilot-diagram.png',
            caption: 'Phased group-based pilot architecture isolating Wave 1 IT users from remaining federated production cohorts',
          },
        ],
        clicks: [
          'Create a flat, **static** security group (e.g., `grp-StagedRollout-PHS-Wave1`)—do **not** use dynamic or nested groups—and add 10–50 IT pilot users.',
          'Open **Hybrid management → Microsoft Entra Connect → Connect Sync → Enable staged rollout for managed user sign-in**.',
          'Toggle **Password Hash Sync** to **On**, click **Manage groups → + Add groups**, and select `grp-StagedRollout-PHS-Wave1`.',
          'If migrating from AD FS and using domain-joined desktops without Hybrid Join PRTs, also enable **Seamless single sign-on** for the same group (after enabling Seamless SSO in Entra Connect).',
        ],
        fieldTable: {
          title: 'Staged Rollout Hard Limits & Behavioral Constraints',
          headers: ['Constraint', 'Limit / Requirement', 'Operational Impact if Violated'],
          rows: [
            ['`Group Type`', 'Static (`Assigned`) Security Groups only', 'Dynamic groups are rejected; nested group members are **silently ignored**'],
            ['`Max Groups / Users`', 'Up to `10 groups` per feature (`50,000` users/group)', 'Plan wave groups cleanly (e.g., IT Pilot, Wave 2, Wave 3, Final)'],
            ['`Propagation Time`', 'Up to `24 hours` for new group members (typically 5–30 min)', 'Wait for propagation before testing; do not flap group membership'],
            ['`Disabled AD Accounts`', 'Synced via delta sync (every 30 min) rather than real-time AD FS', 'Use Entra Connect `ForcePasswordChangeOnLogOn` & CAE for rapid offboarding'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Validate Pilot Sign-Ins & Migrate Remaining Third-Party AD FS Relying Parties',
        where: 'Entra Admin Center → Monitoring & health → Sign-in logs (and AD FS Management Console)',
        screenshots: [
          {
            src: 'screenshots/hyb-staging-mode-config.png',
            caption: 'Verifying Entra Connect sync health and staging-server readiness before switching domain authentication mode',
          },
        ],
        clicks: [
          'Sign in with a Wave 1 pilot user at `https://portal.office.com` in an InPrivate window: confirm Entra **does not** redirect to `adfs.contoso.com` and accepts the password directly on `login.microsoftonline.com`.',
          'Inspect **Entra Sign-in logs → Additional Details / Authentication Details** to confirm `Password Hash Sync` succeeded (`ResultType = 0`) and Conditional Access policies enforced cleanly.',
          'Inventory and migrate all non-Microsoft 365 SAML/WS-Fed relying parties off AD FS into Entra Enterprise Applications before final cutover.',
        ],
      },
      {
        stepNumber: 4,
        title: 'Convert Domain to Managed Authentication & Decommission AD FS / PTA',
        where: 'Microsoft Graph PowerShell (`Update-MgDomain`) & Entra Connect Sync Wizard',
        screenshots: [
          {
            src: 'screenshots/ms-troubleshoot-signin.png',
            caption: 'Post-cutover Sign-in diagnostics confirming clean Managed cloud authentication across all corporate devices',
          },
        ],
        clicks: [
          'Once all user waves are validated and zero non-M365 relying parties hit AD FS, run `Update-MgDomain -DomainId "contoso.com" -AuthenticationType "Managed"` (or switch Entra Connect Sign-in method from `PTA` to `PHS`).',
          'Remove the temporary Staged Rollout groups and toggle Staged Rollout `Off` after the domain is fully `Managed`.',
          'Leave AD FS servers powered on in passive monitoring mode for 14 days (confirming zero Event `1200` token issuances) before uninstalling AD FS/WAP or PTA agents.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Every Enterprise Still Running AD FS or Pass-Through Authentication (PTA)',
          text: 'Migrating to PHS with Seamless SSO/Hybrid Join removes on-premises authentication single points of failure, cuts server maintenance, and unlocks Identity Protection Leaked Credentials.',
        },
        {
          label: 'Zero-Downtime Phased Migrations',
          text: 'Staged Rollout lets you test VPNs, macOS/iOS mail clients, Hybrid Join PRTs, and Conditional Access on IT staff first before moving the rest of the organization.',
        },
      ],
      exclusions: [
        {
          tag: 'NON-SUPPORTED WORKLOADS',
          color: 'amber',
          item: 'Verify Smart-Card / Certificate-Based AD FS Users & Custom Claim Dependencies First',
          note: 'Users authenticating to AD FS exclusively via smart cards must migrate to **Entra Certificate-Based Authentication (CBA)** or **FIDO2** before entering Staged Rollout, since they have no usable AD password hash.',
        },
      ],
      nuances: [
        {
          title: 'Nested Group Members Are Silently Ignored by Staged Rollout',
          body: 'If you add `grp-All-Finance` to Staged Rollout and it contains nested sub-groups (`grp-Finance-AP`, `grp-Finance-AR`), only **direct** user members of `grp-All-Finance` switch to PHS; nested members remain on AD FS/PTA. Always populate Staged Rollout groups with flat direct user memberships.',
        },
        {
          title: 'Active AD FS / PTA Sessions Persist Until Token Expiry After Adding a User to Staged Rollout',
          body: 'Adding a user to a Staged Rollout group changes future Home Realm Discovery routing, not already-minted refresh tokens. Expect up to 24 hours for full propagation and have pilot users test in a fresh InPrivate session or after signing out.',
        },
        {
          title: 'On-Premises `User must change password at next logon` Requires Explicit Entra Connect Feature Flag',
          body: 'By default, Entra Connect PHS does not sync the AD `pwdLastSet = 0` (`ForcePasswordChangeOnLogOn`) flag. Enable `Set-ADSyncAADCompanyFeature -ForcePasswordChangeOnLogOn $true` on the Entra Connect server before cutover so temporary helpdesk passwords force a cloud password change on first sign-in.',
        },
        {
          title: 'AD FS Extranet Smart Lockout Must Be Replaced by Entra Smart Lockout',
          body: 'Once users authenticate via PHS, on-premises AD FS Extranet Lockout no longer shields them. Tune **Entra Protection → Authentication methods → Password protection → Smart lockout** (`Lockout threshold = 10`, `Duration = 60s`) and deploy **Entra Password Protection DC Agents** to keep bad-password policies unified.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'User added to Staged Rollout PHS group is still redirected to `adfs.contoso.com` during sign-in',
        cause: 'The user is a member via a **nested group** (unsupported), the group is dynamic, or the 24-hour Staged Rollout propagation window has not completed.',
        fix: 'Verify the user is a **direct** member of a static security group listed in Staged Rollout, wait 15–30 minutes (up to 24h), and test in a fresh InPrivate browser window.',
        verify: 'Sign in at `login.microsoftonline.com` and confirm the password box renders directly on the Microsoft page without redirecting to your AD FS URL.',
      },
      {
        issue: 'Staged Rollout user gets `AADSTS50126` (`Invalid username or password`) even though their AD password works on-premises',
        cause: 'Password Hash Sync was not enabled in Entra Connect, the user\'s OU is excluded from PHS, or the user\'s password hash has not synced yet.',
        fix: 'Verify PHS is enabled in Entra Connect (`Get-ADSyncAADCompanyFeature`) and trigger a targeted or full password hash sync (`Start-ADSyncSyncCycle -PolicyType Delta` or `Invoke-ADSyncDiagnostics -PasswordSync`).',
        verify: 'Check Event ID `656` / `657` in the Entra Connect server Application log confirming PHS heartbeat success, then re-test cloud sign-in.',
      },
      {
        issue: 'Hybrid Entra Joined Windows PCs prompt for password repeatedly after moving users to Staged Rollout',
        cause: 'Seamless SSO was not enabled in Entra Connect, or the `https://autologon.microsoftazuread-sso.com` URL is missing from the Windows Intranet Zone GPO (`ZoneMapKey = 1`).',
        fix: 'Enable Seamless SSO in Entra Connect, add `https://autologon.microsoftazuread-sso.com` to Intranet Zone via GPO/Intune, and verify `dsregcmd /status` shows `AzureAdPrt : YES`.',
        verify: 'Run `dsregcmd /status` on a pilot workstation and confirm `AzureAdPrt : YES` and `SSO State` updates without interactive password prompts.',
      },
      {
        issue: 'Legacy or third-party SAML app breaks immediately after running `Update-MgDomain -AuthenticationType Managed`',
        cause: 'An overlooked third-party SAML application was still configured to federate against AD FS or relied on an AD FS custom claim transformation.',
        fix: 'Re-point the affected application\'s SAML SSO configuration to a Microsoft Entra Enterprise Application (or temporarily keep AD FS online solely for non-M365 relying parties while migrating it).',
        verify: 'Test SSO into the third-party app and verify the SAML assertion is issued by `https://sts.windows.net/<tenant-id>/` in `SignInLogs`.',
      },
      {
        issue: 'Smart-card / CBA users on AD FS cannot sign in after being added to Staged Rollout PHS',
        cause: 'Smart-card-only AD accounts (`Smart card is required for interactive logon`) hold random unknown NT password hashes that cannot be typed at the Entra password prompt.',
        fix: 'Remove smart-card-only users from the PHS Staged Rollout group until **Entra Certificate-Based Authentication (CBA)** or **FIDO2** is configured and enabled for them.',
        verify: 'Confirm pilot smart-card users authenticate via Entra CBA (`Sign in with a certificate`) without hitting AD FS.',
      },
      {
        issue: 'User whose AD password was reset by helpdesk (`Must change password at next logon`) can still sign in to M365 with the temporary password without changing it',
        cause: 'The `ForcePasswordChangeOnLogOn` feature flag is disabled by default in Entra Connect PHS.',
        fix: 'Run `Set-ADSyncAADCompanyFeature -ForcePasswordChangeOnLogOn $true` on the Entra Connect Sync server and verify Entra SSPR + Password Writeback are enabled.',
        verify: 'Set `User must change password at next logon` on a test hybrid user, wait 2 minutes for PHS, and confirm Entra forces a password change (`AADSTS50055`) on next login.',
      },
      {
        issue: 'Final domain conversion fails with `Unable to convert domain` or `Active federation settings` error',
        cause: 'The Graph session lacked `Domain.ReadWrite.All` + `Global Administrator`, or the federated domain is currently set as the tenant\'s default domain.',
        fix: 'Temporarily set `<tenant>.onmicrosoft.com` as the default domain if required, reconnect as Global Administrator with `Domain.ReadWrite.All`, and run `Update-MgDomain -DomainId "contoso.com" -AuthenticationType "Managed"`.',
        verify: 'Run `Get-MgDomain -DomainId "contoso.com" | Select-Object Id, AuthenticationType, IsVerified` and confirm `AuthenticationType` is `Managed`.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(14d)
| extend AuthProc = parse_json(AuthenticationProcessingDetails)
| mv-expand Detail = AuthProc
| where tostring(Detail.key) in ("Home Realm Discovery", "Root Key Type", "Domain Hint Source")
    or AuthenticationRequirement != ""
| summarize
    TotalSignIns = count(),
    Failures = countif(ResultType != 0),
    SampleDetail = make_set(strcat(tostring(Detail.key), ":", tostring(Detail.value)), 5)
    by UserPrincipalName, Status = iff(ResultType == 0, "Success", tostring(ResultType))
| order by TotalSignIns desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Domain.Read.All","Directory.Read.All" -NoWelcome
# 1. Check current AuthenticationType (Federated vs. Managed) for all verified custom domains
Get-MgDomain | Where-Object { $_.IsVerified -eq $true } |
    Select-Object Id, AuthenticationType, IsDefault, SupportedServices |
    Format-Table -AutoSize

# 2. Inspect active Staged Rollout policies and assigned groups via Microsoft Graph Beta
(Invoke-MgGraphRequest -Method GET -Uri "https://graph.microsoft.com/beta/policies/featureRolloutPolicies").value |
    Select-Object id, displayName, feature, isEnabled, isAppliedToOrganization |
    Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Directory.ReadWrite.All","Policy.ReadWrite.FeatureRollout" -NoWelcome
# 1. Create or enable Staged Rollout Policy for Password Hash Sync (PHS)
$policy = Invoke-MgGraphRequest -Method POST \`
    -Uri "https://graph.microsoft.com/beta/policies/featureRolloutPolicies" \`
    -ContentType "application/json" \`
    -Body (@{
        displayName             = "StagedRollout-PHS-Migration"
        description             = "Phased migration from AD FS/PTA to Cloud Authentication (PHS)"
        feature                 = "passwordHashSync"
        isEnabled               = $true
        isAppliedToOrganization = $false
    } | ConvertTo-Json)

# 2. Assign a flat, static pilot security group to the Staged Rollout policy
$groupRef = @{ "@odata.id" = "https://graph.microsoft.com/v1.0/directoryObjects/<STATIC-PILOT-GROUP-ID>" } | ConvertTo-Json
Invoke-MgGraphRequest -Method POST \`
    -Uri "https://graph.microsoft.com/beta/policies/featureRolloutPolicies/$($policy.id)/appliesTo/\`$ref" \`
    -ContentType "application/json" -Body $groupRef

# 3. FINAL CUTOVER (Run ONLY after 100% validation & AD FS relying party migration):
# Update-MgDomain -DomainId "contoso.com" -AuthenticationType "Managed"`,
  },

  // ==================== GOV-05: HR-DRIVEN INBOUND PROVISIONING ====================
  {
    id: 'GOV-05',
    domainId: 'governance-jml',
    scenarioTag: '5. HR-Driven Inbound Provisioning',
    title: 'HR-Driven Inbound Provisioning: Workday & SAP SuccessFactors Automated User Creation to AD DS & Entra ID',
    subtitle: 'Automate Joiner-Mover-Leaver identity lifecycles directly from Workday or SAP SuccessFactors into on-premises Active Directory and Microsoft Entra ID with attribute mapping and writeback',
    oneLiner:
      'Automates end-to-end Joiner-Mover-Leaver user provisioning from Workday or SAP SuccessFactors into Active Directory and Entra ID.',
    theory: [
      {
        heading: 'What HR-Driven Inbound Provisioning Solves',
        body: 'In most enterprises, the HR system of record (**Workday**, **SAP SuccessFactors**, or an API-driven HRIS) is the authoritative source for employee hire dates, job titles, departments, manager hierarchies, and termination timestamps. Relying on manual ServiceNow tickets or fragile nightly CSV PowerShell scripts to create Active Directory accounts causes delayed day-one onboarding, misspelled attributes that break dynamic groups, and—most dangerously—orphaned accounts that remain active days after an employee is terminated. **Microsoft Entra HR-Driven Inbound Provisioning** connects Workday or SAP SuccessFactors directly to on-premises **Active Directory Domain Services (AD DS)** or cloud-only **Entra ID**, turning HR events into deterministic, audited identity lifecycle transitions.',
      },
      {
        heading: 'How Inbound Provisioning Works Under the Hood',
        body: 'Entra runs a cloud-managed **Synchronization Engine** (`Enterprise Applications → Provisioning`) on a recurring **40-minute incremental cycle** (plus on-demand provisioning for single-user testing). On each cycle, the Entra provisioning service queries the Workday SOAP Web Services (`Get_Workers`) or SAP SuccessFactors OData v2 API using a scoped HR integration service account, applies configured **Scoping Filters** (e.g., `WorkerType = Regular`, excluding contingent placeholders), and evaluates **Attribute Mapping Expressions** (such as generating unique `sAMAccountName` and `userPrincipalName` values via `SelectUniqueValue()`). For hybrid **Write-to-AD** topologies, Entra dispatches encrypted provisioning payloads over outbound HTTPS to the lightweight **Microsoft Entra Cloud Sync Provisioning Agent** installed on domain-joined Windows servers, which creates, updates, moves OUs, or disables accounts in AD DS—and Entra Connect subsequently syncs those objects into Entra ID.',
      },
      {
        heading: 'Key Concepts: Hybrid AD vs. Cloud-Only Targets, Scoping Filters, and Writeback',
        body: 'Organizations choose between two primary connector templates per HR system: **Workday/SuccessFactors to Active Directory User Provisioning** (for hybrid enterprises where AD DS remains the authority for Kerberos, GPOs, and Exchange hybrid) or **Workday/SuccessFactors to Microsoft Entra ID User Provisioning** (for cloud-native organizations with no on-premises AD). **Pre-hire provisioning** creates disabled or active accounts `N` days before the hire date (`DateDiff("d", Now(), [HireDate]) <= 14`) so IT can ship laptops and assign licenses before day one. **Writeback** connectors (`Workday Writeback` / `SuccessFactors Writeback`) close the loop by writing the newly generated corporate `Email`, `Username`, and `UPN` back into the HR worker profile.',
      },
      {
        heading: 'Cross-Service Interactions: Lifecycle Workflows, Dynamic Groups, and Entitlement Management',
        body: 'HR-Driven Inbound Provisioning is the authoritative upstream fuel for the entire **Entra ID Governance** stack. When Workday or SAP SuccessFactors provisions a new hire with accurate `employeeHireDate`, `department`, `jobTitle`, `costCenter`, and `manager` attributes, **Entra Dynamic Security Groups** and **Entitlement Management Access Packages** automatically assign baseline Microsoft 365 licenses, SharePoint sites, and department SaaS apps without manual IT intervention. Simultaneously, **Entra ID Governance Lifecycle Workflows** trigger automatically on `employeeHireDate` (generating and emailing a Temporary Access Pass to the new hire\'s manager on day minus one) and on `employeeLeaveDateTime` (revoking refresh tokens, removing group memberships, and notifying the manager on the exact termination hour).',
      },
      {
        heading: 'Licensing, Quotas, and Security Boundaries',
        body: 'Inbound provisioning from Workday, SAP SuccessFactors, or API-driven HR endpoints requires **Microsoft Entra ID P1 or P2** (with **Microsoft Entra ID Governance** required if chaining automated Lifecycle Workflows and Access Packages). The on-premises **Entra Cloud Sync Provisioning Agent** requires Windows Server 2016 or later, outbound HTTPS port `443` only (no inbound firewall holes), and a **Group Managed Service Account (gMSA)** (`provAgentgMSA`) granted delegated OU permissions in Active Directory (never Domain Admin). Entra enforces an **Accidental Deletion Prevention** threshold (default `500` disables/deletes per cycle) to stop a malformed HR report from mass-disabling the entire workforce.',
      },
      {
        heading: 'Common Misconceptions and Design Guidance',
        body: 'A common mistake is granting the on-premises provisioning agent gMSA `Domain Admins` privileges instead of delegating least-privilege `Create/Delete/Write User Objects` and `Reset Password` rights strictly on target employee OUs (explicitly excluding Tier-0 Admin and Service Account OUs). Another frequent pitfall is failing to match existing employees before turning scheduled provisioning `On`: always complete an **employeeID / workerId backfill** into Active Directory (`employeeID` or `employeeNumber`) and validate `Matching Precedence = 1` on `employeeID` using **Provision on demand** across representative test users before enabling full scheduled sync—otherwise Entra will fail to correlate existing staff and create duplicate Active Directory accounts.',
      },
    ],
    examples: [
      {
        title: '9,500-Employee Global Tech Firm Automating Workday-to-AD Joiner/Mover/Leaver + Writeback',
        situation: 'Manual IT onboarding tickets took an average of 4.5 days after Workday hire entry, and 18% of terminated contractors retained active AD and Entra accounts past their final day.',
        configuration: '1. Deployed two HA **Entra Cloud Sync Provisioning Agents** on dedicated Windows Server 2022 hosts with delegated OU rights on `OU=Employees,DC=corp,DC=contoso,DC=com`.\n2. Backfilled `employeeID` across all 9,500 existing AD users and configured `Workday to Active Directory User Provisioning` matching on `WorkerID -> employeeID`.\n3. Configured pre-hire creation (`14 days` prior to hire), `SelectUniqueValue()` UPN/sAMAccountName generation, and `AccountDisabled = Switch([Active], , "0", "True", "1", "False")`.\n4. Deployed `Workday Writeback` to write generated corporate `mail` and `userPrincipalName` back to Workday within 40 minutes.',
        result: 'New-hire account creation time dropped from 4.5 days to under 40 minutes, 100% of Workday terminations disabled AD + Entra accounts within 70 minutes, and writeback eliminated manual HR email updates.',
      },
      {
        title: '3,200-Seat Retail Group Connecting SAP SuccessFactors to Cloud-Only Entra ID + Lifecycle Workflows',
        situation: 'A cloud-first retail chain had no on-premises Active Directory for store associates and needed day-one Teams/Shift access plus instant same-hour termination revocation.',
        configuration: '1. Configured `SuccessFactors to Microsoft Entra ID User Provisioning` with OData API credentials and scoping filter `personIdExternal IS NOT NULL`.\n2. Mapped `startDate` to `employeeHireDate` and `endDate` to `employeeLeaveDateTime`.\n3. Created Joiner Lifecycle Workflow (`1 day before employeeHireDate`: generate TAP and email manager) and Leaver Workflow (`0 days after employeeLeaveDateTime`: disable account + revoke refresh tokens + remove all groups).',
        result: 'Eliminated 1,400 annual manual store-associate onboarding/offboarding tickets and achieved sub-hour leaver session termination.',
      },
      {
        title: '5,400-User Healthcare System Preventing Mass Disables After an HR Integration Filter Glitch',
        situation: 'An HR consultant modified a Workday security group in production, causing `Get_Workers` to temporarily return 0 active workers for an entire hospital division.',
        configuration: '1. Enabled **Accidental Deletion Prevention** (`Threshold = 150` disables/deletes) on the Workday-to-AD provisioning app.\n2. Configured email alert notifications to the IAM on-call DL whenever provisioning entered **Quarantine**.\n3. Restored the Workday Integration System Security Group (ISSG) permissions, validated with `Provision on demand` on 3 sample users, and clicked `Restart provisioning`.',
        result: 'Accidental Deletion Prevention tripped immediately and quarantined the job before a single clinician account was disabled in Active Directory.',
      },
    ],
    license: 'Entra ID P1 / P2 (Entra ID Governance for Lifecycle Workflows)',
    minRole: 'Application Administrator + Hybrid Identity Administrator (and AD OU Delegate)',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/StartboardApplicationsMenuBlade/~/AppAppsPreview',
    hasSignInAnalyzer: false,
    steps: [
      {
        stepNumber: 1,
        title: 'Deploy HA Provisioning Agents & Add the Workday / SuccessFactors Connector',
        where: 'Entra Admin Center → Identity → Applications → Enterprise applications → + New application',
        screenshots: [
          {
            src: 'screenshots/app-ent-apps-list.png',
            caption: 'Enterprise Applications gallery hosting official Workday and SAP SuccessFactors to AD DS / Entra ID provisioning apps',
          },
        ],
        clicks: [
          'For **Hybrid AD DS** targets, install at least **two** **Microsoft Entra Cloud Sync Provisioning Agents** on domain-joined servers (outbound HTTPS `443` only) and delegate least-privilege `Create/Delete/Write User` permissions to `provAgentgMSA` strictly on employee OUs.',
          'In **Enterprise applications → + New application**, add **Workday to Active Directory User Provisioning** (or **SAP SuccessFactors to Active Directory / Entra ID User Provisioning**).',
          'Open **Provisioning → Admin Credentials**, enter the scoped HR Integration System User (`ISU` / OData API user) credentials and Tenant URL, select the target AD domain, and click **Test Connection**.',
        ],
        fieldTable: {
          title: 'Workday & SAP SuccessFactors Provisioning Topology Selection',
          headers: ['Target Architecture', 'Enterprise App Template', 'On-Prem Agent Required?', 'Downstream Sync Behavior'],
          rows: [
            ['`Hybrid AD DS + Entra ID`', '`Workday / SuccessFactors to Active Directory`', '**Yes** (Entra Cloud Sync Provisioning Agent)', 'Creates/updates AD DS user → Entra Connect syncs to Entra ID'],
            ['`Cloud-Only Entra ID`', '`Workday / SuccessFactors to Microsoft Entra ID`', '**No** (Cloud-to-Cloud direct)', 'Creates/updates cloud Entra user directly; supports native TAP'],
            ['`Custom / Non-Native HRIS`', '`API-Driven Inbound Provisioning` (SCIM Bulk)', 'Yes for AD DS; No for Cloud-Only', 'Accepts custom JSON/SCIM `/bulkUpload` from any HRIS or middleware'],
            ['`Closed-Loop Email Sync`', '`Workday / SuccessFactors Writeback`', '**No** (Cloud-to-HR API)', 'Writes corporate `mail` and `UPN` back into HR worker profile'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Configure Matching Precedence, Scoping Filters, and Attribute Expressions',
        where: 'Enterprise App → Provisioning → Mappings → Provision Workday/SuccessFactors Users',
        screenshots: [
          {
            src: 'screenshots/scen-scim_cfg-1.png',
            caption: 'Configuring HR-to-AD provisioning connection credentials, scoping filters, and accidental deletion thresholds',
          },
          {
            src: 'screenshots/scen-scim-1.png',
            caption: 'Authoring deterministic attribute mappings including employeeID matching precedence and SelectUniqueValue UPN generation',
          },
        ],
        clicks: [
          'Verify **Matching precedence = 1** is set on `WorkerID` (Workday) or `personIdExternal` (SuccessFactors) mapped to AD `employeeID`—and confirm existing AD accounts have `employeeID` backfilled before starting sync.',
          'Configure **Source Object Scope** filters to exclude test records or future hires beyond your pre-hire window (e.g., `Active equals True` or `DaysUntilHire <= 14`).',
          'Use `SelectUniqueValue()` for `userPrincipalName`, `sAMAccountName`, and `cn` to prevent naming collisions for employees with identical names, and map `parentDistinguishedName` dynamically by country or business unit.',
          'Enable **Settings → Prevent accidental deletion** and set an appropriate safety threshold (e.g., `100` to `250` objects per cycle) plus an IAM alert email address.',
        ],
        fieldTable: {
          title: 'Essential HR-to-AD / Entra Attribute Mapping Expressions',
          headers: ['Target Attribute', 'Recommended Mapping Expression', 'Purpose'],
          rows: [
            ['`employeeID` (Match Key)', '`[WorkerID]` / `[personIdExternal]`', 'Immutable matching anchor preventing duplicate accounts on name change'],
            ['`userPrincipalName`', '`SelectUniqueValue(Join("@", NormalizeDiacritics(Join(".", [FirstName], [LastName])), "contoso.com"), ...)`', 'Generates collision-free, ASCII-normalized corporate UPNs'],
            ['`sAMAccountName`', '`SelectUniqueValue(Left(NormalizeDiacritics(Join("", Left([FirstName], 1), [LastName])), 20), ...)`', 'Enforces AD 20-character limit without special-character failures'],
            ['`accountDisabled`', '`Switch([Active], , "0", "True", "1", "False")`', 'Automatically disables AD/Entra account on HR termination date'],
            ['`employeeHireDate` / `LeaveDateTime`', '`FormatDateTime([HireDate], ...)` / `[TerminationDate]`', 'Drives automated Entra Lifecycle Workflows for day-one & leaver actions'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Chain Entra ID Governance Lifecycle Workflows for Day-One & Leaver Automation',
        where: 'Entra Admin Center → Identity Governance → Lifecycle workflows → Workflows',
        screenshots: [
          {
            src: 'screenshots/gov-lcw-templates.png',
            caption: 'Selecting Joiner and Real-Time Leaver Lifecycle Workflow templates triggered by HR-provisioned hire and leave dates',
          },
          {
            src: 'screenshots/gov-lcw-scope-filter.png',
            caption: 'Scoping Lifecycle Workflows to HR-provisioned employee cohorts using department and employeeType filters',
          },
        ],
        clicks: [
          'Create a **Joiner** Lifecycle Workflow triggered `1 day before employeeHireDate` that generates a time-bound **Temporary Access Pass (TAP)** and emails it to the new hire\'s `manager`.',
          'Create a **Real-Time Leaver** Lifecycle Workflow triggered on `employeeLeaveDateTime` to immediately **Disable user account**, **Revoke all refresh tokens**, and **Remove user from all groups**.',
        ],
      },
      {
        stepNumber: 4,
        title: 'Validate with Provision on Demand, Enable Sync & Monitor Provisioning Logs',
        where: 'Enterprise App → Provisioning → Provision on demand / Provisioning logs',
        screenshots: [
          {
            src: 'screenshots/aud-log-tabs.png',
            caption: 'Auditing HR-driven Create, Update, and Disable events inside Entra Provisioning Logs and Audit Logs',
          },
          {
            src: 'screenshots/gov-lcw-tasks-offboard.png',
            caption: 'Verifying automated Leaver workflow task execution following an HR termination sync event',
          },
        ],
        clicks: [
          'Before turning **Provisioning Status = On**, run **Provision on demand** against 5 test worker IDs (1 new hire, 1 existing employee update, 1 name change, 1 department mover, 1 leaver) and inspect every evaluated attribute transformation.',
          'Switch **Provisioning Status** to **On**, monitor the initial cycle in **Provisioning logs** (`AADProvisioningLogs`), and verify zero `Skipped` or `Failure` spikes before enabling **Writeback**.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Any Organization Using Workday, SAP SuccessFactors, or Modern HRIS (> 250 Employees)',
          text: 'Eliminates manual JML ticketing, enforces deterministic attribute hygiene for Dynamic Groups, and guarantees timely termination disabling.',
        },
        {
          label: 'Audit & SOX / ISO 27001 Leaver Compliance',
          text: 'Provides an unbroken, timestamped audit chain (`AADProvisioningLogs`) proving every termination in HR disabled the AD and Entra identity automatically.',
        },
      ],
      exclusions: [
        {
          tag: 'OUT-OF-SCOPE IDENTITIES',
          color: 'emerald',
          item: 'Exclude Break-Glass, Service Accounts & Privileged Admin OUs from HR Agent Delegation',
          note: 'Never delegate provisioning agent gMSA write permissions to Tier-0 Admin OUs or Service Account OUs; HR feeds should govern standard human employee OUs only.',
        },
      ],
      nuances: [
        {
          title: 'Manager Reference (`manager` Attribute) Fails on Initial Cycle If Manager Is Not Yet Synced',
          body: 'When provisioning a new hire whose manager is not yet matched in AD/Entra, the user creation succeeds while the `manager` attribute update is skipped on cycle 1 and automatically populated on the next 40-minute incremental cycle once the manager record is resolved.',
        },
        {
          title: 'Workday Effective-Dated Future Terminations vs. Immediate Involuntary Terminations',
          body: 'Workday `Get_Workers` returns future-dated terminations as `Active = 1` until midnight in the worker\'s time zone. For immediate involuntary terminations (walk-outs), HR must enter a same-day termination and IT can trigger **Provision on demand** on that single `WorkerID` to disable AD within 60 seconds rather than waiting for the 40-minute cycle.',
        },
        {
          title: 'AD Password Complexity Requirements Apply to Newly Provisioned Accounts',
          body: 'Entra generates a random complex initial password for new AD accounts, but if your domain enforces fine-grained password policies (length > 24 or custom filter DLLs), new-hire creation can fail with `PasswordDoesNotMeetComplexityRequirements`. Test with `Provision on demand` against your target OU first.',
        },
        {
          title: 'Moving Users Between AD OUs (`parentDistinguishedName`) Requires Delete/Create Permissions on Both Source and Destination OUs',
          body: 'If your mapping dynamically moves users between regional OUs when their Workday `Location` changes, `provAgentgMSA` must hold `Delete User` on the source OU and `Create User` on the destination OU—otherwise movers fail with `InsufficientAccessRights`.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Existing employees get duplicate AD accounts created during initial Workday/SuccessFactors sync',
        cause: 'Existing AD accounts did not have `employeeID` populated, so the `WorkerID -> employeeID` matching lookup returned no match and Entra executed a `Create` action.',
        fix: 'Pause provisioning immediately, backfill `employeeID` across all existing AD users from an HR export, verify matching using **Provision on demand** on 5 existing users, and resume sync.',
        verify: 'Confirm `Provision on demand` shows `Action: Update` (not `Create`) with `Match found` on `employeeID` before re-enabling scheduled sync.',
      },
      {
        issue: 'Provisioning job enters `Quarantine` with `AccidentalDeletionThresholdExceeded`',
        cause: 'A Workday ISSG permission change, expired HR API password, or overly restrictive scoping filter caused the number of pending disables to exceed the Accidental Deletion threshold.',
        fix: 'Inspect the HR integration user permissions and scoping filters, validate that `Get_Workers` returns the expected active worker count, and click **Restart provisioning** after fixing the root cause.',
        verify: 'Confirm `Provisioning → Current cycle status` returns to `Healthy` and `AADProvisioningLogs` shows normal incremental updates without mass disables.',
      },
      {
        issue: 'New hire creation in AD DS fails with `HybridSynchronizationActiveDirectoryInvalidCredentials` or `InsufficientAccessRights`',
        cause: 'The `provAgentgMSA` account lacks delegated `Create/Write User Objects` permissions on the target `parentDistinguishedName` OU, or the target OU path contains a typo.',
        fix: 'Run `Active Directory Users and Computers → Delegate Control` on the target employee OU granting `provAgentgMSA` Create/Delete/Manage User accounts and Reset Password rights, and verify the exact OU Distinguished Name.',
        verify: 'Re-run **Provision on demand** for the failed `WorkerID` and confirm `Result = Success` with the new AD account visible in the target OU.',
      },
      {
        issue: '`sAMAccountName` or `userPrincipalName` creation fails with `AttributeValueNotUnique` or invalid characters',
        cause: 'Two employees share the same name or an international name contains diacritics/hyphens exceeding the 20-character `sAMAccountName` limit.',
        fix: 'Wrap the mapping in `SelectUniqueValue()` combined with `NormalizeDiacritics()`, `Replace()` (stripping apostrophes/spaces), and `Left(..., 20)` for `sAMAccountName`.',
        verify: 'Test a colliding and accented worker name in **Provision on demand** and confirm Entra automatically appends a numeric suffix (`jsmith2`) cleanly.',
      },
      {
        issue: 'Terminated employee\'s AD account is disabled by Workday, but their cloud M365 session stays active for 30+ minutes',
        cause: 'Entra Connect Sync runs on a 30-minute delta schedule between AD DS and Entra ID, delaying cloud `AccountEnabled = false` and CAE revocation.',
        fix: 'For urgent involuntary terminations, trigger **Provision on demand** on the Workday app, then trigger `Start-ADSyncSyncCycle -PolicyType Delta` (or pair with a real-time Entra Lifecycle Workflow revoking refresh tokens immediately).',
        verify: 'Confirm `AccountEnabled = False` in Entra and `Revoke-MgUserSignInSession` / CAE revocation recorded in `AuditLogs` within 3 minutes.',
      },
      {
        issue: 'Workday or SuccessFactors `Test Connection` fails with `401 Unauthorized` or `InvalidTenantUrl`',
        cause: 'The Workday Integration System User (ISU) password expired, the ISU was not exempted from Workday password expiration/MFA, or the Web Services URL omitted the tenant alias.',
        fix: 'Reset the ISU password in Workday/SuccessFactors, add the ISU to the HR authentication policy exempting service accounts from interactive MFA, and update `Admin Credentials` in Entra.',
        verify: 'Click **Test Connection** in `Provisioning → Admin Credentials` and confirm the green `The supplied credentials are authorized to enable provisioning` banner.',
      },
      {
        issue: 'Workday Writeback fails to update corporate email with `PermissionDenied` on `Change_Work_Contact_Information`',
        cause: 'The Workday Integration System Security Group (ISSG) has read permissions on `Worker Data: Public Worker Reports` but is missing `Modify` permissions on `Maintain Contact Information` business process.',
        fix: 'Grant `Modify` permissions on `Work Contact Information` and activate pending security policy changes (`Activate Pending Security Policy Changes` task) in Workday.',
        verify: 'Run **Provision on demand** in the `Workday Writeback` enterprise app for a test user and confirm the email address populates in their Workday profile.',
      },
    ],
    diagnosticKql: `AADProvisioningLogs
| where TimeGenerated > ago(14d)
| where SourceSystem in ("Workday", "SuccessFactors", "API")
| extend StatusResult = tostring(ProvisioningStatusInfo.status)
| extend ErrorCode = tostring(ProvisioningStatusInfo.errorInformation.errorCode)
| extend ErrorReason = tostring(ProvisioningStatusInfo.errorInformation.reason)
| summarize
    TotalEvents = count(),
    Succeeded = countif(StatusResult == "success"),
    Failed = countif(StatusResult == "failure"),
    Skipped = countif(StatusResult == "skipped")
    by SourceSystem, TargetSystem, ProvisioningAction, ErrorCode, ErrorReason
| order by Failed desc, TotalEvents desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Synchronization.Read.All","AuditLog.Read.All" -NoWelcome
# 1. Inspect HR Inbound Provisioning Service Principals & Current Job Health / Quarantine Status
Get-MgServicePrincipal -Filter "startswith(displayName,'Workday') or startswith(displayName,'SuccessFactors')" |
    ForEach-Object {
        $sp = $_
        $jobs = Get-MgServicePrincipalSynchronizationJob -ServicePrincipalId $sp.Id -ErrorAction SilentlyContinue
        foreach ($job in $jobs) {
            [PSCustomObject]@{
                AppName          = $sp.DisplayName
                JobId            = $job.Id
                ScheduleState    = $job.Schedule.State
                QuarantineReason = $job.Status.Quarantine.Reason
                LastExecution    = $job.Status.LastExecution.TimeEnded
            }
        }
    } | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Synchronization.ReadWrite.All" -NoWelcome
# Trigger an immediate On-Demand Provisioning sync for ONE urgent Workday/SuccessFactors WorkerID (e.g., involuntary leaver)
$spId     = "<WORKDAY-OR-SUCCESSFACTORS-SERVICE-PRINCIPAL-ID>"
$jobId    = "<SYNCHRONIZATION-JOB-ID>"
$workerId = "<HR-WORKER-ID>"

$body = @{
    parameters = @(
        @{
            ruleId   = "<PROVISIONING-RULE-ID>"
            subjects = @(
                @{
                    objectId       = $workerId
                    objectTypeName = "Worker"
                }
            )
        }
    )
} | ConvertTo-Json -Depth 6

Invoke-MgGraphRequest -Method POST \`
    -Uri "https://graph.microsoft.com/v1.0/servicePrincipals/$spId/synchronization/jobs/$jobId/provisionOnDemand" \`
    -Body $body -ContentType "application/json"`,
  },
];
