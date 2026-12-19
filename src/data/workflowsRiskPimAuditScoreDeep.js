export const RISK_PIM_AUDIT_SCORE_DEEP_WORKFLOWS = [
  // ==================== RISKY USERS & IDENTITY PROTECTION (3 DEEP SCENARIOS) ====================
  {
    id: 'IDP-01',
    domainId: 'risky-users',
    scenarioTag: '1. Risk Detections & CA Self-Remediation',
    title: 'Risky Users & Risky Sign-Ins: Real-Time vs. Offline ML & Self-Remediation',
    subtitle: 'Configure Risk-Based CA policies, Require Every-Time MFA & enable Hybrid AD Password Writeback clearing',
    oneLiner:
      'Automates real-time step-up MFA on Medium/High risky sign-ins and self-service password-change remediation on High risky users.',
    license: 'Entra ID P2',
    minRole: 'Conditional Access Admin + Security Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/IdentityProtectionMenuBlade/~/Overview',
    hasSignInAnalyzer: true,
    steps: [
      {
        stepNumber: 1,
        title: 'Distinguish Real-Time vs. Offline Risk Detections',
        where: 'Protection → Identity Protection → Risk detections',
        screenshots: [
          {
            src: 'screenshots/idp-overview.png',
            caption: 'Identity Protection dashboard correlating real-time sign-in anomalies and offline credential/token detections',
          },
        ],
        clicks: [
          '**`Real-time` Detections:** Calculated during sign-in, so **Sign-in risk** Conditional Access policies can act before a token is issued. Details take about 5 to 10 minutes to show in the reports.',
          '**`Offline` Detections (up to 48 hours to appear in reports):** Calculated after sign-in (e.g. `Leaked credentials`, `Anomalous token`, `Microsoft Entra threat intelligence`), raising **User risk** and firing **Continuous Access Evaluation (CAE)** to kill active M365 sessions mid-flight.',
        ],
        fieldTable: {
          title: 'High-Signal Identity Protection Detections & Recommended SOC Confidence',
          headers: ['Risk Detection Name', 'Timing', 'Risk Category', 'True-Positive Fidelity & SOC Meaning'],
          rows: [
            ['`Attacker in the Middle` / `Token issuer anomaly`', 'Offline', 'Sign-in + User', '**CRITICAL:** Reverse-proxy AiTM phishing (Evilginx) or forged SAML assertion'],
            ['`Anomalous token`', 'Real-time or Offline', 'User + Sign-in', '**CRITICAL:** Stolen PRT or session cookie replayed from foreign device/ASN'],
            ['`Leaked credentials`', 'Offline', 'User Risk (`High`)', '**CONFIRMED:** Breach dump matched the user\'s exact UPN + live password hash'],
            ['`Anonymous IP address` (Tor / Consumer VPN)', 'Real-Time', 'Sign-in Risk', '**MEDIUM:** Anonymizing proxy, Tor exit node, or iCloud Private Relay'],
            ['`Atypical travel`', 'Real-time', 'Sign-in Risk', '**LOW-MEDIUM:** Common with split-tunnel VPNs unless paired with anomalous app calls'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Enforce Sign-In Risk & User Risk Inside Conditional Access (Retire Legacy Toggles)',
        where: 'Protection → Conditional Access → + Create new policy → Conditions → Sign-in risk / User risk',
        screenshots: [
          {
            src: 'screenshots/idp-signin-risk-cond.png',
            caption: 'Enforcing Sign-in risk & User risk inside Conditional Access (with Every-Time Sign-in Frequency)',
          },
        ],
        clicks: [
          '**Disable Legacy Standalone Policies:** Turn **Off** the deprecated toggles under `Identity Protection → User risk policy` and `Sign-in risk policy`; manage strictly in Conditional Access.',
          '**Policy A (`Sign-in risk = Medium & High`):** Set `Grant` = `Require authentication strength: Phishing-resistant MFA` (or `Multifactor authentication`) **AND** set `Session → Sign-in frequency` = `Every time` (without `Every time`, an AiTM-stolen token carrying a fresh MFA claim skips re-prompting).',
          '**Policy B (`User risk = High`):** Set `Grant` = **Require risk remediation** (Microsoft\'s current recommendation). It handles password and passwordless users, and automatically adds `Require authentication strength` and `Sign-in frequency = Every time`. The older `Require multifactor authentication` **AND** `Require password change` combination still works for password users only. Precedence if a user is in several risk policies: Block, then Require risk remediation, then Require password change. Not supported for guests.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Enable Hybrid AD Password Writeback & On-Prem Reset Risk Clearing',
        where: 'Identity Protection → Settings → Allow on-premises password change to reset user risk',
        screenshots: [
          {
            src: 'screenshots/idp-remediation-flow.png',
            caption: 'Self-service SSPR + Password Writeback automatically flips Risk State from "At risk" to "Remediated"',
          },
        ],
        clicks: [
          '**Verify SSPR + Writeback:** Confirm `Password reset → Properties → Self service password reset enabled` = `All` and Entra Connect **Password Writeback** + **Password Hash Sync (PHS)** are healthy.',
          '**Allow On-Premises Reset Clearing:** Check `Allow on-premises password change to reset user risk` under `Identity Protection → Settings` so local AD service-desk resets clear cloud `High` User Risk once PHS syncs the new hash.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Every Entra ID P2 / Microsoft 365 E5 Tenant',
          text: 'Automated self-remediation clears 80%+ of travel/VPN step-up prompts in 30 seconds while forcing confirmed leaked-credential accounts to rotate passwords immediately.',
        },
      ],
      exclusions: [
        {
          tag: 'MANDATORY EXCLUSIONS',
          color: 'emerald',
          item: 'Exclude 2 Break-Glass Accounts & Non-Interactive Sync Service Accounts',
          note: 'Never allow automated ML risk scores to lock out emergency recovery accounts.',
        },
      ],
      nuances: [
        {
          title: 'Passwordless & Federated IdP Users Cannot Complete Require password change',
          body: 'Pure passwordless users (FIDO2/TAP-only who do not know their password) and federated 3rd-party IdP users without Entra Password Writeback cannot satisfy `Grant: Require password change`. Exclude those cohorts from the password-change policy and target them with a dedicated `High User Risk → Block access` policy requiring SOC verification.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'User hits `Your organization requires you to change your password, but you aren\'t registered for SSPR` loop',
        cause: '`High` User Risk CA required a password change, but SSPR was not enabled for the user or Entra Connect Password Writeback was offline.',
        fix: 'Enable `SSPR = All`, restore Entra Connect Password Writeback connectivity, and unblock the user via `Identity Protection → Risky users → Reset password / Dismiss user risk`.',
      },
    ],
    diagnosticKql: `AADRiskyUsers
| where TimeGenerated > ago(14d) and RiskState == "atRisk"
| join kind=leftouter (AADUserRiskEvents | where TimeGenerated > ago(14d)) on UserPrincipalName
| project TimeGenerated, UserPrincipalName, RiskLevel, RiskEventType, DetectionTimingType, IpAddress
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "IdentityRiskEvent.Read.All" -NoWelcome
# Export the latest 50 High/Medium Risk Detections across the tenant with IP, Timing & Event Type
Get-MgRiskDetection -Filter "riskLevel eq 'high' or riskLevel eq 'medium'" -Top 50 |
  Select-Object DetectedDateTime, UserPrincipalName, RiskEventType, RiskLevel, DetectionTimingType, IpAddress |
  Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
# Deploy Report-Only Medium/High Sign-In Risk CA Policy with Mandatory "Every time" Sign-In Frequency
New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName     = "CA-IDP01-AllUsers-MedHighSignInRisk-EveryTimeMFA"
    State           = "enabledForReportingButNotEnforced"
    Conditions      = @{
        Users            = @{ IncludeUsers = @("All"); ExcludeGroups = @("<BREAK-GLASS-GROUP-ID>") }
        Applications     = @{ IncludeApplications = @("All") }
        SignInRiskLevels = @("medium", "high")
    }
    GrantControls   = @{ Operator = "OR"; BuiltInControls = @("mfa") }
    SessionControls = @{ SignInFrequency = @{ IsEnabled = $true; FrequencyInterval = "everyTime" } }
}`,
  },

  {
    id: 'IDP-02',
    domainId: 'risky-users',
    scenarioTag: '2. Compromised Token & PRT Incident Response',
    title: 'Active Account Compromise Playbook: Kill Tokens, PRTs & Persistence',
    subtitle: '6-step SOC containment when an attacker steals a session cookie, PRT, or phishes MFA',
    oneLiner:
      'Executes complete post-compromise containment: revoking refresh/CAE tokens, disabling rogue PRT devices, purging attacker MFA methods, and deleting hidden rules.',
    license: 'Entra ID P1 / P2',
    minRole: 'Security Administrator + Authentication Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/IdentityProtectionMenuBlade/~/RiskyUsers',
    steps: [
      {
        stepNumber: 1,
        title: 'Disable Sign-In, Confirm Compromised & Revoke All Refresh/CAE Sessions',
        where: 'Identity Protection → Risky users → Confirm user compromised  |  Users → Revoke sessions',
        screenshots: [
          {
            src: 'screenshots/idp-risky-user-details.png',
            caption: 'Clicking "Confirm user compromised" sets High Risk & fires CAE near-real-time token revocation',
          },
          {
            src: 'screenshots/idp-reset-password.png',
            caption: 'Disabling account / rotating credentials ONLY after evicting active tokens and attacker MFA persistence',
          },
        ],
        clicks: [
          '**Never Just Reset the Password:** Changing a password alone leaves existing 60-minute access tokens, attacker-enrolled MFA apps, and rogue device **Primary Refresh Tokens (PRTs)** active.',
          '**Block & Evict Simultaneously:** Flip `Account enabled` = `No`, click `Confirm user compromised`, and click `Revoke sessions` (`Revoke-MgUserSignInSession` updates `SignInSessionsValidFromDateTime` and pushes CAE revocation to Exchange, SharePoint, Teams, and Graph in near real time, though Microsoft documents a delay of a few minutes and up to 15 minutes for some CAE events).',
        ],
      },
      {
        stepNumber: 2,
        title: 'Eradicate All 4 Attacker Persistence Anchors Before Re-Enabling User',
        where: 'Users → [Victim] → Authentication methods / Devices / Applications  |  EXO PowerShell',
        screenshots: [
          {
            src: 'screenshots/ja-img-27.png',
            caption: 'Auditing OAuth app permissions & user-consented backdoor apps added during the compromise window',
          },
        ],
        clicks: [
          '**Purge Rogue MFA Methods:** Open `Users → [Victim] → Authentication methods` and delete any Authenticator app, Passkey/FIDO2 key, or phone number registered during the breach window.',
          '**Disable Rogue PRT Devices:** Open `Users → [Victim] → Devices` and **Disable** any unfamiliar `Microsoft Entra registered` device (attackers use `ROADtools` / `TokenTactics` to join a fake device and mint a persistent PRT).',
          '**Revoke Backdoor OAuth Grants:** Open `Applications` on the user blade and revoke any `oauth2PermissionGrants` consented during the intrusion.',
          '**Delete Hidden Mailbox Rules:** Run `Get-InboxRule -Mailbox <UPN> -IncludeHidden` in Exchange Online PowerShell to remove stealth MAPI rules invisible in Outlook/OWA.',
        ],
        fieldTable: {
          title: '6-Point Post-Compromise Token & Persistence Eviction Checklist',
          headers: ['Containment Step', 'Exact Portal / PowerShell Action', 'What Attacker Foothold It Kills'],
          rows: [
            ['1. Halt New Tokens', '`Update-MgUser -AccountEnabled:$false`', 'Blocks fresh interactive and refresh-token exchanges immediately'],
            ['2. Kill Live CAE Sessions', '`Revoke-MgUserSignInSession` + `Confirm-MgRiskyUserCompromised`', 'Fires CAE near-real-time session termination across EXO, SPO, Teams & Graph'],
            ['3. Purge Rogue MFA', 'Delete newly added methods under `User → Authentication methods`', 'Stops attacker from passing MFA right after you reset the victim\'s password'],
            ['4. Kill Rogue Device PRTs', 'Disable suspicious devices under `User → Devices`', 'Invalidates stolen/minted Primary Refresh Tokens (`ROADtools` device persistence)'],
            ['5. Revoke OAuth Grants', '`Remove-MgOauth2PermissionGrant` on recent user consents', 'Cuts off silent background `Mail.ReadWrite` / `Files.ReadWrite` app access'],
            ['6. Clean Hidden EXO Rules', '`Get-InboxRule -Mailbox <UPN> -IncludeHidden` + check Forwarding', 'Removes invisible MAPI `RSS/Archive` hide rules and external BEC auto-forwards'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Every Confirmed AiTM, Device Code, or Session-Cookie Theft Incident',
          text: 'Execute the Tab 6 one-click containment script immediately upon confirming unauthorized external sign-in activity.',
        },
      ],
      exclusions: [
        {
          tag: 'NON-CAE 3RD-PARTY SAAS',
          color: 'rose',
          item: 'External SAML/OIDC SaaS Apps Keep Local Cookies Alive After Entra Revocation',
          note: 'CAE revokes Microsoft 365 & Graph tokens in near real time (Microsoft documents up to 15 minutes), but 3rd-party SAML apps (Salesforce, AWS, ServiceNow, Slack) maintain independent local session cookies—revoke the user\'s session inside those SaaS admin consoles too.',
        },
      ],
      nuances: [
        {
          title: 'Hidden Exchange Inbox Rules Are Invisible Without -IncludeHidden',
          body: 'Business Email Compromise (BEC) actors modify raw MAPI `PR_RULE_MSG_NAME` properties to create corrupted/hidden inbox rules that **do not appear** in Outlook Web, Outlook Desktop, or standard `Get-InboxRule`. Always pass `-IncludeHidden` in Exchange Online PowerShell.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Reset victim\'s password and clicked Revoke Sessions, yet attacker signed back in 10 minutes later',
        cause: 'Attacker enrolled a secondary Authenticator app / FIDO2 passkey during initial access, or held a valid PRT on a rogue `Entra registered` device.',
        fix: 'Delete unauthorized `Authentication methods`, disable unrecognized `Devices` on the victim object, rotate password again, and onboard via a single-use live-verified TAP.',
      },
    ],
    diagnosticKql: `let Victim = "<COMPROMISED-UPN>";
AuditLogs
| where TimeGenerated > ago(7d)
| where tostring(InitiatedBy.user.userPrincipalName) =~ Victim or tostring(TargetResources[0].userPrincipalName) =~ Victim
| project TimeGenerated, Category, OperationName, IP=tostring(InitiatedBy.user.ipAddress), Target=tostring(TargetResources[0].displayName), Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "User.Read.All", "UserAuthenticationMethod.Read.All", "Directory.Read.All" -NoWelcome
# Post-Compromise Persistence Audit for a Victim UPN (MFA Methods, Registered PRT Devices & OAuth Grants)
$VictimUpn = "<VICTIM-UPN>"
Write-Host "=== 1. REGISTERED MFA METHODS ===" -ForegroundColor Cyan
Get-MgUserAuthenticationMethod -UserId $VictimUpn | ForEach-Object { $_.AdditionalProperties } | Format-Table
Write-Host "=== 2. REGISTERED ENTRA DEVICES (CHECK FOR ROGUE PRT) ===" -ForegroundColor Cyan
Get-MgUserRegisteredDevice -UserId $VictimUpn | ForEach-Object {
    $_.AdditionalProperties | Select-Object displayName, trustType, approximateLastSignInDateTime
}`,
    deployPs: `# EMERGENCY ONE-CLICK ACCOUNT CONTAINMENT & CAE TOKEN EVICTION
param([Parameter(Mandatory)][string]$CompromisedUpn)
Connect-MgGraph -Scopes "User.ReadWrite.All", "IdentityRiskyUser.ReadWrite.All", "Directory.ReadWrite.All" -NoWelcome

$User = Get-MgUser -UserId $CompromisedUpn
Update-MgUser -UserId $User.Id -AccountEnabled:$false
Revoke-MgUserSignInSession -UserId $User.Id | Out-Null
Confirm-MgRiskyUserCompromised -UserIds @($User.Id)
Write-Host "[!] Contained $CompromisedUpn : Sign-in disabled, Refresh/CAE sessions revoked, Risk flagged Compromised." -ForegroundColor Red`,
  },

  {
    id: 'IDP-03',
    domainId: 'risky-users',
    scenarioTag: '3. Tuning False Positives & SASE IPs',
    title: 'Tuning Identity Protection False Positives (SASE/VPN & Workload Risk)',
    subtitle: 'Eliminate Zscaler/Netskope/VPN Impossible Travel noise & monitor Service Principal risk',
    oneLiner:
      'Reduces Identity Protection false positives by registering dedicated SASE egress CIDRs as Trusted Named Locations and monitoring workload risk.',
    license: 'Entra ID P2 + Workload ID Premium',
    minRole: 'Security Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/NamedLocations',
    steps: [
      {
        stepNumber: 1,
        title: 'Register Dedicated Corporate & SASE Egress CIDRs as Trusted Named Locations',
        where: 'Protection → Conditional Access → Named locations → + IP ranges location → Mark as trusted',
        screenshots: [
          {
            src: 'screenshots/ca-cae-strict-location.png',
            caption: 'Registering corporate NAT & dedicated SASE egress CIDR ranges as Trusted Named Locations',
          },
        ],
        clicks: [
          '**Add Dedicated Egress CIDRs:** Register all corporate WAN NAT ranges and **dedicated** single-tenant SASE egress IPv4/IPv6 blocks (Zscaler, Netskope, Prisma Access) under `Named locations` and check `Mark as trusted location`.',
          '**NEVER Trust Shared SASE Pools:** Never mark multi-customer shared cloud-proxy egress ranges as `Trusted`—any attacker buying a cheap seat on the same shared SASE cloud would inherit `Trusted location` telemetry inside your tenant.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Feed Clean Confirm safe ML Signals & Monitor Risky Workload Identities',
        where: 'Identity Protection → Risky sign-ins  |  Risky workload identities',
        screenshots: [
          {
            src: 'screenshots/orig-workload_ca-1.png',
            caption: 'Monitoring Risky Workload Identities alongside human Risky Sign-ins',
          },
        ],
        clicks: [
          '**Train Tenant ML Properly:** When authorized Red-Team exercises or executive travel trigger false alerts, select the verified sign-in and click `Confirm safe` (feeds positive supervised feedback into tenant ML, unlike `Dismiss risk` which simply clears state).',
          '**Watch Non-Human SPN Risk:** Monitor `Identity Protection → Risky workload identities` (and enforce Workload Identity CA `Block` on High-Risk SPNs) to catch leaked GitHub secrets and rogue SPN credential injections.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: '14-Day Report-Only Tuning Window Before Global Sign-In Risk Enforcement',
          text: 'Run `IDP-01` Sign-In Risk policies in `Report-only` for 14 days and execute the Tab 5 KQL query to discover unmapped regional branch or SASE egress IPs generating false `Atypical travel` spikes.',
        },
      ],
      exclusions: [
        {
          tag: 'SHARED PROXY DANGER',
          color: 'rose',
          item: 'Never Mark Shared Cloud Proxy Pools or Apple iCloud Private Relay as Trusted',
          note: 'Only mark IPv4/IPv6 CIDRs contractually dedicated 1:1 to your enterprise.',
        },
      ],
      nuances: [
        {
          title: 'Why Mark as trusted location Matters Even When You Require MFA Everywhere',
          body: 'You should **never** skip MFA on trusted corporate IPs. However, ticking `Mark as trusted location` on genuine corporate WAN CIDRs feeds ground-truth network ownership into Entra Identity Protection\'s ML engine—dramatically reducing false `Unfamiliar sign-in properties` prompts when users switch between branch offices and VPN.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'iOS users on Safari repeatedly trigger `Anonymous IP address` Sign-In Risk step-up prompts',
        cause: 'Apple iCloud Private Relay tunnels Safari traffic through anonymized Cloudflare/Akamai relay exit nodes.',
        fix: 'Direct users to sign in via brokered native apps (Microsoft Edge / Outlook / Teams mobile) or deploy an Intune DNS/MDM profile disabling iCloud Private Relay for corporate domains.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(14d)
| where RiskLevelDuringSignIn in ("medium", "high")
| summarize Alerts=count(), DistinctUsers=dcount(UserPrincipalName) by IPAddress, AutonomousSystemNumber, tostring(LocationDetails.countryOrRegion), tostring(RiskEventTypes_V2)
| where DistinctUsers > 5 // High distinct user count from 1 IP typically reveals an unmapped Corporate WAN or Dedicated SASE Egress IP
| order by DistinctUsers desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "IdentityRiskyServicePrincipal.Read.All" -NoWelcome
# Audit Compromised / At-Risk Non-Human Workload Identities (Service Principals)
Get-MgRiskyServicePrincipal -All | Where-Object { $_.RiskState -eq "atRisk" } |
  Select-Object DisplayName, AppId, RiskLevel, RiskState, RiskLastUpdatedDateTime | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
# Register Dedicated Corporate WAN IPv4 + IPv6 Egress CIDRs as a Trusted Named Location for Identity Protection ML
New-MgIdentityConditionalAccessNamedLocation -BodyParameter @{
    "@odata.type" = "#microsoft.graph.ipNamedLocation"
    DisplayName   = "NL-Trusted-Corporate-WAN-And-DedicatedSASE"
    IsTrusted     = $true
    IpRanges      = @(
        @{ "@odata.type" = "#microsoft.graph.iPv4CidrRange"; CidrAddress = "203.0.113.0/24" },
        @{ "@odata.type" = "#microsoft.graph.iPv6CidrRange"; CidrAddress = "2001:db8:abcd::/48" }
    )
}`,
  },

  // ==================== PIM & JUST-IN-TIME (3 DEEP SCENARIOS) ====================
  {
    id: 'PIM-01',
    domainId: 'pim-jit',
    scenarioTag: '1. Directory Roles JIT & Auth Context',
    title: 'Entra Directory Roles PIM: Zero Standing Privileges & FIDO2 Auth Context',
    subtitle: 'Convert standing admins to 4-hour JIT Eligible roles gated behind FIDO2 Passkeys & peer approval',
    oneLiner:
      'Converts standing admins to 4-hour JIT Eligible roles gated behind Conditional Access FIDO2 Authentication Contexts and peer approvals.',
    license: 'Entra ID P2',
    minRole: 'Privileged Role Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_Azure_PIMCommon/CommonMenuBlade/~/aadroles',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Conditional Access Auth Context (c1) Enforcing FIDO2 Passkey',
        where: 'Conditional Access → Authentication contexts → + New authentication context (`c1`)',
        screenshots: [
          {
            src: 'screenshots/pim-auth-context.png',
            caption: 'Binding PIM Role Activation to a Conditional Access Authentication Context instead of legacy Azure MFA',
          },
        ],
        clicks: [
          '**Publish Auth Context `c1`:** Navigate to `Conditional Access → Authentication contexts → + New authentication context`, name it `PIM Tier-0 FIDO2 Elevation` (ID `c1`), check `Publish to apps`, and save.',
          '**Bind CA Policy to `c1`:** Create a Conditional Access policy targeting `All users` (exclude 2 Break-Glass accounts), `Target resources → Authentication context → PIM Tier-0 FIDO2 Elevation`, and `Grant → Require authentication strength: Phishing-resistant MFA` (+ `Require device to be marked as compliant` for PAWs).',
        ],
      },
      {
        stepNumber: 2,
        title: 'Harden Tier-0 Role Settings & Convert Permanent Admins to Eligible',
        where: 'PIM → Microsoft Entra roles → Settings → [Role] → Edit  |  + Add assignments',
        screenshots: [
          {
            src: 'screenshots/pim-role-settings.png',
            caption: 'Setting Max Activation Duration = 4 hours, Auth Context = c1, Justification, Ticket & Multi-Approver',
          },
          {
            src: 'screenshots/pim-add-assignment.png',
            caption: 'Assigning engineers as Eligible (max 180–365d window) and removing standing Active assignments',
          },
        ],
        clicks: [
          '**Harden Activation Controls:** Open `PIM → Microsoft Entra roles → Settings`, edit Tier-0 roles (`Global Administrator`, `Privileged Role Administrator`, `Conditional Access Administrator`, `Security Administrator`), and bind `On activation` to Auth Context `c1`.',
          '**Assign Time-Bound `Eligible`:** Add engineers as `Eligible` (180 or 365-day expiry) and delete their standing `Active` assignments—leaving **only** your 2 Break-Glass accounts permanently Active.',
        ],
        fieldTable: {
          title: 'Tier-0 Entra Role PIM Hardening Settings Matrix',
          headers: ['PIM Role Setting', 'Tier-0 (`Global / Priv Role Admin`)', 'Tier-1 (`Exchange / Intune / CA Admin`)'],
          rows: [
            ['`Activation maximum duration`', '**2 – 4 hours**', '**4 – 8 hours**'],
            ['`On activation, require`', '**CA Auth Context `c1`** (FIDO2 + PAW)', '**CA Auth Context `c1`** (Phishing-resistant MFA)'],
            ['`Require justification` & `Ticket`', '**Checked** (Mandatory ITSM change/incident ID)', '**Checked** (Justification required)'],
            ['`Require approval to activate`', '**Checked** (`>= 2` peer/Security Duty approvers)', 'Optional (Instant self-service with FIDO2 + SOC alert)'],
            ['`Allow permanent eligible assignment`', '**Unchecked** (`180-day` expiry + Access Review)', '**Unchecked** (`365-day` expiry + Access Review)'],
            ['`Send notifications on activation`', 'Alert `secops-tier0@contoso.com` immediately', 'Standard audit digest'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Execute Self-Service JIT Activation & Refresh CLI Tokens',
        where: 'PIM → My roles → Microsoft Entra roles → Activate',
        screenshots: [
          {
            src: 'screenshots/pim-jit-activate.png',
            caption: 'Engineer JIT activation flyout enforcing hardware Passkey step-up, ticket number & 4-hour auto-expiry',
          },
        ],
        clicks: [
          '**Elevate On Demand:** Engineers operate with zero standing roles; when needed, open `PIM → My roles → Activate`, tap their hardware FIDO2 security key to satisfy `c1`, enter ticket details, and work within the 4-hour window.',
          '**Reconnect PowerShell/CLI:** After activation completes, run `Disconnect-MgGraph; Connect-MgGraph` so terminal tokens acquire the newly activated `wids` role claim.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: '100% of Human Privileged Entra & Azure Subscription Roles',
          text: 'Zero Standing Privileges (ZSP) ensures a phished engineer\'s token contains zero admin directory roles at rest.',
        },
      ],
      exclusions: [
        {
          tag: 'PERMANENT ACTIVE ONLY',
          color: 'emerald',
          item: 'Keep Exactly 2 Break-Glass Global Admin Accounts Outside PIM',
          note: 'Emergency Break-Glass accounts must remain permanently `Active` so you are never locked out during a PIM service or approver-chain outage.',
        },
      ],
      nuances: [
        {
          title: 'Why PIM\'s Legacy Azure MFA Radio Button Is Weaker Than CA Auth Context (c1)',
          body: 'Selecting `Azure MFA` in PIM Role Settings accepts phishable Authenticator Push/SMS **and** skips prompting altogether if the user\'s session token already holds an `mfa` claim from morning login. Binding to Conditional Access Auth Context `c1` enforces hardware **FIDO2 Passkey + Compliant PAW** at the exact moment of role activation.',
        },
        {
          title: 'Never Configure Only 1 Approver (Admins Cannot Self-Approve)',
          body: 'Entra PIM strictly blocks an eligible admin from approving their own activation request. Always designate `>= 2` individual approvers or a 24x7 Security Duty Manager group to prevent 3 AM on-call deadlocks.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Admin activated Exchange or Intune Admin in PIM, yet workload portal shows `Access Denied` for 5 minutes',
        cause: 'Downstream M365 workload RBAC caches (Exchange Online / SharePoint / Intune) take `3–8 minutes` to sync newly activated Entra role memberships, and existing browser tabs cache pre-elevation tokens.',
        fix: 'Wait 3–5 minutes after PIM shows `Activated` and open the target admin center in a fresh InPrivate/Incognito window.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where LoggedByService == "PIM"
| project TimeGenerated, OperationName, Actor=tostring(InitiatedBy.user.userPrincipalName), Role=tostring(TargetResources[0].displayName), Reason=ResultReason
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "RoleManagement.Read.Directory" -NoWelcome
# Audit Standing Permanent Active Roles vs Healthy PIM Eligible Assignments
$Active = Get-MgRoleManagementDirectoryRoleAssignmentScheduleInstance -Filter "assignmentType eq 'Assigned'" -ExpandProperty Principal,RoleDefinition
Write-Host "Standing Active Role Assignments (Target: Only 2 Break-Glass & Vetted SPNs): $($Active.Count)" -ForegroundColor Yellow
$Active | Select-Object @{N='Role';E={$_.RoleDefinition.DisplayName}},
  @{N='Principal';E={$_.Principal.AdditionalProperties.displayName}}, EndDateTime | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "RoleManagement.ReadWrite.Directory" -NoWelcome
# Assign an Engineer as Time-Bound PIM ELIGIBLE for Conditional Access Administrator (365-Day Window)
New-MgRoleManagementDirectoryRoleEligibilityScheduleRequest -BodyParameter @{
    Action           = "adminAssign"
    Justification    = "Zero Standing Privilege PIM Eligible Onboarding"
    RoleDefinitionId = "b1be1c3e-b65d-4f19-8427-f6fa0d97feb9" # Conditional Access Administrator
    DirectoryScopeId = "/"
    PrincipalId      = "<ENGINEER-USER-OBJECT-ID>"
    ScheduleInfo     = @{
        StartDateTime = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
        Expiration    = @{ Type = "afterDuration"; Duration = "P365D" }
    }
}`,
  },

  {
    id: 'PIM-02',
    domainId: 'pim-jit',
    scenarioTag: '2. PIM for Groups & Temporary CA Bypass',
    title: 'PIM for Groups: Multi-Role Bundles & Time-Boxed CA Exception Groups',
    subtitle: 'Activate 5 roles across Entra + Azure RBAC in 1 click, or grant 2-hour self-expiring CA bypasses',
    oneLiner:
      'Bundles multi-portal admin roles into one JIT group activation and replaces permanent Conditional Access exclusions with 2-hour auto-expiring bypasses.',
    license: 'Entra ID P2',
    minRole: 'Privileged Role Administrator / Group Owner',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_Azure_PIMCommon/CommonMenuBlade/~/Controls',
    steps: [
      {
        stepNumber: 1,
        title: 'Onboard a Group Into PIM for Groups (Discover groups)',
        where: 'Identity governance → Privileged Identity Management → Groups → Discover groups',
        screenshots: [
          {
            src: 'screenshots/grp-role-assignable.png',
            caption: 'Use Role-Assignable Group (isAssignableToRole=Yes) for Entra Roles/CA Bypass, or Standard Security Group for Azure/SQL RBAC',
          },
          {
            src: 'screenshots/pim-roles-list.png',
            caption: 'Onboarding PAG-CloudPlatform-JIT or PAG-CA-TempBypass-2Hr into PIM → Groups',
          },
        ],
        clicks: [
          '**Create Empty Privileged Group:** Create `PAG-MessagingOps-JIT` (`isAssignableToRole = Yes`) with **zero direct members**, and assign Exchange Admin + Teams Admin **permanently Active** to that empty group.',
          '**Bring Under PIM Control:** Open `PIM → Groups → Discover groups`, select `PAG-MessagingOps-JIT`, and click `Manage groups`.',
          '**Assign Engineers as `Eligible Members`:** Add engineers under `Assignments → + Add assignments → Select role: Member → Assignment type: Eligible`. Activating that **one** group grants every attached Entra/Azure role simultaneously for 4 hours.',
        ],
        fieldTable: {
          title: '3 High-Value Enterprise Architectures Enabled by PIM for Groups',
          headers: ['Architecture Pattern', 'Requires `isAssignableToRole = Yes`?', 'Operational Mechanics'],
          rows: [
            ['1. Multi-Role Admin Persona Bundle', '**Yes** (holds Entra Directory Roles)', 'Empty group holds active Exchange + Teams + Azure RBAC; 1 JIT click activates all 3'],
            ['2. Zero-Standing CA Exception Bypass', '**Yes** (blocks Helpdesk tampering)', 'Exclude **empty** `PAG-CA-TempBypass-2Hr` from CA policy; user activates approved 2h window, then auto-revokes'],
            ['3. Scale Past 500 Role-Assignable Quota', '**No** (Standard Security Group works)', 'Azure Subscription RBAC, Intune Scope Tags & AD Group Writeback v2 work on standard Security Groups in PIM'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Harden Member Activation Duration & Approval on the PIM Group',
        where: 'PIM → Groups → [Group] → Settings → Member → Edit',
        screenshots: [
          {
            src: 'screenshots/pim-jit-activate.png',
            caption: 'Activating 2-hour JIT group membership with mandatory ticket justification & Security Lead approval',
          },
        ],
        clicks: [
          '**Edit `Member` Role Settings:** Open `PIM → Groups → [Group] → Settings` and click **`Member`** (PIM for Groups governs `Member` JIT and `Owner` JIT separately—lock down both).',
          '**Time-Box CA Exception Groups:** For `PAG-CA-TempException`, set `Activation maximum duration` = `2 hours`, `Require approval` = `Yes` (SecOps approvers), and `Require justification` = `Yes`.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Eliminate Standing Conditional Access Exclusion Groups Forever',
          text: 'Never leave traveling staff or developers sitting permanently in a CA exclusion group. Keep the exclusion group **100% empty at rest** and require 2-hour approved JIT elevation through PIM for Groups.',
        },
      ],
      exclusions: [
        {
          tag: 'HYBRID AD JIT BONUS',
          color: 'emerald',
          item: 'Pair PIM for Groups + Cloud Sync Group Writeback v2 for On-Premises AD JIT',
          note: 'Enabling Group Writeback to Active Directory on a PIM-managed Security Group writes the engineer into the on-prem AD group upon cloud JIT activation and removes them automatically when the 4-hour timer expires.',
        },
      ],
      nuances: [
        {
          title: 'Token Lifetime After 2-Hour Temporary CA Exclusion Expires',
          body: 'When a user\'s 2-hour temporary CA exclusion group membership expires in PIM, already-issued access tokens remain valid until token refresh or CAE re-evaluation. Pair sensitive apps with CAE or short Conditional Access `Sign-in frequency`.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Engineer activated PIM Group membership, yet `PIM → My roles → Entra roles` takes 90 seconds to display the role',
        cause: 'Transitive group-to-directory-role expansion takes `30–90 seconds` after group membership commits.',
        fix: 'Confirm `Active` status under `PIM → My roles → Groups → Active assignments`, wait 60 seconds, and reload the target admin portal.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where LoggedByService == "PIM" and tostring(TargetResources) has "Group"
| project TimeGenerated, OperationName, Actor=tostring(InitiatedBy.user.userPrincipalName), Target=tostring(TargetResources[0].displayName), ResultReason
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "PrivilegedAccess.Read.AzureADGroup" -NoWelcome
# Audit Active vs Eligible JIT Memberships on a PIM-Managed Group
$GroupId = "<PIM-MANAGED-GROUP-OBJECT-ID>"
Get-MgIdentityGovernancePrivilegedAccessGroupAssignmentScheduleInstance -Filter "groupId eq '$GroupId'" |
  Select-Object PrincipalId, AccessId, AssignmentType, StartDateTime, EndDateTime | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "PrivilegedAccess.ReadWrite.AzureADGroup" -NoWelcome
# Onboard User as Time-Bound Eligible JIT Member of a PIM-Managed Group (180-Day Eligibility)
New-MgIdentityGovernancePrivilegedAccessGroupEligibilityScheduleRequest -BodyParameter @{
    AccessId      = "member"
    Action        = "adminAssign"
    GroupId       = "<PIM-GROUP-OBJECT-ID>"
    PrincipalId   = "<USER-OBJECT-ID>"
    Justification = "Grant Eligible JIT access via PIM for Groups"
    ScheduleInfo  = @{
        StartDateTime = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
        Expiration    = @{ Type = "afterDuration"; Duration = "P180D" }
    }
}`,
  },

  {
    id: 'PIM-03',
    domainId: 'pim-jit',
    scenarioTag: '3. Break-Glass, Protected Actions & Restricted AUs',
    title: 'Break-Glass Accounts, Protected Actions (FIDO2 to Edit CA) & Restricted AUs',
    subtitle: 'Require FIDO2 step-up even for active admins to edit CA policies & shield VIPs via Restricted AUs',
    oneLiner:
      'Protects Tier-0 plane integrity with FIDO2 Break-Glass accounts, Protected Actions on Conditional Access edits, and Restricted Administrative Units.',
    license: 'Entra ID P1 / P2',
    minRole: 'Global Administrator / Privileged Role Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/~/ProtectedActions',
    steps: [
      {
        stepNumber: 1,
        title: 'Harden 2 Cloud-Only *.onmicrosoft.com Break-Glass Accounts + P1 Paging',
        where: 'Users → + New user (`*.onmicrosoft.com`)  |  Azure Monitor / Sentinel Alert Rule',
        screenshots: [
          {
            src: 'screenshots/orig-breakglass-1.png',
            caption: 'High-severity 60-second Azure Monitor / Sentinel alert rule triggering on any Break-Glass login attempt',
          },
          {
            src: 'screenshots/orig-breakglass-2.png',
            caption: 'Action Group paging CISO & SecOps via SMS/Voice whenever Break-Glass Object ID appears in SigninLogs',
          },
        ],
        clicks: [
          '**Isolate From Federated Domains:** Create 2 cloud-only `*.onmicrosoft.com` permanent Active `Global Administrator` accounts so an AD FS / 3rd-party IdP or DNS outage never blocks recovery.',
          '**Enroll Redundant Hardware FIDO2 Keys:** Register `>= 2` physical FIDO2 security keys per account stored in separate fireproof safes (Microsoft mandates MFA on all portal admins—never leave Break-Glass password-only).',
          '**Wire 60-Second P1 Paging:** Trigger an Azure Monitor Action Group SMS/voice alert whenever either Break-Glass `UserId` appears in `SigninLogs` (success or failure).',
        ],
      },
      {
        stepNumber: 2,
        title: 'Enable Entra Protected actions (Require FIDO2 Tap to Edit/Delete CA Policies)',
        where: 'Roles & admins → Protected actions → + Add protected actions',
        screenshots: [
          {
            src: 'screenshots/pim-auth-context.png',
            caption: 'Binding Protected Actions (Update/Delete Conditional Access, Cross-Tenant Settings, Custom Rules) to FIDO2 Auth Context',
          },
        ],
        clicks: [
          '**Stop Hijacked Admin Sessions From Disabling CA:** Even if an attacker steals an already-elevated Conditional Access Admin\'s browser token, **Protected actions** intercepts the write/delete API call and demands a fresh FIDO2 Auth Context (`c2`) step-up.',
          '**Bind Critical Directory Actions:** Open `Roles & admins → Protected actions → + Add protected actions` and bind Auth Context `c2` to `conditionalAccessPolicies` (`create`, `delete`, `basic/update`), `crossTenantAccessPolicy/*`, and `customSecurityAttributeDefinitions/*`.',
        ],
        fieldTable: {
          title: 'Tier-0 Control Plane Guardrails: Break-Glass, Protected Actions & Restricted AUs',
          headers: ['Tier-0 Control', 'Target Scope', 'Attack Path Blocked'],
          rows: [
            ['**2 Break-Glass Accounts** (`*.onmicrosoft.com`)', 'Permanent Active `Global Admin` + 2 FIDO2 keys + Sentinel P1 page', 'Prevents permanent tenant lockout from misconfigured CA, PIM, or federated IdP outage'],
            ['**Protected Actions** (`c2` Auth Context)', '`conditionalAccessPolicies/*`, `crossTenantAccessPolicy/*`', 'Blocks hijacked admin sessions from deleting CA policies or opening B2B backdoors without physical FIDO2 tap'],
            ['**Restricted Management AU** (`isMemberManagementRestricted`)', 'C-Suite, Treasury Wire Approvers, SOC Engineers', 'Blocks compromised tenant-wide `User Admin` / `Helpdesk Admin` from resetting VIP passwords or issuing TAPs'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Shield VIPs & SOC Inside a Restricted Management Administrative Unit',
        where: 'Roles & admins → Administrative units → + Add (`Restricted management administrative unit = Yes`)',
        screenshots: [
          {
            src: 'screenshots/pim-roles-list.png',
            caption: 'Restricted Management AU blocks tenant-wide Helpdesk/User/Auth Admins from resetting VIP passwords or MFA',
          },
        ],
        clicks: [
          '**Create Restricted AU:** Navigate to `Roles & admins → Administrative units → + Add`, name it `AU-VIP-Executives-And-SOC`, set **`Restricted management administrative unit = Yes`** (immutable after creation), and add C-Suite, Finance wire approvers, and SOC staff.',
          '**Block Lateral Helpdesk Resets:** Any tenant-wide `User Administrator`, `Helpdesk Administrator`, or `Authentication Administrator` now receives `HTTP 403 Authorization_RequestDenied` if they attempt to reset a protected VIP\'s password, MFA, or TAP.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Mandatory Tier-0 Defense-in-Depth Baseline',
          text: 'Pairs Break-Glass recovery availability with Protected Actions policy-tampering locks and Restricted AU executive blast-radius isolation.',
        },
      ],
      exclusions: [
        {
          tag: 'VIP SUPPORT PATH',
          color: 'sky',
          item: 'Assign 2 AU-Scoped `Authentication Administrators` Inside the Restricted AU',
          note: 'Tenant-wide Helpdesk Admins cannot assist users inside a Restricted AU—explicitly assign 2 vetted Tier-0 IAM Engineers scoped to `AU-VIP-Executives-And-SOC` for live-video-verified executive support.',
        },
      ],
      nuances: [
        {
          title: 'GitOps / Terraform SPNs & Protected Actions Compatibility',
          body: 'Non-human Service Principals cannot satisfy interactive user FIDO2 Auth Contexts. If you manage Conditional Access via a Terraform/Graph Service Principal, exclude that dedicated GitOps SPN inside the `c2` CA policy and fence the SPN strictly to self-hosted runner egress IPs via **Workload Identity Conditional Access**.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Helpdesk Admin gets `Authorization_RequestDenied` resetting password for one VP while all other employees succeed',
        cause: 'The VP is a member of a **Restricted Management Administrative Unit** (working as designed).',
        fix: 'Escalate the ticket to an IAM Engineer holding an AU-scoped role on `AU-VIP-Executives-And-SOC` with live video identity verification.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName has_any ("Protected action", "Administrative unit", "Delete conditional access policy")
| project TimeGenerated, OperationName, Actor=tostring(InitiatedBy.user.userPrincipalName), Target=tostring(TargetResources[0].displayName), Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "RoleManagement.Read.Directory" -NoWelcome
# List all Directory Resource Actions currently guarded by Entra Protected Actions
Invoke-MgGraphRequest -Method GET -Uri "https://graph.microsoft.com/beta/roleManagement/directory/resourceNamespaces/microsoft.directory/resourceActions?$filter=isAuthenticationContextSettable eq true" -OutputType PSObject |
  Select-Object -ExpandProperty value | Where-Object { $_.authenticationContextId } |
  Select-Object name, authenticationContextId | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "AdministrativeUnit.ReadWrite.All" -NoWelcome
# Create an Immutable Restricted Management Administrative Unit for C-Suite, Treasury & SOC Staff
New-MgDirectoryAdministrativeUnit -BodyParameter @{
    DisplayName                  = "AU-VIP-Executives-And-SOC-Restricted"
    Description                  = "Blocks tenant-wide Helpdesk/User Admins from resetting VIP passwords, MFA, or TAPs"
    IsMemberManagementRestricted = $true
}`,
  },

  // ==================== AUDIT LOGS & FORENSICS (2 DEEP SCENARIOS) ====================
  {
    id: 'AUD-01',
    domainId: 'audit-logs',
    scenarioTag: '1. Diagnostic Streaming & Cost Tiering',
    title: 'Entra Diagnostic Streaming: Beat the 30-Day Cliff & Cut Sentinel Costs 70%',
    subtitle: 'Stream all 8 Entra log categories to Log Analytics + Immutable Blob Storage with Basic-Logs cost tiering',
    oneLiner:
      'Preserves Entra logs past the 30-day wipe while cutting Sentinel ingestion costs up to 70% via Basic-tier table plans.',
    license: 'Entra ID P1 / P2 + Azure Monitor',
    minRole: 'Security Administrator + Log Analytics Contributor',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/~/DiagnosticSettings',
    steps: [
      {
        stepNumber: 1,
        title: 'Stream All Identity Log Categories to Log Analytics & WORM Storage',
        where: 'Monitoring & health → Diagnostic settings → + Add diagnostic setting',
        screenshots: [
          {
            src: 'screenshots/aud-diag-settings.png',
            caption: 'Enabling AuditLogs, SignInLogs, NonInteractive, ServicePrincipal, ManagedIdentity, Provisioning & RiskyUsers',
          },
        ],
        clicks: [
          '**Beat the 30-Day Deletion Cliff:** Native Entra purges logs at Day 30 (Day 7 on Free). Open `Monitoring & health → Diagnostic settings → + Add diagnostic setting`.',
          '**Select All Core Categories:** Tick `AuditLogs`, `SignInLogs`, `NonInteractiveUserSignInLogs`, `ServicePrincipalSignInLogs`, `ManagedIdentitySignInLogs`, `ProvisioningLogs`, `RiskyUsers`, `UserRiskEvents`, and `NetworkAccessTrafficLogs` (if using GSA).',
          '**Configure Dual Destinations:** Stream simultaneously to your **Log Analytics Workspace** (90–180d KQL hunting) and an **Azure Storage Account with WORM Immutability** (1–7 year low-cost compliance retention).',
        ],
        fieldTable: {
          title: 'Log Volume & Sentinel Cost-Optimization Tiering Guide',
          headers: ['Entra Log Category', 'Share of Ingestion Volume', 'Recommended Log Analytics Plan', 'Operational Rationale'],
          rows: [
            ['`AuditLogs`', 'Very Low (`~1–2%`)', '**Analytics Tier** (Real-time Sentinel rules)', 'Every role, CA, app, secret & user mutation—tiny and essential'],
            ['`SignInLogs` (Interactive)', 'Low-Medium (`~10%`)', '**Analytics Tier** (Real-time Sentinel rules)', 'Human logins, MFA prompts, Device Code interactive legs'],
            ['`RiskyUsers` / `UserRiskEvents`', 'Tiny (`< 1%`)', '**Analytics Tier** (Real-time Sentinel rules)', 'High-signal Identity Protection detections'],
            ['`NonInteractiveUserSignInLogs`', '**Massive (`75–85%` of GB)**', '**Basic / Auxiliary Tier**', 'Silent hourly token refreshes—Basic tier slashes Sentinel GB cost by `~75%` while keeping incident KQL search'],
            ['`ServicePrincipalSignInLogs`', 'Medium-High (`~10–15%`)', '**Basic Tier** (or Analytics with Workload UEBA)', 'Daemon `client_credentials` calls—critical during OAuth breach forensics'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Switch Noisy AADNonInteractiveUserSignInLogs Table to Basic Plan',
        where: 'Azure Portal → Log Analytics Workspace → Tables → `AADNonInteractiveUserSignInLogs` → Manage table',
        screenshots: [
          {
            src: 'screenshots/aud-log-tabs.png',
            caption: 'Balancing real-time interactive hunting with low-cost forensic retention on background refresh traffic',
          },
        ],
        clicks: [
          '**Open Table Management:** In Azure Portal, navigate to `Log Analytics workspaces → [Workspace] → Settings → Tables` and find `AADNonInteractiveUserSignInLogs`.',
          '**Change Table Plan to `Basic`:** Click `... → Manage table` and switch `Table plan` from `Analytics` to `Basic` (unless running continuous scheduled correlation rules on non-interactive refreshes)—retaining full on-demand KQL forensics for token-replay investigations at ~75% lower ingestion cost.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Day-1 Tenant Baseline Setup',
          text: 'Diagnostic Settings stream **forward-only** from the moment you click Save—export historical days 1–30 manually via Graph API if configuring during an active investigation.',
        },
      ],
      exclusions: [
        {
          tag: 'DUAL RBAC REQUIREMENT',
          color: 'sky',
          item: 'Configuring Admin Needs Both Entra `Security Admin` AND Azure `Log Analytics Contributor`',
          note: 'A pure Entra Global/Security Admin with zero Azure subscription RBAC roles cannot select the target Log Analytics Workspace until granted `Monitoring Contributor` or `Log Analytics Contributor` on that workspace.',
        },
      ],
      nuances: [
        {
          title: 'Entra Logs Do Not Capture Mailbox Reads or SharePoint File Downloads',
          body: 'Entra Diagnostic Settings record authentication tokens and directory changes. To audit post-login email reads, inbox forwarding rules, and SharePoint/OneDrive downloads, also enable the **Microsoft 365 (`OfficeActivity`)** Unified Audit Log connector in Microsoft Sentinel.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Saving Entra Diagnostic Setting fails with `Tenant does not have required P1/P2 license`',
        cause: 'Tenant only holds Microsoft 365 Business Basic / Entra ID Free without an active Entra ID P1 or P2 license.',
        fix: 'Activate at least **1 Entra ID P1** (or Microsoft 365 Business Premium / E3 / E5) license in the tenant to unlock Azure Monitor Diagnostic Settings export.',
      },
    ],
    diagnosticKql: `Usage
| where TimeGenerated > ago(30d)
| where DataType in ("SigninLogs", "AuditLogs", "AADNonInteractiveUserSignInLogs", "AADServicePrincipalSignInLogs", "AADManagedIdentitySignInLogs")
| summarize IngestedGB = round(sum(Quantity) / 1024.0, 2) by DataType
| order by IngestedGB desc`,
    diagnosticPs: `# Verify Active Entra ID Tenant Diagnostic Settings via Azure ARM REST API
$Token = (Get-AzAccessToken -ResourceUrl "https://management.azure.com").Token
(Invoke-RestMethod -Method GET -Uri "https://management.azure.com/providers/microsoft.aadiam/diagnosticSettings?api-version=2017-04-01" -Headers @{
    Authorization = "Bearer $Token"
}).value | ConvertTo-Json -Depth 6`,
    deployPs: `# Switch noisy AADNonInteractiveUserSignInLogs table to Basic tier in Log Analytics (~75% ingestion savings)
Update-AzOperationalInsightsTable -ResourceGroupName "<RG-SENTINEL>" -WorkspaceName "<LAW-NAME>" -TableName "AADNonInteractiveUserSignInLogs" -Plan "Basic"`,
  },

  {
    id: 'AUD-02',
    domainId: 'audit-logs',
    scenarioTag: '2. Change Forensics & CA JSON Rollback',
    title: 'Entra Audit Forensics: Roll Back Broken CA Policies & Hunt Privilege Drift',
    subtitle: 'Extract complete OldValue JSON from AuditLogs to restore edited CA policies & catch backdoor admins/secrets',
    oneLiner:
      'Extracts pre-change `oldValue` JSON from Audit Logs to roll back broken Conditional Access edits and detect Tier-0 privilege tampering.',
    license: 'Entra ID Free / P1 / P2',
    minRole: 'Security Reader / Reports Reader / Security Admin',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/~/Audit',
    steps: [
      {
        stepNumber: 1,
        title: 'Roll Back a Misconfigured CA Policy Edit in 60 Seconds via oldValue JSON',
        where: 'Monitoring & health → Audit logs → Filter Service: `Conditional Access` → Modified Properties',
        screenshots: [
          {
            src: 'screenshots/aud-log-tabs.png',
            caption: 'Inspecting Audit Logs → Modified Properties tab showing complete OldValue vs NewValue JSON blobs',
          },
        ],
        clicks: [
          '**Locate Policy Mutation Event:** Open `Monitoring & health → Audit logs` and filter `Service = Conditional Access`, `Activity = Update conditional access policy`.',
          '**Copy Complete Pre-Edit JSON:** Click the event → open the **`Modified Properties`** tab. Entra stores the **100% complete Graph JSON definition** of the prior working policy inside `oldValue`.',
          '**Patch Policy Back Instantly:** Feed that `oldValue` JSON payload into `Update-MgIdentityConditionalAccessPolicy` (Tab 6 script) to revert a bad production edit in under 60 seconds.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Wire Real-Time Alerts on Top 6 High-Severity Tier-0 Audit Operations',
        where: 'Microsoft Sentinel Analytics Rules (`AuditLogs`)  |  Graph `directoryAudits`',
        screenshots: [
          {
            src: 'screenshots/orig-breakglass-1.png',
            caption: 'Wiring real-time Sentinel analytics rules for Tier-0 role additions, domain federations & SPN credential injections',
          },
        ],
        clicks: [
          '**Coalesce Human + App Actors:** Always extract `coalesce(InitiatedBy.user.userPrincipalName, InitiatedBy.app.displayName)` so compromised Service Principals with empty `user` fields never evade your Sentinel detections.',
          '**Alert Immediately on Tier-0 Operations:** Page SecOps on every non-PIM role grant, domain federation change, SPN secret injection, and CA policy downgrade listed below.',
        ],
        fieldTable: {
          title: 'Top 6 High-Severity Entra Audit Operations to Alert On Immediately',
          headers: ['Audit `OperationName`', 'Attack Technique Signaled', 'Required SOC Triage Action'],
          rows: [
            ['`Set domain authentication` / `Set federation settings`', '**Golden SAML Backdoor:** Converts managed domain to rogue attacker IdP', '**P1 Critical:** Revert domain to `Managed`, revoke tokens, rotate Break-Glass'],
            ['`Add service principal credentials`', '**Midnight Blizzard Vector:** Injects backdoor secret/cert onto local SPN', 'Verify change ticket; delete unauthorized `KeyCredentials` / `PasswordCredentials`'],
            ['`Add app role assignment to service principal`', '**App-Only OAuth Escalation:** Grants tenant-wide Graph `Application` scope', 'Inspect `AppRoleId` granted; revoke immediately if `Mail.*` / `Directory.*` / `RoleManagement.*`'],
            ['`Add member to role` (outside `LoggedByService == PIM`)', '**Standing Privilege Escalation:** Permanent Tier-0 role assignment', 'Verify PIM bypass authorization; remove standing assignment & audit actor session'],
            ['`Update / Delete conditional access policy`', '**Defense Evasion:** Disables CA policy or injects attacker exclusion group', 'Diff `oldValue` vs `newValue` JSON; revert unauthorized state/exclusion edits'],
            ['`Update policy` (`CrossTenantAccess` / `Authorization`)', '**B2B Trust Tampering:** Enables inbound Device Trust or open user consent', 'Verify partner Tenant GUID & revert unauthorized `InboundTrust` / consent changes'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Core Identity Detection Engineering Baseline',
          text: 'Every major Entra nation-state intrusion generated high-fidelity `AuditLogs` mutations (`Set domain authentication`, `Add service principal credentials`, or `Add app role assignment`) before mass mailbox exfiltration began.',
        },
      ],
      exclusions: [
        {
          tag: 'CRITICAL KQL RULE',
          color: 'rose',
          item: 'Never Query Only `InitiatedBy.user.userPrincipalName` in Sentinel Rules',
          note: 'Mutations performed by compromised OAuth apps or CI/CD Service Principals have `InitiatedBy.user == null`—always `coalesce(InitiatedBy.user.userPrincipalName, InitiatedBy.app.displayName, InitiatedBy.app.servicePrincipalId)`.',
        },
      ],
      nuances: [
        {
          title: 'Deleted CA Policy (Deleted Policies Blade) vs. Edited CA Policy (AuditLogs.oldValue)',
          body: 'If an admin **deletes** a CA policy, restore it natively within 30 days under `Protection → Conditional Access → Deleted policies (Preview)`. If an admin **edits** a live CA policy and breaks logins, restore its exact prior configuration from `AuditLogs` `modifiedProperties[0].oldValue`.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Audit event shows `Actor = Microsoft Office 365 Portal` without an admin UPN',
        cause: 'Certain M365 Admin Center blades proxy Graph mutations through first-party portal Service Principals.',
        fix: 'Pivot on the audit record\'s `CorrelationId` (or `InitiatedBy.user.id` GUID `±2 minutes` in `SigninLogs`) to identify the authenticated admin.',
      },
    ],
    diagnosticKql: `// TIER-0 HIGH-SEVERITY DIRECTORY TAMPERING HUNT (Covers Both Human Admins & Service Principals)
AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName in (
    "Set domain authentication", "Set federation settings on domain",
    "Add app role assignment to service principal", "Add service principal credentials",
    "Delete conditional access policy", "Update conditional access policy",
    "Add member to role"
)
| extend Actor  = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName), tostring(InitiatedBy.app.servicePrincipalId)),
         Target = tostring(TargetResources[0].displayName),
         OldVal = tostring(TargetResources[0].modifiedProperties[0].oldValue),
         NewVal = tostring(TargetResources[0].modifiedProperties[0].newValue)
| project TimeGenerated, OperationName, LoggedByService, Actor, Target, Result, OldVal, NewVal
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "AuditLog.Read.All" -NoWelcome
# Extract exact pre-change "OldValue" JSON of the last 5 Conditional Access Policy edits for instant rollback
Get-MgAuditLogDirectoryAudit -Filter "activityDisplayName eq 'Update conditional access policy'" -Top 5 | ForEach-Object {
    [PSCustomObject]@{
        Timestamp  = $_.ActivityDateTime
        EditedBy   = if ($_.InitiatedBy.User.UserPrincipalName) { $_.InitiatedBy.User.UserPrincipalName } else { $_.InitiatedBy.App.DisplayName }
        PolicyName = $_.TargetResources[0].DisplayName
        PriorJson  = $_.TargetResources[0].ModifiedProperties[0].OldValue
    }
} | Format-List`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
# Roll back a misconfigured Conditional Access Policy from its AuditLog "OldValue" JSON backup file
$Backup = Get-Content ".\\CA-Policy-AuditOldValue.json" -Raw | ConvertFrom-Json
Invoke-MgGraphRequest -Method PATCH -Uri "https://graph.microsoft.com/v1.0/identity/conditionalAccess/policies/$($Backup.id)" -Body (@{
    conditions      = $Backup.conditions
    grantControls   = $Backup.grantControls
    sessionControls = $Backup.sessionControls
    state           = $Backup.state
} | ConvertTo-Json -Depth 10)`,
  },

  // ==================== IDENTITY SECURE SCORE (2 DEEP SCENARIOS) ====================
  {
    id: 'SEC-01',
    domainId: 'secure-score',
    scenarioTag: '1. Score Optimization & Status Overrides',
    title: 'Identity Secure Score Optimization & 3rd-Party / Custom CA Attestations',
    subtitle: 'Close top-weighted posture gaps, document custom CA mitigations & avoid the Security Defaults trap',
    oneLiner:
      'Maximizes real security posture and Identity Secure Score accuracy using custom Conditional Access attestations without triggering Security Defaults.',
    license: 'Entra ID Free / P1 / P2',
    minRole: 'Security Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/SecurityMenuBlade/~/IdentitySecureScore',
    steps: [
      {
        stepNumber: 1,
        title: 'Close Top-7 High-Impact Structural Identity Controls First',
        where: 'Protection → Identity Secure Score → Improvement actions (Sort by `Score impact`)',
        screenshots: [
          {
            src: 'screenshots/sec-score-overview.png',
            caption: 'Identity Secure Score overview & peer-size industry comparison',
          },
          {
            src: 'screenshots/sec-score-recs.png',
            caption: 'Prioritizing top Score Impact recommendations across MFA, Legacy Auth, Admin Count & User Consent',
          },
        ],
        clicks: [
          '**Sort by `Score impact` Descending:** Prioritize highest-point controls first: (1) Phishing-resistant/MFA for all admin roles, (2) MFA for all users, (3) Block legacy authentication, (4) Keep Global Admins between `2` and `4` accounts, (5) Use PIM Eligible roles, (6) Block open user OAuth consent.',
          '**Disable Periodic Password Expiration (NIST 800-63B):** Set managed domain password expiration to `Never expire` once MFA + Leaked Credential protection are active (forced 60-day rotations breed predictable `Spring2026!` increments).',
        ],
      },
      {
        stepNumber: 2,
        title: 'Attest Custom CA & 3rd-Party Mitigations via Action Status Overrides',
        where: 'Identity Secure Score → [Improvement Action] → Action status',
        screenshots: [
          {
            src: 'screenshots/sec-score-override.png',
            caption: 'Marking controls "Addressed through alternate mitigation" or "Third party" with formal CAB notes',
          },
        ],
        clicks: [
          '**Eliminate False-Zero Scores:** Automated detectors frequently award `0 pts` when you enforce an equivalent control via custom Conditional Access Authentication Strengths, PIM for Groups, CyberArk PAM, or federated Okta/Duo MFA.',
          '**Record Formal Attestation:** Open the improvement action, choose the exact `Action status` override below, document your policy ID (`CA01`, CAB ticket, or PAM control) in **Notes**, and click `Save`.',
        ],
        fieldTable: {
          title: 'Identity Secure Score Action Status Override Options & Scoring Impact',
          headers: ['Action Status Option', 'Points Awarded', 'When to Use in Enterprise Governance'],
          rows: [
            ['`To address` (Default)', 'Automated telemetry score (`0` to `Max`)', 'Control is unimplemented or evaluated natively by Microsoft telemetry'],
            ['`Planned`', '`0` additional pts (Tracking only)', 'Approved on IAM roadmap with target sprint date recorded in Notes'],
            ['`Risk accepted`', '**`0 pts`** (Formal exception logged)', 'CISO accepted residual risk via signed exception (never inflates score artificially)'],
            ['`Resolved through alternate mitigation`', '**Full `Max` pts awarded**', 'Enforced via custom Conditional Access (`CA01..CA08`), Restricted AU, or PIM for Groups'],
            ['`Resolved through third party`', '**Full `Max` pts awarded**', 'Enforced via external security stack (CyberArk PAM, Duo/Okta IdP, CrowdStrike ZTA)'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Board Reporting, Cyber-Insurance Underwriting & External Audits',
          text: 'Cyber-insurance underwriters routinely benchmark your Identity Secure Score—leaving custom CA or 3rd-party PAM controls unattested artificially depresses your score by 20–30%.',
        },
      ],
      exclusions: [
        {
          tag: 'MUTUALLY EXCLUSIVE TRAP',
          color: 'rose',
          item: 'NEVER Enable `Security Defaults` in a Tenant Running Conditional Access',
          note: 'Entra blocks `Security Defaults` and `Conditional Access` from running together—enabling Security Defaults forces you to turn OFF every Conditional Access policy in your tenant. Mark `Enable Security Defaults` as `Resolved through alternate mitigation` instead.',
        },
      ],
      nuances: [
        {
          title: '24–48 Hour Batch Scoring Recalculation Delay',
          body: 'Identity Secure Score recalculates once every `24–48 hours` in an offline batch pipeline. Wait 48 hours after flipping a Conditional Access policy from `Report-only` to `On` before verifying point increases.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: '`Ensure all users can complete multifactor authentication` stays partial (`6.4 / 10 pts`) despite CA MFA policy being `On`',
        cause: 'Proportional user scoring penalizes enabled unlicensed Shared/Room Mailboxes and oversized CA exclusion groups.',
        fix: 'Set `AccountEnabled = $false` on Shared/Room Mailboxes that do not perform interactive sign-in, and shrink CA exclusion groups strictly to 2 Break-Glass accounts.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where LoggedByService == "Identity Secure Score" or OperationName has "Secure Score"
| project TimeGenerated, OperationName, Actor=tostring(InitiatedBy.user.userPrincipalName), Target=tostring(TargetResources[0].displayName)
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "SecurityEvents.Read.All" -NoWelcome
# List every Identity Secure Score control where Earned Points < Max Possible Points
$Profiles = Invoke-MgGraphRequest -Method GET -Uri "https://graph.microsoft.com/v1.0/security/secureScoreControlProfiles?$filter=controlCategory eq 'Identity'" -OutputType PSObject
$Latest   = (Get-MgSecuritySecureScore -Top 1 | Select-Object -First 1).ControlScores
$MaxMap   = @{}; foreach ($P in $Profiles.value) { $MaxMap[$P.id] = $P }

foreach ($C in $Latest | Where-Object { $_.ControlCategory -eq "Identity" }) {
    $Prof = $MaxMap[$C.ControlName]
    if ($Prof -and $C.Score -lt $Prof.maxScore) {
        [PSCustomObject]@{ Control = $Prof.title; Earned = $C.Score; Max = $Prof.maxScore; Gap = ($Prof.maxScore - $C.Score) }
    }
} | Sort-Object Gap -Descending | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Domain.ReadWrite.All" -NoWelcome
# NIST 800-63B / Secure Score Win: Disable forced periodic password expiration on managed domains (requires MFA + Leaked Creds active)
Get-MgDomain | Where-Object { $_.IsVerified -and $_.AuthenticationType -eq "Managed" } | ForEach-Object {
    Update-MgDomain -DomainId $_.Id -PasswordValidityPeriodInDays 2147483647
    Write-Host "[+] Disabled periodic password expiration on managed domain: $($_.Id)" -ForegroundColor Green
}`,
  },

  {
    id: 'SEC-02',
    domainId: 'secure-score',
    scenarioTag: '2. Automated Drift & Regression Alerting',
    title: 'Automated Secure Score Drift Tracking & Regression Alerting',
    subtitle: 'Detect overnight posture drops (new Global Admins, disabled CA policies) via Graph API snapshots',
    oneLiner:
      'Automates weekly Microsoft Graph Secure Score snapshots and JSON baseline exports to catch overnight configuration drift immediately.',
    license: 'Entra ID Free / P1 / P2',
    minRole: 'Global Reader / SecurityEvents.Read.All',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/SecurityMenuBlade/~/IdentitySecureScore',
    steps: [
      {
        stepNumber: 1,
        title: 'Diff Historical /v1.0/security/secureScores Snapshots Automatically',
        where: 'Azure Automation / GitHub Actions Scheduled Runbook (`Get-MgSecuritySecureScore`)',
        screenshots: [
          {
            src: 'screenshots/sec-score-overview.png',
            caption: 'Tracking historical score trendline & control-by-control point regressions over time',
          },
        ],
        clicks: [
          '**Query Built-In Daily Snapshots:** Microsoft Graph retains daily score history in `/v1.0/security/secureScores` including per-control `controlScores` arrays.',
          '**Alert on Negative Point Deltas:** Run the Tab 5/6 PowerShell diff script weekly via Azure Automation Managed Identity—if `Today.CurrentScore < Prior.CurrentScore`, open an automated Jira/ServiceNow drift incident naming the exact regressed control.',
          '**Pair With GitOps JSON Backups:** Export `ConditionalAccessPolicy` and `AuthorizationPolicy` JSON snapshots into a private Git repo nightly for line-by-line configuration diffing.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Continuous Identity Posture Management',
          text: 'Prevents post-audit decay where a tenant reaches `90%` Secure Score during a hardening sprint and silently erodes to `65%` six months later due to ad-hoc admin exceptions.',
        },
      ],
      exclusions: [
        {
          tag: 'LICENSE DENOMINATOR SHIFT',
          color: 'sky',
          item: 'Adding Entra ID P2 Licenses Increases `MaxScore` Denominator',
          note: 'Activating Entra ID P2 adds P2-specific controls (PIM, Sign-In Risk CA, User Risk CA) to `MaxScore`—temporarily lowering your percentage score even though `CurrentScore` points did not drop.',
        },
      ],
      nuances: [
        {
          title: 'Combine Score Drift Alerts With Export-Entra / Microsoft365DSC',
          body: '`Get-MgSecuritySecureScore` pinpoints **which control** lost points (e.g. `AdminMFA` dropped `10 → 7`); pairing it with nightly JSON exports (Tab 6 script) or `Microsoft365DSC` reveals the **exact group or user GUID** responsible for the regression.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: '`Get-MgSecuritySecureScore` returns `403 Forbidden` even when signed in as Global Reader',
        cause: 'Microsoft Graph PowerShell session token lacks the `SecurityEvents.Read.All` delegated scope consent.',
        fix: 'Reconnect using `Connect-MgGraph -Scopes "SecurityEvents.Read.All"` (or grant Application `SecurityEvents.Read.All` to your Azure Automation Managed Identity).',
      },
    ],
    diagnosticKql: `// Detect any Conditional Access policy downgraded from "enabled" to "disabled" or "enabledForReportingButNotEnforced"
AuditLogs
| where TimeGenerated > ago(7d)
| where OperationName == "Update conditional access policy"
| extend OldJson = tostring(TargetResources[0].modifiedProperties[0].oldValue),
         NewJson = tostring(TargetResources[0].modifiedProperties[0].newValue)
| where OldJson has '"state":"enabled"' and not(NewJson has '"state":"enabled"')
| project TimeGenerated, Policy=tostring(TargetResources[0].displayName), Actor=coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName))
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "SecurityEvents.Read.All" -NoWelcome
# Diff Today's Identity Secure Score vs 7 Days Ago to pinpoint exact regressed or improved controls
$History = Get-MgSecuritySecureScore -Top 8
$Today   = $History[0]
$WeekAgo = $History[-1]
Write-Host ("Today: {0}/{1} vs 7d Ago: {2}/{3}" -f $Today.CurrentScore, $Today.MaxScore, $WeekAgo.CurrentScore, $WeekAgo.MaxScore) -ForegroundColor Cyan

$OldMap = @{}; foreach ($C in $WeekAgo.ControlScores) { $OldMap[$C.ControlName] = $C.Score }
foreach ($NowC in $Today.ControlScores | Where-Object { $_.ControlCategory -eq "Identity" }) {
    $Prev = $OldMap[$NowC.ControlName]
    if ($null -ne $Prev -and $NowC.Score -ne $Prev) {
        [PSCustomObject]@{
            Control      = $NowC.ControlName
            SevenDaysAgo = $Prev
            Today        = $NowC.Score
            Delta        = [math]::Round(($NowC.Score - $Prev), 2)
        }
    }
} | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.Read.All", "Directory.Read.All" -NoWelcome
# Export nightly GitOps JSON baseline snapshot of Conditional Access & Authorization Policy
$Stamp  = (Get-Date).ToString("yyyy-MM-dd")
$OutDir = ".\\Entra-Baseline-$Stamp"
New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
Get-MgIdentityConditionalAccessPolicy -All | ConvertTo-Json -Depth 10 | Set-Content "$OutDir\\ConditionalAccess.json"
Get-MgPolicyAuthorizationPolicy | ConvertTo-Json -Depth 10 | Set-Content "$OutDir\\AuthorizationPolicy.json"
Write-Host "[+] Exported Entra configuration baseline to $OutDir" -ForegroundColor Green`,
  },
];
