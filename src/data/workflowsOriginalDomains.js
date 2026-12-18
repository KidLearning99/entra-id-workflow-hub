export const ORIGINAL_SUGGESTED_WORKFLOWS = [
  {
    id: 'AUTH-01',
    domainId: 'auth-passwordless',
    scenarioTag: '1. Unified Auth Methods & SMS Cutover',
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
        title: 'Audit Migration State & Stage "Migration In Progress"',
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
          '**Check migration state:** Open `Protection → Authentication methods → Policies` and click **Manage migration**.',
          '**Stage transition mode:** Select **Migration in progress** — Entra evaluates a union of legacy blades + Unified methods while you map group-scoped replacements.',
          '**Clear per-user MFA traps:** Convert all legacy per-user MFA states (`Enabled` / `Enforced`) to `Disabled` so Conditional Access governs 100% of challenges.',
        ],
        fieldTable: {
          title: 'Entra Authentication Methods Migration State Behavior Matrix',
          headers: ['Migration State', 'Legacy MFA Blade', 'Legacy SSPR Blade', 'Unified Policy Blade & SMS Impact'],
          rows: [
            ['Pre-migration', 'Active (Governs)', 'Active (Governs)', 'Partial — disabling SMS here does NOT block legacy SMS!'],
            ['Migration in progress', 'Active (`OR` union)', 'Active (`OR` union)', 'Logical `OR` across all 3 blades — legacy checkboxes still allow SMS!'],
            ['Migration complete', 'Retired / Ignored', 'Retired / Ignored', '100% authoritative — group-scoped SMS block & System-Preferred enforced'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Scope Unified Methods by Group & Flip to "Migration Complete"',
        where: 'Authentication methods → Policies → [Method] → Manage migration',
        screenshots: [
          {
            src: 'screenshots/orig-auth_mig-3.png',
            caption: 'Completing migration so legacy MFA Service Settings & SSPR method checkboxes are retired cleanly',
          },
        ],
        clicks: [
          '**Enable strong methods:** Enable `Passkey (FIDO2)`, `Microsoft Authenticator` (Number Matching + App/Location Context = `Enabled`), and `Temporary Access Pass` for **All users**.',
          '**Fence weak telecom MFA:** Scope `SMS` and `Voice call` strictly to a small exception group (never **All users**!).',
          '**Force System-Preferred MFA:** Open `Authentication methods → Settings` and set **System-preferred multifactor authentication** to `Enabled`.',
          '**Finalize cutover:** Uncheck legacy MFA/SSPR methods, then set `Manage migration` to **Migration complete**.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Mandatory Platform Cutover', text: 'Microsoft retired legacy per-user MFA and standalone SSPR method controls. Until you reach `Migration complete`, turning off SMS in the new blade leaves SMS active if checked in either legacy blade!' },
      ],
      exclusions: [
        { tag: 'CLEAR PER-USER MFA', color: 'emerald', item: 'Reset Legacy "Enabled / Enforced" Per-User MFA to "Disabled"', note: 'Users left in legacy `Enforced` per-user MFA get challenged on every login regardless of Conditional Access rules.' },
        { tag: 'IN-PROGRESS TRAP', color: 'rose', item: '"Migration In Progress" Evaluates Old OR New Blades!', note: 'SMS remains usable at sign-in until unchecked in legacy blades OR state reaches `Migration complete`.' },
      ],
      nuances: [
        {
          title: 'The "Migration In Progress" SMS Loophole!',
          body: 'Disabling `SMS` inside `Authentication methods → Policies` while leaving the tenant on `Migration in progress` does NOT disable SMS if `Text code to phone` is still checked in legacy MFA Service Settings or SSPR! Flip to `Migration complete` to close the loophole.',
        },
        {
          title: 'Always Force System-Preferred MFA = Enabled',
          body: 'With System-Preferred MFA enabled, users who registered both old SMS and Authenticator/Passkey are automatically challenged with their strongest method first — preventing attackers from downgrading to SMS when paired with Authentication Strengths.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'SMS is disabled in Unified Authentication Methods, yet users still see "Text +XX XXXX" at login',
        cause: 'Tenant state is still `Pre-migration` or `Migration in progress` while Mobile Phone remains checked in legacy MFA/SSPR.',
        fix: 'Verify modern methods are enabled in the Unified policy, then advance `Manage migration` to **Migration complete**.',
      },
      {
        issue: 'Service account or user gets prompted for MFA despite Conditional Access exclusion',
        cause: 'Account still carries a legacy Per-User MFA `Enabled` or `Enforced` flag.',
        fix: 'Clear legacy per-user MFA state so Conditional Access controls all MFA prompts.',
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
    scenarioTag: '2. Onboarding TAP & Passkeys (FIDO2)',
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
        title: 'Enable Hardened One-Time Temporary Access Pass (TAP)',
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
          '**Enable TAP:** Open `Temporary Access Pass` and toggle **Enable** to `Yes` (target **All users** or your onboarding/recovery group).',
          '**Harden lifetime & single-use:** Open **Configure**, set `Default lifetime = 1 hour`, `Maximum lifetime = 4 hours`, and `Require one-time use = Yes`, then click **Save**.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Enable Passkeys (FIDO2) with Hardware Attestation & AAGUID Allowlist',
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
          '**Enforce hardware attestation:** Open `Passkey (FIDO2) → Configure`, set `Allow self-service set up = Yes` and `Enforce attestation = Yes` — blocks consumer cloud-synced passkeys.',
          '**Include Authenticator AAGUIDs:** If enabling `Enforce key restrictions`, add both Microsoft Authenticator AAGUIDs alongside your YubiKey AAGUIDs so mobile device-bound passkeys enroll cleanly!',
        ],
        copyValue: '90a3ccdf-635c-4729-a248-9b709135078f',
        fieldTable: {
          title: 'Essential Enterprise Passkey (FIDO2) AAGUID Reference',
          headers: ['Authenticator / Hardware Key', 'AAGUID', 'Platform & Attestation Note'],
          rows: [
            ['Microsoft Authenticator (iOS)', '`90a3ccdf-635c-4729-a248-9b709135078f`', 'Apple Secure Enclave + App Attest (`*.apple.com` required)'],
            ['Microsoft Authenticator (Android)', '`de1e552d-db1d-4423-a619-566b625cdc84`', 'Hardware Keystore + Google Play Integrity attestation'],
            ['YubiKey 5 Series (NFC / USB-C)', '`2fc0579f-8113-47ea-b116-bb5a8db9202a`', 'FIDO2 hardware key (ideal for VDI / Bluetooth-disabled environments)'],
            ['YubiKey 5 FIPS Series', '`c1f9a0bc-1dd2-404a-b27f-8e29047a43fd`', 'FIPS 140-2/3 validated hardware security key'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Verify Identity Out-of-Band, Issue TAP & Register Passkey',
        where: 'Users → [User] → Authentication methods → + Add authentication method → Temporary Access Pass',
        screenshots: [
          {
            src: 'screenshots/orig-passkey-3.png',
            caption: 'Passkey profile management for distinct admin vs general workforce FIDO2 policies',
          },
        ],
        clicks: [
          '**Verify caller identity:** Require live Teams video badge check or automated HR manager delivery before issuing any TAP — stops Scattered Spider helpdesk social engineering.',
          '**Bootstrap Passkey:** Issue a 60-minute One-Time TAP and direct the employee to `https://aka.ms/mysecurityinfo` to register their Authenticator Passkey or YubiKey.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Scattered Spider Helpdesk Defense', text: 'Attackers impersonate locked-out staff calling IT helpdesks to request a TAP. Never issue a TAP over voice/email alone — verify via live video + manager callback or automated Joiner Lifecycle Workflows.' },
      ],
      exclusions: [
        { tag: 'AAGUID GOTCHA', color: 'rose', item: 'Allowlisting Only YubiKey AAGUIDs Breaks Mobile Authenticator Passkeys!', note: 'Include both iOS (`90a3ccdf...`) and Android (`de1e552d...`) Authenticator AAGUIDs whenever `Enforce key restrictions = Yes`.' },
      ],
      nuances: [
        {
          title: 'Cross-Device Mobile Passkeys Require Bluetooth Low Energy (BLE) on Both Devices!',
          body: 'Signing into a Windows/macOS browser with an iPhone/Android Authenticator Passkey performs a cryptographic BLE proximity check (~3 meters) while scanning the QR code — defeating remote QR phishing! Workstations or Citrix/AVD sessions with Bluetooth disabled by GPO must use Windows Hello for Business or a USB YubiKey.',
        },
        {
          title: 'Enforce Attestation Blocks Cloud-Synced Consumer Passkeys',
          body: 'Setting `Enforce attestation = Yes` rejects exportable/synced passkeys (iCloud Keychain, Google Password Manager) lacking enterprise FIDO MDS attestation, keeping credentials hardware-bound.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Scanning Passkey QR code on laptop fails with "Bluetooth is turned off / Can\'t connect to phone"',
        cause: 'CTAP2 cross-device WebAuthn requires Bluetooth enabled on BOTH laptop and phone.',
        fix: 'Permit Bluetooth in Intune Endpoint Security on corporate laptops, or enroll Windows Hello for Business locally on that PC.',
      },
      {
        issue: 'Authenticator Passkey setup fails with "Your organization doesn\'t allow this security key"',
        cause: 'Key Restrictions allowlist is missing iOS (`90a3ccdf...`) or Android (`de1e552d...`) Authenticator AAGUIDs.',
        fix: 'Add both Microsoft Authenticator AAGUIDs under `Passkey (FIDO2) → Configure → Key restrictions`.',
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
    "@odata.type"                    = "#microsoft.graph.fido2AuthenticationMethodConfiguration"
    State                            = "enabled"
    IsSelfServiceRegistrationAllowed = $true
    IsAttestationEnforced            = $true
}`,
  },

  {
    id: 'APP-09',
    domainId: 'apps-oauth',
    scenarioTag: '9. Workload Identity CA (SPN IP/Risk)',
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
        title: 'Enforce Location & Risk Conditional Access on Workload Identities',
        where: 'Protection → Conditional Access → + Create new policy → Assignments → Workload identities',
        screenshots: [
          {
            src: 'screenshots/orig-workload_ca-1.png',
            caption: 'Scoping Conditional Access to Workload Identities (Single-tenant Service Principals) on Risk or Location',
          },
        ],
        clicks: [
          '**Switch target type:** Click `+ Create new policy` and change the Assignments dropdown from `Users` to **Workload identities**.',
          '**Scope owned SPNs:** Choose **All owned service principals** (for High/Medium Risk block) or select privileged Graph automation SPNs (for IP fencing).',
          '**Block untrusted egress & risk:** Exclude your Azure VNet NAT Gateways / Corporate Named Locations under `Locations` (or set `Service principal risk = High & Medium`) and set `Grant → Block access`.',
        ],
        fieldTable: {
          title: 'Workload Identity Conditional Access Scope & Capability Matrix',
          headers: ['Non-Human Identity Type', 'Covered by Workload CA?', 'Recommended Protection Pattern'],
          rows: [
            ['Single-Tenant Owned App / SPN', 'YES (IP + SPN Risk)', 'Block High/Medium SPN Risk + Fence privileged SPNs to Azure NAT IPs'],
            ['Azure Managed Identities', 'NO (Excluded by design)', 'Host-bound to Azure fabric IMDS — credentials cannot be exported off-VM'],
            ['Multi-Tenant 3rd-Party Vendor SPN', 'NO (External home tenant)', 'Restrict OAuth App Permissions, User Assignment Required & Property Lock'],
            ['GitHub Actions / Cloud CI Runners', 'YES (If Single-Tenant)', 'Replace secrets with Workload Identity Federation (OIDC) + self-hosted NAT IP'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Execute Zero-Downtime SAML SSO Signing Certificate Rollover',
        where: 'Applications → Enterprise applications → [SAML App] → Single sign-on → SAML Certificates',
        screenshots: [
          {
            src: 'screenshots/app-ent-apps-list.png',
            caption: 'Managing Enterprise Application SAML SSO signing certificates & notification emails',
          },
        ],
        clicks: [
          '**Fix alert routing:** Verify `Notification Email` under `SAML Certificates` points to an IAM distribution list or ticketing webhook — never an individual admin UPN.',
          '**Stage inactive cert:** 30 days before expiry, click `Edit → + New certificate → Save` to mint a staged **Inactive** certificate without disrupting live logins.',
          '**Cut over cleanly:** Upload the staged certificate (or App Federation Metadata URL) to the SaaS SP, then click `... → Make certificate active` during a 5-minute maintenance window.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Leaked Client Secret Containment', text: 'If a developer commits a client secret to GitHub, Workload Identity CA blocks the attacker from exchanging that secret for a Graph token from an outside IP — even with the valid secret!' },
      ],
      exclusions: [
        { tag: 'SINGLE-TENANT SCOPE', color: 'sky', item: 'Applies Only to Single-Tenant Owned Service Principals', note: 'First-party Microsoft SPNs, Managed Identities, and external multi-tenant SaaS SPNs are outside Workload Identity CA scope.' },
      ],
      nuances: [
        {
          title: 'Managed Identities Do Not Need Workload CA',
          body: 'System- and User-Assigned Managed Identities acquire tokens solely through the local Azure host IMDS endpoint (`169.254.169.254`) and have no exportable secret.',
        },
        {
          title: 'Enable App Instance Property Lock Against Rogue Service Principal Secrets!',
          body: 'Credentials can be attached not only to an App Registration, but ALSO directly onto a local Enterprise Application (`servicePrincipal`) via Graph! Enable **App Instance Property Lock** so attackers cannot inject backdoor certificates onto vendor SPNs.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'GitHub-hosted Actions runner fails token request with AADSTS53003 after Workload CA turns On',
        cause: 'GitHub-hosted runners egress from dynamic public IP pools outside your Named Location.',
        fix: 'Move the job to self-hosted runners behind a static Azure NAT Gateway IP, or scope IP Location Block strictly to static-egress SPNs while applying SPN Risk Block globally.',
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
    DisplayName = "APP09-WorkloadIdentities-HighRisk-Block"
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
    scenarioTag: '1. Sync Plane Isolation & Cloud Kerberos Trust',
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
        title: 'Isolate Tier-0 Admin Planes & Harden Sync Scope',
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
          '**Exclude Tier-0 AD OUs:** Filter out on-prem `Domain Admins`, `Enterprise Admins`, and `Schema Admins` OUs from sync — on-prem admins must NEVER sync to Entra, and Entra admins must be 100% cloud-only!',
          '**Enable Password Hash Sync:** Turn on **PHS** even if using Federation/PTA — powers Leaked Credential detection and instant cloud auth DR failover.',
        ],
        fieldTable: {
          title: 'Entra Connect Sync vs. Entra Cloud Sync Architecture Matrix',
          headers: ['Capability', 'Entra Connect Sync (Classic)', 'Entra Cloud Sync (Modern Agent)'],
          rows: [
            ['High Availability', 'Active + Staging Server (Manual failover)', '3+ Active Stateless Agents (Auto HA!)'],
            ['Disconnected Multi-Forest / M&A', 'Requires LDAP/network line-of-sight', 'YES (Outbound port 443 agent per forest)'],
            ['Hybrid Entra Joined Devices', 'SUPPORTED (Syncs computer objects)', 'NOT Supported (Pair Connect or go Entra Joined)'],
            ['Large Groups (>50k–150k members)', 'SUPPORTED', 'Check current group provisioning limits'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Block Cloud Admin Takeover via SMTP Soft-Match / Hard-Match',
        where: 'Microsoft Graph PowerShell → Directory OnPremisesSynchronization',
        screenshots: [
          {
            src: 'screenshots/orig-cloud_sync-1.png',
            caption: 'Hybrid Identity architecture boundary between On-Premises AD DS and Microsoft Entra ID',
          },
        ],
        clicks: [
          '**Close soft-match hijack:** Verify `BlockSoftMatch` and `BlockCloudObjectTakeoverThroughHardMatch` are enabled — stops a compromised on-prem AD from creating a matching UPN/SMTP address to overwrite a cloud-only Global Admin!',
          '**Never elevate synced users:** Audit Directory Roles monthly to ensure zero AD-synced users hold privileged Entra roles.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Deploy Windows Hello for Business Cloud Kerberos Trust (Zero PKI!)',
        where: 'On-Prem AD PowerShell (AzureADHybridAuthenticationManagement) + Intune WHfB Policy',
        screenshots: [
          {
            src: 'screenshots/orig-passkey-2.png',
            caption: 'Enabling passwordless Windows Hello for Business with seamless On-Prem SMB/Kerberos SSO',
          },
        ],
        clicks: [
          '**Create AD Kerberos object:** Run `Set-AzureADKerberosServer` on-premises to provision the virtual `AzureADKerberos` RODC object in AD — takes 2 minutes with zero Certificate Authority templates.',
          '**Push Intune Cloud Trust:** Deploy Intune WHfB settings `UsePassportForWork = True` and `UseCloudTrustForOnPremAuth = True` so cloud-native Entra Joined PCs open on-prem `\\\\server\\share` SMB paths seamlessly via Face/Fingerprint.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Strict Plane Separation', text: 'Compromising on-prem AD DS must never grant Entra Global Admin, and vice versa. Keep Entra admins cloud-only, AD Domain Admins unsynced, and treat Entra Connect servers as Tier-0 Domain Controllers.' },
      ],
      exclusions: [
        { tag: 'MSOL_ CONNECTOR LEAST PRIVILEGE', color: 'rose', item: 'Never Grant Domain Admin to the MSOL_****** AD Connector Account!', note: 'Grant only `Replicating Directory Changes` (+ `Filtered Set` for PHS) and scoped user writeback permissions — Domain Admin on `MSOL_` lets local DB extraction own the entire AD forest.' },
      ],
      nuances: [
        {
          title: 'Rotate the krbtgt_AzureAD Key Every 30 Days',
          body: 'Schedule monthly rotation of the Cloud Kerberos Trust key via `Set-AzureADKerberosServer -RotateServerKey` alongside standard AD Tier-0 hygiene.',
        },
        {
          title: 'Cloud Kerberos Trust Eliminates Hybrid Join Dependency for File Shares',
          body: 'Many organizations stay stuck on complex Hybrid AD Join solely for on-prem SMB file shares. Cloud Kerberos Trust lets 100% cloud-native Entra Joined Autopilot laptops obtain on-prem Kerberos TGTs cleanly when on LAN/VPN.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Entra Joined laptop signed in with WHfB Face/PIN still prompts for password on \\\\fileserver\\share',
        cause: '`UseCloudTrustForOnPremAuth` Intune policy has not applied, or laptop lacks DNS/TCP 88 line-of-sight to a Windows Server 2016+ DC.',
        fix: 'Run `dsregcmd /status` (verify `CloudTGT : YES`) and `klist cloud_debug` on the client to confirm Cloud Kerberos TGT retrieval.',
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
    scenarioTag: '1. JML Workflows, Access Packages & Reviews',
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
        title: 'Automate Pre-Hire Joiner & T+0 Leaver Lifecycle Workflows',
        where: 'Identity governance → Lifecycle Workflows → Workflows → + Create workflow',
        screenshots: [
          {
            src: 'screenshots/orig-access_rev-1.png',
            caption: 'Identity Governance overview & automated review / lifecycle templates',
          },
        ],
        clicks: [
          '**Configure Pre-Hire Joiner (`T-3d`):** Trigger 3 days before `employeeHireDate` to generate a One-Time TAP, email it to the hiring `Manager`, and add Day-1 baseline groups.',
          '**Configure T+0 Leaver:** Trigger on `employeeLeaveDateTime` to atomically (1) Disable sign-in, (2) Revoke all refresh tokens, (3) Strip all groups/packages, and (4) Reclaim M365 licenses.',
        ],
        fieldTable: {
          title: 'JML Lifecycle Workflow Trigger & Atomic Task Matrix',
          headers: ['JML Phase', 'HR Trigger Attribute', 'Automated Tasks Executed'],
          rows: [
            ['Joiner (Pre-Hire)', '`employeeHireDate` (-3 days)', 'Enable account + Email One-Time TAP to Manager + Assign baseline groups'],
            ['Mover (Dept Change)', '`department` / `jobTitle` change', 'Trigger Access Review on old dept packages + Notify new manager'],
            ['Leaver (Scheduled)', '`employeeLeaveDateTime` (UTC!)', 'Disable user + `revokeSignInSessions` + Remove groups/teams + Strip licenses'],
            ['Leaver (Hostile / Now)', '**Run on demand** (<60s)', 'Immediate emergency kill-switch executing all Leaver tasks on demand'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Publish Entitlement Management Access Packages with SoD',
        where: 'Identity governance → Entitlement management → Access packages → + New access package',
        screenshots: [
          {
            src: 'screenshots/orig-access_rev-2.png',
            caption: 'Configuring structured governance templates across Groups, Teams, Apps & SharePoint sites',
          },
        ],
        clicks: [
          '**Bundle app & group entitlements:** Combine Security Groups, Enterprise Apps, and SharePoint Sites into business Access Packages at `https://myaccess.microsoft.com`.',
          '**Enforce dual approval & expiry:** Require Stage-1 Manager + Stage-2 Resource Owner approval with 180-day auto-expiration.',
          '**Enforce Separation of Duties:** Mark mutually toxic packages as **Incompatible access packages** (e.g. `Vendor Master Creation` vs. `Accounts Payable Approval`).',
        ],
      },
      {
        stepNumber: 3,
        title: 'Schedule Auto-Applied Quarterly Access Reviews on CA Exclusions & Guests',
        where: 'Identity governance → Access reviews → + New access review',
        screenshots: [
          {
            src: 'screenshots/orig-access_rev-3.png',
            caption: 'Creating recurring Quarterly Access Reviews for Teams/Groups or Directory Roles with Auto-Apply',
          },
        ],
        clicks: [
          '**Target highest-risk drift:** Scope quarterly reviews to (1) **Guest users only** across all Microsoft 365 Groups/Teams and (2) **Every Conditional Access Exclusion Group** (excluding Break-Glass!).',
          '**Force fail-closed auto-apply:** Enable `No sign-in within 30 days` helper, check **Auto apply results to resource**, and set `If reviewers don\'t respond` to **Remove access**.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Eliminate Exception Creep', text: 'Temporary CA exclusions and external vendor invites silently turn permanent unless governed by Quarterly Access Reviews set to `Auto apply` + `If reviewers don\'t respond = Remove access`.' },
      ],
      exclusions: [
        { tag: 'NEVER AUTO-REMOVE', color: 'rose', item: 'Never Include SG-Tier0-BreakGlass in Idle-User Auto-Removal Reviews!', note: 'Break-Glass accounts sit unused for 89 days between quarterly fire drills — auto-removing them breaks your emergency exclusion!' },
      ],
      nuances: [
        {
          title: 'Write employeeLeaveDateTime in Exact UTC ISO-8601 Timestamp!',
          body: 'Syncing `2026-12-18T00:00:00Z` (midnight UTC) disables a US employee the evening BEFORE their final workday! Always write the shift-end UTC timestamp (e.g. `2026-12-18T23:00:00Z` for 5 PM CST).',
        },
        {
          title: 'Use "Run On Demand" for Immediate Hostile Terminations',
          body: 'Scheduled Lifecycle Workflows evaluate every 1–3 hours. For an immediate HR walk-out, open your Leaver Workflow, click **Run on demand**, and revoke tokens/access in under 60 seconds.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Leaver Lifecycle Workflow did not execute on an offboarded employee\'s last day',
        cause: 'HR provisioning did not write `employeeLeaveDateTime` in valid UTC format, or user fell outside workflow scope filter.',
        fix: 'Inspect `Get-MgUser -Property EmployeeLeaveDateTime` and review `Lifecycle Workflows → Workflow history → Runs`.',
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
