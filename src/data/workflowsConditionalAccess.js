export const CONDITIONAL_ACCESS_WORKFLOWS = [
  {
    id: 'CA-01',
    domainId: 'conditional-access',
    title: 'Block Device Code & Auth Transfer Flows',
    subtitle: 'Stop microsoft.com/devicelogin phishing & unmanaged QR session transfers',
    oneLiner:
      'Blocks OAuth 2.0 Device Code phishing (which bypasses MFA & Passkeys) and unmanaged QR session transfers while preserving Meeting Rooms.',
    license: 'Entra ID P1 / P2',
    minRole: 'Conditional Access Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/Policies',
    hasSignInAnalyzer: true,
    steps: [
      {
        stepNumber: 1,
        title: 'Audit Device Code Usage',
        where: 'Monitoring & health → Sign-in logs → + Add filters → Authentication Protocol',
        screenshots: [
          {
            src: 'screenshots/ad-signin-logs-filter.png',
            caption: 'Sign-in logs → Authentication Protocol → select Device Code & Authentication Transfer',
          },
        ],
        clicks: [
          'Open Monitoring & health → Sign-in logs (set Date to Last 1 month).',
          'Add filter Authentication Protocol → check Device Code and Apply.',
          'Note any headless Android room panels or CLI scripts before blocking.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Create Policy & Scope Users/Apps',
        where: 'Protection → Conditional Access → + Create new policy',
        screenshots: [
          {
            src: 'screenshots/ja-img-14.png',
            caption: '(1) All users + exclusions, (2) All resources, (3) Condition, (4) Block access',
          },
        ],
        clicks: [
          'Name policy: CA01-Global-AuthFlows-BlockDeviceCode',
          'Users → Include: All users | Exclude: Break-Glass group (+ headless Android MTR resource group ONLY if required).',
          'Target resources → Include: All resources (exclude Device Registration Service 01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9 ONLY if enrolling headless Android rooms via device code).',
        ],
        copyValue: '01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9',
      },
      {
        stepNumber: 3,
        title: 'Enable Authentication Flows Condition',
        where: 'Conditions → Authentication flows',
        screenshots: [
          {
            src: 'screenshots/ad-block-device-code.png',
            caption: 'Conditions (1) → Authentication flows (2) → Yes (3) → Device code flow (4) → Save (5)',
          },
        ],
        clicks: [
          'Open Conditions → Authentication flows → set Configure to Yes.',
          'Check Device code flow (and check Authentication transfer in a companion policy if you disallow QR mobile login transfer).',
          'Click Save / Done.',
        ],
      },
      {
        stepNumber: 4,
        title: 'Grant Block & Stage in Report-Only',
        where: 'Access controls → Grant → Enable policy',
        screenshots: [
          {
            src: 'screenshots/ms-report-only-impact.png',
            caption: 'View policy impact (Preview) & lockout prevention banner before switching On',
          },
        ],
        clicks: [
          'Open Grant → choose Block access → click Select.',
          'Set Enable policy to Report-only and click Create.',
          'Review "View policy impact" after 3–7 days, then switch Enable policy to On.',
        ],
      },
      {
        stepNumber: 5,
        title: 'Verify 53003 & Protocol Tracking',
        where: 'Sign-in logs → Activity Details & Original transfer method',
        screenshots: [
          {
            src: 'screenshots/ja-img-21.png',
            caption: 'Sign-in error code 53003 confirming token issuance is blocked',
          },
        ],
        clicks: [
          'Test "az login --use-device-code" with a standard user and verify error 53003.',
          'Add column "Original transfer method" in Sign-in logs to verify protocol-tracked refresh blocks.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Mandatory Baseline', text: 'Deploy in 100% of tenants. In Storm-2372 device-code phishing, victims enter the attacker\'s code on genuine microsoft.com/devicelogin — so Passkeys/FIDO2 DO NOT stop it unless this flow is blocked.' },
        { label: 'Companion QR Policy', text: 'Create a 2nd policy blocking "Authentication transfer" if employees should not scan desktop Outlook/Teams QR codes to move sessions onto unmanaged personal phones.' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: '2 Cloud-Only Break-Glass Accounts', note: 'Emergency lockout recovery with instant Sentinel P1 sign-in alerting.' },
        { tag: 'CONDITIONAL EXCLUDE', color: 'sky', item: 'Headless Android MTR Resource Accounts + DRS (01cb2876...)', note: 'Only if hardware lacks a local sign-in UI. Pair with Policy #2 blocking that group outside Trusted Office IPs.' },
        { tag: 'NEVER EXCLUDE', color: 'rose', item: 'IT Admins, Technicians, or Touch-Screen Rooms', note: 'Admins are top phishing targets; rooms signed in on their local touch screen do not use Device Code.' },
      ],
      nuances: [
        {
          title: 'Why Meeting Rooms Sign Out After Enabling — Yet Sign Back In Without Any Exclusion!',
          body: 'Rooms originally paired months ago via microsoft.com/devicelogin carry a permanent "Original transfer method = Device code flow" stamp (Protocol Tracking), so turning the policy On kills their next silent refresh. Signing them back in directly on the room touch screen / USB keyboard uses standard Interactive OAuth (NOT Device Code), minting a clean token that works forever without an exclusion group!',
        },
        {
          title: 'Protocol Tracking Breaks Partial App Exclusions',
          body: 'Never exclude a single app like SharePoint. Once a session begins via Device Code, subsequent refresh-token requests for Exchange or Teams within that session inherit the Device Code stamp and fail with 53003.',
        },
        {
          title: 'Sept 2024+ Device Registration Service (01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9) Enforcement',
          body: 'Targeting "All resources" now enforces Authentication Flows on DRS. Headless Android appliances that strictly register via device code require DRS excluded under Target resources → Exclude.',
        },
        {
          title: 'Split-Device Compliance Trap',
          body: 'Never use "Grant: Require compliant device" instead of "Block" — a phished employee completing the code on their compliant corporate laptop satisfies the browser leg while the attacker harvests the token remotely!',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Meeting Room or VS Code / Azure CLI drops offline within 1 hour of turning policy On',
        cause: 'Pre-existing refresh token was originally bootstrapped via Device Code (Protocol Tracking).',
        fix: 'Sign out completely (az account clear) and sign back in directly on screen / via normal browser WAM prompt.',
      },
      {
        issue: 'Headless Android bar fails pairing at microsoft.com/devicelogin with 53003',
        cause: 'Either tech logged in with personal IT UPN instead of Room UPN, or DRS (01cb2876...) is not excluded.',
        fix: 'Use an Incognito browser with the Room Resource UPN, add Room UPN to MTR exclusion group, and exclude App 01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9.',
      },
      {
        issue: 'SSH / WSL developer blocked from "az login --use-device-code"',
        cause: 'Headless terminal defaulted to device code.',
        fix: 'Use SSH port forwarding (ssh -L 8400:localhost:8400 host) with standard "az login", or use Managed Identities / OIDC.',
      },
    ],
    diagnosticKql: `union SigninLogs, AADNonInteractiveUserSignInLogs
| where TimeGenerated > ago(30d)
| where AuthenticationProtocol == "deviceCode" or OriginalTransferMethod =~ "deviceCodeFlow"
| extend IsDRS = (ResourceIdentity == "01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9")
| summarize Events=count(), Success=countif(ResultType==0), Blocked53003=countif(ResultType==53003), IPs=make_set(IPAddress,5)
  by UserPrincipalName, AppDisplayName, ResourceDisplayName, IsDRS, OriginalTransferMethod
| order by Success desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "AuditLog.Read.All" -NoWelcome
$Since = (Get-Date).ToUniversalTime().AddDays(-14).ToString("yyyy-MM-ddTHH:mm:ssZ")
$Filter = [uri]::EscapeDataString("createdDateTime ge $Since and (authenticationProtocol eq 'deviceCode' or originalTransferMethod eq 'deviceCodeFlow')")
$Resp = Invoke-MgGraphRequest -Method GET -Uri "https://graph.microsoft.com/beta/auditLogs/signIns?\$filter=$Filter&\$top=200" -OutputType PSObject
$Resp.value | Select-Object createdDateTime, userPrincipalName, appDisplayName, resourceDisplayName, authenticationProtocol, originalTransferMethod, @{N='ErrorCode';E={$_.status.errorCode}}, ipAddress | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName = "CA01-Global-AuthFlows-BlockDeviceCode"
    State       = "enabledForReportingButNotEnforced"
    Conditions  = @{
        Users               = @{ IncludeUsers = @("All"); ExcludeGroups = @("<BREAK-GLASS-GROUP-ID>") }
        Applications        = @{ IncludeApplications = @("All") }
        AuthenticationFlows = @{ TransferMethods = "deviceCodeFlow" }
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("block") }
}`,
  },

  {
    id: 'CA-02',
    domainId: 'conditional-access',
    title: 'Block Legacy Authentication Protocols',
    subtitle: 'Eliminate POP, IMAP, SMTP, ActiveSync, MAPI & basic auth MFA bypasses',
    oneLiner:
      'Shuts down legacy mail and Office protocols that cannot render modern MFA prompts and account for >97% of credential-stuffing compromises.',
    license: 'Entra ID P1',
    minRole: 'Conditional Access Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/Policies',
    steps: [
      {
        stepNumber: 1,
        title: 'Audit Legacy Sign-In Clients',
        where: 'Monitoring & health → Sign-in logs → + Add filters → Client app',
        screenshots: [
          {
            src: 'screenshots/ms-troubleshoot-signin.png',
            caption: 'Inspecting Sign-in events & Client app legacy protocol usage before blocking',
          },
        ],
        clicks: [
          'Open Sign-in logs → click + Add filters → select Client app.',
          'Check all legacy boxes (Exchange ActiveSync, IMAP4, POP3, SMTP, MAPI, Autodiscover, Other clients) and click Apply.',
          'Identify any scan-to-email printers, old mobile mail clients, or POP/IMAP helpdesk connectors.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Scope All Users & All Resources',
        where: 'Protection → Conditional Access → + Create new policy',
        screenshots: [
          {
            src: 'screenshots/ca-policies-list.png',
            caption: 'Conditional Access Policies blade in Microsoft Entra admin center',
          },
        ],
        clicks: [
          'Name policy: CA02-Global-LegacyAuth-AllApps-Block',
          'Users → Include: All users | Exclude: ONLY 2 Break-Glass accounts.',
          'Target resources → Include: All resources (formerly All cloud apps).',
        ],
      },
      {
        stepNumber: 3,
        title: 'Select Both Legacy Client App Categories',
        where: 'Conditions → Client apps → Configure: Yes',
        screenshots: [
          {
            src: 'screenshots/ms-ca-blank-policy.png',
            caption: 'Configuring Conditions → Client apps & Grant → Block access',
          },
        ],
        clicks: [
          'Open Conditions → Client apps → toggle Configure to Yes.',
          'UNCHECK Browser and UNCHECK Mobile apps and desktop clients (those are Modern Auth!).',
          'CHECK ONLY Exchange ActiveSync clients AND Other clients → click Done.',
          'Set Grant → Block access, stage in Report-only, verify, then switch to On.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'CIS Level 1 Mandatory', text: 'Required in every tenant. Legacy basic auth sends raw username/password headers and completely bypasses MFA policies that only target Modern Auth browsers/apps.' },
        { label: 'Defense-in-Depth Pair', text: 'Pair this CA policy with Exchange Online Authentication Policies (Set-OrganizationConfig -DefaultAuthenticationPolicy) so Basic Auth is rejected at the Exchange front-door before hitting Entra.' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: '2 Break-Glass Emergency Accounts', note: 'Standard lockout safety net.' },
        { tag: 'MIGRATE — DO NOT EXCLUDE', color: 'sky', item: 'Scan-to-Email MFPs & App Relays', note: 'Move printers/copiers to Azure Communication Services Email, Microsoft Graph sendMail, or High-Volume Email / Direct Send on locked static Office IPs.' },
        { tag: 'NEVER EXCLUDE', color: 'rose', item: 'Executives Using Native iOS/Android Mail', note: 'Modern iOS Mail & Gmail apps natively support OAuth2 Modern Auth — simply re-add the mail profile once.' },
      ],
      nuances: [
        {
          title: 'Leaving "Browser" Checked by Mistake Locks Out the Entire Company!',
          body: 'Inside Conditions → Client apps, all 4 checkboxes default to checked when you flip Configure = Yes. You MUST uncheck "Browser" and "Mobile apps and desktop clients" — leaving them checked with Grant = Block instantly blocks 100% of logins!',
        },
        {
          title: 'ROPC (Resource Owner Password Credentials) Is NOT Blocked by "Other Clients"',
          body: 'OAuth2 ROPC password grants appear as Modern Auth even though they send raw passwords without MFA. Your "All Users Require MFA" policy blocks ROPC because ROPC cannot satisfy an interactive MFA challenge.',
        },
        {
          title: 'Cached Basic Auth Tokens Take Up to 24 Hours to Expire Without Exchange Auth Policy',
          body: 'Existing IMAP/ActiveSync connections can ride cached Exchange tickets for hours after CA turns On unless you also assign a BlockBasicAuth Exchange Authentication Policy with -Confirm:$false.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'User\'s iPhone native Mail app stops syncing after policy turns On',
        cause: 'Old mail profile on the iPhone was configured years ago using legacy ActiveSync Basic Auth.',
        fix: 'Delete the Exchange account on iOS Settings → Mail → Accounts and re-add it choosing "Sign in" (switches profile to OAuth2 Modern Auth).',
      },
      {
        issue: 'Copier / ERP SMTP Auth relay fails with 535 5.7.139 Authentication unsuccessful',
        cause: 'Authenticated SMTP Submission (smtp.office365.com:587) uses legacy SMTP Auth.',
        fix: 'Migrate the app to OAuth2 SMTP / Graph API sendMail, or temporarily fence that dedicated relay account strictly to your static WAN IP in a separate CA policy.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(30d)
| where ClientAppUsed !in ("Browser", "Mobile Apps and Desktop clients", "")
| summarize Attempts=count(), Success=countif(ResultType==0) by UserPrincipalName, ClientAppUsed, AppDisplayName, IPAddress
| order by Success desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "AuditLog.Read.All" -NoWelcome
$Since = (Get-Date).ToUniversalTime().AddDays(-14).ToString("yyyy-MM-ddTHH:mm:ssZ")
$Legacy = Get-MgAuditLogSignIn -Filter "createdDateTime ge $Since and clientAppUsed ne 'Browser' and clientAppUsed ne 'Mobile Apps and Desktop clients'" -Top 200
$Legacy | Group-Object ClientAppUsed | Select-Object Name, Count`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName = "CA02-Global-LegacyAuth-AllApps-Block"
    State       = "enabledForReportingButNotEnforced"
    Conditions  = @{
        Users        = @{ IncludeUsers = @("All"); ExcludeGroups = @("<BREAK-GLASS-GROUP-ID>") }
        Applications = @{ IncludeApplications = @("All") }
        ClientAppTypes = @("exchangeActiveSync", "other")
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("block") }
}`,
  },

  {
    id: 'CA-03',
    domainId: 'conditional-access',
    title: 'Phishing-Resistant MFA Strength (Admins & All Users)',
    subtitle: 'Replace legacy "Require MFA" with Authentication Strengths (Passkeys/FIDO2/WHfB)',
    oneLiner:
      'Enforces FIDO2 Passkeys, Windows Hello for Business, or CBA for privileged admins (stopping Evilginx AiTM proxies) and MFA Strength for all users.',
    license: 'Entra ID P1',
    minRole: 'Conditional Access Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/AuthStrengths',
    steps: [
      {
        stepNumber: 1,
        title: 'Review Authentication Strengths',
        where: 'Protection → Conditional Access → Authentication strengths',
        screenshots: [
          {
            src: 'screenshots/ca-auth-strength-defs.png',
            caption: 'Built-in Authentication Strengths: MFA vs Passwordless MFA vs Phishing-resistant MFA',
          },
        ],
        clicks: [
          'Open Protection → Authentication methods first and confirm Passkeys (FIDO2) or Windows Hello for Business is enabled for your admin group.',
          'Open Conditional Access → Authentication strengths to inspect "Phishing-resistant MFA" (FIDO2, WHfB, Certificate-Based Auth ONLY).',
        ],
      },
      {
        stepNumber: 2,
        title: 'Target All 14 Tier-0 Directory Roles',
        where: 'Conditional Access → + Create new policy → Users → Directory roles',
        screenshots: [
          {
            src: 'screenshots/ca-coverage-tab.png',
            caption: 'Checking Conditional Access role & application coverage across the tenant',
          },
        ],
        clicks: [
          'Name policy: CA03-Admins-AllApps-RequirePhishResistantMFA',
          'Users → Include → Select users and groups → check Directory roles and select all 14 Tier-0 roles (Global Admin, Privileged Role Admin, Conditional Access Admin, Security Admin, Exchange/SharePoint/Intune/User/Auth Policy/Hybrid/Cloud App/App/Billing/Helpdesk Admins).',
          'Users → Exclude: 2 Break-Glass accounts (which still use dedicated FIDO2 keys!). Target resources → All resources.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Grant Require Authentication Strength',
        where: 'Access controls → Grant → Require authentication strength',
        screenshots: [
          {
            src: 'screenshots/ca-auth-strength-grant.png',
            caption: 'Selecting "Require authentication strength → Phishing-resistant MFA" in Grant Controls',
          },
        ],
        clicks: [
          'Open Grant → check "Require authentication strength" (leave legacy "Require multifactor authentication" unchecked).',
          'Select Phishing-resistant MFA from the dropdown → click Select.',
          'Create a companion policy CA03B for All Regular Users requiring "Multifactor authentication" strength.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Tier-0 Admins', text: 'Require "Phishing-resistant MFA" strength immediately for anyone holding admin roles. Standard Authenticator push notifications & SMS are trivially stolen by AiTM reverse proxies (Evilginx/Modlishka).' },
        { label: 'All Workforce & Guests', text: 'Require "Multifactor authentication" strength for All Users across All Resources (never rely on per-app MFA policies — attackers authenticate to unguarded helper APIs).' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: '2 Break-Glass Accounts', note: 'Prevent circular FIDO2 policy lockouts.' },
        { tag: 'BOOTSTRAP PATTERN', color: 'sky', item: 'New Hire First-Day Passkey Registration', note: 'Do NOT allow Temporary Access Pass (TAP) inside your everyday Admin Phishing-Resistant Strength! Instead, create a separate policy scoped to User actions → "Register security information" allowing TAP ONLY from Trusted Office IPs.' },
        { tag: 'NEVER EXCLUDE', color: 'rose', item: 'Trusted Corporate Office Network Locations', note: 'Never skip MFA just because a user is on corporate Wi-Fi/VPN — malware on one endpoint can laterally reuse passwords without MFA.' },
      ],
      nuances: [
        {
          title: 'Chicken-and-Egg Lockout: Admin Has No FIDO2 Key Registered Yet!',
          body: 'If you enforce "Phishing-resistant MFA" on an admin who only has Microsoft Authenticator Push registered, they CANNOT even log into aka.ms/mysecurityinfo to register their YubiKey/Passkey! Always verify registration via Authentication Methods → User registration details BEFORE switching from Report-only to On.',
        },
        {
          title: 'Why Built-in "Phishing-Resistant MFA" Excludes Temporary Access Pass (TAP)',
          body: 'By design, Microsoft excludes TAP from the built-in Phishing-Resistant strength because a helpdesk-issued TAP string can be phished over chat. Keep TAP restricted solely to the "Register security information" user action.',
        },
        {
          title: 'PIM Eligible Admins Are NOT Covered Until They Activate — Unless You Also Target the Group!',
          body: 'Targeting "Directory roles" in CA evaluates active role holders (and PIM eligible role holders in modern Entra CA evaluation, though best practice is ALSO assigning admins via a PIM Group and enforcing Phishing-Resistant Auth Context on PIM activation).',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Admin gets stuck in "More information required / You cannot access this right now" loop',
        cause: 'Admin has not enrolled a FIDO2 Passkey, WHfB, or CBA certificate yet.',
        fix: 'Verify registration in Protection → Authentication methods → User registration details; issue a 1-hour TAP scoped to "Register security information" so they enroll their Passkey.',
      },
      {
        issue: 'macOS / Linux admin cannot use Windows Hello for Business',
        cause: 'WHfB is Windows-only.',
        fix: 'Enroll a synced-disabled device-bound Passkey inside Microsoft Authenticator (iOS/Android) or a hardware FIDO2 security key (YubiKey).',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(14d) and ResultType == 0
| mv-expand AuthDetail = parse_json(AuthenticationDetails)
| extend Method = tostring(AuthDetail.authenticationMethod)
| summarize Logins=count() by UserPrincipalName, Method
| where Method in ("Text message", "Phone call", "Mobile app notification")`,
    diagnosticPs: `Connect-MgGraph -Scopes "UserAuthenticationMethod.Read.All" -NoWelcome
# List users capable of Phishing-Resistant MFA vs weak SMS/Push
Get-MgReportAuthenticationMethodUserRegistrationDetail -All |
  Select-Object UserPrincipalName, IsAdmin, IsMfaRegistered, IsPasswordlessCapable, @{N='Methods';E={$_.MethodsRegistered -join ','}} |
  Where-Object { $_.IsAdmin -eq $true } | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
# Built-in Phishing-resistant MFA Strength GUID: 00000000-0000-0000-0000-000000000004
New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName = "CA03-Admins-AllApps-RequirePhishResistantMFA"
    State       = "enabledForReportingButNotEnforced"
    Conditions  = @{
        Users        = @{
            IncludeRoles  = @("62e90394-69f5-4237-9190-012177145e10","194ae4cb-b126-40b2-bd5b-6091b380977d","b1be1c3e-b65d-4f19-8427-f6fa0d97feb9","e8611ab8-c189-46e8-94e1-60213ab1f814")
            ExcludeGroups = @("<BREAK-GLASS-GROUP-ID>")
        }
        Applications = @{ IncludeApplications = @("All") }
    }
    GrantControls = @{
        Operator               = "OR"
        AuthenticationStrength = @{ Id = "00000000-0000-0000-0000-000000000004" }
    }
}`,
  },

  {
    id: 'CA-04',
    domainId: 'conditional-access',
    title: 'Require Compliant Device, MAM & Token Protection',
    subtitle: 'Enforce Intune Compliance / Hybrid Join on PCs, MAM on phones & hardware TPM token binding',
    oneLiner:
      'Blocks stolen credentials or exported browser cookies from working on personal/attacker PCs by requiring an Intune-compliant or Hybrid Joined endpoint.',
    license: 'Entra ID P1 / P2 + Intune',
    minRole: 'Conditional Access Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/Policies',
    steps: [
      {
        stepNumber: 1,
        title: 'Split Desktop vs Mobile Platform Policies',
        where: 'Conditional Access → + Create new policy → Conditions → Device platforms',
        screenshots: [
          {
            src: 'screenshots/ms-what-if-conditions.png',
            caption: 'Scoping Device platforms (Windows, macOS vs iOS, Android) & testing via What If',
          },
        ],
        clicks: [
          'Create Policy A (Desktops): Conditions → Device platforms → Include Windows and macOS (and Linux if Intune-managed).',
          'Exclude Microsoft Intune Enrollment (d4ebce55-015a-49b5-a083-c84d1797ae8c) under Target Resources so brand-new laptops can actually enroll into Intune!',
        ],
        copyValue: 'd4ebce55-015a-49b5-a083-c84d1797ae8c',
      },
      {
        stepNumber: 2,
        title: 'Configure Grant Controls (OR vs AND Operator)',
        where: 'Access controls → Grant',
        screenshots: [
          {
            src: 'screenshots/ms-ca-blank-policy.png',
            caption: 'Grant Controls: Require device to be marked as compliant OR Hybrid Entra joined',
          },
        ],
        clicks: [
          'For Desktops: Check "Require device to be marked as compliant" AND "Require Microsoft Entra hybrid joined device", then set multiple controls operator to "Require ONE of the selected controls" (OR)!',
          'For BYOD iOS/Android Mobile (Policy B): Check "Require multifactor authentication" AND "Require app protection policy" with operator "Require ALL of the selected controls" (AND).',
        ],
      },
      {
        stepNumber: 3,
        title: 'Enable Session Token Protection (Windows P2)',
        where: 'Access controls → Session → Require token protection for sign-in sessions',
        screenshots: [
          {
            src: 'screenshots/ms-ca-overview.png',
            caption: 'Monitoring unmanaged & non-compliant device exposure on Conditional Access Overview',
          },
        ],
        clicks: [
          'In a dedicated Windows Exchange/SharePoint/Teams policy (Entra ID P2): open Session → check "Require token protection for sign-in sessions (Preview)".',
          'Scope Client apps to Mobile apps and desktop clients (WAM brokered apps like Outlook, Teams, OneDrive, PowerShell WAM) and test in Report-only.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Zero Trust Endpoint Gate', text: 'Once MFA is live, Device Compliance is your #2 highest-value control — even if malware steals an employee\'s MFA-satisfied session cookie, replaying it from the attacker\'s unmanaged PC fails unless the attacker\'s PC is joined & Intune-compliant.' },
      ],
      exclusions: [
        { tag: 'CRITICAL APP EXCLUDE', color: 'emerald', item: 'Microsoft Intune Enrollment & Microsoft Intune', note: 'If you target "All resources" without excluding Intune Enrollment, an un-enrolled Autopilot/BYOD PC is blocked from enrolling to become compliant!' },
        { tag: 'PLATFORM TRAP', color: 'sky', item: 'Cover "Unknown / Unsupported Platforms" Separately', note: 'Attackers spoof Linux/ChromeOS User-Agents to dodge policies scoped only to Windows/macOS. Add a catch-all policy blocking unsupported device platforms.' },
        { tag: 'NEVER DO THIS', color: 'rose', item: 'Selecting "Require ALL" (AND) on Compliant + Hybrid Joined', note: 'Cloud-only Entra Joined Autopilot laptops are NOT Hybrid AD Joined! Selecting AND instead of OR instantly locks out every modern cloud-native laptop.' },
      ],
      nuances: [
        {
          title: 'Browser Extension Required for Device Claims in Chrome / Firefox!',
          body: 'Microsoft Edge natively passes the Windows Primary Refresh Token (PRT) device compliance claim to Entra. Google Chrome on Windows requires the "Windows Accounts" GPO extension (or Windows 10/11 WebSignIn cloudap plugin), and Chrome on macOS requires Microsoft Enterprise SSO plug-in — without it, Chrome appears as an "Unregistered / Non-Compliant" device!',
        },
        {
          title: 'Token Protection Current Scope Boundaries',
          body: 'Entra Token Protection cryptographically binds refresh tokens via WAM on Windows 10/11 for Exchange, SharePoint, Teams, and Office desktop clients — do NOT target "All resources" or macOS/iOS on a Token Protection policy or non-WAM web apps will fail.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Compliant corporate Windows laptop gets blocked in Google Chrome or Firefox (works fine in Edge!)',
        cause: 'Third-party browser is not passing the Windows PRT / Device ID claim to login.microsoftonline.com.',
        fix: 'Deploy Chrome policy CloudAPAuthEnabled = 1 (or Windows Accounts extension) via Intune; have user use Microsoft Edge immediately.',
      },
      {
        issue: 'Brand-new Autopilot / OOBE laptop fails enrollment with 53000 / 53003',
        cause: 'Policy targeted All resources without excluding Microsoft Intune Enrollment.',
        fix: 'Exclude "Microsoft Intune Enrollment" (d4ebce55-015a-49b5-a083-c84d1797ae8c) under Target resources → Exclude.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(7d) and ResultType in (53000, 53003)
| extend Browser = tostring(DeviceDetail.browser), OS = tostring(DeviceDetail.operatingSystem),
         Compliant = tostring(DeviceDetail.isCompliant), Managed = tostring(DeviceDetail.isManaged),
         DeviceId = tostring(DeviceDetail.deviceId)
| summarize Failures=count() by UserPrincipalName, OS, Browser, Compliant, Managed, EmptyDeviceId=(isempty(DeviceId))
| order by Failures desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "AuditLog.Read.All" -NoWelcome
# Find sign-ins failing due to missing Device ID in third-party browsers (Chrome/Firefox without SSO extension)
Get-MgAuditLogSignIn -Filter "status/errorCode eq 53000" -Top 50 |
  Select-Object CreatedDateTime, UserPrincipalName, AppDisplayName, @{N='Browser';E={$_.DeviceDetail.Browser}}, @{N='DeviceId';E={$_.DeviceDetail.DeviceId}} | Format-Table`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName = "CA04-Desktops-AllApps-RequireCompliantOrHybrid"
    State       = "enabledForReportingButNotEnforced"
    Conditions  = @{
        Users        = @{ IncludeUsers = @("All"); ExcludeGroups = @("<BREAK-GLASS-GROUP-ID>") }
        Applications = @{ IncludeApplications = @("All"); ExcludeApplications = @("d4ebce55-015a-49b5-a083-c84d1797ae8c") }
        Platforms    = @{ IncludePlatforms = @("windows", "macOS") }
    }
    GrantControls = @{
        Operator        = "OR" # CRITICAL: Must be OR so cloud-only Entra Joined PCs pass!
        BuiltInControls = @("compliantDevice", "domainJoinedDevice")
    }
}`,
  },

  {
    id: 'CA-05',
    domainId: 'conditional-access',
    title: 'Risk-Based CA, Strict Location (CAE) & Session Controls',
    subtitle: 'Auto-remediate risky logins, revoke tokens instantly on IP drift (CAE) & restrict unmanaged sessions',
    oneLiner:
      'Combines Entra ID P2 real-time risk challenges with Continuous Access Evaluation (CAE) strict IP enforcement and non-persistent browser sessions.',
    license: 'Entra ID P2 (Risk) / P1 (CAE & Session)',
    minRole: 'Conditional Access Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/NamedLocations',
    steps: [
      {
        stepNumber: 1,
        title: 'Define Trusted Named Locations (IPv4 + IPv6)',
        where: 'Protection → Conditional Access → Named locations → + IP ranges location',
        screenshots: [
          {
            src: 'screenshots/ca-cae-strict-location.png',
            caption: 'Enabling "Strictly enforce location policies" under Session controls for CAE',
          },
        ],
        clicks: [
          'Open Named locations → + IP ranges location → add all corporate WAN egress public IPv4 AND IPv6 CIDR blocks.',
          'Check "Mark as trusted location" ONLY for true corporate-controlled egress IPs (improves Identity Protection risk scoring).',
        ],
      },
      {
        stepNumber: 2,
        title: 'Configure Sign-In Risk & User Risk Policies (P2)',
        where: 'Conditions → Sign-in risk / User risk',
        screenshots: [
          {
            src: 'screenshots/idp-signin-risk-cond.png',
            caption: 'Configuring Sign-in risk = High and Medium in Conditional Access',
          },
        ],
        clicks: [
          'Policy 5A (Sign-In Risk): Conditions → Sign-in risk = High & Medium → Grant: Require authentication strength (Phishing-resistant MFA or MFA) + Session: Sign-in frequency = Every time!',
          'Policy 5B (User Risk): Conditions → User risk = High → Grant: Require multifactor authentication AND Require password change (Operator: Require ALL).',
        ],
      },
      {
        stepNumber: 3,
        title: 'Turn On CAE Strict Location Enforcement',
        where: 'Access controls → Session → Customize continuous access evaluation',
        screenshots: [
          {
            src: 'screenshots/ca-cae-blocked.png',
            caption: 'Instant mid-session CAE block when resource sees an IP outside your Trusted Named Location',
          },
        ],
        clicks: [
          'For high-security apps restricted to Corporate Named Locations: open Session → check "Customize continuous access evaluation" → select "Strictly enforce location policies".',
          'For unmanaged browser access (if allowed): set Session → Persistent browser session = Never persistent & Sign-in frequency = 4 hours.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Entra ID P2 Self-Healing', text: 'Always migrate legacy Identity Protection risk blades into Conditional Access Risk policies! Self-remediation (Password Change + MFA) clears 80% of false-positive travel alerts without waking the SOC.' },
        { label: 'Mandatory "Every Time" Pair', text: 'On your Sign-in Risk policy, ALWAYS add Session → Sign-in frequency = Every time — otherwise an already-MFA\'d stolen token satisfies Grant = Require MFA from cache without re-prompting!' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: '2 Break-Glass Accounts', note: 'Never subject emergency recovery accounts to automated ML risk blocks — an attacker spraying your break-glass UPN could purposefully raise its risk level to lock you out!' },
        { tag: 'SPLIT-TUNNEL TRAP', color: 'rose', item: 'Do NOT Enable "Strictly Enforce Location" With Split-Tunnel VPN!', note: 'Read the CAE split-tunnel nuance on the right before enabling strict location!' },
      ],
      nuances: [
        {
          title: 'The #1 CAE Outage: Split-Tunnel VPN / Dual-Egress IP Mismatch!',
          body: 'Normally Conditional Access only checks the IP seen by login.microsoftonline.com. When you turn on "Strictly enforce location policies" (CAE), Exchange Online and SharePoint ALSO check the IP hitting outlook.office365.com! If your VPN routes login.microsoftonline.com through Corporate HQ IP, but split-tunnels Exchange/Teams straight out the user\'s home ISP IP, Exchange immediately revokes the token mid-session unless BOTH egress IPs are in your Named Location!',
        },
        {
          title: 'Never Forgot IPv6 in Named Locations!',
          body: 'Mobile hotspots and dual-stack ISPs often reach Entra over IPv6 while IT only added corporate IPv4 /24 blocks to Named Locations — causing unexpected "untrusted location" blocks.',
        },
        {
          title: 'Hybrid Users Need Password Writeback Enabled for User-Risk Self-Remediation',
          body: 'If a synced AD user triggers High User Risk -> "Require password change", Entra SSPR Password Writeback MUST be healthy on Entra Connect / Cloud Sync or the password reset fails immediately.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'VPN users get randomly kicked out of Outlook/SharePoint seconds after signing in cleanly',
        cause: 'CAE "Strictly enforce location policies" detected Exchange/SharePoint seeing a different egress IP (split-tunnel or Zscaler/proxy egress IP) than login.microsoftonline.com.',
        fix: 'Check Sign-in logs → "IP address (seen by resource)" column, and add your SASE/Proxy/Exchange egress CIDR to your Trusted Named Location.',
      },
      {
        issue: 'Break-Glass or Executive locked out due to "High User Risk" password change failure',
        cause: 'Either Break-Glass wasn\'t excluded, or SSPR wasn\'t enabled for that user.',
        fix: 'Ensure SSPR is enabled for All Users (with Password Writeback) and Break-Glass is excluded from all Risk policies.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(7d)
| where RiskLevelDuringSignIn in ("medium", "high") or RiskLevelAggregated in ("medium", "high")
| project TimeGenerated, UserPrincipalName, AppDisplayName, IPAddress, RiskLevelDuringSignIn, RiskState, RiskDetail, ResultType, ConditionalAccessStatus
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Policy.Read.All" -NoWelcome
# List all Named Locations & verify IPv4/IPv6 CIDR Trusted flags
Get-MgIdentityConditionalAccessNamedLocation | ForEach-Object {
    [PSCustomObject]@{
        DisplayName = $_.DisplayName
        IsTrusted   = $_.AdditionalProperties.isTrusted
        IpRanges    = ($_.AdditionalProperties.ipRanges | ForEach-Object { $_.cidrAddress }) -join ", "
    }
} | Format-Table -Wrap`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName = "CA05-AllUsers-MediumHighSignInRisk-EveryTimeMFA"
    State       = "enabledForReportingButNotEnforced"
    Conditions  = @{
        Users            = @{ IncludeUsers = @("All"); ExcludeGroups = @("<BREAK-GLASS-GROUP-ID>") }
        Applications     = @{ IncludeApplications = @("All") }
        SignInRiskLevels = @("medium", "high")
    }
    GrantControls   = @{ Operator = "OR"; BuiltInControls = @("mfa") }
    SessionControls = @{ SignInFrequency = @{ IsEnabled = $true; FrequencyInterval = "everyTime" } }
}`,
  },
];
