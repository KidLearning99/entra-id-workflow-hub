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
    theory: [
      {
        heading: "What Identity Protection Is and the Problem It Solves",
        body: "Microsoft Entra ID Protection is an automated risk-detection and remediation engine that identifies compromised identities and suspicious authentication attempts before attackers can establish persistence. Traditional static Conditional Access rules—such as requiring MFA once per session or trusting corporate networks—cannot detect when an attacker replays a stolen session cookie, harvests credentials via an Adversary-in-the-Middle (AiTM) reverse proxy, or uses leaked passwords from third-party breaches. Identity Protection continuously evaluates billions of daily Microsoft sign-in signals alongside tenant-specific behavioral baselines to assign real-time and offline risk scores. When paired with risk-based Conditional Access policies, it replaces manual SOC ticket triage with automated, proportional responses such as step-up phishing-resistant MFA or mandatory self-service password rotation.",
      },
      {
        heading: "How Risk Evaluation Works Under the Hood",
        body: "Identity Protection runs two distinct evaluation pipelines: **real-time** and **offline**. During interactive or non-interactive token acquisition, the real-time pipeline scores the request in under 200 milliseconds using synchronous signals such as anonymous IP reputation, impossible/atypical network properties, and known AiTM proxy fingerprints. This score is passed directly to Conditional Access as `Sign-in risk` before an access or refresh token is issued. Separately, the offline pipeline processes telemetry asynchronously—typically within five minutes to six hours—correlating Microsoft threat intelligence, leaked credential dumps, anomalous token replay, and cross-tenant attack patterns. Offline detections elevate `User risk` or retroactive `Sign-in risk` and trigger Continuous Access Evaluation (CAE) revocation events to terminate active sessions on CAE-capable Microsoft 365 services.",
      },
      {
        heading: "Key Concepts: Sign-In Risk, User Risk, and Risk States",
        body: "Entra separates risk into two independent dimensions. **Sign-in risk** represents the probability that a specific authentication request was not authorized by the identity owner; it is scoped to a single sign-in event and remediated by completing MFA on that session. **User risk** represents the probability that the user's underlying account or credentials are compromised; it persists across sessions until remediated by a secure password change or dismissed by an administrator. Each risk level is categorized as `Low`, `Medium`, `High`, or `None` (plus `Hidden` for telemetry-only signals). Risk state tracks lifecycle transitions: `At risk` indicates active unresolved detections, `Confirmed compromised` reflects explicit admin escalation, `Remediated` means the user completed self-service MFA or password change, and `Dismissed` indicates an admin cleared the alert.",
      },
      {
        heading: "Integration with Conditional Access, CAE, SSPR, and Defender",
        body: "Legacy standalone risk policies inside the Identity Protection blade are deprecated in favor of **Conditional Access** policies using the `Sign-in risk` and `User risk` conditions. Conditional Access enables combining risk levels with `Authentication strength` (such as FIDO2 or Windows Hello for Business), `Sign-in frequency` set to `Every time`, and device compliance filters. When `User risk` reaches `High`, Conditional Access enforces `Require password change` alongside MFA, which routes the user into **Self-Service Password Reset (SSPR)**; in hybrid environments, **Entra Connect Password Writeback** and **Password Hash Sync (PHS)** are required so the new password writes back to Active Directory and clears cloud risk. **Microsoft Defender for Cloud Apps** and **Defender for Identity** also feed high-fidelity session and on-premises lateral-movement signals into Entra risk.",
      },
      {
        heading: "Licensing, Limits, and Retention",
        body: "Configuring risk-based Conditional Access policies, viewing detailed risk detections, and enabling automated self-remediation require **Microsoft Entra ID P2** (included in Microsoft 365 E5 and Enterprise Mobility + Security E5). Entra ID Free and P1 tenants receive only basic security reports and cannot enforce `Sign-in risk` or `User risk` conditions in Conditional Access. Risk detection history is retained for **90 days** in the Entra admin center and Microsoft Graph (`riskDetections` and `riskyUsers` APIs), while sign-in logs are retained for 30 days on P1/P2 unless streamed to Log Analytics or Azure Storage. Self-service password-change remediation is supported only for cloud-only users or hybrid users with SSPR and Password Writeback enabled; federated and passwordless-only accounts cannot complete password-change remediation.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A frequent misconception is that setting `Grant: Require multifactor authentication` on a `Sign-in risk` policy is sufficient without configuring `Session: Sign-in frequency = Every time`. In practice, if a user already satisfied MFA earlier in the day or an attacker stole an MFA-satisfied token via AiTM, Entra will not re-prompt unless `Every time` is enforced. Another misconception is blocking `Low` sign-in risk; `Low` detections carry higher false-positive rates from consumer VPNs and mobile carrier handoffs, so target `Medium and High` for step-up MFA and `High` for `User risk` password change. Always exclude at least two emergency break-glass accounts and non-interactive sync accounts, and run new risk policies in `Report-only` mode for 14 days before enforcement.",
      },
    ],
    examples: [
      {
        title: "6,500-Employee Global Manufacturing Firm Retiring Legacy Risk Toggles",
        situation: "A manufacturing enterprise with plants across 14 countries still used legacy Identity Protection standalone policies, which lacked Authentication Strength support and could not exclude factory-floor shared kiosks from password-change loops.",
        configuration: "1. Disabled legacy `User risk policy` and `Sign-in risk policy` toggles.\n2. Created `CA-IDP-SignInRisk-MedHigh`: All users (excluding 2 break-glass accounts and kiosk group), `Sign-in risk = Medium, High`, `Grant = Require authentication strength (Phishing-resistant MFA)`, `Session = Sign-in frequency: Every time`.\n3. Created `CA-IDP-UserRisk-High`: `User risk = High`, `Grant = Require MFA + Require password change`.\n4. Enabled `Identity Protection -> Settings -> Allow on-premises password reset to remediate user risk`.",
        result: "During a 14-day Report-only pilot, 42 legacy MFA bypass gaps on AiTM-simulated sign-ins were caught. After cutover, 91% of Medium sign-in risk prompts self-remediated via Windows Hello for Business or Authenticator without helpdesk tickets.",
      },
      {
        title: "2,200-Seat Financial Advisory Firm Protecting Passwordless FIDO2 Executives",
        situation: "Senior partners used FIDO2 security keys with passwordless sign-in and did not know their underlying Active Directory passwords. When a partner's old AD password appeared in a third-party breach dump, `Require password change` locked them out.",
        configuration: "1. Placed passwordless-only FIDO2 users into `grp-Auth-PasswordlessOnly`.\n2. Excluded `grp-Auth-PasswordlessOnly` from the standard `CA-IDP-UserRisk-High-PasswordChange` policy.\n3. Created `CA-IDP-UserRisk-High-PasswordlessBlock` targeting `grp-Auth-PasswordlessOnly` with `User risk = High` and `Grant = Block access`.\n4. Configured Sentinel alert on `AADRiskyUsers` for that group to trigger SOC verification and `Dismiss-MgRiskyUser` or AD password randomization.",
        result: "Eliminated SSPR password-change deadlocks for passwordless executives while maintaining immediate CAE session termination when `Leaked credentials` fired.",
      },
      {
        title: "1,800-User Hybrid Healthcare Network Fixing On-Premises Helpdesk Reset Loops",
        situation: "When clinicians triggered `High` user risk, the helpdesk reset their password in Active Directory Users and Computers, but Entra continued blocking M365 access as `At risk`.",
        configuration: "1. Verified Entra Connect `Password Hash Sync (PHS)` and `Password Writeback` were enabled and healthy.\n2. Enabled `SSPR = All` under `Password reset -> Properties`.\n3. Checked `Allow on-premises password reset to remediate user risk` in `Identity Protection -> Settings`.",
        result: "On-premises password resets synced via PHS within 2 minutes and automatically transitioned `RiskState` from `atRisk` to `remediated`, cutting identity-related helpdesk escalations by 64%.",
      },
    ],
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
        verify: 'Confirm the user completes sign-in without `AADSTS50055` or SSPR registration prompts, and verify `RiskState` changes to `remediated` in `Identity Protection → Risky users` or via `Get-MgRiskyUser -UserId <id>`.',
      },
      {
        issue: 'User completes MFA on a `Medium` or `High` risky sign-in, yet is not prompted again when an attacker replays the session from a new IP',
        cause: 'The Sign-in Risk Conditional Access policy lacked `Session → Sign-in frequency = Every time`, allowing Entra to honor existing MFA claims in the token or session.',
        fix: 'Edit the Sign-in Risk Conditional Access policy, open `Session`, enable `Sign-in frequency`, and select `Every time`.',
        verify: 'In `Entra Sign-in logs`, inspect the `Conditional Access` tab for the risky sign-in and confirm `Session controls` shows `Sign-in frequency: Every time` and `Authentication Details` shows a fresh MFA challenge.',
      },
      {
        issue: 'Helpdesk resets a risky hybrid user\'s password in on-premises AD, but cloud `User risk` remains `High`',
        cause: '`Allow on-premises password reset to remediate user risk` is disabled in Identity Protection settings, or Entra Connect Password Hash Sync (PHS) is failing.',
        fix: 'Enable `Identity Protection → Settings → Allow on-premises password reset to remediate user risk` and verify PHS synchronization health in Microsoft Entra Connect Health.',
        verify: 'Wait for the next 2-minute PHS cycle and confirm `RiskState` updates from `atRisk` to `remediated` under `Identity Protection → Risky users` with `RiskDetail` showing `UserChangedPasswordOnPremises`.',
      },
      {
        issue: 'Passwordless FIDO2 or federated Okta/ADFS users are stuck in an unresolvable `AADSTS50140` / password-change loop on `High` User Risk',
        cause: 'Users who do not have a cloud-manageable password or authenticate via a federated IdP without Password Writeback cannot satisfy `Grant: Require password change`.',
        fix: 'Exclude passwordless-only and federated cohorts from the `Require password change` policy and assign them a dedicated `High User Risk → Block access` policy with SOC review.',
        verify: 'Test with a pilot federated/FIDO2 account flagged in `Report-only` or test tenant and confirm `Conditional Access → What If` shows the block policy applying instead of the password-change policy.',
      },
      {
        issue: 'Risk-based Conditional Access policy fails to save or shows `Missing license` error',
        cause: 'The tenant only has Entra ID P1 or Free licenses, or the policy attempts to use `Sign-in risk` / `User risk` conditions without Entra ID P2.',
        fix: 'Verify active Entra ID P2 (or Microsoft 365 E5 / EMS E5) licenses under `Billing → Licenses` and ensure at least one P2 license is assigned in the tenant.',
        verify: 'Save the Conditional Access policy in `Report-only` mode without error and confirm `Sign-in risk` conditions appear in `Sign-in logs → Conditional Access` evaluation.',
      },
      {
        issue: 'Offline `Leaked credentials` detection fires, but the user\'s active Exchange Online session stays open for hours',
        cause: 'The user\'s client or application does not support Continuous Access Evaluation (CAE), or CAE is disabled in `Conditional Access → Session` (`Customize continuous access evaluation`).',
        fix: 'Ensure `Customize continuous access evaluation` is not set to `Disable` and verify clients use modern CAE-capable builds of Outlook, Teams, and Office.',
        verify: 'In `Sign-in logs`, check the `Basic info` tab for `Continuous access evaluation: Yes` and confirm token revocation events appear in `AuditLogs` within minutes of `User risk` becoming `High`.',
      },
      {
        issue: 'Legacy Identity Protection `User risk policy` and new Conditional Access risk policy conflict and cause double prompts',
        cause: 'Both the deprecated `Identity Protection → User risk policy` toggle and a Conditional Access `User risk` policy are enabled simultaneously.',
        fix: 'Navigate to `Protection → Identity Protection → User risk policy` and `Sign-in risk policy` and set both `Policy enforcement` toggles to `Off`.',
        verify: 'Check a subsequent risky sign-in in `Sign-in logs → Conditional Access` and confirm only the named Conditional Access policy is evaluated, with no legacy `Identity Protection` policy listed.',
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
    theory: [
      {
        heading: "What Post-Compromise Containment Solves",
        body: "When an attacker compromises an account via Adversary-in-the-Middle (AiTM) phishing, device-code phishing, or infostealer malware, simply resetting the user's password is not sufficient to evict the intruder. Modern OAuth 2.0 and OpenID Connect architectures decouple credential validation from active session tokens. An attacker holding a stolen refresh token, session cookie, or Primary Refresh Token (PRT) can continue minting fresh access tokens, reading Exchange mailboxes, exfiltrating SharePoint files, and registering secondary MFA methods even after the password changes. A structured containment playbook addresses all four persistence planes simultaneously: active session tokens, device trust objects, authentication methods, and application-level persistence such as OAuth consent grants and hidden Exchange inbox rules.",
      },
      {
        heading: "How Token Revocation and CAE Work Under the Hood",
        body: "In Microsoft Entra ID, standard access tokens are self-contained JSON Web Tokens (JWTs) valid for roughly 60 to 90 minutes, while refresh tokens and PRTs last up to 90 days on a rolling window. Calling `Revoke-MgUserSignInSession` updates the user's `refreshTokensValidFromDateTime` timestamp in Entra, which rejects any subsequent refresh-token exchange with `AADSTS50173` or `AADSTS700082`. For **Continuous Access Evaluation (CAE)**-capable resource providers—including Exchange Online, SharePoint Online, Teams, and Microsoft Graph—Entra also publishes a near-real-time critical event (`User account disabled`, `Password changed`, or `Explicit session revocation`). CAE-enabled services check these push events and reject still-unexpired access tokens within minutes instead of waiting for the 60-minute lifetime to expire.",
      },
      {
        heading: "Key Concepts: PRTs, Refresh Tokens, and Persistence Anchors",
        body: "A **Primary Refresh Token (PRT)** is a specialized device-bound credential issued to Windows, macOS, iOS, or Android devices that are Entra joined, hybrid joined, or Entra registered. If an attacker tricks a user into registering a rogue device or steals a PRT using tools like `ROADtools`, the attacker holds a long-lived cryptographic assertion that satisfies device-based Conditional Access claims. **Persistence anchors** refer to any configuration change made by the attacker during the dwell window: newly enrolled Authenticator apps, FIDO2 keys, or SMS numbers (`authenticationMethods`), user-consented third-party apps (`oauth2PermissionGrants`), and Exchange Online MAPI inbox rules or forwarding addresses that survive password resets.",
      },
      {
        heading: "Interaction with Identity Protection, Defender, and 3rd-Party SaaS",
        body: "Clicking **Confirm user compromised** (`Confirm-MgRiskyUserCompromised`) sets the user's Identity Protection `User risk` to `High` and `RiskState` to `confirmedCompromised`, which immediately triggers Conditional Access `High User Risk` policies and fires a CAE risk-elevation event. **Microsoft Defender for Office 365** and **Defender for Cloud Apps** use this signal to correlate suspicious mail-forwarding rules and OAuth app consent anomalies. However, third-party SAML or OIDC SaaS applications (such as Salesforce, ServiceNow, or AWS IAM Identity Center) maintain independent local session cookies after Entra issues the initial assertion; CAE does not revoke those downstream application sessions, so administrators must terminate sessions directly inside external SaaS consoles.",
      },
      {
        heading: "Containment Timing, Limits, and Roles",
        body: "Executing full containment requires **Security Administrator** (to confirm risk and block sign-in) and **Authentication Administrator** or **Privileged Authentication Administrator** (to delete MFA methods for standard users or privileged roles, respectively). Exchange Online rule inspection requires the **Exchange Administrator** role. While `AccountEnabled = $false` and `Revoke-MgUserSignInSession` propagate across Entra endpoints within seconds, CAE token rejection in Exchange Online and SharePoint typically completes within **one to three minutes** (up to 15 minutes in rare propagation delays). Non-CAE applications and legacy protocols honor token revocation only when the current access token expires, making immediate account disablement and device-object disabling critical.",
      },
      {
        heading: "Common Misconceptions and Containment Sequencing",
        body: "The most common incident-response mistake is resetting the password first while leaving the account enabled and skipping MFA-method auditing. If an attacker registered their own Microsoft Authenticator app during the initial compromise, they can pass MFA and trigger SSPR or re-authenticate right after the helpdesk shares the new password. Another misconception is assuming deleting a suspicious device is safer than disabling it; disabling the device preserves forensic `deviceId` and `approximateLastSignInDateTime` telemetry while immediately breaking PRT issuance. Always follow a strict sequence: disable sign-in, revoke sessions and confirm compromised, audit and purge rogue MFA/devices/OAuth grants/inbox rules, rotate the password, and re-onboard via a live-verified Temporary Access Pass (TAP).",
      },
    ],
    examples: [
      {
        title: "3,400-Seat Healthcare System Containing an AiTM Executive Phishing Incident",
        situation: "A hospital VP clicked an Evilginx AiTM phishing link; the attacker captured the session cookie, enrolled a second Microsoft Authenticator app, and created an Exchange rule moving replies to RSS Feeds.",
        configuration: "1. Ran `Update-MgUser -AccountEnabled:$false`, `Revoke-MgUserSignInSession`, and `Confirm-MgRiskyUserCompromised`.\n2. Audited `Get-MgUserAuthenticationMethod` and deleted the attacker's newly added Authenticator registration.\n3. Ran `Get-InboxRule -Mailbox vp@hospital.org -IncludeHidden` and removed the hidden MAPI rule.\n4. Rotated password, issued a 1-hour single-use TAP, and re-enabled the account.",
        result: "CAE terminated the attacker's OWA and Graph sessions within 90 seconds, preventing wire-fraud emails from leaving the tenant and preserving full audit logs.",
      },
      {
        title: "1,100-User SaaS Company Evicting a Rogue ROADtools PRT Device",
        situation: "An attacker used stolen credentials and a fatigued MFA push to register a new `Microsoft Entra registered` Linux device and mint a PRT for persistent SharePoint access.",
        configuration: "1. Disabled the account and revoked refresh tokens.\n2. Inspected `Get-MgUserRegisteredDevice` and disabled the unfamiliar `Entra registered` device object (`AccountEnabled = $false`).\n3. Checked `Get-MgUserOauth2PermissionGrant` and removed a newly consented `Mail.Read` third-party app.",
        result: "Subsequent PRT renewal attempts failed immediately with `AADSTS700003` (device disabled), cutting off automated SharePoint file enumeration.",
      },
      {
        title: "5,000-User Logistics Enterprise Closing External SAML SaaS Cookie Gaps",
        situation: "After containing a compromised finance analyst in Entra, the SOC noticed continued API exports inside the company's SAML-federated ERP and Slack workspaces.",
        configuration: "1. Executed standard Entra containment (`AccountEnabled = $false`, `Revoke-MgUserSignInSession`, `Confirm-MgRiskyUserCompromised`).\n2. Called the ERP admin API and Slack Enterprise Grid session-revocation endpoint to kill local SAML-issued cookies.\n3. Reduced SAML session lifetime in the ERP from 30 days to 8 hours.",
        result: "Stopped unauthorized ERP data exports within 4 minutes and eliminated the 30-day post-revocation cookie window across tier-1 SaaS apps.",
      },
    ],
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
          text: 'Execute the one-click containment script in the Automation & Code tab immediately upon confirming unauthorized external sign-in activity.',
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
        verify: 'Run `Get-MgUserAuthenticationMethod -UserId <UPN>` and `Get-MgUserRegisteredDevice -UserId <UPN>` to confirm only legitimate methods/devices remain enabled, and verify no new successful sign-ins appear in `SigninLogs`.',
      },
      {
        issue: 'Attacker continues sending or reading email via Outlook Web/API for 30+ minutes after `Revoke-MgUserSignInSession`',
        cause: 'The attacker is using a non-CAE client or cached access token, or `AccountEnabled` was left `$true` while waiting for token expiry.',
        fix: 'Immediately set `Update-MgUser -UserId <id> -AccountEnabled:$false` and run `Confirm-MgRiskyUserCompromised -UserIds @(<id>)` to force CAE critical event evaluation.',
        verify: 'Check `Sign-in logs` for `AADSTS50057` (account disabled) and confirm `AuditLogs` shows `Disable account` and `Confirm user compromised` completed.',
      },
      {
        issue: '`Remove-MgUserAuthenticationMethod` fails with `403 Forbidden` when purging an attacker\'s MFA method on a compromised admin',
        cause: 'Standard `Authentication Administrator` cannot modify authentication methods of privileged directory role holders.',
        fix: 'Elevate to `Privileged Authentication Administrator` via PIM before deleting MFA methods on any user holding Entra directory roles.',
        verify: 'Re-run `Get-MgUserAuthenticationMethod -UserId <UPN>` and confirm the rogue method ID is no longer returned.',
      },
      {
        issue: 'Suspicious external email forwarding persists even though Outlook Web shows zero Inbox Rules',
        cause: 'The attacker created a corrupted/hidden MAPI rule (`PR_RULE_MSG_NAME`) or configured mailbox-level `ForwardingSmtpAddress` via PowerShell.',
        fix: 'Connect to Exchange Online PowerShell and run `Get-InboxRule -Mailbox <UPN> -IncludeHidden` plus `Get-Mailbox <UPN> | Select ForwardingSmtpAddress,DeliverToMailboxAndForward`, then remove unauthorized entries.',
        verify: 'Re-run `Get-InboxRule -Mailbox <UPN> -IncludeHidden` and `Get-Mailbox <UPN>` to confirm zero hidden rules and `ForwardingSmtpAddress` is `$null`.',
      },
      {
        issue: 'Attacker re-accesses SharePoint/OneDrive files via a third-party app after password reset and session revocation',
        cause: 'During the breach window, the user or attacker consented to an OAuth application (`Mail.ReadWrite` or `Files.Read.All`), which holds its own app-delegated refresh token.',
        fix: 'Query `Get-MgUserOauth2PermissionGrant -UserId <id>` and delete unauthorized consent grants using `Remove-MgOauth2PermissionGrant -OAuth2PermissionGrantId <grantId>`.',
        verify: 'Run `Get-MgUserOauth2PermissionGrant -UserId <id>` to confirm the malicious `ClientId` grant is removed and check `AuditLogs` for `Remove OAuth2PermissionGrant`.',
      },
      {
        issue: 'Containment script fails to disable a hybrid-synced user or re-enables them after 30 minutes',
        cause: 'In hybrid environments, `AccountEnabled` can be overwritten or conflict with on-premises Active Directory attributes if AD is not also disabled.',
        fix: 'Disable the user account in on-premises Active Directory (`Disable-ADAccount`) alongside `Update-MgUser -AccountEnabled:$false`, and trigger a delta sync.',
        verify: 'Confirm `AccountEnabled` remains `$false` in Entra after the next Entra Connect sync cycle and `Get-ADUser` shows `Enabled : False`.',
      },
      {
        issue: 'User cannot sign in to 3rd-party SAML apps after remediation, or attacker remains active in Salesforce/Slack',
        cause: 'External SAML/OIDC apps maintain independent local session cookies and do not subscribe to Entra CAE revocation events.',
        fix: 'Revoke the user\'s active session directly inside each critical third-party SaaS admin console (Salesforce, AWS, Slack, ServiceNow) during containment.',
        verify: 'Confirm in the third-party SaaS audit log that the user\'s session was terminated and a fresh Entra SAML assertion is required to re-enter.',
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
    theory: [
      {
        heading: "What False-Positive Tuning and Workload Risk Solve",
        body: "Deploying risk-based Conditional Access without network baselining often floods users with step-up MFA prompts and overwhelms SOC analysts with false `Atypical travel` and `Unfamiliar sign-in properties` alerts. Modern enterprises route traffic through split-tunnel VPNs, Secure Access Service Edge (SASE) cloud proxies, and mobile carrier NATs that change a user's apparent IP geolocation within seconds. Simultaneously, non-human workload identities—such as service principals and managed identities used in CI/CD pipelines—face credential-stuffing and leaked-secret risks that traditional user-focused rules miss. Tuning Identity Protection aligns Microsoft's machine-learning baselines with your organization's real egress topology while extending risk-based protection to service principals.",
      },
      {
        heading: "How Trusted Named Locations and ML Feedback Work",
        body: "When you configure an IP-range Named Location in Conditional Access and check **Mark as trusted location**, Entra signals to Identity Protection's ML pipeline that those CIDR blocks belong to your enterprise. While trusted locations should never bypass MFA, marking dedicated egress ranges suppresses false `Unfamiliar sign-in properties` and `Atypical travel` detections when users roam between branch offices and corporate VPNs. Additionally, selecting **Confirm safe** on verified benign sign-ins in the `Risky sign-ins` blade feeds supervised positive feedback into your tenant's ML model, whereas **Dismiss user risk** merely clears the state without training the classifier. For workload identities, Entra evaluates offline threat intelligence, anomalous token-issuance patterns, and credential-addition events on service principals.",
      },
      {
        heading: "Key Concepts: Dedicated vs. Shared Egress and Workload Identity Risk",
        body: "**Dedicated egress IPs** are static IPv4 or IPv6 CIDR blocks contractually assigned 1:1 to your tenant by your ISP or SASE provider (such as Zscaler Dedicated IP, Netskope, or Prisma Access). **Shared egress pools** are multi-tenant proxy IPs used by thousands of unrelated organizations; marking shared pools or consumer relays like Apple iCloud Private Relay as trusted introduces severe risk because an attacker using the same proxy inherits your trusted network signal. **Workload identity risk** tracks non-human `ServicePrincipal` objects (`AADRiskyServicePrincipals`), surfacing detections such as `Leaked credentials`, `Suspicious sign-in`, and `Anomalous token` for app registrations.",
      },
      {
        heading: "Interaction with Conditional Access, Report-Only Mode, and Sentinel",
        body: "Before enforcing `Sign-in risk` policies globally, running policies in **Report-only** mode for 14 days generates `ConditionalAccess` evaluation telemetry in `SigninLogs` without impacting users. Analyzing `SigninLogs` in Microsoft Sentinel or Log Analytics by grouping `RiskLevelDuringSignIn` against `IPAddress` and `AutonomousSystemNumber` quickly reveals unmapped branch NATs or SASE points of presence where dozens of distinct users trigger identical risk events. For workload identities, Conditional Access supports targeting `Workload identities` (single-tenant service principals) with `Service principal risk` conditions (`High`, `Medium`, `Low`) to automatically `Block access` when a CI/CD secret leaks.",
      },
      {
        heading: "Licensing, Limits, and Scope",
        body: "User and sign-in risk tuning is included with **Microsoft Entra ID P2**. However, **Risky workload identities** and Conditional Access policies targeting `Workload identities` require the separate **Microsoft Entra Workload ID Premium** add-on license (per workload identity). Conditional Access supports up to **195 Named Locations** per tenant, and IP-range locations accept both IPv4 and IPv6 CIDRs (single IPs must use `/32` or `/128`, and Entra does not allow private RFC 1918 ranges to be marked as trusted unless they are public routable egress IPs). Workload identity Conditional Access currently supports only single-tenant service principals in your home tenant, not multi-tenant apps or managed identities.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A dangerous misconception is creating a Conditional Access exclusion for `Trusted Named Locations` to skip MFA on corporate networks; attackers who compromise a single endpoint or VPN session can then pivot without MFA. Keep MFA enforced everywhere and use `Mark as trusted location` strictly to improve Identity Protection signal fidelity. Another misconception is using `Dismiss risk` for recurring red-team or travel false positives; always use `Confirm safe` on verified sign-ins so the model adapts. Finally, audit `SigninLogs` monthly for new SASE regional egress CIDRs and enforce `Service principal risk = High -> Block access` for all non-managed-identity app registrations.",
      },
    ],
    examples: [
      {
        title: "8,000-User Enterprise Migrating from On-Prem VPN to Zscaler SASE",
        situation: "After rolling out Zscaler Internet Access, 300+ remote employees triggered `Atypical travel` and `Anonymous IP address` prompts daily when traffic hopped between regional Zscaler data centers.",
        configuration: "1. Obtained the organization's dedicated Zscaler static egress IPv4/IPv6 CIDR list.\n2. Created `NL-Trusted-Corporate-And-Zscaler-Dedicated` in `Named locations` with `Mark as trusted location = Yes`.\n3. Ran `SigninLogs` KQL to verify zero shared consumer/public Zscaler IPs were included.\n4. Marked verified pilot false positives as `Confirm safe`.",
        result: "False-positive `Sign-in risk` prompts dropped by 88% within 10 days while preserving detection on residential proxies and Tor exit nodes.",
      },
      {
        title: "900-Developer SaaS Company Blocking Leaked GitHub Action Service Principal Secrets",
        situation: "A developer accidentally committed a `CLIENT_SECRET` for an Azure deployment service principal to a public repository, and Entra flagged the SPN in `Risky workload identities`.",
        configuration: "1. Licensed **Entra Workload ID Premium** for production app registrations.\n2. Created `CA-WLI-Block-HighRisk-SPN`: Target = `All owned service principals` (excluding break-glass automation SPN), Condition = `Service principal risk = High`, Grant = `Block access`.\n3. Migrated the GitHub Action from client secrets to OIDC Workload Identity Federation.",
        result: "Automated `Block access` stopped external token acquisition within minutes of the `Leaked credentials` detection, and OIDC federation eliminated static secrets.",
      },
      {
        title: "3,000-Seat Consulting Firm Fixing iOS Safari iCloud Private Relay Prompts",
        situation: "Consultants using Safari on iOS 17/18 with iCloud+ triggered `Anonymous IP address` step-up MFA every time they opened SharePoint links.",
        configuration: "1. Confirmed via `SigninLogs` that `IPAddress` ASN belonged to Apple/Cloudflare Private Relay egress.\n2. Left iCloud Private Relay IPs untrusted (never trust shared relay pools).\n3. Configured Intune app-protection and Safari/Edge links to open M365 URLs in Microsoft Edge Mobile with Entra SSO broker.",
        result: "Eliminated Safari relay false positives for managed iOS devices without weakening `Anonymous IP address` protection for unmanaged browsers.",
      },
    ],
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
          text: 'Run `IDP-01` Sign-In Risk policies in `Report-only` for 14 days and execute the KQL query in the Troubleshooting & KQL tab to discover unmapped regional branch or SASE egress IPs generating false `Atypical travel` spikes.',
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
        verify: 'Check `Sign-in logs` for the user\'s subsequent iOS authentication and confirm `Client app` / `UserAgent` shows Microsoft Edge or brokered app with `RiskLevelDuringSignIn = none`.',
      },
      {
        issue: 'Adding a SASE or corporate IP range to Named Locations fails with `Invalid IP range` or `RFC 1918` error',
        cause: 'Entra Named Locations only accept public routable IPv4/IPv6 CIDR blocks (e.g., `/24`, `/32`) and reject private RFC 1918 addresses (`10.0.0.0/8`, `192.168.0.0/16`).',
        fix: 'Obtain the public NAT egress CIDR blocks from your firewall or SASE provider and enter them in valid CIDR notation (append `/32` for single IPv4 hosts).',
        verify: 'Save the Named Location without validation errors and confirm `IsTrusted = true` via `Get-MgIdentityConditionalAccessNamedLocation`.',
      },
      {
        issue: 'False `Atypical travel` alerts continue for the same user even after clicking `Dismiss user risk` repeatedly',
        cause: '`Dismiss user risk` clears the current risk state but does not send positive supervised feedback to the Identity Protection ML model.',
        fix: 'Open `Identity Protection → Risky sign-ins`, select the verified legitimate sign-in event, and click `Confirm safe` instead of `Dismiss`.',
        verify: 'Confirm `RiskState` in `Risky sign-ins` updates to `confirmedSafe` and monitor the user\'s subsequent sign-ins from that network over the next 7 days.',
      },
      {
        issue: '`Service principal risk` condition is greyed out or unavailable when creating a Workload Identity Conditional Access policy',
        cause: 'The tenant does not have active **Microsoft Entra Workload ID Premium** licenses assigned or enabled.',
        fix: 'Purchase or assign **Entra Workload ID Premium** licenses in the Microsoft 365 admin center, then target `Workload identities` in Conditional Access.',
        verify: 'Create a `Report-only` Conditional Access policy scoped to `Workload identities` and confirm `Service principal risk` levels (`High`, `Medium`, `Low`) can be selected and saved.',
      },
      {
        issue: 'Marking a SASE provider\'s IP range as `Trusted` caused external attacker traffic to stop triggering `Unfamiliar sign-in properties`',
        cause: 'A multi-tenant shared SASE proxy pool was mistakenly marked as `Mark as trusted location`, allowing any customer on that SASE cloud to inherit trusted status.',
        fix: 'Immediately uncheck `Mark as trusted location` on shared SASE ranges and only mark IPv4/IPv6 CIDRs contractually dedicated 1:1 to your enterprise.',
        verify: 'Run `Get-MgIdentityConditionalAccessNamedLocation` and confirm `IsTrusted` is `$false` for any shared proxy range and `$true` only for dedicated corporate/SASE CIDRs.',
      },
      {
        issue: 'Entra Connect or Azure AD App Proxy servers trigger `Atypical travel` or `Sign-in risk` alerts',
        cause: 'Hybrid infrastructure egress IPs were not added to Trusted Named Locations, or non-interactive sync accounts were not excluded from user-targeted risk policies.',
        fix: 'Add the datacenter public egress IPs to a Trusted Named Location and exclude dedicated hybrid sync service accounts from interactive Sign-in Risk policies.',
        verify: 'Check `SigninLogs` for the sync/connector account over 48 hours and confirm zero `RiskLevelDuringSignIn` blocks or step-up prompts.',
      },
      {
        issue: 'Workload Identity Conditional Access policy fails to block a Managed Identity flagged as risky',
        cause: 'Conditional Access for Workload Identities currently applies only to single-tenant **Service Principals** (app registrations) and does not evaluate Managed Identities.',
        fix: 'Use `Get-MgRiskyServicePrincipal` and Sentinel alerts to monitor Managed Identities, and restrict Managed Identity permissions via least-privilege Azure RBAC.',
        verify: 'Confirm in `Conditional Access → Policies` that the workload policy targets `Selected service principals` or `All owned service principals` and test with a test app registration.',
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
    theory: [
      {
        heading: "What Privileged Identity Management Solves",
        body: "Standing administrative privileges represent one of the highest-impact lateral movement risks in Microsoft Entra ID. When an engineer holds a permanent `Active` role such as `Global Administrator`, `Privileged Role Administrator`, or `Exchange Administrator`, any phished session cookie, stolen Primary Refresh Token (PRT), or compromised workstation immediately grants full control over the tenant's identity or messaging plane. **Microsoft Entra Privileged Identity Management (PIM)** enforces **Zero Standing Privileges (ZSP)** by converting permanent role assignments into time-bound `Eligible` assignments. Administrators operate with standard user permissions during routine work and elevate into privileged roles Just-In-Time (JIT) for a bounded duration—typically two to eight hours—only after passing strong authentication, justification, and optional peer approval.",
      },
      {
        heading: "How JIT Activation and Auth Contexts Work Under the Hood",
        body: "When an eligible user requests role activation in PIM, Entra evaluates the role's `RoleManagementPolicy` rules: maximum duration, ticket/justification requirements, approval workflow, and authentication enforcement. Historically, PIM offered a legacy `Require Azure MFA on activation` checkbox, which merely checked whether the user's current session token already contained an `mfa` claim—allowing an attacker with a morning MFA session to activate Tier-0 roles without re-authenticating. Binding PIM activation to a **Conditional Access Authentication Context** (e.g., `c1`) solves this by issuing an `acrs` claim challenge to Conditional Access at the exact moment of activation. Conditional Access then evaluates `Authentication strength` (FIDO2 or Windows Hello) and device compliance before PIM issues the `Activated` role assignment schedule.",
      },
      {
        heading: "Key Concepts: Eligible vs. Active, Schedules, and Approvals",
        body: "PIM separates assignments into **Eligible** (latent capability requiring activation) and **Active** (immediately effective in the user's `wids` token claim). Assignments can be **Time-bound** (e.g., 180 or 365 days, after which eligibility expires unless renewed by an Access Review) or **Permanent** (which should be disabled for Tier-0 roles). Role settings also distinguish **Assignment** rules (who can become eligible/active) from **Activation** rules (what happens when elevating). For Tier-0 roles, requiring `>= 2` designated approvers prevents single-person bottlenecks while ensuring **separation of duties**, because Entra PIM strictly blocks an eligible administrator from approving their own activation request.",
      },
      {
        heading: "Interaction with Conditional Access, M365 Workloads, and PowerShell",
        body: "Once PIM activates an Entra directory role, Entra updates the directory role membership immediately, but downstream Microsoft 365 workloads—including **Exchange Online**, **SharePoint Online**, and **Microsoft Intune**—cache RBAC role memberships and typically take **3 to 8 minutes** to recognize the new privilege. Furthermore, existing browser tabs and PowerShell/CLI sessions hold access tokens minted before activation, which lack the updated `wids` (well-known role ID) claim. Administrators must open a fresh InPrivate browser session or run `Disconnect-MgGraph; Connect-MgGraph` to acquire a token reflecting the elevated role. Conditional Access `Authentication Context` policies must also exclude emergency break-glass accounts to avoid circular lockouts.",
      },
      {
        heading: "Licensing, Limits, and Audit Retention",
        body: "Entra PIM for Microsoft Entra roles, PIM for Groups, and Access Reviews require **Microsoft Entra ID P2** (or Microsoft 365 E5 / EMS E5) for every eligible, active, and approving user. Maximum activation duration per elevation can be configured up to **24 hours**, though Microsoft security baselines recommend **2 to 4 hours** for Tier-0 roles and **4 to 8 hours** for Tier-1 workload roles. A tenant supports up to **25 Authentication Contexts** (`c1` through `c25`). PIM activation, approval, and role-change events are recorded in Entra `AuditLogs` under `LoggedByService == \"PIM\"` with a default 30-day retention unless streamed to Log Analytics or Sentinel.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A common misconception is assigning only one approver to a Tier-0 role; if that single approver is on leave or requires elevation themselves, nobody can approve their own request, causing an operational deadlock. Always configure a group of at least two to three security or peer approvers. Another misconception is putting break-glass emergency accounts inside PIM; break-glass accounts must remain **permanently Active** outside PIM so an outage in PIM's approval or Conditional Access pipeline cannot prevent emergency recovery. Finally, prefer **Conditional Access Authentication Context** over PIM's built-in `Azure MFA` radio button so every elevation requires hardware phishing-resistant MFA and a compliant Privileged Access Workstation (PAW).",
      },
    ],
    examples: [
      {
        title: "4,500-Seat Healthcare Network Enforcing FIDO2 PAW Elevation for Tier-0 Admins",
        situation: "Twelve IT architects held permanent `Global Administrator` and `Privileged Role Administrator` assignments, violating cyber-insurance Zero Standing Privilege requirements.",
        configuration: "1. Created Authentication Context `c1` (`PIM-Tier0-FIDO2-PAW`) and bound it to a Conditional Access policy requiring `Phishing-resistant MFA` + `Compliant device` (excluding 2 break-glass accounts).\n2. Edited `Global Administrator`, `Privileged Role Administrator`, and `Conditional Access Administrator` PIM settings: Max duration = `4 hours`, On activation = `c1`, Require justification + ticket, Require approval = `secops-approvers` (4 members).\n3. Converted all 12 admins from `Active` to `Eligible` (180-day expiry).",
        result: "Reduced standing `Global Administrator` count from 14 to 2 (break-glass only). Quarterly access reviews automatically pruned 3 inactive contractor eligibilities.",
      },
      {
        title: "2,000-User Financial Services Firm Replacing Legacy PIM Azure MFA",
        situation: "Red-team testing showed an engineer's morning Authenticator Push claim allowed immediate `Exchange Administrator` PIM activation without a fresh MFA prompt.",
        configuration: "1. Replaced `On activation, require: Azure MFA` with `Conditional Access authentication context: c1`.\n2. Configured the `c1` Conditional Access policy with `Require authentication strength = Phishing-resistant MFA` (FIDO2/WHfB).\n3. Kept `Activation maximum duration = 4 hours` and enabled activation email alerts to the SOC.",
        result: "During follow-up testing, hijacked browser tokens without a physical FIDO2 tap were blocked at the PIM activation gate.",
      },
      {
        title: "1,400-Seat SaaS Company Fixing Automation Breakage After Removing Standing Roles",
        situation: "Converting all `Application Administrator` assignments to PIM Eligible broke a nightly CI/CD script that relied on a human engineer's credentials.",
        configuration: "1. Audited `AuditLogs` to identify the automation script's identity.\n2. Migrated the script to a dedicated **Service Principal** with scoped Graph `Application.ReadWrite.OwnedBy` permissions.\n3. Kept human engineers `Eligible` in PIM while leaving the scoped non-human SPN outside human PIM.",
        result: "Restored nightly deployments with least-privilege app permissions and zero standing human directory roles.",
      },
    ],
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
        verify: 'In the fresh InPrivate session, verify the Exchange/Intune admin blade loads without `Access Denied`, and confirm `PIM → My roles → Active assignments` shows the role active.',
      },
      {
        issue: 'Engineer activates `Global Administrator` in PIM, but `Connect-MgGraph` or `az` CLI still fails with `Insufficient privileges`',
        cause: 'The existing PowerShell or CLI session holds a cached access token minted prior to PIM activation, which lacks the elevated `wids` role claim.',
        fix: 'Run `Disconnect-MgGraph` and `Connect-MgGraph -Scopes "..."` (or `az login --tenant <id>`) after PIM activation completes to mint a fresh token.',
        verify: 'Decode the new token or run `(Get-MgContext).Scopes` / `Get-MgUser -Top 1` to confirm the elevated Graph call succeeds.',
      },
      {
        issue: 'PIM activation fails immediately with `AADSTS50076` or `Your sign-in was successful but does not meet the criteria` when Auth Context `c1` is enabled',
        cause: 'The admin signed in with a non-FIDO2 method (e.g., Authenticator Push) or an unmanaged device that fails the Conditional Access policy bound to Authentication Context `c1`.',
        fix: 'Have the admin re-authenticate using a registered FIDO2 security key or Windows Hello for Business from a compliant PAW, or verify `c1` CA policy exclusions.',
        verify: 'Check `Sign-in logs` for the PIM activation request and confirm `Authentication Context: c1` shows `Conditional Access: Success` with `Phishing-resistant MFA`.',
      },
      {
        issue: 'Activation request sits in `Pending approval` with nobody able to approve because the requester is the only listed approver',
        cause: 'Entra PIM strictly prohibits self-approval; if only one approver is configured and they request activation, no one can approve.',
        fix: 'Have a `Privileged Role Administrator` edit the role settings in `PIM → Microsoft Entra roles → Settings` and add at least 2–3 peer approvers or an approver security group.',
        verify: 'Confirm a second approver sees the request under `PIM → Approve requests` and successfully approves the elevation.',
      },
      {
        issue: 'Authentication Context `c1` does not appear in the `On activation, require` dropdown inside PIM Role Settings',
        cause: 'The Authentication Context was created in Conditional Access without checking the `Publish to apps` checkbox.',
        fix: 'Go to `Conditional Access → Authentication contexts`, open `c1`, check `Publish to apps`, and save.',
        verify: 'Refresh `PIM → Microsoft Entra roles → Settings → [Role] → Edit → Activation` and confirm `c1` appears in the Conditional Access authentication context dropdown.',
      },
      {
        issue: 'Admin receives `There are no eligible assignments` or `Role assignment failed` when onboarding a user via Graph API',
        cause: 'The caller lacks `RoleManagement.ReadWrite.Directory` scope or `Privileged Role Administrator` role, or the `ScheduleInfo.Expiration` format violates ISO-8601 duration rules.',
        fix: 'Ensure the caller has `Privileged Role Administrator` active and pass valid ISO-8601 duration (e.g., `P365D`) in `New-MgRoleManagementDirectoryRoleEligibilityScheduleRequest`.',
        verify: "Run `Get-MgRoleManagementDirectoryRoleEligibilityScheduleInstance -Filter \"principalId eq '<id>'\"` and confirm the new `Eligible` assignment is returned.",
      },
      {
        issue: 'Break-glass Global Admin account gets prompted for PIM activation or blocked by `c1` Auth Context during an outage',
        cause: 'The break-glass account was mistakenly converted to `Eligible` in PIM or was not excluded from the `c1` Conditional Access policy.',
        fix: 'Keep both break-glass accounts permanently `Active` outside PIM and exclude their break-glass group from all Conditional Access policies including `c1`.',
        verify: 'Run `Get-MgRoleManagementDirectoryRoleAssignmentScheduleInstance` to confirm both break-glass accounts show `AssignmentType = Assigned` with no `EndDateTime`, and verify exclusion in `Conditional Access → What If`.',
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
    theory: [
      {
        heading: "What PIM for Groups Is and the Problem It Solves",
        body: "Managing individual Just-In-Time (JIT) assignments across dozens of Entra directory roles, Azure subscription RBAC scopes, and Intune permissions creates significant operational friction when an engineer needs three or four roles simultaneously to resolve an incident. **PIM for Groups** solves this by decoupling role assignment from human membership: you assign permissions permanently (`Active`) to an empty security group, onboard that group into PIM, and grant engineers `Eligible` membership in the group. With a single activation click, the engineer gains temporary membership and inherits every attached Entra role, Azure RBAC role, or SaaS app assignment. The same mechanism also eliminates permanent Conditional Access exclusion groups by turning exceptions into 2-hour auto-expiring JIT memberships.",
      },
      {
        heading: "How Group-Based JIT and Transitive Expansion Work",
        body: "When a group is onboarded into PIM via `Discover groups`, Microsoft Entra governs two distinct access paths: **Member** and **Owner**, each with independent activation duration, MFA/Auth Context, justification, and approval settings. At rest, the group has zero direct active members. When an eligible user activates their `Member` role, Entra's PIM engine adds the user to the group's membership list for the configured duration and schedules an automatic removal job. For **role-assignable groups** (`isAssignableToRole = true`), Entra's directory-role pipeline performs transitive group-to-role expansion—typically within **30 to 90 seconds**—so the attached Entra directory roles appear in the user's `wids` claims on subsequent token refreshes.",
      },
      {
        heading: "Key Concepts: Role-Assignable vs. Standard Security Groups",
        body: "Entra ID enforces a strict distinction between **role-assignable groups** (`isAssignableToRole = true`) and **standard security groups**. Only role-assignable groups can hold Entra directory roles (`Exchange Administrator`, `Teams Administrator`), and they benefit from built-in tamper protection: standard Helpdesk or Groups Administrators cannot reset passwords or modify membership of a role-assignable group. However, Entra limits each tenant to **500 role-assignable groups**, and `isAssignableToRole` can only be set at group creation time (it is immutable afterward). PIM for Groups works with any cloud security group or Microsoft 365 group, but **not** dynamic groups, groups synced from on-premises AD, or groups inside a Restricted Management Administrative Unit. Standard security groups—which do not count against the 500-group quota—can still be onboarded into PIM for Groups for **Azure RBAC**, **Intune scope tags**, **enterprise app access**, and **Entra Cloud Sync Group Writeback** to on-premises Active Directory.",
      },
      {
        heading: "Interaction with Conditional Access, Hybrid AD, and Access Reviews",
        body: "Pairing PIM for Groups with **Conditional Access** enables zero-standing exception management: a Conditional Access policy excludes an empty group such as `PAG-CA-TempBypass-2Hr`, and users requiring a temporary bypass (for example, traveling to a blocked country or testing a legacy app) request 2-hour `Eligible` activation approved by SecOps. Note that when the 2-hour membership expires, already-issued access tokens remain valid until refresh or **Continuous Access Evaluation (CAE)** revocation, so sensitive apps should use CAE or short `Sign-in frequency`. In hybrid environments, enabling **Group Writeback v2** via Entra Cloud Sync on a PIM-managed security group propagates JIT membership into on-premises Active Directory groups and removes it automatically upon expiration.",
      },
      {
        heading: "Licensing, Limits, and Token Refresh Timing",
        body: "PIM for Groups requires **Microsoft Entra ID P2** (or Microsoft 365 E5 / EMS E5) for all eligible, active, and approving users. Key platform limits include a maximum of **500 role-assignable groups** per tenant and the fact that **nested groups** are not supported for Entra directory role assignments (users must be direct eligible members of the PIM group). Activation propagation takes **30 to 90 seconds** for Entra directory roles and up to **5 to 10 minutes** for Azure RBAC or Conditional Access group-exclusion evaluation due to token caching. One known catch for bundles: if `Exchange Administrator` reaches people through a group instead of directly, they can't open **Rules**, **Organization** or **Public Folders** in the new Exchange admin center, so give that role directly if those pages are needed. Maximum activation duration can be set up to 24 hours, though 2 hours is recommended for CA bypass groups and 4 hours for admin bundles.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A frequent misconception is assuming you need `isAssignableToRole = true` for every PIM-managed group; reserving role-assignable groups strictly for Entra directory roles and Conditional Access exclusion groups preserves your 500-group quota while using standard security groups for Azure RBAC and Intune. Another common oversight is hardening only the `Member` role settings inside PIM for Groups while leaving `Owner` settings at defaults; always lock down **both** `Member` and `Owner` settings so an attacker cannot elevate to `Owner` and add unauthorized members. Finally, never leave standing `Active` members inside a Conditional Access exclusion group—audit `Get-MgIdentityGovernancePrivilegedAccessGroupAssignmentScheduleInstance` weekly.",
      },
    ],
    examples: [
      {
        title: "5,500-Seat Retail Enterprise Bundling Messaging & Collaboration Admin Roles",
        situation: "Collaboration engineers needed `Exchange Administrator`, `Teams Administrator`, and `SharePoint Administrator` during incident bridges, requiring three separate PIM activations and three FIDO2 taps.",
        configuration: "1. Created empty role-assignable group `PAG-CollabOps-JIT` (`isAssignableToRole = true`).\n2. Assigned `Exchange Administrator`, `Teams Administrator`, and `SharePoint Administrator` permanently `Active` to `PAG-CollabOps-JIT`.\n3. Onboarded the group into `PIM → Groups` and assigned 8 engineers as `Eligible Members` (4-hour max, Auth Context `c1`, ticket required).",
        result: "Cut incident-response elevation time from 6 minutes to 1 single FIDO2-verified activation while keeping zero standing individual role assignments.",
      },
      {
        title: "2,800-User Engineering Firm Replacing Permanent CA Exclusion Groups",
        situation: "Over 45 developers sat permanently in `CA-Exclude-LegacyAuth` and `CA-Exclude-CountryBlock`, creating an unmonitored bypass backdoor.",
        configuration: "1. Created empty role-assignable group `PAG-CA-TempBypass-2Hr` and replaced old static exclusions with this group.\n2. Onboarded into `PIM → Groups` with `Member` max duration = `2 hours`, `Require approval = Yes` (SecOps team), and `Require justification = Yes`.\n3. Removed all 45 standing members and granted `Eligible` status only to vetted on-call staff.",
        result: "Reduced standing Conditional Access exceptions from 45 users to zero at rest, with every temporary bypass logged in `AuditLogs` with ticket IDs.",
      },
      {
        title: "3,200-Seat Healthcare Organization Implementing Hybrid On-Premises AD JIT",
        situation: "Server administrators needed temporary membership in an on-premises Active Directory `Tier1-Server-Admins` group without standing AD privilege.",
        configuration: "1. Created a standard cloud security group `PAG-OnPrem-ServerAdmins-JIT` and onboarded it into `PIM → Groups`.\n2. Enabled **Entra Cloud Sync Group Writeback** to Active Directory.\n3. Configured 4-hour JIT activation with peer approval.",
        result: "Upon cloud PIM activation, Cloud Sync wrote the engineer into the on-premises AD group within 2 minutes and automatically stripped AD membership when the 4-hour timer expired.",
      },
    ],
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
        verify: 'Check `PIM → My roles → Groups → Active assignments` shows `Active`, then open a fresh InPrivate window and confirm the Entra role appears under `Users → [User] → Assigned roles`.',
      },
      {
        issue: 'Cannot assign an Entra directory role (`Exchange Administrator`) to a PIM-managed security group',
        cause: 'The group was created as a standard security group (`isAssignableToRole = false`), which cannot hold Entra directory roles.',
        fix: 'Create a new group with `Microsoft Entra roles can be assigned to the group = Yes` (`isAssignableToRole = $true`), assign the directory roles to it, and onboard the new group into `PIM → Groups`.',
        verify: 'Run `Get-MgGroup -GroupId <id> -Property isAssignableToRole` and confirm `IsAssignableToRole : True`, then verify the role assignment succeeds.',
      },
      {
        issue: 'User activated a 2-hour Conditional Access bypass PIM group, yet Conditional Access still blocks them',
        cause: 'Conditional Access evaluates group memberships from the user\'s token or directory cache; existing sessions or rapid retries within 1–3 minutes of activation may use stale claims.',
        fix: 'Wait 2 minutes after PIM group activation, close all browser tabs or sign out, and initiate a fresh sign-in in an InPrivate window.',
        verify: 'Inspect `Sign-in logs → Conditional Access` for the new sign-in and confirm the CA policy now shows `Not applied` due to the excluded PIM group.',
      },
      {
        issue: 'User\'s 2-hour Conditional Access bypass expired in PIM, yet they still access the app without the CA policy blocking them',
        cause: 'Existing access tokens and refresh tokens issued during the 2-hour window remain valid until token expiry/refresh or a CAE revocation event.',
        fix: 'Pair sensitive apps bypassed by `PAG-CA-TempBypass-2Hr` with CAE or short `Sign-in frequency` (e.g., 1–2 hours), or run `Revoke-MgUserSignInSession` if immediate cut-off is required.',
        verify: 'Confirm `Get-MgIdentityGovernancePrivilegedAccessGroupAssignmentScheduleInstance` no longer lists the user as `Active`, and verify subsequent sign-ins in `SigninLogs` show the CA policy `Success` or `Failure`.',
      },
      {
        issue: 'Group does not appear under `PIM → Groups → Discover groups`',
        cause: 'The group is a **dynamic** membership group (unsupported by PIM), is synchronized from on-premises Active Directory (on-prem mastered groups cannot be managed in PIM), or the admin lacks `Global Admin` / `Privileged Role Admin` / Group `Owner`.',
        fix: 'Use a cloud-created **Assigned** security group (or Microsoft 365 group) and ensure you are an Owner or `Privileged Role Administrator`.',
        verify: 'Confirm the group\'s `GroupTypes` is not `DynamicMembership` and `OnPremisesSyncEnabled` is `$null`/`$false`, then refresh `Discover groups`.',
      },
      {
        issue: 'Creating a new role-assignable group fails with `Maximum number of role-assignable groups reached`',
        cause: 'The tenant has hit the hard limit of **500 role-assignable groups** (`isAssignableToRole = true`).',
        fix: 'Audit existing role-assignable groups and convert any groups used only for Azure RBAC, Intune, or Cloud Sync Writeback to standard security groups.',
        verify: 'Run `(Get-MgGroup -Filter "isAssignableToRole eq true" -All).Count` and confirm the count is below `500`.',
      },
      {
        issue: 'An attacker or rogue admin bypassed `Member` approval by activating the `Owner` role of the PIM group',
        cause: '`PIM → Groups → Settings` was hardened for `Member`, but the separate `Owner` role settings were left unconfigured or permissive.',
        fix: 'Open `PIM → Groups → [Group] → Settings → Owner → Edit` and enforce the same `Auth Context`, `Require approval`, and short duration controls—or remove all `Owner` eligibilities.',
        verify: 'Check both `Member` and `Owner` tabs in `PIM → Groups → [Group] → Settings` and confirm both enforce approval and strong authentication.',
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
    theory: [
      {
        heading: "What Tier-0 Control Plane Integrity Solves",
        body: "Even with Privileged Identity Management (PIM) and strong MFA, three structural risks threaten an organization's Tier-0 identity plane: total tenant lockout during an IdP or Conditional Access outage, post-elevation token hijacking where an attacker uses an already-active admin session to delete Conditional Access policies, and lateral privilege escalation where a compromised `Helpdesk Administrator` or `User Administrator` resets the password or MFA methods of a C-suite executive or SOC engineer. Combining **cloud-only Break-Glass accounts**, **Entra Protected Actions**, and **Restricted Management Administrative Units (AUs)** establishes defense-in-depth across recovery, policy modification, and executive blast-radius isolation.",
      },
      {
        heading: "How Protected Actions and Restricted AUs Work Under the Hood",
        body: "**Protected Actions** intercept specific high-risk Microsoft Graph resource operations—such as `conditionalAccessPolicies/create`, `conditionalAccessPolicies/delete`, and `crossTenantAccessPolicy/update`—before the directory commits the change. Even if an administrator already holds an active `Conditional Access Administrator` token, Entra inspects the request for the required Conditional Access Authentication Context (`acrs` claim, such as `c2`). If absent or expired, Graph rejects the write with a step-up claims challenge, forcing a fresh hardware FIDO2 tap. **Restricted Management Administrative Units** set `isMemberManagementRestricted = true` on an AU container, blocking tenant-wide `User`, `Helpdesk`, and `Authentication Administrators` from modifying members unless explicitly scoped to that AU.",
      },
      {
        heading: "Key Concepts: Break-Glass Accounts, Protected Actions, and Immutable AUs",
        body: "**Break-Glass (Emergency Access) accounts** are two cloud-only `*.onmicrosoft.com` accounts holding permanent `Global Administrator` assignments outside PIM and excluded from all Conditional Access policies, ensuring recovery if federated IdPs (AD FS, Okta) or CA rules fail. Microsoft mandates MFA for Azure/Entra portal administrators, so break-glass accounts should use **hardware FIDO2 security keys** stored in separate physical safes rather than phone-based MFA. **Protected Actions** bind directory operations to an Authentication Context via `ConditionalAccessPolicy`. **Restricted Management AUs** are **immutable**—the `isMemberManagementRestricted` flag cannot be toggled on an existing AU and must be set at creation time.",
      },
      {
        heading: "Interaction with Conditional Access, GitOps SPNs, and Sentinel",
        body: "Because **Protected Actions** enforce interactive Conditional Access Authentication Contexts, non-human automation such as Terraform or GitHub Actions Service Principals cannot complete a FIDO2 tap. Organizations using Infrastructure-as-Code to manage Conditional Access must exclude their dedicated GitOps Service Principal from the Protected Actions `c2` policy and lock down that SPN using **Workload Identity Conditional Access** (IP fencing to self-hosted runners). For Break-Glass accounts, **Azure Monitor** or **Microsoft Sentinel** must fire a high-severity alert within 60 seconds whenever either account's `UserId` appears in `SigninLogs` or `AuditLogs` (success or failure), paging Security Operations immediately.",
      },
      {
        heading: "Licensing, Limits, and Scope",
        body: "Creating Conditional Access policies, Authentication Contexts, and **Protected Actions** requires **Microsoft Entra ID P1** (or P2 / M365 E3 / E5). **Restricted Management Administrative Units** are available in Entra ID Free and P1/P2, though managing them at scale often pairs with PIM in P2. A tenant supports up to **25 Authentication Contexts** (`c1`–`c25`). Protected Actions currently cover five areas: Conditional Access policy management, cross-tenant access settings, hard deletion of some directory objects, named locations (custom network location rules), and managing protected actions themselves. Custom security attribute definitions are not on Microsoft's list. Note that `Global Administrator` and `Privileged Role Administrator` can still add or remove members of a Restricted AU, but cannot reset VIP passwords unless they also hold an AU-scoped role.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A dangerous misconception is leaving Break-Glass accounts password-only with no MFA; Microsoft's mandatory MFA enforcement for admin portals will block password-only sign-ins, so enroll at least two physical FIDO2 keys per break-glass account and test one quarterly. Another misconception is assuming a Restricted Management AU prevents `Global Administrators` from viewing VIP users; it specifically blocks tenant-wide `Helpdesk`, `User`, and `Authentication` admins from modifying passwords, MFA, or TAPs on members, so you must explicitly assign two vetted IAM engineers as AU-scoped `Authentication Administrators` to support executives. Always document Break-Glass procedures offline and never store FIDO2 keys with the same custodian.",
      },
    ],
    examples: [
      {
        title: "7,000-Seat Financial Institution Locking Conditional Access Behind FIDO2 Protected Actions",
        situation: "A security audit highlighted that an attacker stealing an already-elevated `Conditional Access Administrator` browser session could delete all CA policies without re-authenticating.",
        configuration: "1. Created Authentication Context `c2` (`ProtectedAction-FIDO2`) requiring `Phishing-resistant MFA` + `Sign-in frequency = Every time`.\n2. Bound `c2` under `Roles & admins → Protected actions` to `conditionalAccessPolicies/*` and `crossTenantAccessPolicy/*`.\n3. Excluded the Terraform GitOps SPN from `c2` and fenced it to corporate NAT IPs.",
        result: "Red-team attempts to disable CA policies using a hijacked admin browser session were blocked with `ClaimsChallengeRequired` until a physical FIDO2 key was tapped.",
      },
      {
        title: "3,800-User Manufacturing Group Isolating C-Suite & Treasury Inside a Restricted AU",
        situation: "A Tier-1 helpdesk contractor's account was social-engineered; had the attacker targeted the CFO, a tenant-wide `Helpdesk Administrator` could have issued a Temporary Access Pass.",
        configuration: "1. Created `AU-VIP-Executives-And-SOC` with `IsMemberManagementRestricted = $true`.\n2. Added 35 C-suite executives, Treasury wire approvers, and SOC engineers.\n3. Assigned 2 senior IAM leads as AU-scoped `Authentication Administrators` on `AU-VIP-Executives-And-SOC`.",
        result: "Simulated password/MFA reset attempts by tenant-wide Helpdesk Admins returned `HTTP 403 Authorization_RequestDenied`, containing helpdesk compromise blast radius.",
      },
      {
        title: "1,500-Seat SaaS Company Modernizing Break-Glass Accounts for Mandatory Portal MFA",
        situation: "The company's two `*.onmicrosoft.com` break-glass accounts used 40-character passwords with no MFA and were blocked by Microsoft's mandatory admin MFA enforcement.",
        configuration: "1. Enrolled 2 YubiKey 5 FIPS FIDO2 keys on each break-glass account (`bg-alpha@contoso.onmicrosoft.com`, `bg-beta@contoso.onmicrosoft.com`).\n2. Stored keys in separate physical safes with tamper-evident bags.\n3. Deployed an Azure Monitor Alert Rule (`SigninLogs | where UserId in (bg1, bg2)`) linked to PagerDuty SMS/voice.",
        result: "Passed quarterly break-glass drill in 4 minutes with PagerDuty firing within 45 seconds of sign-in.",
      },
    ],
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
          '**Bind Critical Directory Actions:** Open `Roles & admins → Protected actions → + Add protected actions` and bind Auth Context `c2` to `conditionalAccessPolicies` (`create`, `delete`, `basic/update`), `crossTenantAccessPolicy/*`, and the named location permissions. (Custom security attribute definitions cannot be protected this way.)',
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
        verify: 'Have the AU-scoped `Authentication Administrator` reset the VP\'s method or issue a TAP and confirm `AuditLogs` shows `Result: success` scoped to `AU-VIP-Executives-And-SOC`.',
      },
      {
        issue: 'Terraform or GitHub Actions CI/CD pipeline fails with `403` / `InteractionRequired` when updating Conditional Access policies',
        cause: 'Entra **Protected Actions** (`c2`) intercepted the Conditional Access write operation, and the non-human Service Principal cannot satisfy an interactive FIDO2 Auth Context.',
        fix: 'Exclude the dedicated GitOps Service Principal from the `c2` Conditional Access policy and enforce **Workload Identity Conditional Access** restricting that SPN to self-hosted runner IPs.',
        verify: 'Re-run the CI/CD plan/apply job from the self-hosted runner and confirm `AuditLogs` records `Update conditional access policy` with `Result: success`.',
      },
      {
        issue: 'Cannot toggle `Restricted management administrative unit` to `Yes` on an existing Administrative Unit',
        cause: 'The `IsMemberManagementRestricted` property is **immutable** and can only be set when the Administrative Unit is first created.',
        fix: 'Create a new Administrative Unit with `IsMemberManagementRestricted = $true` (`Restricted management administrative unit = Yes`), migrate the VIP/SOC users into it, and delete the old AU.',
        verify: 'Run `Get-MgDirectoryAdministrativeUnit -AdministrativeUnitId <newId>` and confirm `IsMemberManagementRestricted : True`.',
      },
      {
        issue: 'Protected Actions prompt does not trigger when an admin deletes a Conditional Access policy',
        cause: 'The `conditionalAccessPolicies/delete` resource action was not added to Protected Actions, or the Conditional Access policy for Auth Context `c2` is still in `Report-only` mode.',
        fix: 'Open `Roles & admins → Protected actions` and ensure `conditionalAccessPolicies/create`, `delete`, and `basic/update` are bound to `c2`, and set the `c2` CA policy state to `On`.',
        verify: 'Attempt a test CA policy edit in the Entra portal and confirm a fresh FIDO2/Phishing-resistant MFA step-up prompt appears before the save completes.',
      },
      {
        issue: 'Break-glass account sign-in fails during a quarterly drill with `AADSTS50076` or mandatory MFA registration prompt',
        cause: 'The break-glass account lacks a registered FIDO2/MFA method (blocked by Microsoft mandatory admin portal MFA) or was accidentally included in a Conditional Access policy.',
        fix: 'Register at least two hardware FIDO2 keys on each break-glass account and verify the break-glass group is excluded from every Conditional Access policy.',
        verify: 'Complete a controlled break-glass sign-in drill in an InPrivate window using the FIDO2 key and confirm access succeeds while the Sentinel P1 alert fires.',
      },
      {
        issue: 'Admin cannot add an `Authentication Context` to Protected Actions because the dropdown is empty',
        cause: 'No Authentication Contexts exist or `Publish to apps` was not checked when creating `c2`.',
        fix: 'Navigate to `Protection → Conditional Access → Authentication contexts`, edit `c2`, check `Publish to apps`, and save.',
        verify: 'Reload `Roles & admins → Protected actions → + Add protected actions` and confirm `c2` is selectable.',
      },
      {
        issue: 'Azure Monitor alert for Break-Glass sign-in failed to fire during testing',
        cause: 'The KQL alert rule filtered on `UserPrincipalName` (which can change or differ in B2B/UPN formats) instead of immutable `UserId`, or `SigninLogs` diagnostic streaming was not enabled.',
        fix: 'Update the KQL query to filter on the two immutable Break-Glass `UserId` GUIDs and verify `SigninLogs` streaming to the Log Analytics workspace is active.',
        verify: 'Run the KQL query manually in Log Analytics after the test sign-in and confirm the break-glass `UserId` row appears and triggers the Action Group notification.',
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
    theory: [
      {
        heading: "What Entra Diagnostic Streaming Solves",
        body: "By default, Microsoft Entra ID purges sign-in and audit telemetry after **30 days** on Entra ID P1/P2 tenants—and after only **7 days** on Entra ID Free tenants. When an organization discovers a credential-stuffing campaign, OAuth consent backdoor, or rogue service principal weeks after initial access, native portal logs have already been overwritten. **Entra Diagnostic Settings** continuously stream all identity log categories to external destinations—such as an Azure **Log Analytics workspace** (powering Microsoft Sentinel) and an **Azure Storage Account**—before the 30-day cliff. Pairing streaming with Log Analytics table-plan tiering prevents non-interactive token-refresh noise from inflating SIEM bills.",
      },
      {
        heading: "How Diagnostic Streaming and Table Tiering Work Under the Hood",
        body: "Entra Diagnostic Settings operate as a **forward-only** push pipeline managed by the `microsoft.aadiam` Azure Resource Manager provider. Once saved, Entra streams JSON-formatted events within minutes to up to three targets: Log Analytics, Azure Storage, and Event Hubs. Inside Log Analytics, `NonInteractiveUserSignInLogs` (which records silent hourly OAuth refresh-token exchanges from desktop and mobile apps) routinely accounts for **75% to 85%** of total identity log gigabytes. Switching the `AADNonInteractiveUserSignInLogs` table plan from **Analytics** to **Basic** reduces per-GB ingestion cost by roughly 75% while keeping the data searchable via on-demand KQL during incident response.",
      },
      {
        heading: "Key Concepts: Log Categories, Table Plans, and WORM Storage",
        body: "Entra exposes multiple distinct log streams: `AuditLogs` (directory, role, and policy mutations), `SignInLogs` (interactive human logins), `NonInteractiveUserSignInLogs` (silent token refreshes), `ServicePrincipalSignInLogs` (app daemon logins), `ManagedIdentitySignInLogs`, `ProvisioningLogs`, `RiskyUsers`, and `UserRiskEvents`. **Analytics** tables support real-time Sentinel scheduled analytics rules, alerts, and up to 2 years of interactive retention (90 days free with Sentinel). **Basic** tables support single-table KQL queries for incident forensics at much lower cost (with 8 days of interactive retention, extendable via archive). Streaming a parallel copy to **Azure Storage** with **WORM (Write-Once-Read-Many) immutability** provides tamper-evident 1-to-7-year compliance retention.",
      },
      {
        heading: "Interaction with Microsoft Sentinel, RBAC, and OfficeActivity",
        body: "Configuring Entra Diagnostic Settings requires **dual RBAC permissions**: `Security Administrator` or `Global Administrator` in Entra ID **plus** `Log Analytics Contributor` or `Monitoring Contributor` on the target Azure subscription/workspace. A common operational gap is assuming Entra logs capture post-authentication activity; `SignInLogs` only records token issuance. To audit mailbox reads, Exchange inbox rules, or SharePoint file downloads inside Sentinel, you must also enable the **Microsoft 365 (`OfficeActivity`)** Unified Audit Log connector. Keeping `AuditLogs`, `SignInLogs`, and `RiskyUsers` on the **Analytics** tier ensures all real-time Sentinel detections continue running without interruption.",
      },
      {
        heading: "Licensing, Limits, and Retention",
        body: "Exporting Entra logs via Azure Monitor Diagnostic Settings requires at least **one Entra ID P1 or P2 license** in the tenant (Entra ID Free tenants are blocked from configuring Diagnostic Settings). You can create up to **5 diagnostic settings** per tenant. Note that **Basic** plan tables in Log Analytics have functional limitations: they cannot be used in scheduled Sentinel analytics rules, cross-table `join` queries are restricted in standard Basic search, and queries are billed per GB scanned. Diagnostic streaming is strictly forward-only—historical logs from the preceding 30 days are not backfilled when you enable it.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A frequent misconception is assuming that enabling Diagnostic Settings automatically backfills the last 30 days of logs into Sentinel; if you are responding to an active breach on Day 1 without streaming, export the existing 30-day window immediately via Microsoft Graph (`AuditLog/SignIns` and `DirectoryAudits`) before it ages out. Another misconception is turning off `NonInteractiveUserSignInLogs` completely to save money; attackers who steal refresh tokens or PRTs generate heavy non-interactive traffic, so keeping it on the **Basic** tier (and archived to WORM Storage) preserves forensic visibility at a fraction of Analytics-tier cost.",
      },
    ],
    examples: [
      {
        title: "6,000-Seat Hospital Network Slashing Sentinel Identity Ingestion Bills by 68%",
        situation: "Streaming all Entra logs into Sentinel's default `Analytics` tier ingested 42 GB/day, with `AADNonInteractiveUserSignInLogs` alone consuming 34 GB/day from clinical workstation token refreshes.",
        configuration: "1. Kept `AuditLogs`, `SignInLogs`, `RiskyUsers`, and `UserRiskEvents` on the **Analytics** table plan for real-time Sentinel rules.\n2. Switched `AADNonInteractiveUserSignInLogs` to the **Basic** table plan (`Update-AzOperationalInsightsTable -Plan \"Basic\"`).\n3. Added a parallel Diagnostic Setting destination to an **Azure Storage Account** with a 3-year time-based WORM immutability policy.",
        result: "Cut monthly Sentinel identity ingestion cost by 68% while preserving 3-year immutable forensic logs and full real-time alerting on interactive logins and directory mutations.",
      },
      {
        title: "1,900-User Financial Services Firm Preserving Breach Evidence Beyond Day 30",
        situation: "During an OAuth app consent audit, the SOC discovered an unfamiliar service principal created 45 days earlier—beyond Entra's native 30-day portal retention.",
        configuration: "1. Queried the firm's WORM-protected Azure Storage Archive (`insights-logs-serviceprincipalsigninlogs`) and Sentinel `AuditLogs` (180-day interactive retention).\n2. Correlated `Add app role assignment to service principal` with `AADServicePrincipalSignInLogs` IP addresses.",
        result: "Reconstructed the exact 45-day-old OAuth consent chain and IP origin in 20 minutes, whereas native Entra portal logs had already purged the event.",
      },
      {
        title: "800-Seat SaaS Company Resolving Dual-RBAC Diagnostic Setup Failures",
        situation: "An Entra `Global Administrator` tried to connect Entra Diagnostic Settings to the Security team's Azure Sentinel workspace, but the workspace dropdown was empty.",
        configuration: "1. Granted the administrator `Log Analytics Contributor` on the `rg-sentinel-prod` resource group in Azure RBAC.\n2. Selected all 8 Entra log categories and saved the Diagnostic Setting.",
        result: "Log ingestion into Sentinel began within 10 minutes and populated `SigninLogs` and `AuditLogs`.",
      },
    ],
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
        verify: 'Confirm the license is active under `Billing → Licenses`, then save the Diagnostic Setting and verify it appears under `Monitoring & health → Diagnostic settings`.',
      },
      {
        issue: 'Target Log Analytics workspace or Azure Storage account does not appear in the Diagnostic Settings dropdown',
        cause: 'The administrator holds Entra `Security Admin` or `Global Admin` but lacks Azure subscription RBAC (`Log Analytics Contributor` or `Storage Account Contributor`) on the destination resources, or the tenant is not linked to the Azure subscription.',
        fix: 'Grant the configuring admin `Log Analytics Contributor` on the workspace resource group (and `Storage Account Contributor` on the storage account) in Azure RBAC.',
        verify: 'Refresh `Entra → Monitoring & health → Diagnostic settings → + Add diagnostic setting` and confirm the subscription and workspace appear in the dropdown.',
      },
      {
        issue: 'Sentinel Analytics Rule stops firing or fails validation after switching a table to the `Basic` plan',
        cause: 'Scheduled Microsoft Sentinel Analytics Rules only query **Analytics** tier tables; **Basic** tier tables do not support scheduled correlation rules.',
        fix: 'Keep `AuditLogs`, `SignInLogs`, `RiskyUsers`, and `UserRiskEvents` on the **Analytics** tier, and use **Basic** only for high-volume forensic tables like `AADNonInteractiveUserSignInLogs`.',
        verify: 'Run `az monitor log-analytics workspace table show` or check `Log Analytics → Tables` to confirm `AuditLogs` and `SigninLogs` show `Plan: Analytics` and Sentinel rules show `Enabled`.',
      },
      {
        issue: 'Diagnostic Settings were enabled today, but yesterday\'s `SignInLogs` are missing from Log Analytics',
        cause: 'Entra Diagnostic Settings stream **forward-only** from the moment of creation and never backfill historical logs.',
        fix: 'Immediately export the preceding 1–30 days via Microsoft Graph (`Get-MgAuditLogSignIn` and `Get-MgAuditLogDirectoryAudit`) to JSON/CSV before Entra\'s 30-day purge.',
        verify: 'Confirm the exported JSON/CSV files contain records from the target historical date range, and verify new events appear in Log Analytics within 15 minutes of enabling.',
      },
      {
        issue: 'High-volume `NetworkAccessTrafficLogs` or `ServicePrincipalSignInLogs` causes unexpected Log Analytics overage',
        cause: 'Global Secure Access (GSA) traffic logs or chatty CI/CD service principals were streamed into the default `Analytics` tier without volume review.',
        fix: 'Run the `Usage` KQL query to identify top-volume `DataType` tables and switch `AADServicePrincipalSignInLogs` or `NetworkAccessTrafficLogs` to `Basic` if not needed for real-time rules.',
        verify: 'Re-run the `Usage` KQL query after 48 hours and confirm `Analytics` tier GB/day dropped as expected.',
      },
      {
        issue: 'Azure Storage WORM container rejects Diagnostic Setting writes or fails to retain logs',
        cause: 'The Storage Account firewall blocks trusted Azure services (`Allow Azure services on the trusted services list`), or the immutability policy was not set at the container/version level.',
        fix: 'Under `Storage Account → Networking → Firewalls and virtual networks`, enable `Allow Azure services on the trusted services list to access this storage account` and verify the WORM policy.',
        verify: 'Wait 15 minutes and inspect the storage account containers (`insights-logs-auditlogs`, `insights-logs-signinlogs`) for newly written JSON blobs.',
      },
      {
        issue: 'SOC cannot see Exchange email reads or SharePoint file downloads inside `AuditLogs` or `SigninLogs`',
        cause: 'Entra Diagnostic Settings only log authentication and directory events, not M365 workload data-plane actions.',
        fix: 'Enable the **Microsoft 365 (`OfficeActivity`)** data connector in Microsoft Sentinel to ingest Exchange, SharePoint, and Teams audit events.',
        verify: 'Run `OfficeActivity | take 10` in Log Analytics and confirm Exchange/SharePoint events are populating alongside `SigninLogs`.',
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
    theory: [
      {
        heading: "What Entra Audit Forensics and CA Rollback Solve",
        body: "Two critical failures occur in enterprise identity operations: an administrator accidentally misconfigures a live Conditional Access policy (for example, locking out all users by changing an exclusion or toggling `IncludeUsers = All`), or an attacker with compromised admin or Service Principal credentials silently alters Tier-0 directory state—such as federating a domain, injecting a secret onto an app, or weakening Conditional Access. Native Entra **Audit Logs** (`directoryAudits`) capture every directory, role, application, and policy mutation along with full before-and-after property snapshots, enabling rapid 60-second Conditional Access rollback and high-fidelity threat hunting.",
      },
      {
        heading: "How ModifiedProperties OldValue and InitiatedBy Work Under the Hood",
        body: "When a Conditional Access policy is created, updated, or deleted, Entra writes an event to `AuditLogs` under `Category == \"Policy\"` and `OperationName == \"Update conditional access policy\"`. Inside `TargetResources[0].modifiedProperties`, Entra serializes the **complete Microsoft Graph JSON payload** of the policy prior to the edit in `oldValue` and the resulting state in `newValue`. Extracting `oldValue` via PowerShell (`Get-MgAuditLogDirectoryAudit`) or Sentinel KQL allows an administrator to `PATCH` the policy back to its exact working state via `Update-MgIdentityConditionalAccessPolicy`. Separately, `InitiatedBy` records either `InitiatedBy.user` (for human actions) or `InitiatedBy.app` (for Service Principals and OAuth apps).",
      },
      {
        heading: "Key Concepts: Deleted Policies Blade, Coalesce Actors, and Tier-0 Signals",
        body: "Entra provides two distinct recovery paths for Conditional Access: **Deleted policies** (which soft-deletes deleted CA policies for **30 days** under `Conditional Access → Deleted policies` for one-click restore) and **`AuditLogs` `oldValue` JSON** (required when a live policy was **edited** rather than deleted). For threat hunting, analysts must always coalesce human and non-human actors (`coalesce(InitiatedBy.user.userPrincipalName, InitiatedBy.app.displayName, InitiatedBy.app.servicePrincipalId)`). Nation-state intrusions routinely use compromised Service Principals where `InitiatedBy.user` is null; alerts that filter only on `userPrincipalName` will completely miss automated backdoor injections.",
      },
      {
        heading: "Interaction with PIM, Conditional Access, and Sentinel",
        body: "Correlating `AuditLogs` with **PIM** (`LoggedByService == \"PIM\"`) distinguishes authorized Just-In-Time role activations from unauthorized standing privilege escalation (`Add member to role` where `LoggedByService != \"PIM\"`). Similarly, monitoring `Set domain authentication`, `Add service principal credentials`, `Add app role assignment to service principal`, and `Update conditional access policy` in **Microsoft Sentinel** catches Golden SAML domain federation, backdoor app-secret creation, and defense evasion within minutes. Pairing these Sentinel rules with **Protected Actions** (`PIM-03`) prevents unauthorized CA edits in the first place.",
      },
      {
        heading: "Licensing, Limits, and Retention",
        body: "Viewing Entra `AuditLogs` in the portal and querying `directoryAudits` via Microsoft Graph (`AuditLog.Read.All`) is available on **all Entra ID tiers** (Free, P1, and P2). However, native portal retention is **7 days** on Entra ID Free and **30 days** on Entra ID P1/P2. Long-term forensic hunting and automated Sentinel alerting require streaming `AuditLogs` to Log Analytics (`AUD-01`). Note that `AuditLogs` ingestion typically takes **2 to 5 minutes** to appear in the portal or Log Analytics after a directory mutation, and `Deleted policies` soft-delete retention is strictly 30 days.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A common misconception is believing `AuditLogs` only tracks human administrator clicks; any Graph API call, Terraform run, or compromised OAuth app mutation is logged under `InitiatedBy.app`. Another misconception is relying solely on `Deleted policies` for Conditional Access recovery; `Deleted policies` does not version live policy edits—only `AuditLogs` `oldValue` (or an external GitOps/EntraExporter backup) preserves pre-edit states. Always maintain daily automated JSON exports of Conditional Access policies in Git or Azure DevOps alongside Sentinel real-time alerts on the six high-severity Tier-0 operations.",
      },
    ],
    examples: [
      {
        title: "4,200-Seat Healthcare Organization Rolling Back a Broken Production CA Edit in 45 Seconds",
        situation: "An administrator edited `CA-Global-Require-CompliantDevice` and accidentally removed the `ExcludeUsers` break-glass and macOS pilot groups, locking out 400 clinicians.",
        configuration: "1. Ran `Get-MgAuditLogDirectoryAudit -Filter \"activityDisplayName eq 'Update conditional access policy'\" -Top 5`.\n2. Extracted `TargetResources[0].ModifiedProperties[0].OldValue` JSON to `CA-Policy-AuditOldValue.json`.\n3. Executed `Invoke-MgGraphRequest -Method PATCH` to restore `conditions`, `grantControls`, `sessionControls`, and `state`.",
        result: "Restored the exact prior Conditional Access exclusions in under 1 minute without manually reconstructing 12 group GUIDs.",
      },
      {
        title: "2,600-User Tech Firm Catching a Midnight-Blizzard-Style SPN Secret Injection",
        situation: "A compromised CI/CD service principal added a second `PasswordCredentials` secret to a high-privilege Microsoft Graph app registration (`Mail.Read.All`).",
        configuration: "1. Deployed Sentinel analytics rule on `AuditLogs` filtering `OperationName == \"Add service principal credentials\"`.\n2. Used `Actor = coalesce(InitiatedBy.user.userPrincipalName, InitiatedBy.app.displayName)`.\n3. Alerted SOC within 5 minutes; SOC deleted the unauthorized credential via `Remove-MgServicePrincipalPassword` and disabled the compromised CI/CD SPN.",
        result: "Prevented silent app-only mailbox exfiltration and caught the non-human actor that user-only KQL queries had previously missed.",
      },
      {
        title: "1,700-Seat Legal Practice Detecting Unauthorized Standing Role Escalation",
        situation: "A junior engineer with temporary `Privileged Role Administrator` access added a secondary test account permanently to `Global Administrator` via Graph API.",
        configuration: "1. Sentinel rule queried `AuditLogs | where OperationName == \"Add member to role\" and LoggedByService != \"PIM\"`.\n2. SOC received an immediate high-severity incident showing the actor, target account, and role.",
        result: "Removed the standing `Global Administrator` assignment within 12 minutes and revoked the engineer's active sessions.",
      },
    ],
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
          '**Patch Policy Back Instantly:** Feed that `oldValue` JSON payload into `Update-MgIdentityConditionalAccessPolicy` (the script in the Automation & Code tab) to revert a bad production edit in under 60 seconds.',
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
        verify: 'Run a KQL query joining `AuditLogs` and `SigninLogs` on `CorrelationId` or `UserId` within `±2 minutes` and confirm the human `UserPrincipalName` resolves.',
      },
      {
        issue: 'Sentinel alert for `Add service principal credentials` or `Update conditional access policy` never fired during a red-team test',
        cause: 'The KQL rule filtered on `InitiatedBy.user.userPrincipalName`, which is empty/null when a Service Principal or OAuth app performs the mutation.',
        fix: 'Update the Sentinel KQL projection to `coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName), tostring(InitiatedBy.app.servicePrincipalId))`.',
        verify: 'Re-run the KQL query against the test event timestamp in Log Analytics and confirm the `Actor` column now populates with the Service Principal name.',
      },
      {
        issue: 'Running `Invoke-MgGraphRequest -Method PATCH` with `oldValue` JSON fails with `400 Bad Request` (`id` or `createdDateTime` read-only property)',
        cause: 'The raw `oldValue` JSON from `AuditLogs` includes read-only metadata fields (`id`, `createdDateTime`, `modifiedDateTime`) that Graph `PATCH` rejects in the request body.',
        fix: 'Construct the `PATCH` body using only mutable fields (`conditions`, `grantControls`, `sessionControls`, `state`, `displayName`) from the parsed `$Backup` object.',
        verify: 'Confirm `Invoke-MgGraphRequest` returns HTTP `200/204` and inspect the policy in `Conditional Access → Policies` to verify all exclusions and controls match the prior state.',
      },
      {
        issue: 'Admin accidentally **deleted** a Conditional Access policy instead of editing it, and `oldValue` only shows deletion',
        cause: 'Policy deletion can be restored natively without manually re-creating from `AuditLogs` JSON.',
        fix: 'Navigate to `Protection → Conditional Access → Deleted policies` within 30 days, select the deleted policy, and click `Restore` (or extract `oldValue` from the `Delete conditional access policy` audit event if past 30 days).',
        verify: 'Confirm the restored policy reappears in `Conditional Access → Policies` and verify its `State` (`On` vs `Report-only`).',
      },
      {
        issue: 'Recent Conditional Access edit does not appear in `AuditLogs` immediately after the incident',
        cause: 'Entra `AuditLogs` ingestion into the portal and Log Analytics has a normal propagation latency of **2 to 5 minutes**.',
        fix: "Wait 3–5 minutes and re-query `Get-MgAuditLogDirectoryAudit -Filter \"activityDisplayName eq 'Update conditional access policy'\" -Top 5`.",
        verify: 'Confirm the `ActivityDateTime` of the returned audit record matches the UTC timestamp of the policy change.',
      },
      {
        issue: '`Get-MgAuditLogDirectoryAudit` fails with `403 Forbidden` (`Authorization_RequestDenied`)',
        cause: 'The PowerShell session lacks the `AuditLog.Read.All` Microsoft Graph permission or the user lacks `Security Reader`, `Reports Reader`, or `Global Reader`.',
        fix: 'Reconnect with `Connect-MgGraph -Scopes "AuditLog.Read.All"` using an account holding at least `Reports Reader` or `Security Reader`.',
        verify: 'Run `Get-MgAuditLogDirectoryAudit -Top 1` and confirm a valid audit object is returned without `403` errors.',
      },
      {
        issue: 'High-volume `Add member to role` alerts trigger every time an engineer uses PIM normally',
        cause: 'The Sentinel analytics rule did not exclude legitimate PIM activations (`LoggedByService == "PIM"`).',
        fix: 'Add `| where LoggedByService != "PIM"` to the Sentinel rule so it alerts strictly on **non-PIM** standing role additions.',
        verify: 'Test a normal PIM role activation and confirm it is filtered out, while a direct `Add-MgRoleManagementDirectoryRoleAssignment` triggers the alert.',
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
    theory: [
      {
        heading: "What Identity Secure Score Solves",
        body: "**Microsoft Identity Secure Score** quantifies an organization's Entra ID security posture as a percentage of achievable points across identity controls, benchmarked against tenants of similar size and industry. Without a prioritized scoring model, IT teams often spend effort on low-impact settings (such as password complexity tweaks) while leaving high-impact attack paths open, such as legacy authentication, un-MFA'd admin accounts, or unrestricted user OAuth consent. Identity Secure Score ranks improvement actions by point impact, tracks proportional user coverage, and provides governance workflows—including formal attestation overrides—so security teams, auditors, and cyber-insurance underwriters share an accurate posture baseline.",
      },
      {
        heading: "How Scoring and Batch Recalculation Work Under the Hood",
        body: "Identity Secure Score runs an **offline batch telemetry pipeline** about once every **24 hours**, evaluating tenant configuration objects (Conditional Access policies, AuthorizationPolicy, role assignments, domain password settings) and per-user MFA/registration coverage. Controls are scored either **binary** (full points or zero, such as blocking legacy authentication) or **proportional** (such as `Ensure all users can complete multifactor authentication`, where enabled unlicensed Shared/Room Mailboxes or oversized exclusion groups reduce the numerator). Because evaluation is asynchronous, flipping a Conditional Access policy from `Report-only` to `On` will not immediately update the portal score until the next 24-to-48-hour calculation cycle completes.",
      },
      {
        heading: "Key Concepts: Action Status Overrides and NIST 800-63B Password Guidance",
        body: "Each improvement action supports five **Action status** states: `To address` (default automated telemetry), `Planned` (0 bonus points, roadmap tracking), `Risk accepted` (0 points, formal exception), `Resolved through alternate mitigation` (awards full points when enforced via custom Conditional Access, PIM for Groups, or Restricted AUs), and `Resolved through third party` (awards full points when enforced via external IdPs or PAM tools like Okta, Duo, or CyberArk). Identity Secure Score also aligns with **NIST SP 800-63B**, awarding points for setting managed domain password expiration to `Never expire` (`PasswordValidityPeriodInDays = 2147483647`) once MFA and leaked-credential protections are active, because forced 60-to-90-day rotations encourage predictable passwords.",
      },
      {
        heading: "Interaction with Conditional Access, Security Defaults, and M365 Defender",
        body: "A critical architectural boundary is the mutual exclusivity between **Security Defaults** and **Conditional Access**. You can't run both at once: Microsoft says organizations that use Conditional Access must disable Security Defaults, and the Security Defaults switch can't be turned on while Conditional Access policies are on. Once Security Defaults is off, Microsoft-managed Conditional Access policies (block legacy authentication, MFA for Azure management, MFA for admins, MFA for all users) give the same protections. Identity Secure Score's own list has no `Enable Security Defaults` item, so there is nothing to mark as mitigated for it. Identity Secure Score feeds directly into **Microsoft Secure Score** inside the Microsoft Defender portal (`security.microsoft.com`), combining identity points with device, data, and app scores. Note that `Report-only` Conditional Access policies earn **zero points** until switched to `On`.",
      },
      {
        heading: "Licensing, Limits, and Scoring Denominators",
        body: "Identity Secure Score is available on **all Entra ID tiers** (Free, P1, and P2), and querying scores via Microsoft Graph (`/v1.0/security/secureScores` and `secureScoreControlProfiles`) requires `SecurityEvents.Read.All`. Microsoft shows the full set of recommendations for a product **whatever licence edition you own**, so P2-only items such as the sign-in risk and user risk policies are already in `MaxScore` on a P1 tenant. Buying P2 doesn't change the denominator; it only lets you act on those items. `MaxScore` grows when Microsoft adds a new recommendation, or when you license a new product (for example Defender for Identity) that brings its own recommendations. Keeping `Global Administrator` count between **2 and 4** accounts is also required for full admin-hygiene points.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A damaging misconception is trying to switch Security Defaults on in a tenant that already uses Conditional Access: you'd have to turn your policies off first, and you'd lose all their customisation. Another misconception is marking unimplemented controls as `Resolved through alternate mitigation` without genuine compensating controls; every attestation should reference a specific Conditional Access policy ID, CAB ticket, or third-party PAM control in the **Notes** field for audit defensibility. Focus first on the highest-weight structural controls: phishing-resistant MFA for admins, MFA for all users, blocking legacy authentication, restricting user OAuth app consent, and converting standing admins to PIM Eligible.",
      },
    ],
    examples: [
      {
        title: "4,800-Seat Healthcare System Closing Unexplained Partial MFA Score Gaps",
        situation: "Despite having a tenant-wide `Require MFA` Conditional Access policy enabled, `Ensure all users can complete multifactor authentication` remained stuck at `6.8 / 10` points.",
        configuration: "1. Audited enabled user objects and discovered 420 enabled Shared Mailboxes and conference room accounts plus a 60-person CA exclusion group.\n2. Set `AccountEnabled = $false` on non-interactive Shared/Room Mailboxes.\n3. Migrated the 60-person CA exclusion group to `PIM for Groups` 2-hour JIT bypass, leaving only 2 break-glass accounts permanently excluded.",
        result: "Within 48 hours, the MFA control jumped from `6.8 / 10` to `9.9 / 10`, lifting overall Identity Secure Score by 11 percentage points.",
      },
      {
        title: "2,400-User Enterprise Attesting CyberArk PAM & Okta MFA for Cyber-Insurance",
        situation: "A cyber-insurance underwriter flagged a `48%` Identity Secure Score because Entra automated detectors gave `0` points for admin MFA and PIM while the firm used Okta and CyberArk.",
        configuration: "1. Verified Okta FastPass and CyberArk privilege elevation policies with internal audit.\n2. Set `Action status = Resolved through third party` on `Require MFA for administrative roles` and `Use least privilege` controls, documenting policy IDs and audit ticket numbers in **Notes**.\n3. Checked that the Microsoft-managed Conditional Access policies that replace Security Defaults were On, citing `CA01–CA08` in the change record.",
        result: "Identity Secure Score rose from `48%` to `84%` with full audit-ready documentation, satisfying underwriting requirements.",
      },
      {
        title: "1,200-Seat Manufacturing Firm Adopting NIST 800-63B Password Expiration",
        situation: "Users rotated passwords every 90 days, causing helpdesk lockouts and predictable `Summer2026!` patterns while losing Secure Score points.",
        configuration: "1. Confirmed MFA and Identity Protection `High User Risk` password-change policies were active.\n2. Ran `Update-MgDomain -DomainId <domain> -PasswordValidityPeriodInDays 2147483647` on all managed domains.",
        result: "Earned full points on `Set password expiration to never expire` within 48 hours and reduced password-reset helpdesk tickets by 38%.",
      },
    ],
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
          note: 'Security Defaults and Conditional Access do not run together. To turn Security Defaults on you would first have to turn your Conditional Access policies off. Keep it off and rely on your policies, plus the Microsoft-managed policies that cover the same protections.',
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
        verify: 'Wait 48 hours for the batch recalculation, then run `Get-MgSecuritySecureScore -Top 1` and confirm the MFA control score increased toward `maxScore`.',
      },
      {
        issue: 'Turned a new Conditional Access policy `On`, but Identity Secure Score still shows `0` points an hour later',
        cause: 'Identity Secure Score recalculates in an asynchronous offline batch pipeline about every **24 hours** (Entra recommendation states can refresh only weekly), not in real time.',
        fix: 'Verify the Conditional Access policy state is `enabled` (`On`, not `Report-only`) and wait 48 hours before re-checking the score.',
        verify: 'Check `createdDateTime` on the latest record from `Get-MgSecuritySecureScore -Top 1` and confirm the control\'s `Score` updated after the next daily snapshot.',
      },
      {
        issue: 'Tenant is locked out of saving `Security Defaults = Enabled` or receives an error when toggling it',
        cause: 'The tenant has Conditional Access policies turned on, and Security Defaults can\'t be enabled until they are turned off.',
        fix: 'Keep `Security Defaults` **Disabled** if you use Conditional Access, and make sure policies for MFA for all users, MFA for admins and blocking legacy authentication are On.',
        verify: 'Confirm `Protection → Conditional Access → Policies` remains active and Identity Secure Score gives points for `Require MFA for administrative roles`, `Ensure all users can complete MFA` and `Enable policy to block legacy authentication`.',
      },
      {
        issue: '`Block legacy authentication` Secure Score control remains at `0` points despite having a CA policy blocking legacy clients',
        cause: 'The Conditional Access policy is still in `Report-only` mode, targets only specific apps instead of `All cloud apps`, or does not include both `Exchange ActiveSync` and `Other clients`.',
        fix: 'Edit the legacy-auth CA policy to target `All users` (excluding break-glass), `All cloud apps`, `Client apps = Exchange ActiveSync clients + Other clients`, `Grant = Block access`, and `State = On`.',
        verify: 'Wait 48 hours and confirm `Block legacy authentication` awards full points in `Identity Secure Score` and `SigninLogs` shows `AADSTS53003` blocks on legacy protocols.',
      },
      {
        issue: 'Identity Secure Score percentage dropped even though nobody changed a setting',
        cause: 'Microsoft added a new recommendation, or the tenant licensed a new product (for example Defender for Identity), so `MaxScore` grew. Buying Entra ID P2 alone does not do this, because P2 items are already counted.',
        fix: 'Open the **History** tab in the Defender portal Secure Score page to see which recommendation was added, then plan it like any other action.',
        verify: 'Compare `CurrentScore` vs `MaxScore` in `Get-MgSecuritySecureScore -Top 5` to confirm `CurrentScore` stayed the same while `MaxScore` increased.',
      },
      {
        issue: '`Designate more than one global admin` / `Keep Global Admins below 5` shows `0` points',
        cause: 'The tenant has either only 1 `Global Administrator` or 5 or more permanent/active `Global Administrator` assignments.',
        fix: 'Maintain strictly **2 to 4** `Global Administrator` accounts (2 permanent Break-Glass accounts plus 0–2 PIM Eligible accounts if needed).',
        verify: 'Wait 48 hours and confirm the Global Admin count control awards full points in `Identity Secure Score`.',
      },
      {
        issue: '`Update-MgDomain -PasswordValidityPeriodInDays 2147483647` fails on a federated domain',
        cause: 'Password expiration policies in Entra ID apply only to **Managed** cloud/PHS domains; **Federated** domains (AD FS / Okta) enforce password policy on the external IdP.',
        fix: 'Filter `Where-Object { $_.AuthenticationType -eq "Managed" }` for Entra domains, and configure password expiration to never expire in on-premises AD / external IdP if using NIST 800-63B.',
        verify: 'Run `Get-MgDomain | Select Id, AuthenticationType, PasswordValidityPeriodInDays` and confirm managed domains show `2147483647`.',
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
    theory: [
      {
        heading: "What Automated Secure Score Drift Tracking Solves",
        body: "Hardening an Entra ID tenant during a security project is only half the battle; without continuous drift detection, security posture inevitably erodes over time. An administrator adds a temporary Conditional Access exclusion that is never removed, switches a policy to `Report-only` during troubleshooting, enables user OAuth consent, or grants a standing `Global Administrator` role during an outage. Because Identity Secure Score recalculates quietly in the background, these regressions often go unnoticed until the next annual audit. Automated drift tracking diffs daily Microsoft Graph `/v1.0/security/secureScores` snapshots and pairs them with nightly JSON configuration backups to surface exact control regressions within hours.",
      },
      {
        heading: "How Graph Secure Score Snapshots and Diffing Work Under the Hood",
        body: "Microsoft Graph retains historical daily score snapshots at `/v1.0/security/secureScores` (accessible via `Get-MgSecuritySecureScore -Top N`). Each snapshot object includes `createdDateTime`, `currentScore`, `maxScore`, and a `controlScores` array containing every individual control's `controlName`, `controlCategory` (such as `Identity`), and `score`. By comparing `Today.ControlScores` against `SevenDaysAgo.ControlScores` in an Azure Automation runbook or GitHub Actions workflow, you can compute exact per-control point deltas (`Now - Prior`). Any negative delta triggers an alert naming the regressed control—while pairing that alert with nightly `ConditionalAccessPolicy` and `AuthorizationPolicy` JSON exports pinpoints the exact changed setting.",
      },
      {
        heading: "Key Concepts: Control-Level Deltas, Denominator Shifts, and GitOps Baselines",
        body: "Tracking only the headline percentage (`currentScore / maxScore`) is misleading because **denominator shifts** occur whenever new Microsoft Secure Score controls are released or a newly licensed product (like Defender for Identity) brings its own recommendations. Always track **per-control absolute point deltas** (`ControlName`, `PreviousScore`, `CurrentScore`) alongside `MaxScore` changes. **GitOps configuration baselines** complement score diffing: `Get-MgSecuritySecureScore` tells you *which* control dropped (e.g., `BlockLegacyAuthentication`), whereas diffing nightly JSON snapshots (`ConditionalAccess.json`, `AuthorizationPolicy.json`) or running `Microsoft365DSC` tells you *which policy, group, or user GUID* caused the regression.",
      },
      {
        heading: "Interaction with AuditLogs, Sentinel, and ITSM Ticketing",
        body: "For real-time regression detection—catching a Conditional Access policy downgrade immediately rather than waiting 24 to 48 hours for Secure Score batch recalculation—combine Graph score diffing with **Microsoft Sentinel** `AuditLogs` analytics rules (`AUD-02`). For example, querying `AuditLogs` where `OperationName == \"Update conditional access policy\"` and `OldJson` contained `\"state\":\"enabled\"` while `NewJson` does not catches disabled policies within minutes. Automated Azure Automation runbooks using a **Managed Identity** (`SecurityEvents.Read.All` and `Policy.Read.All`) can open Jira or ServiceNow incidents automatically whenever a drift threshold is breached.",
      },
      {
        heading: "Licensing, Limits, and API Retention",
        body: "Querying `/v1.0/security/secureScores` and `ConditionalAccessPolicy` via Microsoft Graph is supported across **Entra ID Free, P1, and P2** (note that reading Conditional Access policies via Graph requires `Policy.Read.All` and P1/P2 if Conditional Access is licensed). Microsoft Graph `/v1.0/security/secureScores` retains up to **90 days** of daily snapshots natively; if you need multi-year posture trendlines for board or compliance reporting, export each daily snapshot to Azure Storage, Log Analytics custom tables, or a Git repository. Graph API throttling limits apply if querying thousands of tenants, so run drift checks once daily or weekly.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A common misconception is alerting on any percentage drop in `CurrentScore / MaxScore`; when Microsoft adds a new Secure Score recommendation or the company licenses a new product such as Defender for Identity, the percentage drops even though zero settings weakened, causing alert fatigue. Alert specifically on **negative per-control deltas** (`NowC.Score < Prev`) or direct `AuditLogs` policy-downgrade events. Another misconception is running scheduled drift scripts under a human user's interactive credentials; always authenticate Azure Automation or GitHub Actions via a **System-Assigned Managed Identity** or **OIDC Workload Identity Federation** with least-privilege read-only Graph application permissions.",
      },
    ],
    examples: [
      {
        title: "3,500-Seat Financial Firm Catching an Overnight CA Policy Downgrade",
        situation: "During an evening Exchange troubleshooting call, an engineer switched `CA-Block-LegacyAuth` to `Report-only` and forgot to re-enable it.",
        configuration: "1. Sentinel `AuditLogs` rule detected `\"state\":\"enabled\"` -> `\"enabledForReportingButNotEnforced\"` within 5 minutes.\n2. Weekly Azure Automation `Get-MgSecuritySecureScore -Top 8` runbook also flagged `BlockLegacyAuthentication` dropping from `10` to `0`.\n3. Diffed nightly `ConditionalAccess.json` in Git to confirm the exact change.",
        result: "SecOps restored `CA-Block-LegacyAuth` to `enabled` the same morning, preventing prolonged legacy-protocol exposure.",
      },
      {
        title: "5,000-User Enterprise Eliminating False Alarms After a Defender for Identity Rollout",
        situation: "After licensing Microsoft Defender for Identity for 5,000 users, executives questioned why the Microsoft Secure Score dropped from `82%` to `61%` overnight.",
        configuration: "1. Updated the Azure Automation drift script to separate `CurrentScore` regressions from `MaxScore` denominator increases.\n2. Generated a report showing `CurrentScore` points remained unchanged while `MaxScore` grew because the new product brought its own recommendations.",
        result: "Eliminated false executive escalation and produced a clean P2 hardening roadmap.",
      },
      {
        title: "1,100-Seat SaaS Company Automating Nightly GitOps Baselines Without Secrets",
        situation: "The security team wanted daily version-controlled backups of Conditional Access and Authorization policies without storing client secrets.",
        configuration: "1. Configured a GitHub Actions workflow using OIDC Workload Identity Federation to an Entra App with `Policy.Read.All` and `SecurityEvents.Read.All`.\n2. Exported `ConditionalAccess.json`, `AuthorizationPolicy.json`, and `secureScores` daily at 02:00 UTC.\n3. Configured automatic Slack webhook notification on any non-whitespace Git diff.",
        result: "Achieved zero-secret configuration drift visibility with complete line-by-line history for SOC and external auditors.",
      },
    ],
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
          '**Alert on Negative Point Deltas:** Run the PowerShell diff script (Troubleshooting & KQL and Automation & Code tabs) weekly via Azure Automation Managed Identity—if `Today.CurrentScore < Prior.CurrentScore`, open an automated Jira/ServiceNow drift incident naming the exact regressed control.',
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
          tag: 'NEW RECOMMENDATIONS SHIFT',
          color: 'sky',
          item: 'New Recommendations or New Products Increase `MaxScore`',
          note: 'When Microsoft adds a recommendation, or you license a new product such as Defender for Identity, `MaxScore` grows and the percentage drops even though `CurrentScore` points did not. Buying Entra ID P2 alone doesn\'t do this, because Microsoft already counts P2 items on every edition.',
        },
      ],
      nuances: [
        {
          title: 'Combine Score Drift Alerts With Export-Entra / Microsoft365DSC',
          body: '`Get-MgSecuritySecureScore` pinpoints **which control** lost points (e.g. `AdminMFA` dropped `10 → 7`); pairing it with nightly JSON exports (the script in the Automation & Code tab) or `Microsoft365DSC` reveals the **exact group or user GUID** responsible for the regression.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: '`Get-MgSecuritySecureScore` returns `403 Forbidden` even when signed in as Global Reader',
        cause: 'Microsoft Graph PowerShell session token lacks the `SecurityEvents.Read.All` delegated scope consent.',
        fix: 'Reconnect using `Connect-MgGraph -Scopes "SecurityEvents.Read.All"` (or grant Application `SecurityEvents.Read.All` to your Azure Automation Managed Identity).',
        verify: 'Run `Get-MgSecuritySecureScore -Top 1` and confirm `CurrentScore` and `MaxScore` are returned without `403` errors.',
      },
      {
        issue: 'Drift script alerts on a score drop, yet no admin changed any Conditional Access or directory setting',
        cause: 'Microsoft added a new Secure Score recommendation or the tenant licensed a new product (for example Defender for Identity), increasing `MaxScore` rather than lowering `CurrentScore`.',
        fix: 'Update the drift script to alert only when an individual control\'s `Score` decreases (`NowC.Score < Prev`), rather than alerting on total percentage drops.',
        verify: 'Compare `Today.MaxScore` vs `WeekAgo.MaxScore` and confirm `NowC.Score - Prev` is `0` across existing controls.',
      },
      {
        issue: 'Azure Automation Managed Identity fails to query `Get-MgSecuritySecureScore` with `Authorization_RequestDenied`',
        cause: 'The Managed Identity was assigned an Entra directory role (`Global Reader`) instead of the required Microsoft Graph **Application** permission `SecurityEvents.Read.All`.',
        fix: 'Grant `SecurityEvents.Read.All` (and `Policy.Read.All` for CA JSON exports) as Microsoft Graph **Application permissions** to the Managed Identity service principal and grant admin consent.',
        verify: 'Run `Get-MgServicePrincipalAppRoleAssignment -ServicePrincipalId <MI_ID>` to confirm `SecurityEvents.Read.All` is assigned, then test the runbook.',
      },
      {
        issue: '`Get-MgSecuritySecureScore -Top 8` returns fewer than 8 snapshots or skips days',
        cause: 'In newly created tenants or during occasional Microsoft backend batch delays, a daily snapshot may not yet exist for every calendar day, or `ControlScores` is null on older records.',
        fix: 'Use `$History = Get-MgSecuritySecureScore -Top 14 | Where-Object { $_.ControlScores }` and compare `$History[0]` against `$History[-1]` safely.',
        verify: 'Print `$History.Count` and `$History[0].CreatedDateTime` to confirm valid `ControlScores` arrays are present before diffing.',
      },
      {
        issue: 'Nightly GitOps JSON export (`ConvertTo-Json`) creates noisy Git diffs even when no policy changed',
        cause: 'Microsoft Graph can return arrays or properties in slightly different order, or `modifiedDateTime` / `@odata.context` metadata shifts.',
        fix: 'Sort exported policies by `id` (`Sort-Object Id`) before `ConvertTo-Json -Depth 10` so diffs reflect actual configuration changes.',
        verify: 'Run the export script twice consecutively with no tenant changes and confirm `git diff` returns empty.',
      },
      {
        issue: 'Sentinel `AuditLogs` CA-downgrade rule misses edits made via PowerShell or Terraform',
        cause: 'The KQL query filtered only on `InitiatedBy.user.userPrincipalName`, dropping non-human Service Principal edits, or matched `enabled` case-sensitively.',
        fix: 'Use `coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName))` and case-insensitive `has` checks in KQL.',
        verify: 'Test toggling a dummy `Report-only` policy in a non-prod tenant via Graph API and confirm the Sentinel query returns the event.',
      },
      {
        issue: 'Trying to query Secure Score history older than 90 days via `Get-MgSecuritySecureScore -All` returns empty',
        cause: 'Microsoft Graph `/v1.0/security/secureScores` natively retains only **90 days** of daily score snapshots.',
        fix: 'Archive daily `Get-MgSecuritySecureScore -Top 1` JSON payloads to an Azure Storage Account, Log Analytics custom table, or Git repository.',
        verify: 'Confirm archived JSON files older than 90 days are readable in your Storage Account or Git repository.',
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
