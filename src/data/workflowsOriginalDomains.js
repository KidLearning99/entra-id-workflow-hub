export const ORIGINAL_SUGGESTED_WORKFLOWS = [
  {
    id: 'AUTH-01',
    domainId: 'auth-passwordless',
    scenarioTag: '1. Unified Auth Methods & SMS Cutover',
    title: 'Migrate Legacy MFA & SSPR to Unified Auth Methods',
    subtitle: 'Complete cutover from retired per-user MFA & legacy SSPR blades without user lockout',
    oneLiner:
      'Consolidates legacy per-user MFA and standalone SSPR method controls into the unified Entra Authentication Methods policy.',
    theory: [
      {
        heading: "What Unified Authentication Methods Migration Is and the Problem It Solves",
        body: "Historically, Microsoft Entra ID split authentication method controls across three separate locations: legacy **MFA Service Settings** (covering sign-in MFA checkboxes), legacy **Self-Service Password Reset (SSPR)** method policies, and the newer **Authentication methods** blade. This fragmentation created security gaps where disabling SMS in one blade left it active in another, prevented group-level scoping for modern methods like Passkeys (FIDO2) or Temporary Access Pass, and forced admins to manage per-user MFA (`Enabled`/`Enforced`) flags outside Conditional Access. Microsoft deprecated the legacy MFA and SSPR method blades (with full retirement enforced across tenants), making migration to the unified **Authentication methods policy** mandatory."
      },
      {
        heading: "How the Migration State Machine Works Under the Hood",
        body: "The unified policy (`policies/authenticationMethodsPolicy`) uses `policyMigrationState` with three stages: `preMigration`, `migrationInProgress`, and `migrationComplete`. In **`preMigration`**, legacy MFA and SSPR blades still govern sign-in and password reset respectively, while the unified blade governs only newer methods such as FIDO2 and TAP. In **`migrationInProgress`**, Entra evaluates a logical **OR union** across all three blades: if SMS or Voice is checked in *either* legacy MFA, legacy SSPR, or the unified policy, the user can still use it. Once you advance to **`migrationComplete`**, Entra ignores both legacy blades completely and enforces only the unified Authentication Methods policy for every sign-in and SSPR flow."
      },
      {
        heading: "Key Concepts: Per-User MFA, System-Preferred MFA, and Method Scoping",
        body: "Legacy **Per-user MFA** (`Disabled`, `Enabled`, `Enforced`) operates independently of Conditional Access; users left in `Enforced` are challenged on every login regardless of Conditional Access exclusions or trusted locations, and should be reset to `Disabled` so Conditional Access governs all prompts. **System-preferred MFA** (`systemCredentialPreferences`) automatically prompts users with their strongest registered method (for example, Passkey or Microsoft Authenticator before SMS) even if an older weak method remains registered. Unified method scoping lets you target `All users` for strong methods while fencing `SMS` and `Voice call` strictly to an explicit exception group."
      },
      {
        heading: "Interactions With Conditional Access, SSPR, and Authentication Strengths",
        body: "The Unified Authentication Methods policy defines **which** methods users may register and use, while **Conditional Access** and **Authentication Strengths** define **when** and **how strongly** they must authenticate. For example, enabling `SMS` for a legacy exception group in the unified policy does not allow those users to bypass a Conditional Access policy requiring **Phishing-resistant MFA** on admin portals. Similarly, enabling `Microsoft Authenticator` with **Number Matching** and **Application/Location Context** in the unified blade upgrades push approvals globally across both Conditional Access MFA prompts and SSPR resets. Because SSPR and MFA share one unified policy after `migrationComplete`, any method enabled for MFA/SSPR works seamlessly across both flows where supported."
      },
      {
        heading: "Licensing, Limits, and Numbers",
        body: "Managing the Unified Authentication Methods policy, **Passkeys (FIDO2)**, **Microsoft Authenticator**, **Temporary Access Pass**, and **System-preferred MFA** is included in **Entra ID Free** (as well as P1 and P2). Conditional Access policies and **Authentication Strengths** enforcement require **Entra ID P1** (or P2). A single tenant-wide `authenticationMethodsPolicy` object governs all users, with per-method `includeTargets` and `excludeTargets` supporting security groups or `all_users`. Microsoft's migration timeline moved legacy MFA and SSPR method controls to retirement (originally scheduled for September 2025), meaning tenants still on `preMigration` or `migrationInProgress` must complete cutover to retain full control over SMS/Voice deprecation."
      },
      {
        heading: "Common Misconceptions",
        body: "The most common misconception is that toggling `SMS = Disabled` in the Unified Authentication Methods blade immediately blocks SMS sign-ins. As long as `policyMigrationState` is `preMigration` or `migrationInProgress` and `Text message to phone` remains checked in legacy MFA Service Settings or SSPR, users continue seeing SMS at login. Another misconception is that migrating to Unified Authentication Methods automatically converts users from legacy per-user MFA (`Enabled`/`Enforced`) to Conditional Access; per-user MFA states must be reset separately to `Disabled`. Finally, admins sometimes fear completing migration will break SSPR for users who only have phone numbers, whereas enabling `SMS` for a scoped exception group in the unified policy preserves SSPR for those users."
      },
      {
        heading: "Design Guidance: Safe Cutover Without User Lockout",
        body: "Follow a three-step cutover: first, audit `SigninLogs` (`AuthenticationDetails`) and legacy MFA/SSPR settings to inventory every group still relying on SMS or Voice; second, set `policyMigrationState` to `migrationInProgress`, configure strong methods (`Passkey (FIDO2)`, `Microsoft Authenticator`, `TAP`) for `All users`, and fence `SMS`/`Voice` to a documented exception group; third, enable **System-preferred MFA**, clear legacy per-user MFA flags after Conditional Access MFA is active, uncheck legacy MFA/SSPR method boxes, and switch `Manage migration` to **`Migration complete`**. Keep `SMS` excluded from privileged admin groups at all times."
      }
    ],
    examples: [
      {
        title: "4,200-Seat Municipal Government Retiring Legacy Per-User MFA & SMS",
        situation: "A city government had 1,800 staff still on legacy `Enforced` per-user MFA and 2,400 on Conditional Access, with SMS enabled in legacy SSPR allowing attackers to phish MFA codes.",
        configuration: "Migration State: `migrationInProgress` → audited 14 days of `SigninLogs` → `migrationComplete`\nUnified Methods: `Microsoft Authenticator` (Number Matching + Context) & `FIDO2` = `All users`; `SMS` = `SG-SMS-FieldWorkers-Exception` (110 frontline staff)\nSystem-Preferred MFA: `Enabled` (`all_users`)\nLegacy Per-User MFA: Bulk-reset all 1,800 `Enforced` accounts to `Disabled` after CA MFA verification",
        result: "SMS authentication volume dropped from 31% of all MFA prompts to 1.8% (restricted to the 110 field workers), and all CA exclusion rules began working consistently."
      },
      {
        title: "1,500-Seat Biotech Firm Closing SSPR SMS Loophole During Migration",
        situation: "Security admins disabled SMS in the Unified Authentication Methods blade, yet red-team testing confirmed users could still select `Text +XX XXXX` during SSPR and sign-in.",
        configuration: "Legacy MFA Service Settings: Unchecked `Text message to phone` and `Call to phone`\nLegacy SSPR Authentication Methods: Unchecked `Mobile phone`\nUnified Policy: Set `Manage migration = Migration complete` and `System-preferred MFA = Enabled`",
        result: "SMS disappeared immediately from both SSPR and interactive sign-in prompts for all non-exempt users, verified via `policyMigrationState == migrationComplete`."
      },
      {
        title: "9,000-Seat University Preserving Accessibility Voice Exceptions Cleanly",
        situation: "A university needed to disable Voice Call MFA for 8,900 students and faculty while retaining it for 85 users with documented accessibility accommodations.",
        configuration: "Unified Policy (`migrationComplete`): `Voice call` = `Enabled` scoped solely to `SG-MFA-Voice-Accessibility` (85 users)\nAll other users: `Microsoft Authenticator`, `Passkey (FIDO2)`, and `TAP` enabled\nConditional Access: `CA-Admins-PhishingResistant` requires `FIDO2`/`WHfB` for all IT admins",
        result: "The 85 accommodated users retained Voice Call access seamlessly without exposing the remaining 8,915 accounts to telecom MFA downgrade attacks."
      }
    ],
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
          '**Check migration state:** Open `Protection → Authentication methods → Policies` and click `Manage migration`.',
          '**Stage transition mode:** Select `Migration in progress` so Entra evaluates a union of legacy blades and Unified methods while you map group-scoped replacements.',
          '**Clear per-user MFA states:** Convert all legacy per-user MFA states (`Enabled` / `Enforced`) to `Disabled` so Conditional Access governs all challenges.',
        ],
        fieldTable: {
          title: 'Entra Authentication Methods Migration State Behavior Matrix',
          headers: ['Migration State', 'Legacy MFA Blade', 'Legacy SSPR Blade', 'Unified Policy Blade & SMS Impact'],
          rows: [
            ['Pre-migration', 'Active (Governs)', 'Active (Governs)', 'Partial — disabling SMS here does not block legacy SMS'],
            ['Migration in progress', 'Active (`OR` union)', 'Active (`OR` union)', 'Logical `OR` across all 3 blades — legacy checkboxes still allow SMS'],
            ['Migration complete', 'Retired / Ignored', 'Retired / Ignored', 'Authoritative — group-scoped SMS restrictions and System-Preferred MFA enforced'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Scope Unified Methods by Group & Complete Migration',
        where: 'Authentication methods → Policies → [Method] → Manage migration',
        screenshots: [
          {
            src: 'screenshots/orig-auth_mig-3.png',
            caption: 'Completing migration so legacy MFA Service Settings & SSPR method checkboxes are retired cleanly',
          },
        ],
        clicks: [
          '**Enable strong methods:** Enable `Passkey (FIDO2)`, `Microsoft Authenticator` (Number Matching and App/Location Context = `Enabled`), and `Temporary Access Pass` for `All users`.',
          '**Fence weak telecom MFA:** Scope `SMS` and `Voice call` strictly to a documented exception group rather than `All users`.',
          '**Force System-Preferred MFA:** Open `Authentication methods → Settings` and set `System-preferred multifactor authentication` to `Enabled`.',
          '**Finalize cutover:** Uncheck legacy MFA and SSPR methods, then set `Manage migration` to `Migration complete`.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Mandatory Platform Cutover',
          text: 'Microsoft retired legacy per-user MFA and standalone SSPR method controls. Until the policy reaches `Migration complete`, turning off SMS in the unified blade leaves SMS active if checked in either legacy blade.',
        },
      ],
      exclusions: [
        {
          tag: 'CLEAR PER-USER MFA',
          color: 'emerald',
          item: 'Reset Legacy "Enabled / Enforced" Per-User MFA to "Disabled"',
          note: 'Users left in legacy `Enforced` per-user MFA are challenged on every login regardless of Conditional Access rules.',
        },
        {
          tag: 'IN-PROGRESS UNION',
          color: 'rose',
          item: '"Migration In Progress" Evaluates Legacy OR Unified Blades',
          note: 'SMS remains usable at sign-in until unchecked in legacy blades or until migration state reaches `Migration complete`.',
        },
      ],
      nuances: [
        {
          title: 'Closing the "Migration In Progress" SMS Gap',
          body: 'Disabling `SMS` inside `Authentication methods → Policies` while leaving the tenant on `Migration in progress` does not disable SMS if `Text code to phone` remains checked in legacy MFA Service Settings or SSPR. Advance to `Migration complete` to enforce unified method scoping.',
        },
        {
          title: 'Enforce System-Preferred MFA Tenant-Wide',
          body: 'With System-Preferred MFA enabled, users who registered both legacy SMS and Authenticator or a passkey are challenged with their strongest registered method by default, reducing downgrade exposure alongside Authentication Strengths.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'SMS is disabled in Unified Authentication Methods, yet users still see "Text +XX XXXX" at login',
        cause: 'Tenant state is still `Pre-migration` or `Migration in progress` while Mobile Phone remains checked in legacy MFA or SSPR.',
        fix: 'Verify modern methods are enabled in the Unified policy, then advance `Manage migration` to `Migration complete`.',
        verify: 'Run `(Invoke-MgGraphRequest -Method GET -Uri "https://graph.microsoft.com/beta/policies/authenticationMethodsPolicy").policyMigrationState` and confirm it returns `migrationComplete` and SMS no longer appears at login.',
      },
      {
        issue: 'Service account or user is prompted for MFA despite a Conditional Access exclusion',
        cause: 'Account still carries a legacy Per-User MFA `Enabled` or `Enforced` flag.',
        fix: 'Reset legacy per-user MFA state to `Disabled` so Conditional Access controls all MFA prompts.',
        verify: 'Check the user in `Entra → Users → Per-user MFA` (or Graph `authentication/requirements`) to confirm `perUserMfaState` is `disabled` and re-test sign-in in `SigninLogs`.',
      },
      {
        issue: "Users with both Authenticator and SMS registered still default to SMS at sign-in",
        cause: "`System-preferred multifactor authentication` is set to `Disabled` or `Microsoft managed` has not rolled out for the target group.",
        fix: "Open `Protection → Authentication methods → Settings` and set `System-preferred multifactor authentication` to `Enabled` for `All users`.",
        verify: "Sign in with a test user holding both SMS and Authenticator and confirm `SigninLogs → AuthenticationDetails` shows `Microsoft Authenticator` presented first.",
      },
      {
        issue: "Self-Service Password Reset (SSPR) fails for users after advancing to `Migration complete`",
        cause: "Email OTP or Mobile Phone was enabled in the legacy SSPR blade but not enabled in the Unified Authentication Methods policy before switching to `Migration complete`.",
        fix: "Enable `Email OTP` (if desired for SSPR) and `Microsoft Authenticator` / `SMS` (for the scoped exception group) in `Authentication methods → Policies`.",
        verify: "Run a test password reset at `https://passwordreset.microsoftonline.com` and confirm `AuditLogs` records `Reset password (self-service)` with `Result == \"success\"`.",
      },
      {
        issue: "Updating `authenticationMethodsPolicy` via Graph returns `403 Forbidden`",
        cause: "The admin lacks `Authentication Policy Administrator` (or `Global Administrator`) or the Graph session is missing `Policy.ReadWrite.AuthenticationMethod` scope.",
        fix: "Activate **Authentication Policy Administrator** via PIM and reconnect with `Connect-MgGraph -Scopes \"Policy.ReadWrite.AuthenticationMethod\"`.",
        verify: "Re-run the `PATCH` request and confirm HTTP `200 OK` / updated `policyMigrationState`.",
      },
      {
        issue: "Authenticator push prompts lack number matching or app/location context",
        cause: "`Microsoft Authenticator` policy in Unified Authentication Methods has `Number matching` or `Show application name / geographic location` disabled or scoped narrowly.",
        fix: "Open `Authentication methods → Policies → Microsoft Authenticator → Configure` and set `Show application name` and `Show geographic location` to `Enabled` for `All users`.",
        verify: "Trigger a test MFA prompt and confirm the user must type the 2-digit number and sees both app name and city/country in Authenticator.",
      },
      {
        issue: "Users in an excluded group still receive SMS prompts even after scoping SMS to `SG-SMS-Exceptions`",
        cause: "The user is also a member of another included group, or `policyMigrationState` has not yet been switched to `migrationComplete`.",
        fix: "Confirm `policyMigrationState == migrationComplete` and inspect group memberships for overlap under `Authentication methods → Policies → SMS`.",
        verify: "Sign in as the user and confirm `SMS` is absent from `Other ways to sign in` while `Microsoft Authenticator` or `Passkey` is offered.",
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
# Enable System-Preferred MFA Tenant-Wide & Set Migration State to migrationComplete (run after verifying Unified Methods)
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
    subtitle: 'Zero-password Day-1 onboarding with TAP and device-bound Passkeys in Authenticator & YubiKeys',
    oneLiner:
      'Replaces temporary new-hire passwords with one-time Temporary Access Passes to bootstrap hardware-bound FIDO2 passkeys.',
    theory: [
      {
        heading: "What TAP and Passkeys (FIDO2) Are and the Problem They Solve",
        body: "Traditional employee onboarding relies on issuing a temporary password that must be communicated, changed, and paired with MFA registration—leaving a vulnerable single-factor window at Day-1 login. **Temporary Access Pass (TAP)** is a time-limited, administrator- or lifecycle-issued passcode that satisfies **strong authentication (MFA)** during onboarding or account recovery without requiring a password. **Passkeys (FIDO2)**—stored either on hardware security keys (such as YubiKeys) or device-bound inside **Microsoft Authenticator** on iOS and Android—provide cryptographic, **phishing-resistant** authentication bound to the exact Entra origin (`login.microsoftonline.com`). Together, TAP and Passkeys enable true zero-password onboarding and recovery."
      },
      {
        heading: "How TAP and FIDO2 WebAuthn Work Under the Hood",
        body: "When an admin or Lifecycle Workflow creates a TAP (`POST /users/{id}/authentication/temporaryAccessPassMethods`), Entra stores a time-bounded credential (`startDateTime`, `lifetimeInMinutes`, `isUsableOnce`) that satisfies MFA claims during token issuance so the user can access `https://aka.ms/mysecurityinfo` immediately. During **Passkey (FIDO2)** registration, the browser or OS invokes the **WebAuthn / CTAP2** protocol: the authenticator generates an asymmetric key pair, keeps the private key inside its Secure Enclave, Hardware Keystore, or FIDO2 chip, and returns the public key plus an **attestation statement** containing its **AAGUID** (Authenticator Attestation GUID). If `Enforce attestation = Yes`, Entra validates the AAGUID and cryptographic root against the **FIDO Alliance Metadata Service (MDS)** before accepting the credential."
      },
      {
        heading: "Key Concepts: Device-Bound Passkeys, AAGUIDs, and Cross-Device BLE",
        body: "A **device-bound passkey** cannot be exported or synced to a consumer cloud keychain; enforcing `Enforce attestation = Yes` guarantees only attested hardware keys and Microsoft Authenticator passkeys enroll. Each authenticator model has a unique **AAGUID**—for example, `90a3ccdf-635c-4729-a248-9b709135078f` for Microsoft Authenticator on iOS, `de1e552d-db1d-4423-a619-566b625cdc84` for Android, and `2fc0579f-8113-47ea-b116-bb5a8db9202a` for YubiKey 5 Series. When signing into a Windows or macOS browser using a phone passkey (cross-device authentication), CTAP2 requires **Bluetooth Low Energy (BLE)** proximity (~3 meters) alongside scanning the QR code, proving the phone is physically next to the workstation."
      },
      {
        heading: "Interactions With Conditional Access, Lifecycle Workflows, and Intune",
        body: "TAP satisfies standard Conditional Access **Require multifactor authentication** policies, allowing new hires to enroll passkeys without triggering an impossible MFA chicken-and-egg loop. However, TAP is **not** phishing-resistant, so Conditional Access policies requiring **Phishing-resistant MFA** Authentication Strength will block TAP by design unless you create a scoped onboarding exception or enroll **Windows Hello for Business** / FIDO2 first. **Entra ID Governance Lifecycle Workflows** can automate generating and emailing a TAP to a new hire's manager 3 days before start date. In **Intune**, ensure Bluetooth is permitted on laptops for cross-device Authenticator passkey sign-ins, and use **YubiKeys** for VDI or Bluetooth-restricted kiosks."
      },
      {
        heading: "Licensing, Limits, and Numbers",
        body: "Both **Temporary Access Pass** and **Passkeys (FIDO2)** (including Microsoft Authenticator device-bound passkeys and Passkey Profiles) are available in **Entra ID Free**, **P1**, and **P2**. Automated Joiner TAP delivery via **Lifecycle Workflows** requires **Entra ID Governance**. TAP lifetimes are configurable from **10 minutes** up to **43,200 minutes (30 days)**, though security baselines recommend **1 hour default** and **4 to 8 hours maximum** with **One-time use = Yes**. A single user can register up to **10** FIDO2 security keys / passkeys on their Entra account. Note that Authenticator passkeys require **iOS 17+ / iPadOS 17+** or **Android 14+** (and specific OS attestation endpoints reachable)."
      },
      {
        heading: "Common Misconceptions",
        body: "A common misconception is that any passkey saved in Apple iCloud Keychain or Google Password Manager works when `Enforce attestation = Yes` is enabled. In reality, synced consumer passkeys lack enterprise FIDO MDS attestation and are rejected by design—users must register the passkey inside **Microsoft Authenticator** or on a physical FIDO2 key. Another misconception is that a one-time TAP expires only after a full sign-in completes; a `usableOnce` TAP is consumed as soon as it is used to authenticate, even if the user closes the browser before finishing passkey registration. Finally, admins often forget to add Authenticator's iOS and Android AAGUIDs when enabling `Enforce key restrictions`, inadvertently blocking mobile passkey enrollment."
      },
      {
        heading: "Design Guidance: Helpdesk Verification and Hardware vs. Mobile Passkeys",
        body: "Standardize on **one-time TAP** (`1 hour` default, `4 hours` max) rather than long-lived multi-use TAPs, and enforce strict out-of-band identity verification (live video badge check + manager confirmation, or automated HR Joiner Lifecycle Workflows) before any helpdesk agent issues a TAP. Enable **Microsoft Authenticator device-bound passkeys** for general knowledge workers who carry corporate or BYOD smartphones, and issue **YubiKey 5 / 5 FIPS** hardware keys to Tier-0 administrators, VDI users, and clean-room or Bluetooth-disabled workstations. Configure **Passkey Profiles** when different user groups (such as Admins vs. Workforce) require separate AAGUID allowlists."
      }
    ],
    examples: [
      {
        title: "5,500-Seat Hospital System Onboarding Nurses With Zero Passwords via TAP + YubiKeys",
        situation: "Clinical staff shared kiosk workstations where Bluetooth was disabled by Intune policy and smartphones were restricted on wards, making passwordless mobile MFA impractical.",
        configuration: "TAP Policy: `Default lifetime = 60 min`, `Max lifetime = 4 hours`, `Require one-time use = Yes`\nPasskey (FIDO2): `Enforce attestation = Yes`, `Enforce key restrictions = Allow`, AAGUIDs = YubiKey 5 Series (`2fc0579f...`) + YubiKey 5 FIPS (`c1f9a0bc...`)\nOnboarding: Badge office verifies ID in person, issues 60-min TAP, nurse taps YubiKey at kiosk",
        result: "New-hire Day-1 password helpdesk calls dropped by 74%, and 5,500 clinical logins shifted to phishing-resistant FIDO2 tap-and-PIN authentication."
      },
      {
        title: "3,200-Seat Software Company Rolling Out Authenticator Passkeys for Remote Staff",
        situation: "A distributed engineering organization wanted phishing-resistant MFA without shipping physical hardware keys to 3,200 remote employees across 18 countries.",
        configuration: "Passkey (FIDO2): `Allow self-service = Yes`, `Enforce attestation = Yes`, `Enforce key restrictions = Allow`\nAllowed AAGUIDs: `90a3ccdf-635c-4729-a248-9b709135078f` (Auth iOS), `de1e552d-db1d-4423-a619-566b625cdc84` (Auth Android), `2fc0579f-8113-47ea-b116-bb5a8db9202a` (YubiKey 5)\nIntune: Permitted Bluetooth Low Energy on macOS and Windows laptops",
        result: "89% of employees enrolled device-bound Authenticator passkeys within 3 weeks via `aka.ms/mysecurityinfo`, saving over $150,000 in hardware key procurement."
      },
      {
        title: "1,800-Seat Financial Firm Hardening Helpdesk TAP Issuance Against Social Engineering",
        situation: "After industry reports of threat actors calling IT helpdesks to obtain TAPs for executives, the CISO mandated strict TAP issuance guardrails.",
        configuration: "TAP Policy: `Require one-time use = Yes`, `Max lifetime = 2 hours`\nHelpdesk Process: Replaced voice-only checks with mandatory live Microsoft Teams video badge verification + manager approval\nMonitoring: Sentinel alert on `AuditLogs` where `OperationName has \"Temporary Access Pass\"` for VIP/Admin groups",
        result: "Zero unauthorized TAP issuances occurred over 12 months, and all VIP TAP events generated real-time SOC notifications within 5 minutes."
      }
    ],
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
          '**Enable TAP:** Open `Temporary Access Pass` and set `Enable` = `Yes`, scoped to `All users` or your onboarding and recovery group.',
          '**Harden lifetime & single-use:** Open `Configure`, set `Default lifetime = 1 hour`, `Maximum lifetime = 4 hours`, and `Require one-time use = Yes`, then click `Save`.',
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
          '**Enforce hardware attestation:** Open `Passkey (FIDO2) → Configure`, set `Allow self-service set up = Yes` and `Enforce attestation = Yes` to reject consumer cloud-synced passkeys.',
          '**Include Authenticator AAGUIDs:** When `Enforce key restrictions` is enabled, include both Microsoft Authenticator AAGUIDs alongside YubiKey AAGUIDs so mobile device-bound passkeys enroll without error.',
        ],
        copyValue: '90a3ccdf-635c-4729-a248-9b709135078f',
        fieldTable: {
          title: 'Enterprise Passkey (FIDO2) AAGUID Reference',
          headers: ['Authenticator / Hardware Key', 'AAGUID', 'Platform & Attestation Note'],
          rows: [
            ['Microsoft Authenticator (iOS)', '`90a3ccdf-635c-4729-a248-9b709135078f`', 'Apple Secure Enclave + App Attest (`*.apple.com` required)'],
            ['Microsoft Authenticator (Android)', '`de1e552d-db1d-4423-a619-566b625cdc84`', 'Hardware Keystore + Google Play Integrity attestation'],
            ['YubiKey 5 Series (NFC / USB-C)', '`2fc0579f-8113-47ea-b116-bb5a8db9202a`', 'FIDO2 hardware key for VDI and Bluetooth-restricted environments'],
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
          '**Verify caller identity:** Require live video badge verification or automated HR manager delivery before issuing any TAP to defend against helpdesk social engineering.',
          '**Bootstrap Passkey:** Issue a 60-minute one-time TAP and direct the employee to `https://aka.ms/mysecurityinfo` to register their Authenticator passkey or YubiKey.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Helpdesk Social-Engineering Defense',
          text: 'Threat actors impersonate locked-out employees calling IT helpdesks to request a TAP. Never issue a TAP over voice or email alone; require live video verification with manager callback or automated Joiner Lifecycle Workflows.',
        },
      ],
      exclusions: [
        {
          tag: 'AAGUID ALLOWLIST',
          color: 'rose',
          item: 'Allowlisting Only YubiKey AAGUIDs Blocks Mobile Authenticator Passkeys',
          note: 'Include both iOS (`90a3ccdf-635c-4729-a248-9b709135078f`) and Android (`de1e552d-db1d-4423-a619-566b625cdc84`) Authenticator AAGUIDs whenever `Enforce key restrictions = Yes`.',
        },
      ],
      nuances: [
        {
          title: 'Cross-Device Mobile Passkeys Require Bluetooth Low Energy (BLE)',
          body: 'Signing into a Windows or macOS browser with an iPhone or Android Authenticator passkey performs a cryptographic BLE proximity check (~3 meters) while scanning the QR code, preventing remote QR phishing. Workstations or VDI sessions with Bluetooth disabled by policy should use Windows Hello for Business or a USB YubiKey.',
        },
        {
          title: 'Enforce Attestation Blocks Cloud-Synced Consumer Passkeys',
          body: 'Setting `Enforce attestation = Yes` rejects exportable consumer passkeys (iCloud Keychain, Google Password Manager) that lack enterprise FIDO MDS attestation, keeping credentials hardware-bound.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Scanning Passkey QR code on laptop fails with "Bluetooth is turned off / Can\'t connect to phone"',
        cause: 'CTAP2 cross-device WebAuthn requires Bluetooth enabled on both laptop and phone.',
        fix: 'Permit Bluetooth in Intune Endpoint Security on corporate laptops, or enroll Windows Hello for Business locally on that workstation.',
        verify: 'Enable Bluetooth on both devices, re-scan the QR code, and confirm sign-in succeeds in `SigninLogs` with `AuthenticationMethod == "Passkey (device-bound)"`.',
      },
      {
        issue: 'Authenticator Passkey setup fails with "Your organization doesn\'t allow this security key"',
        cause: 'Key Restrictions allowlist is missing iOS (`90a3ccdf...`) or Android (`de1e552d...`) Authenticator AAGUIDs.',
        fix: 'Add both Microsoft Authenticator AAGUIDs under `Passkey (FIDO2) → Configure → Key restrictions`.',
        verify: 'Retry passkey enrollment at `https://aka.ms/mysecurityinfo` and confirm the Authenticator passkey appears under `Security info` and `Get-MgUserAuthenticationFido2Method`.',
      },
      {
        issue: "User tries to enroll an Apple iCloud Keychain or Google Password Manager passkey and receives an attestation error",
        cause: "`Enforce attestation = Yes` blocks consumer cloud-synced passkeys that do not provide enterprise FIDO MDS attestation.",
        fix: "Instruct the user to select **Microsoft Authenticator** or a corporate **YubiKey** during passkey setup rather than the OS cloud password manager.",
        verify: "Confirm `Get-MgUserAuthenticationFido2Method -UserId <UPN>` lists the enrolled passkey with `AaGuid` matching Microsoft Authenticator or YubiKey.",
      },
      {
        issue: "User enters a newly issued TAP, closes the browser mid-setup, and the TAP fails on the second attempt",
        cause: "The TAP was configured with `IsUsableOnce = $true` (one-time use) and was consumed during the first authentication attempt.",
        fix: "Verify the user's identity out-of-band and issue a fresh 60-minute one-time TAP, instructing them to complete `aka.ms/mysecurityinfo` in one session.",
        verify: "Check `AuditLogs` for `Admin registered security info` (new TAP) followed by `User registered security info` (FIDO2 passkey).",
      },
      {
        issue: "New hire receives a TAP but is blocked by Conditional Access requiring Phishing-resistant MFA",
        cause: "TAP satisfies standard MFA (`Require MFA`) but does **not** satisfy `Phishing-resistant MFA` Authentication Strength.",
        fix: "Allow new hires to register their FIDO2 passkey or Windows Hello for Business at `aka.ms/mysecurityinfo` under a standard MFA onboarding policy before the Phishing-resistant MFA policy applies, or use a scoped onboarding exclusion group.",
        verify: "Check `SigninLogs → Conditional Access` tab for the onboarding user and confirm `AuthenticationStrength` passes once the FIDO2 passkey is used.",
      },
      {
        issue: "Admin receives an error when attempting to issue a TAP for a user in Entra portal",
        cause: "The Temporary Access Pass policy is disabled or scoped to a group that excludes the target user, or the admin lacks `Authentication Administrator` / `Privileged Authentication Administrator` role.",
        fix: "Verify `Temporary Access Pass` is `Enabled` for `All users` (or the user's group) under `Authentication methods → Policies` and ensure the admin holds the required role (Privileged Auth Admin for admins).",
        verify: "Run `New-MgUserAuthenticationTemporaryAccessPassMethod` for the user and confirm a TAP string and `LifetimeInMinutes` return.",
      },
      {
        issue: "User hits maximum key limit when trying to register a replacement YubiKey or phone passkey",
        cause: "Entra ID enforces a limit of **10** FIDO2 passkeys per user account.",
        fix: "Have the user delete retired passkeys at `https://aka.ms/mysecurityinfo` or remove stale keys via `Remove-MgUserAuthenticationFido2Method`.",
        verify: "Run `Get-MgUserAuthenticationFido2Method -UserId <UPN>` and confirm fewer than 10 active entries remain and the new passkey registers cleanly.",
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
      'Fences single-tenant Service Principals to trusted egress IPs and risk thresholds while staging zero-downtime SAML certificate rollovers.',
    theory: [
      {
        heading: "What Workload Identity CA and SAML Cert Lifecycle Are and the Problem They Solve",
        body: "Non-human **Workload Identities**—App Registrations, Service Principals (SPNs), and Managed Identities—often hold high-privilege Microsoft Graph or Azure permissions while authenticating solely with client secrets or certificates. Unlike human users, SPNs cannot complete MFA prompts, so a leaked client secret in source control or CI logs can be replayed from anywhere on the internet. **Conditional Access for Workload Identities** closes that gap by fencing single-tenant SPNs to trusted egress IP ranges and blocking compromised SPNs flagged by Entra ID Protection. Alongside API apps, **Enterprise SAML SSO Applications** rely on X.509 signing certificates (default 3-year validity) whose unmonitored expiration causes immediate company-wide SaaS login outages."
      },
      {
        heading: "How Workload Identity CA and SAML Certificate Rollover Work Under the Hood",
        body: "When an application requests an access token via the OAuth 2.0 client credentials or certificate assertion flow (`POST /{tenant}/oauth2/v2.0/token`), Entra evaluates Conditional Access policies whose `ClientApplications` condition targets **single-tenant owned Service Principals** (`ServicePrincipalsInMyTenant` or explicit SPN IDs). Entra checks the caller's source IP against configured **Named Locations** and queries Entra ID Protection's **Service Principal Risk** signal (`low`, `medium`, `high`), returning `AADSTS53003` if blocked. For **SAML SSO**, Entra signs assertions with the **Active** X.509 certificate in `KeyCredentials`; staging a second **Inactive** certificate allows the SaaS Service Provider (SP) to ingest the new public key before you flip it to Active."
      },
      {
        heading: "Key Concepts: Single-Tenant SPNs, Managed Identities, and Property Lock",
        body: "Workload Identity CA applies exclusively to **single-tenant Service Principals** created in your home tenant. **Azure Managed Identities** (System- and User-Assigned) are excluded by design because they obtain tokens solely through the local Azure Instance Metadata Service (`169.254.169.254`) without exportable secrets. **Multi-tenant third-party SaaS SPNs** are also outside Workload CA scope because their credentials live in the vendor's home tenant. Separately, **App Instance Property Lock** prevents compromised admins or scripts from injecting rogue certificates directly onto a local `servicePrincipal` object when credentials should only be managed on the source App Registration."
      },
      {
        heading: "Interactions With Named Locations, Entra ID Protection, and OIDC Federation",
        body: "Workload Identity CA relies on **Conditional Access Named Locations** (ideally static Azure NAT Gateway or corporate egress IPs—never broad cloud provider ranges) and **Entra ID Protection** service principal risk detections (such as leaked credentials or anomalous token requests). Because GitHub-hosted or Azure DevOps cloud runners use dynamic public IP pools, pair **Workload Identity Federation (OIDC)** with self-hosted runners behind a static NAT IP when IP fencing is required, or apply **Service Principal Risk = High & Medium → Block** globally across all owned SPNs. For SAML certificate alerts, configure `NotificationEmailAddresses` to route to a monitored IAM distribution list or ticketing webhook rather than an individual admin."
      },
      {
        heading: "Licensing, Limits, and Numbers",
        body: "Conditional Access for Workload Identities (both Location-based and Service Principal Risk-based policies) requires **Microsoft Entra Workload ID Premium** licensing for each covered workload identity (in addition to **Entra ID P1/P2**). Standard Enterprise Application **SAML SSO** and certificate management are included in **Entra ID Free** (and P1/P2). Entra SAML signing certificates default to a **3-year** validity period. A single Enterprise Application can hold multiple staged `KeyCredentials`, but only **one** SAML signing certificate is **Active** at a time for signing outbound SAML responses. Always stage Workload Identity CA policies in **Report-only** (`enabledForReportingButNotEnforced`) mode first and inspect `AADServicePrincipalSignInLogs` before enforcing."
      },
      {
        heading: "Common Misconceptions",
        body: "A frequent misconception is that Workload Identity Conditional Access protects third-party multi-tenant SaaS apps (like Salesforce or ServiceNow enterprise apps) or Azure Managed Identities; it applies **only** to single-tenant Service Principals owned by your tenant. Another misconception is that generating a `+ New certificate` on a SAML Enterprise Application immediately breaks live user logins; newly created certificates start as **Inactive** until you explicitly click `Make certificate active`. Finally, admins sometimes assume rotating a SAML certificate in Entra automatically updates the SaaS provider—unless the SaaS app polls your **App Federation Metadata URL** automatically, you must upload the new `.cer` or metadata XML to the SaaS SP before activating it."
      },
      {
        heading: "Design Guidance: Risk-Based Global Baseline vs. Strict IP Fencing",
        body: "Deploy two complementary Workload Identity CA policies: first, a global **Report-only → Enforced** policy targeting **All owned service principals** that blocks `Service principal risk = High & Medium`; second, a targeted IP-fencing policy covering your highest-privilege Graph automation and backup SPNs, allowing only your static Azure VNet NAT Gateways and corporate egress Named Locations. Migrate CI/CD pipelines from client secrets to **Workload Identity Federation (OIDC)** or **Managed Identities** wherever possible. For SAML SSO apps, audit `KeyCredentials` expiring within 60 days monthly, stage inactive certificates 30 days ahead, and cut over during maintenance windows."
      }
    ],
    examples: [
      {
        title: "2,400-Seat SaaS Company Fencing Privileged Graph Automation SPNs to Azure NAT IPs",
        situation: "A SaaS company ran 18 internal Python and PowerShell automation Service Principals with `Directory.ReadWrite.All` and `User.ReadWrite.All` from Azure Container Apps and feared client-secret leakage.",
        configuration: "Policy 1 (`APP09-Workload-HighRisk-Block`): Target = `All owned service principals`, Condition = `SPN Risk High & Medium`, Grant = `Block`\nPolicy 2 (`APP09-Workload-IP-Fence`): Target = `18 Privileged Graph SPNs`, Condition = `Exclude Named Location (Azure-NAT-Egress-IPs)`, Grant = `Block`\nReport-only validation: 14 days in `AADServicePrincipalSignInLogs`",
        result: "When a developer accidentally committed a test SPN secret to a public repo, automated replay attempts from external VPS IPs were blocked with `AADSTS53003` before any directory reads succeeded."
      },
      {
        title: "5,000-Seat Healthcare Provider Executing Zero-Downtime SAML Cert Rollovers",
        situation: "The organization managed 95 SAML Enterprise Applications; an expired SAML certificate on their payroll SaaS previously caused a 4-hour Monday morning outage.",
        configuration: "Notification Routing: Updated `NotificationEmailAddresses` on all 95 SAML apps to `iam-certs@org.example`\nMonthly Audit: Automated Graph script flagging `KeyCredentials` expiring `< 60 days`\nRollover Process: Created `Inactive` cert 30 days early → uploaded `.cer` to SaaS SP → clicked `Make certificate active` during Sunday maintenance window",
        result: "All 32 SAML certificate renewals over the following year completed with zero user-facing SSO interruptions."
      },
      {
        title: "1,100-Seat FinTech Eliminating GitHub Secret Sprawl With OIDC + Self-Hosted Runners",
        situation: "Enabling IP-based Workload CA initially broke GitHub Actions deployments to Azure because GitHub-hosted runners used rotating public IPs.",
        configuration: "CI/CD Auth: Replaced client secrets with **Workload Identity Federation (OIDC)** federated credential on the single-tenant SPN\nRunner Architecture: Moved production deployment jobs to self-hosted runners behind a static Azure NAT Gateway IP (`203.0.113.24/32`)\nWorkload CA: Added `203.0.113.24/32` to `NL-CI-NAT-Egress` exclusion",
        result: "Production deployments succeeded deterministically from the static NAT IP with zero stored secrets and full Workload CA IP protection."
      }
    ],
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
          '**Switch target type:** Click `+ Create new policy` and change the Assignments dropdown from `Users` to `Workload identities`.',
          '**Scope owned SPNs:** Choose `All owned service principals` for High/Medium Risk blocks, or select specific privileged Graph automation SPNs for IP fencing.',
          '**Block untrusted egress & risk:** Exclude Azure VNet NAT Gateways and Corporate Named Locations under `Locations` (or set `Service principal risk = High & Medium`) and set `Grant → Block access`.',
        ],
        fieldTable: {
          title: 'Workload Identity Conditional Access Scope & Capability Matrix',
          headers: ['Non-Human Identity Type', 'Covered by Workload CA?', 'Recommended Protection Pattern'],
          rows: [
            ['Single-Tenant Owned App / SPN', 'Yes (IP + SPN Risk)', 'Block High/Medium SPN Risk + Fence privileged SPNs to Azure NAT IPs'],
            ['Azure Managed Identities', 'No (Excluded by design)', 'Host-bound to Azure fabric IMDS — credentials cannot be exported off-VM'],
            ['Multi-Tenant 3rd-Party Vendor SPN', 'No (External home tenant)', 'Restrict OAuth App Permissions, User Assignment Required & Property Lock'],
            ['GitHub Actions / Cloud CI Runners', 'Yes (If Single-Tenant)', 'Replace secrets with Workload Identity Federation (OIDC) + self-hosted NAT IP'],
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
          '**Configure alert routing:** Point `Notification Email` under `SAML Certificates` to a shared IAM distribution list or ticketing webhook rather than an individual admin UPN.',
          '**Stage inactive cert:** 30 days before expiry, click `Edit → + New certificate → Save` to generate a staged `Inactive` certificate without disrupting live logins.',
          '**Cut over cleanly:** Upload the staged certificate (or App Federation Metadata URL) to the SaaS service provider, then select `Make certificate active` during a maintenance window.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Leaked Client Secret Containment',
          text: 'If a developer exposes a client secret in source control, Workload Identity CA blocks token exchange requests originating outside your trusted egress IPs, even when the secret itself is valid.',
        },
      ],
      exclusions: [
        {
          tag: 'SINGLE-TENANT SCOPE',
          color: 'sky',
          item: 'Applies Only to Single-Tenant Owned Service Principals',
          note: 'First-party Microsoft SPNs, Managed Identities, and external multi-tenant SaaS SPNs are outside Workload Identity CA scope.',
        },
      ],
      nuances: [
        {
          title: 'Managed Identities Do Not Require Workload CA',
          body: 'System- and User-Assigned Managed Identities acquire tokens solely through the local Azure host IMDS endpoint (`169.254.169.254`) and have no exportable secret.',
        },
        {
          title: 'Enable App Instance Property Lock Against Service Principal Credential Injection',
          body: 'Credentials can be attached not only to an App Registration, but also directly onto a local Enterprise Application (`servicePrincipal`) via Microsoft Graph. Enable App Instance Property Lock so unauthorized actors cannot attach backdoor certificates to vendor SPNs.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'GitHub-hosted Actions runner fails token request with `AADSTS53003` after Workload CA turns On',
        cause: 'GitHub-hosted runners egress from dynamic public IP pools outside your Named Location.',
        fix: 'Move the job to self-hosted runners behind a static Azure NAT Gateway IP, or scope IP Location Block strictly to static-egress SPNs while applying SPN Risk Block globally.',
        verify: 'Re-run the pipeline and confirm `AADServicePrincipalSignInLogs` shows `ResultType == 0` with `IPAddress` matching your static NAT Gateway IP.',
      },
      {
        issue: "SAML Enterprise Application logins fail immediately after clicking `Make certificate active` on a new cert",
        cause: "The SaaS Service Provider (SP) still holds only the old public certificate and has not ingested the newly activated `.cer` or Federation Metadata XML.",
        fix: "Temporarily switch the previous certificate back to `Active` in `Enterprise applications → [App] → Single sign-on → SAML Certificates` to restore service, upload the new certificate to the SaaS SP, then re-activate.",
        verify: "Test an SP-initiated and IdP-initiated SAML login and confirm `SigninLogs` shows `ResultType == 0` and the SaaS app accepts the signed assertion.",
      },
      {
        issue: "Workload Identity Conditional Access policy does not appear to evaluate for an Azure Managed Identity",
        cause: "Azure Managed Identities are excluded from Workload Identity CA by design because they authenticate via local Azure host IMDS (`169.254.169.254`).",
        fix: "Rely on Azure RBAC, network security groups, and IMDS isolation for Managed Identities rather than Workload Identity CA.",
        verify: "Confirm the Managed Identity's `ServicePrincipalType` is `ManagedIdentity` via `Get-MgServicePrincipal` and monitor its activity in `AADManagedIdentitySignInLogs`.",
      },
      {
        issue: "Admin cannot add a Workload Identity CA policy because the `Workload identities` target option is missing or grayed out",
        cause: "The tenant lacks **Microsoft Entra Workload ID Premium** licensing (or the signed-in admin lacks `Conditional Access Administrator` / `Security Administrator`).",
        fix: "Verify Workload ID Premium license assignment in `Entra → Billing → Licenses` and activate `Conditional Access Administrator` via PIM.",
        verify: "Re-open `Conditional Access → + Create new policy → Assignments` and confirm `Workload identities` is selectable.",
      },
      {
        issue: "Multi-tenant third-party SaaS Service Principal cannot be selected in Workload Identity CA",
        cause: "Workload Identity CA supports only **single-tenant** Service Principals owned by your home tenant (`ServicePrincipalsInMyTenant`).",
        fix: "Secure multi-tenant vendor SPNs using `Assignment required = Yes`, least-privilege OAuth consent, and `App Instance Property Lock`.",
        verify: "Run `Get-MgServicePrincipal -ServicePrincipalId <Id>` and confirm `AppOwnerOrganizationId` matches your Tenant ID for Workload CA targets.",
      },
      {
        issue: "SAML certificate expiration warnings are going to a former employee's inbox and getting missed",
        cause: "`NotificationEmailAddresses` on the SAML Service Principal still points to an individual admin UPN.",
        fix: "Update `Notification Email` under `SAML Certificates` (or via Graph `NotificationEmailAddresses`) to a shared IAM distribution list or ticketing webhook.",
        verify: "Run the `APP-09` diagnostic PowerShell script and confirm `NotifyEmails` lists the shared IAM DL across all SAML apps.",
      },
      {
        issue: "Service Principal flagged as `High` risk by Entra ID Protection is still authenticating despite a Risk Block policy",
        cause: "The Workload Identity CA policy is still in `Report-only` (`enabledForReportingButNotEnforced`) state, or the SPN is excluded from the policy.",
        fix: "Review `AADServicePrincipalSignInLogs` for false positives, then switch the policy `State` from `enabledForReportingButNotEnforced` to `enabled`.",
        verify: "Confirm subsequent token requests from the high-risk SPN fail with `AADSTS53003` in `AADServicePrincipalSignInLogs`.",
      },
    ],
    diagnosticKql: `AADServicePrincipalSignInLogs
| where TimeGenerated > ago(14d)
| summarize Calls=count(), Failures=countif(ResultType != 0), DistinctIPs=make_set(IPAddress, 10)
  by ServicePrincipalName, ServicePrincipalId, ResourceDisplayName
| where array_length(DistinctIPs) > 3 or Failures > 0
| order by Calls desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Application.Read.All" -NoWelcome
# Audit all SAML Enterprise Applications with SSO Signing Certificates expiring within 60 days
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
      'Isolates Entra Connect as Tier-0 infrastructure, blocks soft-match takeover of cloud admins, and enables Cloud Kerberos Trust.',
    theory: [
      {
        heading: "What Hybrid Sync Hardening and Cloud Kerberos Trust Are and the Problem They Solve",
        body: "Most enterprises run hybrid identity with on-premises Active Directory (AD DS) synchronized to Microsoft Entra ID via **Entra Connect Sync** or **Entra Cloud Sync**. Without strict plane separation, compromising an on-premises Domain Admin or sync server can escalate into Entra Global Administrator through **SMTP soft-match** or **hard-match** object hijacking, or via over-privileged `MSOL_` connector accounts. Conversely, organizations often cling to legacy **Hybrid Entra Joined** workstations solely so users can access on-premises SMB file shares (`\\\\server\\share`) without password prompts. **Hybrid Sync Hardening** isolates Tier-0 admin planes and blocks object takeover, while **Windows Hello for Business (WHfB) Cloud Kerberos Trust** lets cloud-native Entra Joined PCs obtain on-prem Kerberos tickets passwordlessly."
      },
      {
        heading: "How Soft-Match Blocking and Cloud Kerberos Trust Work Under the Hood",
        body: "By default, if an on-premises AD account shares a `proxyAddresses` / SMTP value with an existing cloud-only user, Entra Connect can **soft-match** and take over management of that cloud object—or **hard-match** via `immutableId` (`sourceAnchor`). Enabling `BlockSoftMatch` and `BlockCloudObjectTakeoverThroughHardMatch` on `onPremisesSynchronization` stops sync from linking on-prem objects to existing cloud-only accounts, especially privileged cloud admins. For **Cloud Kerberos Trust**, running `Set-AzureADKerberosServer` creates a virtual read-only domain controller (`AzureADKerberos`) object in AD DS. When a user signs into an Entra Joined PC with WHfB, Entra issues a **partial Kerberos TGT**; when the PC reaches a Domain Controller over TCP 88, the DC exchanges that partial TGT for a full on-premises Kerberos TGT."
      },
      {
        heading: "Key Concepts: Tier-0 Plane Isolation, PHS, and Connect vs. Cloud Sync",
        body: "**Tier-0 isolation** means on-premises `Domain Admins` and `Enterprise Admins` OUs are excluded from sync, and Entra privileged administrators remain **cloud-only** (`*.onmicrosoft.com` or dedicated admin accounts) with zero on-prem AD linkage. **Password Hash Sync (PHS)** should stay enabled alongside Federation or Pass-through Authentication so Entra ID Protection detects leaked credentials and provides cloud authentication failover if ADFS goes down. Between sync engines, **Entra Connect Sync** supports groups of up to **250,000** members and unlimited objects per domain, whereas **Entra Cloud Sync** caps groups at **50,000** members and **150,000** objects per domain, but uses lightweight outbound TCP 443 agents with automatic high availability. Both can sync computer objects for Hybrid Entra Join (in Cloud Sync, turn on device sync separately)."
      },
      {
        heading: "Interactions With Intune, Entra ID Protection, and Conditional Access",
        body: "WHfB **Cloud Kerberos Trust** is delivered through **Intune** (or Group Policy) by setting `UsePassportForWork = True` and `UseCloudTrustForOnPremAuth = True`, eliminating complex on-premises PKI/NDES certificate templates previously required for WHfB Key/Certificate Trust. Once enabled, **Entra Joined** Autopilot devices obtain **Phishing-resistant MFA** via WHfB for cloud Conditional Access while seamlessly accessing on-premises SMB shares, DFS namespaces, and legacy Kerberos web apps when on LAN or VPN. **Password Hash Sync** feeds **Entra ID Protection**'s Leaked Credentials risk detection, enabling Conditional Access risk policies to force password resets automatically."
      },
      {
        heading: "Licensing, Limits, and Numbers",
        body: "**Entra Connect Sync**, **Entra Cloud Sync**, **Password Hash Sync**, and **WHfB Cloud Kerberos Trust** are included in **Entra ID Free** (and P1/P2). Intune MDM deployment of WHfB requires **Microsoft Intune** licensing, and **Entra ID Protection** Leaked Credentials policies require **Entra ID P2**. Cloud Kerberos Trust requires **Windows 10/11** clients with line-of-sight to a **Windows Server 2016 or newer** Domain Controller over **TCP/UDP 88** (Kerberos) and **DNS**. Microsoft recommends rotating the `krbtgt_AzureAD` key every **30 days** (or at least every 180 days) via `Set-AzureADKerberosServer -RotateServerKey`. Entra Cloud Sync supports up to **50,000 members** per synced group (Connect Sync allows 250,000)."
      },
      {
        heading: "Common Misconceptions",
        body: "A common misconception is that **Cloud Kerberos Trust** requires an on-premises Enterprise Certificate Authority (PKI) or NDES/SCEP; it does not—it replaces Certificate Trust for WHfB entirely using the virtual `AzureADKerberos` object in AD. Another misconception is that Hybrid Entra Join forces you to keep **Entra Connect Sync**. Cloud Sync now has **device sync** (turned off by default) that syncs AD computer objects for Hybrid Join. The catch is that the guided Connect-to-Cloud Sync migration tool still treats device sync as a blocker, so plan that part by hand. Finally, admins sometimes believe disabling sync for an admin OU is enough without enabling `BlockSoftMatch`, leaving cloud-only admins vulnerable if an attacker creates a matching SMTP address on-premises."
      },
      {
        heading: "Design Guidance: Moving From Hybrid Join to Cloud-Native With Cloud Trust",
        body: "Treat Entra Connect servers as **Tier-0** assets (identical hardening, PAW access, and isolation as Domain Controllers) and grant the `MSOL_` connector account only least-privilege `Replicating Directory Changes` and `Replicating Directory Changes All` permissions—never `Domain Admin`. Enable `BlockSoftMatch` and `BlockCloudObjectTakeoverThroughHardMatch`, keep Entra admins cloud-only, and exclude on-prem Tier-0 OUs from sync. For new Windows 11 Autopilot deployments, choose **Entra Joined + WHfB Cloud Kerberos Trust** instead of Hybrid Entra Join; it delivers full on-premises SMB/Kerberos SSO without VPN-during-OOBE complexity or on-premises PKI maintenance."
      }
    ],
    examples: [
      {
        title: "6,000-Seat Manufacturing Enterprise Retiring Hybrid Join via Cloud Kerberos Trust",
        situation: "A manufacturer kept 4,500 Windows laptops on Hybrid Entra Join solely because plant engineers needed access to `\\\\mfg-fs01\\cad` on-prem SMB shares, slowing Autopilot provisioning.",
        configuration: "On-Prem AD: Deployed `Set-AzureADKerberosServer -Domain corp.contoso.com` on Windows Server 2022 DCs\nIntune Policy: `UsePassportForWork = True`, `UseCloudTrustForOnPremAuth = True`\nWorkstations: Switched new Windows 11 Autopilot profile from Hybrid Join to **Entra Joined**",
        result: "`dsregcmd /status` confirmed `CloudTGT : YES`, engineers accessed `\\\\mfg-fs01\\cad` over VPN/LAN with WHfB PIN/Face without password prompts, and Autopilot build time dropped from 55 minutes to 18 minutes."
      },
      {
        title: "3,400-Seat Financial Institution Closing Soft-Match Cloud Admin Takeover",
        situation: "A purple-team assessment showed that an on-premises AD Helpdesk Admin could add a Global Admin's UPN/SMTP to a synced test user and hijack the cloud account via soft-match.",
        configuration: "Graph `onPremisesSynchronization`: Verified `BlockSoftMatch = true` and `BlockCloudObjectTakeoverThroughHardMatch = true`\nSync OU Scope: Excluded `OU=Tier0-DomainAdmins` and `OU=ServiceAccounts-Tier0` from Entra Connect\nEntra Roles: Migrated all Directory Role holders to dedicated `*.onmicrosoft.com` cloud-only accounts",
        result: "Simulated soft-match and hard-match takeover attempts failed cleanly in Entra Connect sync logs, and zero synced accounts held privileged Entra roles."
      },
      {
        title: "2,000-Seat Multi-Forest Acquisition Using Entra Cloud Sync Without Forest Trusts",
        situation: "An acquiring company needed to sync 800 employees from two newly acquired, network-isolated AD forests without building site-to-site VPNs or AD forest trusts for classic Entra Connect.",
        configuration: "Sync Engine: Deployed 2x **Entra Cloud Sync** provisioning agents per acquired forest (outbound TCP 443 only)\nAuthentication: Enabled **Password Hash Sync** across all agents\nMonitoring: Enabled Entra Connect Health / Provisioning Alerts to SOC",
        result: "Both acquired forests synced cleanly within 48 hours with automatic agent high availability and zero inbound firewall ports opened."
      }
    ],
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
            caption: 'Scoping Active Directory OUs & groups so Tier-0 on-prem Domain Admins never sync to Entra ID',
          },
        ],
        clicks: [
          '**Exclude Tier-0 AD OUs:** Filter out on-prem `Domain Admins`, `Enterprise Admins`, and `Schema Admins` OUs from sync. On-prem privileged accounts must remain unsynced, and Entra admins must remain cloud-only.',
          '**Enable Password Hash Sync:** Keep `PHS` enabled alongside Federation or PTA to support Leaked Credential detection and direct cloud authentication failover.',
        ],
        fieldTable: {
          title: 'Entra Connect Sync vs. Entra Cloud Sync Architecture Matrix',
          headers: ['Capability', 'Entra Connect Sync (Classic)', 'Entra Cloud Sync (Modern Agent)'],
          rows: [
            ['High Availability', 'Active + Staging Server (Manual failover)', '3+ Active Stateless Agents (Automatic HA)'],
            ['Disconnected Multi-Forest / M&A', 'Requires LDAP/network line-of-sight', 'Supported (Outbound TCP 443 agent per forest)'],
            ['Hybrid Entra Joined Devices', 'Supported (Syncs computer objects)', 'Supported once device sync is turned on (off by default)'],
            ['Large Groups (>50k–250k members)', 'Supported (up to 250,000 members)', 'Not supported (50,000 members per group)'],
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
          '**Close soft-match hijack:** Verify `BlockSoftMatch` and `BlockCloudObjectTakeoverThroughHardMatch` are enabled so a compromised on-prem AD cannot create a matching UPN or SMTP address to take over a cloud-only admin account.',
          '**Keep synced users unprivileged:** Audit Directory Roles monthly to confirm zero AD-synced accounts hold privileged Entra roles.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Deploy Windows Hello for Business Cloud Kerberos Trust',
        where: 'On-Prem AD PowerShell (AzureADHybridAuthenticationManagement) + Intune WHfB Policy',
        screenshots: [
          {
            src: 'screenshots/orig-passkey-2.png',
            caption: 'Enabling passwordless Windows Hello for Business with seamless On-Prem SMB/Kerberos SSO',
          },
        ],
        clicks: [
          '**Create AD Kerberos object:** Run `Set-AzureADKerberosServer` on-premises to provision the virtual `AzureADKerberos` RODC object in AD without deploying Certificate Authority templates.',
          '**Push Intune Cloud Trust:** Deploy Intune WHfB settings `UsePassportForWork = True` and `UseCloudTrustForOnPremAuth = True` so cloud-native Entra Joined PCs access on-prem `\\\\server\\share` SMB paths via biometric or PIN.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Strict Plane Separation',
          text: 'Compromising on-prem AD DS must not grant Entra Global Admin, and vice versa. Keep Entra admins cloud-only, keep AD Domain Admins unsynced, and harden Entra Connect servers to the same Tier-0 standard as Domain Controllers.',
        },
      ],
      exclusions: [
        {
          tag: 'CONNECTOR LEAST PRIVILEGE',
          color: 'rose',
          item: 'Never Grant Domain Admin to the MSOL_<hex> AD Connector Account',
          note: 'Grant only `Replicating Directory Changes` (plus `Replicating Directory Changes All` for PHS) and scoped user writeback ACLs. Domain Admin on the `MSOL_` account exposes the entire AD forest if the sync server is compromised.',
        },
      ],
      nuances: [
        {
          title: 'Rotate the krbtgt_AzureAD Key Every 30 Days',
          body: 'Schedule monthly rotation of the Cloud Kerberos Trust key via `Set-AzureADKerberosServer -RotateServerKey` alongside standard AD Tier-0 credential hygiene.',
        },
        {
          title: 'Cloud Kerberos Trust Removes Hybrid Join Dependency for File Shares',
          body: 'Organizations often retain Hybrid AD Join solely for on-prem SMB file shares. Cloud Kerberos Trust lets cloud-native Entra Joined Autopilot workstations obtain partial on-prem Kerberos TGTs cleanly when connected to LAN or VPN.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Entra Joined laptop signed in with WHfB Face/PIN still prompts for password on `\\\\fileserver\\share`',
        cause: '`UseCloudTrustForOnPremAuth` Intune policy has not applied, or laptop lacks DNS/TCP 88 line-of-sight to a Windows Server 2016+ DC.',
        fix: 'Run `dsregcmd /status` (verify `CloudTGT : YES`) and `klist cloud_debug` on the client to confirm Cloud Kerberos TGT retrieval.',
        verify: 'Run `klist` after accessing `\\\\fileserver\\share` and confirm a valid on-premises Kerberos TGT and `cifs/fileserver` service ticket appear without credential prompts.',
      },
      {
        issue: "Cloud Kerberos Trust fails on a Windows 11 client with `klist cloud_debug` showing `CloudTGT : NO`",
        cause: "Either `UseCloudTrustForOnPremAuth` is not enabled in Intune, the user's account is cloud-only (not synced from AD DS), or `AzureADKerberos` is not published in AD.",
        fix: "Verify the user has `OnPremisesSyncEnabled = $true`, confirm Intune WHfB Cloud Trust policy succeeded, and run `Get-AzureADKerberosServer` on-premises.",
        verify: "Re-sign in with WHfB after `gpupdate` / Intune sync and confirm `dsregcmd /status` reports `CloudTGT : YES`.",
      },
      {
        issue: "On-premises Domain Admin still fails to access on-prem resources with Cloud Kerberos Trust",
        cause: "By design, accounts in the AD `Protected Users` group or high-privilege Tier-0 groups (`Domain Admins`) are blocked from Cloud Kerberos Trust partial TGT exchange.",
        fix: "Keep Tier-0 AD Domain Admins unsynced and out of Cloud Kerberos Trust; use dedicated Privileged Access Workstations (PAWs) for Tier-0 administration.",
        verify: "Confirm standard synced user accounts obtain `CloudTGT : YES` while Tier-0 admin accounts remain isolated on-premises.",
      },
      {
        issue: "Entra Connect Sync throws `AttributeValueMustBeUnique` or `InvalidSoftMatch` error",
        cause: "`BlockSoftMatch` is active (intended protection) or two AD objects share a conflicting `userPrincipalName` / `proxyAddresses` value.",
        fix: "Run `IdFix` or inspect Entra Connect Health Sync Errors to resolve duplicate on-prem SMTP/UPN attributes rather than disabling `BlockSoftMatch`.",
        verify: "Trigger a delta sync (`Start-ADSyncSyncCycle -PolicyType Delta`) and confirm `Entra Connect Health → Sync errors` drops to zero.",
      },
      {
        issue: "Entra Connect Health alerts that `Password Hash Sync` has not run recently",
        cause: "The `MSOL_` AD connector account lost `Replicating Directory Changes` / `Replicating Directory Changes All` permissions, or the Entra Connect service stopped.",
        fix: "Verify the `Microsoft Entra ID Sync` service is running and restore least-privilege replication ACLs on the `MSOL_` account.",
        verify: "Run `Get-MgOrganization | Select OnPremisesLastPasswordSyncDateTime` and confirm the timestamp updates within the last 10 minutes.",
      },
      {
        issue: "Devices stop showing as Hybrid Entra Joined after moving an OU to Entra Cloud Sync",
        cause: "Cloud Sync device sync is turned off by default, so the AD computer objects in that OU are no longer synced to Entra.",
        fix: "Turn on **device sync** in the Cloud Sync configuration (provisioning agent 1.1.1107 or later, and a service connection point set up), or keep that OU in **Entra Connect Sync** until you do.",
        verify: "Check `Entra → Devices → All devices` and confirm `Join type` reflects `Microsoft Entra joined` (or `Hybrid` if Connect Sync is used).",
      },
      {
        issue: "On-prem file server access works on corporate LAN but fails when remote users connect over split-tunnel VPN",
        cause: "Client cannot reach an on-premises Domain Controller over TCP/UDP 88 or cannot resolve the internal AD DNS domain over the VPN tunnel.",
        fix: "Configure split-tunnel VPN DNS suffix routing and permit TCP/UDP 88 from VPN client subnets to Windows Server 2016+ Domain Controllers.",
        verify: "Run `nltest /dsgetdc:<domain>` and `Test-NetConnection <DC-FQDN> -Port 88` from a VPN-connected laptop and confirm `TcpTestSucceeded : True`.",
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
      'Automates pre-hire onboarding, T+0 offboarding token revocation, self-service Access Packages, and recurring Conditional Access exclusion reviews.',
    theory: [
      {
        heading: "What JML Governance Is and the Problem It Solves",
        body: "Manual Joiner-Mover-Leaver (JML) provisioning leaves dangerous security and productivity gaps: new hires wait days for Day-1 access, employees who transfer departments accumulate **privilege creep** from old roles, and departing staff retain active refresh tokens or group memberships hours or days after termination. **Entra ID Governance** solves this across three integrated pillars: **Lifecycle Workflows** automate time-triggered onboarding and offboarding tasks from HR attributes; **Entitlement Management Access Packages** replace ad-hoc IT tickets with self-service, approval-gated, time-bound bundles with Separation of Duties (SoD); and **Access Reviews** enforce recurring recertification that automatically strips stale permissions."
      },
      {
        heading: "How Lifecycle Workflows, Access Packages, and Access Reviews Work Under the Hood",
        body: "**Lifecycle Workflows** evaluate user objects on a recurring schedule (every **3 hours** by default, and you can set **1 to 24 hours**) against HR-driven attributes such as `employeeHireDate` and `employeeLeaveDateTime`, or user-property changes for Movers. When conditions match, the engine executes ordered built-in tasks—enabling accounts, generating and emailing a **Temporary Access Pass (TAP)** to the manager, calling `revokeSignInSessions`, removing groups/teams, or triggering custom Azure Logic Apps. **Access Packages** group Security Groups, M365 Groups, Enterprise Apps, and SharePoint sites into a Catalog with multi-stage approval workflows and fixed expiration timers. **Access Reviews** evaluate target group or role memberships, surface `No sign-in within 30 days` recommendations, and apply `Remove access` automatically when `AutoApplyDecisionsEnabled = true`."
      },
      {
        heading: "Key Concepts: UTC Leave Timestamps, Run On Demand, and SoD",
        body: "Lifecycle Workflows compare `employeeLeaveDateTime` strictly in **UTC ISO-8601** format (`YYYY-MM-DDTHH:MM:SSZ`). Writing midnight UTC (`T00:00:00Z`) for a North American employee disables their account the evening before their final shift, so HR provisioning must write the shift-end UTC timestamp (for example `T23:00:00Z`). For immediate terminations that cannot wait for the next scheduled run, admins click **Run on demand** to start the Leaver workflow straight away (for up to 10 users at a time). In Entitlement Management, **Separation of Duties (SoD)** marks conflicting Access Packages as `Incompatible access packages`, blocking a user from holding both simultaneously (such as `Vendor Master Creation` and `AP Payment Approval`)."
      },
      {
        heading: "Interactions With HR Provisioning, Conditional Access, PIM, and TAP",
        body: "JML Governance works best when **Workday or SuccessFactors inbound provisioning** (or API-driven inbound provisioning) populates `employeeHireDate`, `employeeLeaveDateTime`, `department`, and `manager` automatically. Pre-hire Joiner workflows pair directly with **Temporary Access Pass (AUTH-02)** so new hires receive a one-time TAP via their manager on Day 1. **Access Reviews** should target every **Conditional Access Exclusion Group** quarterly with `Auto apply = Yes` and `If reviewers don't respond = Remove access` to eliminate exception creep—while explicitly excluding `SG-Tier0-BreakGlass` so emergency accounts are never auto-removed for inactivity. Access Packages can also assign **PIM-eligible** group memberships for time-bound privileged access."
      },
      {
        heading: "Licensing, Limits, and Numbers",
        body: "**Entitlement Management** (Access Packages and SoD) and **Access Reviews** require **Entra ID P2** (or **Entra ID Governance**). **Lifecycle Workflows** and advanced governance features (such as custom Logic App extensions and machine-learning/risk-aware governance) require **Microsoft Entra ID Governance** licensing for covered users. Scheduled Lifecycle Workflows run on a configurable interval between **1 and 24 hours** (default **3 hours**), while **Run on demand** executes immediately. Tenants can create up to **100** Lifecycle Workflows per tenant (with up to **25 tasks** per workflow). Access Packages support multi-stage approvals and configurable expiration (commonly **90 to 180 days** for sensitive apps and **365 days** for baseline access)."
      },
      {
        heading: "Common Misconceptions",
        body: "A frequent misconception is that setting `employeeLeaveDateTime` in HR disables a user at the exact minute of their shift end. Because scheduled Lifecycle Workflows run on a schedule (every 3 hours by default), immediate involuntary terminations require **Run on demand** (or an HR webhook calling Graph `Run`). Another misconception is that disabling a user account immediately terminates active Microsoft 365 sessions; without `revokeSignInSessions` (included in Leaver workflows), existing access tokens can remain valid briefly until token expiry or Continuous Access Evaluation (CAE) revocation. Finally, admins sometimes apply Access Reviews with `If reviewers don't respond = Remove access` to all groups including Break-Glass exclusion groups, inadvertently stripping emergency access."
      },
      {
        heading: "Design Guidance: Automating JML Without Breaking Emergency Access",
        body: "Start with three core Lifecycle Workflows: **Joiner (T-3 days)** to enable the account, assign baseline dynamic/static groups, and email a one-time TAP to the manager; **Mover (department/jobTitle change)** to trigger an Access Review on prior department packages; and **Leaver (T+0 shift-end UTC)** to disable sign-in, revoke refresh tokens, remove group/package memberships, and reclaim licenses. Publish business apps as **Access Packages** at `https://myaccess.microsoft.com` with Manager + Resource Owner dual approval and 180-day auto-expiration. Schedule quarterly **Auto-apply** Access Reviews on all guest groups and Conditional Access exclusion groups, keeping `SG-Tier0-BreakGlass` excluded from auto-removal."
      }
    ],
    examples: [
      {
        title: "8,000-Seat Healthcare Network Automating Pre-Hire TAP & T+0 Leaver Revocation",
        situation: "HR onboarded 150 clinicians monthly via manual IT tickets, while departing staff kept active Teams mobile sessions for hours after their final shift.",
        configuration: "HR Inbound Provisioning: Workday → Entra mapping `employeeHireDate`, `employeeLeaveDateTime` (shift-end `T23:00:00Z`), `manager`\nJoiner Workflow (`T-3d`): Enable account + Generate 8-hour TAP emailed to Manager + Assign `SG-Baseline-Clinical`\nLeaver Workflow (`T+0`): Disable user + `Revoke refresh tokens` + Remove from all groups & licenses\nEmergency Process: HR/SOC triggers `Run on demand` for immediate terminations",
        result: "Day-1 onboarding tickets dropped by 81%, and 100% of scheduled leavers had sessions revoked automatically at shift end without manual IT intervention."
      },
      {
        title: "3,500-Seat E-Commerce Firm Enforcing Separation of Duties With Access Packages",
        situation: "SOX auditors flagged finance staff who accumulated both `ERP Vendor Creation` and `AP Invoice Approval` roles after internal transfers.",
        configuration: "Catalog: `Finance-SOX-Apps`\nAccess Packages: `AP-Vendor-Master` and `AP-Payment-Approver` marked as `Incompatible access packages` (SoD)\nApproval: Stage 1 `Manager`, Stage 2 `Finance App Owner`, 180-day expiration with extension required",
        result: "Entitlement Management blocked conflicting self-service requests automatically at `myaccess.microsoft.com`, passing the annual SOX access control audit with zero SoD findings."
      },
      {
        title: "4,500-Seat Logistics Company Eliminating Conditional Access Exclusion Drift",
        situation: "An audit uncovered 67 users still sitting in `SG-CA-Exclude-LegacyAuth` and `SG-CA-Exclude-MFA` from temporary troubleshooting tickets over 18 months.",
        configuration: "Access Review: Quarterly recurring review of `SG-CA-Exclude-MFA` and `SG-CA-Exclude-LegacyAuth`\nSettings: `Auto apply results to resource = Enabled`, `If reviewers don't respond = Remove access`, `No sign-in within 30 days` helper enabled\nSafeguard: `SG-Tier0-BreakGlass` kept separate and excluded from auto-removal reviews",
        result: "63 of 67 stale exclusions were removed after the first quarterly review cycle, while Break-Glass accounts remained untouched."
      }
    ],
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
          '**Configure Pre-Hire Joiner (`T-3d`):** Trigger 3 days before `employeeHireDate` to generate a one-time TAP, deliver it to the hiring `Manager`, and assign Day-1 baseline groups.',
          '**Configure T+0 Leaver:** Trigger on `employeeLeaveDateTime` to atomically disable sign-in, revoke refresh tokens, remove group and package memberships, and reclaim M365 licenses.',
        ],
        fieldTable: {
          title: 'JML Lifecycle Workflow Trigger & Atomic Task Matrix',
          headers: ['JML Phase', 'HR Trigger Attribute', 'Automated Tasks Executed'],
          rows: [
            ['Joiner (Pre-Hire)', '`employeeHireDate` (-3 days)', 'Enable account + Email One-Time TAP to Manager + Assign baseline groups'],
            ['Mover (Dept Change)', '`department` / `jobTitle` change', 'Trigger Access Review on old dept packages + Notify new manager'],
            ['Leaver (Scheduled)', '`employeeLeaveDateTime` (UTC)', 'Disable user + `revokeSignInSessions` + Remove groups/teams + Strip licenses'],
            ['Leaver (Immediate)', '`Run on demand` (starts straight away, up to 10 users)', 'Runs every Leaver task now for the users you pick, even if their leave date has not arrived'],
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
          '**Enforce dual approval & expiry:** Require Stage-1 Manager and Stage-2 Resource Owner approval with 180-day auto-expiration.',
          '**Enforce Separation of Duties:** Mark conflicting packages as `Incompatible access packages` (for example, `Vendor Master Creation` vs. `Accounts Payable Approval`).',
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
          '**Target highest-risk drift:** Scope quarterly reviews to `Guest users only` across Microsoft 365 Groups/Teams and to every Conditional Access Exclusion Group (excluding Break-Glass accounts).',
          '**Force fail-closed auto-apply:** Enable the `No sign-in within 30 days` decision helper, check `Auto apply results to resource`, and set `If reviewers don\'t respond` to `Remove access`.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Eliminate Exception Creep',
          text: 'Temporary Conditional Access exclusions and external vendor invites become permanent drift unless governed by quarterly Access Reviews set to `Auto apply` with `If reviewers don\'t respond = Remove access`.',
        },
      ],
      exclusions: [
        {
          tag: 'NEVER AUTO-REMOVE',
          color: 'rose',
          item: 'Exclude SG-Tier0-BreakGlass from Idle-User Auto-Removal Reviews',
          note: 'Break-Glass accounts remain idle between quarterly test drills; auto-removing them strips their emergency Conditional Access exclusion.',
        },
      ],
      nuances: [
        {
          title: 'Write employeeLeaveDateTime in Exact UTC ISO-8601 Format',
          body: 'Syncing `2026-12-18T00:00:00Z` (midnight UTC) disables a US employee the evening before their final workday. Always write the shift-end UTC timestamp (for example, `2026-12-18T23:00:00Z` for 5 PM CST).',
        },
        {
          title: 'Use "Run On Demand" for Immediate Terminations',
          body: 'Scheduled Lifecycle Workflows evaluate on a scheduled cadence (every 3 hours by default). For an immediate termination, open the Leaver workflow and run `Run on demand` to disable the account and revoke sessions immediately.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Leaver Lifecycle Workflow did not execute on an offboarded employee\'s last day',
        cause: 'HR provisioning did not populate `employeeLeaveDateTime` in UTC ISO-8601 format, or the user fell outside the workflow execution scope filter.',
        fix: 'Inspect `Get-MgUser -Property EmployeeLeaveDateTime` and check `Lifecycle Workflows → Workflow history → Runs`.',
        verify: 'Correct `employeeLeaveDateTime` (or click `Run on demand`), then confirm `Workflow history → Runs` shows `Completed` and `AccountEnabled` is `False`.',
      },
      {
        issue: "US or European employee is locked out the evening before their final workday",
        cause: "HR provisioning wrote `employeeLeaveDateTime` as midnight UTC (`T00:00:00Z`) instead of the employee's local shift-end converted to UTC.",
        fix: "Update the HR provisioning expression to append the shift-end UTC offset (e.g. `T23:00:00Z` for 5 PM CST) and re-enable the account until shift end.",
        verify: "Run `Get-MgUser -UserId <UPN> -Property EmployeeLeaveDateTime` and confirm the timestamp reflects shift-end UTC.",
      },
      {
        issue: "Immediate termination requires disabling access right now, but the Leaver workflow hasn't run yet",
        cause: "Scheduled Lifecycle Workflows run on a schedule (every 3 hours by default) rather than instantaneously.",
        fix: "Open `Identity governance → Lifecycle workflows → [Leaver Workflow]`, select `Run on demand`, and target the departing user.",
        verify: "Check `Workflow history → User processing results` within 60 seconds to confirm `Disable user account` and `Revoke refresh tokens` succeeded.",
      },
      {
        issue: "User requesting an Access Package receives `Incompatible access package` error",
        cause: "Separation of Duties (SoD) is configured, and the user currently holds an assignment to a conflicting Access Package.",
        fix: "Have the user relinquish the conflicting Access Package at `https://myaccess.microsoft.com` (or wait for its expiration) before requesting the new role.",
        verify: "Confirm the conflicting assignment is removed under `Entitlement management → Assignments` and the new request submits cleanly.",
      },
      {
        issue: "Access Package approval request stalls indefinitely with no notification to the manager",
        cause: "The requesting user has an empty `Manager` attribute in Entra ID and no `Alternate approver` was configured on Stage 1.",
        fix: "Populate the user's `Manager` attribute in HR/Entra and configure a fallback `Alternate approver` (such as IAM Governance) in the Access Package policy.",
        verify: "Check `Entitlement management → Requests` and confirm the pending request routes to the manager or alternate approver.",
      },
      {
        issue: "Break-Glass emergency account lost its Conditional Access exclusion after an Access Review ran",
        cause: "The Break-Glass account was included in a group targeted by an `Auto-apply` Access Review with `No sign-in within 30 days` and `If reviewers don't respond = Remove access`.",
        fix: "Immediately re-add the Break-Glass account to `SG-Tier0-BreakGlass`, and ensure Break-Glass groups are excluded from idle-user auto-removal Access Reviews.",
        verify: "Confirm the Break-Glass accounts appear in `Get-MgGroupMember -GroupId <BreakGlassGroupId>` and test Break-Glass sign-in.",
      },
      {
        issue: "Joiner workflow fails on the `Generate TAP and send email` task",
        cause: "The new hire's `Manager` attribute is missing or lacks a valid `mail` address, or `Temporary Access Pass` is disabled in `Authentication methods → Policies`.",
        fix: "Enable `Temporary Access Pass` in Unified Authentication Methods and ensure the new hire's `Manager` object has a valid `mail` property.",
        verify: "Re-run the Joiner workflow on demand for the test hire and confirm `Workflow history` shows `Generate TAP and send email = Completed`.",
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where LoggedByService in ("LifecycleWorkflows", "EntitlementManagement", "AccessReviews")
| project TimeGenerated, LoggedByService, OperationName, Target=tostring(TargetResources[0].displayName), Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "User.Read.All" -NoWelcome
# Audit users whose employeeLeaveDateTime has passed while AccountEnabled remains True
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
