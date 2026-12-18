export const IDENTITY_APPS_EXTERNAL_WORKFLOWS = [
  {
    id: 'IDP-01',
    domainId: 'risky-users',
    title: 'Risky Users, Risky Sign-Ins & Compromise Triage',
    subtitle: 'Investigate real-time vs offline detections, self-remediate via CA & kill stolen PRTs/tokens',
    oneLiner:
      'Turns Entra ID P2 risk signals (AiTM, Anomalous Token, Leaked Credentials, Impossible Travel) into automated self-remediation and clean SOC containment.',
    license: 'Entra ID P2',
    minRole: 'Security Operator / Security Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/IdentityProtectionMenuBlade/~/RiskyUsers',
    hasSignInAnalyzer: true,
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect Identity Protection Dashboard & Risk Detections',
        where: 'Protection → Identity Protection → Overview / Risky users',
        screenshots: [
          {
            src: 'screenshots/idp-overview.png',
            caption: 'Identity Protection Overview blade showing active Risky Users & attack patterns',
          },
        ],
        clicks: [
          'Open Protection → Identity Protection → Risky users.',
          'Filter by Risk state = At risk and Risk level = High or Medium.',
          'Check "Risk detections" tab on the user to see WHY they fired (e.g., Anomalous Token / Attacker-in-the-Middle = active session theft vs Atypical Travel = often VPN).',
        ],
      },
      {
        stepNumber: 2,
        title: 'Drill Into Risky User Activity & Token Lineage',
        where: 'Risky users → Select user → Basic info & Recent risky sign-ins',
        screenshots: [
          {
            src: 'screenshots/idp-risky-user-details.png',
            caption: 'Risky user details flyout: Confirm user compromised, Dismiss user risk, or Reset password',
          },
        ],
        clicks: [
          'Review Recent risky sign-ins, Risk history, and IP / ASN / User-Agent.',
          'If confirmed malicious: click "Confirm user compromised" (sets risk = High, triggers CAE immediate token revocation across Exchange/SharePoint/Teams, and blocks via User Risk CA).',
          'If verified corporate travel/VPN false positive: click "Dismiss user risk" (feeds positive signal back to Entra ML).',
        ],
      },
      {
        stepNumber: 3,
        title: 'Remediate Password, Revoke Refresh Tokens & Check Rogue Devices',
        where: 'Risky users → Reset password  +  Users → Revoke sessions / Devices',
        screenshots: [
          {
            src: 'screenshots/idp-remediation-flow.png',
            caption: 'Automated self-remediation flow vs manual SOC password reset & session revocation',
          },
        ],
        clicks: [
          'With CA User Risk policy active, legitimate users self-remediate via MFA + SSPR Secure Password Change (automatically marks Risk state = Remediated!).',
          'For confirmed breaches: also click "Revoke sessions" on the user, check their MFA methods for attacker-added Authenticator apps, and check Registered Devices for rogue PRT devices!',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Always Use CA Risk Policies (Not Legacy Risk Blades)', text: 'Disable the old standalone "User risk policy" and "Sign-in risk policy" toggles inside Identity Protection and enforce them inside Conditional Access instead — CA gives you Auth Strengths, Break-Glass exclusions, and Report-Only testing.' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: '2 Break-Glass Accounts (In CA Risk Policy)', note: 'Prevents an attacker from purposefully spraying a break-glass UPN to trigger a risk lockout.' },
        { tag: 'NAMED LOCATIONS', color: 'sky', item: 'Mark True Corporate Egress IPs as "Trusted" in Named Locations', note: 'Tells Identity Protection ML not to fire "Anonymous / Unfamiliar IP" when 2,000 staff egress behind the same corporate NAT or SASE gateway.' },
        { tag: 'NEVER DO THIS', color: 'rose', item: 'Resetting an On-Prem AD Password Without Password Writeback / Sync', note: 'Read the Hybrid AD reset trap on the right!' },
      ],
      nuances: [
        {
          title: 'Real-Time vs. Offline Risk Detections (Why Attacks Show Up 2 Hours Later)',
          body: 'Only a subset of detections fire in real time during login (Anonymous IP, Unfamiliar Sign-In Properties, Malware-linked IP). Heavy ML detections like Leaked Credentials, Impossible Travel, and certain Anomalous Token patterns calculate OFFLINE (5 mins to several hours post-login). CAE + User Risk CA then kicks the user out mid-session once offline risk flips to High!',
        },
        {
          title: 'Hybrid AD Trap: Resetting Password in On-Prem AD Users & Computers Does NOT Auto-Clear Entra Risk!',
          body: 'Risk state only auto-transitions to "Remediated" when the password is changed via Entra SSPR (with Password Writeback), Microsoft 365 cloud password change, or when "Allow on-premises password reset to remediate user risk" is explicitly enabled in Identity Protection Settings with Password Hash Sync active!',
        },
        {
          title: 'Revoke Sessions Does NOT Kill an Attacker\'s Rogue Primary Refresh Token (PRT) Unless You Disable the Rogue Device!',
          body: 'If an attacker used a stolen token to register a rogue Windows/broker device on the user\'s account, run Revoke-MgUserSignInSession AND disable/delete any newly registered unknown device under User → Devices, plus audit User → Authentication methods!',
        },
        {
          title: 'Entra ID Free / P1 Limit',
          body: 'P1 tenants see only limited coarse risk flags without granular risk-level filtering or automated Risk-based CA self-remediation (requires Entra ID P2).',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Helpdesk reset user\'s password in on-prem Active Directory, yet user is STILL blocked by User Risk CA',
        cause: 'On-prem AD reset didn\'t clear Entra RiskState unless PHS + "Allow on-premises password reset" is turned on.',
        fix: 'In Identity Protection → Risky users, select the user and click "Dismiss user risk" (and enable "Allow on-premises password reset" in settings).',
      },
      {
        issue: 'Zscaler / Netskope / Corporate VPN users constantly trigger "Impossible Travel" or "Unfamiliar Properties"',
        cause: 'Cloud proxy egress CIDR ranges are not registered as Trusted Named Locations in Entra.',
        fix: 'Add your dedicated SASE/VPN egress IP ranges under Conditional Access → Named locations and check "Mark as trusted location".',
      },
    ],
    diagnosticKql: `AADUserRiskEvents
| where TimeGenerated > ago(14d)
| where RiskState == "atRisk"
| project TimeGenerated, UserPrincipalName, RiskEventType, RiskLevel, DetectionTimingType, IpAddress, Location, AdditionalInfo
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "IdentityRiskyUser.ReadWrite.All", "User.ReadWrite.All", "UserAuthenticationMethod.ReadWrite.All" -NoWelcome
# List all currently At-Risk High/Medium users
Get-MgRiskyUser -Filter "riskState eq 'atRisk'" |
  Select-Object UserPrincipalName, RiskLevel, RiskState, RiskLastUpdatedDateTime, RiskDetail | Format-Table -AutoSize

# Emergency Containment One-Liner for a Confirmed Compromised UPN:
# Confirm-MgRiskyUserCompromised -UserIds @("<USER-OBJECT-ID>"); Revoke-MgUserSignInSession -UserId "<UPN>"`,
    deployPs: `# Enable automated remediation via Conditional Access User Risk Policy (Requires SSPR + Password Writeback)
Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName = "IDP01-AllUsers-HighUserRisk-RequirePasswordChangeAndMFA"
    State       = "enabledForReportingButNotEnforced"
    Conditions  = @{
        Users          = @{ IncludeUsers = @("All"); ExcludeGroups = @("<BREAK-GLASS-GROUP-ID>") }
        Applications   = @{ IncludeApplications = @("All") }
        UserRiskLevels = @("high")
    }
    GrantControls = @{
        Operator        = "AND" # Must satisfy BOTH MFA and secure Password Change
        BuiltInControls = @("mfa", "passwordChange")
    }
}`,
  },

  {
    id: 'EXT-01',
    domainId: 'external-b2b',
    title: 'External Users (B2B Guests) & Inbound MFA Trust',
    subtitle: 'Lock down guest directory enumeration, restrict guest invites & trust partner MFA claims',
    oneLiner:
      'Stops external guests from dumping your employee directory, restricts who can invite guests, and accepts partner-tenant MFA so guests don\'t register twice.',
    license: 'Entra ID P1',
    minRole: 'Security Administrator / External ID Policy Admin',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/CompanyRelationshipsMenuBlade/~/CrossTenantAccessSettings',
    steps: [
      {
        stepNumber: 1,
        title: 'Lock Guest Directory Enumeration to Most Restrictive',
        where: 'External Identities → External collaboration settings → Guest user access',
        screenshots: [
          {
            src: 'screenshots/ext-guest-user-access.png',
            caption: 'Setting Guest user access to the 3rd (most restrictive) option in External collaboration settings',
          },
        ],
        clicks: [
          'Open External Identities → External collaboration settings.',
          'Under Guest user access, select the 3rd radio option: "Guest user access is restricted to properties and memberships of their own directory objects (most restrictive)".',
          'Why: The default middle option lets any external vendor guest run Graph/PowerShell or Teams searches to dump your entire org chart & security groups!',
        ],
      },
      {
        stepNumber: 2,
        title: 'Restrict Who Can Invite Guests & Block Consumer/Competitor Domains',
        where: 'External collaboration settings → Guest invite settings & Collaboration restrictions',
        screenshots: [
          {
            src: 'screenshots/ext-guest-invite-settings.png',
            caption: 'Restricting invitations to admins and users holding the Guest Inviter role',
          },
        ],
        clicks: [
          'Under Guest invite settings, choose "Only users assigned to specific admin roles can invite guest users" (assign the Guest Inviter role via PIM/Access Package to project leads).',
          'Scroll down to Collaboration restrictions to either Allow ONLY approved partner domains OR Deny high-risk/competitor domains → click Save.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Trust Inbound Partner MFA & Device Compliance Claims',
        where: 'External Identities → Cross-tenant access settings → Default settings → Inbound access',
        screenshots: [
          {
            src: 'screenshots/ext-xtap-edit.png',
            caption: 'Cross-tenant access settings → Inbound Trust settings → Trust MFA from Microsoft Entra tenants',
          },
        ],
        clicks: [
          'Open Cross-tenant access settings → Default settings (or add a specific Partner Organization by Tenant ID) → Edit Inbound access.',
          'Open the Trust settings tab → check "Trust multifactor authentication from Microsoft Entra tenants".',
          'Only check "Trust compliant devices / hybrid joined devices" on specific vetted M&A/sister tenants (never on Default settings!).',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'CIS Level 1 Mandatory', text: 'Every tenant allowing Teams/SharePoint external sharing MUST restrict Guest directory enumeration (Step 1) and require Guest MFA via Conditional Access.' },
      ],
      exclusions: [
        { tag: 'TRUST MFA = YES', color: 'emerald', item: 'Default Inbound MFA Trust eliminates Guest Helpdesk Tickets', note: 'Without Inbound MFA Trust, external guests who already completed MFA in their own company tenant are forced to enroll a SECOND Authenticator token inside your tenant — and call YOUR helpdesk when they get a new phone!' },
        { tag: 'TRUST DEVICE = ORG-ONLY', color: 'rose', item: 'NEVER Check "Trust Compliant Devices" in Default Settings!', note: 'An attacker can spin up a free Azure tenant in 3 minutes, mark their attack VM "compliant" in their own Intune, and satisfy your "Require Compliant Device" CA policy if Default Inbound Device Trust is enabled!' },
      ],
      nuances: [
        {
          title: 'Teams Shared Channels (B2B Direct Connect) vs. Standard Guest Accounts (B2B Collaboration)',
          body: 'Standard SharePoint/Teams Guest invites create a #EXT# guest user object inside your directory (B2B Collaboration tab). Teams Shared Channels do NOT create a guest user object — they are governed separately by the "B2B direct connect" tab inside Cross-tenant access settings (blocked by default until you allow a partner org)!',
        },
        {
          title: 'SharePoint Sharing Settings Cannot Exceed Entra External Collaboration Settings',
          body: 'Entra ID acts as the outer ceiling: if Entra blocks a domain or disables guest invites, SharePoint Admin Center and Teams Admin Center cannot override it.',
        },
        {
          title: 'Most Restrictive Guest Mode + Teams People Picker Nuance',
          body: 'With "Most restrictive" guest access (GUID 2af84b1e-02c8-42b7-82bc-daa82404023b), guests can still see fellow members inside the specific Team/Channel they were added to, while losing the ability to search arbitrary company users outside their Team.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'External partner guest keeps getting prompted to set up Microsoft Authenticator a second time',
        cause: 'Either Inbound "Trust MFA from Microsoft Entra tenants" is unchecked, OR the guest uses a personal @gmail.com / non-Entra IdP.',
        fix: 'Enable Inbound MFA Trust under Cross-tenant access settings; note that non-Entra consumer accounts (Gmail/OTP) still must register MFA in your resource tenant.',
      },
      {
        issue: 'Project manager gets "Invitations are blocked for this domain" in SharePoint/Teams',
        cause: 'Domain is missing from Collaboration Restrictions allowlist or blocked in Cross-Tenant Access Outbound/Inbound.',
        fix: 'Verify domain in External collaboration settings AND check Organizational settings in Cross-tenant access settings.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName in ("Invite external user", "Redeem external user invite")
| extend Inviter = tostring(InitiatedBy.user.userPrincipalName), Guest = tostring(TargetResources[0].userPrincipalName)
| project TimeGenerated, OperationName, Inviter, Guest, Result`,
    diagnosticPs: `Connect-MgGraph -Scopes "User.Read.All", "Policy.Read.All" -NoWelcome
# Find stale B2B Guests who never accepted their invite or haven't signed in for 90+ days
$Cutoff = (Get-Date).AddDays(-90)
Get-MgUser -Filter "userType eq 'Guest'" -Property DisplayName,Mail,ExternalUserState,CreatedDateTime,SignInActivity -All |
  Where-Object { $_.ExternalUserState -eq 'PendingAcceptance' -or ($_.SignInActivity.LastSignInDateTime -and $_.SignInActivity.LastSignInDateTime -lt $Cutoff) } |
  Select-Object DisplayName, Mail, ExternalUserState, CreatedDateTime, @{N='LastSignIn';E={$_.SignInActivity.LastSignInDateTime}}`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.Authorization", "Policy.ReadWrite.CrossTenantAccess" -NoWelcome
# 1. Set Guest User Access to Most Restrictive (2af84b1e-02c8-42b7-82bc-daa82404023b)
Update-MgPolicyAuthorizationPolicy -GuestUserRoleId "2af84b1e-02c8-42b7-82bc-daa82404023b" -AllowInvitesFrom "adminsAndGuestInviters"

# 2. Trust Inbound MFA from other Entra ID tenants (leave Device Trust false on default!)
Update-MgPolicyCrossTenantAccessPolicyDefault -B2BCollaborationInbound @{
    UsersAndGroups = @{ AccessType = "allowed"; Targets = @( @{ Target = "AllUsers"; TargetType = "user" } ) }
    Applications   = @{ AccessType = "allowed"; Targets = @( @{ Target = "AllApplications"; TargetType = "application" } ) }
}
Update-MgPolicyCrossTenantAccessPolicyDefault -InboundTrust @{
    IsMfaAccepted                         = $true
    IsCompliantDeviceAccepted             = $false
    IsHybridAzureADJoinedDeviceAccepted   = $false
}`,
  },

  {
    id: 'EXT-02',
    domainId: 'external-b2b',
    title: 'Cross-Tenant Synchronization & Multi-Tenant Org (MTO)',
    subtitle: 'Automate user lifecycle sync across M&A / subsidiary tenants with silent auto-redemption',
    oneLiner:
      'Automatically creates, updates, and deprovisions internal B2B users across multiple corporate Entra tenants without email invites or consent prompts.',
    license: 'Entra ID P1 (Source & Target synced users)',
    minRole: 'Security Administrator / Hybrid Identity Admin',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/CompanyRelationshipsMenuBlade/~/CrossTenantSync',
    steps: [
      {
        stepNumber: 1,
        title: 'Target Tenant: Allow Inbound Sync & Auto-Redemption',
        where: '[TARGET TENANT] External Identities → Cross-tenant access settings → Organizational settings',
        screenshots: [
          {
            src: 'screenshots/xts-inbound-sync.png',
            caption: 'Target Tenant: Enabling "Allow users sync into this tenant" under Inbound access → Cross-tenant sync',
          },
          {
            src: 'screenshots/xts-auto-redemption.png',
            caption: 'Target Tenant: Checking "Automatically redeem invitations" to suppress consent popups',
          },
        ],
        clicks: [
          'In the TARGET tenant: Cross-tenant access settings → + Add organization → enter Source Tenant ID.',
          'Click Inbound access → Trust settings → check "Automatically redeem invitations with the tenant" AND open Cross-tenant sync tab → check "Allow users sync into this tenant" → Save.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Source Tenant: Enable Outbound Auto-Redemption & Create Sync Config',
        where: '[SOURCE TENANT] External Identities → Cross-tenant synchronization → Configurations → + New configuration',
        screenshots: [
          {
            src: 'screenshots/xts-outbound-config.png',
            caption: 'Source Tenant: Creating a new Outbound Cross-tenant synchronization configuration',
          },
        ],
        clicks: [
          'In the SOURCE tenant: first open Cross-tenant access settings → Target Org → Outbound access → Trust settings → check "Automatically redeem invitations" → Save.',
          'Next open Cross-tenant synchronization → Configurations → + New configuration → name it, click Provisioning → Test connection (supply Target Tenant ID).',
        ],
      },
      {
        stepNumber: 3,
        title: 'Map userType (Member vs Guest), Scope Groups & Start Sync',
        where: '[SOURCE TENANT] Configuration → Mappings / Users and groups → Start provisioning',
        screenshots: [
          {
            src: 'screenshots/xts-attr-member.png',
            caption: 'Mapping Target attribute userType = Member (instead of Guest) for internal M&A employees',
          },
          {
            src: 'screenshots/xts-job-start.png',
            caption: 'Testing with Provision on demand first, then clicking Start provisioning (40-min delta cycle)',
          },
        ],
        clicks: [
          'Assign ONLY a dedicated Security Group (e.g. SG-Sync-To-SubsidiaryB) under Users and groups (never sync All Users unintentionally!).',
          'Open Mappings → Provision Microsoft Entra ID Users → edit Constant mapping for userType: set to "Member" for sister-company staff (so Teams treats them as internal colleagues) or "Guest" for external separation.',
          'Run "Provision on demand" with 1 test user, verify in Target Tenant, then click Start provisioning.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'M&A, Holding Companies & Divestitures', text: 'Use Cross-Tenant Sync (or M365 Multi-Tenant Organization MTO wrapper, which uses Cross-Tenant Sync underneath) whenever two Entra tenants share employees who need seamless GAL discovery, Teams chat, and automated leaver offboarding across tenants.' },
      ],
      exclusions: [
        { tag: 'AUTO-REDEMPTION PAIR', color: 'emerald', item: 'Must Check "Automatically Redeem" in BOTH Tenants!', note: 'If checked only in Target but forgotten in Source Outbound Trust, users STILL get hit with a manual B2B consent prompt on first login!' },
        { tag: 'NEVER SYNC', color: 'rose', item: 'Break-Glass Accounts, Sync Service Accounts, or External Guests', note: 'Add a Scoping Filter: userType EQUALS "Member" AND accountEnabled EQUALS "True" so external vendors from Tenant A don\'t cascade into Tenant B!' },
      ],
      nuances: [
        {
          title: 'Cross-Tenant Sync Is PUSH-Based & Syncs USERS Only (Not Groups or Passwords!)',
          body: '1) Passwords NEVER copy to the target tenant — synced users always authenticate back against their Home/Source Entra tenant via B2B federation. 2) Security Groups & M365 Groups do NOT sync across tenants! To place synced users into target-tenant groups/apps, build Dynamic User Groups in the Target Tenant filtering on (user.companyName -eq "SubsidiaryA") or extensionAttributes.',
        },
        {
          title: 'Setting userType = "Member" in Target Tenant Does NOT Double-Bill Entra P1!',
          body: 'Even when a B2B synced user has userType = "Member" in the Target Tenant (so they appear as full internal staff without [External] tags in Teams/People Picker), their underlying ExternalUserState is still B2B — Microsoft\'s MAU / Home-Tenant P1 B2B licensing applies (though M365 workload licenses like Exchange mailboxes still live in their home tenant).',
        },
        {
          title: 'Offboarding Behavior: Soft-Delete for 30 Days',
          body: 'When a user is disabled in Source Tenant or removed from the sync group, Cross-Tenant Sync disables and soft-deletes their B2B object in the Target Tenant on the next 40-minute cycle.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Test Connection fails with "Quarantined / Unauthorized to access target tenant"',
        cause: 'Target Tenant admin has not checked "Allow users sync into this tenant" for your exact Source Tenant GUID yet.',
        fix: 'Verify Target Tenant → Cross-tenant access settings → [Source Org] → Inbound access → Cross-tenant sync checkbox.',
      },
      {
        issue: 'Synced users still see "Review permissions" consent screen on first cross-tenant access',
        cause: 'Auto-redemption checkbox was only ticked on one side.',
        fix: 'Tick "Automatically redeem invitations" under Inbound Trust (Target Tenant) AND Outbound Trust (Source Tenant).',
      },
    ],
    diagnosticKql: `AADProvisioningLogs
| where TimeGenerated > ago(7d)
| where JobId has "CrossTenant" or ServicePrincipalName has "CrossTenant"
| project TimeGenerated, Action, ResultType, SourceIdentity, TargetIdentity, Description
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "AuditLog.Read.All" -NoWelcome
# Check recent Cross-Tenant Sync provisioning errors
Get-MgAuditLogProvisioning -Filter "provisioningStatusInfo/status eq 'failure'" -Top 30 |
  Select-Object ActivityDateTime, ProvisioningAction, @{N='Source';E={$_.SourceIdentity.DisplayName}}, @{N='Error';E={$_.ProvisioningStatusInfo.ErrorInformation.ErrorCode}}`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.CrossTenantAccess" -NoWelcome
# Run in TARGET Tenant to trust Source Tenant for Inbound Cross-Tenant Sync + Auto-Redemption
$SourceTenantId = "<SOURCE-TENANT-GUID>"
New-MgPolicyCrossTenantAccessPolicyPartner -BodyParameter @{
    TenantId = $SourceTenantId
    InboundTrust = @{ IsMfaAccepted = $true }
    AutomaticUserConsentSettings = @{ InboundAllowed = $true }
    IdentitySynchronization = @{
        UserSyncInbound = @{ IsSyncAllowed = $true }
    }
}`,
  },

  {
    id: 'APP-01',
    domainId: 'apps-oauth',
    title: 'App Registrations vs. Enterprise Apps & Consent Lockdown',
    subtitle: 'Master Blueprint vs Service Principal architecture, stop illicit OAuth grants & eliminate secrets',
    oneLiner:
      'Clarifies App Registrations vs. Enterprise Applications, locks down risky user OAuth consent with an Admin Approval workflow, and replaces expiring client secrets.',
    license: 'Entra ID Free / P1 / Workload ID Premium',
    minRole: 'Application Administrator / Cloud Application Admin',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/StartboardApplicationsMenuBlade/~/AppAppsPreview',
    steps: [
      {
        stepNumber: 1,
        title: 'Understand App Registration (Blueprint) vs Enterprise App (Local Instance)',
        where: 'Applications → App registrations  vs.  Applications → Enterprise applications',
        screenshots: [
          {
            src: 'screenshots/app-create-reg.png',
            caption: 'App registrations: Developer blueprint (Redirect URIs, Client Secrets/Certs, API Permissions requested)',
          },
          {
            src: 'screenshots/app-ent-apps-list.png',
            caption: 'Enterprise applications: Local tenant Service Principal (Users/Groups assigned, SAML SSO, CA & actual Consent)',
          },
        ],
        clicks: [
          'App registrations = ONLY apps YOUR company built (holds Client Secrets/Certificates, Redirect URIs, Multi-tenant setting, and requested API scopes).',
          'Enterprise applications = EVERY app active in your tenant (3rd-party SaaS + your own apps). This is the Service Principal where you assign Users/Groups, configure SAML/SCIM, view Sign-in logs, and target Conditional Access!',
        ],
      },
      {
        stepNumber: 2,
        title: 'Lock Down User OAuth Consent & Enable Admin Consent Workflow',
        where: 'Enterprise applications → Consent and permissions → User consent settings & Admin consent settings',
        screenshots: [
          {
            src: 'screenshots/app-user-consent.png',
            caption: 'Blocking open user OAuth consent ("Do not allow user consent" or Verified Publisher Low-Risk only)',
          },
          {
            src: 'screenshots/app-admin-consent-wf.png',
            caption: 'Enabling Admin consent workflow so users request approval with business justification instead of failing dead',
          },
        ],
        clicks: [
          'Open Enterprise applications → Consent and permissions → User consent settings.',
          'Select "Do not allow user consent" (CIS Level 1 strictest) OR "Allow user consent for apps from verified publishers, for selected permissions" (Low-risk User.Read/openid/email only) → Save.',
          'Open Admin consent settings → set "Users can request admin consent to apps they are unable to consent to" = Yes, and assign Security/App Admin reviewers → Save.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Audit Delegated vs Application Permissions & Expiry Hygiene',
        where: 'App registrations → [App] → API permissions & Certificates & secrets',
        screenshots: [
          {
            src: 'screenshots/app-api-perms.png',
            caption: 'Reviewing Configured API Permissions (Delegated user-context vs Application background daemon access)',
          },
          {
            src: 'screenshots/app-grant-admin-consent.png',
            caption: 'Granting tenant-wide Admin Consent only after verifying least-privilege scopes',
          },
        ],
        clicks: [
          'Check Permission Type before clicking "Grant admin consent": Delegated = acts ONLY on data the signed-in user can already read; Application = god-mode daemon access across ALL users/mailboxes in the tenant!',
          'Under Certificates & secrets: replace shared password secrets with Federated Credentials (OIDC for GitHub/Azure DevOps/AWS) or X.509 Certificates.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Immediate Anti-Illicit-Consent Defense', text: 'If User Consent is left on default ("Allow user consent for apps"), an attacker sends an OAuth phishing link; the user clicks "Accept" (no password stolen, MFA irrelevant!), granting the attacker\'s app permanent Mail.ReadWrite + Files.ReadWrite.All!' },
      ],
      exclusions: [
        { tag: 'SAFE LOW-RISK SCOPES', color: 'emerald', item: 'openid, profile, email, offline_access, User.Read', note: 'If you choose Verified Publisher low-risk consent, classify ONLY basic sign-in scopes as "Low impact" under Permission classifications.' },
        { tag: 'HIGH-DANGER SCOPES', color: 'rose', item: 'Application Permissions: RoleManagement.ReadWrite.Directory, AppRoleAssignment.ReadWrite.All, Mail.ReadWrite', note: 'AppRoleAssignment.ReadWrite.All or RoleManagement.ReadWrite.Directory equals instant Tier-0 Global Admin privilege escalation!' },
      ],
      nuances: [
        {
          title: 'Why Deleting an App Registration vs. Deleting an Enterprise Application Behaves Differently!',
          body: 'For a 3rd-party multi-tenant SaaS app (e.g., Zoom, Slack, Adobe), you ONLY see an Enterprise Application (Service Principal) in your tenant — deleting or disabling "Enabled for users to sign-in = No" under Enterprise App → Properties immediately revokes its access to your tenant. For an internal home-grown app, the App Registration is the blueprint and the Enterprise App is the runtime instance!',
        },
        {
          title: '"Assignment Required = Yes" Does NOT Block App-Only (client_credentials) Daemons!',
          body: 'Toggling Enterprise App → Properties → "Assignment required? = Yes" restricts which human USERS can sign into the app, which is great for SSO apps — but daemon scripts authenticating with a Client Secret/Cert (Application permissions) bypass user assignment checks completely!',
        },
        {
          title: 'Restricting Mail.Read Application Permission to Specific Mailboxes Only',
          body: 'If an invoice system demands Graph Application permission Mail.Read, it gets access to the CEO\'s mailbox by default! Always fence it in Exchange Online PowerShell using New-ApplicationAccessPolicy (or RBAC for Applications in Exchange Online) scoped to a single mail-enabled security group.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Users see "Need admin approval" screen with NO "Request approval" text box',
        cause: 'User consent was disabled BEFORE turning on Admin Consent Workflow (or browser cached old OAuth prompt).',
        fix: 'Enable Admin consent workflow under Enterprise applications → Admin consent settings and assign at least one active reviewer.',
      },
      {
        issue: 'Production integration breaks overnight with AADSTS7000222',
        cause: 'Client Secret expired on the App Registration.',
        fix: 'Migrate the workload to Federated Identity Credentials (OIDC) or schedule automated 30-day secret/cert expiry alerts using the PowerShell audit script below.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName in ("Consent to application", "Add OAuth2PermissionGrant", "Add app role assignment to service principal", "Add service principal credentials")
| extend Actor = tostring(InitiatedBy.user.userPrincipalName), TargetApp = tostring(TargetResources[0].displayName)
| project TimeGenerated, OperationName, Actor, TargetApp, ModifiedProperties = tostring(TargetResources[0].modifiedProperties)
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Application.Read.All" -NoWelcome
# Find all App Registrations with Client Secrets or Certificates expiring within 30 days (or already expired!)
$Threshold = (Get-Date).AddDays(30)
Get-MgApplication -All -Property DisplayName,AppId,PasswordCredentials,KeyCredentials | ForEach-Object {
    $App = $_
    foreach ($Sec in $App.PasswordCredentials) {
        if ($Sec.EndDateTime -lt $Threshold) {
            [PSCustomObject]@{ AppName=$App.DisplayName; AppId=$App.AppId; Type="ClientSecret"; Hint=$Sec.DisplayName; Expires=$Sec.EndDateTime }
        }
    }
    foreach ($Cert in $App.KeyCredentials) {
        if ($Cert.EndDateTime -lt $Threshold) {
            [PSCustomObject]@{ AppName=$App.DisplayName; AppId=$App.AppId; Type="Certificate"; Hint=$Cert.DisplayName; Expires=$Cert.EndDateTime }
        }
    }
} | Sort-Object Expires | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.Authorization", "ConsentRequest.ReadWrite.All" -NoWelcome
# Lock down User Consent globally (Disable default open user consent)
Update-MgPolicyAuthorizationPolicy -DefaultUserRolePermissions @{
    PermissionGrantPoliciesAssigned = @() # Empty array = Do not allow user consent (Admin workflow required)
}`,
  },
];
