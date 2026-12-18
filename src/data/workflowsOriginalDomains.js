export const ORIGINAL_SUGGESTED_WORKFLOWS = [
  {
    id: 'PIM-02',
    domainId: 'pim-jit',
    title: 'Break-Glass Emergency Accounts & Administrative Units (AU)',
    subtitle: 'Build 2 FIDO2-protected recovery accounts with Sentinel P1 paging & Restricted Management AUs',
    oneLiner:
      'Prevents catastrophic tenant lockout via 2 cloud-only Break-Glass accounts with instant alerting, and isolates regional helpdesks via Administrative Units.',
    license: 'Entra ID P1 + Azure Monitor / Sentinel',
    minRole: 'Global Administrator / Privileged Role Admin',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/~/AdminUnit',
    steps: [
      {
        stepNumber: 1,
        title: 'Create 2 Cloud-Only *.onmicrosoft.com Break-Glass Accounts',
        where: 'Users → All users → + New user → Create new user',
        screenshots: [
          {
            src: 'screenshots/orig-breakglass-1.png',
            caption: 'Configuring Azure Monitor / Log Analytics KQL Alert Rule on Break-Glass Object ID sign-ins',
          },
        ],
        clicks: [
          'Create 2 accounts strictly on your initial domain (e.g. bg-emergency-01@tenant.onmicrosoft.com) — NEVER use a federated/custom domain or AD-synced account!',
          'Enroll at least 2 physical hardware FIDO2 security keys (stored in separate fireproof safes), assign permanent Active Global Administrator (never PIM!), set UsageLocation, and exclude SG-Tier0-BreakGlass from all CA policies.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Wire Up 60-Second Azure Monitor / Sentinel Break-Glass Paging',
        where: 'Monitoring & health → Diagnostic settings → Log Analytics → Alerts → + Create alert rule',
        screenshots: [
          {
            src: 'screenshots/orig-breakglass-2.png',
            caption: 'Creating an Azure Monitor Action Group (SMS + Voice + SOC PagerDuty) whenever Break-Glass authenticates',
          },
        ],
        clicks: [
          'Create a Log Analytics Alert Rule running every 5 minutes against SigninLogs where UserId in ("<BG1-GUID>", "<BG2-GUID>") — alert even on FAILED login attempts!',
          'Attach an Action Group sending SMS, Email, and PagerDuty/Teams webhook to CISO & SecOps.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Isolate Regional Helpdesks & VIPs with Restricted Management AUs',
        where: 'Roles & admins → Administrative units → + Add',
        screenshots: [
          {
            src: 'screenshots/pim-roles-list.png',
            caption: 'Scoping Helpdesk / User Admin roles strictly to an Administrative Unit instead of Directory-Wide',
          },
        ],
        clicks: [
          'Scope Regional Helpdesks (Password Admin / User Admin / Auth Admin) to their region\'s Administrative Unit (e.g. AU-APAC-Users) so APAC helpdesk cannot reset EMEA users.',
          'Create a second AU (AU-VIP-Restricted) with "Restricted management administrative unit = Yes" containing C-Suite & SOC staff — blocks even Tenant-Wide User/Helpdesk Admins from resetting VIP passwords or MFA!',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Mandatory Microsoft SFI Standard', text: 'Microsoft mandates phishing-resistant FIDO2 authentication even on Break-Glass accounts (long 24-char passwords alone are no longer compliant), compensated by registering 2 separate physical YubiKeys per account from different manufacturing batches.' },
      ],
      exclusions: [
        { tag: 'WHY *.ONMICROSOFT.COM', color: 'emerald', item: 'Bypasses Broken Custom DNS, Expired Federated Certs & Dead ADFS/PTA Servers', note: 'If your custom domain DNS or on-prem domain controllers go down during ransomware, *.onmicrosoft.com still authenticates straight against Microsoft cloud.' },
        { tag: 'RESTRICTED AU LIMIT', color: 'rose', item: '"Restricted Management AU = Yes" Is Immutable After Creation!', note: 'Just like Role-Assignable Groups, Restricted Management on an Administrative Unit can ONLY be turned on when creating the AU — and blocks Dynamic Membership on users if modifying protected properties via sync!' },
      ],
      nuances: [
        {
          title: 'Break-Glass Quarterly Fire-Drill Requirement',
          body: 'Test signing in with Break-Glass Account #1 every 90 days (verifying both the FIDO2 key AND that your SOC actually receives the P1 SMS/PagerDuty alert within 5 minutes!).',
        },
        {
          title: 'Hybrid Synced Users Inside a "Restricted Management AU" Cannot Have Passwords/MFA Reset via On-Prem Helpdesk Tools',
          body: 'Placing a user inside a Restricted Management AU blocks tenant-wide Helpdesk/Authentication Admins AND blocks certain automated Graph SPNs unless explicitly granted an AU-scoped role.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Break-Glass account suddenly prompted to register Authenticator or blocked by Microsoft-Managed CA policy',
        cause: 'Microsoft auto-deployed a new Microsoft-Managed CA policy and your Break-Glass group wasn\'t added to its Exclude list.',
        fix: 'Audit Conditional Access monthly to verify SG-Tier0-BreakGlass is excluded from every newly created or Microsoft-managed policy.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(90d)
| where UserId in ("<BREAK-GLASS-1-OBJECT-ID>", "<BREAK-GLASS-2-OBJECT-ID>")
| project TimeGenerated, UserPrincipalName, ResultType, ResultDescription, IPAddress, AppDisplayName, AuthenticationRequirement`,
    diagnosticPs: `Connect-MgGraph -Scopes "AdministrativeUnit.Read.All", "Directory.Read.All" -NoWelcome
# List all Administrative Units & check which have Restricted Management protection enabled
Get-MgDirectoryAdministrativeUnit -All |
  Select-Object DisplayName, Visibility, IsMemberManagementRestricted, Id | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "AdministrativeUnit.ReadWrite.All" -NoWelcome
# Create a Restricted Management Administrative Unit to shield C-Suite / Tier-1 Staff from Helpdesk MFA resets
New-MgDirectoryAdministrativeUnit -BodyParameter @{
    DisplayName                  = "AU-Tier1-Executives-Restricted"
    Description                  = "Blocks tenant-wide User/Auth/Helpdesk Admins from resetting VIP passwords or MFA"
    IsMemberManagementRestricted = $true
}`,
  },

  {
    id: 'AUTH-01',
    domainId: 'auth-passwordless',
    title: 'Migrate Legacy MFA & SSPR to Unified Auth Methods',
    subtitle: 'Complete mandatory cutover from retired per-user MFA & legacy SSPR blades with zero user lockout',
    oneLiner:
      'Safely consolidates legacy per-user MFA and legacy SSPR method checkboxes into the single unified Entra Authentication Methods policy.',
    license: 'Entra ID Free / P1 / P2',
    minRole: 'Authentication Policy Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/AuthenticationMethodsMenuBlade/~/AdminAuthMethods',
    steps: [
      {
        stepNumber: 1,
        title: 'Launch Unified Migration Wizard or Check Migration State',
        where: 'Protection → Authentication methods → Policies → Manage migration',
        screenshots: [
          {
            src: 'screenshots/orig-auth_mig-1.png',
            caption: 'Entra Authentication methods blade: Launching "Manage migration" from Pre-migration / In-progress',
          },
          {
            src: 'screenshots/orig-auth_mig-2.png',
            caption: 'Reviewing current legacy MFA & SSPR enabled methods before unified policy cutover',
          },
        ],
        clicks: [
          'Open Protection → Authentication methods → Policies.',
          'Click "Manage migration" (or use the automated migration wizard) and set state to "Migration in progress" first — in this transition mode, Entra honors BOTH legacy policies and the new Unified blade while you audit.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Scope Unified Methods by Group & Complete Cutover',
        where: 'Authentication methods → Policies → [Method] → Finish migration',
        screenshots: [
          {
            src: 'screenshots/orig-auth_mig-3.png',
            caption: 'Completing migration so legacy MFA Service Settings & SSPR method checkboxes are retired cleanly',
          },
        ],
        clicks: [
          'Enable strong methods (Passkeys FIDO2, Microsoft Authenticator with Number Matching + App/Location Context, Temporary Access Pass) for All Users.',
          'Scope weak SMS / Voice Telephony ONLY to a legacy exception group (never All Users!).',
          'Uncheck legacy MFA/SSPR checkboxes, then switch Manage migration → "Migration complete"!',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Mandatory Platform Cutover', text: 'Microsoft deprecated the legacy cloud per-user MFA portal and legacy SSPR Authentication Methods blade. Until you switch state to "Migration complete", disabling SMS in the new blade STILL leaves SMS active for users if SMS remained checked in the old legacy blade!' },
      ],
      exclusions: [
        { tag: 'CLEAR PER-USER MFA', color: 'emerald', item: 'Convert Legacy "Enabled / Enforced" Per-User MFA States to "Disabled"', note: 'Users stuck in legacy per-user "Enforced" state get prompted for MFA on EVERY login regardless of Conditional Access exclusions or Trusted rules!' },
        { tag: 'TRAP DURING IN-PROGRESS', color: 'rose', item: '"Migration In Progress" Is a Logical OR Union of Old + New Blades!', note: 'Read the SMS loophole nuance on the right!' },
      ],
      nuances: [
        {
          title: 'The "Migration In Progress" SMS Loophole!',
          body: 'Many admins turn OFF "SMS" inside Protection → Authentication methods, leave the tenant on "Migration in progress", and think SMS MFA is disabled. WRONG! While in "Migration in progress", Entra evaluates (Legacy MFA Blade OR Legacy SSPR Blade OR Unified Blade). SMS is ONLY truly blocked once you uncheck it in legacy blades OR flip the tenant to "Migration complete"!',
        },
        {
          title: 'System-Preferred Multifactor Authentication (Always Force Enabled!)',
          body: 'Under Authentication methods → Settings → System-preferred multifactor authentication = Enabled: if a user has BOTH weak SMS and strong Authenticator/FIDO2 registered, Entra automatically prompts their strongest registered method first, preventing attackers from clicking "Sign in another way → Text my phone" when combined with Authentication Strengths!',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Disabled SMS in Unified Authentication Methods, yet users can still pick "Text +XX XXXX" at login',
        cause: 'Tenant migration status is still "Pre-migration" or "Migration in progress" with Mobile Phone checked in legacy MFA/SSPR.',
        fix: 'Advance Manage migration to "Migration complete" after verifying every required modern method is enabled in the Unified policy.',
      },
      {
        issue: 'Specific user gets prompted for MFA even when excluded from Conditional Access',
        cause: 'User still has legacy Per-User MFA state set to "Enabled" or "Enforced" from years ago.',
        fix: 'Clear legacy per-user StrongAuthenticationRequirements on that user so Conditional Access governs 100% of prompts.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(14d) and ResultType == 0
| mv-expand Auth = parse_json(AuthenticationDetails)
| summarize Count=count() by Method=tostring(Auth.authenticationMethod)
| order by Count desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Policy.Read.All" -NoWelcome
# Check current tenant Authentication Methods Migration State (preMigration | migrationInProgress | migrationComplete)
(Invoke-MgGraphRequest -Method GET -Uri "https://graph.microsoft.com/beta/policies/authenticationMethodsPolicy").policyMigrationState`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.AuthenticationMethod" -NoWelcome
# Enable System-Preferred MFA Tenant-Wide & Set Migration State to migrationComplete (Run ONLY after verifying Unified Methods!)
Invoke-MgGraphRequest -Method PATCH -Uri "https://graph.microsoft.com/beta/policies/authenticationMethodsPolicy" -Body (@{
    policyMigrationState = "migrationComplete"
    systemCredentialPreferences = @{ state = "enabled"; includeTargets = @( @{ id = "all_users"; targetType = "group" } ) }
} | ConvertTo-Json -Depth 5)`,
  },

  {
    id: 'AUTH-02',
    domainId: 'auth-passwordless',
    title: 'Temporary Access Pass (TAP) & Passkeys (FIDO2)',
    subtitle: 'Zero-password Day-1 onboarding with TAP and device-bound Passkeys in Authenticator / YubiKeys',
    oneLiner:
      'Eliminates temporary new-hire passwords using One-Time Temporary Access Passes (TAP) to bootstrap hardware-bound Passkeys (FIDO2).',
    license: 'Entra ID Free / P1',
    minRole: 'Authentication Policy Administrator / Authentication Admin',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/AuthenticationMethodsMenuBlade/~/AdminAuthMethods',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable One-Time Temporary Access Pass (TAP) Policy',
        where: 'Protection → Authentication methods → Policies → Temporary Access Pass',
        screenshots: [
          {
            src: 'screenshots/orig-tap-2.png',
            caption: 'Enabling Temporary Access Pass in Authentication methods',
          },
          {
            src: 'screenshots/orig-tap-3.png',
            caption: 'Hardening TAP parameters: Default lifetime 1 hour, Maximum 8 hours, One-time use = Yes',
          },
        ],
        clicks: [
          'Open Temporary Access Pass → flip Enable = Yes (All users, or Onboarding group).',
          'Click Configure tab → set Default lifetime = 1 hour, Maximum lifetime = 4–8 hours, and Require one-time use = Yes → Save.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Enable Passkeys (FIDO2) with Attestation & Optional AAGUID Filtering',
        where: 'Authentication methods → Policies → Passkey (FIDO2)',
        screenshots: [
          {
            src: 'screenshots/orig-passkey-2.png',
            caption: 'Passkey (FIDO2) configuration: Enforce attestation = Yes & Self-service set up = Yes',
          },
          {
            src: 'screenshots/orig-passkey-1.png',
            caption: 'Allowing specific enterprise AAGUIDs (Microsoft Authenticator iOS/Android + YubiKey 5 FIPS)',
          },
        ],
        clicks: [
          'Open Passkey (FIDO2) → Enable = Yes → Configure: Allow self-service set up = Yes, Enforce attestation = Yes.',
          'If enforcing key restrictions: if you want mobile Passkeys inside Microsoft Authenticator to work alongside hardware YubiKeys, you MUST include Microsoft Authenticator\'s iOS (90a3ccdf-635c-4729-a248-9b709135078f) and Android (de1e552d-db1d-4423-a619-566b625cdc84) AAGUIDs!',
        ],
        copyValue: '90a3ccdf-635c-4729-a248-9b709135078f',
      },
      {
        stepNumber: 3,
        title: 'Issue TAP to New Hire / Lost-Phone Employee & Register Passkey',
        where: 'Users → [User] → Authentication methods → + Add authentication method → Temporary Access Pass',
        screenshots: [
          {
            src: 'screenshots/orig-passkey-3.png',
            caption: 'Passkey profile management for distinct admin vs general workforce FIDO2 policies',
          },
        ],
        clicks: [
          'Verify employee identity over live video call / manager badge check (stopping Scattered Spider helpdesk social engineering!).',
          'Generate a 1-hour One-Time TAP and direct user to https://aka.ms/mysecurityinfo to enroll their Passkey in Authenticator or FIDO2 key.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Scattered Spider Helpdesk Hardening', text: 'Threat actors call IT helpdesks pretending to be locked-out employees asking for a TAP or MFA reset. Never issue a TAP over unverified phone/email — require live video ID check or automated HR Lifecycle Workflow delivery to the hiring manager!' },
      ],
      exclusions: [
        { tag: 'AAGUID GOTCHA', color: 'rose', item: 'Turning On "Enforce Key Restrictions" Without Authenticator AAGUIDs Blocks Mobile Passkeys!', note: 'If you allowlist only YubiKey AAGUIDs, iOS/Android Microsoft Authenticator Passkey enrollment fails immediately unless both Authenticator AAGUIDs are also added (or deployed via separate Passkey Profiles!).' },
      ],
      nuances: [
        {
          title: 'Bluetooth Proximity Check Requirement for Mobile Passkeys (CTAP2 Cross-Device)',
          body: 'When a user signs into a Windows/macOS browser using a Passkey stored inside Microsoft Authenticator on their iPhone/Android, the laptop and phone perform a cryptographic Bluetooth Low Energy (BLE) proximity handshake while scanning the QR code! This physically proves the phone is within ~3 meters of the laptop — stopping remote QR phishing — BUT means Corporate VDI/Citrix or PCs with Bluetooth disabled via Intune GPO cannot scan mobile passkeys (use WHfB or USB YubiKey there)!',
        },
        {
          title: 'Synced Passkeys (iCloud Keychain / Google Password Manager) vs. Device-Bound Passkeys',
          body: 'Setting "Enforce attestation = Yes" blocks consumer synced passkeys (iCloud/Google/1Password) that lack FIDO MDS hardware attestation, ensuring keys stay cryptographically bound to the physical Authenticator Secure Enclave / TPM / YubiKey.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'User scanning Passkey QR code on Windows laptop gets "Bluetooth is turned off / Can\'t connect to phone"',
        cause: 'Cross-device WebAuthn Passkey ceremony requires Bluetooth enabled on BOTH laptop and mobile phone.',
        fix: 'Allow Bluetooth in Intune Endpoint Security for workstations, or enroll Windows Hello for Business directly on that laptop.',
      },
      {
        issue: 'Passkey registration in Microsoft Authenticator fails with "Your organization doesn\'t allow this security key"',
        cause: 'Enforce attestation = Yes OR Key Restrictions allowlist is missing iOS (90a3ccdf...) & Android (de1e552d...) Authenticator AAGUIDs, or iOS App Attest reached Apple firewall block.',
        fix: 'Add both Microsoft Authenticator AAGUIDs to the allowed AAGUID list under Passkey (FIDO2) → Configure.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName has_any ("Temporary Access Pass", "Admin registered security info", "User registered security info")
| extend Actor = tostring(InitiatedBy.user.userPrincipalName), TargetUser = tostring(TargetResources[0].userPrincipalName)
| project TimeGenerated, OperationName, Actor, TargetUser, Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "UserAuthenticationMethod.ReadWrite.All" -NoWelcome
# Issue a 60-minute One-Time Temporary Access Pass (TAP) via PowerShell for a verified onboarding employee
New-MgUserAuthenticationTemporaryAccessPassMethod -UserId "<USER-UPN>" -BodyParameter @{
    LifetimeInMinutes = 60
    IsUsableOnce      = $true
} | Select-Object TemporaryAccessPass, LifetimeInMinutes, IsUsableOnce`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.AuthenticationMethod" -NoWelcome
# Enable Passkeys (FIDO2) with Hardware Attestation Enforced
Update-MgPolicyAuthenticationMethodPolicyAuthenticationMethodConfiguration -AuthenticationMethodConfigurationId "Fido2" -BodyParameter @{
    "@odata.type"             = "#microsoft.graph.fido2AuthenticationMethodConfiguration"
    State                     = "enabled"
    IsSelfServiceRegistrationAllowed = $true
    IsAttestationEnforced     = $true
}`,
  },

  {
    id: 'APP-02',
    domainId: 'apps-oauth',
    title: 'Workload Identities CA & SAML Signing Cert Lifecycle',
    subtitle: 'Fence non-human Service Principals to Trusted IPs/Risk & automate SAML SSO certificate rollovers',
    oneLiner:
      'Protects non-human Service Principals from stolen client-secret replay outside Azure/Office IPs and prevents SAML SSO certificate expiry outages.',
    license: 'Entra Workload ID Premium (SPN CA) / Entra ID P1 (SAML SSO)',
    minRole: 'Conditional Access Admin / Cloud Application Admin',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/Policies',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Conditional Access Policy Targeting Workload Identities',
        where: 'Protection → Conditional Access → + Create new policy → Assignments → Workload identities',
        screenshots: [
          {
            src: 'screenshots/orig-workload_ca-1.png',
            caption: 'Scoping Conditional Access to Workload Identities (Single-tenant Service Principals) on Risk or Location',
          },
        ],
        clicks: [
          'Click + Create new policy → under Assignments dropdown, change "Users" to "Workload identities (Preview/GA)"!',
          'Select "All owned service principals" (or specific high-privilege SPNs with Graph Application permissions).',
          'Under Conditions: configure Locations → Include Any location, Exclude your Azure VNet NAT Gateways / Corporate Egress Named Locations (OR configure Service principal risk = High/Medium) → Grant: Block access!',
        ],
      },
      {
        stepNumber: 2,
        title: 'Stage Zero-Downtime SAML SSO Certificate Rollover & SCIM',
        where: 'Applications → Enterprise applications → [SAML App] → Single sign-on → SAML Certificates',
        screenshots: [
          {
            src: 'screenshots/app-ent-apps-list.png',
            caption: 'Managing Enterprise Application SAML SSO signing certificates & notification emails',
          },
        ],
        clicks: [
          'Open SAML Certificates → verify "Notification Email" points to a monitored IAM team DL/ServiceNow queue (not an ex-admin\'s personal email!).',
          '30 days before expiry: click Edit → "+ New certificate" → Save (creates an Inactive staged cert alongside the Active cert).',
          'Upload the new Inactive cert (or Federation Metadata URL) to the SaaS vendor, schedule a 5-min cutover window, click "..." → "Make certificate active", and test SSO.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Stolen Client Secret Containment', text: 'If a developer commits a Graph Client Secret to GitHub, Workload Identity Conditional Access blocks the attacker from exchanging that secret from an external VPS IP — even though the attacker possesses the valid secret!' },
      ],
      exclusions: [
        { tag: 'ONLY SINGLE-TENANT SPNs', color: 'sky', item: 'Workload Identity CA Only Applies to Single-Tenant Owned Service Principals', note: 'Microsoft first-party SPNs, Managed Identities, and multi-tenant 3rd-party SaaS SPNs registered in external vendor tenants cannot be targeted by Workload Identity CA.' },
      ],
      nuances: [
        {
          title: 'Managed Identities Are Excluded from Workload Identity CA by Design',
          body: 'System-assigned and User-assigned Azure Managed Identities already bind token acquisition to the underlying Azure fabric host and cannot export credentials externally.',
        },
        {
          title: 'App Instance Property Lock Stops Attackers Adding Backdoor Secrets to Vendor Service Principals!',
          body: 'Many admins don\'t realize you can add credentials not only to an App Registration, but ALSO directly onto a local Enterprise Application (Service Principal) object via Graph API! Enable App Instance Property Lock on sensitive apps so rogue credentials cannot be injected.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'GitHub Actions / SaaS CI pipeline fails token acquisition with AADSTS53003 after Workload CA enabled',
        cause: 'GitHub-hosted runners use dynamic Azure public IP pools not included in your Named Location.',
        fix: 'Either deploy self-hosted runners behind your static Azure NAT Gateway IP, OR scope Location Block solely to static-egress internal SPNs while applying Service Principal Risk = Medium/High Block globally.',
      },
    ],
    diagnosticKql: `AADServicePrincipalSignInLogs
| where TimeGenerated > ago(14d)
| summarize Calls=count(), Failures=countif(ResultType != 0), DistinctIPs=make_set(IPAddress, 10)
  by ServicePrincipalName, ServicePrincipalId, ResourceDisplayName
| where array_length(DistinctIPs) > 3 or Failures > 0
| order by Calls desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Application.Read.All" -NoWelcome
# Audit all SAML Enterprise Applications with SSO Signing Certificates expiring within 60 days!
$Cutoff = (Get-Date).AddDays(60)
Get-MgServicePrincipal -Filter "preferredSingleSignOnMode eq 'saml'" -All -Property DisplayName,AppId,PasswordCredentials,KeyCredentials,NotificationEmailAddresses |
  ForEach-Object {
      $Sp = $_
      foreach ($K in $Sp.KeyCredentials | Where-Object { $_.Usage -eq 'Sign' -and $_.EndDateTime -lt $Cutoff }) {
          [PSCustomObject]@{ SAMLApp=$Sp.DisplayName; Expires=$K.EndDateTime; NotifyEmails=($Sp.NotificationEmailAddresses -join ',') }
      }
  } | Sort-Object Expires | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
# Block High-Risk Compromised Service Principals / Workload Identities Globally
New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName = "APP02-WorkloadIdentities-HighRisk-Block"
    State       = "enabledForReportingButNotEnforced"
    Conditions  = @{
        ClientApplications         = @{ IncludeServicePrincipals = @("ServicePrincipalsInMyTenant") }
        Applications               = @{ IncludeApplications = @("All") }
        ServicePrincipalRiskLevels = @("high")
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("block") }
}`,
  },

  {
    id: 'HYB-01',
    domainId: 'hybrid-sync',
    title: 'Hybrid Sync Hardening & WHfB Cloud Kerberos Trust',
    subtitle: 'Block soft-match cloud admin takeover, harden Entra Connect/Cloud Sync & deploy passwordless on-prem SSO',
    oneLiner:
      'Treats Entra Connect / Cloud Sync as Tier-0, blocks on-prem AD soft-match hijacking of cloud admins, and enables Windows Hello on-prem SMB SSO.',
    license: 'Entra ID Free / P1',
    minRole: 'Hybrid Identity Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/~/Sync',
    steps: [
      {
        stepNumber: 1,
        title: 'Treat Sync Servers as Tier-0 & Audit Cloud Sync / Connect Health',
        where: 'Hybrid management → Microsoft Entra Connect → Cloud sync / Connect Sync',
        screenshots: [
          {
            src: 'screenshots/orig-cloud_sync-2.png',
            caption: 'Managing Entra Cloud Sync / Connect Sync health, scoped OUs & agent high availability',
          },
          {
            src: 'screenshots/orig-cloud_sync-3.png',
            caption: 'Scoping Active Directory OUs & groups so Tier-0 on-prem Domain Admins NEVER sync to Entra ID!',
          },
        ],
        clicks: [
          'Filter out On-Premises Tier-0 Admin OUs (Domain Admins, Enterprise Admins, Schema Admins) from Entra Connect / Cloud Sync — on-prem admins must NEVER sync to cloud, and cloud Global Admins must be 100% cloud-only!',
          'Enable Password Hash Sync (PHS) even if you run Federation/PTA so Leaked Credential detection and DR failover work.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Block Cloud Object Takeover via SMTP Soft-Match / Hard-Match',
        where: 'Microsoft Graph PowerShell → OnPremisesSyncBehavior / Directory Sync Settings',
        screenshots: [
          {
            src: 'screenshots/orig-cloud_sync-1.png',
            caption: 'Hybrid Identity architecture boundary between On-Premises AD DS and Microsoft Entra ID',
          },
        ],
        clicks: [
          'CRITICAL TIER-0 ATTACK PATH: By default in older tenants, if an attacker compromises on-prem AD and creates an AD user matching the UPN/ProxyAddress of a cloud-only Entra admin, sync can soft-match and overwrite the cloud account!',
          'Verify Microsoft\'s BlockSoftMatch / BlockCloudObjectTakeoverThroughHardMatch protections are enabled (script in Tab 4) and never assign Directory Roles to synced accounts.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Deploy Windows Hello for Business Cloud Kerberos Trust (No PKI Needed!)',
        where: 'On-Prem AD PowerShell (AzureADHybridAuthenticationManagement) + Intune WHfB Policy',
        screenshots: [
          {
            src: 'screenshots/orig-passkey-2.png',
            caption: 'Enabling passwordless Windows Hello for Business with seamless On-Prem SMB/Kerberos SSO',
          },
        ],
        clicks: [
          'Run Set-AzureADKerberosServer on an on-prem system to create the read-only AzureADKerberos RODC object in AD (takes 2 minutes — zero PKI certificate templates required!).',
          'Push Intune policy: UsePassportForWork = True + UseCloudTrustForOnPremAuth = True so Entra Joined Autopilot laptops access on-prem SMB file shares & print servers seamlessly with Face/Fingerprint!',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Strict Plane Separation', text: 'Compromise of On-Prem AD should NOT automatically equal compromise of Entra Tier-0, and vice versa. Keep Cloud Admins 100% cloud-only, On-Prem Domain Admins 100% unsynced, and isolate the Entra Connect server alongside Domain Controllers.' },
      ],
      exclusions: [
        { tag: 'MSOL_ CONNECTOR ACCOUNT', color: 'rose', item: 'Never Grant Domain Admin to the MSOL_****** AD DS Connector Account!', note: 'MSOL_ only needs Replicating Directory Changes (+ Filtered Set only if PHS enabled) and writeback attributes on user/group OUs — Domain Admin lets anyone dumping Entra Connect DB own the entire forest!' },
      ],
      nuances: [
        {
          title: 'Entra Connect Sync vs. Entra Cloud Sync — When to Choose Which?',
          body: 'Entra Cloud Sync uses lightweight stateless agents (supports 3+ active HA agents simultaneously and disconnected M&A multi-forest ADs without network trust to a central SQL server!), BUT Cloud Sync does NOT currently sync Device objects for Hybrid Entra Join! If you still require Hybrid Entra Joined PCs or large >150k group memberships, keep Entra Connect Sync (or run Cloud Sync purely for an acquired M&A forest).',
        },
        {
          title: 'AzureADKerberos Key Rotation Every 30 Days',
          body: 'Rotate the krbtgt_AzureAD Kerberos decryption key every 30 days via Set-AzureADKerberosServer -RotateServerKey as part of standard AD Tier-0 credential hygiene.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Entra Joined laptop using WHfB PIN/Face prompts for password when opening \\\\fileserver\\share',
        cause: 'Either UseCloudTrustForOnPremAuth Intune policy didn\'t apply, or client lack line-of-sight DNS/port 88 Kerberos to an on-prem Windows Server 2016+ Domain Controller.',
        fix: 'Run "dsregcmd /status" (confirm CloudTGT : YES) and "klist cloud_debug" on the laptop to verify Cloud Kerberos TGT issuance.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(14d)
| where LoggedByService == "Directory Synchronization" or OperationName has "OnPremises"
| project TimeGenerated, OperationName, Actor=tostring(InitiatedBy.user.userPrincipalName), Target=tostring(TargetResources[0].displayName), Result`,
    diagnosticPs: `Connect-MgGraph -Scopes "Directory.Read.All", "Organization.Read.All" -NoWelcome
# Check Entra Directory Sync status, last sync timestamp & Password Hash Sync state
Get-MgOrganization | Select-Object DisplayName, OnPremisesSyncEnabled, OnPremisesLastSyncDateTime, OnPremisesLastPasswordSyncDateTime`,
    deployPs: `Connect-MgGraph -Scopes "OnPremisesPublishingProfiles.ReadWrite.All", "Directory.ReadWrite.All" -NoWelcome
# Verify Hybrid Sync Security Features (BlockSoftMatch / BlockCloudObjectTakeoverThroughHardMatch) via Graph Beta
Invoke-MgGraphRequest -Method GET -Uri "https://graph.microsoft.com/beta/directory/onPremisesSynchronization" | ConvertTo-Json -Depth 5`,
  },

  {
    id: 'GOV-01',
    domainId: 'governance-jml',
    title: 'JML Lifecycle Workflows, Access Packages & Access Reviews',
    subtitle: 'Automate Pre-Hire TAP & T+0 Leaver offboarding, self-service Access Packages & quarterly recertification',
    oneLiner:
      'Automates employee Day-1 onboarding, instant T+0 offboarding token wipe, self-service Access Packages, and quarterly CA exclusion / Guest Access Reviews.',
    license: 'Entra ID Governance (Lifecycle Workflows) / Entra ID P2 (Access Reviews & Packages)',
    minRole: 'Identity Governance Administrator / Lifecycle Workflows Admin',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ERM/DashboardBlade',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Automated Joiner & T+0 Leaver Lifecycle Workflows',
        where: 'Identity governance → Lifecycle Workflows → Workflows → + Create workflow',
        screenshots: [
          {
            src: 'screenshots/orig-access_rev-1.png',
            caption: 'Identity Governance overview & automated review / lifecycle templates',
          },
        ],
        clicks: [
          'Joiner Template (Pre-Hire -3 Days): Trigger on employeeHireDate → Generate Temporary Access Pass and email it directly to the user\'s Manager + add to Day-1 onboarding groups.',
          'Leaver Template (Real-Time / Scheduled T+0): Trigger on employeeLeaveDateTime → (1) Disable account, (2) Revoke all refresh tokens, (3) Remove all group memberships, (4) Remove all M365 licenses!',
        ],
      },
      {
        stepNumber: 2,
        title: 'Publish Entitlement Management Access Packages (With SoD)',
        where: 'Identity governance → Entitlement management → Access packages → + New access package',
        screenshots: [
          {
            src: 'screenshots/orig-access_rev-2.png',
            caption: 'Configuring structured governance templates across Groups, Teams, Apps & SharePoint sites',
          },
        ],
        clicks: [
          'Bundle Security Groups + Enterprise Apps + SharePoint Sites into a single business Access Package (e.g. "Finance SAP & PowerBI Bundle") published at https://myaccess.microsoft.com.',
          'Require Stage 1 Manager Approval + Stage 2 Resource Owner Approval, 180-day auto-expiration, and Incompatible Access Packages (Separation of Duties so Accounts Payable cannot also hold Vendor Master Creation!).',
        ],
      },
      {
        stepNumber: 3,
        title: 'Schedule Quarterly Access Reviews on CA Exclusions & B2B Guests',
        where: 'Identity governance → Access reviews → + New access review',
        screenshots: [
          {
            src: 'screenshots/orig-access_rev-3.png',
            caption: 'Creating recurring Quarterly Access Reviews for Teams/Groups or Directory Roles with Auto-Apply',
          },
        ],
        clicks: [
          'Target (1) All Guest Users across Teams & Groups and (2) Every Conditional Access Exclusion Group (e.g. SG-CA-Allow-TeamsRooms / CLI exceptions)!',
          'Enable Decision helpers ("No sign-in within 30 days"), set Recurrence = Quarterly, check "Auto apply results to resource", and set "If reviewers don\'t respond = Remove access"!',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Close the "Permanent Exception Creep" Hole', text: 'Every enterprise accumulates hundreds of forgotten users inside Conditional Access exclusion groups and stale B2B vendor accounts. Auto-applied Quarterly Access Reviews with "If reviewers don\'t respond = Remove access" force automatic hygiene.' },
      ],
      exclusions: [
        { tag: 'NEVER AUTO-REMOVE', color: 'rose', item: 'Do NOT Put Break-Glass Accounts Under "No Sign-In 30d → Auto-Remove" Reviews!', note: 'Break-Glass accounts purposefully sit idle for 89 days between fire drills — auto-removing them from SG-Tier0-BreakGlass locks you out!' },
      ],
      nuances: [
        {
          title: 'employeeLeaveDateTime Must Be Stored in UTC ISO-8601 Format!',
          body: 'Lifecycle Workflows trigger Leaver tasks based on the user\'s employeeLeaveDateTime attribute synced from Workday / SuccessFactors / AD. Always write the exact UTC termination timestamp (e.g., 2026-12-18T17:00:00Z) — writing midnight 00:00:00Z disables the employee at the START of their final shift instead of 5 PM local time!',
        },
        {
          title: 'For Immediate Hostile Terminations, Use "Run On Demand"!',
          body: 'Scheduled Lifecycle Workflows run every 1–3 hours by default. For an immediate HR termination, open Lifecycle Workflows → Leaver Workflow → click "Run on demand", pick the user, and execute all 4 offboarding tasks in <60 seconds!',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Leaver Lifecycle Workflow didn\'t fire on employee\'s last day',
        cause: 'HR sync didn\'t populate employeeLeaveDateTime, or user fell outside workflow execution scope.',
        fix: 'Verify employeeLeaveDateTime via Graph PowerShell (Get-MgUser -Property EmployeeLeaveDateTime) and check Workflow History → Runs.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where LoggedByService in ("LifecycleWorkflows", "EntitlementManagement", "AccessReviews")
| project TimeGenerated, LoggedByService, OperationName, Target=tostring(TargetResources[0].displayName), Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "User.Read.All" -NoWelcome
# Audit users whose employeeLeaveDateTime has ALREADY PASSED yet AccountEnabled is STILL TRUE!
$Now = Get-Date
Get-MgUser -All -Property UserPrincipalName,AccountEnabled,EmployeeLeaveDateTime |
  Where-Object { $_.AccountEnabled -eq $true -and $_.EmployeeLeaveDateTime -and $_.EmployeeLeaveDateTime -lt $Now } |
  Select-Object UserPrincipalName, AccountEnabled, EmployeeLeaveDateTime | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "AccessReview.ReadWrite.All" -NoWelcome
# List all active Access Review definitions & verify AutoApplyDecisionsEnabled == True
Get-MgIdentityGovernanceAccessReviewDefinition -All |
  Select-Object DisplayName, Status, @{N='AutoApply';E={$_.Settings.AutoApplyDecisionsEnabled}}, @{N='IfNoResponse';E={$_.Settings.DefaultDecision}} |
  Format-Table -AutoSize`,
  },
];
