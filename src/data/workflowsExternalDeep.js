export const EXTERNAL_DEEP_WORKFLOWS = [
  {
    id: 'EXT-01',
    domainId: 'external-b2b',
    scenarioTag: '1. Guest Directory & Invite Lockdown',
    title: 'B2B Guest Directory Restrictions, Invite Roles & Domain Allowlists',
    subtitle: 'Block guests from dumping your employee org chart, restrict who invites & enforce domain allowlists',
    oneLiner:
      'Locks guest directory visibility to Most Restrictive (`2af84b1e...`), delegates invites to `Guest Inviter`, and enforces partner domain allowlists.',
    license: 'Entra ID Free / P1',
    minRole: 'Security Administrator / User Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/UsersManagementMenuBlade/~/UserSettings',
    steps: [
      {
        stepNumber: 1,
        title: 'Set Guest User Access to Most Restrictive (Block Directory Enumeration)',
        where: 'External Identities → External collaboration settings → Guest user access',
        screenshots: [
          {
            src: 'screenshots/ext-guest-user-access.png',
            caption: 'Selecting the 3rd option: Guest user access is restricted to properties and memberships of their own directory objects',
          },
        ],
        clicks: [
          '**Open Collaboration Settings:** Navigate to `External Identities → External collaboration settings`.',
          '**Select 3rd Radio Option:** Pick `Guest user access is restricted to properties and memberships of their own directory objects (most restrictive)` (`2af84b1e-02c8-42b7-82bc-daa82404023b`).',
          '**Close Default Enumeration Leak:** Microsoft\'s middle default (`10dae51f...`) allows any invited vendor to query Graph/PowerShell and dump your full employee org chart, UPNs, and security group names.',
        ],
        fieldTable: {
          title: 'Entra ID Guest User Access Permission Levels (`AuthorizationPolicy.GuestUserRoleId`)',
          headers: ['Portal Option', 'Role Template GUID', 'What an External Guest Can Enumerate via Graph / Portal'],
          rows: [
            ['Same access as members (most inclusive)', '`a0b1b346-4d3e-4e8b-98f8-753987be4970`', '**NEVER USE:** Full member directory read, app enumeration & group creation'],
            ['Limited access (Microsoft Default)', '`10dae51f-b6af-4016-8d66-8c2a99b929b3`', '**HIGH RISK:** Enumerates all employee UPNs, job titles, managers & security groups'],
            ['Restricted to own directory objects (CIS L1)', '`2af84b1e-02c8-42b7-82bc-daa82404023b`', '**RECOMMENDED:** Reads only their own profile + teammates inside shared M365 Teams'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Restrict B2B Invitations to Vetted `Guest Inviter` Role Holders',
        where: 'External collaboration settings → Guest invite settings',
        screenshots: [
          {
            src: 'screenshots/ext-guest-invite-settings.png',
            caption: 'Restricting B2B guest invitations to admins and users in the Guest Inviter role',
          },
        ],
        clicks: [
          '**Block Unvetted Employee Invites:** Select `Only users assigned to specific admin roles can invite guest users` (`adminsAndGuestInviters`).',
          '**Delegate `Guest Inviter` Cleanly:** Assign the built-in `Guest Inviter` role via an **Access Package** or **PIM for Groups** (`SG-Role-GuestInviters`) strictly to trained Project Managers and SharePoint Site Owners.',
          '**Disable Open Self-Sign-Up:** Set `Enable guest self-service sign up via user flows` = `No` unless running a governed external B2B portal.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Enforce Partner Domain Restrictions (Allowlist vs. Denylist)',
        where: 'External collaboration settings → Collaboration restrictions',
        screenshots: [
          {
            src: 'screenshots/ext-collab-restrictions.png',
            caption: 'Allowing invitations ONLY to vetted partner domains (or blocking high-risk consumer/competitor domains)',
          },
        ],
        clicks: [
          '**Regulated / High-Security Tenants:** Choose `Allow invitations only to the specified domains (most restrictive)` and add onboarded partner domains after Vendor Risk sign-off.',
          '**Broad Collaboration Tenants:** Choose `Deny invitations to the specified domains` to block direct competitors and disposable webmail providers (`mailinator.com`, etc.).',
          '**Respect Policy Hierarchy:** SharePoint Online and Teams per-site domain lists can only be **more restrictive**—never more permissive—than Entra\'s tenant-level list.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'CIS Microsoft 365 Foundations Benchmark Level 1 (5.1.6.1 & 5.1.6.2)',
          text: 'Mandatory baseline for every tenant using Teams, SharePoint Online, or OneDrive external sharing.',
        },
      ],
      exclusions: [
        {
          tag: 'TEAMS UX REALITY',
          color: 'sky',
          item: 'Shared Team Collaboration Still Works Under `Most Restrictive` (`2af84b1e...`)',
          note: 'Guests already added to a Microsoft Team can still view and `@mention` fellow members of that Team—they just cannot search wildcard letters in Teams to look up executives outside their Team.',
        },
      ],
      nuances: [
        {
          title: 'Email One-Time Passcode (OTP) Guests Still Require Your Tenant\'s MFA CA Policy',
          body: 'Partners without Entra ID or a Microsoft Account (e.g. Google Workspace or custom mail servers) authenticate via **Email One-Time Passcode** (`30-minute` code). Email OTP only proves inbox ownership (`single-factor`)—pair it with a Conditional Access policy targeting `All guest and external users → Require MFA` so OTP guests enroll Microsoft Authenticator once in your tenant.',
        },
        {
          title: 'Keep `External user leave settings = Yes` for GDPR Compliance',
          body: 'Leave `Allow external users to remove themselves from your organization` = `Yes` so external contractors can self-delete their B2B shadow profile cleanly at `myaccount.microsoft.com/organizations`.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'SharePoint owner sees `Sharing failed: Your organization policies don\'t allow you to share with these users`',
        cause: 'Either the owner lacks the `Guest Inviter` role, or the recipient domain is missing from `Collaboration restrictions`.',
        fix: 'Add the owner to `SG-Role-GuestInviters` (or add the vetted partner domain under `External collaboration settings → Collaboration restrictions`).',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName == "Invite external user"
| extend Inviter = tostring(InitiatedBy.user.userPrincipalName),
         InvitedEmail = tostring(TargetResources[0].displayName)
| extend PartnerDomain = tostring(split(InvitedEmail, "@")[1])
| summarize Invites=count() by PartnerDomain, Inviter, Result
| order by Invites desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Policy.Read.All" -NoWelcome
# Audit current Guest Directory Role GUID (Target: 2af84b1e-02c8-42b7-82bc-daa82404023b) & Invite Restriction
Get-MgPolicyAuthorizationPolicy |
  Select-Object GuestUserRoleId, AllowInvitesFrom, AllowedToSignUpEmailBasedSubscriptions`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.Authorization" -NoWelcome
# Enforce Most Restrictive Guest Access (2af84b1e...) & Restrict Invitations to Admins + Guest Inviters
Update-MgPolicyAuthorizationPolicy -GuestUserRoleId "2af84b1e-02c8-42b7-82bc-daa82404023b" -AllowInvitesFrom "adminsAndGuestInviters"`,
  },

  {
    id: 'EXT-02',
    domainId: 'external-b2b',
    scenarioTag: '2. Inbound MFA Trust, Shared Channels & TRv2',
    title: 'Cross-Tenant Access: Inbound MFA Trust, Shared Channels & Outbound Tenant Restrictions',
    subtitle: 'Accept partner MFA, govern Teams Shared Channels (B2B Direct Connect) & stop rogue-tenant exfiltration',
    oneLiner:
      'Accepts partner home-tenant MFA claims, governs Teams Shared Channels per vetted partner, and blocks rogue-tenant exfiltration via TRv2.',
    license: 'Entra ID P1 / P2',
    minRole: 'Security Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/CompanyRelationshipsMenuBlade/~/CrossTenantAccessSettings',
    steps: [
      {
        stepNumber: 1,
        title: 'Trust Inbound MFA From Entra Tenants (Keep Default Device Trust OFF!)',
        where: 'External Identities → Cross-tenant access settings → Default settings → Inbound access → Trust settings',
        screenshots: [
          {
            src: 'screenshots/ext-xtap-defaults.png',
            caption: 'Cross-tenant access Default settings governing Inbound & Outbound B2B Collaboration and B2B Direct Connect',
          },
          {
            src: 'screenshots/ext-xtap-edit.png',
            caption: 'Checking "Trust multifactor authentication from Microsoft Entra tenants" while leaving Device Trust OFF by default',
          },
        ],
        clicks: [
          '**Accept Home-Tenant MFA Claims:** Open `Cross-tenant access settings → Default settings → Edit inbound access → Trust settings` and check `Trust multifactor authentication from Microsoft Entra tenants`.',
          '**Eliminate Double-Authenticator Friction:** Entra now honors `amr: ["mfa"]` from the guest\'s home Entra tenant instead of forcing a second Authenticator enrollment in yours.',
          '**NEVER Enable Default Device Trust:** Leave `Trust compliant devices` and `Trust Microsoft Entra hybrid joined devices` **UNCHECKED** on Default settings—enable Device Trust only per-org for M&A sister tenants.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Enable B2B Direct Connect (Teams Shared Channels) Per Vetted Partner Only',
        where: 'Cross-tenant access settings → Organizational settings → + Add organization → B2B direct connect',
        screenshots: [
          {
            src: 'screenshots/ext-xtap-add-org.png',
            caption: 'Adding a specific partner organization by Tenant ID or domain to customize B2B Direct Connect',
          },
          {
            src: 'screenshots/scen-b2b_direct-2.png',
            caption: 'Mutual two-way handshake: BOTH your tenant (Inbound) and Partner tenant (Outbound) must allow B2B Direct Connect',
          },
        ],
        clicks: [
          '**Keep Default Direct Connect Blocked:** Confirm `Default settings → B2B direct connect` remains **Blocked** both Inbound and Outbound.',
          '**Add Named Partner Override:** Click `Organizational settings → + Add organization`, enter the partner\'s domain or Tenant GUID, and open `Inbound access → B2B direct connect`.',
          '**Complete Mutual Handshake:** Set `Customize settings → Allow access` for scoped partner users/groups + `Office 365 SharePoint Online` / `Teams`, and verify the partner admin allows **Outbound** B2B Direct Connect to your Tenant GUID.',
        ],
        fieldTable: {
          title: 'Cross-Tenant Access Architecture Matrix: B2B Collaboration vs. Direct Connect vs. TRv2',
          headers: ['Cross-Tenant Pillar', 'Creates `#EXT#` Guest in Directory?', 'Enterprise Governance Baseline'],
          rows: [
            ['**B2B Collaboration** (Standard Guests)', '**Yes** (`userType = Guest`)', 'Inbound MFA Trust = `On` | Default Device Trust = `Off` | Enforce Guest MFA CA'],
            ['**B2B Direct Connect** (Teams Shared Channels)', '**No!** (Zero local `#EXT#` user object)', 'Default = `Blocked` | Enable per-partner mutual Inbound/Outbound override only'],
            ['**Tenant Restrictions v2 (TRv2)** (Outbound)', 'N/A (Governs corporate PC egress)', 'Blocks employees on corporate endpoints from signing into unauthorized external M365 tenants'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Stop Insider Exfiltration via Outbound Tenant Restrictions v2 (TRv2)',
        where: 'Cross-tenant access settings → Default settings → Tenant restrictions (v2) + Intune / GPO / GSA',
        screenshots: [
          {
            src: 'screenshots/scen-b2b_direct-3.png',
            caption: 'Governing cross-tenant token acquisition across B2B Collaboration, Direct Connect & Universal Tenant Restrictions',
          },
        ],
        clicks: [
          '**Close Personal-Tenant Exfiltration:** Without TRv2, an insider on a corporate laptop can log into their own rogue `attacker.onmicrosoft.com` tenant in Edge and upload confidential files.',
          '**Configure TRv2 Policy:** Under `Default settings → Tenant restrictions`, block external tenants by default while allowing your home tenant + approved partner orgs.',
          '**Push OS/Browser Enforcement:** Deliver the TRv2 Tenant ID + Policy GUID via **Intune / GPO Universal TRv2** (Windows WAM Token Broker + Edge) or **Global Secure Access**.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Mandatory Pair With Guest Conditional Access MFA',
          text: 'Combine Inbound MFA Trust with `CA-Guest-RequireMFA` targeting `All guest and external users` (excluding Break-Glass). Entra guests satisfy MFA via home-tenant claims; non-Entra OTP guests enroll Authenticator once.',
        },
      ],
      exclusions: [
        {
          tag: 'SMS MFA TRUST CAVEAT',
          color: 'rose',
          item: 'Basic `Require MFA` Accepts Weak Partner SMS If Inbound MFA Trust Is Enabled',
          note: 'For sensitive M&A or regulated data rooms, require Conditional Access **Authentication Strength → Phishing-resistant MFA** for guests—Entra inspects exact cross-tenant `authnmethodsreferences` FIDO2/WHfB claims!',
        },
      ],
      nuances: [
        {
          title: 'SOC Blind Spot: Teams Shared Channels Create Zero `#EXT#` Accounts',
          body: 'External participants in **B2B Direct Connect** (Teams Shared Channels) collaborate seamlessly without tenant-switching and **do not appear** under `Users → All users`. Audit their access via `SigninLogs` (`where HomeTenantId != ResourceTenantId and CrossTenantAccessType has "b2bDirectConnect"`) and Purview Unified Audit Logs.',
        },
        {
          title: 'Why Universal TRv2 Replaces Legacy Proxy Header v1 (`Restrict-Access-To-Tenants`)',
          body: 'Legacy TRv1 relied on corporate HTTPS proxy SSL decryption—breaking certificate-pinned apps and failing off-VPN. **Universal TRv2** enforces policy directly inside the Windows **Web Account Manager (WAM)** OS token broker and Edge even when working remotely without SSL inspection.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Enabled Inbound B2B Direct Connect for partner, yet Teams says `We couldn\'t share this channel with external user`',
        cause: 'B2B Direct Connect requires a **two-sided** trust—the partner\'s Entra admin has not enabled **Outbound** B2B Direct Connect to your Tenant GUID (or Teams `AllowSharedChannels` policy is off).',
        fix: 'Share your Tenant GUID with the partner admin so they enable `Outbound access → B2B direct connect`, and confirm `Teams Admin Center → Teams policies → Shared channels = On`.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(14d)
| where HomeTenantId != "" and HomeTenantId != ResourceTenantId
| summarize Logins=count(), Failures=countif(ResultType != 0) by UserPrincipalName, HomeTenantId, tostring(CrossTenantAccessType), AppDisplayName
| order by Logins desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Policy.Read.All" -NoWelcome
# Audit all Partner Organization overrides in Cross-Tenant Access Settings
Get-MgPolicyCrossTenantAccessPolicyPartner -All |
  Select-Object TenantId,
    @{N='InboundMfaTrust';E={$_.InboundTrust.IsMfaAccepted}},
    @{N='InboundDeviceTrust';E={$_.InboundTrust.IsCompliantDeviceAccepted}},
    @{N='B2BDirectIn';E={$_.B2bDirectConnectInbound.UsersAndGroups.AccessType}} | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.CrossTenantAccess" -NoWelcome
# Onboard a vetted Partner Tenant for Teams Shared Channels (B2B Direct Connect) + Inbound MFA Trust (Device Trust OFF)
New-MgPolicyCrossTenantAccessPolicyPartner -BodyParameter @{
    TenantId     = "<PARTNER-TENANT-GUID>"
    InboundTrust = @{ IsMfaAccepted = $true; IsCompliantDeviceAccepted = $false }
    B2bDirectConnectInbound = @{
        UsersAndGroups = @{ AccessType = "allowed"; Targets = @( @{ Target = "AllUsers"; TargetType = "user" } ) }
        Applications   = @{ AccessType = "allowed"; Targets = @( @{ Target = "Office365"; TargetType = "application" } ) }
    }
    B2bDirectConnectOutbound = @{
        UsersAndGroups = @{ AccessType = "allowed"; Targets = @( @{ Target = "AllUsers"; TargetType = "user" } ) }
        Applications   = @{ AccessType = "allowed"; Targets = @( @{ Target = "Office365"; TargetType = "application" } ) }
    }
}`,
  },

  {
    id: 'EXT-03',
    domainId: 'external-b2b',
    scenarioTag: '3. Cross-Tenant Sync & MTO',
    title: 'Cross-Tenant Synchronization & Multi-Tenant Organizations (MTO)',
    subtitle: 'Push automated user provisioning, GAL visibility & Member-type B2B accounts across sister tenants',
    oneLiner:
      'Provisions internal B2B Member accounts, GAL visibility, and 40-minute leaver offboarding across sister tenants with zero invitation emails.',
    license: 'Entra ID P1 (for each synced user in Source/Home tenant)',
    minRole: 'Security Administrator + Hybrid Identity Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/CompanyRelationshipsMenuBlade/~/CrossTenantSync',
    steps: [
      {
        stepNumber: 1,
        title: 'Target Tenant: Enable Inbound Cross-Tenant Sync & Auto-Redemption',
        where: '[TARGET TENANT] Cross-tenant access settings → Organizational settings → [Source Org] → Inbound access',
        screenshots: [
          {
            src: 'screenshots/xts-diagram.png',
            caption: 'Topology choices: Point-to-Point, Hub-and-Spoke, or Full Multi-Tenant Organization (MTO) Mesh',
          },
          {
            src: 'screenshots/xts-inbound-sync.png',
            caption: 'Target Tenant: Enabling Inbound Cross-tenant sync ("Allow users sync into this tenant")',
          },
        ],
        clicks: [
          '**Add Source Tenant Override:** In the **Target** tenant, add the Source Tenant GUID under `Cross-tenant access settings → Organizational settings` and open `Inbound access`.',
          '**Enable Silent Redemption & MFA:** Under `Trust settings`, check `Trust multifactor authentication` and `Automatically redeem invitations with the tenant`.',
          '**Permit Inbound User Push:** Under the `Cross-tenant sync` tab, check `Allow users sync into this tenant` and click `Save`.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Source Tenant: Enable Outbound Auto-Redemption & Sync Job',
        where: '[SOURCE TENANT] Cross-tenant synchronization → Configurations → + New configuration',
        screenshots: [
          {
            src: 'screenshots/xts-auto-redemption.png',
            caption: 'Checking "Automatically redeem invitations" on BOTH Source Outbound & Target Inbound to suppress consent popups',
          },
          {
            src: 'screenshots/xts-outbound-config.png',
            caption: 'Creating Outbound Sync Configuration & validating Target Tenant GUID connection',
          },
        ],
        clicks: [
          '**Match Outbound Auto-Redemption:** In the **Source** tenant, open `Cross-tenant access settings → [Target Org] → Outbound access → Trust settings` and check `Automatically redeem invitations` (must be ticked on **both** tenants to suppress redemption prompts).',
          '**Test Target Connection:** Navigate to `Cross-tenant synchronization → Configurations → + New configuration → Provisioning`, enter the Target `Tenant ID`, and click `Test Connection`.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Map `userType = Member`, GAL Visibility (`showInAddressList`) & Scope',
        where: '[SOURCE TENANT] Configuration → Users and groups & Mappings → Provision on demand',
        screenshots: [
          {
            src: 'screenshots/xts-attr-member.png',
            caption: 'Setting constant userType = Member & showInAddressList = True so sister-company staff appear in Exchange GAL & Teams',
          },
          {
            src: 'screenshots/xts-job-start.png',
            caption: 'Testing 1 user On-Demand before starting continuous 40-minute background synchronization',
          },
        ],
        clicks: [
          '**Scope Dedicated Sync Group:** Assign only `SG-CrossTenantSync-To-TenantB` under `Users and groups`, and add scoping filter `userType EQUALS "Member"`.',
          '**Promote Sister Staff to `Member` & GAL:** In `Mappings`, set constant `userType` = `Member` and `showInAddressList` = `True` so sister-company colleagues appear in Outlook\'s Global Address List without `[Guest]` badges.',
          '**Optional Full MTO Mesh:** For >= 2 subsidiaries needing unified Teams People Search, configure `M365 Admin Center → Settings → Org settings → Multi-tenant collaboration` (orchestrates MTO + Cross-Tenant Sync together).',
        ],
        fieldTable: {
          title: 'Critical Cross-Tenant Sync Attribute Mapping Reference',
          headers: ['Target Attribute', 'Recommended Mapping', 'Operational Impact'],
          rows: [
            ['`userType`', 'Constant: `Member` (M&A / Sister Co) or `Guest`', '`Member` removes `[Guest]` UX friction while retaining home-tenant B2B authentication'],
            ['`showInAddressList`', 'Constant: `True`', 'Makes synced B2B accounts visible in Target Tenant\'s Exchange Global Address List (GAL)'],
            ['`displayName`', '`Append([displayName], " (Contoso UK)")`', 'Distinguishes subsidiary affiliation clearly in Teams and Outlook People Picker'],
            ['`alternativeSecurityIds`', 'Default System Mapping (**Never delete!**)', 'Cryptographic B2B NetID anchor linking Target shadow user to Source home account'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'M&A Acquisitions, Holding Companies & Commercial-to-Gov Cloud Splits',
          text: 'Replaces brittle PowerShell B2B invite scripts and custom MIM connectors across sister Entra tenants (including cross-cloud Commercial <-> Azure Government sync).',
        },
      ],
      exclusions: [
        {
          tag: 'PREVENT GUEST DAISY-CHAINS',
          color: 'rose',
          item: 'Mandatory Source Scoping Filter: `userType EQUALS "Member"`',
          note: 'Without `userType EQUALS "Member"`, an external 3rd-party vendor Guest added to a broad group in Tenant A could cascade onward into Tenant B as an internal `Member`!',
        },
      ],
      nuances: [
        {
          title: 'Groups, Devices & Passwords Never Sync—Use Extension Attributes + Dynamic Groups',
          body: 'Cross-Tenant Sync provisions **user objects only**. To auto-assign Target Tenant apps or licenses, map `department` or `extensionAttribute1` = `"SyncFromTenantA"` on synced users, then build **Dynamic User Groups** in the Target Tenant matching `(user.extensionAttribute1 -eq "SyncFromTenantA")`.',
        },
        {
          title: 'Keep `Apply this mapping = Always` on `mail` and `displayName`',
          body: 'While the B2B `#EXT#` UPN is set at creation, setting `mail`, `displayName`, `jobTitle`, and `department` to `Apply: Always` ensures marriage/rebrand updates propagate cleanly into Target Tenant\'s GAL within 40 minutes.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Synced sister-company users are missing from Target Tenant\'s Outlook Address Book (GAL)',
        cause: 'B2B invited users default to `HiddenFromAddressListsEnabled = $true` unless `showInAddressList` is explicitly mapped to `True`.',
        fix: 'Map Constant `"True"` → `showInAddressList` and test with `Provision on demand` (instant in OWA/Teams; up to 24h for cached Outlook desktop OAB).',
      },
    ],
    diagnosticKql: `AADProvisioningLogs
| where TimeGenerated > ago(7d)
| where Action in ("Create", "Update", "Disable", "Delete")
| project TimeGenerated, Action, ResultType, SourceIdentity, TargetIdentity, Description
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "User.Read.All" -NoWelcome
# Run in TARGET Tenant: Summarize Cross-Tenant B2B Members vs External Vendor Guests & GAL Visibility
Get-MgUser -Filter "creationType eq 'Invitation'" -Property DisplayName,Mail,UserType,ExternalUserState,ShowInAddressList -All |
  Group-Object UserType, ShowInAddressList | Select-Object Name, Count`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.CrossTenantAccess" -NoWelcome
# Run in SOURCE Tenant: Enable Outbound Automatic Redemption toward Target Subsidiary Tenant
New-MgPolicyCrossTenantAccessPolicyPartner -BodyParameter @{
    TenantId = "<TARGET-SUBSIDIARY-TENANT-GUID>"
    AutomaticUserConsentSettings = @{ OutboundAllowed = $true }
}`,
  },

  {
    id: 'EXT-04',
    domainId: 'external-b2b',
    scenarioTag: '4. Stale Guest Cleanup & Access Reviews',
    title: 'Guest Lifecycle Hygiene: Pending Invite Cleanup & Guest Access Reviews',
    subtitle: 'Purge unaccepted 60-day pending invites, expire inactive B2B vendors & enforce sponsor accountability',
    oneLiner:
      'Purges unaccepted 60-day `PendingAcceptance` invites and enforces quarterly group-owner Access Reviews that auto-remove inactive external guests.',
    license: 'Entra ID P2 / Entra ID Governance',
    minRole: 'Identity Governance Administrator / User Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ERM/AccessReviewsBlade',
    steps: [
      {
        stepNumber: 1,
        title: 'Track Sponsors & Purge Abandoned `PendingAcceptance` Invites > 60 Days',
        where: 'Users → All users → Filter: `User type == Guest` & `Invitation accepted == No`',
        screenshots: [
          {
            src: 'screenshots/orig-access_rev-1.png',
            caption: 'Identity Governance dashboard: Tracking guest sprawl & unreviewed external identities',
          },
        ],
        clicks: [
          '**Verify Guest `Sponsors` Attribute:** Entra automatically stamps the inviting user into the `Sponsors` property on modern B2B invitations—keep `Sponsors` populated when bulk-inviting via Graph.',
          '**Purge Unredeemed Invites (`> 60d`):** Delete `ExternalUserState == "PendingAcceptance"` objects older than 60 days so dormant invitation links sitting in old email threads cannot be redeemed months later.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Deploy Automated Quarterly Guest Access Review Across All M365 Groups & Teams',
        where: 'Identity governance → Access reviews → + New access review → Teams + Groups',
        screenshots: [
          {
            src: 'screenshots/orig-access_rev-3.png',
            caption: 'Scoping an automated Access Review strictly to "Guest users only" across all M365 Groups & Teams',
          },
        ],
        clicks: [
          '**Scope Dynamic Future Teams:** Select `Teams + Groups → All Microsoft 365 groups with guest users` (automatically enrolls newly created Teams!) and set `Users to review` = `Guest users only`.',
          '**Assign Owners + Fallback:** Set `Reviewers` = `Group owners`, configure your IAM Governance group as `Fallback reviewers`, and enable `No sign-in within 30 days` decision helpers.',
          '**Enforce Full Tenant Eviction on Denial:** Enable `Auto apply results to resource`, set `If reviewers don\'t respond` = `Remove access`, and choose **`Block user from signing-in for 30 days, then remove user from the tenant`**.',
        ],
        fieldTable: {
          title: 'Guest Lifecycle & Quarterly Access Review Configuration Matrix',
          headers: ['Governance Setting', 'Recommended Enterprise Value', 'Why It Prevents Orphaned Access'],
          rows: [
            ['`Review scope`', '`All Microsoft 365 groups with guest users`', 'Dynamically covers every current and future M365 Group / Team containing guests'],
            ['`User scope`', '`Guest users only` (`userType == Guest`)', 'Spares internal employees and Cross-Tenant Synced sister-company `Member` accounts'],
            ['`Reviewers` + `Fallback`', '`Group owners` + IAM Governance Fallback DL', 'Prevents stalled reviews when an original Team owner leaves the company'],
            ['`If reviewers don\'t respond`', '`Remove access` (or `Take recommendations`)', 'Eliminates rubber-stamp expiry gaps when inactive Team owners ignore emails'],
            ['`Action on denied guest`', '`Block sign-in 30d, then remove from tenant`', 'Deletes the `#EXT#` directory object so direct-shared OneDrive/App links also die'],
            ['Unredeemed `PendingAcceptance` SLA', 'Auto-purge after **60 days** via scheduled script', 'Invalidates stale invitation redemption URLs sitting in external inboxes'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Eliminate Orphaned `#EXT#` Accounts After Project Completion',
          text: 'Removing a guest from one Microsoft Team alone leaves their `#EXT#` directory account active—retaining access to direct-shared SharePoint/OneDrive links unless denied guests are blocked and purged from the tenant.',
        },
      ],
      exclusions: [
        {
          tag: 'MTO SISTER-TENANT SAFETY',
          color: 'emerald',
          item: 'Cross-Tenant Synced `Member` Users Are Automatically Protected',
          note: 'Because `EXT-03` maps sister-company synced users to `userType = Member`, scoping vendor Access Reviews to `Guest users only` (`userType == Guest`) cleanly spares internal M&A colleagues.',
        },
      ],
      nuances: [
        {
          title: 'SharePoint Site Guest Expiration vs. Entra Access Reviews (Use Both!)',
          body: 'SharePoint Admin Center\'s `Guest access to a site or OneDrive will expire automatically after X days` (`90d`) **only** expires ad-hoc folder/file shares—it does **not** expire Microsoft 365 Group or Teams memberships. Pair SharePoint 90-day ad-hoc link expiration with Entra Quarterly Guest Access Reviews.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Denied external contractor needs urgent re-activation 10 days after Access Review closed',
        cause: 'Account is in the 30-day soft-block quarantine stage (`AccountEnabled = $false`) prior to permanent directory deletion.',
        fix: 'Open `Users → [Guest] → Edit properties`, check `Account enabled`, save, and re-add them to the approved Team or Access Package.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(90d)
| where UserType == "Guest"
| summarize LastLogin=max(TimeGenerated), LoginCount=count() by UserPrincipalName, HomeTenantId
| order by LastLogin asc`,
    diagnosticPs: `Connect-MgGraph -Scopes "User.Read.All", "AuditLog.Read.All" -NoWelcome
# Export Stale B2B Guests: (A) Unredeemed Invite > 60d OR (B) Zero Successful Sign-Ins in 90+ Days
$InviteCutoff = (Get-Date).AddDays(-60)
$SignInCutoff = (Get-Date).AddDays(-90)
Get-MgUser -Filter "userType eq 'Guest'" -Property Id,DisplayName,Mail,UserPrincipalName,CreatedDateTime,ExternalUserState,AccountEnabled,SignInActivity -All |
  Where-Object {
      ($_.ExternalUserState -eq "PendingAcceptance" -and $_.CreatedDateTime -lt $InviteCutoff) -or
      ($_.SignInActivity.LastSuccessfulSignInDateTime -and $_.SignInActivity.LastSuccessfulSignInDateTime -lt $SignInCutoff)
  } | Select-Object DisplayName, Mail, ExternalUserState, CreatedDateTime,
        @{N='LastSuccessSignIn';E={$_.SignInActivity.LastSuccessfulSignInDateTime}} |
  Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "User.ReadWrite.All" -NoWelcome
# Preview & Purge Abandoned "PendingAcceptance" B2B Invites Older Than 60 Days
$Cutoff = (Get-Date).AddDays(-60)
$Abandoned = Get-MgUser -Filter "userType eq 'Guest' and externalUserState eq 'PendingAcceptance'" -Property Id,Mail,CreatedDateTime -All |
    Where-Object { $_.CreatedDateTime -lt $Cutoff }
Write-Host "Found $($Abandoned.Count) unredeemed guest invites > 60 days old (Uncomment Remove-MgUser after review)" -ForegroundColor Yellow
# foreach ($G in $Abandoned) { Remove-MgUser -UserId $G.Id }`,
  },
];
