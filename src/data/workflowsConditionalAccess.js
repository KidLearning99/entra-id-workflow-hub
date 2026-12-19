export const CONDITIONAL_ACCESS_WORKFLOWS = [
  {
    id: 'CA-01',
    domainId: 'conditional-access',
    scenarioTag: '1. Device Code & QR Transfer',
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
        title: 'Audit Device Code & Auth Transfer Sign-Ins',
        where: 'Monitoring & health → Sign-in logs → + Add filters → Authentication Protocol',
        screenshots: [
          {
            src: 'screenshots/ad-signin-logs-filter.png',
            caption: 'Sign-in logs → Authentication Protocol → select Device Code & Authentication Transfer',
          },
        ],
        clicks: [
          '**Set date range:** Open `Monitoring & health → Sign-in logs` and switch Date to `Last 1 month` — captures monthly refresh cycles.',
          '**Filter protocol:** Click `+ Add filters → Authentication Protocol`, select `Device code` and `Authentication transfer`, then click **Apply**.',
          '**Catalog exceptions:** Record any headless Android Teams Room panels or SSH CLI tools before enforcing a global block.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Create Policy & Scope Users / Target Resources',
        where: 'Protection → Conditional Access → + Create new policy',
        screenshots: [
          {
            src: 'screenshots/ja-img-14.png',
            caption: '(1) All users + exclusions, (2) All resources, (3) Condition, (4) Block access',
          },
        ],
        clicks: [
          '**Name policy:** Set Name to `CA01-Global-AuthFlows-BlockDeviceCode` — follows enterprise naming standard.',
          '**Scope users:** Under `Users`, include **All users** and exclude `SG-Tier0-BreakGlass` (plus headless Android MTR resource accounts ONLY if hardware lacks a touch keyboard).',
          '**Scope resources:** Under `Target resources`, include **All resources**; exclude Device Registration Service (`01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9`) ONLY if pairing headless Android bars via device code.',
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
          '**Enable condition:** Open `Conditions → Authentication flows` and toggle **Configure** to `Yes`.',
          '**Select flows:** Check `Device code flow` — stops `microsoft.com/devicelogin` brokered token theft.',
          '**Separate QR transfer:** Deploy a companion policy checking `Authentication transfer` if your organization prohibits desktop-to-mobile QR session transfers.',
        ],
        fieldTable: {
          title: 'Authentication Flows & Resource Exclusion Matrix',
          headers: ['Setting / Target', 'Recommended Value', 'Security & Operational Impact'],
          rows: [
            ['Device code flow', 'Checked (`Grant: Block`)', 'Blocks Storm-2372 `devicelogin` phishing across CLI, Graph & M365'],
            ['Authentication transfer', 'Companion Policy (`Block`)', 'Stops Outlook/Teams desktop QR code transfer onto unmanaged phones'],
            ['DRS (`01cb2876-7ebd-...`)', 'Exclude ONLY for headless MTR', 'Required Sept 2024+ only if Android room appliances lack local UI'],
            ['Grant = Compliant Device', 'NEVER USE (Use `Block`)', 'Victim enters attacker\'s code on compliant PC — attacker still gets token'],
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Grant Block Access & Stage in Report-Only',
        where: 'Access controls → Grant → Enable policy',
        screenshots: [
          {
            src: 'screenshots/ms-report-only-impact.png',
            caption: 'View policy impact (Preview) & lockout prevention banner before switching On',
          },
        ],
        clicks: [
          '**Enforce block:** Open `Grant`, select **Block access**, and click **Select** — device code cannot be safely gated by MFA or compliance.',
          '**Stage safely:** Set `Enable policy` to **Report-only** and click **Create**.',
          '**Cut over:** Inspect **View policy impact** after 3–7 days to confirm zero unexpected room drops, then flip `Enable policy` to **On**.',
        ],
      },
      {
        stepNumber: 5,
        title: 'Verify Error 53003 & Protocol Tracking',
        where: 'Sign-in logs → Activity Details & Original transfer method',
        screenshots: [
          {
            src: 'screenshots/ja-img-21.png',
            caption: 'Sign-in error code 53003 confirming token issuance is blocked',
          },
        ],
        clicks: [
          '**Run CLI test:** Execute `az login --use-device-code` as a test user and confirm failure `AADSTS53003`.',
          '**Audit token lineage:** Add column `Original transfer method` in Sign-in logs — verifies refresh tokens originally minted via device code are also blocked.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Mandatory Baseline', text: 'Deploy in 100% of tenants. Victims enter the attacker\'s code on genuine microsoft.com/devicelogin, so even FIDO2 Passkeys do not prevent compromise unless Device Code is blocked.' },
        { label: 'Companion QR Policy', text: 'Use a second policy for "Authentication transfer" if employees must not scan desktop QR prompts to move corporate sessions onto personal phones.' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: '2 Cloud-Only Break-Glass Accounts', note: 'Emergency lockout recovery paired with 60-second Sentinel P1 sign-in alerting.' },
        { tag: 'CONDITIONAL EXCLUDE', color: 'sky', item: 'Headless Android MTR Accounts + DRS (01cb2876...)', note: 'Only for appliances without local touch UI. Fence that MTR group to Trusted Office IPs in a companion location policy.' },
        { tag: 'NEVER EXCLUDE', color: 'rose', item: 'IT Admins, Developers, or Touch-Screen Rooms', note: 'Admins are primary phishing targets; touch-screen rooms sign in locally via standard interactive OAuth.' },
      ],
      nuances: [
        {
          title: 'Why Meeting Rooms Drop Once After Enabling — Yet Re-Login Cleanly Without Exclusions',
          body: 'Rooms paired months ago via microsoft.com/devicelogin carry a permanent "Original transfer method = Device code flow" stamp (Protocol Tracking), so turning the policy On blocks their next silent refresh. Signing back in directly on the room touch screen mints a standard interactive token that refreshes forever with zero exclusion needed.',
        },
        {
          title: 'Protocol Tracking Invalidates Single-App Exclusions',
          body: 'Never exclude a single app like SharePoint. Any session bootstrapped via Device Code stamps the Primary/Refresh Token lineage, causing downstream Exchange or Teams silent refreshes to fail with 53003.',
        },
        {
          title: 'Sept 2024+ Device Registration Service (01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9) Enforcement',
          body: 'Targeting "All resources" now enforces Authentication Flows on DRS. Headless Android appliances that strictly enroll via device code require DRS excluded under Target resources → Exclude.',
        },
        {
          title: 'Split-Device Compliance Trap',
          body: 'Never choose "Grant: Require compliant device" instead of "Block" — a phished user completing the code on their compliant corporate laptop satisfies the browser check while the remote attacker receives the token.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Meeting Room or VS Code / Azure CLI drops offline within 1 hour of turning policy On',
        cause: 'Existing refresh token was originally bootstrapped via Device Code (Protocol Tracking).',
        fix: 'Clear cached credentials (`az account clear`) and sign in directly on the room touch screen or via standard browser WAM flow.',
      },
      {
        issue: 'Headless Android bar fails pairing at microsoft.com/devicelogin with 53003',
        cause: 'Technician signed in with personal admin UPN instead of Room UPN, or DRS (01cb2876...) is not excluded.',
        fix: 'Sign in via an InPrivate browser using the Room Resource UPN, add Room UPN to the MTR exclusion group, and exclude App `01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9`.',
      },
      {
        issue: 'SSH / WSL developer blocked from "az login --use-device-code"',
        cause: 'Headless terminal session defaulted to device code authentication.',
        fix: 'Use SSH localhost port forwarding (`ssh -L 8400:localhost:8400 host`) with standard `az login`, or authenticate via Managed Identity / Workload OIDC.',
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
    scenarioTag: '2. Block Legacy Auth',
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
          '**Filter legacy protocols:** Open `Sign-in logs → + Add filters → Client app` and check all legacy protocols (`Exchange ActiveSync`, `IMAP4`, `POP3`, `SMTP`, `MAPI`, `Autodiscover`, `Other clients`).',
          '**Spot legacy devices:** Identify scan-to-email MFPs, stale iOS Basic Auth mail profiles, or POP/IMAP ticketing connectors before cutover.',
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
          '**Name policy:** Set Name to `CA02-Global-LegacyAuth-AllApps-Block`.',
          '**Scope users:** Include **All users** and exclude ONLY `SG-Tier0-BreakGlass` — never exclude executives or shared mailboxes.',
          '**Scope resources:** Include **All resources** — attackers probe legacy endpoints across Exchange, SharePoint, and Graph.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Select Only Legacy Client App Categories',
        where: 'Conditions → Client apps → Configure: Yes',
        screenshots: [
          {
            src: 'screenshots/ms-ca-blank-policy.png',
            caption: 'Configuring Conditions → Client apps & Grant → Block access',
          },
        ],
        clicks: [
          '**Enable client filter:** Open `Conditions → Client apps` and toggle **Configure** to `Yes`.',
          '**Uncheck Modern Auth:** UNCHECK `Browser` and UNCHECK `Mobile apps and desktop clients` — leaving these checked blocks 100% of company logins.',
          '**Check Legacy Auth:** Keep ONLY `Exchange ActiveSync clients` and `Other clients` checked, then click **Done**.',
          '**Enforce block:** Set `Grant → Block access`, validate in **Report-only**, then switch to **On**.',
        ],
        fieldTable: {
          title: 'Conditions → Client Apps Checkbox Matrix (Prevent Tenant Lockout)',
          headers: ['Client App Checkbox', 'Required State', 'Protocols Covered & Why'],
          rows: [
            ['Browser', 'UNCHECKED', 'Modern Web OAuth2/SAML — checking this with Block locks out everyone'],
            ['Mobile apps and desktop clients', 'UNCHECKED', 'Modern Auth WAM/MSAL (Outlook, Teams, iOS Mail OAuth2)'],
            ['Exchange ActiveSync clients', 'CHECKED (`Block`)', 'Legacy EAS Basic Auth mobile mail profiles bypassing MFA'],
            ['Other clients', 'CHECKED (`Block`)', 'POP3, IMAP4, Authenticated SMTP, MAPI, EWS, Autodiscover Basic Auth'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'CIS Level 1 Mandatory', text: 'Required in every tenant. Legacy protocols transmit raw credentials and bypass MFA policies scoped only to modern browsers/apps.' },
        { label: 'Exchange Front-Door Pair', text: 'Pair with Exchange Online Authentication Policies (`Set-OrganizationConfig -DefaultAuthenticationPolicy`) to drop Basic Auth before hitting Entra.' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: '2 Break-Glass Emergency Accounts', note: 'Standard tenant recovery safety net.' },
        { tag: 'MIGRATE — DO NOT EXCLUDE', color: 'sky', item: 'Scan-to-Email Printers & App Relays', note: 'Move MFPs to Azure Communication Services Email, Graph `sendMail`, or High-Volume Email / Direct Send locked to static WAN IPs.' },
        { tag: 'NEVER EXCLUDE', color: 'rose', item: 'Executives on Native iOS / Android Mail', note: 'Apple Mail and Gmail support OAuth2 Modern Auth natively — simply delete and re-add the mail account once.' },
      ],
      nuances: [
        {
          title: 'Leaving "Browser" Checked Locks Out the Entire Company',
          body: 'All 4 checkboxes under `Conditions → Client apps` default to checked when you toggle `Configure = Yes`. Always verify `Browser` and `Mobile apps and desktop clients` are unchecked before saving `Grant = Block`.',
        },
        {
          title: 'ROPC Password Grants Appear as Modern Auth, Not "Other Clients"',
          body: 'OAuth2 Resource Owner Password Credentials (ROPC) requests bypass the Legacy Auth filter, but are automatically blocked by your "All Users Require MFA" policy (`CA-03`) because ROPC cannot complete interactive MFA.',
        },
        {
          title: 'Cached Exchange Basic Auth Tickets Persist Up to 24 Hours',
          body: 'Active IMAP/ActiveSync sessions can ride cached Exchange tickets for hours after CA turns On unless you also assign an Exchange `BlockBasicAuth` policy.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'User\'s iPhone native Mail app stops syncing after policy turns On',
        cause: 'Legacy iOS mail profile was originally provisioned years ago using ActiveSync Basic Auth.',
        fix: 'Remove the Exchange account under `iOS Settings → Mail → Accounts` and re-add via **Sign in** to upgrade to OAuth2 Modern Auth.',
      },
      {
        issue: 'Copier / ERP SMTP relay fails with "535 5.7.139 Authentication unsuccessful"',
        cause: 'Authenticated SMTP Submission (`smtp.office365.com:587`) relies on legacy SMTP Auth.',
        fix: 'Migrate to Graph `sendMail` / OAuth2 SMTP, or temporarily isolate that dedicated service account strictly to your static WAN IP in a separate CA policy.',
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
        Users          = @{ IncludeUsers = @("All"); ExcludeGroups = @("<BREAK-GLASS-GROUP-ID>") }
        Applications   = @{ IncludeApplications = @("All") }
        ClientAppTypes = @("exchangeActiveSync", "other")
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("block") }
}`,
  },

  {
    id: 'CA-03',
    domainId: 'conditional-access',
    scenarioTag: '3. Phishing-Resistant Admin MFA',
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
        title: 'Verify Passkey Enrollment & Built-In Auth Strengths',
        where: 'Protection → Conditional Access → Authentication strengths',
        screenshots: [
          {
            src: 'screenshots/ca-auth-strength-defs.png',
            caption: 'Built-in Authentication Strengths: MFA vs Passwordless MFA vs Phishing-resistant MFA',
          },
        ],
        clicks: [
          '**Confirm admin enrollment:** Open `Authentication methods → User registration details` and verify every admin has a FIDO2 Passkey, WHfB, or CBA cert registered — prevents immediate circular lockout.',
          '**Inspect built-in strengths:** Open `Conditional Access → Authentication strengths` to review `Phishing-resistant MFA` (`00000000-0000-0000-0000-000000000004`).',
        ],
        fieldTable: {
          title: 'Entra ID Authentication Strengths Comparison Matrix',
          headers: ['Authentication Strength', 'Permitted Methods', 'Stops AiTM Proxy?', 'Target Audience'],
          rows: [
            ['Phishing-resistant MFA (`...0004`)', 'FIDO2 / Passkey, WHfB, Certificate (CBA)', 'YES (Origin-bound WebAuthn/TLS)', 'All 14 Tier-0 Admin Roles & Privileged Staff'],
            ['Passwordless MFA (`...0003`)', 'Above + Authenticator Phone Sign-In', 'Partial (Push still phishable)', 'Executives & High-Value Finance/HR Users'],
            ['Multifactor authentication (`...0002`)', 'Above + Number-Match Push, TOTP, TAP, SMS*', 'No (Stops spray/ROPC only)', 'All Regular Workforce & B2B Guests'],
            ['Custom: Passkey + One-Time TAP', 'Phishing-resistant + One-Time TAP', 'Bootstrap Only', 'Scoped ONLY to `Register security information` from Corp IP'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Target All 14 Tier-0 Directory Roles (+ PIM Admin Groups)',
        where: 'Conditional Access → + Create new policy → Users → Directory roles',
        screenshots: [
          {
            src: 'screenshots/ca-coverage-tab.png',
            caption: 'Checking Conditional Access role & application coverage across the tenant',
          },
        ],
        clicks: [
          '**Name policy:** Set Name to `CA03A-Admins-AllApps-RequirePhishResistantMFA`.',
          '**Select admin roles:** Under `Users → Include → Directory roles`, check all 14 Tier-0 roles (Global, Privileged Role, Conditional Access, Security, Exchange, SharePoint, Intune, User, Auth Policy, Hybrid, Cloud App, Application, Billing, Helpdesk Admins) plus your PIM Admin security groups.',
          '**Set exclusions & apps:** Exclude `SG-Tier0-BreakGlass` (protected by physical FIDO2 keys) and set `Target resources` to **All resources**.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Grant Phishing-Resistant Strength & Workforce Companion Policy',
        where: 'Access controls → Grant → Require authentication strength',
        screenshots: [
          {
            src: 'screenshots/ca-auth-strength-grant.png',
            caption: 'Selecting "Require authentication strength → Phishing-resistant MFA" in Grant Controls',
          },
        ],
        clicks: [
          '**Bind auth strength:** Open `Grant`, check **Require authentication strength** (leave legacy `Require multifactor authentication` unchecked), and pick `Phishing-resistant MFA`.',
          '**Deploy workforce baseline:** Create companion policy `CA03B-AllUsers-AllApps-RequireMFAStrength` targeting **All users** across **All resources** with `Multifactor authentication` strength.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Tier-0 Admins', text: 'Enforce "Phishing-resistant MFA" on all admin roles. Push notifications, TOTP codes, and SMS are intercepted in real time by Evilginx/Modlishka AiTM proxies.' },
        { label: 'All Workforce', text: 'Require MFA across "All resources" — per-app MFA leaves helper APIs (Graph/Substrate/Azure CLI) wide open to single-factor token minting.' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: '2 Break-Glass Accounts', note: 'Prevents policy evaluation deadlock during emergencies.' },
        { tag: 'BOOTSTRAP PATTERN', color: 'sky', item: 'First-Day Passkey Registration via TAP', note: 'Keep TAP out of your main admin policy. Create a separate policy scoped to `User actions → Register security information` allowing One-Time TAP strictly from Trusted Corporate IPs.' },
        { tag: 'NEVER EXCLUDE', color: 'rose', item: 'Trusted Corporate Office Network IPs', note: 'Never bypass MFA on corporate LAN/VPN — workstation malware can harvest passwords and pivot laterally without MFA.' },
      ],
      nuances: [
        {
          title: 'Chicken-and-Egg Lockout: Unenrolled Admin Cannot Open aka.ms/mysecurityinfo',
          body: 'An admin with only Authenticator Push registered is blocked from opening `aka.ms/mysecurityinfo` to register their YubiKey once `Phishing-resistant MFA` turns On. Always confirm `IsPasswordlessCapable` in registration reports before moving from Report-only to On.',
        },
        {
          title: 'Why Built-In "Phishing-Resistant MFA" Excludes Temporary Access Pass (TAP)',
          body: 'Microsoft intentionally omits TAP from the built-in Phishing-Resistant strength because a text TAP code can be socially engineered over chat/phone. Restrict TAP strictly to bootstrapping `Register security information`.',
        },
        {
          title: 'Cover Both Directory Roles AND PIM Role-Assignable Groups',
          body: 'Include your `SG-PIM-*` admin groups alongside Directory Roles under `Users → Include` so eligible admins must authenticate with a Passkey/FIDO2 from initial sign-in before activating PIM.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Admin hits "You cannot access this right now / More information required" loop',
        cause: 'Admin has no FIDO2 Passkey, WHfB, or CBA certificate enrolled on their account.',
        fix: 'Issue a 1-hour One-Time TAP scoped via your `Register security information` bootstrap policy so they can enroll a Passkey at `https://aka.ms/mysecurityinfo`.',
      },
      {
        issue: 'macOS or Linux admin cannot satisfy Windows Hello for Business',
        cause: 'WHfB is exclusive to Windows endpoints.',
        fix: 'Register a device-bound Passkey inside Microsoft Authenticator (iOS/Android) or a hardware FIDO2 YubiKey.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(14d) and ResultType == 0
| mv-expand AuthDetail = parse_json(AuthenticationDetails)
| extend Method = tostring(AuthDetail.authenticationMethod)
| summarize Logins=count() by UserPrincipalName, Method
| where Method in ("Text message", "Phone call", "Mobile app notification")`,
    diagnosticPs: `Connect-MgGraph -Scopes "UserAuthenticationMethod.Read.All" -NoWelcome
# List admin accounts & verify Phishing-Resistant readiness before enforcing CA-03
Get-MgReportAuthenticationMethodUserRegistrationDetail -All |
  Select-Object UserPrincipalName, IsAdmin, IsMfaRegistered, IsPasswordlessCapable, @{N='Methods';E={$_.MethodsRegistered -join ','}} |
  Where-Object { $_.IsAdmin -eq $true } | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
# Built-in Phishing-resistant MFA Strength GUID: 00000000-0000-0000-0000-000000000004
New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName = "CA03A-Admins-AllApps-RequirePhishResistantMFA"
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
    scenarioTag: '4. Compliant Device, MAM & Token Protection',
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
        title: 'Split Desktop vs. Mobile Platform Policies & Exclude Enrollment',
        where: 'Conditional Access → + Create new policy → Conditions → Device platforms',
        screenshots: [
          {
            src: 'screenshots/ms-what-if-conditions.png',
            caption: 'Scoping Device platforms (Windows, macOS vs iOS, Android) & testing via What If',
          },
        ],
        clicks: [
          '**Scope desktop platforms:** In `CA04A-Desktops`, set `Conditions → Device platforms → Include` to **Windows** and **macOS** (plus **Linux** if Intune-managed).',
          '**Exclude Intune Enrollment:** Under `Target resources → Exclude`, add `Microsoft Intune Enrollment` (`d4ebce55-015a-49b5-a083-c84d1797ae8c`) — otherwise brand-new Autopilot laptops cannot enroll to become compliant.',
          '**Block spoofed OS User-Agents:** Deploy a catch-all policy blocking unsupported/unknown platforms unless explicitly enrolled.',
        ],
        copyValue: 'd4ebce55-015a-49b5-a083-c84d1797ae8c',
      },
      {
        stepNumber: 2,
        title: 'Configure Grant Controls (Critical OR vs. AND Operator)',
        where: 'Access controls → Grant',
        screenshots: [
          {
            src: 'screenshots/ms-ca-blank-policy.png',
            caption: 'Grant Controls: Require device to be marked as compliant OR Hybrid Entra joined',
          },
        ],
        clicks: [
          '**Desktop Grant (`OR`):** Check `Require device to be marked as compliant` AND `Require Microsoft Entra hybrid joined device`, then set operator to **Require ONE of the selected controls** (`OR`).',
          '**Mobile BYOD Grant (`AND`):** In `CA04B-Mobile` (`iOS` & `Android`), check `Require multifactor authentication` AND `Require app protection policy` with operator **Require ALL of the selected controls** (`AND`).',
        ],
        fieldTable: {
          title: 'Endpoint Platform & Grant Operator Matrix (OR vs. AND)',
          headers: ['Policy Slice', 'Device Platforms', 'Grant Controls Selected', 'Operator (CRITICAL)'],
          rows: [
            ['CA04A: Corporate Desktops', 'Windows, macOS', 'Compliant Device + Hybrid Entra Joined', 'Require ONE (`OR`) — `AND` breaks cloud-only Autopilot PCs'],
            ['CA04B: Mobile MAM / BYOD', 'iOS, Android', 'MFA + Require App Protection Policy (MAM)', 'Require ALL (`AND`) — enforces PIN + encrypted Outlook/Teams container'],
            ['CA04C: Windows Token Binding', 'Windows (Desktop apps)', 'Compliant Device + Session: Token Protection', 'Require ALL (`AND`) — binds WAM refresh tokens to hardware TPM'],
            ['CA04D: Unknown OS Catch-All', 'All Exclude Win/Mac/iOS/And', 'Block access', 'N/A — stops Linux/ChromeOS User-Agent spoofing bypass'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Enable Session Token Protection for Windows WAM Clients (P1)',
        where: 'Access controls → Session → Require token protection for sign-in sessions',
        screenshots: [
          {
            src: 'screenshots/ms-ca-overview.png',
            caption: 'Monitoring unmanaged & non-compliant device exposure on Conditional Access Overview',
          },
        ],
        clicks: [
          '**Scope supported resources:** Target `Office 365 Exchange Online`, `Office 365 SharePoint Online`, and `Microsoft Teams` on `Windows` with `Client apps = Mobile apps and desktop clients`.',
          '**Bind tokens to TPM:** Open `Session` and check **Require token protection for sign-in sessions** — stops infostealer malware from replaying stolen WAM refresh tokens off-box.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Zero Trust Endpoint Gate', text: 'Device compliance stops post-MFA cookie replay: even if an attacker steals a valid session token via AiTM or malware, Entra rejects it when replayed from an unmanaged attacker machine.' },
      ],
      exclusions: [
        { tag: 'CRITICAL APP EXCLUDE', color: 'emerald', item: 'Microsoft Intune Enrollment (d4ebce55...)', note: 'Required so un-enrolled OOBE/Autopilot machines can complete initial MDM registration.' },
        { tag: 'PLATFORM SPOOFING', color: 'sky', item: 'Close Unknown Platform Gaps', note: 'Attackers spoof ChromeOS/Linux User-Agent headers to slip past policies scoped only to Windows/macOS.' },
        { tag: 'NEVER DO THIS', color: 'rose', item: 'Using "Require ALL" (AND) on Compliant + Hybrid Joined', note: 'Cloud-native Entra Joined Autopilot laptops are NOT Hybrid AD Joined — choosing `AND` locks out every modern cloud PC.' },
      ],
      nuances: [
        {
          title: 'Chrome & Firefox Require SSO Extensions to Pass Device Compliance Claims',
          body: 'Edge passes the Windows Primary Refresh Token (PRT) Device ID automatically. Chrome on Windows requires Intune policy `CloudAPAuthEnabled = 1` (or the Windows Accounts extension), and Chrome on macOS requires the Microsoft Enterprise SSO plug-in — without them, Chrome appears as an unregistered device and fails with 53000.',
        },
        {
          title: 'Token Protection Scope Boundaries',
          body: 'Token Protection currently binds WAM brokered native clients on Windows 10/11 for Exchange, SharePoint, Teams, and Office apps — do not scope Token Protection to `All resources` or macOS/iOS.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Compliant Windows laptop is blocked in Chrome or Firefox (but works in Microsoft Edge)',
        cause: 'Third-party browser is not forwarding the Windows PRT / Device ID claim to `login.microsoftonline.com`.',
        fix: 'Push Chrome policy `CloudAPAuthEnabled = 1` (or Firefox `network.http.windows-sso.enabled = true`) via Intune; use Edge immediately as workaround.',
      },
      {
        issue: 'New Autopilot / OOBE laptop fails enrollment with 53000 or 53003',
        cause: 'Policy targeted `All resources` without excluding `Microsoft Intune Enrollment`.',
        fix: 'Exclude `Microsoft Intune Enrollment` (`d4ebce55-015a-49b5-a083-c84d1797ae8c`) under `Target resources → Exclude`.',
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
# Find sign-ins failing due to missing Device ID in third-party browsers (Chrome/Firefox missing SSO policy)
Get-MgAuditLogSignIn -Filter "status/errorCode eq 53000" -Top 50 |
  Select-Object CreatedDateTime, UserPrincipalName, AppDisplayName, @{N='Browser';E={$_.DeviceDetail.Browser}}, @{N='DeviceId';E={$_.DeviceDetail.DeviceId}} | Format-Table`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName = "CA04A-Desktops-AllApps-RequireCompliantOrHybrid"
    State       = "enabledForReportingButNotEnforced"
    Conditions  = @{
        Users        = @{ IncludeUsers = @("All"); ExcludeGroups = @("<BREAK-GLASS-GROUP-ID>") }
        Applications = @{ IncludeApplications = @("All"); ExcludeApplications = @("d4ebce55-015a-49b5-a083-c84d1797ae8c") }
        Platforms    = @{ IncludePlatforms = @("windows", "macOS") }
    }
    GrantControls = @{
        Operator        = "OR" # CRITICAL: Must be OR so cloud-only Entra Joined PCs pass
        BuiltInControls = @("compliantDevice", "domainJoinedDevice")
    }
}`,
  },

  {
    id: 'CA-05',
    domainId: 'conditional-access',
    scenarioTag: '5. Risk CA & CAE Strict Location',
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
        title: 'Define Trusted Named Locations (IPv4 + IPv6 + SASE Egress)',
        where: 'Protection → Conditional Access → Named locations → + IP ranges location',
        screenshots: [
          {
            src: 'screenshots/ca-cae-strict-location.png',
            caption: 'Enabling "Strictly enforce location policies" under Session controls for CAE',
          },
        ],
        clicks: [
          '**Include IPv4 & IPv6:** Open `Named locations → + IP ranges location` and add all corporate WAN, VPN, and SASE/Zscaler public **IPv4 and IPv6** CIDR ranges.',
          '**Mark trusted carefully:** Check `Mark as trusted location` ONLY on dedicated corporate egress IPs — feeds high-confidence signal into Identity Protection ML.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Configure Sign-In Risk & User Risk Self-Remediation Policies (P2)',
        where: 'Conditions → Sign-in risk / User risk',
        screenshots: [
          {
            src: 'screenshots/idp-signin-risk-cond.png',
            caption: 'Configuring Sign-in risk = High and Medium in Conditional Access',
          },
        ],
        clicks: [
          '**Policy 5A (Sign-In Risk):** Set `Sign-in risk = High & Medium`, `Grant = Phishing-resistant / MFA Strength`, and `Session → Sign-in frequency = Every time`.',
          '**Policy 5B (User Risk):** Set `User risk = High` and `Grant = Require MFA AND Require password change` (`Require ALL` operator) — enables automated self-healing without SOC password resets.',
        ],
        fieldTable: {
          title: 'Risk & CAE Policy Architecture Matrix',
          headers: ['Policy', 'Trigger Condition', 'Grant Control', 'Mandatory Session Control & Why'],
          rows: [
            ['CA05A: Sign-In Risk', 'Sign-in risk = `Medium, High`', 'Auth Strength (`MFA` / `Phish-Res`)', '`Sign-in frequency = Every time` (Forces fresh MFA even on stolen MFA tokens)'],
            ['CA05B: User Risk', 'User risk = `High`', '`MFA` + `Require password change` (`AND`)', 'Requires SSPR + Hybrid AD Password Writeback enabled'],
            ['CA05C: CAE Strict IP', 'Locations: Exclude `Corp Trusted`', '`Block access` (on sensitive apps)', '`CAE = Strictly enforce location policies` (Revokes mid-session on IP drift)'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Enable CAE Strict Location Enforcement',
        where: 'Access controls → Session → Customize continuous access evaluation',
        screenshots: [
          {
            src: 'screenshots/ca-cae-blocked.png',
            caption: 'Instant mid-session CAE block when resource sees an IP outside your Trusted Named Location',
          },
        ],
        clicks: [
          '**Enforce resource-side IP check:** On location-fenced policies, open `Session → Customize continuous access evaluation` and select **Strictly enforce location policies**.',
          '**Verify split-tunnel routing:** Confirm Exchange/SharePoint/Graph traffic routes out the same Trusted Named Location IPs as `login.microsoftonline.com` before turning On.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Retire Legacy Risk Blades', text: 'Disable legacy standalone Identity Protection toggles and run Risk policies strictly inside Conditional Access for Report-only, exclusions, and Auth Strength support.' },
        { label: 'Mandatory "Every Time" Pair', text: 'Always pair Sign-in Risk with `Sign-in frequency = Every time` — otherwise a stolen session cookie carrying a prior MFA claim satisfies `Require MFA` silently from cache.' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: '2 Break-Glass Accounts', note: 'Never let automated ML risk lock out emergency recovery accounts during an active attack.' },
        { tag: 'SPLIT-TUNNEL TRAP', color: 'rose', item: 'Audit Split-Tunnel VPN Before Enabling CAE Strict Location', note: 'Mismatched IdP vs. Exchange egress IPs cause instant mid-session disconnects.' },
      ],
      nuances: [
        {
          title: 'The #1 CAE Outage: Split-Tunnel VPN / Dual-Egress IP Mismatch',
          body: 'Standard CA checks only the IP hitting `login.microsoftonline.com`. With CAE `Strictly enforce location policies`, Exchange and SharePoint ALSO validate the IP hitting `outlook.office365.com` in real time. If your VPN tunnels `login.microsoftonline.com` via HQ IP but split-tunnels Exchange straight out the user\'s home ISP, Exchange revokes the session within seconds.',
        },
        {
          title: 'Missing IPv6 Ranges in Named Locations',
          body: 'Dual-stack ISPs and mobile hotspots frequently connect to Entra over IPv6; omitting corporate IPv6 prefixes triggers false "untrusted location" blocks.',
        },
        {
          title: 'Hybrid Users Require SSPR Password Writeback for User-Risk Remediation',
          body: 'Synced AD users hitting `High User Risk → Require password change` fail remediation unless Entra Connect / Cloud Sync Password Writeback is active.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'VPN users get kicked out of Outlook/SharePoint seconds after signing in cleanly',
        cause: 'CAE Strict Location detected Exchange/SharePoint seeing a home ISP or SASE proxy IP outside your Named Location.',
        fix: 'Inspect `IP address (seen by resource)` in Sign-in logs and add your SASE/Proxy egress CIDR (or fix VPN split-tunnel routing).',
      },
      {
        issue: 'Hybrid user stuck in loop on "High User Risk" password change prompt',
        cause: 'SSPR or Entra Connect Password Writeback is not enabled for that user.',
        fix: 'Enable SSPR + Password Writeback, or reset their password on-premises with `Allow on-premises password reset to remediate user risk` enabled.',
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
    DisplayName = "CA05A-AllUsers-MediumHighSignInRisk-EveryTimeMFA"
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

  {
    id: 'CA-06',
    domainId: 'conditional-access',
    scenarioTag: '6. Admin Portals & PAW Device Filters',
    title: 'Lock Down Microsoft Admin Portals & Privileged Access Workstations (PAW Filters)',
    subtitle: 'Block non-admins from admin consoles, enforce PAW device filters & 4-hour admin session timeouts',
    oneLiner:
      'Blocks standard users from opening Microsoft admin portals and restricts privileged admin sessions strictly to hardened PAW hardware with 4-hour sign-in frequency.',
    license: 'Entra ID P1',
    minRole: 'Conditional Access Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/Policies',
    steps: [
      {
        stepNumber: 1,
        title: 'Block Non-Admins from Opening Microsoft Admin Portals',
        where: 'Protection → Conditional Access → + Create new policy → Target resources → Microsoft Admin Portals',
        screenshots: [
          {
            src: 'screenshots/ad-ca-create-new.png',
            caption: 'Targeting "Microsoft Admin Portals" to block standard workforce & guest reconnaissance',
          },
        ],
        clicks: [
          '**Name policy:** Set Name to `CA06A-NonAdmins-AdminPortals-Block` — shuts down tenant enumeration inside `entra.microsoft.com` and `portal.azure.com`.',
          '**Target Admin Portals:** Under `Target resources → Include → Select resources`, pick **Microsoft Admin Portals** (and add `Windows Azure Service Management API` `797f4846-ba00-4fd7-ba43-dac1f8f63013` if standard users do not use Azure CLI/ARM).',
          '**Exclude legitimate admins:** Include **All users**, exclude `Directory roles` (all active/eligible admin roles), `SG-PIM-Admins`, and `SG-Tier0-BreakGlass`, then set `Grant → Block access`.',
        ],
        copyValue: '797f4846-ba00-4fd7-ba43-dac1f8f63013',
        fieldTable: {
          title: 'Consoles Covered by "Microsoft Admin Portals" Resource Target',
          headers: ['Admin Console / Endpoint', 'Covered by "Microsoft Admin Portals"?', 'Architect Recommendation'],
          rows: [
            ['Entra (`entra.microsoft.com`) & M365 (`admin.microsoft.com`)', 'YES (Built-in bundle)', 'Block for non-admins; require PAW + FIDO2 for admins'],
            ['Intune (`intune.microsoft.com`) & Exchange/Teams/Purview/Defender', 'YES (Built-in bundle)', 'Stops compromised user cookies from browsing security blades'],
            ['Azure Portal (`portal.azure.com`)', 'YES (Web UI covered)', 'Exclude non-role Azure RBAC developers via `SG-Azure-Devs`'],
            ['Azure CLI / PowerShell / ARM (`797f4846-ba00-...`)', 'NO (Backend ARM API)', 'Also include `Windows Azure Service Management API` to cover CLI/SDKs'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Restrict Admin Roles to Hardened PAW Hardware via Filter for Devices',
        where: 'Conditions → Filter for devices → Configure: Yes → Exclude filtered devices from policy',
        screenshots: [
          {
            src: 'screenshots/dev-details.png',
            caption: 'Validating device ownership, compliance, and extensionAttributes for PAW device filtering',
          },
        ],
        clicks: [
          '**Create PAW enforcement policy:** Name policy `CA06B-Admins-AdminPortals-BlockNonPAW`, targeting Tier-0 `Directory roles` + `SG-PIM-Tier0` on `Microsoft Admin Portals` + `Windows Azure Service Management API`.',
          '**Configure negative filter:** Open `Conditions → Filter for devices`, set **Configure** to `Yes`, choose **Exclude filtered devices from policy**, and enter your PAW rule expression.',
          '**Enforce block on non-matching PCs:** Set `Grant → Block access` — any personal laptop, mobile browser, or non-PAW workstation not matching the exclude filter is hard-blocked even with valid FIDO2.',
        ],
        fieldTable: {
          title: 'PAW "Filter for Devices" Rule Expressions (Use With Exclude + Grant: Block)',
          headers: ['Security Tier', 'Device Filter Expression', 'What Gets Excluded from Block (Allowed)'],
          rows: [
            ['Tier-0 Dedicated PAW', '`device.extensionAttribute1 -eq "PAW" and device.isCompliant -eq true`', 'ONLY stamped, Intune-compliant Privileged Access Workstations'],
            ['Autopilot PAW Group Tag', '`device.devicePhysicalIds -any (_ -eq "[OrderID]:PAW-Tier0")`', 'Hardware-bound Autopilot PAW laptops via immutable OrderID tag'],
            ['Corporate-Owned Baseline', '`device.deviceOwnership -eq "Company" and device.isCompliant -eq true`', 'All corporate-owned Intune-compliant PCs (blocks BYOD/personal)'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Enforce 4-Hour Admin Sign-In Frequency & Non-Persistent Browser Sessions',
        where: 'Access controls → Session → Sign-in frequency & Persistent browser session',
        screenshots: [
          {
            src: 'screenshots/ms-what-if-result.png',
            caption: 'Validating Admin Portal Block + PAW Session policy overlap in Conditional Access What If',
          },
        ],
        clicks: [
          '**Create positive session policy:** Create `CA06C-Admins-AdminPortals-4hSession` targeting Admin Roles on `Microsoft Admin Portals` (because `Grant: Block` policies cannot attach Session controls).',
          '**Require FIDO2 + 4-hour bound:** Set `Grant → Require authentication strength: Phishing-resistant MFA`, `Session → Sign-in frequency = 4 hours`, and `Persistent browser session = Never persistent`.',
          '**Test with What If:** Run **What If** simulating both a standard employee (blocked by `CA06A`) and a Global Admin on a PAW vs. non-PAW device before enabling.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Microsoft SFI Tier-0 Standard', text: 'Even FIDO2 Passkeys cannot protect an admin who signs into `entra.microsoft.com` from a malware-infected daily-driver laptop where browser memory/cookies are hooked locally. PAW Device Filters isolate Tier-0 consoles to clean hardware.' },
        { label: 'Stop Reconnaissance', text: 'Pair `CA06A` with `Users → User settings → Restrict access to Microsoft Entra admin center = Yes` for defense-in-depth.' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: '2 Break-Glass Accounts (+ Dedicated Emergency Laptop Awareness)', note: 'Exclude `SG-Tier0-BreakGlass` from `CA06B` PAW hardware filters so disaster recovery works even if Intune/PAW hardware is destroyed in a site outage.' },
        { tag: 'AZURE RBAC DEVS', color: 'sky', item: 'Exclude Azure Subscription Developers from CA06A Non-Admin Block', note: 'Developers holding Azure Subscription `Contributor` (Azure RBAC) often hold ZERO Entra Directory Roles — exclude `SG-Azure-Portal-Users` from `CA06A` so they can open `portal.azure.com`.' },
        { tag: 'NEVER STAMP VIA USER', color: 'rose', item: 'Never Base PAW Filters on User-Editable Device Display Names', note: 'Only filter on admin-controlled attributes (`extensionAttribute1..15`, `deviceOwnership`, or immutable Autopilot `[OrderID]`).' },
      ],
      nuances: [
        {
          title: 'Why PAW Enforcement Uses "Exclude Filtered Devices + Block" Instead of "Include"',
          body: 'If an admin signs in from an unregistered personal Mac or Linux browser, Entra sees NO Device object at all (`DeviceId = null`). An `Include filtered devices` rule skips unregistered devices, whereas `Exclude filtered devices (PAW) + Grant: Block` guarantees unregistered devices fail closed.',
        },
        {
          title: 'Azure RBAC Roles Are NOT Entra Directory Roles',
          body: 'Checking all Directory Roles in `CA06A` exclusions only exempts Entra role holders (Global/Intune/Exchange Admin). Cloud engineers who only hold Azure Resource Group `Owner/Contributor` have no Entra Directory Role and will be blocked from `portal.azure.com` unless excluded via a dedicated security group.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Cloud engineer with Azure Subscription "Contributor" blocked from portal.azure.com with 53003',
        cause: '`CA06A` excluded Entra Directory Roles, which does not automatically include Azure RBAC subscription role holders.',
        fix: 'Add legitimate Azure RBAC engineers/PIM groups to `SG-Azure-Portal-Users` and exclude that group from `CA06A` (while still enforcing MFA + Compliant Device via `CA-03`/`CA-04`).',
      },
      {
        issue: 'Admin on a stamped PAW laptop still gets blocked by CA06B in Google Chrome',
        cause: 'Chrome lacked the Windows PRT SSO policy (`CloudAPAuthEnabled`), so Entra received `DeviceId = empty` and could not evaluate `extensionAttribute1`.',
        fix: 'Open admin portals strictly in Microsoft Edge (or deploy `CloudAPAuthEnabled = 1` to Chrome).',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(14d)
| where AppDisplayName in ("Microsoft Azure", "Azure Portal", "Microsoft Entra admin center", "Microsoft 365 Admin portal", "Microsoft Intune portal", "Azure Active Directory PowerShell", "Microsoft Azure CLI")
| extend DeviceId = tostring(DeviceDetail.deviceId), OS = tostring(DeviceDetail.operatingSystem), Compliant = tostring(DeviceDetail.isCompliant)
| summarize Logins=count(), UnmanagedHits=countif(Compliant != "true" or isempty(DeviceId))
  by UserPrincipalName, AppDisplayName, OS, Compliant
| order by UnmanagedHits desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Device.ReadWrite.All" -NoWelcome
# Stamp an Intune-managed corporate PAW workstation with extensionAttribute1 = "PAW"
$DeviceObjId = (Get-MgDevice -Filter "displayName eq '<PAW-HOSTNAME>'").Id
Update-MgDevice -DeviceId $DeviceObjId -BodyParameter @{
    ExtensionAttributes = @{ extensionAttribute1 = "PAW" }
}`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
# Enforce PAW Device Filter on Microsoft Admin Portals ("MicrosoftAdminPortals" + ARM API)
New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName = "CA06B-Admins-AdminPortals-RequirePAWFilter"
    State       = "enabledForReportingButNotEnforced"
    Conditions  = @{
        Users        = @{
            IncludeRoles  = @("62e90394-69f5-4237-9190-012177145e10","194ae4cb-b126-40b2-bd5b-6091b380977d","e8611ab8-c189-46e8-94e1-60213ab1f814")
            ExcludeGroups = @("<BREAK-GLASS-GROUP-ID>")
        }
        Applications = @{ IncludeApplications = @("MicrosoftAdminPortals", "797f4846-ba00-4fd7-ba43-dac1f8f63013") }
        Devices      = @{
            DeviceFilter = @{
                Mode = "exclude"
                Rule = 'device.extensionAttribute1 -eq "PAW" -and device.isCompliant -eq true'
            }
        }
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("block") }
}`,
  },

  {
    id: 'CA-07',
    domainId: 'conditional-access',
    scenarioTag: '7. Guest / B2B CA & Unmanaged Browser DLP',
    title: 'External B2B Guest MFA/Terms-of-Use & Unmanaged Browser App-Enforced Restrictions',
    subtitle: 'Gate all 6 external user types, trust home-tenant MFA claims & block file downloads on unmanaged browsers',
    oneLiner:
      'Enforces MFA and Terms of Use across external B2B guests/direct-connect users while blocking file downloads, printing, and persistent cookies in unmanaged web sessions.',
    license: 'Entra ID P1 + SharePoint / Exchange Online',
    minRole: 'Conditional Access Admin + SharePoint Admin',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/Policies',
    steps: [
      {
        stepNumber: 1,
        title: 'Target Granular Guest & External User Subtypes',
        where: 'Conditional Access → Users → Include → Select users and groups → Guest or external users',
        screenshots: [
          {
            src: 'screenshots/ext-guest-user-access.png',
            caption: 'Scoping all 6 External & Guest user classifications without blind spots',
          },
        ],
        clicks: [
          '**Name policy:** Set Name to `CA07A-ExternalGuests-AllApps-RequireMFA-12h`.',
          '**Select granular guest types:** Under `Users → Include → Guest or external users`, check `B2B collaboration guest users`, `B2B collaboration member users`, `B2B direct connect users`, `Local guest users`, `Service provider users`, and `Other external users`.',
          '**Scope all resources:** Set `Target resources` to **All resources** and exclude `SG-Tier0-BreakGlass` (plus any sister-tenant Cross-Tenant Sync group already governed by full corporate device compliance).',
        ],
        fieldTable: {
          title: 'Entra ID External User Subtypes Matrix (6 Granular Scopes)',
          headers: ['External User Subtype', 'Who This Covers', 'Recommended CA Posture'],
          rows: [
            ['B2B collaboration guest', 'Standard `#EXT#` invited vendors/partners (`userType = Guest`)', 'Require MFA + App-Enforced Web-Only DLP + 12h Session'],
            ['B2B collaboration member', 'Cross-Tenant Synced sister-company staff (`userType = Member`)', 'Require MFA + Trust Home-Tenant Compliant Device'],
            ['B2B direct connect users', 'Teams Shared Channels external partners (NO local user object)', 'Require MFA (Cross-Tenant Trust REQUIRED or login fails)'],
            ['Local guest users', 'Internal credentials with `userType = Guest` (contractors)', 'Require MFA + Non-Persistent Browser Session'],
            ['Service provider / Other', 'CSP / GDAP delegated partners & external federation identities', 'Require MFA + Block Admin Portals unless GDAP-scoped'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Require Guest MFA, Terms of Use & Enable Home-Tenant MFA Trust',
        where: 'External Identities → Cross-tenant access settings → Default settings → Trust settings',
        screenshots: [
          {
            src: 'screenshots/ext-xtap-defaults.png',
            caption: 'Trusting MFA claims from external Entra home tenants to eliminate double-MFA friction & fix B2B Direct Connect',
          },
        ],
        clicks: [
          '**Configure Guest Grant:** In `CA07A`, set `Grant` to **Require multifactor authentication** (and optional NDA **Terms of Use**), plus `Session → Sign-in frequency = 12 hours`. B2B direct connect users don\'t support sign-in frequency, persistent browser, Terms of Use or app-enforced restrictions, so those controls only take effect for B2B collaboration users.',
          '**Trust partner MFA claims:** Open `External Identities → Cross-tenant access settings → Default settings → Inbound access → Trust settings` and check **Trust multifactor authentication from Microsoft Entra tenants** — prevents double Authenticator enrollment and allows Teams Shared Channels (`B2B direct connect`) to work.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Block Downloads & Printing on Unmanaged Browsers (App-Enforced Restrictions)',
        where: 'SharePoint Admin Center → Access control  +  CA Session → Use app enforced restrictions',
        screenshots: [
          {
            src: 'screenshots/scen-b2b_direct-1.png',
            caption: 'Pairing SharePoint Limited Web-Only Access with CA Session App-Enforced Restrictions & Never Persistent',
          },
        ],
        clicks: [
          '**Enable SPO/EXO payload hook:** In **SharePoint Admin Center** (`Policies → Access control → Unmanaged devices`), select **Allow limited, web-only access** and click **Save** (this auto-creates a baseline policy you can replace or refine with `CA07B`).',
          '**Scope unmanaged browser policy:** Create `CA07B-UnmanagedBrowser-SPO-EXO-WebOnlyDLP` targeting `All users` (including Guests) on `Office 365 SharePoint Online` and `Office 365 Exchange Online`, `Client apps = Browser`, with `Filter for devices → Exclude`: `device.isCompliant -eq true -or device.trustType -eq "ServerAD"`.',
          '**Lock browser DLP & cookies:** Under `Session`, check **Use app enforced restrictions** AND set `Persistent browser session = Never persistent` — blocks file download, print, sync, and disk cookie persistence on unmanaged devices.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Close the Partner Exfiltration Gap', text: 'B2B guests cannot enroll their employer\'s laptop into your Intune tenant (blocking `CA-04` Compliant Device). `Use app enforced restrictions` lets guests collaborate in SharePoint/Teams Online in-browser while physically blocking file downloads and local OneDrive sync.' },
        { label: 'BYOD Webmail Safety', text: 'If your company permits workforce webmail on home PCs, `CA07B` restricts home browsers to view-only web rendering with zero persistent cookies (`kmsi` disabled).' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: '2 Break-Glass Accounts', note: 'Standard tenant lockout safeguard.' },
        { tag: 'CROSS-TENANT TRUST', color: 'sky', item: 'B2B Direct Connect (Teams Shared Channels) Requires Inbound MFA Trust', note: 'B2B direct connect users have no guest object in your tenant and cannot register MFA locally — if you enforce Guest MFA without checking Cross-Tenant "Trust MFA", 100% of Shared Channel guests fail with 53003.' },
        { tag: 'TERMS OF USE TRAP', color: 'rose', item: 'Never Assign Terms of Use to B2B Direct Connect Users', note: 'Terms of Use requires a local directory user object to stamp acceptance; B2B Direct Connect users have no local user object and will be permanently blocked.' },
      ],
      nuances: [
        {
          title: '"Use App Enforced Restrictions" Does NOTHING Until SharePoint & Exchange Are Enabled',
          body: 'Checking `Session → Use app enforced restrictions` in Conditional Access only stamps a `limited_access` claim into the token. SharePoint ignores that claim unless SharePoint Online `Set-SPOTenant -ConditionalAccessPolicy AllowLimitedAccess` is enabled (and Exchange Online OWA Mailbox Policy `ConditionalAccessPolicy = ReadOnly` is configured).',
        },
        {
          title: 'Guests Excluded from "CA-04 Require Compliant Device" Still Need Unmanaged DLP',
          body: 'Because external vendors are excluded from `CA-04` (their PCs belong to their own company), `CA07B` is the essential compensating control preventing mass SharePoint ZIP downloads onto unmanaged vendor endpoints.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'External partner in a Teams Shared Channel (B2B Direct Connect) fails login with AADSTS53003',
        cause: '`CA07A` targeted `B2B direct connect users` with MFA or Terms of Use, while Inbound Cross-Tenant MFA Trust was disabled (or ToU was required).',
        fix: 'Enable `Trust multifactor authentication from Microsoft Entra tenants` in Cross-tenant access settings, and split Terms of Use into a policy targeting ONLY `B2B collaboration` guests.',
      },
      {
        issue: 'CA07B is On, yet users on personal browsers can still download files from SharePoint',
        cause: 'SharePoint Online tenant setting `Allow limited, web-only access` has not been turned on in SharePoint Admin Center.',
        fix: 'Enable `Allow limited, web-only access` in SharePoint Admin Center → `Policies → Access control → Unmanaged devices` (or run `Set-SPOTenant -ConditionalAccessPolicy AllowLimitedAccess`).',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(14d)
| where UserType == "Guest" or IsExternalUser == true
| summarize SignIns=count(), MFASatisfied=countif(AuthenticationRequirement == "multiFactorAuthentication"), SingleFactor=countif(AuthenticationRequirement == "singleFactorAuthentication")
  by UserPrincipalName, HomeTenantId, ResourceTenantId, AppDisplayName
| where SingleFactor > 0
| order by SingleFactor desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Policy.Read.All" -NoWelcome
# Check whether Inbound Cross-Tenant MFA Trust is enabled in Default Cross-Tenant Access Settings
$DefaultXtap = Invoke-MgGraphRequest -Method GET -Uri "https://graph.microsoft.com/v1.0/policies/crossTenantAccessPolicy/default"
$DefaultXtap.inboundTrust`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
# 1) Require MFA + 12h Sign-In Frequency across external B2B Guest & Direct Connect users
New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName = "CA07A-ExternalGuests-AllApps-RequireMFA-12h"
    State       = "enabledForReportingButNotEnforced"
    Conditions  = @{
        Users = @{
            IncludeGuestsOrExternalUsers = @{
                GuestOrExternalUserTypes = "b2bCollaborationGuest,b2bCollaborationMember,b2bDirectConnectUser,internalGuest,serviceProvider,otherExternalUser"
                ExternalTenants          = @{ "@odata.type" = "#microsoft.graph.conditionalAccessAllExternalTenants"; MembershipKind = "all" }
            }
            ExcludeGroups = @("<BREAK-GLASS-GROUP-ID>")
        }
        Applications = @{ IncludeApplications = @("All") }
    }
    GrantControls   = @{ Operator = "OR"; BuiltInControls = @("mfa") }
    SessionControls = @{ SignInFrequency = @{ IsEnabled = $true; Type = "hours"; Value = 12 } }
}

# 2) Enforce App-Enforced Web-Only DLP + Never Persistent on Unmanaged Browsers for SharePoint & Exchange
New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName = "CA07B-UnmanagedBrowsers-SPO-EXO-AppEnforcedDLP"
    State       = "enabledForReportingButNotEnforced"
    Conditions  = @{
        Users          = @{ IncludeUsers = @("All"); ExcludeGroups = @("<BREAK-GLASS-GROUP-ID>") }
        Applications   = @{ IncludeApplications = @("00000003-0000-0ff1-ce00-000000000000", "00000002-0000-0ff1-ce00-000000000000") }
        ClientAppTypes = @("browser")
        Devices        = @{
            DeviceFilter = @{
                Mode = "exclude"
                Rule = 'device.isCompliant -eq true -or device.trustType -eq "ServerAD"'
            }
        }
    }
    SessionControls = @{
        ApplicationEnforcedRestrictions = @{ IsEnabled = $true }
        PersistentBrowser               = @{ IsEnabled = $true; Mode = "never" }
    }
}`,
  },
];
