// IDP-04: Sign-in risk triage. How an analyst proves a risky sign-in is a true positive,
// a false positive, or a benign true positive, and what each verdict does to the risk engine.
// Facts grounded in Microsoft Learn (Entra ID Protection: risk detections, investigate risk,
// remediate and unblock, risk feedback) and the Microsoft token theft playbook.

export const RISK_TRIAGE_WORKFLOWS = [
  {
    id: 'IDP-04',
    domainId: 'risky-users',
    scenarioTag: '4. Sign-In Risk Triage: True vs False Positive',
    title: 'Sign-In Risk Triage: Proving a True Positive vs a False Positive',
    subtitle:
      'Evidence-led investigation of a risky sign-in: IP and ASN, device state, MFA result, session and token history, then the right verdict',
    oneLiner:
      'Walks an analyst from a risky sign-in alert to a defensible verdict (confirm compromised, confirm safe, or dismiss) and explains exactly what each verdict does to the risk model.',
    license: 'Entra ID P2 (full detection detail); Defender XDR / Sentinel optional for correlation',
    minRole: 'Security Operator (dismiss / confirm) + Global Reader or Security Reader (investigate)',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/IdentityProtectionMenuBlade/~/RiskySignIns',
    steps: [
      {
        stepNumber: 1,
        title: 'Open the Risky Sign-In and Read What Actually Fired',
        where: 'Protection → Identity Protection → Risky sign-ins → [sign-in] → Risk info / Basic info',
        screenshots: [
          {
            src: 'screenshots/idp-overview.png',
            caption: 'Identity Protection dashboard: start from the risky sign-in, not the risky user, so you see the exact detection',
          },
        ],
        clicks: [
          '**Filter the report:** Set `Date` to the alert window, `Risk state` = `At risk`, and `Risk level (aggregate)` = `Medium` and `High`. Open the sign-in.',
          '**Record the detection name and timing:** On the `Risk info` tab note each `Detection type` (for example `Unfamiliar sign-in properties`, `Atypical travel`, `Anomalous token`), whether it was `Real-time` or `Offline`, and the `Additional info` field (for unfamiliar properties it lists which property was new: IP, ASN, browser, device, location).',
          '**Compare the two risk levels:** `Risk level during sign-in` is the real-time score Conditional Access acted on. `Risk level (aggregate)` includes offline detections that arrived later (up to 48 hours). A sign-in that was Low at the time and High in aggregate means an offline detection raised it after the user was already in.',
          '**Copy the identifiers:** Copy `Request ID`, `Correlation ID`, and the user object ID. You will pivot on these in the sign-in logs and in KQL.',
        ],
        fieldTable: {
          title: 'Detection Baseline Fidelity (What the Detection Is Telling You Before Any Evidence)',
          headers: ['Detection', 'Timing', 'What it means', 'Typical false positive source'],
          rows: [
            ['`Leaked credentials`', 'Offline, always High', 'The exact current password was validated against a breach source', 'Almost none. Treat as true positive for the credential'],
            ['`Verified threat actor IP`', 'Real-time, always High', 'IP tied to nation-state or crime groups by Microsoft threat intelligence', 'Very rare. Shared egress infrastructure'],
            ['`Attacker in the Middle`', 'Offline, user High', 'Session linked to a malicious reverse proxy (AiTM phishing)', 'Very rare. High precision detection'],
            ['`Password spray`', 'Real-time or offline', 'Attacker spraying many accounts got a correct password for this user', 'Rare. Means the password is known'],
            ['`Anomalous token`', 'Real-time or offline', 'Token with unusual lifetime or replayed from an unfamiliar place', 'Higher noise at Low and Medium per Microsoft'],
            ['`Unfamiliar sign-in properties`', 'Real-time', 'IP, ASN, browser, device, or location new for this user', 'New laptop, new ISP, mobile carrier, travel, new VPN pool'],
            ['`Atypical travel`', 'Real-time', 'Two distant sign-ins faster than travel allows', 'Split-tunnel VPN, SASE egress in another city, mobile roaming'],
            ['`Anonymous IP address`', 'Real-time', 'Tor or anonymizing VPN egress', 'Consumer VPN apps, iCloud Private Relay'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Pull the User\'s Sign-In Baseline and Compare the Suspect Sign-In',
        where: 'Monitoring & health → Sign-in logs → filter User + 30 days (Interactive and Non-interactive tabs)',
        screenshots: [
          {
            src: 'screenshots/ad-signin-logs-filter.png',
            caption: 'Filter the user\'s 30-day sign-in history and add the IP, ASN, device, and authentication columns',
          },
        ],
        clicks: [
          '**Build the baseline:** Filter by the user for 30 days. Add columns `IP address`, `Location`, `Autonomous system number`, `Client app`, `Device ID`, `Compliant`, `Managed`, `Join type`, `Authentication requirement`, `Conditional Access`.',
          '**Check both sign-in tabs:** Look at `User sign-ins (interactive)` **and** `User sign-ins (non-interactive)`. Token replay usually shows up as non-interactive sign-ins (refresh token use) from a new IP with no interactive sign-in from that IP first.',
          '**Open the suspect sign-in itself:** On `Device info` check whether a `Device ID` exists and whether it is `Compliant` or `Hybrid Azure AD joined`. On `Authentication details` check how MFA was satisfied (`Previously satisfied` vs a fresh method, and which method). On `Conditional Access` check which policies applied and their result.',
          '**Mark each property as baseline or new:** Same ASN as the last 30 days? Same device ID? Same user agent family? The more properties that match the baseline, the more likely the detection is a false positive.',
        ],
        fieldTable: {
          title: 'Sign-In Evidence Checklist and How to Read It',
          headers: ['Evidence', 'Points toward false positive', 'Points toward true positive'],
          rows: [
            ['IP / ASN', 'Corporate egress, dedicated SASE CIDR, the user\'s home ISP seen before', 'Hosting provider ASN (cloud VPS), Tor, ASN never seen for the user or the tenant'],
            ['Device', '`Device ID` present, `Compliant` = Yes or `Hybrid joined`, device seen in baseline', 'No device ID on a sign-in that normally has one, or a newly registered device'],
            ['MFA', 'Fresh MFA by the user\'s usual method, number matching approved from a nearby location', 'MFA `Previously satisfied` from a new IP (token carries the claim), unexpected new method, MFA denied and reported'],
            ['User agent', 'Same browser and OS family as baseline', 'Scripting clients (`python-requests`, `curl`), headless browsers, OS mismatch with the user\'s devices'],
            ['Interactive vs non-interactive', 'Interactive sign-in first, then refresh traffic from the same IP', 'Non-interactive refresh from an IP that never did an interactive sign-in'],
            ['Session', 'Same session continues from known IPs', 'Same session ID appears from two unrelated IPs (token replay)'],
            ['Timing', 'Business hours in the user\'s time zone, matches calendar or travel', 'Odd hours, immediately after a phishing click, bursts across many users'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Correlate Outside Entra: Audit Logs, Defender XDR, Mailbox and the User',
        where: 'Audit logs  |  security.microsoft.com → Incidents & alerts  |  Exchange Online PowerShell',
        screenshots: [
          {
            src: 'screenshots/idp-risky-user-details.png',
            caption: 'Risky user details: risk history shows every detection and admin action for this user',
          },
        ],
        clicks: [
          '**Check for persistence in the audit log:** Filter `Audit logs` by the user as target for the window. Look for `User registered security info`, `Admin registered security info`, `Register device`, `Add app role assignment`, `Consent to application`. Any of these from the suspect IP is close to proof of compromise.',
          '**Check Defender XDR:** In `Incidents & alerts → Alerts`, filter the user. Look for a phishing URL click (Defender for Office 365) shortly before the sign-in, an AiTM alert, or a `Possible attempt to access Primary Refresh Token` alert from Defender for Endpoint.',
          '**Check the mailbox:** Run `Get-InboxRule -Mailbox <UPN> -IncludeHidden` and check forwarding. New rules that delete, move, or forward mail are a classic post-compromise step.',
          '**Contact the user out of band:** Phone or in person, not email or Teams (both may be in attacker hands). Give them the exact time, app, location and device and ask if it was them. Ask about travel, a new phone, a VPN app, or an MFA prompt they approved without signing in.',
        ],
      },
      {
        stepNumber: 4,
        title: 'Decide the Verdict and Apply It Correctly',
        where: 'Risky sign-ins → [sign-in] → Confirm sign-in compromised / Confirm sign-in safe / Dismiss sign-in risk',
        screenshots: [
          {
            src: 'screenshots/idp-reset-password.png',
            caption: 'Verdict buttons on the risky sign-in and risky user: pick the one that matches the evidence, not the one that clears the alert fastest',
          },
        ],
        clicks: [
          '**True positive → Confirm sign-in compromised:** Raises the user\'s risk and the sign-in\'s aggregate risk to High. Then contain: block sign-in, revoke sessions, remove attacker methods and devices (follow `IDP-02`).',
          '**False positive → Confirm sign-in safe:** Use when the activity was the user and nothing was malicious (verified travel, new laptop, sanctioned VPN). Microsoft treats it as a false positive so similar sign-ins are less likely to be flagged.',
          '**Benign true positive → Dismiss sign-in risk:** Use when the detection was technically right but not malicious, such as an approved penetration test or a known tool. Similar sign-ins keep being evaluated.',
          '**Fix the cause of a false positive:** If the cause was an unmapped VPN or SASE range, add it as a trusted named location (`IDP-03`) so the next one does not fire.',
        ],
        fieldTable: {
          title: 'What Each Verdict Does to the Risk Engine',
          headers: ['Action', 'Use for', 'Effect on risk state', 'Effect on future detections'],
          rows: [
            ['`Confirm sign-in compromised`', 'True positive', 'Sign-in aggregate and user risk set to High; state `Confirmed compromised`', 'Feedback that the detection was correct'],
            ['`Confirm sign-in safe`', 'False positive', 'Sign-in risk cleared', 'Similar sign-ins should not be considered risky'],
            ['`Dismiss sign-in risk`', 'Benign true positive (pen test, approved tool)', 'State `Dismissed`', 'Similar sign-ins keep being evaluated'],
            ['`Confirm user safe`', 'All of a user\'s detections are false positives', 'Removes risk and detections; user returns to learning mode', 'Properties are relearned from scratch'],
            ['`Dismiss user risk`', 'Benign user-level risk', 'State `Dismissed`; password not changed', 'Similar activity keeps being evaluated'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Every Medium or High risky sign-in that was not self-remediated',
          text: 'Self-remediation by MFA clears most sign-in risk automatically. Anything left `At risk`, anything that came from an offline detection after the user was in, and any token-theft detection needs this triage.',
        },
        {
          label: 'Token theft detections even when MFA succeeded',
          text: '`Anomalous token`, `Attacker in the Middle`, `Token issuer anomaly`, `Verified threat actor IP` and `Microsoft Entra threat intelligence` are no longer auto-remediated by an MFA claim. A completed MFA is not evidence of safety for these.',
        },
      ],
      exclusions: [
        {
          tag: 'NEVER BULK-CLEAR',
          color: 'rose',
          item: 'Do not bulk dismiss or bulk confirm safe to clear the queue',
          note: 'Bulk confirm safe sends false feedback and puts users into learning mode, which can hide a real compromise. Bulk dismiss leaves passwords unchanged. Triage individually, or by a proven common cause such as one unmapped egress IP.',
        },
        {
          tag: 'OUT OF BAND ONLY',
          color: 'sky',
          item: 'Never verify with the user by email or Teams',
          note: 'If the account is compromised, the attacker can read and reply. Use a phone number from HR records or speak in person.',
        },
      ],
      nuances: [
        {
          title: 'A successful MFA does not prove the sign-in was the user',
          body: 'An AiTM proxy relays the user\'s own MFA, and a stolen refresh token already carries the MFA claim (`Previously satisfied`). Look at where the MFA happened and whether the session later appears from a different IP, not just whether MFA succeeded.',
        },
        {
          title: 'Aggregate risk can rise after the fact',
          body: 'Offline detections can take up to 48 hours to appear. A sign-in that looked clean at the time can become High. Re-check the user\'s risk history before closing a ticket that is less than two days old.',
        },
        {
          title: 'Low risk ages out on its own',
          body: 'Low risk detections age out after six months. Medium and High stay until remediated or dismissed, so an unworked High is never going to clear itself.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: '`Confirm sign-in safe` / `Dismiss` buttons are greyed out',
        cause: 'The signed-in admin has only a read role such as Global Reader or Security Reader.',
        fix: 'Use Security Operator (least privilege to dismiss risk) or Security Administrator.',
      },
      {
        issue: 'Confirmed safe, but the risky sign-in still shows `At risk` minutes later',
        cause: 'Risk feedback is processed offline.',
        fix: 'Check the `Risk processing state` column and refresh later. Do not apply the verdict twice.',
      },
      {
        issue: 'Whole office flagged with `Atypical travel` every morning',
        cause: 'Branch or SASE egress IP is not a trusted named location, so users appear to jump between cities.',
        fix: 'Confirm the CIDR is dedicated to your tenant, add it as a trusted named location (IDP-03), then confirm the affected sign-ins safe.',
      },
    ],
    diagnosticKql: `// 1) Suspect sign-ins vs the user's 30-day baseline: which properties are new?
// Interactive and non-interactive tables store DeviceDetail / LocationDetails differently,
// so normalise each table before the union.
let Upn = "<USER-UPN>";
let Norm = (T:(*)) {
  T
  | extend DeviceId = tostring(parse_json(tostring(DeviceDetail)).deviceId),
           IsCompliant = tostring(parse_json(tostring(DeviceDetail)).isCompliant),
           TrustType = tostring(parse_json(tostring(DeviceDetail)).trustType),
           Country = tostring(parse_json(tostring(LocationDetails)).countryOrRegion),
           Asn = tostring(AutonomousSystemNumber)
  | project TimeGenerated, Category, UserPrincipalName, IPAddress, Asn, Country, AppDisplayName, UserAgent,
            DeviceId, IsCompliant, TrustType, AuthenticationRequirement, RiskLevelDuringSignIn,
            RiskLevelAggregated, RiskState, SessionId, ResultType
};
let All = union (Norm(SigninLogs)), (Norm(AADNonInteractiveUserSignInLogs)) | where UserPrincipalName =~ Upn;
let Base = All | where TimeGenerated between (ago(30d) .. ago(2d)) and ResultType == 0;
let KnownIPs = toscalar(Base | summarize make_set(IPAddress, 500));
let KnownASNs = toscalar(Base | summarize make_set(Asn, 100));
let KnownDevices = toscalar(Base | where isnotempty(DeviceId) | summarize make_set(DeviceId, 100));
let KnownCountries = toscalar(Base | summarize make_set(Country, 50));
All
| where TimeGenerated > ago(2d)
| extend NewIP = not(set_has_element(KnownIPs, IPAddress)),
         NewASN = not(set_has_element(KnownASNs, Asn)),
         NewDevice = isempty(DeviceId) or not(set_has_element(KnownDevices, DeviceId)),
         NewCountry = not(set_has_element(KnownCountries, Country))
| extend NewProperties = toint(NewIP) + toint(NewASN) + toint(NewDevice) + toint(NewCountry)
| order by NewProperties desc, TimeGenerated desc

// 2) Same session ID seen from more than one ASN (token replay indicator)
// union SigninLogs, AADNonInteractiveUserSignInLogs
// | where TimeGenerated > ago(7d) and UserPrincipalName =~ "<USER-UPN>" and isnotempty(SessionId)
// | summarize IPs=make_set(IPAddress, 20), ASNs=make_set(tostring(AutonomousSystemNumber), 20),
//             First=min(TimeGenerated), Last=max(TimeGenerated) by SessionId
// | where array_length(ASNs) > 1

// 3) Is the suspect IP hitting other users too? (campaign or spray vs one user's travel)
// SigninLogs
// | where TimeGenerated > ago(7d) and IPAddress == "<SUSPECT-IP>"
// | summarize Users=dcount(UserPrincipalName), Failures=countif(ResultType != 0),
//             Successes=countif(ResultType == 0) by IPAddress, tostring(AutonomousSystemNumber)`,
    diagnosticPs: `Connect-MgGraph -Scopes "IdentityRiskEvent.Read.All", "IdentityRiskyUser.Read.All", "AuditLog.Read.All" -NoWelcome
# Evidence pack for one risky user: detections, risk history, recent security-info changes
$Upn = "<USER-UPN>"
$User = Get-MgUser -UserId $Upn
Write-Host "=== RISK DETECTIONS (last 14 days) ===" -ForegroundColor Cyan
$Since = (Get-Date).ToUniversalTime().AddDays(-14).ToString("yyyy-MM-ddTHH:mm:ssZ")
Get-MgRiskDetection -Filter "userId eq '$($User.Id)' and detectedDateTime ge $Since" -All |
  Select-Object DetectedDateTime, RiskEventType, RiskLevel, DetectionTimingType, IpAddress, RequestId, AdditionalInfo |
  Format-Table -AutoSize -Wrap
Write-Host "=== RISK HISTORY (admin and system actions) ===" -ForegroundColor Cyan
Get-MgRiskyUserHistory -RiskyUserId $User.Id |
  Select-Object @{n='Time';e={$_.RiskLastUpdatedDateTime}}, RiskLevel, RiskState, RiskDetail, InitiatedBy |
  Format-Table -AutoSize
Write-Host "=== SECURITY INFO / DEVICE CHANGES (last 14 days) ===" -ForegroundColor Cyan
Get-MgAuditLogDirectoryAudit -Filter "targetResources/any(t:t/id eq '$($User.Id)') and activityDateTime ge $Since" -All |
  Where-Object { $_.ActivityDisplayName -match 'security info|Register device|Consent|authentication method' } |
  Select-Object ActivityDateTime, ActivityDisplayName, @{n='IP';e={$_.InitiatedBy.User.IpAddress}}, Result |
  Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "IdentityRiskyUser.ReadWrite.All" -NoWelcome
# Apply a user-level verdict AFTER investigation. Uncomment exactly one block.
# Never run these in bulk to clear a queue. Sign-in level verdicts are applied in the portal.
$Body = @{ userIds = @((Get-MgUser -UserId "<USER-UPN>").Id) }

# TRUE POSITIVE: sets user risk to High and adds "Admin confirmed user compromised". Then contain with IDP-02.
# Confirm-MgRiskyUserCompromised -BodyParameter $Body

# FALSE POSITIVE (every detection on the user was benign): risk set to none, user returns to learning mode.
# Confirm-MgRiskyUserSafe -BodyParameter $Body

# BENIGN TRUE POSITIVE (approved pen test): dismisses risk, similar activity keeps being evaluated.
# Invoke-MgDismissRiskyUser -BodyParameter $Body

Write-Host "Uncomment exactly one verdict above. Record the evidence in the ticket first." -ForegroundColor Yellow`,
  },
];
