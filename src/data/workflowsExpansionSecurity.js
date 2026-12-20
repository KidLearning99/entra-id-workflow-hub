export const EXPANSION_SECURITY_WORKFLOWS = [
  {
    id: 'CA-08',
    domainId: 'conditional-access',
    scenarioTag: '8. Insider Risk & Adaptive Protection',
    title: 'Insider Risk Condition & Purview Adaptive Protection',
    subtitle: 'Dynamically bind Purview insider risk levels to Conditional Access session controls and blocks',
    oneLiner:
      'Integrates Microsoft Purview Adaptive Protection risk levels with Conditional Access to automatically restrict or block high-risk insiders.',
    theory: [
      {
        heading: 'What the Insider Risk Condition Is and the Problem It Solves',
        body: 'The **Insider risk** condition in Microsoft Entra Conditional Access dynamically evaluates a user\'s **Microsoft Purview Adaptive Protection** risk level (`Minor`, `Moderate`, or `Elevated`) during sign-in and continuous access evaluation. Traditional Conditional Access policies treat every authenticated employee identically regardless of behavioral signals such as mass SharePoint exfiltration, resignation notices from HR connectors, or repeated Data Loss Prevention (DLP) policy violations. Static blocks are too blunt for daily operations, while manual SOC intervention lags hours behind data theft. Binding Conditional Access directly to Purview insider risk closes this gap by automatically escalating access restrictions—such as forcing browser-only sessions, requiring compliant devices, or blocking cloud app access—the moment a user\'s cumulative risk score crosses a defined threshold.',
      },
      {
        heading: 'How Purview Adaptive Protection Signals Reach Entra ID Under the Hood',
        body: 'Microsoft Purview Insider Risk Management continuously ingests telemetry from Microsoft 365 audit logs, Microsoft Defender for Endpoint, HR resignation connectors, and Purview DLP. When an insider risk policy triggers and **Adaptive Protection** is enabled, Purview computes an automated risk level (`Elevated`, `Moderate`, or `Minor`) based on activity severity, alert volume, and confirmed DLP matches. Purview publishes that risk classification as an identity risk signal consumed by the Entra ID Conditional Access evaluation engine. When the user next requests a token or hits a Continuous Access Evaluation (CAE) boundary, Conditional Access checks the `insiderRiskLevels` condition and enforces the configured Grant or Session control. Once the analyst resolves or dismisses the insider risk case—or the configured risk expiration window elapses—the user\'s risk level returns to none and normal access resumes automatically.',
      },
      {
        heading: 'Key Concepts: Risk Levels, Graduated Controls, and Policy Alignment',
        body: 'Adaptive Protection maps users into three discrete risk tiers: **Elevated**, **Moderate**, and **Minor**. Each tier is configured in Purview using customizable criteria such as high-severity alerts, sequence-based exfiltration detections, or confirmed policy violations. Rather than applying a single binary block to all three tiers, enterprise architectures pair each tier with graduated Conditional Access policies. For example, **Minor** risk may trigger no Conditional Access block while Purview DLP displays policy tips; **Moderate** risk can enforce **Use Conditional Access App Control** (`Block downloads`) or **Use app enforced restrictions** in SharePoint and Exchange Online; and **Elevated** risk can enforce **Block access** on sensitive engineering repositories or **Require authentication context** backed by phishing-resistant MFA and compliant devices.',
      },
      {
        heading: 'Cross-Service Interactions with Purview DLP, Defender for Cloud Apps, and CAE',
        body: 'The Insider risk condition sits at the intersection of Entra ID, Microsoft Purview, and Microsoft Defender for Cloud Apps (MDA). In Purview, Adaptive Protection simultaneously drives dynamic DLP rules (for example, blocking USB copy or print for Elevated users) while Entra ID enforces cloud access boundaries. When paired with **Conditional Access App Control** (`mcas`), Defender for Cloud Apps proxies browser sessions for `Moderate` or `Elevated` users to block file downloads, cut/copy, and printing from SaaS apps in real time. Because Purview risk level transitions are evaluated at token issuance and supported CAE checkpoints, pairing Insider risk policies with **Sign-in frequency** (`1 hour`) or **CAE Strict enforcement** prevents a departing employee from riding an existing 90-day refresh token after their risk level spikes.',
      },
      {
        heading: 'Licensing, Prerequisites, and Operational Limits',
        body: 'Using the **Insider risk** condition in Conditional Access requires both **Microsoft Entra ID P1** (or P2) and **Microsoft Purview Insider Risk Management** licensing—specifically **Microsoft 365 E5**, **Microsoft 365 E5 Compliance**, or the **Microsoft Purview Suite** (formerly E5 Information Protection & Governance) add-on. Adaptive Protection must be explicitly enabled in the Microsoft Purview portal under `Insider Risk Management → Adaptive Protection`, and at least one active Insider Risk policy must be running to generate risk levels. Risk level propagation from Purview to Entra ID is not instantaneous; initial calculation after enabling Adaptive Protection takes up to 24–48 hours, and incremental risk-level updates typically propagate within 15–60 minutes depending on Purview analytics ingestion latency.',
      },
      {
        heading: 'Design Guidance and Common Misconceptions',
        body: 'A common misconception is that enabling the **Insider risk** condition in Entra ID automatically turns on Purview Insider Risk Management or classifies users. Without an active Adaptive Protection configuration and properly tuned Purview policies (such as *Data theft by departing users* or *Data leaks*), the condition evaluates against an empty set and never triggers. Another frequent mistake is setting `Elevated` risk to `Block access` across **All resources** immediately, which can lock out a user before HR or Legal completes an investigation and tip off the suspect. Best practice is to start in **Report-only** mode, scope initial enforcement to high-value crown-jewel apps (SharePoint, GitHub Enterprise, CRM, source repositories) using download blocks for `Moderate` risk and targeted blocks or strict session limits for `Elevated` risk, while always excluding break-glass accounts.',
      },
    ],
    examples: [
      {
        title: 'Biotech R&D Firm Blocking Clinical Data Exfiltration by Departing Scientists',
        situation: 'A 3,500-seat pharmaceutical company integrated Workday resignation dates into Microsoft Purview Insider Risk Management and needed automatic cloud containment if a departing researcher began bulk-downloading SharePoint clinical trial folders.',
        configuration: 'Policy 1 (`CA08a-InsiderRisk-Moderate-BlockDownloads`):\n- Users: `All users`, Exclude `SG-Tier0-BreakGlass`\n- Target resources: `Office 365 SharePoint Online`, `Box`, `Salesforce`\n- Conditions → Insider risk: `Moderate`\n- Session: `Use Conditional Access App Control → Block downloads` + `Sign-in frequency = 4 hours`\nPolicy 2 (`CA08b-InsiderRisk-Elevated-BlockCrownJewels`):\n- Target resources: `Clinical-Trial-Vault`, `GitHub Enterprise`, `Azure DevOps`\n- Conditions → Insider risk: `Elevated`\n- Grant: `Block access`',
        result: 'When a resigning scientist downloaded 180 sensitive PDFs in 20 minutes, Purview elevated their risk level to `Elevated` within 35 minutes. Subsequent attempts to access `Clinical-Trial-Vault` and `GitHub Enterprise` were blocked with `AADSTS53003`, while their email remained accessible for HR offboarding communications.',
      },
      {
        title: 'Financial Advisory Group Enforcing App-Enforced Restrictions on Moderate Risk',
        situation: 'A 1,800-employee wealth management firm wanted a frictionless control for `Moderate` insider risk users that prevented local file downloads from SharePoint and Outlook Web without routing traffic through a reverse proxy.',
        configuration: 'Policy `CA08-InsiderRisk-Moderate-WebOnly`:\n- Users: `All users`, Exclude `SG-Tier0-BreakGlass`, `SG-Executive-LegalHold-Exempt`\n- Target resources: `Office 365 SharePoint Online`, `Office 365 Exchange Online`\n- Conditions → Insider risk: `Moderate`, `Elevated`\n- Conditions → Client apps: `Browser`\n- Session: `Use app enforced restrictions`',
        result: 'Users flagged at `Moderate` risk could still read client portfolios in the browser to continue legitimate work, but SharePoint and OWA automatically disabled Download, Print, and Sync buttons until the Purview alert was triaged and resolved.',
      },
      {
        title: 'Defense Contractor Pairing Insider Risk with Phishing-Resistant Auth Context',
        situation: 'A 5,000-seat aerospace supplier required that any engineer transitioning to `Minor` or `Moderate` insider risk be prevented from accessing ITAR-tagged SharePoint sites from unmanaged devices and forced to re-authenticate every hour.',
        configuration: 'Policy `CA08-InsiderRisk-ITAR-StepUp`:\n- Target resources: `Authentication context → C1-ITAR-Controlled`\n- Conditions → Insider risk: `Minor`, `Moderate`\n- Grant: `Require authentication strength = Phishing-resistant MFA` + `Require device to be marked as compliant` (`Require all selected controls`)\n- Session: `Sign-in frequency = 1 hour`',
        result: 'Engineers flagged for anomalous printing or USB activity were immediately restricted to Intune-compliant workstations with FIDO2 verification every 60 minutes when accessing ITAR sites, cutting unmanaged-session exposure to zero.',
      },
    ],
    license: 'Entra ID P1/P2 + Microsoft 365 E5 / Purview Suite',
    minRole: 'Conditional Access Administrator + Insider Risk Management Admin',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/Policies',
    hasSignInAnalyzer: true,
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Adaptive Protection & Verify Risk Levels in Purview',
        where: 'purview.microsoft.com → Insider Risk Management → Adaptive Protection → Risk levels',
        screenshots: [
          {
            src: 'screenshots/ad-ca-create-new.png',
            caption: 'Entra Conditional Access policy creation entry point after enabling Adaptive Protection in Purview',
          },
        ],
        clicks: [
          '**Turn on Adaptive Protection:** In the Microsoft Purview portal, navigate to `Insider Risk Management → Adaptive Protection → Settings` and turn **Adaptive Protection** to `On`.',
          '**Review risk definitions:** Open `Risk levels` and confirm thresholds for `Elevated`, `Moderate`, and `Minor` (default criteria map high-severity alerts and confirmed sequence exfiltration to `Elevated`).',
          '**Verify Entra integration:** Confirm the Adaptive Protection integration status shows active policies feeding risk levels; allow up to 24–48 hours for initial baseline scoring.',
        ],
        fieldTable: {
          title: 'Purview Adaptive Protection Risk Level Mapping',
          headers: ['Purview Risk Level', 'Typical Triggering Signals', 'Recommended CA Control'],
          rows: [
            ['`Minor`', 'Low-severity alert or single unconfirmed DLP policy match', 'Monitor in Report-only or enforce `Sign-in frequency = 4h` on sensitive apps'],
            ['`Moderate`', 'Medium-severity alert or 2+ cumulative exfiltration indicators', '`Use Conditional Access App Control (Block downloads)` or `App enforced restrictions`'],
            ['`Elevated`', 'High-severity alert, confirmed data theft sequence, or HR resignation + bulk download', '`Block access` on crown-jewel apps or `Phishing-resistant MFA + Compliant device + 1h SIF`'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Configure the Insider Risk Condition in Conditional Access',
        where: 'Entra Admin Center → Protection → Conditional Access → + Create new policy → Conditions → Insider risk',
        screenshots: [
          {
            src: 'screenshots/idp-signin-risk-cond.png',
            caption: 'Conditional Access Conditions blade where Insider risk is configured alongside Identity Protection risk conditions',
          },
        ],
        clicks: [
          '**Name & scope users:** Create `CA08-InsiderRisk-Elevated-RestrictCrownJewels`, include `All users`, and exclude `SG-Tier0-BreakGlass`.',
          '**Scope target resources:** Select crown-jewel cloud apps (for example, SharePoint Online, GitHub Enterprise, Azure DevOps, or an Authentication Context) rather than locking out HR/offboarding email.',
          '**Enable Insider risk condition:** Open `Conditions → Insider risk`, toggle **Configure** to `Yes`, and select `Elevated` (create a separate policy for `Moderate`).',
        ],
      },
      {
        stepNumber: 3,
        title: 'Assign Graduated Grant or Session Controls',
        where: 'Access controls → Grant / Session',
        screenshots: [
          {
            src: 'screenshots/ca-cae-strict-location.png',
            caption: 'Session controls blade configuring Sign-in frequency, App Control, and CAE enforcement',
          },
        ],
        clicks: [
          '**Apply containment control:** For `Moderate` risk, open `Session` and enable `Use Conditional Access App Control → Block downloads` (or `Use app enforced restrictions` for SharePoint/Exchange).',
          '**Enforce token freshness:** Under `Session`, enable `Sign-in frequency` set to `1 hour` (or `4 hours`) so active tokens are re-evaluated promptly after a risk spike.',
          '**Configure Elevated block:** For the `Elevated` crown-jewel policy, open `Grant` and select `Block access` (or require `Phishing-resistant MFA` + `Compliant device`).',
        ],
        fieldTable: {
          title: 'Insider Risk Containment Control Comparison',
          headers: ['Control Type', 'Required License', 'Behavior When Risk Escalates'],
          rows: [
            ['`Grant: Block access`', 'Entra ID P1 + Purview IRM', 'Immediately blocks new token requests (`AADSTS53003`) for targeted apps'],
            ['`Session: App enforced restrictions`', 'Entra ID P1 + M365 E5', 'SharePoint & Exchange Online disable Download, Print, and Sync in browser'],
            ['`Session: CA App Control (MDA)`', 'Defender for Cloud Apps + Purview IRM', 'Reverse-proxies browser sessions across M365 and 3rd-party SaaS to block exfiltration'],
            ['`Session: Sign-in frequency = 1h`', 'Entra ID P1 + Purview IRM', 'Forces re-authentication and fresh risk evaluation every 60 minutes'],
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Stage in Report-Only & Validate Risk Propagation',
        where: 'Enable policy → Report-only → View policy impact',
        screenshots: [
          {
            src: 'screenshots/ms-report-only-impact.png',
            caption: 'Conditional Access Report-only impact view validating affected users before enforcement',
          },
        ],
        clicks: [
          '**Enable Report-only:** Set `Enable policy` to **Report-only** and click **Create**.',
          '**Monitor Policy Impact:** Review `View policy impact` and `Sign-in logs → Report-only` tab over 7–14 days to validate Purview false-positive rates before flipping to `On`.',
          '**Verify end-to-end:** Trigger a controlled test user into `Moderate` or `Elevated` risk in a Purview test policy, wait 30–60 minutes, and confirm `AADSTS53003` or session restriction in Sign-in logs.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Regulated & IP-Heavy Orgs', text: 'Deploy when Microsoft Purview Insider Risk Management is licensed and active with HR resignation or DLP telemetry.' },
        { label: 'Tiered Enforcement', text: 'Use separate Conditional Access policies for Moderate (session/download restriction) and Elevated (crown-jewel block) risk levels.' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: 'Break-Glass Emergency Accounts', note: 'Never allow an automated Purview risk score to lock out emergency tenant recovery accounts.' },
        { tag: 'CONDITIONAL EXCLUDE', color: 'sky', item: 'Core HR / Legal Offboarding Apps', note: 'Exclude Workday/HR portals or Teams if HR needs to conduct an exit interview with an Elevated-risk employee.' },
        { tag: 'NEVER EXCLUDE', color: 'rose', item: 'Executives, Engineers, or Privileged Admins', note: 'High-privilege and R&D staff carry the highest intellectual property exfiltration impact.' },
      ],
      nuances: [
        {
          title: 'Insider Risk Is Distinct from Identity Protection User Risk',
          body: 'Entra ID Protection User Risk (`userRiskLevels`) detects external credential compromise (leaked credentials, threat intelligence). Conditional Access Insider Risk (`insiderRiskLevels`) exclusively consumes Microsoft Purview Adaptive Protection behavioral risk levels. Both conditions can coexist in separate policies without conflict.',
        },
        {
          title: 'Propagation Delay Requires Sign-In Frequency Discipline',
          body: 'Purview computes Adaptive Protection risk levels asynchronously (typically 15–60 minutes after a qualifying alert). If a user already holds a long-lived session token for a non-CAE app, Conditional Access will not re-evaluate until token refresh—making a 1–4 hour Sign-in frequency essential on crown-jewel apps.',
        },
        {
          title: 'Case Resolution Automatically Releases the Block',
          body: 'When a Purview Insider Risk analyst dismisses an alert, resolves a case as benign, or the configured risk level expiration window passes, Purview clears the user\'s Adaptive Protection risk level and Conditional Access stops matching the policy without manual Entra group removal.',
        },
        {
          title: 'Anonymization in Purview Does Not Break Entra Enforcement',
          body: 'Even when Purview Insider Risk Management has user anonymization enabled for privacy compliance, the backend Adaptive Protection engine maps the underlying Entra Object ID to the Conditional Access evaluation service without exposing the user\'s identity to Purview analysts.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Insider risk condition is greyed out or unavailable in Conditional Access portal',
        cause: 'Tenant lacks Microsoft Purview Insider Risk Management licensing or Adaptive Protection has not been enabled in the Purview portal.',
        fix: 'Verify M365 E5 / Purview Suite licensing, enable `Insider Risk Management → Adaptive Protection` in `purview.microsoft.com`, and wait up to 24 hours for tenant provisioning.',
        verify: 'Refresh `Protection → Conditional Access → Conditions` and confirm `Insider risk` is selectable with `Minor`, `Moderate`, and `Elevated` checkboxes.',
      },
      {
        issue: 'User is marked Elevated in Purview but Conditional Access policy shows Not applied',
        cause: 'Risk level propagation latency (15–60 min), user is in an excluded group, or the user is reusing an existing non-CAE refresh token.',
        fix: 'Wait 45 minutes after Purview risk elevation, confirm the user is not excluded, and run `Revoke-MgUserSignInSession` if immediate cutover is required.',
        verify: 'Check `SigninLogs` for the user and confirm `ConditionalAccessPolicies` lists the policy with `result == "failure"` (`AADSTS53003`) or `reportOnlyFailure`.',
      },
      {
        issue: 'Elevated insider risk user is locked out of HR exit-interview Teams meeting',
        cause: 'The `Elevated` block policy targeted `All resources` instead of scoping to crown-jewel data repositories.',
        fix: 'Change `Target resources` to specific high-value apps (SharePoint, GitHub, Azure DevOps, CRM) or exclude Microsoft Teams / HR portal from the block policy.',
        verify: 'Run Conditional Access **What If** for the user against Microsoft Teams (confirm `Not applied`) and SharePoint Online (confirm `Block`).',
      },
      {
        issue: 'App enforced restrictions do not hide the SharePoint Download button for Moderate risk users',
        cause: 'SharePoint Online tenant-level Conditional Access control (`Set-SPOTenant -ConditionalAccessPolicy AllowLimitedAccess`) is not configured.',
        fix: 'Connect to SharePoint Online PowerShell and run `Set-SPOTenant -ConditionalAccessPolicy AllowLimitedAccess` so SharePoint honors the Entra session claim.',
        verify: 'Sign in as a `Moderate`-risk test user to SharePoint Online in a browser and confirm the yellow limited-access banner appears with Download disabled.',
      },
      {
        issue: 'User remains blocked after Purview analyst dismissed the insider risk alert',
        cause: 'Purview Adaptive Protection expiration/reset sync takes 15–60 minutes, or another active Purview policy is still keeping the user at `Elevated`.',
        fix: 'In `purview.microsoft.com → Adaptive Protection → Users`, check the user\'s current effective risk level and confirm all open alerts are resolved or manually reset the user\'s risk level.',
        verify: 'Confirm the user no longer appears in `Adaptive Protection → Users` at `Elevated` and test sign-in succeeds with `ResultType = 0`.',
      },
      {
        issue: 'Graph API deployment of Insider risk policy fails with HTTP 400 BadRequest',
        cause: 'The `insiderRiskLevels` property was sent to the `v1.0` endpoint before schema support or with an invalid enum casing.',
        fix: 'Use the Microsoft Graph `beta` endpoint (`https://graph.microsoft.com/beta/identity/conditionalAccess/policies`) with lowercase values: `"minor"`, `"moderate"`, `"elevated"`.',
        verify: 'Confirm HTTP 201 Created response and inspect `conditions.insiderRiskLevels` in the returned JSON object.',
      },
      {
        issue: 'Defender for Cloud Apps proxy does not intercept Moderate risk user on native desktop apps',
        cause: 'Conditional Access App Control (`mcas`) only proxies browser sessions (`Browser` client app), not desktop fat clients.',
        fix: 'Pair the browser App Control policy with a companion policy blocking `Mobile apps and desktop clients` for `Elevated` risk or requiring compliant devices with DLP endpoint controls.',
        verify: 'Inspect `SigninLogs` filtered by `ClientAppUsed == "Mobile Apps and Desktop clients"` and confirm the companion policy enforces the expected grant control.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(14d)
| mv-expand Policy = ConditionalAccessPolicies
| where Policy.displayName has "InsiderRisk"
| extend PolicyResult = tostring(Policy.result), PolicyName = tostring(Policy.displayName)
| where PolicyResult in ("failure", "reportOnlyFailure", "reportOnlyInterrupted", "success")
| summarize Events=count(), Blocked=countif(ResultType == 53003), Apps=make_set(AppDisplayName, 8)
  by UserPrincipalName, PolicyName, PolicyResult
| order by Events desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Policy.Read.All","AuditLog.Read.All" -NoWelcome
$Policies = (Invoke-MgGraphRequest -Method GET -Uri "https://graph.microsoft.com/beta/identity/conditionalAccess/policies" -OutputType PSObject).value
$Policies | Where-Object { $_.conditions.insiderRiskLevels } |
  Select-Object displayName, state, @{N='InsiderRiskLevels';E={$_.conditions.insiderRiskLevels}}, @{N='GrantControls';E={$_.grantControls.builtInControls -join ','}} |
  Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
$Body = @{
    displayName = "CA08-InsiderRisk-Elevated-BlockCrownJewels"
    state       = "enabledForReportingButNotEnforced"
    conditions  = @{
        users             = @{ includeUsers = @("All"); excludeGroups = @("<BREAK-GLASS-GROUP-ID>") }
        applications      = @{ includeApplications = @("00000003-0000-0ff1-ce00-000000000000") } # SharePoint Online
        insiderRiskLevels = "elevated"
    }
    grantControls = @{ operator = "OR"; builtInControls = @("block") }
} | ConvertTo-Json -Depth 10
Invoke-MgGraphRequest -Method POST -Uri "https://graph.microsoft.com/beta/identity/conditionalAccess/policies" -Body $Body -ContentType "application/json"`,
  },

  {
    id: 'CA-09',
    domainId: 'conditional-access',
    scenarioTag: '9. What-If, Templates & Safe Rollout',
    title: 'CA Governance: Templates, What-If & Safe Rollout',
    subtitle: 'Prevent tenant-wide lockouts with policy templates, What-If simulation, Report-only impact, and deployment rings',
    oneLiner:
      'Establishes safe Conditional Access change management using policy templates, What-If evaluation, Report-only telemetry, and phased rollout rings.',
    theory: [
      {
        heading: 'Why Conditional Access Governance Prevents Tenant Lockouts',
        body: 'Conditional Access operates as a real-time authorization gate for every interactive and non-interactive token request in Microsoft Entra ID. A single misconfigured policy—such as blocking **All users** without break-glass exclusions, targeting **All resources** with an overly strict device filter, or accidentally combining conflicting grant controls—can lock out an entire workforce and every Global Administrator within seconds. Because Entra ID evaluates all enabled policies simultaneously using logical AND across policies, adding one new policy can unexpectedly interact with existing policies. Mature identity teams eliminate ad-hoc portal edits by standardizing on Microsoft-curated **Policy Templates**, pre-change **What-If** simulations, **Report-only** impact analysis, and ring-based promotion.',
      },
      {
        heading: 'How Policy Evaluation, Report-Only Mode, and What-If Work Under the Hood',
        body: 'When a user authenticates, the Entra ID Conditional Access engine evaluates all `enabled` and `enabledForReportingButNotEnforced` (Report-only) policies in parallel. Enforced policies determine whether token issuance succeeds, prompts for a claim challenge, or fails with `AADSTS53003`. Report-only policies run through the exact same condition-matching logic and record their simulated verdict (`reportOnlySuccess`, `reportOnlyFailure`, `reportOnlyInterrupted`, or `reportOnlyNotApplied`) inside the `ConditionalAccessPolicies` array of every sign-in event without altering the user experience. The **What-If** evaluation API (`evaluate` endpoint) executes a synthetic dry-run against a specified user, cloud app, IP address, device platform, client app, and sign-in risk level, returning both `Policies that will apply` and `Policies that will not apply` with exact exclusion reasons.',
      },
      {
        heading: 'Key Concepts: Templates, Deployment Rings, and Coverage Gaps',
        body: 'Microsoft Entra ID provides built-in **Conditional Access Templates** organized by Zero Trust category (Secure foundation, Zero Trust, Remote work, Protect administrators, Emerging threats) that deploy pre-populated in `Report-only` mode with automatic current-admin exclusion prompts. **Phased rollout rings** structure deployment across four predictable groups: Ring 0 (Identity & Security Admins, 5–20 users), Ring 1 (IT Pilot & Early Adopters, 5–10% of workforce), Ring 2 (Broad Business Pilot, 25–30%), and Ring 3 (All Users, 100% with break-glass exclusions). Meanwhile, the **Conditional Access Coverage** tab and **Insights and Reporting** workbook visualize what percentage of tenant sign-ins are protected by enforced policies versus uncovered gaps.',
      },
      {
        heading: 'Cross-Service Interactions with Graph API, DevOps Pipelines, and Change Auditing',
        body: 'In enterprise tenants, Conditional Access governance integrates directly with **Microsoft Graph API** (`/identity/conditionalAccess/policies`), **Microsoft365DSC** or **Terraform (`azuread_conditional_access_policy`)**, and **Entra Audit Logs**. Every policy creation, modification, or state transition emits an `Add conditional access policy` or `Update conditional access policy` event in `AuditLogs` containing the full before-and-after JSON diff (`modifiedProperties`). Exporting `SigninLogs` and `AuditLogs` to Log Analytics unlocks the **Conditional Access Insights and Reporting** workbook, allowing identity architects to slice Report-only failure counts by application, legacy client, country, or operating system platform before promoting any policy from Ring 1 to Ring 3.',
      },
      {
        heading: 'Licensing, Quotas, and Operational Constraints',
        body: 'Conditional Access Templates, What-If, Report-only mode, and the Coverage blade are included with **Microsoft Entra ID P1** and **P2**. Each tenant supports a maximum of **195 Conditional Access policies** (hard service limit), making policy consolidation and naming hygiene critical as tenants scale. Report-only mode does **not** evaluate session controls that require active redirection (such as Defender for Cloud Apps reverse proxy) or interactive user-prompt flows beyond recording `reportOnlyInterrupted`. Additionally, the **View policy impact** preview panel inside a policy blade aggregates up to 7 days of sign-in data natively, while longer 30–90 day impact studies require streaming `SigninLogs` to a Log Analytics workspace.',
      },
      {
        heading: 'Design Guidance and Common Governance Pitfalls',
        body: 'The most dangerous pitfall is creating a policy directly in `On` state or skipping `AADNonInteractiveUserSignInLogs` during Report-only analysis—many service accounts, MacOS Office clients, and background mobile sync flows only appear in non-interactive logs. Another common error is relying on per-user exclusions instead of standardized, auditable security groups (for example, `SG-CA-Exclude-BreakGlass` and `SG-CA-Ring1-Pilot`), which leads to silent policy drift and orphaned exclusions. Best practice is to enforce a strict naming convention (`CA##-Persona-Scope-Control`), require a minimum 7-day Report-only soak period per ring, export a JSON backup of all policies prior to any major change, and validate every change with What-If against both a standard user and a break-glass account.',
      },
    ],
    examples: [
      {
        title: '12,000-Seat Manufacturing Enterprise Rolling Out Phishing-Resistant MFA in 4 Rings',
        situation: 'A global manufacturer needed to transition all employees from SMS/voice MFA to FIDO2 and Windows Hello for Business without disrupting factory floor shift handovers.',
        configuration: 'Policy `CA09-Global-AllApps-PhishingResistantMFA`:\n- Naming convention: `CA<Num>-<Persona>-<Target>-<Control>`\n- Week 1 (Report-only): `All users`, inspect `View policy impact` and Insights workbook\n- Week 2 (Ring 0 `On`): Include `SG-CA-Ring0-IdentityAdmins` (18 users)\n- Week 3 (Ring 1 `On`): Include `SG-CA-Ring1-IT-Pilot` (650 users)\n- Week 5 (Ring 3 `On`): Switch Include to `All users`, Exclude `SG-Tier0-BreakGlass` + `SG-CA-TempExempt-HardwarePending`',
        result: 'Report-only telemetry caught 42 warehouse kiosk accounts running legacy browser versions before Ring 2 cutover. IT migrated those kiosks to Windows Shared PC mode in Week 4, achieving 99.8% zero-ticket cutover in Ring 3.',
      },
      {
        title: 'Healthcare Network Using What-If to Diagnose Conflicting Device Compliance Policies',
        situation: 'After deploying a new Microsoft Template policy (`Require compliant or hybrid joined device for admins`), helpdesk technicians reported unexpected blocks when accessing Intune from macOS laptops.',
        configuration: 'What-If Simulator inputs:\n- User: `tech.admin@contosohealth.org`\n- Cloud app: `Microsoft Intune` (`0000000a-0000-0000-c000-000000000000`)\n- Device platform: `macOS`, Client app: `Browser`\n- IP address: `198.51.100.24` (Home ISP)',
        result: 'What-If immediately showed two overlapping policies applying simultaneously: the new template required `Compliant device` while a legacy policy blocked `macOS` outside corporate IPs. Consolidating the legacy policy resolved the outage in 10 minutes.',
      },
      {
        title: 'Retail Chain Backing Up & Promoting Policies via Graph JSON Snapshots',
        situation: 'Following an accidental portal edit that broke POS tablet authentication for 40 minutes, a 9,000-seat retailer instituted automated nightly Conditional Access JSON backups and change alerts.',
        configuration: 'Automated nightly export via `Get-MgIdentityConditionalAccessPolicy | ConvertTo-Json -Depth 10` committed to an internal Git repo, paired with a Sentinel alert on `AuditLogs | where OperationName has "conditional access policy"`.',
        result: 'Every portal modification now produces a tracked diff within 5 minutes and can be rolled back to the exact pre-change JSON state in under 60 seconds via `Update-MgIdentityConditionalAccessPolicy`.',
      },
    ],
    license: 'Entra ID P1 / P2',
    minRole: 'Conditional Access Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ConditionalAccess/ConditionalAccessBlade/~/Overview',
    hasSignInAnalyzer: true,
    steps: [
      {
        stepNumber: 1,
        title: 'Baseline Tenant Posture & Deploy from Policy Templates',
        where: 'Protection → Conditional Access → Overview / Templates',
        screenshots: [
          {
            src: 'screenshots/ms-ca-overview.png',
            caption: 'Conditional Access Overview blade showing policy summary, alerts, and coverage posture',
          },
          {
            src: 'screenshots/ms-ca-policies-list.png',
            caption: 'Standardized Conditional Access policy list using persona-based naming conventions',
          },
        ],
        clicks: [
          '**Audit existing inventory:** Open `Protection → Conditional Access → Policies` and verify total policy count stays well below the 195-policy tenant limit.',
          '**Start from a Template:** Click `New policy from template`, choose a Zero Trust scenario (for example, *Require MFA for admins*), and click **Review + create** — templates default safely to **Report-only**.',
          '**Apply naming standard:** Rename the created policy to `CA##-Persona-Scope-Control` and explicitly add `SG-Tier0-BreakGlass` under `Users → Exclude`.',
        ],
        fieldTable: {
          title: 'Enterprise Conditional Access Phased Rollout Ring Standard',
          headers: ['Ring', 'Target Group / Scope', 'Soak Duration', 'Exit Criteria'],
          rows: [
            ['Report-only', '`All users` (`State = Report-only`)', '7–14 days', 'Zero unexpected `reportOnlyFailure` spikes in `SigninLogs` and non-interactive logs'],
            ['Ring 0', '`SG-CA-Ring0-IdentityAdmins` (5–20 users)', '3–5 days', 'Admin workflows, PIM activation, and break-glass exclusion verified via What-If'],
            ['Ring 1', '`SG-CA-Ring1-IT-Pilot` (5–10% workforce)', '7 days', 'Helpdesk runbook validated across Windows, macOS, iOS, and Android'],
            ['Ring 2', '`SG-CA-Ring2-BusinessPilot` (25–30%)', '7 days', 'Departmental SaaS & LOB apps verified with <0.5% support ticket rate'],
            ['Ring 3', '`All users` (Excl. `SG-Tier0-BreakGlass`)', 'Production', 'Monitored continuously in Coverage tab & Insights workbook'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Simulate Policy Behavior with the What-If Tool',
        where: 'Protection → Conditional Access → Policies → What If',
        screenshots: [
          {
            src: 'screenshots/ms-what-if-conditions.png',
            caption: 'What-If Simulator configuration: user, cloud app, IP, device platform, and client app',
          },
          {
            src: 'screenshots/ms-what-if-result.png',
            caption: 'What-If evaluation output listing Policies that will apply and Policies that will not apply',
          },
        ],
        clicks: [
          '**Set synthetic context:** Click **What If** on the top command bar, select a representative test user, target cloud app, external IP address, device platform, and client app.',
          '**Run evaluation:** Click **What If** at the bottom and inspect `Policies that will apply` (check both `Enabled` and `Report-only` badges) and `Policies that will not apply` (inspect exact reason codes).',
          '**Verify break-glass immunity:** Re-run What-If with both break-glass accounts and confirm **zero** blocking or MFA policies appear under `Policies that will apply`.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Analyze Report-Only Impact & Per-Sign-In Verdicts',
        where: 'Policy blade → View policy impact / Sign-in logs → Report-only tab',
        screenshots: [
          {
            src: 'screenshots/ms-report-only-impact.png',
            caption: 'Policy-level Report-only impact summary displaying affected users and failure counts',
          },
          {
            src: 'screenshots/ms-report-only-signin.png',
            caption: 'Individual Sign-in log event showing Report-only policy evaluation result',
          },
        ],
        clicks: [
          '**Open Policy Impact:** Inside the Report-only policy, click **View policy impact** to review total users evaluated, `Success`, `Failure`, and `User action required` counts.',
          '**Drill into failures:** Open `Sign-in logs`, click an affected event, and select the **Report-only** tab to see which grant control failed (for example, device compliance missing or MFA not satisfied).',
          '**Check non-interactive logs:** Run the KQL diagnostic query across both `SigninLogs` and `AADNonInteractiveUserSignInLogs` before promoting to Ring 0.',
        ],
        fieldTable: {
          title: 'Report-Only Evaluation States in Sign-In Logs',
          headers: ['Report-Only Result', 'Meaning During Simulation', 'Action Required Before Cutover'],
          rows: [
            ['`reportOnlySuccess`', 'All grant controls were already satisfied by the sign-in', 'Safe to enforce — zero user disruption expected'],
            ['`reportOnlyInterrupted`', 'User would have been prompted (MFA, Terms of Use, Auth Strength)', 'Communicate expected prompt to Ring users; verify MFA registration'],
            ['`reportOnlyFailure`', 'Sign-in would have been blocked (`AADSTS53003`)', 'Investigate root cause (legacy app, unmanaged device, service account) before enforcing'],
            ['`reportOnlyNotApplied`', 'Conditions did not match or user/app was excluded', 'Confirm scope is intentional and not a missed exclusion/inclusion'],
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Audit Policy Coverage & Promote Through Rings',
        where: 'Protection → Conditional Access → Overview → Coverage tab',
        screenshots: [
          {
            src: 'screenshots/ca-coverage-tab.png',
            caption: 'Conditional Access Coverage tab highlighting top apps protected vs. unprotected by CA policies',
          },
        ],
        clicks: [
          '**Inspect Coverage tab:** Open `Conditional Access → Overview → Coverage` to identify high-traffic applications with zero enforced Conditional Access policies.',
          '**Promote ring by ring:** Move the policy from `Report-only` to `On` scoped to `SG-CA-Ring0-IdentityAdmins`, then expand to Ring 1, Ring 2, and finally `All users`.',
          '**Snapshot before cutover:** Run the Graph PowerShell backup command before every Ring 3 promotion so a clean JSON rollback point exists.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Every Policy Change', text: 'Require What-If validation and at least 7 days of Report-only analysis for every new policy or scope expansion.' },
        { label: 'Policy Consolidation', text: 'Audit quarterly against the 195-policy tenant limit and consolidate overlapping persona policies.' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: '2 Cloud-Only Break-Glass Accounts', note: 'Validate break-glass exclusion with What-If on every single policy prior to enabling.' },
        { tag: 'CONDITIONAL EXCLUDE', color: 'sky', item: 'Time-Bound Exception Group (`SG-CA-TempExempt-*`)', note: 'Pair temporary rollout exceptions with an Entra Access Review expiring every 30 days.' },
        { tag: 'NEVER EXCLUDE', color: 'rose', item: 'Permanent Per-User Exclusions', note: 'Direct user exclusions bypass group governance and silently accumulate unmonitored security gaps.' },
      ],
      nuances: [
        {
          title: 'Logical AND Across Policies Can Create Hidden Blocks',
          body: 'Entra ID evaluates all matching Conditional Access policies independently and requires the user to satisfy every matching policy. Two policies that look harmless in isolation (e.g., one requiring Compliant Device and another requiring Hybrid Joined Device) can create an impossible condition for cloud-only laptops.',
        },
        {
          title: 'Report-Only Mode Does Not Simulate Session Redirection',
          body: 'Session controls such as Conditional Access App Control (`mcas`) or Sign-in frequency cannot be passively simulated without altering browser routing. Report-only logs confirm whether conditions matched (`reportOnlySuccess`), not whether a third-party SaaS app behaves cleanly behind the MDA reverse proxy.',
        },
        {
          title: 'What-If Uses Current Group Membership and Static Inputs',
          body: 'The What-If tool evaluates policy rules against the synthetic attributes you supply (IP, OS, client app). It does not reflect dynamic device compliance states or cached MFA claims on a user\'s actual workstation unless you explicitly toggle those attributes in the simulator.',
        },
        {
          title: '195-Policy Tenant Quota Includes Disabled and Report-Only Policies',
          body: 'Policies left in `Off` or `Report-only` state count toward the hard 195-policy limit per Entra tenant. Archive deprecated policies as JSON in source control and delete unused drafts regularly.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Policy worked cleanly in Report-only but broke background apps when switched On',
        cause: 'Only interactive `SigninLogs` were reviewed during Report-only; `AADNonInteractiveUserSignInLogs` failures were overlooked.',
        fix: 'Revert the policy to `Report-only`, run the KQL query across both `SigninLogs` and `AADNonInteractiveUserSignInLogs`, and remediate the failing client or service account.',
        verify: 'Confirm `reportOnlyFailure` count in `AADNonInteractiveUserSignInLogs` drops to zero over 48 hours before re-enabling.',
      },
      {
        issue: 'What-If shows policy will not apply, yet real user is blocked with AADSTS53003',
        cause: 'What-If was run with a different `Client app` (e.g., Browser instead of Mobile/Desktop), missing `Device state`, or wrong target resource ID (resource vs. client app).',
        fix: 'Copy the exact `AppId`, `ResourceId`, `IPAddress`, `OperatingSystem`, and `ClientAppUsed` from the failed Sign-in log event into What-If.',
        verify: 'Re-run What-If with the exact sign-in attributes and confirm the blocking policy now appears under `Policies that will apply`.',
      },
      {
        issue: 'Cannot create new Conditional Access policy — HTTP 400 "Maximum number of policies exceeded"',
        cause: 'Tenant reached the hard limit of 195 Conditional Access policies (including `Off` and `Report-only` policies).',
        fix: 'Export all policies to JSON backup, delete obsolete `Off` drafts, and consolidate duplicate app-specific policies into persona-based policies.',
        verify: 'Run `(Get-MgIdentityConditionalAccessPolicy).Count` and confirm the count is safely below 170.',
      },
      {
        issue: 'View policy impact blade shows "No data available" for a newly created Report-only policy',
        cause: 'Policy was created within the last 1–2 hours (aggregation latency) or no sign-ins matched its scoped users/apps yet.',
        fix: 'Wait 2–4 hours for Entra impact aggregation or query `SigninLogs` directly in Log Analytics for immediate `reportOnly*` records.',
        verify: 'Confirm `ConditionalAccessPolicies` in `SigninLogs` contains the new policy ID with `reportOnlySuccess` or `reportOnlyInterrupted`.',
      },
      {
        issue: 'Template deployment accidentally excluded the deploying admin permanently',
        cause: 'Entra Templates automatically add the signed-in admin to `Users → Exclude` to prevent self-lockout during creation.',
        fix: 'Edit the newly created policy, remove your personal admin UPN from `Users → Exclude`, and ensure only `SG-Tier0-BreakGlass` is excluded.',
        verify: 'Run What-If for your personal admin UPN and confirm the policy now appears under `Policies that will apply`.',
      },
      {
        issue: 'Emergency admin locked out after a misconfigured All-Users block policy was turned On',
        cause: 'Break-glass group was accidentally omitted from `Users → Exclude` during a manual edit.',
        fix: 'Sign in using the unaffected second break-glass account (or engage Microsoft Support Data Protection if both were locked), set the offending policy to `Off`, and restore from JSON backup.',
        verify: 'Confirm `AuditLogs` shows `Update conditional access policy` reverting `state` to `disabled` and normal user sign-ins resume with `ResultType = 0`.',
      },
      {
        issue: 'Report-only workbook shows high reportOnlyInterrupted count for MFA-registered users',
        cause: 'Users had not satisfied MFA within the current session yet, so Report-only correctly notes they would receive an interactive MFA prompt.',
        fix: 'Distinguish `reportOnlyInterrupted` (interactive prompt expected) from `reportOnlyFailure` (hard block) when calculating rollout risk; verify MFA registration coverage for affected users.',
        verify: 'Cross-check affected UPNs against `Get-MgReportAuthenticationMethodUserRegistrationDetail` and confirm `IsMfaRegistered == $true`.',
      },
    ],
    diagnosticKql: `union SigninLogs, AADNonInteractiveUserSignInLogs
| where TimeGenerated > ago(7d)
| mv-expand Policy = ConditionalAccessPolicies
| extend PolicyName = tostring(Policy.displayName), PolicyResult = tostring(Policy.result)
| where PolicyResult startswith "reportOnly" and PolicyResult != "reportOnlyNotApplied"
| summarize TotalEvents=count(), DistinctUsers=dcount(UserPrincipalName),
    WouldSucceed=countif(PolicyResult=="reportOnlySuccess"),
    WouldPrompt=countif(PolicyResult=="reportOnlyInterrupted"),
    WouldBlock=countif(PolicyResult=="reportOnlyFailure")
  by PolicyName, AppDisplayName
| order by WouldBlock desc, WouldPrompt desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Policy.Read.All" -NoWelcome
$Policies = Get-MgIdentityConditionalAccessPolicy -All
$BackupPath = ".\\CA-Policies-Backup-$(Get-Date -Format 'yyyyMMdd-HHmm').json"
$Policies | ConvertTo-Json -Depth 12 | Out-File -FilePath $BackupPath -Encoding utf8
Write-Host "Backed up $($Policies.Count) / 195 Conditional Access policies to $BackupPath"
$Policies | Group-Object State | Select-Object Name, Count | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
# Safe Ring-0 promotion pattern: create in Report-only, validate, then target Ring 0 group
$Policy = New-MgIdentityConditionalAccessPolicy -BodyParameter @{
    DisplayName = "CA09-Ring0-AllApps-RequireMFA"
    State       = "enabledForReportingButNotEnforced"
    Conditions  = @{
        Users        = @{ IncludeGroups = @("<RING0-GROUP-ID>"); ExcludeGroups = @("<BREAK-GLASS-GROUP-ID>") }
        Applications = @{ IncludeApplications = @("All") }
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("mfa") }
}
Write-Host "Created policy $($Policy.DisplayName) ($($Policy.Id)) in Report-only mode."`,
  },

  {
    id: 'IDP-04',
    domainId: 'risky-users',
    scenarioTag: '4. Risky Workload Identities (SPNs)',
    title: 'Workload Identity Protection: Risky Service Principals',
    subtitle: 'Detect, investigate, and contain compromised service principals and leaked application credentials',
    oneLiner:
      'Detects compromised Entra ID service principals and leaked app credentials, then automates containment via Workload Identity Conditional Access.',
    theory: [
      {
        heading: 'What Workload Identity Protection Is and Why Service Principals Are Targeted',
        body: 'Workload identities—applications, **service principals (SPNs)**, and managed identities—outnumber human users in modern cloud tenants and frequently hold high-privilege Microsoft Graph permissions such as `Mail.Read`, `RoleManagement.ReadWrite.Directory`, or `Application.ReadWrite.All`. Unlike human accounts, service principals cannot complete interactive MFA prompts, and long-lived client secrets or certificates frequently leak into public GitHub repositories, CI/CD logs, or compromised build agents. **Microsoft Entra Workload ID Protection** extends Identity Protection threat intelligence to single-tenant application service principals, surfacing **Risky workload identities** and **Workload identity risk detections** so security teams can contain non-human compromises before attackers exfiltrate mailboxes or escalate to Global Administrator.',
      },
      {
        heading: 'How Workload Identity Risk Detections Operate Under the Hood',
        body: 'Entra ID continuously analyzes `AADServicePrincipalSignInLogs`, directory audit events, and Microsoft Threat Intelligence feeds to generate both **real-time** and **offline** workload risk detections. Real-time detections—such as `Sign-in from anonymous IP address`, `Sign-in from known malicious IP`, and `Suspicious sign-in`—are calculated during the `/oauth2/v2.0/token` client credentials exchange so Conditional Access can block the token immediately. Offline detections—such as `Leaked credentials` (discovered in public repositories or dark-web dumps), `Suspicious additions of credentials to a workload identity`, `Suspicious sign-in from a Microsoft Entra application`, and `Anomalous token`—elevate the service principal\'s aggregate **Risk level** (`Low`, `Medium`, `High`) and set **Risk state** to `At risk` within minutes to hours.',
      },
      {
        heading: 'Key Concepts: Service Principal Risk vs. Sign-In Risk and App Registration Ownership',
        body: 'Workload Identity Protection currently tracks **Service principal risk** (the aggregate likelihood that an SPN\'s credentials are compromised) rather than a separate per-session sign-in risk score. A critical architectural distinction is the relationship between an **App Registration** (global application object holding `passwordCredentials` and `keyCredentials`) and its local **Service Principal** (enterprise application object in the tenant that receives tokens and role assignments). Rotating a secret on the App Registration without disabling sign-in on the Service Principal—or disabling a Service Principal while an attacker holds a valid token—leaves a containment gap until existing access tokens expire (up to 60–90 minutes, or faster with CAE-capable workloads).',
      },
      {
        heading: 'Cross-Service Interactions with Conditional Access, Defender, and Sentinel',
        body: 'Risky workload identities connect directly to **Conditional Access for Workload Identities**, where administrators can target **All owned service principals** (or selected SPNs) with the **Service principal risk** condition (`High` or `Medium and above`) and `Grant: Block access`. Because service principals cannot self-remediate via SSPR or MFA, `Block access` is the only grant control available. Pairing a `Service principal risk = High → Block` policy with a **Named Location** policy restricting critical SPNs to corporate egress IPs or Azure NAT Gateways stops credential replay even before threat intelligence flags the IP. All `ServicePrincipalRiskEvents` and `RiskyServicePrincipals` tables can be streamed via Diagnostic Settings into Microsoft Sentinel for immediate P1 SOAR containment.',
      },
      {
        heading: 'Licensing, Scope Limitations, and Supported Identities',
        body: 'Workload Identity Protection detections, the **Risky workload identities** blade, and the **Service principal risk** Conditional Access condition require the **Microsoft Entra Workload ID Premium** add-on license (licensed per protected workload identity, not included in Entra ID P2). Importantly, Workload Identity Protection covers **single-tenant application service principals** created in your home tenant. It does **not** currently apply to **Managed Identities** (system-assigned or user-assigned) or **multi-tenant third-party SaaS service principals** owned by external vendors—those require separate Conditional Access location controls, managed identity federation, and OAuth app governance in Microsoft Defender for Cloud Apps.',
      },
      {
        heading: 'Design Guidance and Credential Hygiene Best Practices',
        body: 'The most effective long-term defense against compromised workload identities is eliminating static client secrets altogether in favor of **Managed Identities** (for Azure-hosted workloads) and **Workload Identity Federation (OIDC)** (for GitHub Actions, GitLab, Kubernetes, and AWS). Where client credentials remain unavoidable, enforce short-lived X.509 certificates stored in Azure Key Vault, restrict sensitive SPNs to trusted IP ranges via Workload Identity Conditional Access, and deploy a global `Service principal risk = High → Block` policy. During an incident, never simply click **Dismiss workload identity risk** without first rotating or removing the compromised credential, auditing `AuditLogs` for rogue credential additions (`Update application – Certificates and secrets management`), and verifying no new directory roles or Graph permissions were granted.',
      },
    ],
    examples: [
      {
        title: 'SaaS Company Automatically Blocking a Leaked GitHub Client Secret',
        situation: 'A developer accidentally committed an Entra ID App Registration client secret with `User.ReadWrite.All` into a public GitHub repository. Within 12 minutes, an automated scanner began requesting tokens from a Tor exit node.',
        configuration: 'Policy `IDP04-WorkloadID-HighRisk-Block`:\n- Assignments → Workload identities: `All owned service principals`, Exclude `SG-Workload-EmergencyAutomation` (none unless strictly IP-fenced)\n- Target resources: `All cloud apps`\n- Conditions → Service principal risk: `High`\n- Grant: `Block access`',
        result: 'Entra Workload ID Protection flagged `Leaked credentials` and `Sign-in from anonymous IP`, elevating the SPN to `High` risk. Conditional Access immediately blocked subsequent token requests with `AADSTS53003`, preventing unauthorized directory writes while SOC rotated the secret and migrated the pipeline to OIDC federation.',
      },
      {
        title: 'Insurance Enterprise Detecting Rogue Certificate Injection on a Backup SPN',
        situation: 'An attacker with compromised `Application Administrator` privileges added a second self-signed certificate to a high-privilege backup service principal to maintain silent persistence.',
        configuration: 'Detection monitored via `Risky workload identities` (`Suspicious additions of credentials to a workload identity`) + Sentinel alert on `AuditLogs` (`Update application – Certificates and secrets management`).\nContainment: `Update-MgServicePrincipal -ServicePrincipalId <SP-ID> -AccountEnabled:$false` + remove rogue `keyId` via `Remove-MgApplicationKey`.',
        result: 'The SPN was automatically disabled within 4 minutes of the detection, the rogue certificate was stripped from the App Registration, and `AADServicePrincipalSignInLogs` confirmed zero successful token issuances from the attacker\'s key thumbprint.',
      },
      {
        title: 'FinTech Restricting Payment-Sync Service Principals to Azure NAT Gateway IPs',
        situation: 'A 2,200-seat fintech ran 14 single-tenant service principals handling ERP-to-Graph synchronization and wanted defense-in-depth beyond risk detections.',
        configuration: 'Policy 1 (`IDP04a-WorkloadID-HighMedRisk-Block`): `All owned service principals`, `Service principal risk = High, Medium`, `Grant = Block access`.\nPolicy 2 (`IDP04b-WorkloadID-TrustedIPsOnly`): Selected 14 ERP SPNs, `Conditions → Locations = Any location, Exclude Named Location: Azure-NAT-Egress-IPs`, `Grant = Block access`.',
        result: 'Even if a client secret were leaked and replayed from an unflagged residential proxy, Policy 2 blocked the token request immediately outside the Azure NAT Gateway IP range.',
      },
    ],
    license: 'Microsoft Entra Workload ID Premium',
    minRole: 'Security Administrator + Conditional Access Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/IdentityProtectionMenuBlade/~/RiskyWorkloadIdentities',
    steps: [
      {
        stepNumber: 1,
        title: 'Triage Risky Workload Identities & Inspect Risk Detections',
        where: 'Protection → Identity Protection → Risky workload identities',
        screenshots: [
          {
            src: 'screenshots/idp-overview.png',
            caption: 'Identity Protection overview displaying risky users and risky workload identities summary',
          },
        ],
        clicks: [
          '**Open Risky workload identities:** Navigate to `Protection → Identity Protection → Risky workload identities` and filter `Risk state = At risk`.',
          '**Inspect detection evidence:** Select a flagged service principal, open **Risk detections**, and record the `Detection type` (for example, `Leaked credentials`, `Anonymous IP`, or `Suspicious credential addition`), `IP address`, and `Token issuer`.',
          '**Correlate sign-ins:** Click **Service principal sign-ins** to pivot directly into `AADServicePrincipalSignInLogs` and identify which resource APIs were accessed.',
        ],
        fieldTable: {
          title: 'Key Workload Identity Risk Detections & Response Priority',
          headers: ['Detection Type', 'Timing', 'Typical Severity', 'Immediate Containment Action'],
          rows: [
            ['`Leaked credentials`', 'Offline', 'High', 'Delete leaked secret/cert immediately; migrate to OIDC or Key Vault cert'],
            ['`Suspicious additions of credentials`', 'Offline', 'High', 'Audit `AuditLogs` for actor UPN; remove rogue `keyId`/`secretId`; revoke actor sessions'],
            ['`Sign-in from anonymous IP / Tor`', 'Real-time', 'High / Medium', 'Auto-blocked by CA Workload ID policy; inspect for credential theft'],
            ['`Sign-in from known malicious IP`', 'Real-time', 'High', 'Auto-blocked by CA; disable SPN sign-in and inspect Graph API audit trail'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Deploy Workload Identity Conditional Access Risk Policy',
        where: 'Protection → Conditional Access → + Create new policy → Workload identities',
        screenshots: [
          {
            src: 'screenshots/orig-workload_ca-1.png',
            caption: 'Conditional Access policy scoped to Workload identities with Service principal risk condition',
          },
        ],
        clicks: [
          '**Switch assignment type:** Create `IDP04-WorkloadID-HighRisk-Block`, open `Users or workload identities`, change `What does this policy apply to?` to **Workload identities**, and select **All owned service principals**.',
          '**Configure risk condition:** Under `Target resources`, select **All cloud apps**. Under `Conditions → Service principal risk`, toggle **Configure** to `Yes` and check **High** (optionally **Medium** after Report-only tuning).',
          '**Set Grant to Block:** Under `Access controls → Grant`, select **Block access**, stage in **Report-only** for 7 days, then flip to **On**.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Contain Compromised Service Principal & Disable Sign-In',
        where: 'Identity → Applications → Enterprise applications → Properties',
        screenshots: [
          {
            src: 'screenshots/app-ent-apps-list.png',
            caption: 'Enterprise Applications blade used to locate and disable compromised service principals',
          },
        ],
        clicks: [
          '**Confirm compromised:** In `Identity Protection → Risky workload identities`, click **Confirm compromised** on the affected SPN to immediately force `Risk level = High` (triggering the CA block policy).',
          '**Disable SPN sign-in:** Open `Enterprise applications`, select the service principal, navigate to `Properties`, set **Enabled for users to sign-in?** to `No`, and click **Save** (this blocks client-credential token issuance as well).',
          '**Rotate credentials:** Open the corresponding `App registration → Certificates & secrets`, delete all compromised secrets/certificates, and issue a fresh certificate or federated OIDC credential.',
        ],
        fieldTable: {
          title: 'Workload Identity Containment & Remediation Matrix',
          headers: ['Containment Step', 'Effect on Attacker', 'Portal / Graph Action'],
          rows: [
            ['Confirm compromised', 'Sets `riskLevel = high`; triggers CA `Block access` immediately', 'Identity Protection → `Confirm compromised` (`confirmCompromised` API)'],
            ['Disable Service Principal', 'Blocks all token issuance (`AADSTS7000112`) for the SPN', '`Update-MgServicePrincipal -AccountEnabled:$false`'],
            ['Remove leaked secret/cert', 'Permanently invalidates compromised credential', '`Remove-MgApplicationPassword` / `Remove-MgApplicationKey`'],
            ['Dismiss risk (post-fix)', 'Clears `At risk` state so clean workload resumes', 'Identity Protection → `Dismiss workload identity risk`'],
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Audit API Permissions & Directory Role Blast Radius',
        where: 'Identity → Applications → App registrations → API permissions',
        screenshots: [
          {
            src: 'screenshots/app-api-perms.png',
            caption: 'Inspecting Application API permissions to scope blast radius and strip over-privileged Graph roles',
          },
        ],
        clicks: [
          '**Review Application permissions:** Open `App registrations → <App> → API permissions` and check for high-impact application permissions (`Mail.Read`, `Files.Read.All`, `RoleManagement.ReadWrite.Directory`, `AppRoleAssignment.ReadWrite.All`).',
          '**Check directory roles:** Open `Enterprise applications → <SPN> → Roles and administrators` to confirm no privileged Entra roles were assigned.',
          '**Re-enable & dismiss:** After credentials are rotated and blast radius is cleared, re-enable the SPN (`AccountEnabled = $true`) and click **Dismiss workload identity risk**.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Any Tenant with Workload ID Premium', text: 'Deploy a global `Service principal risk = High → Block` policy immediately across all owned service principals.' },
        { label: 'High-Privilege Graph SPNs', text: 'Layer a companion Named Location policy restricting Tier-0 automation SPNs to known Azure NAT Gateway or corporate egress IPs.' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: 'None (Unless Strictly IP-Fenced)', note: 'Workload identity policies never affect human break-glass accounts; avoid broad SPN exclusions.' },
        { tag: 'CONDITIONAL EXCLUDE', color: 'sky', item: 'Legacy Multi-Region SaaS Connectors (During Pilot)', note: 'Exclude only temporarily while investigating false-positive IP detections, never permanently.' },
        { tag: 'NEVER EXCLUDE', color: 'rose', item: 'SPNs with Graph Write or Directory Role Permissions', note: 'Compromised privileged SPNs enable silent tenant takeover without triggering human MFA.' },
      ],
      nuances: [
        {
          title: 'Managed Identities and Multi-Tenant Apps Are Out of Scope for SPN Risk',
          body: 'Workload Identity Protection only evaluates single-tenant application service principals owned by your tenant. System-assigned and user-assigned Managed Identities (which lack static secrets) and third-party multi-tenant SaaS enterprise apps do not generate `RiskyServicePrincipals` entries.',
        },
        {
          title: 'Disabled Service Principal Blocks Client Credentials Too',
          body: 'Although the portal toggle is labeled "Enabled for users to sign-in?", setting `accountEnabled = false` on a Service Principal immediately blocks non-interactive OAuth 2.0 client credential flows (`AADSTS7000112: Application is disabled`), making it the fastest manual kill-switch.',
        },
        {
          title: 'Existing Access Tokens Remain Valid Until Expiry Without CAE',
          body: 'Blocking a service principal via Conditional Access or disabling `accountEnabled` stops new token issuance immediately, but already-issued JWT access tokens remain valid until their `exp` claim (typically 60 minutes) unless the target resource enforces Workload Identity CAE.',
        },
        {
          title: 'Cannot Mix Human Users and Workload Identities in One CA Policy',
          body: 'A Conditional Access policy must target either human users/groups OR workload identities—never both. Attempting to configure `clientApplications` alongside `includeUsers` returns a Graph API validation error.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Workload identities option is missing in Conditional Access Assignments',
        cause: 'Tenant does not have an active Microsoft Entra Workload ID Premium license (or trial) assigned.',
        fix: 'Verify `Entra ID → Billing → Licenses` includes **Microsoft Entra Workload ID Premium**; wait 15–30 minutes after activation and refresh the portal.',
        verify: 'Open `Conditional Access → + Create new policy → Users or workload identities` and confirm the `Workload identities` radio button is selectable.',
      },
      {
        issue: 'Legitimate Azure DevOps or GitHub Actions SPN blocked with AADSTS53003 after enabling policy',
        cause: 'Shared cloud-hosted build runner IP overlapped with an anonymous/malicious IP feed, elevating `Service principal risk` to `High`.',
        fix: 'Verify the sign-in in `AADServicePrincipalSignInLogs`, dismiss risk if confirmed benign, and migrate the pipeline to **Workload Identity Federation (OIDC)** or self-hosted runners behind a static NAT Gateway IP.',
        verify: 'Re-run the CI/CD job and confirm `AADServicePrincipalSignInLogs` shows `ResultType = 0` and `RiskState = dismissed`.',
      },
      {
        issue: 'Deleted leaked client secret, yet attacker continues calling Microsoft Graph for 30 minutes',
        cause: 'Attacker is replaying an access token minted shortly before secret deletion; standard OAuth access tokens live ~60 minutes.',
        fix: 'Disable the service principal (`accountEnabled = false`), inspect `AuditLogs` for any secondary secrets or permissions added by the attacker, and check CAE support for the target workload.',
        verify: 'Confirm `AADServicePrincipalSignInLogs` shows `AADSTS7000112` for new token requests and no further Graph write events appear in `AuditLogs`.',
      },
      {
        issue: 'ServicePrincipalRiskEvents table is empty in Log Analytics / Microsoft Sentinel',
        cause: 'Entra ID Diagnostic Settings did not check the `ServicePrincipalRiskEvents` and `RiskyServicePrincipals` log categories.',
        fix: 'Open `Entra ID → Monitoring & health → Diagnostic settings`, edit your Sentinel destination, check `ServicePrincipalRiskEvents`, `RiskyServicePrincipals`, and `AADServicePrincipalSignInLogs`, and save.',
        verify: 'Wait 15 minutes and run `ServicePrincipalRiskEvents | take 10` in Log Analytics to confirm schema availability and ingestion.',
      },
      {
        issue: 'Confirm compromised button does not block a multi-tenant third-party SaaS application',
        cause: 'Conditional Access for Workload Identities (`All owned service principals`) only targets single-tenant apps owned by your tenant, not external multi-tenant SaaS SPNs.',
        fix: 'For compromised third-party multi-tenant apps, disable the Enterprise Application (`accountEnabled = false`) and revoke its OAuth2 permission grants via `Remove-MgOauth2PermissionGrant`.',
        verify: 'Confirm `Get-MgServicePrincipal -ServicePrincipalId <SP-ID>` returns `AccountEnabled = False` and sign-ins fail with `AADSTS7000112`.',
      },
      {
        issue: 'Graph API call to create Workload ID CA policy fails with "Invalid clientApplications"',
        cause: 'Policy body specified `includeUsers = @("All")` alongside `clientApplications`, which is disallowed.',
        fix: 'Set `users = @{ includeUsers = @("None") }` and configure `clientApplications = @{ includeServicePrincipals = @("ServicePrincipalsInMyTenant") }` in the policy JSON.',
        verify: 'Confirm HTTP 201 Created and inspect the policy in the Entra portal showing `All owned service principals`.',
      },
      {
        issue: 'SPN risk state remains "Confirmed compromised" after secret rotation and app re-enablement',
        cause: 'Rotating a credential on an App Registration does not automatically clear the Service Principal\'s `confirmedCompromised` risk state in Identity Protection.',
        fix: 'Explicitly invoke **Dismiss workload identity risk** in the portal or call `Invoke-MgDismissRiskyServicePrincipal` via Microsoft Graph after rotating credentials.',
        verify: 'Run `Get-MgRiskyServicePrincipal -RiskyServicePrincipalId <SP-ID>` and confirm `RiskState` equals `dismissed` and `RiskLevel` equals `none`.',
      },
    ],
    diagnosticKql: `ServicePrincipalRiskEvents
| where TimeGenerated > ago(30d)
| where RiskLevel in ("high", "medium")
| join kind=leftouter (
    AADServicePrincipalSignInLogs
    | where TimeGenerated > ago(30d)
    | summarize TotalSignIns=count(), FailedSignIns=countif(ResultType != 0),
        Resources=make_set(ResourceDisplayName, 5), IPs=make_set(IPAddress, 5)
      by ServicePrincipalId
) on ServicePrincipalId
| project TimeGenerated, ServicePrincipalDisplayName, ServicePrincipalId, RiskEventType, RiskLevel, RiskState, IpAddress, Resources, FailedSignIns
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "IdentityRiskyServicePrincipal.Read.All","Application.Read.All" -NoWelcome
$RiskySPs = Get-MgRiskyServicePrincipal -Filter "riskState eq 'atRisk' or riskState eq 'confirmedCompromised'" -All
$RiskySPs | Select-Object DisplayName, AppId, Id, RiskLevel, RiskState, RiskDetail, RiskLastUpdatedDateTime | Format-Table -AutoSize
# List credentials on each risky app to check for rogue secrets/certs
foreach ($sp in $RiskySPs) {
    $App = Get-MgApplication -Filter "appId eq '$($sp.AppId)'"
    Write-Host "=== $($sp.DisplayName) ($($sp.AppId)) ==="
    $App.PasswordCredentials | Select-Object DisplayName, KeyId, StartDateTime, EndDateTime | Format-Table
}`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.ConditionalAccess" -NoWelcome
$Body = @{
    displayName = "IDP04-WorkloadID-HighRisk-Block"
    state       = "enabledForReportingButNotEnforced"
    conditions  = @{
        users                   = @{ includeUsers = @("None") }
        clientApplications      = @{ includeServicePrincipals = @("ServicePrincipalsInMyTenant") }
        applications            = @{ includeApplications = @("All") }
        servicePrincipalRiskLevels = @("high")
    }
    grantControls = @{ operator = "OR"; builtInControls = @("block") }
} | ConvertTo-Json -Depth 10
Invoke-MgGraphRequest -Method POST -Uri "https://graph.microsoft.com/v1.0/identity/conditionalAccess/policies" -Body $Body -ContentType "application/json"`,
  },

  {
    id: 'IDP-05',
    domainId: 'risky-users',
    scenarioTag: '5. SIEM Alerting & SOAR Playbooks',
    title: 'Automating Identity Protection with Sentinel & SOAR',
    subtitle: 'Stream Entra risk telemetry to Microsoft Sentinel and trigger Logic App playbooks for rapid containment',
    oneLiner:
      'Streams Entra Identity Protection events into Microsoft Sentinel to drive automated Logic App SOAR containment playbooks.',
    theory: [
      {
        heading: 'Why SIEM and SOAR Automation Matters for Identity Protection',
        body: 'Microsoft Entra ID Protection detects compromised accounts—such as adversary-in-the-middle (AiTM) token theft, password spray hits, and leaked credentials—in near real time, and Conditional Access can block or force password resets on new interactive sign-ins. However, Conditional Access alone cannot execute multi-step incident response actions such as revoking active refresh tokens across all devices, isolating the user\'s workstation in Microsoft Defender for Endpoint, disabling a synced on-premises account, posting a rich triage card to Microsoft Teams, or creating a ServiceNow ticket. Integrating Entra ID Protection with **Microsoft Sentinel** (SIEM) and **Azure Logic Apps** (SOAR) bridges this gap, reducing mean time to contain (MTTC) from hours to under 90 seconds.',
      },
      {
        heading: 'How Entra Risk Telemetry Flows into Sentinel and Triggers Playbooks',
        body: 'Two distinct ingestion paths feed Entra Identity Protection data into Microsoft Sentinel. First, the **Microsoft Entra ID Protection data connector** (via Defender XDR / Security Alerts) streams structured `SecurityAlert` incidents whenever Identity Protection flags a high- or medium-risk user or sign-in. Second, **Entra ID Diagnostic Settings** stream raw tables—`AADRiskyUsers`, `AADUserRiskEvents`, `AADRiskyServicePrincipals`, `AADServicePrincipalRiskEvents`, `SigninLogs`, and `AuditLogs`—directly into Log Analytics. Sentinel **Scheduled Analytics Rules** or **NRT (Near Real-Time) Rules** correlate these tables (for example, joining `AADUserRiskEvents` with `SigninLogs` and privileged role watchlists), generate a Sentinel Incident with mapped Account and IP entities, and invoke a **Sentinel Automation Rule** that triggers an Azure Logic App playbook using a Managed Identity.',
      },
      {
        heading: 'Key Concepts: NRT Rules, Automation Rules, and Managed Identity Graph Calls',
        body: 'In Microsoft Sentinel, **NRT Analytics Rules** evaluate incoming KQL queries every 1 minute (rather than 5–15 minutes for standard scheduled rules), making them ideal for high-confidence identity compromises like `confirmedCompromised` or `tokenIssuerAnomaly`. **Automation Rules** sit between incident creation and Logic App execution, allowing SOC engineers to filter by severity, entity tag, or Watchlist membership (for example, routing Tier-0 Global Administrators to immediate auto-containment while routing standard users to Teams approval cards). Playbooks authenticate to Microsoft Graph using a **System-Assigned Managed Identity** granted least-privilege Graph application permissions (`User.ReadWrite.All`, `IdentityRiskyUser.ReadWrite.All`), eliminating static client secrets inside SOAR workflows.',
      },
      {
        heading: 'Cross-Service Interactions with Defender XDR, Graph API, and ITSM',
        body: 'A mature Identity Protection SOAR playbook coordinates actions across multiple Microsoft and third-party planes. Upon receiving a Sentinel incident webhook, the Logic App queries Microsoft Graph (`/v1.0/users/{id}/transitiveMemberOf`) to check whether the user holds a Tier-0 Entra role or belongs to an executive VIP group. It then invokes `POST /v1.0/users/{id}/revokeSignInSessions` (invalidating all refresh tokens and setting `signInSessionsValidFromDateTime`), calls `POST /v1.0/identityProtection/riskyUsers/confirmCompromised`, optionally triggers **Microsoft Defender for Endpoint** device isolation, and posts an **Adaptive Card** in Microsoft Teams with one-click *Disable Account* or *Dismiss False Positive* buttons while syncing status to ServiceNow or Jira.',
      },
      {
        heading: 'Licensing, Ingestion Costs, and Operational Limits',
        body: 'Streaming `AADUserRiskEvents`, `AADRiskyUsers`, and `SecurityAlert` into Microsoft Sentinel requires **Microsoft Entra ID P2** (for full Identity Protection telemetry and APIs) plus an Azure **Log Analytics workspace** with **Microsoft Sentinel** enabled. While `SecurityAlert` ingestion from Microsoft Entra ID Protection is free (covered under Microsoft 365 E5 / Sentinel data grant benefits), raw `SigninLogs` and `AADNonInteractiveUserSignInLogs` incur per-GB Log Analytics ingestion charges unless covered by M365 E5 Sentinel data allowances. Sentinel NRT rules have specific KQL constraints (no `join` across more than two tables or `materialize` in certain patterns, and a max of 50 NRT rules per workspace), while Logic App consumption pricing charges fractions of a cent per action execution.',
      },
      {
        heading: 'Design Guidance: Guardrails Against Automated Self-DoS',
        body: 'The primary risk of SOAR identity automation is **automated self-denial-of-service**—for example, a false-positive threat intelligence IP feed triggering a playbook that disables 400 employees or locks out your break-glass accounts. Every production playbook must enforce three hard guardrails: (1) a **Sentinel Watchlist exclusion** (`VIP_and_BreakGlass_Accounts`) that skips auto-disable for break-glass accounts and routes executives to human-in-the-loop Teams approval; (2) a **circuit-breaker threshold** (if more than 5 users trigger containment within 10 minutes, pause auto-disable and page the SOC lead); and (3) **reversible first actions**—always revoke sign-in sessions and confirm compromised before disabling `accountEnabled`, because session revocation with MFA recovery is far less disruptive than full account lockout.',
      },
    ],
    examples: [
      {
        title: 'Global Logistics Firm Automating AiTM Session Revocation in Under 60 Seconds',
        situation: 'A 15,000-employee logistics company experienced AiTM phishing attacks where attackers stole session cookies and created Inbox forwarding rules within 3 minutes—faster than Tier-1 SOC analysts could open the portal.',
        configuration: 'Sentinel NRT Rule (`IDP05-NRT-HighRiskUser-SessionRevoke`):\n- Source: `AADUserRiskEvents | where RiskLevel == "high" and RiskEventType in ("unfamiliarFeatures","anomalousToken","leakedCredentials")`\n- Automation Rule: Trigger Logic App `LA-Entra-RevokeAndNotify` on Severity `High`\n- Logic App Managed Identity Permissions: `User.RevokeSessions.All`, `IdentityRiskyUser.ReadWrite.All`\n- Guardrail: Skip `accountEnabled=false` if UPN is in Sentinel Watchlist `BreakGlassAccounts`',
        result: 'During a live AiTM phishing campaign targeting 3 finance staff, Sentinel triggered `revokeSignInSessions` within 48 seconds of the `anomalousToken` detection, terminating the attacker\'s stolen cookie before any Exchange inbox rule could be created.',
      },
      {
        title: 'Healthcare System Routing Tier-0 Admin Risk to Immediate Containment & Teams Card',
        situation: 'A hospital network wanted zero-delay containment for privileged Entra roles (Global Admin, Exchange Admin, Intune Admin) while keeping human approval for clinical physicians.',
        configuration: 'Logic App `LA-Entra-TieredRiskResponse`:\n- Step 1: Parse `UserPrincipalName` & `AadUserId` from Sentinel Incident\n- Step 2: HTTP GET `https://graph.microsoft.com/v1.0/users/{id}/transitiveMemberOf/microsoft.graph.directoryRole`\n- Branch A (Has Directory Role): Immediately call `revokeSignInSessions` + `confirmCompromised` + page PagerDuty P1\n- Branch B (Standard / Clinical User): Post Teams Adaptive Card with *Revoke Sessions*, *Reset Password*, or *Dismiss* buttons',
        result: 'Privileged accounts gained sub-minute automated containment, while clinical workflows saw zero false-positive lockouts during overnight hospital shifts.',
      },
      {
        title: 'FinTech Correlating Risky Workload Identities with Graph Permission Grants',
        situation: 'A 2,800-seat fintech needed automated alerting whenever a risky service principal (`ServicePrincipalRiskEvents`) also appeared in recent `AuditLogs` modifying app roles or credentials.',
        configuration: 'Sentinel Scheduled Rule (every 5m, 1h lookback):\n- Joins `ServicePrincipalRiskEvents | where RiskLevel in ("high","medium")` with `AuditLogs | where OperationName has_any ("Add app role assignment","Certificates and secrets")` on `ServicePrincipalId`\n- Automation Rule invokes `LA-Entra-DisableRiskySPN` calling `PATCH /v1.0/servicePrincipals/{id}` with `{"accountEnabled": false}`',
        result: 'Eliminated manual log correlation across 3 portals and cut compromised SPN containment time from 45 minutes to under 2 minutes.',
      },
    ],
    license: 'Entra ID P2 + Microsoft Sentinel (Azure Log Analytics)',
    minRole: 'Microsoft Sentinel Contributor + Security Administrator',
    portalUrl: 'https://portal.azure.com/#blade/HubsExtension/BrowseResourceBlade/resourceType/microsoft.securityinsightsarg%2Fsentinel',
    steps: [
      {
        stepNumber: 1,
        title: 'Stream Entra Identity Protection Tables to Microsoft Sentinel',
        where: 'Entra Admin Center → Monitoring & health → Diagnostic settings',
        screenshots: [
          {
            src: 'screenshots/aud-diag-settings.png',
            caption: 'Entra ID Diagnostic settings configured to stream RiskyUsers, UserRiskEvents, and SignInLogs to Log Analytics',
          },
        ],
        clicks: [
          '**Configure Diagnostic Settings:** Open `Entra ID → Monitoring & health → Diagnostic settings → + Add diagnostic setting` and select your Microsoft Sentinel Log Analytics workspace.',
          '**Select risk & audit categories:** Check `AuditLogs`, `SignInLogs`, `NonInteractiveUserSignInLogs`, `RiskyUsers`, `UserRiskEvents`, `RiskyServicePrincipals`, and `ServicePrincipalRiskEvents`, then click **Save**.',
          '**Enable Sentinel Connector:** In Microsoft Sentinel (`Content hub → Microsoft Entra ID Protection`), install the solution and connect `Microsoft Entra ID Protection` so native `SecurityAlert` incidents flow into Sentinel.',
        ],
        fieldTable: {
          title: 'Entra Identity Protection Log Tables in Microsoft Sentinel',
          headers: ['Log Analytics Table', 'Data Contained', 'Primary SIEM / SOAR Use Case'],
          rows: [
            ['`AADUserRiskEvents`', 'Individual user risk detections (`anomalousToken`, `leakedCredentials`, `maliciousIP`)', 'NRT / Scheduled rules correlating risk detections with sign-in and audit activity'],
            ['`AADRiskyUsers`', 'State changes of risky users (`atRisk`, `confirmedCompromised`, `remediated`)', 'Tracking user risk lifecycle and verifying automated remediation closure'],
            ['`AADServicePrincipalRiskEvents`', 'Workload identity risk detections (`leakedCredentials`, `suspiciousCredentialAdd`)', 'Triggering automated SPN disablement playbooks'],
            ['`SecurityAlert`', 'Pre-packaged Defender / Identity Protection alerts', 'Rapid out-of-the-box incident creation with mapped Account & IP entities'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Create High-Fidelity Analytics Rule & Break-Glass Watchlist',
        where: 'Microsoft Sentinel → Configuration → Analytics / Watchlist',
        screenshots: [
          {
            src: 'screenshots/idp-risky-user-details.png',
            caption: 'Identity Protection risk fields (RiskLevel, RiskEventType, IpAddress) mapped to Sentinel entities',
          },
        ],
        clicks: [
          '**Create Break-Glass Watchlist:** In Sentinel, open `Configuration → Watchlist → + Add new`, upload a CSV named `BreakGlassAccounts` containing your emergency account UPNs and Object IDs.',
          '**Build Analytics Rule:** Open `Analytics → + Create → NRT query rule` (or `Scheduled query rule`), paste the diagnostic KQL query filtering `AADUserRiskEvents` on `RiskLevel == "high"`, and exclude `BreakGlassAccounts`.',
          '**Map Entities:** Under `Entity mapping`, map `Account → AadUserId` (`UserId`), `Account → FullName` (`UserPrincipalName`), and `IP → Address` (`IpAddress`) so Logic App playbooks receive structured inputs.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Build Least-Privilege Logic App SOAR Playbook',
        where: 'Microsoft Sentinel → Configuration → Automation → Create → Playbook with incident trigger',
        screenshots: [
          {
            src: 'screenshots/idp-remediation-flow.png',
            caption: 'Automated Identity Protection containment flow: revoke sessions, confirm compromised, notify SOC',
          },
        ],
        clicks: [
          '**Create Playbook with Managed Identity:** Create a Logic App using the `Microsoft Sentinel incident` trigger, enable **System-assigned Managed Identity**, and grant it `User.RevokeSessions.All` and `IdentityRiskyUser.ReadWrite.All` via Graph PowerShell.',
          '**Add Containment Actions:** Add `Entities - Get Accounts`, loop over each `AadUserId`, check against the `BreakGlassAccounts` watchlist, and invoke HTTP `POST https://graph.microsoft.com/v1.0/users/{id}/revokeSignInSessions`.',
          '**Attach Automation Rule:** In `Sentinel → Automation → + Create → Automation rule`, match your Analytics Rule, set Action to `Run playbook`, and select your new Logic App (granting Sentinel the `Microsoft Sentinel Automation Contributor` role on the Logic App resource group).',
        ],
        fieldTable: {
          title: 'SOAR Playbook Action & Least-Privilege Graph Permission Matrix',
          headers: ['SOAR Action', 'Microsoft Graph Endpoint', 'Minimum Application Permission'],
          rows: [
            ['Revoke all active refresh tokens', '`POST /v1.0/users/{id}/revokeSignInSessions`', '`User.RevokeSessions.All` (or `User.ReadWrite.All`)'],
            ['Mark user confirmed compromised', '`POST /v1.0/identityProtection/riskyUsers/confirmCompromised`', '`IdentityRiskyUser.ReadWrite.All`'],
            ['Disable compromised user account', '`PATCH /v1.0/users/{id}` (`accountEnabled: false`)', '`User.ReadWrite.All`'],
            ['Disable compromised SPN', '`PATCH /v1.0/servicePrincipals/{id}` (`accountEnabled: false`)', '`Application.ReadWrite.All`'],
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Test Playbook End-to-End & Tune False Positives',
        where: 'Microsoft Sentinel → Incidents → Run playbook / Logic App Run history',
        screenshots: [
          {
            src: 'screenshots/sec-score-overview.png',
            caption: 'Validating security automation health, incident closure metrics, and posture improvements',
          },
        ],
        clicks: [
          '**Run controlled test:** Trigger a test incident against a dedicated non-privileged test user (using Tor browser sign-in or manual `Confirm compromised`), and inspect Logic App **Run history** for HTTP `200`/`204` responses.',
          '**Verify audit trail:** Check `Entra ID → Audit logs` for `Revoke user sign-in sessions` initiated by the Logic App\'s Managed Identity Service Principal.',
          '**Validate circuit breaker:** Confirm the Watchlist exclusion skips break-glass accounts and logs a comment on the Sentinel incident instead of disabling.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: '24/7 Automated Containment', text: 'Deploy in any Entra ID P2 tenant with Sentinel to compress AiTM and leaked-credential containment from hours to under 1 minute.' },
        { label: 'Hybrid & Multi-Cloud Orgs', text: 'Essential when remediation must extend beyond Entra ID into Defender for Endpoint, ServiceNow, Teams, or on-premises AD.' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: 'Break-Glass Accounts (`BreakGlassAccounts` Watchlist)', note: 'Never allow an automated SOAR playbook to disable or revoke break-glass accounts; alert P1 instead.' },
        { tag: 'CONDITIONAL EXCLUDE', color: 'sky', item: 'Executive VIPs & Clinical/Plant Accounts (From Auto-Disable)', note: 'Auto-revoke sessions immediately, but gate full account disablement behind a Teams SOC approval card.' },
        { tag: 'NEVER EXCLUDE', color: 'rose', item: 'Privileged Entra Admins (From Session Revocation)', note: 'Compromised Tier-0 tokens must be revoked immediately via SOAR while alerting the on-call security engineer.' },
      ],
      nuances: [
        {
          title: 'Sentinel Automation Rules Require Explicit Playbook RG Permission',
          body: 'Even if you are a Subscription Owner, Sentinel cannot execute a Logic App from an Automation Rule until the `Azure Security Insights` service principal is granted **Microsoft Sentinel Automation Contributor** on the resource group containing the Logic App (configured under `Sentinel → Settings → Playbook permissions`).',
        },
        {
          title: 'Managed Identity Needs Directory Role to Disable Privileged Admins',
          body: 'Granting a Logic App Managed Identity `User.ReadWrite.All` allows it to disable standard users, but Microsoft Graph returns `403 Forbidden (Authorization_RequestDenied)` when attempting to modify a Global Administrator or Privileged Role Administrator unless the Managed Identity also holds an appropriate Entra directory role (such as `User Administrator` for non-GA roles or `Privileged Authentication Administrator` for session revocation).',
        },
        {
          title: 'NRT Rules Cannot Use Complex Cross-Table Joins or Watchlists Over 100k Rows',
          body: 'Near Real-Time (1-minute) rules optimize for speed by restricting KQL operators. If your rule requires joining `AADUserRiskEvents`, `SigninLogs`, and `AuditLogs` simultaneously, use a 5-minute Scheduled Analytics Rule instead.',
        },
        {
          title: 'Duplicate Incidents When Both Connector and Raw Table Rules Are Active',
          body: 'Enabling both the native Microsoft Entra ID Protection incident creation rule (`SecurityAlert`) and a custom `AADUserRiskEvents` rule for the same event type creates duplicate incidents. Configure Sentinel incident grouping or disable redundant alert-to-incident rules.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Logic App fails with HTTP 403 "Authorization_RequestDenied" when revoking a Global Admin session',
        cause: 'Microsoft Graph blocks `User.ReadWrite.All` from modifying higher-privileged directory role holders without a corresponding Entra directory role.',
        fix: 'For non-privileged users, keep least-privilege `User.RevokeSessions.All`. For privileged admins, use `confirmCompromised` (`IdentityRiskyUser.ReadWrite.All`) paired with a `User risk = High → Block` CA policy, and page on-call Global Admin.',
        verify: 'Test `confirmCompromised` against a test privileged account and confirm HTTP `204 No Content` in Logic App Run history and `RiskState = confirmedCompromised` in Entra.',
      },
      {
        issue: 'Sentinel Automation Rule fails to trigger Logic App with "Insufficient permissions"',
        cause: 'Sentinel lacks the `Microsoft Sentinel Automation Contributor` role on the Logic App\'s resource group.',
        fix: 'Open `Microsoft Sentinel → Settings → Settings → Playbook permissions → Configure permissions` and check the resource group hosting your SOAR Logic Apps.',
        verify: 'Trigger a test incident and confirm the Automation Rule audit log shows `Playbook triggered successfully`.',
      },
      {
        issue: 'AADUserRiskEvents table returns zero rows in Log Analytics despite Entra ID P2 license',
        cause: 'Diagnostic Settings in Entra ID only enabled `AuditLogs` and `SignInLogs`, omitting `UserRiskEvents` and `RiskyUsers`.',
        fix: 'Navigate to `Entra ID → Monitoring & health → Diagnostic settings`, edit the Sentinel setting, check `UserRiskEvents` and `RiskyUsers`, and click **Save**.',
        verify: 'Wait 15–30 minutes and run `AADUserRiskEvents | where TimeGenerated > ago(1d) | count` to confirm ingestion.',
      },
      {
        issue: 'Logic App parses empty AadUserId from Sentinel Incident trigger',
        cause: 'The Analytics Rule did not configure `Entity mapping` for `Account → AadUserId` or `UserPrincipalName`.',
        fix: 'Edit the Sentinel Analytics Rule under `Set rule logic → Entity mapping`, add entity type `Account`, and map `AadUserId` to the `UserId` column.',
        verify: 'Inspect the next incident JSON payload in Logic App Run history and confirm `Entities - Get Accounts` returns a valid GUID.',
      },
      {
        issue: 'SOAR playbook enters an infinite loop re-triggering on its own confirmCompromised update',
        cause: 'Analytics rule queries `AADRiskyUsers` on any `confirmedCompromised` change without filtering out updates already made by the playbook\'s own Managed Identity.',
        fix: 'Filter the Analytics Rule on `AADUserRiskEvents` where `RiskState == "atRisk"` (initial detection) rather than `AADRiskyUsers` state transitions, or suppress alerts for the same user for 1 hour.',
        verify: 'Check Logic App Run history after a single test detection and confirm exactly 1 execution occurs instead of repeated loops.',
      },
      {
        issue: 'Logic App HTTP action fails with "InvalidAuthenticationToken" when calling Microsoft Graph',
        cause: 'Managed Identity authentication block specified the wrong Audience (`https://management.azure.com/` instead of `https://graph.microsoft.com`).',
        fix: 'In the Logic App HTTP action under `Authentication → Managed Identity`, set **Audience** explicitly to `https://graph.microsoft.com`.',
        verify: 'Re-run the failed Logic App execution and confirm HTTP `200` or `204` response from `graph.microsoft.com`.',
      },
      {
        issue: 'False-positive VPN provider IP caused playbook to disable 20 traveling employees',
        cause: 'Playbook executed `accountEnabled = false` on medium-risk `anonymousIPAddress` detections without a circuit breaker or human approval.',
        fix: 'Restrict automatic actions to `revokeSignInSessions` + `High` risk detections only, route `Medium` risk to Teams Adaptive Card approval, and add a rate-limit check pausing automation if >5 users fire within 10 minutes.',
        verify: 'Simulate 6 test events in a staging workspace and confirm the circuit-breaker branch pauses containment and sends a high-priority SOC escalation.',
      },
    ],
    diagnosticKql: `let BreakGlass = _GetWatchlist('BreakGlassAccounts') | project UserPrincipalName;
AADUserRiskEvents
| where TimeGenerated > ago(1h)
| where RiskLevel == "high" and RiskState == "atRisk"
| where UserPrincipalName !in~ (BreakGlass)
| join kind=leftouter (
    SigninLogs
    | where TimeGenerated > ago(2h)
    | summarize RecentApps=make_set(AppDisplayName, 5), RecentIPs=make_set(IPAddress, 5) by UserId
) on UserId
| project TimeGenerated, UserPrincipalName, UserId, RiskEventType, RiskLevel, IpAddress, DetectionTimingType, RecentApps, RecentIPs`,
    diagnosticPs: `Connect-MgGraph -Scopes "IdentityRiskEvent.Read.All","IdentityRiskyUser.Read.All" -NoWelcome
$HighRiskEvents = Get-MgRiskDetection -Filter "riskLevel eq 'high' and riskState eq 'atRisk'" -Top 50
$HighRiskEvents | Select-Object DetectedDateTime, UserPrincipalName, RiskEventType, RiskLevel, IpAddress, DetectionTimingType | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "AppRoleAssignment.ReadWrite.All","Application.Read.All" -NoWelcome
# Grant least-privilege Graph permissions to the Sentinel Logic App Managed Identity
$LogicAppMI = Get-MgServicePrincipal -Filter "displayName eq 'LA-Entra-RevokeAndNotify'"
$GraphSP    = Get-MgServicePrincipal -Filter "appId eq '00000003-0000-0000-c000-000000000000'"
$Perms      = @("User.RevokeSessions.All", "IdentityRiskyUser.ReadWrite.All")
foreach ($p in $Perms) {
    $Role = $GraphSP.AppRoles | Where-Object { $_.Value -eq $p -and $_.AllowedMemberTypes -contains "Application" }
    New-MgServicePrincipalAppRoleAssignment -ServicePrincipalId $LogicAppMI.Id -BodyParameter @{
        PrincipalId = $LogicAppMI.Id; ResourceId = $GraphSP.Id; AppRoleId = $Role.Id
    }
}`,
  },

  {
    id: 'AUD-03',
    domainId: 'audit-logs',
    scenarioTag: '3. Sign-In Logs Deep Diagnostics',
    title: 'Sign-In Logs Forensics: Token Issuance, CAE & Tracing',
    subtitle: 'Correlate interactive vs. non-interactive sign-ins, token claims, CAE revocations, and CorrelationId chains',
    oneLiner:
      'Diagnoses complex authentication failures and token theft by tracing Interactive, Non-Interactive, CAE, and CorrelationId telemetry across Entra sign-in logs.',
    theory: [
      {
        heading: 'Why Deep Sign-In Log Forensics Is Essential for Identity Operations',
        body: 'Entra ID Sign-in logs are the primary diagnostic and forensic record for both troubleshooting broken user access and investigating token theft or adversary-in-the-middle (AiTM) intrusions. Looking only at the default **User sign-ins (interactive)** tab misses the vast majority of cloud activity: modern desktop apps (Outlook, Teams, OneDrive, VS Code) authenticate interactively once and then perform hundreds of silent background token refreshes recorded exclusively in **User sign-ins (non-interactive)**. Understanding how interactive sign-ins, silent refresh chains, **Continuous Access Evaluation (CAE)** claim challenges, and `CorrelationId` / `SessionId` identifiers fit together allows engineers to pinpoint exact failure causes in minutes instead of guessing.',
      },
      {
        heading: 'How Interactive vs. Non-Interactive Token Issuance Works Under the Hood',
        body: 'During an **interactive** sign-in (`SigninLogs`), the user presents credentials, MFA, or a Primary Refresh Token (PRT) to `login.microsoftonline.com` to obtain a Refresh Token (RT) and an initial Access Token (AT). Every subsequent background token renewal—whether fetching a new SharePoint access token via a refresh token, exchanging an OBO (On-Behalf-Of) token, or silently acquiring a token via Windows Web Account Manager (WAM)—is logged in **Non-interactive user sign-ins** (`AADNonInteractiveUserSignInLogs`). Non-interactive logs are aggregated in the portal by default to reduce noise, so a single row may represent dozens of background refreshes. Crucially, `SessionId` (or `OriginalRequestId`) links an entire family of silent refreshes back to the initial interactive sign-in that minted the parent token.',
      },
      {
        heading: 'Key Concepts: CorrelationId, UniqueTokenIdentifier, CAE, and IncomingTokenType',
        body: 'Four forensic fields unlock root-cause clarity: (1) **`CorrelationId`** is a client-generated GUID that ties together every retry, MFA prompt, Conditional Access evaluation, and error code (`AADSTS*`) belonging to a single user sign-in attempt; (2) **`UniqueTokenIdentifier`** (`uti`) uniquely fingerprints a specific issued token so investigators can trace token replay across IP addresses; (3) **`IsThroughGlobalSecureAccess`** and **`TokenIssuerType`** (`AzureAD` vs. `ADFederationServices`) reveal whether the token came from Entra directly or federated AD FS; and (4) **`IncomingTokenType`** (`primaryRefreshToken`, `refreshToken`, `saml11`, `none`) plus **`AuthenticationDetails`** show step-by-step whether MFA was newly prompted or satisfied from a cached claim in the PRT.',
      },
      {
        heading: 'Cross-Service Interactions: Continuous Access Evaluation (CAE) and Token Protection',
        body: 'When a CAE-capable client (Outlook, Teams, Exchange Online, SharePoint Online, Microsoft Graph) receives a long-lived CAE access token (up to 28 hours), the resource provider subscribes to critical event revocations (account disabled, password changed, user risk elevated, or strict IP location change). When a revocation fires, the resource provider rejects the cached token with an HTTP `401` `claims` challenge, forcing the client back to Entra ID. That forced re-evaluation appears in Sign-in logs with `TokenProtectionStatusDetails`, `ConditionalAccessStatus`, and CAE evaluation details—proving whether **Strict location enforcement** or a **Revoke sessions** command actually terminated the active session.',
      },
      {
        heading: 'Retention Limits, Ingestion Latency, and Diagnostic Licensing',
        body: 'In the Entra Admin Center portal, Sign-in logs are retained for **7 days** on Entra ID Free and **30 days** on **Entra ID P1 / P2**. Non-interactive, Service Principal, and Managed Identity sign-in logs are accessible in the portal with Entra ID P1/P2 and via Microsoft Graph (`beta` / `v1.0` `/auditLogs/signIns`) or Log Analytics export. Portal display latency is typically 5–15 minutes, while Log Analytics export adds ~2–5 minutes. Because `AADNonInteractiveUserSignInLogs` often generates 10×–20× the volume of interactive `SigninLogs`, enterprises using Log Analytics frequently configure **Basic Logs** or **Auxiliary Logs** tiering for non-interactive tables while keeping interactive `SigninLogs` on the Analytics tier for NRT alerting.',
      },
      {
        heading: 'Diagnostic Methodology and Common Investigation Traps',
        body: 'A frequent troubleshooting mistake is investigating a user lockout by looking only at `Status = Failure` in Interactive logs—often the real error (`AADSTS50076` MFA required, `AADSTS53003` CA block, or `AADSTS50158` external security challenge) occurred silently in `AADNonInteractiveUserSignInLogs`, causing a background app to show a generic "Need Password" prompt. Another forensic trap in AiTM investigations is assuming an attacker is gone once Interactive sign-ins stop; attackers with a stolen `refreshToken` or `primaryRefreshToken` continue pulling emails silently via `AADNonInteractiveUserSignInLogs` from a different IP address under the same `SessionId`. Always pivot on `SessionId` and `CorrelationId` across **both** tables.',
      },
    ],
    examples: [
      {
        title: 'Tracing an AiTM Token Replay Across Two Countries via SessionId',
        situation: 'A finance director completed MFA from Chicago (`198.51.100.12`), yet 4 minutes later Exchange Online audit logs showed suspicious mailbox searches from Frankfurt (`203.0.113.88`) with no second interactive login.',
        configuration: 'KQL Forensic Pivot:\n- Step 1: Locate initial Chicago interactive sign-in in `SigninLogs` and copy `SessionId` (`a1b2c3d4-...`)\n- Step 2: Query `union SigninLogs, AADNonInteractiveUserSignInLogs | where SessionId == "a1b2c3d4-..."`\n- Step 3: Compare `IPAddress`, `UserAgent`, `IncomingTokenType`, and `DeviceDetail.deviceId` across rows',
        result: 'The union query immediately exposed 14 non-interactive Graph and Exchange token refreshes from Frankfurt reusing the exact `SessionId` with `IncomingTokenType == "refreshToken"` and an empty `deviceId`, proving cookie/token replay and confirming full containment after `Revoke-MgUserSignInSession`.',
      },
      {
        title: 'Diagnosing an Infinite Outlook "Need Password" Loop via CorrelationId',
        situation: 'After enabling a Conditional Access Token Protection and CAE Strict Location policy, 35 hybrid-joined users saw Outlook repeatedly prompt for credentials without showing a clear error.',
        configuration: 'Portal & KQL Trace:\n- Capture `CorrelationId` from Outlook\'s **Sign-in error details** dialog (`More details`)\n- Filter `AADNonInteractiveUserSignInLogs | where CorrelationId == "<GUID>"`\n- Inspect `ResultType`, `ConditionalAccessPolicies`, and `AuthenticationDetails`',
        result: 'The `CorrelationId` trace revealed `AADSTS53003` triggered by a split-tunnel VPN mismatch: Outlook connected to Entra via the corporate VPN IP (`Named Location: Trusted`), while Exchange Online saw the user\'s home ISP IP, causing CAE Strict Location to issue continuous `401` claim challenges. Routing M365 endpoints consistently resolved the loop immediately.',
      },
      {
        title: 'Verifying PRT vs. Browser MFA Satisfaction in Authentication Details',
        situation: 'A security auditor questioned why a user accessing SharePoint from a Windows 11 laptop was not prompted for MFA despite a Conditional Access policy requiring Phishing-Resistant MFA.',
        configuration: 'Open `Sign-in logs → Event → Authentication Details` tab:\n- Verify `Authentication Method = Previously satisfied` (`Windows Hello for Business` claim inside `IncomingTokenType = primaryRefreshToken`)\n- Verify `Conditional Access` tab shows `CA03-PhishingResistantMFA = Success` with `AuthenticationStrength = Phishing-resistant MFA`',
        result: 'Provided concrete audit evidence that Windows Hello for Business satisfied the phishing-resistant strength cryptographically via the TPM-bound PRT without requiring redundant browser prompts.',
      },
    ],
    license: 'Entra ID P1 / P2 (30-day retention & full non-interactive tabs)',
    minRole: 'Reports Reader / Security Reader',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/~/SignIns',
    hasSignInAnalyzer: true,
    steps: [
      {
        stepNumber: 1,
        title: 'Switch Across All Four Sign-In Log Streams',
        where: 'Monitoring & health → Sign-in logs (Interactive / Non-interactive / Service principal / Managed identities)',
        screenshots: [
          {
            src: 'screenshots/aud-log-tabs.png',
            caption: 'Entra Sign-in logs tabs separating User interactive, User non-interactive, Service principal, and Managed identity sign-ins',
          },
        ],
        clicks: [
          '**Start with Interactive:** Open `Monitoring & health → Sign-in logs → User sign-ins (interactive)` to find the initial authentication event, `CorrelationId`, and `SessionId`.',
          '**Pivot to Non-interactive:** Click **User sign-ins (non-interactive)** whenever diagnosing Outlook/Teams silent loops, OBO API errors, or post-phishing token replay.',
          '**Check workload tabs:** Use **Service principal sign-ins** and **Managed identities for Azure resources sign-ins** when troubleshooting daemon apps, Logic Apps, or Azure automation failures.',
        ],
        fieldTable: {
          title: 'Entra Sign-In Log Streams & Forensic Scope',
          headers: ['Portal Tab', 'Log Analytics Table', 'What It Captures'],
          rows: [
            ['User sign-ins (interactive)', '`SigninLogs`', 'User-present authentications, MFA prompts, browser SSO, initial PRT/RT issuance'],
            ['User sign-ins (non-interactive)', '`AADNonInteractiveUserSignInLogs`', 'Silent refresh token renewals, WAM background refreshes, OBO token exchanges'],
            ['Service principal sign-ins', '`AADServicePrincipalSignInLogs`', 'Client credentials (secret/cert/OIDC) daemon & app-only token requests'],
            ['Managed identities', '`AADManagedIdentitySignInLogs`', 'Azure IMDS token acquisitions by system- and user-assigned Managed Identities'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Filter by CorrelationId, Status, Protocol & Token Attributes',
        where: 'Sign-in logs → + Add filters',
        screenshots: [
          {
            src: 'screenshots/ad-signin-logs-filter.png',
            caption: 'Filtering Sign-in logs by Correlation ID, Status, Authentication Protocol, and Client App',
          },
        ],
        clicks: [
          '**Filter exact CorrelationId:** Ask the affected user for the `Correlation ID` shown on the Entra error page (or in Microsoft 365 app diagnostics), click `+ Add filters → Correlation ID`, and apply.',
          '**Isolate failure codes:** Filter `Status = Failure` or `Interrupted` and add columns `Original transfer method`, `Incoming token type`, and `Token issuer type` via **Columns**.',
          '**Export or pivot to KQL:** For multi-day forensics across thousands of silent refreshes, open `Log Analytics` and union `SigninLogs` with `AADNonInteractiveUserSignInLogs`.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Inspect Activity Details, Conditional Access & Authentication Details',
        where: 'Sign-in event flyout → Basic info / Conditional Access / Authentication Details',
        screenshots: [
          {
            src: 'screenshots/ms-troubleshoot-signin.png',
            caption: 'Sign-in event flyout showing Sign-in error code, Conditional Access evaluation, and Authentication Details',
          },
        ],
        clicks: [
          '**Read Basic info & Device info:** Record `Sign-in error code` (`AADSTS*`), `Failure reason`, `Device ID`, `Join Type`, and `Compliant` status.',
          '**Inspect Conditional Access tab:** Click **Conditional Access** to see every policy that returned `Success`, `Failure`, or `Not applied`, then click the policy name to inspect which specific Grant or Session control failed.',
          '**Trace Authentication Details:** Click **Authentication Details** to read the chronological authentication step sequence (password, FIDO2, Windows Hello, PRT `Previously satisfied`, or MFA timeout).',
        ],
        fieldTable: {
          title: 'High-Frequency Sign-In Error Codes & Diagnostic Meaning',
          headers: ['Error Code', 'Meaning', 'First Diagnostic Tab to Check'],
          rows: [
            ['`53003` (`AADSTS53003`)', 'Access blocked by Conditional Access policy', '`Conditional Access` tab → locate policy with `Result = Failure`'],
            ['`50076` / `50074`', 'Strong authentication (MFA) required or user did not complete MFA', '`Authentication Details` tab → check MFA method & interruption reason'],
            ['`50158`', 'External security challenge not satisfied (CAE claim challenge, ToU, or MDA)', '`Conditional Access` + `Basic info` → check CAE / Session controls'],
            ['`530034`', 'Blocked by Conditional Access delegated/app restriction or CAE IP mismatch', '`Basic info` (IP) + `Conditional Access` → check Strict Location & VPN split-tunnel'],
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Verify CAE Claim Challenges & Session Revocation',
        where: 'Sign-in event flyout → Basic info (Token Protection / CAE) & Activity Details',
        screenshots: [
          {
            src: 'screenshots/ca-cae-blocked.png',
            caption: 'Sign-in failure confirming Continuous Access Evaluation (CAE) enforcement and token revocation',
          },
        ],
        clicks: [
          '**Verify CAE capability:** In the sign-in event details, confirm `Continuous Access Evaluation` / `Token issuer` and check for `AADSTS53003` or `AADSTS50158` following a revocation or IP change.',
          '**Check SessionId continuity:** Pivot in Log Analytics on `SessionId` after running `Revoke-MgUserSignInSession` to verify that all subsequent non-interactive refreshes from the compromised IP fail with `AADSTS50173` (Fresh token needed).',
          '**Document evidence:** Export the filtered `CorrelationId` / `SessionId` JSON or CSV for incident post-mortems and audit compliance.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Every Access Outage', text: 'Always collect the user\'s `CorrelationId` and inspect both Interactive and Non-interactive sign-in tabs before editing any Conditional Access policy.' },
        { label: 'Post-Phishing Forensics', text: 'Pivot on `SessionId` across `SigninLogs` and `AADNonInteractiveUserSignInLogs` to prove whether stolen tokens were replayed from foreign IPs.' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: 'Not Applicable (Read-Only Telemetry)', note: 'Sign-in diagnostics are read-only; restrict access to `Reports Reader` or `Security Reader` under least privilege.' },
        { tag: 'CONDITIONAL EXCLUDE', color: 'sky', item: 'High-Volume Non-Interactive Noise in NRT Rules', note: 'Filter out benign `ResultType == 0` background refreshes from trusted corporate IPs when building Sentinel alerts.' },
        { tag: 'NEVER EXCLUDE', color: 'rose', item: 'Non-Interactive Logs During Incident Response', note: 'Skipping `AADNonInteractiveUserSignInLogs` hides 90%+ of post-compromise token replay activity.' },
      ],
      nuances: [
        {
          title: 'Portal Non-Interactive Logs Are Aggregated; Log Analytics Shows Raw Events',
          body: 'In the Entra portal UI, non-interactive sign-ins with identical user, app, resource, and status are grouped into expandable summary rows. Exporting `AADNonInteractiveUserSignInLogs` to Log Analytics preserves individual timestamps and IP shifts needed for precise incident timelines.',
        },
        {
          title: 'Status "Interrupted" (50074 / 50140) Is Normal in Interactive Flows',
          body: 'An `Interrupted` status does not always indicate a failure. When Entra prompts for MFA, "Keep me signed in?", or a CAE claim challenge, the initial token request logs as `Interrupted` and is immediately followed (under the same `CorrelationId`) by a `Success` row once the user completes the prompt.',
        },
        {
          title: 'Split-Tunnel VPNs Break CAE Strict Location Enforcement',
          body: 'When CAE Strict Location is active, the client\'s egress IP seen by `login.microsoftonline.com` must match the IP seen by Exchange Online / SharePoint Online. If a split-tunnel VPN sends Entra auth through the corporate proxy but sends SharePoint direct-to-internet, CAE triggers continuous `401` claim challenges.',
        },
        {
          title: 'AADSTS50173 Proves Session Revocation Took Effect',
          body: 'After executing `Revoke-MgUserSignInSession`, the user\'s `signInSessionsValidFromDateTime` updates. Any attacker attempting to silently renew an access token using a pre-revocation refresh token will generate `ResultType == 50173` (`The provided grant has expired due to it being revoked`) in `AADNonInteractiveUserSignInLogs`.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'User reports "Access denied" in Outlook/Teams, but Interactive Sign-in logs show only Success',
        cause: 'The failure happened during a silent background refresh or OBO exchange logged exclusively in `AADNonInteractiveUserSignInLogs`.',
        fix: 'Switch to the **User sign-ins (non-interactive)** tab (or run a KQL `union` query) filtered by the user\'s UPN and inspect the exact `ResultType` and `ConditionalAccessPolicies` failure.',
        verify: 'Locate the failing non-interactive event matching the timestamp and confirm the exact `AADSTS*` error code and blocking policy name.',
      },
      {
        issue: 'Searching by CorrelationId in the Entra portal returns "No results found"',
        cause: 'Sign-in log portal ingestion has a 5–15 minute delay, the wrong Date filter (e.g., Last 1 hour) is selected, or the event is in the Non-interactive / Service Principal tab.',
        fix: 'Wait 10 minutes, expand the Date filter to `Last 24 hours`, and check both **User sign-ins (interactive)** and **User sign-ins (non-interactive)** tabs.',
        verify: 'Confirm the event appears with the matching `Correlation ID` in Basic info.',
      },
      {
        issue: 'Authentication Details tab shows "Previously satisfied" and auditor cannot see which MFA method was used',
        cause: 'The user authenticated via a Windows PRT or existing session cookie that already carried an `mfa` claim from an earlier interactive sign-in.',
        fix: 'Copy the `SessionId` from the event and search earlier `SigninLogs` for that same `SessionId` where `AuthenticationDetails` shows the initial interactive challenge (`FIDO2`, `Windows Hello for Business`, or `Microsoft Authenticator`).',
        verify: 'Confirm the parent interactive event under the same `SessionId` records `Succeeded = true` with the specific MFA method.',
      },
      {
        issue: 'Recurring AADSTS53003 / 50158 claim-challenge loop on VPN users after enabling CAE Strict Location',
        cause: 'Split-tunnel VPN routes `login.microsoftonline.com` through a different egress IP than Exchange Online or SharePoint Online.',
        fix: 'Align VPN split-tunnel rules so Entra ID and Microsoft 365 endpoints egress through the same IP range (either both direct or both via corporate proxy/Global Secure Access).',
        verify: 'Inspect `SigninLogs` and confirm `IPAddress` matches between Entra token issuance and M365 resource sign-ins with `ResultType = 0`.',
      },
      {
        issue: 'Cannot view Non-interactive sign-in logs or Graph /auditLogs/signIns returns HTTP 403',
        cause: 'Tenant lacks Entra ID P1/P2 licensing or the calling admin/script lacks `AuditLog.Read.All` and `Directory.Read.All` permissions.',
        fix: 'Confirm Entra ID P1/P2 is active in the tenant and reconnect Graph PowerShell with `Connect-MgGraph -Scopes "AuditLog.Read.All","Directory.Read.All"`.',
        verify: 'Run `Get-MgAuditLogSignIn -Top 5` and confirm sign-in records return with HTTP 200.',
      },
      {
        issue: 'Stolen session appears active after password reset even though Interactive logins stopped',
        cause: 'Password reset alone may not immediately invalidate all non-CAE refresh tokens across every app until `revokeSignInSessions` is invoked.',
        fix: 'Execute `Revoke-MgUserSignInSession -UserId <UPN>` and trace the `SessionId` in `AADNonInteractiveUserSignInLogs` for foreign IPs.',
        verify: 'Confirm subsequent refresh attempts from the attacker IP fail with `AADSTS50173` (`The provided grant has expired due to it being revoked`).',
      },
      {
        issue: 'Log Analytics costs spiked sharply after enabling Entra Sign-in log export',
        cause: '`AADNonInteractiveUserSignInLogs` generates 10×–20× more ingestion volume than interactive logs and was placed on the full Analytics table tier.',
        fix: 'Move `AADNonInteractiveUserSignInLogs` to the **Basic Logs** (or **Auxiliary**) table plan in Log Analytics for ad-hoc forensic pivots while keeping `SigninLogs` on the Analytics tier.',
        verify: 'Check `Log Analytics → Usage and estimated costs` after 48 hours and confirm daily billable GB dropped substantially while interactive alerting remains intact.',
      },
    ],
    diagnosticKql: `// Forensic SessionId & CorrelationId trace across Interactive + Non-Interactive logs
let TargetUser = "user@contoso.com";
union SigninLogs, AADNonInteractiveUserSignInLogs
| where TimeGenerated > ago(7d)
| where UserPrincipalName =~ TargetUser
| extend DeviceId = tostring(DeviceDetail.deviceId), IsCompliant = tostring(DeviceDetail.isCompliant)
| project TimeGenerated, Type, ResultType, ResultDescription, AppDisplayName, ResourceDisplayName,
    IPAddress, Location, ClientAppUsed, IncomingTokenType, OriginalTransferMethod,
    ConditionalAccessStatus, DeviceId, IsCompliant, SessionId, CorrelationId
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "AuditLog.Read.All" -NoWelcome
$CorrId = "<PASTE-CORRELATION-ID-GUID>"
$Filter = [uri]::EscapeDataString("correlationId eq '$CorrId'")
$Events = (Invoke-MgGraphRequest -Method GET -Uri "https://graph.microsoft.com/beta/auditLogs/signIns?\$filter=$Filter" -OutputType PSObject).value
$Events | Select-Object createdDateTime, isInteractive, userPrincipalName, appDisplayName, resourceDisplayName,
    ipAddress, incomingTokenType, @{N='ErrorCode';E={$_.status.errorCode}}, @{N='FailureReason';E={$_.status.failureReason}},
    conditionalAccessStatus | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "AuditLog.Read.All" -NoWelcome
# Export a 24-hour forensic bundle (Interactive + Non-Interactive) for a suspected compromised user
$UPN   = "user@contoso.com"
$Since = (Get-Date).ToUniversalTime().AddHours(-24).ToString("yyyy-MM-ddTHH:mm:ssZ")
$Filter = [uri]::EscapeDataString("userPrincipalName eq '$UPN' and createdDateTime ge $Since")
$Logs = (Invoke-MgGraphRequest -Method GET -Uri "https://graph.microsoft.com/beta/auditLogs/signIns?\$filter=$Filter&\$top=500" -OutputType PSObject).value
$Logs | ConvertTo-Json -Depth 10 | Out-File ".\\Forensic-SignIns-$($UPN -replace '@','_').json" -Encoding utf8
Write-Host "Exported $($Logs.Count) sign-in events for $UPN."`,
  },

  {
    id: 'AUD-04',
    domainId: 'audit-logs',
    scenarioTag: '4. Provisioning Logs & Entra Workbooks',
    title: 'Provisioning Logs, Workbooks & Tier-0 Drift Alerting',
    subtitle: 'Monitor SCIM/HR provisioning health, operationalize Entra Workbooks, and alert on Tier-0 directory drift',
    oneLiner:
      'Monitors Entra provisioning pipelines, visualizes posture with Entra Workbooks, and alerts automatically on unauthorized Tier-0 directory drift.',
    theory: [
      {
        heading: 'What Provisioning Logs, Workbooks, and Tier-0 Drift Alerting Accomplish',
        body: 'Enterprise identity security depends on two continuous observability pillars: verifying that automated user lifecycle pipelines (**Provisioning logs**) accurately create, update, and deprovision accounts across SaaS and HR systems, and detecting unauthorized administrative changes (**Tier-0 directory drift**) in **Audit logs** before persistence takes hold. Silent SCIM provisioning quarantines leave terminated employees with active Salesforce, GitHub, or ServiceNow accounts for weeks. Meanwhile, unmonitored changes to Global Administrator memberships, Conditional Access policies, Trusted Named Locations, or App Registration credentials create stealth backdoors. Combining **Entra Provisioning Logs**, **Microsoft Entra Monitoring Workbooks**, and **Azure Monitor / Sentinel Scheduled Query Alerts** turns raw directory telemetry into actionable operational governance.',
      },
      {
        heading: 'How Provisioning Logs and Directory Audit Logs Work Under the Hood',
        body: 'The Entra ID Provisioning Service runs incremental synchronization cycles (typically every 40 minutes for SCIM Enterprise Apps and Cloud Sync, or on-demand for single-user tests). Each processed object emits a structured record into `AADProvisioningLogs` containing `ProvisioningAction` (`Create`, `Update`, `Delete`, `Disable`, `StagedDelete`), `ProvisioningStatusInfo` (`Success`, `Failure`, `Skipped`, `Warning`), and a granular `ProvisioningSteps` array tracing **Import → Scoping → Matching → Attribute Mapping → Export**. Concurrently, every directory write operation—role assignment, group membership change, federation trust edit, or CA policy update—is recorded in `AuditLogs` with `InitiatedBy`, `TargetResources`, and `ModifiedProperties` (`oldValue` vs. `newValue`). Streaming both tables via Diagnostic Settings into Log Analytics powers all built-in Entra Workbooks and real-time alert rules.',
      },
      {
        heading: 'Key Concepts: Quarantine State, Skipped Reasons, and Tier-0 Control Plane Objects',
        body: 'When a SaaS SCIM endpoint repeatedly returns HTTP `401`/`403` (expired bearer token) or fails >40% of exports, Entra places the provisioning job into **Quarantine**—halting all joiner/mover/leaver updates until an admin fixes the credential and restarts provisioning. In `AADProvisioningLogs`, `Skipped` events are equally important: a `SkipReason` such as `NotEffectivelyEntitled` or `ScopingFilterMismatch` explains why a user was not created or why a leaver was not disabled. On the governance side, **Tier-0 control plane objects** encompass privileged Entra roles (`Global Administrator`, `Privileged Role Administrator`, `Conditional Access Administrator`, `Application Administrator`), break-glass accounts, Conditional Access policies, Authentication Methods policies, and External/Cross-Tenant Access settings.',
      },
      {
        heading: 'Cross-Service Interactions with HR Connectors, Azure Monitor, and Sentinel',
        body: 'Provisioning telemetry spans inbound HR-driven provisioning (Workday, SAP SuccessFactors), outbound SCIM SaaS provisioning (ServiceNow, Slack, AWS IAM Identity Center, Snowflake), and **Entra Cloud Sync** (AD-to-Entra hybrid sync). Exporting `AADProvisioningLogs`, `AuditLogs`, and `SigninLogs` into a single **Log Analytics workspace** unlocks pre-built **Entra Monitoring Workbooks**—including *Provisioning Analysis*, *Provisioning Insights*, *Conditional Access Insights and Reporting*, *Authentication Methods Activity*, and *Cross-Tenant Access Activity*. From the exact same workspace, **Azure Monitor Scheduled Query Alerts** (using Action Groups for email/Teams/PagerDuty/Webhook) or **Microsoft Sentinel Analytics Rules** fire within 5 minutes whenever a provisioning job enters Quarantine or a Tier-0 directory modification occurs outside an approved PIM activation.',
      },
      {
        heading: 'Licensing, Retention Limits, and Workbook Prerequisites',
        body: 'Viewing **Provisioning logs** in the Entra portal retains data for **30 days** with **Entra ID P1 / P2** (7 days on Entra ID Free). Opening and saving **Entra Monitoring Workbooks** requires an Azure subscription with a **Log Analytics workspace** linked via `Entra ID → Monitoring & health → Diagnostic settings`, plus `Monitoring Reader` / `Log Analytics Reader` permissions on the workspace (`Workbook Contributor` to save custom workbooks). Azure Monitor Scheduled Query Alert rules incur a nominal monthly cost per rule (~$1.50/rule/month for 5-minute evaluation) and require **no** full SIEM deployment—making them ideal even for tenants that have not yet onboarded Microsoft Sentinel.',
      },
      {
        heading: 'Design Guidance: High-Signal Alerting Without Alert Fatigue',
        body: 'A common mistake is alerting on every `AuditLogs` event or every transient SCIM `429 Too Many Requests` error, which quickly buries SOC teams in noise. High-signal operational design separates **health alerts** from **Tier-0 security drift alerts**: (1) alert on Provisioning failures only when `ProvisioningStatusInfo.status == "Failure"` exceeds a sustained threshold (e.g., >5 failures in 1 hour) or when a job enters **Quarantine**; (2) alert immediately (P1) on **every** permanent (non-PIM) Tier-0 role assignment, any break-glass account sign-in or password change, any Conditional Access policy deletion/disablement, any new federated domain or Cross-Tenant Access inbound trust, and any credential added to a high-privilege App Registration; and (3) review the *Provisioning Analysis* and *CA Insights* workbooks weekly during IAM operational standups.',
      },
    ],
    examples: [
      {
        title: 'SaaS Enterprise Catching a Silent SCIM Token Expiration Before Leavers Retained Access',
        situation: 'A 4,500-seat tech company\'s Snowflake SCIM bearer token expired on a Friday night. Previously, expired tokens went unnoticed for weeks, leaving terminated staff with active database access.',
        configuration: 'Azure Monitor Scheduled Query Alert (`AUD04-Alert-ProvisioningQuarantine`):\n- Workspace: `LAW-Entra-Security-Prod`, Frequency: `Every 15 minutes`, Lookback: `1 hour`\n- KQL: `AADProvisioningLogs | where ResultType == "Failure" and ResultDescription has_any ("Unauthorized","401","Quarantine","InvalidCredentials")`\n- Action Group: `AG-IAM-OnCall-TeamsWebhook` + ServiceNow P2 ticket',
        result: 'Within 18 minutes of the first `401 Unauthorized` export failure, the IAM team received a Teams alert naming the exact Snowflake Enterprise App and failing SCIM endpoint, rotating the bearer token before a single Monday offboarding cycle was missed.',
      },
      {
        title: 'Banking Group Detecting Unauthorized Permanent Global Admin Assignment (Tier-0 Drift)',
        situation: 'A regulated bank mandated that all Global Administrator roles must be activated exclusively through PIM JIT (`Add member to role completed (PIM activation)`), with zero permanent standing assignments.',
        configuration: 'Sentinel / Azure Monitor Alert (`AUD04-Alert-Tier0-StandingRoleDrift`):\n- KQL filters `AuditLogs | where OperationName == "Add member to role"` (excluding PIM activations)\n- Target role list: `Global Administrator`, `Privileged Role Administrator`, `Security Administrator`, `Conditional Access Administrator`, `Application Administrator`\n- Severity: `Sev 0 / High`, Action Group: P1 SOC Pager + CISO Notification',
        result: 'When a contractor mistakenly assigned permanent `Application Administrator` to a test account instead of PIM Eligible, the alert fired in 4 minutes, allowing immediate remediation and audit documentation.',
      },
      {
        title: 'Retail Organization Visualizing MFA & CA Rollout Readiness via Entra Workbooks',
        situation: 'An IAM director needed a live executive dashboard tracking legacy auth elimination, phishing-resistant MFA adoption, and SCIM provisioning success rates across 28 SaaS apps.',
        configuration: 'Enabled Entra Diagnostic Settings (`AuditLogs`, `SignInLogs`, `AADNonInteractiveUserSignInLogs`, `AADProvisioningLogs`) → Pinned built-in **Provisioning Analysis**, **Authentication Methods Activity**, and **Conditional Access Insights** workbooks to an Azure Shared Dashboard.',
        result: 'Eliminated 6 hours/week of manual CSV exports and gave security leadership live drill-down visibility into every failing SCIM attribute mapping and unprotected cloud application.',
      },
    ],
    license: 'Entra ID P1 / P2 + Azure Monitor / Log Analytics Workspace',
    minRole: 'Reports Reader + Monitoring Contributor (Azure)',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/~/Workbooks',
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect Provisioning Logs & Quarantine Health',
        where: 'Identity → Applications → Enterprise applications → <App> → Provisioning → Provisioning logs',
        screenshots: [
          {
            src: 'screenshots/scen-scim-1.png',
            caption: 'Enterprise Application Provisioning blade displaying sync status, cycle health, and Quarantine alerts',
          },
        ],
        clicks: [
          '**Check Provisioning health:** Open `Monitoring & health → Provisioning logs` (tenant-wide view) or navigate inside a specific SCIM Enterprise App\'s `Provisioning` blade.',
          '**Filter failures & skips:** Filter `Status = Failure` to spot expired SCIM tokens (`401`) or schema mismatches (`400`), and filter `Status = Skipped` to diagnose why expected joiners or leavers were not synchronized.',
          '**Watch for Quarantine:** In the app\'s `Provisioning` overview, verify `Current cycle status` is `Healthy` (not `Quarantined`) and review `Last cycle completed` timestamp.',
        ],
        fieldTable: {
          title: 'Provisioning Log Statuses & Troubleshooting Actions',
          headers: ['Status', 'Common Root Cause', 'Remediation Action'],
          rows: [
            ['`Failure` (`401`/`403`)', 'Expired SCIM bearer token or revoked OAuth consent', 'Regenerate SCIM secret token in target SaaS app, update Admin Credentials, click **Restart provisioning**'],
            ['`Failure` (`400`/`409`)', 'Duplicate `userName`/`email` conflict or missing required target attribute', 'Inspect `Troubleshooting & Recommendations` tab; fix conflicting target user or attribute mapping expression'],
            ['`Skipped`', 'User outside assigned group, `SoftDeleted`, or failed Scoping Filter', 'Open `Modified Properties` / `Steps` tab to confirm `SkipReason` (`NotEffectivelyEntitled` vs. `ScopingFilter`)'],
            ['`Quarantined`', 'Sustained export error rate >40% or consecutive auth failures', 'Resolve underlying token/network error, test connection, and click **Restart provisioning**'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Drill Into Provisioning Pipeline Steps & Attribute Mappings',
        where: 'Provisioning logs → Select event → Steps & Troubleshooting & Recommendations',
        screenshots: [
          {
            src: 'screenshots/scen-scim-3.png',
            caption: 'Provisioning event details tracing Import, Match, Attribute Mapping, and Export steps',
          },
        ],
        clicks: [
          '**Trace the 5-stage pipeline:** Click any failed or skipped provisioning row and open the **Steps** tab to see exact pass/fail results across `Import`, `Scope`, `Match`, `Mapping`, and `Export`.',
          '**Verify attribute transforms:** Open **Modified Properties** to compare `Old Value` vs. `New Value` (for example, confirming `active: true → false` fired when an employee was disabled in Entra).',
          '**Validate with Provision on demand:** After fixing an attribute mapping or scoping filter, use **Provision on demand** on a single test user to confirm immediate success without waiting 40 minutes.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Configure Diagnostic Settings & Launch Entra Workbooks',
        where: 'Monitoring & health → Diagnostic settings → Workbooks',
        screenshots: [
          {
            src: 'screenshots/aud-diag-settings.png',
            caption: 'Diagnostic settings streaming ProvisioningLogs and AuditLogs into Log Analytics for Workbooks & Alerts',
          },
        ],
        clicks: [
          '**Enable full diagnostic streaming:** In `Monitoring & health → Diagnostic settings`, confirm `AuditLogs`, `ProvisioningLogs`, `SignInLogs`, and `NonInteractiveUserSignInLogs` are streaming to your Log Analytics workspace.',
          '**Open Entra Workbooks:** Navigate to `Monitoring & health → Workbooks` and open **Provisioning Analysis** (to chart failure rates per app) and **Conditional Access Insights and Reporting**.',
          '**Save custom view:** Click **Edit** on a built-in workbook, add a custom KQL tile tracking Tier-0 directory changes over 30 days, and click **Save As** into your security resource group.',
        ],
        fieldTable: {
          title: 'High-Priority Tier-0 Directory Drift Audit Operations to Alert On',
          headers: ['AuditLogs `OperationName`', 'Risk / Drift Signal', 'Alert Priority'],
          rows: [
            ['`Add member to role` (non-PIM)', 'Standing permanent assignment to a privileged Entra role', 'P1 (Immediate)'],
            ['`Delete conditional access policy` / `Update conditional access policy`', 'Disabling, deleting, or weakening Conditional Access protection', 'P1 (Immediate)'],
            ['`Update application – Certificates and secrets management`', 'New secret/certificate added to an App Registration (potential persistence)', 'P1 / P2'],
            ['`Add unverified domain` / `Set federation settings on domain`', 'Rogue domain federation or token-signing trust manipulation', 'P1 (Immediate)'],
            ['`Update cross-tenant access settings`', 'Weakening B2B inbound/outbound trust or MFA acceptance rules', 'P2 (High)'],
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Deploy Azure Monitor Alerts for Tier-0 Drift & Provisioning Failures',
        where: 'Azure Portal → Monitor → Alerts → + Create → Alert rule',
        screenshots: [
          {
            src: 'screenshots/pim-roles-list.png',
            caption: 'Tier-0 privileged roles monitored continuously for unauthorized standing assignments and drift',
          },
        ],
        clicks: [
          '**Create Scheduled Query Alert:** In Azure Monitor, select your Log Analytics workspace, choose **Custom log search**, and paste the Tier-0 drift KQL query covering privileged role assignments, CA edits, and credential additions.',
          '**Configure evaluation window:** Set `Check every = 5 minutes`, `Lookback period = 5 minutes`, and `Threshold = Greater than 0` results.',
          '**Attach Action Group:** Link an Action Group routing `Sev 1` alerts to your SOC Teams webhook, email distribution list, or ITSM webhook, and test with a benign non-production group/policy change.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Every Production Tenant', text: 'Deploy Tier-0 drift alerting on `AuditLogs` immediately—even without Microsoft Sentinel, Azure Monitor Scheduled Query Alerts cost pennies per day.' },
        { label: 'Any Tenant Using SCIM or HR Sync', text: 'Configure automated Quarantine and `401` failure alerting so leaver deprovisioning never stalls silently.' },
      ],
      exclusions: [
        { tag: 'ALWAYS EXCLUDE', color: 'emerald', item: 'Approved PIM Activation Events (`PIM activation`)', note: 'Filter out routine time-bound PIM activations from standing-role drift alerts (alert separately on PIM policy changes).' },
        { tag: 'CONDITIONAL EXCLUDE', color: 'sky', item: 'Known IaC CI/CD Service Principal (Only for Expected CA Updates)', note: 'If Conditional Access is managed via Terraform/M365DSC, tag IaC-initiated updates as informational while alerting P1 on all portal/manual edits.' },
        { tag: 'NEVER EXCLUDE', color: 'rose', item: 'Global Admin Changes, Break-Glass Modifications, or CA Deletions', note: 'Every change to Tier-0 emergency controls must generate an immutable, out-of-band alert.' },
      ],
      nuances: [
        {
          title: 'ProvisioningLogs Table Name Differs Between Portal and Log Analytics',
          body: 'In Entra Diagnostic Settings, the checkbox is labeled `ProvisioningLogs`, whereas the resulting table in Log Analytics / Microsoft Sentinel is named `AADProvisioningLogs`. Writing KQL against `ProvisioningLogs` returns a table-not-found error.',
        },
        {
          title: 'Restarting a Quarantined Job Triggers an Initial Full Sync Cycle',
          body: 'Clicking **Restart provisioning** clears the watermark and forces Entra to re-evaluate every scoped user against the target SaaS app. Always verify scoping filters and accidental-deletion thresholds before restarting provisioning on large (>10,000 user) apps.',
        },
        {
          title: 'Entra Workbooks Query Log Analytics Directly — Zero Portal Data Without Diagnostic Settings',
          body: 'Opening `Entra ID → Workbooks` displays an empty error banner until Diagnostic Settings have been streaming `AuditLogs`, `SignInLogs`, and `ProvisioningLogs` into a Log Analytics workspace for at least 15–30 minutes.',
        },
        {
          title: 'AuditLogs InitiatedBy Differs for Users vs. Service Principals',
          body: 'When a human admin modifies a Conditional Access policy, `InitiatedBy.user.userPrincipalName` is populated. When an attacker or automation script uses a compromised App Registration, `InitiatedBy.user` is empty and `InitiatedBy.app.displayName` / `servicePrincipalId` holds the actor—KQL alerts must coalesce both fields.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Entra Workbooks blade displays "The query could not be executed" or missing table errors',
        cause: 'Diagnostic Settings have not been configured to stream `AuditLogs`, `SignInLogs`, or `AADProvisioningLogs` to the selected Log Analytics workspace, or no events have occurred yet.',
        fix: 'Verify `Entra ID → Diagnostic settings` points to the workspace and includes all required log categories; wait 30 minutes after initial setup.',
        verify: 'Run `union AuditLogs, AADProvisioningLogs | summarize count() by Type` in Log Analytics and confirm non-zero counts.',
      },
      {
        issue: 'SCIM app provisioning entered Quarantine after SaaS vendor rotated API tokens',
        cause: 'Consecutive HTTP `401 Unauthorized` responses from the target SCIM endpoint tripped Entra\'s automatic quarantine threshold.',
        fix: 'Generate a new SCIM bearer token in the SaaS vendor portal, paste it under `Enterprise app → Provisioning → Admin Credentials`, click **Test Connection**, save, and click **Restart provisioning**.',
        verify: 'Confirm `Provisioning overview` changes from `Quarantined` to `Healthy` and `AADProvisioningLogs` shows `ResultType == "Success"` on the next cycle.',
      },
      {
        issue: 'Terminated employee remained active in Salesforce despite being disabled in Entra ID',
        cause: 'User was removed from the assigned provisioning group *before* `accountEnabled = false` synced, or the target app\'s attribute mapping did not map `Not([IsSoftDeleted])` to `active`.',
        fix: 'Inspect `AADProvisioningLogs` for the user to check `SkipReason`; ensure the SCIM attribute mapping binds `Not([IsSoftDeleted])` → `active` and use **Provision on demand** to test deprovisioning.',
        verify: 'Confirm `AADProvisioningLogs` records `ProvisioningAction == "Disable"` with `ResultType == "Success"` and `active: false` in `ModifiedProperties`.',
      },
      {
        issue: 'Tier-0 drift alert missed a Conditional Access policy edit made by an automation SPN',
        cause: 'The KQL alert projected only `InitiatedBy.user.userPrincipalName` and filtered `where isnotempty(Actor)` on the user field alone.',
        fix: 'Update the KQL query to `extend Actor = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName))` so both human and workload actors trigger alerts.',
        verify: 'Run the updated query over `ago(30d)` and confirm service principal audit events appear with populated `Actor` names.',
      },
      {
        issue: 'Provisioning logs show "Skipped" with SkipReason "NotEffectivelyEntitled" for a new hire',
        cause: 'The Enterprise App is set to `Sync only assigned users and groups`, and the user is neither directly assigned nor a member of a directly assigned security group (nested groups are not supported by Entra SCIM provisioning).',
        fix: 'Assign the user\'s direct security group (or a dynamic group) under `Enterprise app → Users and groups`—never rely on nested group memberships for SCIM scoping.',
        verify: 'Run **Provision on demand** for the user and confirm `Import → Scope → Export` all show green checkmarks.',
      },
      {
        issue: 'Azure Monitor Scheduled Query Alert fires but no email or Teams notification arrives',
        cause: 'Action Group webhook URL expired, Teams Incoming Webhook connector was retired in favor of Workflows, or Alert Rule `Severity` was suppressed by an Alert Processing Rule.',
        fix: 'Open `Azure Monitor → Alerts → Action groups`, click **Test action group** to verify delivery, and migrate legacy Teams webhooks to Power Automate / Logic App workflow webhooks.',
        verify: 'Confirm test notification arrives in the target Teams channel and `Action group test history` reports `Succeeded`.',
      },
      {
        issue: 'High-volume ProvisioningLogs alert spams on-call with transient HTTP 429 rate-limit warnings',
        cause: 'Alert rule triggered on any non-Success status (`Warning` or single transient `429`) instead of sustained `Failure` or `Quarantine` conditions.',
        fix: 'Tighten KQL to `where ResultType == "Failure"` with `summarize Failures=count() by TargetSystem | where Failures >= 5` over a 30-minute window.',
        verify: 'Backtest the refined KQL over `ago(14d)` and confirm zero false-positive triggers while real `401`/Quarantine outages still fire.',
      },
    ],
    diagnosticKql: `// Combined Tier-0 Directory Drift & Provisioning Failure Monitor (24h)
let Tier0Ops = dynamic([
    "Add member to role",
    "Add conditional access policy", "Update conditional access policy", "Delete conditional access policy",
    "Update application – Certificates and secrets management",
    "Set federation settings on domain", "Update cross-tenant access settings"
]);
AuditLogs
| where TimeGenerated > ago(24h)
| where OperationName in (Tier0Ops)
| where OperationName !has "PIM activation"
| extend Actor = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName)),
         Target = tostring(TargetResources[0].displayName),
         TargetType = tostring(TargetResources[0].type)
| project TimeGenerated, Category, OperationName, Result, Actor, Target, TargetType, CorrelationId
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "AuditLog.Read.All" -NoWelcome
$Since = (Get-Date).ToUniversalTime().AddHours(-24).ToString("yyyy-MM-ddTHH:mm:ssZ")
# Audit failed SCIM / HR provisioning events in the last 24 hours
$ProvFails = Get-MgAuditLogProvisioning -Filter "activityDateTime ge $Since and provisioningStatusInfo/status eq 'failure'" -Top 100
$ProvFails | Select-Object ActivityDateTime, ProvisioningAction,
    @{N='TargetSystem';E={$_.TargetSystem.DisplayName}},
    @{N='TargetUser';E={$_.TargetIdentity.DisplayName}},
    @{N='ErrorCode';E={$_.ProvisioningStatusInfo.ErrorInformation.ErrorCode}},
    @{N='Reason';E={$_.ProvisioningStatusInfo.ErrorInformation.Reason}} | Format-Table -AutoSize`,
    deployPs: `# Deploy an Azure Monitor Scheduled Query Alert for Tier-0 Entra Directory Drift
$RG          = "RG-Security-Monitoring"
$Location    = "eastus"
$WorkspaceId = "/subscriptions/<SUB-ID>/resourceGroups/$RG/providers/Microsoft.OperationalInsights/workspaces/<LAW-NAME>"
$ActionGrpId = "/subscriptions/<SUB-ID>/resourceGroups/$RG/providers/microsoft.insights/actionGroups/<AG-NAME>"
$KqlQuery    = 'AuditLogs | where OperationName in ("Add member to role","Delete conditional access policy","Update conditional access policy","Set federation settings on domain") | where OperationName !has "PIM activation"'

az monitor scheduled-query create \`
  --name "AUD04-Alert-Tier0-DirectoryDrift" \`
  --resource-group $RG --location $Location --scopes $WorkspaceId \`
  --condition "count > 0" --condition-query $KqlQuery \`
  --evaluation-frequency 5m --window-size 5m --severity 1 \`
  --action-groups $ActionGrpId --description "Immediate alert on unauthorized Tier-0 Entra directory drift"`,
  },
];
