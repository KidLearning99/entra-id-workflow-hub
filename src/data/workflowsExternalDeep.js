export const EXTERNAL_DEEP_WORKFLOWS = [
  {
    id: 'EXT-01',
    domainId: 'external-b2b',
    scenarioTag: '1. Guest Directory & Invite Lockdown',
    title: 'B2B Guest Directory Restrictions, Invite Roles & Domain Allowlists',
    subtitle: 'Block guests from dumping your employee org chart, restrict who invites & enforce domain allowlists',
    oneLiner:
      'Locks guest directory visibility to Most Restrictive (`2af84b1e...`), delegates invites to `Guest Inviter`, and enforces partner domain allowlists.',
    theory: [
      {
        heading: "What Guest Collaboration Controls Are and the Problem They Solve",
        body: "Microsoft Entra B2B collaboration lets external partners authenticate with their own credentials and access your tenant's Teams, SharePoint sites, and enterprise applications. By default, however, Entra tenants ship with permissive collaboration settings: any member user can invite any external email address, and invited guests receive **Limited access** (`10dae51f-b6af-4016-8d66-8c2a99b929b3`), which permits them to read all user profiles, group memberships, and directory metadata via Microsoft Graph or PowerShell. In multi-vendor environments, an external contractor or compromised partner account can enumerate your entire employee directory, org chart, and security group structure for targeted phishing. Locking down guest visibility, invite delegation, and partner domain lists closes this enumeration and sprawl gap."
      },
      {
        heading: "How Guest Visibility, Invites, and Domain Lists Work Under the Hood",
        body: "All three controls live on the tenant's single `authorizationPolicy` object in Microsoft Graph (`GET /v1.0/policies/authorizationPolicy`). Directory visibility is governed by `guestUserRoleId`, which maps to one of three built-in role templates (`a0b1b346...` for member-equivalent, `10dae51f...` for limited, and `2af84b1e...` for most restrictive). When set to `2af84b1e-02c8-42b7-82bc-daa82404023b`, Entra scopes Graph `/users` and `/groups` queries from that guest principal solely to their own user object and objects they directly share. Invite eligibility is enforced at `/invitations` via `allowInvitesFrom`, while domain allowlists and denylists are evaluated by the B2B invitation service before creating the `#EXT#` shadow user object."
      },
      {
        heading: "Key Concepts: Guest Role Templates, Guest Inviter, and Policy Hierarchy",
        body: "The **Guest Inviter** built-in role (`95e79109-95c0-4d8e-aee3-d01accf9d472`) grants permission to send B2B invitations without granting broader User Administrator rights. When `allowInvitesFrom` is set to `adminsAndGuestInviters`, standard employees cannot bypass procurement or vendor vetting by sharing a Teams or SharePoint resource directly. Domain restrictions support either an **Allowlist** (allow invitations only to listed domains) or a **Denylist** (block listed domains), never both simultaneously. Finally, SharePoint Online and OneDrive maintain separate per-organization and per-site domain lists; Entra's tenant-level list acts as the upper ceiling, meaning SharePoint can restrict further but can never permit a domain blocked in Entra."
      },
      {
        heading: "Interactions With Conditional Access, PIM, SharePoint, and Teams",
        body: "Guest directory restrictions operate at the authorization layer and do not replace **Conditional Access**. Even under Most Restrictive visibility, external guests still need a Conditional Access policy targeting `Guest or external users` to require MFA or block legacy authentication. Guests without an Entra or Microsoft account authenticate via **Email One-Time Passcode (OTP)**, which counts as single-factor proof of inbox access until your Conditional Access policy enforces MFA enrollment. To avoid permanent **Guest Inviter** role sprawl, assign the role through **PIM for Groups** or an **Entitlement Management** access package rather than permanent direct assignment. Inside Microsoft Teams, guests under `2af84b1e...` can still `@mention` and view profiles of teammates within their shared Team."
      },
      {
        heading: "Licensing, Limits, and Numbers",
        body: "Configuring `guestUserRoleId`, `allowInvitesFrom`, and tenant-level domain allowlists or denylists is included in **Entra ID Free** at no extra cost. Entra ID External ID billing for B2B guests follows the **Monthly Active Users (MAU)** model, where the first **50,000 MAU per month** are free for standard authentication features. Email OTP codes remain valid for **30 minutes**. For domain restrictions, Microsoft recommends keeping allowlists focused on vetted partner domains rather than thousands of consumer entries. While `authorizationPolicy` changes propagate quickly in Entra token and Graph checks, cached SharePoint Online people-picker results and Teams client directory caches can take up to several hours to reflect updated visibility."
      },
      {
        heading: "Common Misconceptions",
        body: "A frequent misconception is that setting `guestUserRoleId` to **Most Restrictive** (`2af84b1e...`) breaks Microsoft Teams or SharePoint collaboration. In practice, Teams and SharePoint authorize access to shared channels, chats, and files through resource membership, so guests continue working normally inside their assigned Teams. Another misconception is that blocking invitations in Entra automatically removes existing guests from those domains; domain restrictions only block **new** invitations and do not revoke existing `#EXT#` accounts. Administrators also sometimes assume SharePoint's external sharing toggle overrides Entra's `allowInvitesFrom` setting, whereas a SharePoint site owner without the `Guest Inviter` role still receives a sharing failure when `adminsAndGuestInviters` is active."
      },
      {
        heading: "Design Guidance: Allowlist vs. Denylist and Invite Delegation",
        body: "Choose **Allowlist** (`Allow invitations only to the specified domains`) for financial, healthcare, defense, or regulated tenants that onboard a defined set of vetted suppliers. Choose **Denylist** (`Deny invitations to the specified domains`) for open commercial organizations, universities, or consultancies that collaborate with hundreds of ad-hoc clients weekly but must block direct competitors and disposable webmail domains. Pair `adminsAndGuestInviters` with a self-service **Access Package** or IT service catalog request so project managers obtain `Guest Inviter` only after completing vendor security training. Leave `Allow external users to remove themselves from your organization` enabled (`Yes`) to satisfy self-service privacy and GDPR removal requests cleanly."
      }
    ],
    examples: [
      {
        title: "3,500-Seat Regional Healthcare Network Locking Down Vendor Enumeration",
        situation: "A healthcare provider with 450 active medical device and billing vendor guests discovered during a red-team exercise that any vendor could query Microsoft Graph and export all 3,500 employee UPNs, departments, and security group names.",
        configuration: "Guest user access: `2af84b1e-02c8-42b7-82bc-daa82404023b` (Most Restrictive)\nGuest invite settings: `adminsAndGuestInviters`\nCollaboration restrictions: `Allow invitations only to specified domains` (38 vetted BAA partner domains)\nGuest Inviter delegation: `SG-Role-GuestInviters` via PIM for Groups (8-hour activation)",
        result: "Graph `/v1.0/users` queries from vendor test accounts dropped from returning 3,500+ directory objects to returning only the guest's own object and shared Team members, while zero Teams or SharePoint workflows broke."
      },
      {
        title: "12,000-Seat Global Engineering Consultancy Using Denylist + Delegated Inviters",
        situation: "A consulting firm needed project leads to invite new client domains rapidly without waiting on central IT tickets, while preventing employees from inviting personal Gmail/Yahoo accounts or rival firms.",
        configuration: "Guest user access: `2af84b1e-02c8-42b7-82bc-daa82404023b`\nGuest invite settings: `adminsAndGuestInviters`\nGuest Inviter assignment: Assigned to `All Project Managers` dynamic group\nCollaboration restrictions: `Deny invitations to specified domains` (14 competitor domains + `mailinator.com`, `yopmail.com`, `guerrillamail.com`)",
        result: "Unauthorized shadow invites from general staff dropped by 92% in 60 days, and project managers maintained same-day client onboarding within approved domain guardrails."
      },
      {
        title: "800-Seat SaaS Company Closing Email OTP Single-Factor Exposure",
        situation: "A SaaS company enabled `Most Restrictive` guest access and domain allowlisting, but legal partners using Google Workspace authenticated only via 30-minute Email OTP codes without MFA.",
        configuration: "External collaboration: `2af84b1e...` + Allowlist of 12 law firm and audit domains\nConditional Access: `CA-Guest-RequireMFA` targeting `All guest and external users`, Grant = `Require multifactor authentication`\nGuest self-leave: `Yes` (`myaccount.microsoft.com/organizations`)",
        result: "All Google Workspace Email OTP guests were prompted once to register Microsoft Authenticator on next sign-in, bringing 100% of external sign-ins in `SigninLogs` to `AuthenticationRequirement = multiFactorAuthentication`."
      }
    ],
    license: 'Entra ID Free / P1',
    minRole: 'Security Administrator / User Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/UsersManagementMenuBlade/~/UserSettings',
    steps: [
      {
        stepNumber: 1,
        title: 'Set Guest User Access to Most Restrictive (Block Directory Enumeration)',
        where: 'External Identities → External collaboration settings → Guest user access',
        screenshots: [
          {
            src: 'screenshots/ext-guest-user-access.png',
            caption: 'Selecting the 3rd option: Guest user access is restricted to properties and memberships of their own directory objects',
          },
        ],
        clicks: [
          '**Open Collaboration Settings:** Navigate to `External Identities → External collaboration settings`.',
          '**Select 3rd Radio Option:** Pick `Guest user access is restricted to properties and memberships of their own directory objects (most restrictive)` (`2af84b1e-32c8-42b7-82bc-daa82404023b`).',
          '**Close Default Enumeration Leak:** Microsoft\'s middle default (`10dae51f...`) allows any invited vendor to query Graph/PowerShell and dump your full employee org chart, UPNs, and security group names.',
        ],
        fieldTable: {
          title: 'Entra ID Guest User Access Permission Levels (AuthorizationPolicy.GuestUserRoleId)',
          headers: ['Portal Option', 'Role Template GUID', 'What an External Guest Can Enumerate via Graph / Portal'],
          rows: [
            ['Same access as members (most inclusive)', '`a0b1b346-4d3e-4e8b-98f8-753987be4970`', '**NEVER USE:** Full member directory read, app enumeration & group creation'],
            ['Limited access (Microsoft Default)', '`10dae51f-b6af-4016-8d66-8c2a99b929b3`', '**HIGH RISK:** Enumerates all employee UPNs, job titles, managers & security groups'],
            ['Restricted to own directory objects (CIS L1)', '`2af84b1e-32c8-42b7-82bc-daa82404023b`', '**RECOMMENDED:** Reads only their own profile + teammates inside shared M365 Teams'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Restrict B2B Invitations to Vetted Guest Inviter Role Holders',
        where: 'External collaboration settings → Guest invite settings',
        screenshots: [
          {
            src: 'screenshots/ext-guest-invite-settings.png',
            caption: 'Restricting B2B guest invitations to admins and users in the Guest Inviter role',
          },
        ],
        clicks: [
          '**Block Unvetted Employee Invites:** Select `Only users assigned to specific admin roles can invite guest users` (`adminsAndGuestInviters`).',
          '**Delegate `Guest Inviter` Cleanly:** Assign the built-in `Guest Inviter` role via an **Access Package** or **PIM for Groups** (`SG-Role-GuestInviters`) strictly to trained Project Managers and SharePoint Site Owners.',
          '**Disable Open Self-Sign-Up:** Set `Enable guest self-service sign up via user flows` = `No` unless running a governed external B2B portal.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Enforce Partner Domain Restrictions (Allowlist vs. Denylist)',
        where: 'External collaboration settings → Collaboration restrictions',
        screenshots: [
          {
            src: 'screenshots/ext-collab-restrictions.png',
            caption: 'Allowing invitations ONLY to vetted partner domains (or blocking high-risk consumer/competitor domains)',
          },
        ],
        clicks: [
          '**Regulated / High-Security Tenants:** Choose `Allow invitations only to the specified domains (most restrictive)` and add onboarded partner domains after Vendor Risk sign-off.',
          '**Broad Collaboration Tenants:** Choose `Deny invitations to the specified domains` to block direct competitors and disposable webmail providers (`mailinator.com`, etc.).',
          '**Respect Policy Hierarchy:** SharePoint Online and Teams per-site domain lists can only be **more restrictive**—never more permissive—than Entra\'s tenant-level list.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'CIS Microsoft 365 Foundations Benchmark Level 1 (5.1.6.1 & 5.1.6.2)',
          text: 'Mandatory baseline for every tenant using Teams, SharePoint Online, or OneDrive external sharing.',
        },
      ],
      exclusions: [
        {
          tag: 'TEAMS UX REALITY',
          color: 'sky',
          item: 'Shared Team Collaboration Still Works Under `Most Restrictive` (`2af84b1e...`)',
          note: 'Guests already added to a Microsoft Team can still view and `@mention` fellow members of that Team—they just cannot search wildcard letters in Teams to look up executives outside their Team.',
        },
      ],
      nuances: [
        {
          title: 'Email One-Time Passcode (OTP) Guests Still Require Your Tenant\'s MFA CA Policy',
          body: 'Partners without Entra ID or a Microsoft Account (e.g. Google Workspace or custom mail servers) authenticate via **Email One-Time Passcode** (`30-minute` code). Email OTP only proves inbox ownership (`single-factor`)—pair it with a Conditional Access policy targeting `All guest and external users → Require MFA` so OTP guests enroll Microsoft Authenticator once in your tenant.',
        },
        {
          title: 'Keep External user leave settings = Yes for GDPR Compliance',
          body: 'Leave `Allow external users to remove themselves from your organization` = `Yes` so external contractors can self-delete their B2B shadow profile cleanly at `myaccount.microsoft.com/organizations`.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'SharePoint owner sees `Sharing failed: Your organization policies don\'t allow you to share with these users`',
        cause: 'Either the owner lacks the `Guest Inviter` role, or the recipient domain is missing from `Collaboration restrictions`.',
        fix: 'Add the owner to `SG-Role-GuestInviters` (or add the vetted partner domain under `External collaboration settings → Collaboration restrictions`).',
        verify: 'Have the owner re-share the file in SharePoint and confirm `AuditLogs` shows `OperationName == "Invite external user"` with `Result == "success"`.',
      },
      {
        issue: "Existing guest from a newly blocked domain can still sign in to Teams and SharePoint",
        cause: "Tenant `Collaboration restrictions` (allowlist or denylist) only govern new B2B invitations and do not retroactively disable existing `#EXT#` accounts.",
        fix: "Identify existing guest accounts for the blocked domain via `Get-MgUser -Filter \"userType eq 'Guest'\"` and disable or remove them from the directory.",
        verify: "Confirm the guest account shows `AccountEnabled : False` (or is deleted) and subsequent sign-in attempts fail with `AADSTS50057` in `SigninLogs`.",
      },
      {
        issue: "Guest in a shared Microsoft Team reports they cannot search or find colleagues in Teams",
        cause: "Expected behavior under `2af84b1e...` when searching for employees outside the specific Team, or the guest has not yet been added to the Team's membership.",
        fix: "Verify the guest is a member of the Microsoft Team rather than only granted an ad-hoc SharePoint link; avoid relaxing `guestUserRoleId` back to `10dae51f...`.",
        verify: "Confirm the guest can `@mention` members inside the shared Team channel while `GET https://graph.microsoft.com/v1.0/users` as the guest still returns only scoped objects.",
      },
      {
        issue: "Partner user receives Email OTP code but fails Conditional Access with `AADSTS53003`",
        cause: "Email OTP satisfies only single-factor authentication, and the tenant's Guest MFA Conditional Access policy requires MFA registration that the guest has not completed or cannot reach.",
        fix: "Ensure `Microsoft Authenticator` is enabled for guests under `Authentication methods → Policies` and allow the guest to complete MFA registration at `https://aka.ms/mysecurityinfo`.",
        verify: "Check `SigninLogs` for the guest's `CorrelationId` and confirm `Status.errorCode == 0` with `AuthenticationRequirement == \"multiFactorAuthentication\"`.",
      },
      {
        issue: "Update to `GuestUserRoleId` via PowerShell returns `Authorization_RequestDenied`",
        cause: "The signed-in admin holds User Administrator but lacks `Policy.ReadWrite.Authorization` permissions or the **Security Administrator** / **Global Administrator** role.",
        fix: "Activate **Security Administrator** via PIM and reconnect with `Connect-MgGraph -Scopes \"Policy.ReadWrite.Authorization\"`.",
        verify: "Run `Get-MgPolicyAuthorizationPolicy | Select-Object GuestUserRoleId, AllowInvitesFrom` and confirm `GuestUserRoleId` equals `2af84b1e-02c8-42b7-82bc-daa82404023b`.",
      },
      {
        issue: "SharePoint site allows sharing with a domain in Entra's allowlist, yet sharing still fails for that specific site",
        cause: "SharePoint Online has a stricter site-level or org-level domain restriction configured in SharePoint Admin Center that overrides the broader Entra allowlist.",
        fix: "Inspect `SharePoint Admin Center → Policies → Sharing → More external sharing settings` and the target site's `Sharing` tab, then add the approved domain.",
        verify: "Run `Get-SPOSite -Identity <SiteUrl> | Select SharingDomainRestrictionMode, SharingAllowedDomainList` and test sharing to a test address at that domain.",
      },
      {
        issue: "Vendor employee who left their company still holds an active `#EXT#` account in your tenant",
        cause: "Cross-tenant home-account deletion or disabling is not automatically pushed to standard B2B guest objects without Access Reviews or Entitlement Management.",
        fix: "Block sign-in (`AccountEnabled = $false`) or remove the `#EXT#` object, and enable recurring quarterly Guest Access Reviews.",
        verify: "Confirm the user's `SigninLogs` show no successful token issuance and `Get-MgUser -UserId <GuestId>` returns `Request_ResourceNotFound` after removal.",
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName == "Invite external user"
| extend Inviter = tostring(InitiatedBy.user.userPrincipalName),
         InvitedEmail = tostring(TargetResources[0].displayName)
| extend PartnerDomain = tostring(split(InvitedEmail, "@")[1])
| summarize Invites=count() by PartnerDomain, Inviter, Result
| order by Invites desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Policy.Read.All" -NoWelcome
# Audit current Guest Directory Role GUID (Target: 2af84b1e-32c8-42b7-82bc-daa82404023b) & Invite Restriction
Get-MgPolicyAuthorizationPolicy |
  Select-Object GuestUserRoleId, AllowInvitesFrom, AllowedToSignUpEmailBasedSubscriptions`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.Authorization" -NoWelcome
# Enforce Most Restrictive Guest Access (2af84b1e...) & Restrict Invitations to Admins + Guest Inviters
Update-MgPolicyAuthorizationPolicy -GuestUserRoleId "2af84b1e-32c8-42b7-82bc-daa82404023b" -AllowInvitesFrom "adminsAndGuestInviters"`,
  },

  {
    id: 'EXT-02',
    domainId: 'external-b2b',
    scenarioTag: '2. Inbound MFA Trust, Shared Channels & TRv2',
    title: 'Cross-Tenant Access: Inbound MFA Trust, Shared Channels & Outbound Tenant Restrictions',
    subtitle: 'Accept partner MFA, govern Teams Shared Channels (B2B Direct Connect) & stop rogue-tenant exfiltration',
    oneLiner:
      'Accepts partner home-tenant MFA claims, governs Teams Shared Channels per vetted partner, and blocks rogue-tenant exfiltration via TRv2.',
    theory: [
      {
        heading: "What Cross-Tenant Access Settings Are and the Problem They Solve",
        body: "Before **Cross-Tenant Access Settings (XTAP)**, organizations collaborating via B2B had no granular way to trust a partner's security controls or govern outbound data egress. External guests who already completed MFA in their home Entra tenant were forced to enroll a second Microsoft Authenticator profile in every resource tenant they visited, driving helpdesk tickets and MFA fatigue. Conversely, employees on corporate laptops could sign into personal or rogue Microsoft 365 tenants (`attacker.onmicrosoft.com`) and exfiltrate files. Cross-Tenant Access Settings centralize inbound and outbound trust for **B2B Collaboration**, **B2B Direct Connect** (Teams Shared Channels), and **Tenant Restrictions v2 (TRv2)** in one policy plane."
      },
      {
        heading: "How Inbound Trust, B2B Direct Connect, and TRv2 Work Under the Hood",
        body: "When an external Entra user accesses your resource tenant, their home tenant issues an authentication token containing `amr` (Authentication Methods References) and device compliance claims. If your **Inbound Trust** enables `Trust multifactor authentication from Microsoft Entra tenants`, Entra evaluates the home tenant's `amr: [\"mfa\"]` claim during Conditional Access instead of triggering a local MFA registration prompt. **B2B Direct Connect** works via mutual two-way policy evaluation: your tenant must allow Inbound B2B Direct Connect for the partner's Tenant ID, and the partner must allow Outbound B2B Direct Connect to your Tenant ID, issuing cross-tenant tokens without creating a local `#EXT#` user object. **TRv2** embeds a policy reference directly in Windows **Web Account Manager (WAM)** and Microsoft Edge token requests, so Entra blocks unauthorized target-tenant token issuance at the OS/browser layer."
      },
      {
        heading: "Key Concepts: Default vs. Organizational Overrides and Trust Signals",
        body: "XTAP uses a hierarchical evaluation model: **Organizational settings** (keyed by partner Tenant GUID) override **Default settings** for that specific partner. Three distinct trust checkboxes exist under Inbound Trust: **MFA**, **Compliant devices**, and **Hybrid Entra joined devices**. Enabling MFA trust globally in Default settings is standard practice because every Entra tenant's MFA satisfies basic multi-factor requirements. By contrast, Device Trust should remain **off** in Default settings and be enabled only per named M&A or sister organization, because you cannot audit an arbitrary partner's Intune compliance baseline. Similarly, B2B Direct Connect should remain blocked in Default settings and opened only for vetted partner Tenant IDs."
      },
      {
        heading: "Interactions With Conditional Access, Teams, Intune, and Defender",
        body: "Inbound MFA Trust works only when paired with a **Conditional Access** policy targeting `Guest or external users` that requires MFA or an **Authentication Strength** (such as Phishing-resistant MFA). If you require Phishing-resistant MFA, Entra inspects the partner's `authnmethodsreferences` claim and rejects weaker home-tenant SMS or push approvals. In Microsoft Teams, **B2B Direct Connect** powers **Teams Shared Channels**, which also require Teams Admin Center's `Shared channels` policy to be enabled. For **TRv2**, Intune or Group Policy delivers the `TenantId` and `PolicyId` registry/MDM settings to Windows WAM and Edge, or **Global Secure Access** enforces TRv2 at the network edge for non-managed browsers."
      },
      {
        heading: "Licensing, Limits, and Numbers",
        body: "Configuring basic **Inbound MFA Trust** and **B2B Direct Connect** settings requires **Entra ID P1** (or P2) for Conditional Access and cross-tenant governance features. **Universal Tenant Restrictions v2 (TRv2)** requires **Entra ID P1** (with Global Secure Access network-level TRv2 requiring Microsoft Entra Internet Access licensing). Each tenant has a single Default policy and supports organizational overrides keyed by partner `tenantId`. Note that B2B Direct Connect currently supports **Teams Shared Channels** and underlying SharePoint sites for those channels, not arbitrary enterprise apps or standard B2B file sharing. Policy changes in XTAP typically take effect within minutes for new token requests, though existing refresh tokens remain valid until Conditional Access re-evaluates or session lifetime expires."
      },
      {
        heading: "Common Misconceptions",
        body: "A common misconception is that enabling Inbound MFA Trust automatically enforces MFA for all guests. In reality, Inbound MFA Trust only tells Entra to **accept** a partner's MFA claim if a Conditional Access policy asks for MFA; without a Guest MFA Conditional Access policy, guests without MFA in their home tenant still sign in with single-factor authentication. Another misconception is that B2B Direct Connect users appear in `Users → All users` as `#EXT#` guests; they do not, which means standard User-list audits miss Shared Channel participants unless you query `SigninLogs` (`CrossTenantAccessType`). Finally, admins often assume TRv2 requires HTTPS SSL inspection like legacy TRv1; Universal TRv2 operates natively inside WAM and Edge without proxy decryption."
      },
      {
        heading: "Design Guidance: Partner Onboarding and Exfiltration Controls",
        body: "Configure **Default settings** with Inbound MFA Trust = `On`, Inbound Device Trust = `Off`, B2B Direct Connect Inbound/Outbound = `Blocked`, and TRv2 Default = `Block external tenants` (once endpoints are ready). Add **Organizational overrides** only after security review: enable B2B Direct Connect mutually for named partner Tenant IDs scoped to specific security groups rather than `All users` where possible, and enable Device Trust strictly for wholly owned subsidiaries or M&A sister tenants sharing your Intune baseline. Roll out TRv2 in **Report-only / Audit** mode or pilot groups first via Intune to catalog legitimate vendor SaaS tenants before enforcing blocks."
      }
    ],
    examples: [
      {
        title: "6,000-Seat Financial Services Firm Eliminating Double-MFA for 80 Partner Tenants",
        situation: "External auditors and legal partners using Entra ID in their own firms complained about registering a second Authenticator account in the firm's tenant, generating 120+ monthly helpdesk tickets.",
        configuration: "Default Inbound Trust: `Trust multifactor authentication = Yes`, `Trust compliant/hybrid devices = No`\nConditional Access: `CA-Guest-RequireMFA` targeting `All guest and external users`, Grant = `Require multifactor authentication`\nException: M&A data room SharePoint site tagged with `Require Phishing-Resistant MFA` Authentication Strength",
        result: "Helpdesk MFA reset tickets for external Entra guests dropped by 88% in the first month, while sensitive M&A data rooms still blocked partners whose home tenant only used SMS MFA."
      },
      {
        title: "2,200-Seat Aerospace Manufacturer Enabling Scoped Teams Shared Channels",
        situation: "An engineering team needed real-time Teams channel collaboration with a Tier-1 avionics supplier without creating `#EXT#` guest accounts or forcing engineers to switch tenants in the Teams client.",
        configuration: "Default B2B Direct Connect: `Blocked` (Inbound & Outbound)\nOrganizational Override (`<Supplier-Tenant-GUID>`): Inbound & Outbound B2B Direct Connect = `Allowed` for `SG-Avionics-Project` and `Office365` app\nPartner Tenant: Configured matching Outbound & Inbound override for Manufacturer's Tenant GUID",
        result: "45 engineers from both companies collaborated in one Shared Channel seamlessly, while `SigninLogs` recorded every external access under `CrossTenantAccessType = b2bDirectConnect`."
      },
      {
        title: "4,500-Seat Healthcare Organization Stopping Rogue Tenant Exfiltration With TRv2",
        situation: "DLP alerts showed departing staff signing into personal `onmicrosoft.com` developer tenants in Microsoft Edge on corporate laptops to upload spreadsheets to personal OneDrive.",
        configuration: "XTAP Default Tenant Restrictions: `Block all external applications/tenants` except home tenant + 6 approved partner Tenant GUIDs\nIntune Policy: Deployed Universal TRv2 (`TenantId` + `PolicyId`) to Windows 11 WAM and Microsoft Edge profiles",
        result: "Attempts to sign into personal `onmicrosoft.com` tenants from corporate laptops were blocked immediately with `AADSTS500212` / tenant restriction error, closing the unmanaged OneDrive egress path without proxy SSL inspection."
      }
    ],
    license: 'Entra ID P1 / P2',
    minRole: 'Security Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/CompanyRelationshipsMenuBlade/~/CrossTenantAccessSettings',
    steps: [
      {
        stepNumber: 1,
        title: 'Trust Inbound MFA From Entra Tenants (Keep Default Device Trust OFF)',
        where: 'External Identities → Cross-tenant access settings → Default settings → Inbound access → Trust settings',
        screenshots: [
          {
            src: 'screenshots/ext-xtap-defaults.png',
            caption: 'Cross-tenant access Default settings governing Inbound & Outbound B2B Collaboration and B2B Direct Connect',
          },
          {
            src: 'screenshots/ext-xtap-edit.png',
            caption: 'Checking "Trust multifactor authentication from Microsoft Entra tenants" while leaving Device Trust OFF by default',
          },
        ],
        clicks: [
          '**Accept Home-Tenant MFA Claims:** Open `Cross-tenant access settings → Default settings → Edit inbound access → Trust settings` and check `Trust multifactor authentication from Microsoft Entra tenants`.',
          '**Eliminate Double-Authenticator Friction:** Entra now honors `amr: ["mfa"]` from the guest\'s home Entra tenant instead of forcing a second Authenticator enrollment in yours.',
          '**NEVER Enable Default Device Trust:** Leave `Trust compliant devices` and `Trust Microsoft Entra hybrid joined devices` **UNCHECKED** on Default settings—enable Device Trust only per-org for M&A sister tenants.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Enable B2B Direct Connect (Teams Shared Channels) Per Vetted Partner Only',
        where: 'Cross-tenant access settings → Organizational settings → + Add organization → B2B direct connect',
        screenshots: [
          {
            src: 'screenshots/ext-xtap-add-org.png',
            caption: 'Adding a specific partner organization by Tenant ID or domain to customize B2B Direct Connect',
          },
          {
            src: 'screenshots/scen-b2b_direct-2.png',
            caption: 'Mutual two-way handshake: BOTH your tenant (Inbound) and Partner tenant (Outbound) must allow B2B Direct Connect',
          },
        ],
        clicks: [
          '**Keep Default Direct Connect Blocked:** Confirm `Default settings → B2B direct connect` remains **Blocked** both Inbound and Outbound.',
          '**Add Named Partner Override:** Click `Organizational settings → + Add organization`, enter the partner\'s domain or Tenant GUID, and open `Inbound access → B2B direct connect`.',
          '**Complete Mutual Handshake:** Set `Customize settings → Allow access` for scoped partner users/groups + `Office 365 SharePoint Online` / `Teams`, and verify the partner admin allows **Outbound** B2B Direct Connect to your Tenant GUID.',
        ],
        fieldTable: {
          title: 'Cross-Tenant Access Architecture Matrix: B2B Collaboration vs. Direct Connect vs. TRv2',
          headers: ['Cross-Tenant Pillar', 'Creates `#EXT#` Guest in Directory?', 'Enterprise Governance Baseline'],
          rows: [
            ['**B2B Collaboration** (Standard Guests)', '**Yes** (`userType = Guest`)', 'Inbound MFA Trust = `On` | Default Device Trust = `Off` | Enforce Guest MFA CA'],
            ['**B2B Direct Connect** (Teams Shared Channels)', '**No** (Zero local `#EXT#` user object)', 'Default = `Blocked` | Enable per-partner mutual Inbound/Outbound override only'],
            ['**Tenant Restrictions v2 (TRv2)** (Outbound)', 'N/A (Governs corporate PC egress)', 'Blocks employees on corporate endpoints from signing into unauthorized external M365 tenants'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Stop Insider Exfiltration via Outbound Tenant Restrictions v2 (TRv2)',
        where: 'Cross-tenant access settings → Default settings → Tenant restrictions (v2) + Intune / GPO / GSA',
        screenshots: [
          {
            src: 'screenshots/scen-b2b_direct-3.png',
            caption: 'Governing cross-tenant token acquisition across B2B Collaboration, Direct Connect & Universal Tenant Restrictions',
          },
        ],
        clicks: [
          '**Close Personal-Tenant Exfiltration:** Without TRv2, an insider on a corporate laptop can log into their own rogue `attacker.onmicrosoft.com` tenant in Edge and upload confidential files.',
          '**Configure TRv2 Policy:** Under `Default settings → Tenant restrictions`, block external tenants by default while allowing your home tenant + approved partner orgs.',
          '**Push OS/Browser Enforcement:** Deliver the TRv2 Tenant ID + Policy GUID via **Intune / GPO Universal TRv2** (Windows WAM Token Broker + Edge) or **Global Secure Access**.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Mandatory Pair With Guest Conditional Access MFA',
          text: 'Combine Inbound MFA Trust with `CA-Guest-RequireMFA` targeting `All guest and external users` (excluding Break-Glass). Entra guests satisfy MFA via home-tenant claims; non-Entra OTP guests enroll Authenticator once.',
        },
      ],
      exclusions: [
        {
          tag: 'SMS MFA TRUST CAVEAT',
          color: 'rose',
          item: 'Basic `Require MFA` Accepts Weak Partner SMS If Inbound MFA Trust Is Enabled',
          note: 'For sensitive M&A or regulated data rooms, require Conditional Access **Authentication Strength → Phishing-resistant MFA** for guests—Entra inspects exact cross-tenant `authnmethodsreferences` FIDO2/WHfB claims.',
        },
      ],
      nuances: [
        {
          title: 'SOC Blind Spot: Teams Shared Channels Create Zero #EXT# Accounts',
          body: 'External participants in **B2B Direct Connect** (Teams Shared Channels) collaborate seamlessly without tenant-switching and **do not appear** under `Users → All users`. Audit their access via `SigninLogs` (`where HomeTenantId != ResourceTenantId and CrossTenantAccessType has "b2bDirectConnect"`) and Purview Unified Audit Logs.',
        },
        {
          title: 'Why Universal TRv2 Replaces Legacy Proxy Header v1 (Restrict-Access-To-Tenants)',
          body: 'Legacy TRv1 relied on corporate HTTPS proxy SSL decryption—breaking certificate-pinned apps and failing off-VPN. **Universal TRv2** enforces policy directly inside the Windows **Web Account Manager (WAM)** OS token broker and Edge even when working remotely without SSL inspection.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Enabled Inbound B2B Direct Connect for partner, yet Teams says `We couldn\'t share this channel with external user`',
        cause: 'B2B Direct Connect requires a **two-sided** trust—the partner\'s Entra admin has not enabled **Outbound** B2B Direct Connect to your Tenant GUID (or Teams `AllowSharedChannels` policy is off).',
        fix: 'Share your Tenant GUID with the partner admin so they enable `Outbound access → B2B direct connect`, and confirm `Teams Admin Center → Teams policies → Shared channels = On`.',
        verify: 'Add the partner user to the Shared Channel and confirm `SigninLogs` shows `CrossTenantAccessType` containing `b2bDirectConnect` with `ResultType == 0`.',
      },
      {
        issue: "External Entra guest is still prompted to register Microsoft Authenticator despite Inbound MFA Trust being enabled",
        cause: "The guest did not perform MFA in their home tenant during the session (single-factor sign-in), or the Conditional Access policy requires a stronger Authentication Strength (e.g. Phishing-resistant MFA) than the partner provided.",
        fix: "Inspect the guest's `AuthenticationDetails` in `SigninLogs`; have the partner enforce MFA in their home tenant or align your CA Grant control.",
        verify: "Check `SigninLogs` for the guest's next sign-in and verify `CrossTenantAccessType == \"b2bCollaboration\"` and `Status.errorCode == 0` without a new local MFA registration.",
      },
      {
        issue: "Guest from a partner tenant fails Conditional Access compliant-device check (`AADSTS53000`) even though their laptop is Intune-managed",
        cause: "`Trust compliant devices` is disabled in Default settings and no Organizational override exists for that partner's Tenant ID.",
        fix: "Only if the partner is a vetted sister/M&A tenant, add an Organizational override for their Tenant ID and enable `Trust compliant devices`; otherwise remove device-compliance requirements from guest CA policies.",
        verify: "Review `SigninLogs → Device Info` and `Conditional Access` tab for the guest's sign-in and confirm `IsCompliant == true` is honored with `Success`.",
      },
      {
        issue: "Universal Tenant Restrictions v2 (TRv2) blocks an approved third-party SaaS partner's Teams or SharePoint portal",
        cause: "The partner's Tenant ID is not listed in your TRv2 allowed organizations list under `Cross-tenant access settings → Default settings → Tenant restrictions`.",
        fix: "Obtain the partner's exact Tenant GUID and add an allowed Tenant Restrictions entry for that organization.",
        verify: "Re-test sign-in to the partner portal from a TRv2-enforced Windows 11 / Edge endpoint and confirm `SigninLogs` no longer records `AADSTS500212`.",
      },
      {
        issue: "TRv2 policy is configured in Entra ID, yet corporate Windows laptops can still sign into personal `onmicrosoft.com` tenants",
        cause: "The TRv2 `TenantId` and `PolicyId` settings have not been pushed to the Windows WAM token broker and Microsoft Edge via Intune or GPO.",
        fix: "Deploy the Intune Settings Catalog / Administrative Template for Universal Tenant Restrictions (`TenantRestrictions` / `PolicyId`) to all corporate Windows endpoints.",
        verify: "Check `HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Microsoft\\Windows\\TenantRestrictions` on a target device and test signing into a non-approved tenant in Edge.",
      },
      {
        issue: "SOC analyst cannot find a Shared Channel external user in `Users → All users` during an incident review",
        cause: "B2B Direct Connect does not provision `#EXT#` user objects in the resource tenant directory.",
        fix: "Query `SigninLogs` filtering on `HomeTenantId != ResourceTenantId` and `CrossTenantAccessType has \"b2bDirectConnect\"`, alongside Microsoft Purview Unified Audit Logs.",
        verify: "Run the `EXT-02` diagnostic KQL query in Log Analytics and confirm external Shared Channel sign-ins appear with `HomeTenantId` populated.",
      },
      {
        issue: "Adding a partner organization in `Cross-tenant access settings` fails with `Tenant not found`",
        cause: "The partner's domain is not verified in any Entra tenant (for example, a consumer domain) or the Tenant GUID contains a typo.",
        fix: "Verify the partner's Tenant ID via `https://login.microsoftonline.com/<partner-domain>/.well-known/openid-configuration` and enter the exact GUID.",
        verify: "Run `Get-MgPolicyCrossTenantAccessPolicyPartner -CrossTenantAccessPolicyPartnerTenantId <GUID>` and confirm the partner record returns cleanly.",
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(14d)
| where HomeTenantId != "" and HomeTenantId != ResourceTenantId
| summarize Logins=count(), Failures=countif(ResultType != 0) by UserPrincipalName, HomeTenantId, tostring(CrossTenantAccessType), AppDisplayName
| order by Logins desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Policy.Read.All" -NoWelcome
# Audit all Partner Organization overrides in Cross-Tenant Access Settings
Get-MgPolicyCrossTenantAccessPolicyPartner -All |
  Select-Object TenantId,
    @{N='InboundMfaTrust';E={$_.InboundTrust.IsMfaAccepted}},
    @{N='InboundDeviceTrust';E={$_.InboundTrust.IsCompliantDeviceAccepted}},
    @{N='B2BDirectIn';E={$_.B2bDirectConnectInbound.UsersAndGroups.AccessType}} | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.CrossTenantAccess" -NoWelcome
# Onboard a vetted Partner Tenant for Teams Shared Channels (B2B Direct Connect) + Inbound MFA Trust (Device Trust OFF)
New-MgPolicyCrossTenantAccessPolicyPartner -BodyParameter @{
    TenantId     = "<PARTNER-TENANT-GUID>"
    InboundTrust = @{ IsMfaAccepted = $true; IsCompliantDeviceAccepted = $false }
    B2bDirectConnectInbound = @{
        UsersAndGroups = @{ AccessType = "allowed"; Targets = @( @{ Target = "AllUsers"; TargetType = "user" } ) }
        Applications   = @{ AccessType = "allowed"; Targets = @( @{ Target = "Office365"; TargetType = "application" } ) }
    }
    B2bDirectConnectOutbound = @{
        UsersAndGroups = @{ AccessType = "allowed"; Targets = @( @{ Target = "AllUsers"; TargetType = "user" } ) }
        Applications   = @{ AccessType = "allowed"; Targets = @( @{ Target = "Office365"; TargetType = "application" } ) }
    }
}`,
  },

  {
    id: 'EXT-03',
    domainId: 'external-b2b',
    scenarioTag: '3. Cross-Tenant Sync & MTO',
    title: 'Cross-Tenant Synchronization & Multi-Tenant Organizations (MTO)',
    subtitle: 'Push automated user provisioning, GAL visibility & Member-type B2B accounts across sister tenants',
    oneLiner:
      'Provisions internal B2B Member accounts, GAL visibility, and 40-minute leaver offboarding across sister tenants with zero invitation emails.',
    theory: [
      {
        heading: "What Cross-Tenant Synchronization and MTO Are and the Problem They Solve",
        body: "Organizations with multiple Entra tenants—resulting from mergers, acquisitions, holding-company structures, or sovereign cloud boundaries—often struggle to let employees collaborate seamlessly across tenant borders. Manual B2B invitations flood users with consent emails, leave sister-company staff hidden from the Exchange Global Address List (GAL), and create orphaned accounts when employees leave. **Cross-Tenant Synchronization** is an automated Microsoft Entra provisioning service that pushes user accounts from a source tenant into a target tenant as B2B collaboration users, updating attributes and deprovisioning leavers automatically. **Multi-Tenant Organizations (MTO)** builds on top of Cross-Tenant Sync to orchestrate a symmetric mesh across sister tenants, enabling unified Teams people search and seamless profile cards."
      },
      {
        heading: "How Cross-Tenant Synchronization Works Under the Hood",
        body: "Cross-Tenant Synchronization uses the same Microsoft Entra provisioning engine that powers SaaS SCIM integrations, operating on a **40-minute** incremental sync cycle after initial synchronization. In the **Target** tenant, an admin enables inbound sync and automatic consent redemption in Cross-Tenant Access Settings for the source tenant's GUID. In the **Source** tenant, an admin creates a sync configuration scoped to specific users or groups, defines attribute mappings, and enables outbound automatic redemption. When the job runs, it calls the B2B invitation/provisioning pipeline to create a B2B user in the Target tenant linked cryptographically via `alternativeSecurityIds` (NetID) without sending an invitation email. Because both sides enable automatic redemption, users never see consent prompts when opening Target apps."
      },
      {
        heading: "Key Concepts: userType Member, GAL Visibility, and Scoping Filters",
        body: "By default, B2B users are created with `userType = Guest` and `showInAddressList = False`. For sister companies, mapping `userType` to constant **`Member`** removes `[Guest]` badges in Teams while preserving home-tenant authentication, and mapping `showInAddressList` to **`True`** surfaces synced colleagues in Outlook's GAL and Teams people picker. The system attribute `alternativeSecurityIds` anchors the target shadow account to the source home account and must never be removed. Equally critical is the source **scoping filter** `userType EQUALS \"Member\"`: without it, an external vendor guest added to a broad source group could be daisy-chained into the target tenant as an internal `Member`."
      },
      {
        heading: "Interactions With Conditional Access, Dynamic Groups, Exchange, and Teams",
        body: "Cross-Tenant Synchronization provisions **users and security groups** (group sync needs Microsoft Entra ID Governance or Entra Suite). It does not sync passwords, devices, contacts, Microsoft 365 groups, distribution lists or nested groups. Without group sync, to grant target-tenant applications or Microsoft 365 licenses automatically, map a marker such as `department` or `extensionAttribute1` (for example, `\"SyncFromTenantA\"`) on synced users and target them with **Dynamic User Groups** in the Target tenant. Pair Cross-Tenant Sync with **Inbound MFA Trust** (and optionally Inbound Device Trust for sister tenants) in Cross-Tenant Access Settings so users satisfy Target Conditional Access using their home-tenant MFA and Intune-compliant devices. In Exchange Online and Teams, `showInAddressList = True` makes synced members discoverable in Outlook Web within minutes and cached desktop OAB within 24 hours."
      },
      {
        heading: "Licensing, Limits, and Numbers",
        body: "Cross-Tenant Synchronization requires **Entra ID P1** (or P2) for **each user synced** in the **Source** (home) tenant; target tenants do not need additional P1 licenses solely to receive synced users, though **Multi-Tenant Organization (MTO)** capabilities in Microsoft 365 Admin Center require **Entra ID P1** (or Microsoft 365 E3/E5). Provisioning runs on a **40-minute** scheduled interval after the initial full sync. Cross-Tenant Sync supports point-to-point, hub-and-spoke, and full MTO mesh topologies, including cross-cloud synchronization between Commercial and Azure Government tenants where supported. Attribute updates (`Apply: Always`) propagate within the 40-minute cycle, and soft-deletion or disabling in the source disables the target B2B account automatically."
      },
      {
        heading: "Common Misconceptions",
        body: "A frequent misconception is that Cross-Tenant Synchronization copies everything, including distribution lists and passwords. In reality, it syncs **users and, if licensed, security groups** (created as static security groups in the target, with no nested groups); authentication always routes back to the user's home tenant. Without group sync, target group memberships are driven by Dynamic User Groups or Entitlement Management. Another misconception is that deleting a user from the scoped sync group immediately hard-deletes them in the target tenant; instead, removing a user from scope **soft-deletes** the target B2B account so access is revoked cleanly. Admins also sometimes expect `Automatically redeem invitations` on only the Target side to suppress consent prompts, whereas **both** Source Outbound and Target Inbound must have it enabled."
      },
      {
        heading: "Design Guidance: Point-to-Point vs. Hub-and-Spoke vs. MTO",
        body: "Use **Point-to-Point** or **Hub-and-Spoke** Cross-Tenant Synchronization when an acquired subsidiary only needs access to corporate HR, ERP, or shared SharePoint portals in a parent tenant. Adopt **Multi-Tenant Organization (MTO)** in the Microsoft 365 Admin Center when two or more peer subsidiaries need bidirectional Teams people search, unified GAL visibility, and shared Viva/M365 collaboration across all tenants. Always test with **Provision on demand** on a single pilot user before starting the continuous sync job, and enforce `userType EQUALS \"Member\"` in the source scoping filter from day one to prevent external vendor guests from propagating across sister tenants."
      }
    ],
    examples: [
      {
        title: "5,000-Seat Parent Holding Company Integrating a 1,200-Seat Acquisition",
        situation: "After acquiring a European subsidiary with its own Entra tenant, employees could not find each other in Outlook's GAL and IT relied on manual CSV B2B invite scripts that left terminated staff active for weeks.",
        configuration: "Topology: Bidirectional Cross-Tenant Sync + MTO\nSource Scoping: `SG-MTO-SyncUsers` with filter `userType EQUALS \"Member\"`\nMappings: `userType = Member`, `showInAddressList = True`, `displayName = Append([displayName], \" (Contoso EU)\")`, `extensionAttribute1 = \"MTO-EU\"`\nTarget Auto-Assignment: Dynamic group `(user.extensionAttribute1 -eq \"MTO-EU\")`",
        result: "All 1,200 acquired employees appeared in the parent GAL within 24 hours with zero B2B invitation emails, and leaver accounts disabled in the subsidiary were disabled in the parent tenant within 40 minutes."
      },
      {
        title: "3,000-Seat Defense Contractor Syncing Commercial Staff to Azure Government Tenant",
        situation: "Program managers in a Commercial Entra tenant needed controlled access to SharePoint and Teams in an isolated Azure Government tenant without maintaining duplicate passwords.",
        configuration: "Target (Gov): Inbound Cross-Tenant Sync = `Allowed`, Inbound MFA Trust = `On`, Auto-Redeem = `On`\nSource (Commercial): Outbound Auto-Redeem = `On`, Scoped to `SG-GovProgram-Cleared` (`userType EQUALS \"Member\"`)\nTarget Mapping: `userType = Member`, `showInAddressList = False` (restricted visibility)",
        result: "Cleared engineers accessed the Government SharePoint portal silently using home-tenant FIDO2/MFA credentials while un-cleared commercial staff remained excluded."
      },
      {
        title: "9,000-Seat Retail Group Standardizing Attribute Updates After Rebrand",
        situation: "Following a corporate rebrand, 400 employees changed department names and email domains, but legacy B2B guest objects in sister tenants retained stale display names and titles.",
        configuration: "Attribute Mapping: Set `Apply this mapping = Always` on `displayName`, `mail`, `jobTitle`, and `department`\nQuarantine Recovery: Validated 5 pilot accounts via `Provision on demand` before resuming full sync",
        result: "All 400 updated profiles propagated across three sister tenants within one 40-minute sync cycle with zero duplicate `#EXT#` objects created."
      }
    ],
    license: 'Entra ID P1 (for each synced user in Source/Home tenant)',
    minRole: 'Security Administrator + Hybrid Identity Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/CompanyRelationshipsMenuBlade/~/CrossTenantSync',
    steps: [
      {
        stepNumber: 1,
        title: 'Target Tenant: Enable Inbound Cross-Tenant Sync & Auto-Redemption',
        where: '[TARGET TENANT] Cross-tenant access settings → Organizational settings → [Source Org] → Inbound access',
        screenshots: [
          {
            src: 'screenshots/xts-diagram.png',
            caption: 'Topology choices: Point-to-Point, Hub-and-Spoke, or Full Multi-Tenant Organization (MTO) Mesh',
          },
          {
            src: 'screenshots/xts-inbound-sync.png',
            caption: 'Target Tenant: Enabling Inbound Cross-tenant sync ("Allow users sync into this tenant")',
          },
        ],
        clicks: [
          '**Add Source Tenant Override:** In the **Target** tenant, add the Source Tenant GUID under `Cross-tenant access settings → Organizational settings` and open `Inbound access`.',
          '**Enable Silent Redemption & MFA:** Under `Trust settings`, check `Trust multifactor authentication` and `Automatically redeem invitations with the tenant`.',
          '**Permit Inbound User Push:** Under the `Cross-tenant sync` tab, check `Allow users sync into this tenant` and click `Save`.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Source Tenant: Enable Outbound Auto-Redemption & Sync Job',
        where: '[SOURCE TENANT] Cross-tenant synchronization → Configurations → + New configuration',
        screenshots: [
          {
            src: 'screenshots/xts-auto-redemption.png',
            caption: 'Checking "Automatically redeem invitations" on BOTH Source Outbound & Target Inbound to suppress consent popups',
          },
          {
            src: 'screenshots/xts-outbound-config.png',
            caption: 'Creating Outbound Sync Configuration & validating Target Tenant GUID connection',
          },
        ],
        clicks: [
          '**Match Outbound Auto-Redemption:** In the **Source** tenant, open `Cross-tenant access settings → [Target Org] → Outbound access → Trust settings` and check `Automatically redeem invitations` (must be ticked on **both** tenants to suppress redemption prompts).',
          '**Test Target Connection:** Navigate to `Cross-tenant synchronization → Configurations → + New configuration → Provisioning`, enter the Target `Tenant ID`, and click `Test Connection`.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Map userType = Member, GAL Visibility (showInAddressList) & Scope',
        where: '[SOURCE TENANT] Configuration → Users and groups & Mappings → Provision on demand',
        screenshots: [
          {
            src: 'screenshots/xts-attr-member.png',
            caption: 'Setting constant userType = Member & showInAddressList = True so sister-company staff appear in Exchange GAL & Teams',
          },
          {
            src: 'screenshots/xts-job-start.png',
            caption: 'Testing 1 user On-Demand before starting continuous 40-minute background synchronization',
          },
        ],
        clicks: [
          '**Scope Dedicated Sync Group:** Assign only `SG-CrossTenantSync-To-TenantB` under `Users and groups`, and add scoping filter `userType EQUALS "Member"`.',
          '**Promote Sister Staff to `Member` & GAL:** In `Mappings`, set constant `userType` = `Member` and `showInAddressList` = `True` so sister-company colleagues appear in Outlook\'s Global Address List without `[Guest]` badges.',
          '**Optional Full MTO Mesh:** For >= 2 subsidiaries needing unified Teams People Search, configure `M365 Admin Center → Settings → Org settings → Multi-tenant collaboration` (orchestrates MTO + Cross-Tenant Sync together).',
        ],
        fieldTable: {
          title: 'Critical Cross-Tenant Sync Attribute Mapping Reference',
          headers: ['Target Attribute', 'Recommended Mapping', 'Operational Impact'],
          rows: [
            ['`userType`', 'Constant: `Member` (M&A / Sister Co) or `Guest`', '`Member` removes `[Guest]` UX friction while retaining home-tenant B2B authentication'],
            ['`showInAddressList`', 'Constant: `True`', 'Makes synced B2B accounts visible in Target Tenant\'s Exchange Global Address List (GAL)'],
            ['`displayName`', '`Append([displayName], " (Contoso UK)")`', 'Distinguishes subsidiary affiliation clearly in Teams and Outlook People Picker'],
            ['`alternativeSecurityIds`', 'Default System Mapping (**Never delete.**)', 'Cryptographic B2B NetID anchor linking Target shadow user to Source home account'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'M&A Acquisitions, Holding Companies & Commercial-to-Gov Cloud Splits',
          text: 'Replaces brittle PowerShell B2B invite scripts and custom MIM connectors across sister Entra tenants (including cross-cloud Commercial <-> Azure Government sync).',
        },
      ],
      exclusions: [
        {
          tag: 'PREVENT GUEST DAISY-CHAINS',
          color: 'rose',
          item: 'Mandatory Source Scoping Filter: `userType EQUALS "Member"`',
          note: 'Without `userType EQUALS "Member"`, an external 3rd-party vendor Guest added to a broad group in Tenant A could cascade onward into Tenant B as an internal `Member`.',
        },
      ],
      nuances: [
        {
          title: 'Groups, Devices & Passwords Never Sync—Use Extension Attributes + Dynamic Groups',
          body: 'Cross-Tenant Sync provisions users, and security groups if you have ID Governance or Entra Suite. Without group sync, to auto-assign Target Tenant apps or licenses, map `department` or `extensionAttribute1` = `"SyncFromTenantA"` on synced users, then build **Dynamic User Groups** in the Target Tenant matching `(user.extensionAttribute1 -eq "SyncFromTenantA")`.',
        },
        {
          title: 'Keep Apply this mapping = Always on mail and displayName',
          body: 'While the B2B `#EXT#` UPN is set at creation, setting `mail`, `displayName`, `jobTitle`, and `department` to `Apply: Always` ensures marriage/rebrand updates propagate cleanly into Target Tenant\'s GAL within 40 minutes.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Synced sister-company users are missing from Target Tenant\'s Outlook Address Book (GAL)',
        cause: 'B2B invited users default to `HiddenFromAddressListsEnabled = $true` unless `showInAddressList` is explicitly mapped to `True`.',
        fix: 'Map Constant `"True"` → `showInAddressList` and test with `Provision on demand` (instant in OWA/Teams; up to 24h for cached Outlook desktop OAB).',
        verify: 'Run `Get-MgUser -UserId <SyncedUserId> -Property ShowInAddressList` in the Target tenant and confirm `ShowInAddressList : True` and visibility in Outlook Web.',
      },
      {
        issue: "Synced users still see an interactive 'Review permissions / Accept invitation' consent prompt on first login",
        cause: "`Automatically redeem invitations with the tenant` is enabled on only one side instead of both Source Outbound and Target Inbound.",
        fix: "Verify `AutomaticUserConsentSettings.InboundAllowed = $true` in the Target tenant and `OutboundAllowed = $true` in the Source tenant for the partner Tenant ID.",
        verify: "Check `Get-MgPolicyCrossTenantAccessPolicyPartner` in both tenants and confirm a newly synced test user opens a Target app with zero consent prompts.",
      },
      {
        issue: "`Test Connection` in Source Cross-Tenant Sync fails with `Authorization_RequestDenied` or `Tenant not allowed`",
        cause: "The Target tenant has not checked `Allow users sync into this tenant` under `Inbound access → Cross-tenant sync` for the Source Tenant ID.",
        fix: "In the Target tenant, open `Cross-tenant access settings → Organizational settings → [Source Org] → Inbound access → Cross-tenant sync`, check `Allow users sync into this tenant`, and save.",
        verify: "Click `Test Connection` in the Source sync configuration and confirm the connection test succeeds.",
      },
      {
        issue: "External 3rd-party vendor `#EXT#` guests from Tenant A appeared inside Tenant B as `Member` users",
        cause: "The Source sync scoping filter omitted `userType EQUALS \"Member\"`, allowing existing guests in a broad source group to be synced onward.",
        fix: "Add a Source Object Scope filter `userType EQUALS \"Member\"` in the Source sync configuration and remove the unintended vendor objects from Target.",
        verify: "Run `Provision on demand` against a vendor `#EXT#` account in Source and confirm it reports `Skipped` due to scoping filter.",
      },
      {
        issue: "User deleted or removed from `SG-CrossTenantSync` in Source still shows up in Target `Users → All users`",
        cause: "Cross-Tenant Sync soft-deletes (disables) out-of-scope users in the Target tenant rather than immediately hard-deleting them.",
        fix: "Confirm `AccountEnabled` is `False` on the Target B2B user; allow standard Entra soft-delete/lifecycle cleanup or delete manually if immediate purge is required.",
        verify: "Check `AADProvisioningLogs` in Source for `Action == \"Disable\"` with `ResultType == \"Success\"` and confirm `AccountEnabled : False` in Target.",
      },
      {
        issue: "Synced user in Target tenant cannot access a Target app even though they are a member of the source sync group",
        cause: "The user has not been placed into the Target app's assigned group, because group sync is not set up (it needs ID Governance or Entra Suite) or the group is not in sync scope.",
        fix: "Either add the security group to the sync scope (with group sync licensed and the scope set to Sync only assigned users and groups), or map an identifier such as `extensionAttribute1` in the sync job and configure a **Dynamic User Group** in the Target tenant assigned to the application.",
        verify: "Confirm the user appears as a member of the Target Dynamic User Group and succeeds in `SigninLogs` for that Target app.",
      },
      {
        issue: "Provisioning job enters `Quarantine` state with `Entitlement` or `B2B` errors",
        cause: "Repeated failures such as missing `Entra ID P1` licenses in Source, invalid `mail` attributes, or revoked Target inbound sync permission triggered auto-quarantine.",
        fix: "Inspect `Provisioning logs` in Source for the exact failure code, resolve the attribute or permission gap, and click `Restart provisioning`.",
        verify: "Confirm `Provisioning` status returns to `Healthy` and `AADProvisioningLogs` records `Success` on the next 40-minute cycle.",
      },
    ],
    diagnosticKql: `AADProvisioningLogs
| where TimeGenerated > ago(7d)
| where Action in ("Create", "Update", "Disable", "Delete")
| project TimeGenerated, Action, ResultType, SourceIdentity, TargetIdentity, Description
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "User.Read.All" -NoWelcome
# Run in TARGET Tenant: Summarize Cross-Tenant B2B Members vs External Vendor Guests & GAL Visibility
Get-MgUser -Filter "creationType eq 'Invitation'" -Property DisplayName,Mail,UserType,ExternalUserState,ShowInAddressList -All |
  Group-Object UserType, ShowInAddressList | Select-Object Name, Count`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.CrossTenantAccess" -NoWelcome
# Run in SOURCE Tenant: Enable Outbound Automatic Redemption toward Target Subsidiary Tenant
New-MgPolicyCrossTenantAccessPolicyPartner -BodyParameter @{
    TenantId = "<TARGET-SUBSIDIARY-TENANT-GUID>"
    AutomaticUserConsentSettings = @{ OutboundAllowed = $true }
}`,
  },

  {
    id: 'EXT-04',
    domainId: 'external-b2b',
    scenarioTag: '4. Stale Guest Cleanup & Access Reviews',
    title: 'Guest Lifecycle Hygiene: Pending Invite Cleanup & Guest Access Reviews',
    subtitle: 'Purge unaccepted 60-day pending invites, expire inactive B2B vendors & enforce sponsor accountability',
    oneLiner:
      'Purges unaccepted 60-day `PendingAcceptance` invites and enforces quarterly group-owner Access Reviews that auto-remove inactive external guests.',
    theory: [
      {
        heading: "What Guest Lifecycle Hygiene Is and the Problem It Solve",
        body: "External B2B collaboration solves short-term project access, but without automated expiration it creates long-term identity sprawl. Vendors finish engagements, contractors change employers, and invited partners ignore redemption emails—leaving hundreds of dormant `#EXT#` accounts and unaccepted `PendingAcceptance` invitations in the directory. Even if a project manager removes a guest from a Microsoft Team, the `#EXT#` user object remains enabled in Entra ID and can still access direct-shared SharePoint files, OneDrive links, or enterprise apps scoped to `All users`. **Guest Lifecycle Hygiene** combines periodic cleanup of stale unaccepted invites with recurring **Entra Access Reviews** configured to block and delete denied guests."
      },
      {
        heading: "How Pending Invite Cleanup and Auto-Applied Access Reviews Work Under the Hood",
        body: "Every B2B invitation creates a user object with `userType = Guest` and `externalUserState = PendingAcceptance` until the recipient redeems the link, at which point `externalUserState` transitions to `Accepted`. Because Microsoft does not automatically expire unredeemed B2B invitations after 60 days, a scheduled Graph PowerShell job or Logic App queries `externalUserState eq 'PendingAcceptance'` and removes objects whose `createdDateTime` exceeds the SLA. For accepted guests, **Entra ID Access Reviews** targeting `All Microsoft 365 groups with guest users` automatically enroll every current and future Team, and at review close `Auto apply results to resource` removes denied guests from those groups. The option to **block denied guests from signing in for 30 days, then delete them from the tenant** is only offered when the review uses **Select Teams + groups** with scope **Guest users only**, not for the All Microsoft 365 groups option."
      },
      {
        heading: "Key Concepts: Sponsors, Decision Helpers, and Soft-Block Quarantine",
        body: "When an employee invites a guest through modern B2B flows, Entra stamps the inviter into the guest's `Sponsors` property, establishing clear ownership for audit and escalation. Inside Access Reviews, **Decision helpers** surface `No sign-in within 30 days` recommendations so reviewers quickly spot inactive vendors without manually checking logs. Setting `If reviewers don't respond` to `Remove access` (or `Take recommendations`) prevents inactive group owners from leaving guest access open indefinitely. Choosing the **30-day block before permanent deletion** option acts as a recoverable soft-block quarantine: the guest cannot obtain tokens during those 30 days, yet an admin can re-enable the account without recreating app assignments if a project is extended."
      },
      {
        heading: "Interactions With SharePoint Expiration, Entitlement Management, and MTO",
        body: "Entra Access Reviews and **SharePoint Online guest expiration** solve different layers and should be paired. SharePoint's built-in guest expiration (for example, 90 days) only expires ad-hoc file and folder sharing links and does **not** remove guests from Microsoft 365 Groups or Teams. Conversely, Entra Access Reviews govern group, Team, and application memberships. If your organization uses **Cross-Tenant Synchronization (EXT-03)** with `userType = Member` for sister-company staff, scoping Access Reviews to `Guest users only` (`userType == Guest`) automatically spares internal M&A colleagues while still reviewing external vendors. For structured partner onboarding, **Entitlement Management** Access Packages enforce fixed expiration dates and sponsor approvals from day one."
      },
      {
        heading: "Licensing, Limits, and Numbers",
        body: "Automated **Access Reviews** for guests across Microsoft 365 Groups, Teams, and applications require **Entra ID P2** (or **Entra ID Governance**) for each user participating as a reviewer or reviewed guest—Wait: Microsoft licensing requires **Entra ID P2** (or Governance) for the tenant's reviewed guest population/MAU governance tier or P2 coverage for internal reviewers. Reading `SignInActivity` via Microsoft Graph requires **Entra ID P1** or **P2** and the `AuditLog.Read.All` permission. The Access Review `Block user from signing-in for 30 days, then remove user from the tenant` action enforces a **30-day** soft-block window before hard deletion. A common enterprise SLA is **60 days** for purging unaccepted `PendingAcceptance` invites and **90 days** (quarterly) for recurring Guest Access Reviews."
      },
      {
        heading: "Common Misconceptions",
        body: "A widespread misconception is that removing a guest from a Microsoft Team revokes all their access in the tenant. In reality, removing them from the Team leaves their `#EXT#` account enabled in Entra ID, preserving access to direct-shared OneDrive files and any app assigned to `All users`. Another misconception is that `If reviewers don't respond = No change` is a safe default; in practice, busy Team owners ignore review emails, turning quarterly reviews into ineffective notifications. Finally, some admins assume SharePoint's site-level guest expiration removes `#EXT#` directory accounts, whereas it only revokes SharePoint site sharing permissions and leaves the Entra guest object intact."
      },
      {
        heading: "Design Guidance: Selecting Review Scope, Fallback Reviewers, and Actions",
        body: "Create a single tenant-wide recurring Access Review scoped to **All Microsoft 365 groups with guest users** and **Guest users only** so newly created Teams are enrolled automatically without manual admin upkeep. Always assign **Group owners** as primary reviewers and an **IAM Governance** security group or distribution list as **Fallback reviewers** in case a Team owner has left the company. Enable **Auto apply results to resource**, set **If reviewers don't respond** to `Remove access`, and choose **Block user from signing-in for 30 days, then remove user from the tenant** for guests denied across all groups. Pair this with a monthly scheduled cleanup of `PendingAcceptance` invites older than 60 days."
      }
    ],
    examples: [
      {
        title: "7,500-Seat Insurance Carrier Purging 1,400 Dormant Vendor Accounts",
        situation: "An audit revealed 2,900 `#EXT#` guest accounts in Entra ID, including 620 unredeemed `PendingAcceptance` invites over a year old and 800 guests with zero sign-ins in 6 months.",
        configuration: "Scheduled Graph Automation: Monthly purge of `externalUserState eq 'PendingAcceptance'` older than `60 days`\nAccess Review: Quarterly review of `All Microsoft 365 groups with guest users`, `Guest users only`\nReviewers: `Group owners` + Fallback `SG-IAM-Governance`\nOn Denial / No Response: `Remove access` + `Block sign-in 30d, then remove from tenant`",
        result: "1,420 stale guest objects were safely quarantined and removed over two quarters, cutting total external `#EXT#` directory footprint by 49% with only 4 contractor re-enablement requests during the 30-day block window."
      },
      {
        title: "2,800-Seat Architecture Firm Pairing SharePoint 90-Day Expiration With Entra Reviews",
        situation: "Project architects shared individual SharePoint folders with subcontractors and also added them to project Teams; SharePoint's 90-day expiration removed file links, but Teams guests stayed active for years.",
        configuration: "SharePoint Admin Center: `Guest access to a site or OneDrive expires automatically after 90 days`\nEntra Access Review: Quarterly `All Microsoft 365 groups with guest users`, `No sign-in within 30 days` helper enabled, `Auto apply = Yes`",
        result: "Both ad-hoc SharePoint links and persistent Teams guest memberships were governed under a unified 90-day recertification cycle, eliminating orphaned subcontractor access after project handoff."
      },
      {
        title: "5,000-Seat Multi-Tenant Holding Group Protecting Synced Sister Staff During Vendor Reviews",
        situation: "After deploying Cross-Tenant Sync (`EXT-03`) for a subsidiary, the security team worried quarterly guest cleanup reviews would accidentally remove sister-company employees.",
        configuration: "Cross-Tenant Sync (`EXT-03`): Mapped sister-company employees to `userType = Member`\nAccess Review: Scoped strictly to `Guest users only` (`userType == Guest`)\nAction on Denied: `Block sign-in 30d, then remove from tenant`",
        result: "Zero sister-company `Member` accounts were ever flagged by the quarterly vendor review, while 310 inactive external vendor `#EXT#` accounts were removed cleanly."
      }
    ],
    license: 'Entra ID P2 / Entra ID Governance',
    minRole: 'Identity Governance Administrator / User Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ERM/AccessReviewsBlade',
    steps: [
      {
        stepNumber: 1,
        title: 'Track Sponsors & Purge Abandoned PendingAcceptance Invites > 60 Days',
        where: 'Users → All users → Filter: `User type == Guest` & `Invitation accepted == No`',
        screenshots: [
          {
            src: 'screenshots/orig-access_rev-1.png',
            caption: 'Identity Governance dashboard: Tracking guest sprawl & unreviewed external identities',
          },
        ],
        clicks: [
          '**Verify Guest `Sponsors` Attribute:** Entra automatically stamps the inviting user into the `Sponsors` property on modern B2B invitations—keep `Sponsors` populated when bulk-inviting via Graph.',
          '**Purge Unredeemed Invites (`> 60d`):** Delete `ExternalUserState == "PendingAcceptance"` objects older than 60 days so dormant invitation links sitting in old email threads cannot be redeemed months later.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Deploy Automated Quarterly Guest Access Review Across All M365 Groups & Teams',
        where: 'Identity governance → Access reviews → + New access review → Teams + Groups',
        screenshots: [
          {
            src: 'screenshots/orig-access_rev-3.png',
            caption: 'Scoping an automated Access Review strictly to "Guest users only" across all M365 Groups & Teams',
          },
        ],
        clicks: [
          '**Scope Dynamic Future Teams:** Select `Teams + Groups → All Microsoft 365 groups with guest users` (automatically enrolls newly created Teams) and set `Users to review` = `Guest users only`.',
          '**Assign Owners + Fallback:** Set `Reviewers` = `Group owners`, configure your IAM Governance group as `Fallback reviewers`, and enable `No sign-in within 30 days` decision helpers.',
          '**Enforce Full Tenant Eviction on Denial:** Enable `Auto apply results to resource`, set `If reviewers don\'t respond` = `Remove access`, and choose **`Block user from signing-in for 30 days, then remove user from the tenant`**.',
        ],
        fieldTable: {
          title: 'Guest Lifecycle & Quarterly Access Review Configuration Matrix',
          headers: ['Governance Setting', 'Recommended Enterprise Value', 'Why It Prevents Orphaned Access'],
          rows: [
            ['`Review scope`', '`All Microsoft 365 groups with guest users`', 'Dynamically covers every current and future M365 Group / Team containing guests'],
            ['`User scope`', '`Guest users only` (`userType == Guest`)', 'Spares internal employees and Cross-Tenant Synced sister-company `Member` accounts'],
            ['`Reviewers` + `Fallback`', '`Group owners` + IAM Governance Fallback DL', 'Prevents stalled reviews when an original Team owner leaves the company'],
            ['`If reviewers don\'t respond`', '`Remove access` (or `Take recommendations`)', 'Eliminates rubber-stamp expiry gaps when inactive Team owners ignore emails'],
            ['`Action on denied guest`', '`Block sign-in 30d, then remove from tenant`', 'Deletes the `#EXT#` directory object so direct-shared OneDrive/App links also die'],
            ['Unredeemed `PendingAcceptance` SLA', 'Auto-purge after **60 days** via scheduled script', 'Invalidates stale invitation redemption URLs sitting in external inboxes'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Eliminate Orphaned `#EXT#` Accounts After Project Completion',
          text: 'Removing a guest from one Microsoft Team alone leaves their `#EXT#` directory account active—retaining access to direct-shared SharePoint/OneDrive links unless denied guests are blocked and purged from the tenant.',
        },
      ],
      exclusions: [
        {
          tag: 'MTO SISTER-TENANT SAFETY',
          color: 'emerald',
          item: 'Cross-Tenant Synced `Member` Users Are Automatically Protected',
          note: 'Because `EXT-03` maps sister-company synced users to `userType = Member`, scoping vendor Access Reviews to `Guest users only` (`userType == Guest`) cleanly spares internal M&A colleagues.',
        },
      ],
      nuances: [
        {
          title: 'SharePoint Site Guest Expiration vs. Entra Access Reviews (Use Both)',
          body: 'SharePoint Admin Center\'s `Guest access to a site or OneDrive will expire automatically after X days` (`90d`) **only** expires ad-hoc folder/file shares—it does **not** expire Microsoft 365 Group or Teams memberships. Pair SharePoint 90-day ad-hoc link expiration with Entra Quarterly Guest Access Reviews.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Denied external contractor needs urgent re-activation 10 days after Access Review closed',
        cause: 'Account is in the 30-day soft-block quarantine stage (`AccountEnabled = $false`) prior to permanent directory deletion.',
        fix: 'Open `Users → [Guest] → Edit properties`, check `Account enabled`, save, and re-add them to the approved Team or Access Package.',
        verify: 'Confirm `AccountEnabled : True` via `Get-MgUser -UserId <GuestId> -Property AccountEnabled` and verify the contractor signs in with `ResultType == 0` in `SigninLogs`.',
      },
      {
        issue: "Access Review completed, yet denied guests were never removed from the Team or blocked",
        cause: "`Auto apply results to resource` was left unchecked during Access Review creation, leaving results in a pending manual-apply state.",
        fix: "Open the completed review in `Identity governance → Access reviews`, click `Apply` manually for the current instance, and edit the recurring series to set `Auto apply results to resource = Enable`.",
        verify: "Check the review's `Audit` / `Results` blade to confirm status shows `Applied` and verify the denied guest no longer appears in the Team's membership.",
      },
      {
        issue: "Quarterly Access Review stalls with zero responses on an active Team",
        cause: "The original Team owner left the organization or is an inactive account, and no `Fallback reviewers` were configured.",
        fix: "Add your IAM Governance group under `Fallback reviewers` in the Access Review definition and set `If reviewers don't respond = Remove access`.",
        verify: "Inspect `Reviewers` on the active review instance to confirm fallback reviewers receive notifications and auto-removal executes at the review end date.",
      },
      {
        issue: "Graph PowerShell query for `SignInActivity` returns empty values or `Authorization_RequestDenied`",
        cause: "The session lacks `AuditLog.Read.All` scope or the tenant does not hold `Entra ID P1/P2` licensing required to read `signInActivity`.",
        fix: "Verify Entra ID P1/P2 licensing and reconnect with `Connect-MgGraph -Scopes \"User.Read.All\", \"AuditLog.Read.All\"`.",
        verify: "Run `Get-MgUser -Top 5 -Property DisplayName,SignInActivity` and confirm `LastSuccessfulSignInDateTime` populates for recently active users.",
      },
      {
        issue: "Guest removed from a Microsoft Team still accesses confidential OneDrive files shared directly with them",
        cause: "The Access Review only removed the guest from the M365 Group (`Remove access` from resource) without blocking and deleting the `#EXT#` tenant object.",
        fix: "Set the Access Review's `Action to apply on denied guest users` to `Block user from signing-in for 30 days, then remove user from the tenant`.",
        verify: "Confirm the denied guest's `AccountEnabled` flips to `False` and subsequent access attempts to the direct OneDrive link fail with `AADSTS50057`.",
      },
      {
        issue: "Bulk-invited guests have an empty `Sponsors` attribute, making ownership tracking impossible",
        cause: "Legacy PowerShell or Graph `/invitations` scripts did not populate the `invitedUserSponsors` or `Sponsors` relationship during creation.",
        fix: "Update invitation automation to pass the business requester in `Sponsors`, and use `New-MgUserSponsorByRef` to backfill sponsors for existing high-privilege guests.",
        verify: "Run `Get-MgUserSponsor -UserId <GuestId>` and confirm the responsible internal employee object returns.",
      },
      {
        issue: "External partner clicks an old email invitation link from 4 months ago and gains unexpected tenant access",
        cause: "Unaccepted `PendingAcceptance` B2B invitations do not expire automatically unless purged on a schedule.",
        fix: "Run the `EXT-04` scheduled cleanup script to delete `externalUserState eq 'PendingAcceptance'` objects older than 60 days.",
        verify: "Re-run the `PendingAcceptance` diagnostic query and confirm zero unredeemed guest objects have `CreatedDateTime` older than 60 days.",
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(90d)
| where UserType == "Guest"
| summarize LastLogin=max(TimeGenerated), LoginCount=count() by UserPrincipalName, HomeTenantId
| order by LastLogin asc`,
    diagnosticPs: `Connect-MgGraph -Scopes "User.Read.All", "AuditLog.Read.All" -NoWelcome
# Export Stale B2B Guests: (A) Unredeemed Invite > 60d OR (B) Zero Successful Sign-Ins in 90+ Days
$InviteCutoff = (Get-Date).AddDays(-60)
$SignInCutoff = (Get-Date).AddDays(-90)
Get-MgUser -Filter "userType eq 'Guest'" -Property Id,DisplayName,Mail,UserPrincipalName,CreatedDateTime,ExternalUserState,AccountEnabled,SignInActivity -All |
  Where-Object {
      ($_.ExternalUserState -eq "PendingAcceptance" -and $_.CreatedDateTime -lt $InviteCutoff) -or
      ($_.SignInActivity.LastSuccessfulSignInDateTime -and $_.SignInActivity.LastSuccessfulSignInDateTime -lt $SignInCutoff)
  } | Select-Object DisplayName, Mail, ExternalUserState, CreatedDateTime,
        @{N='LastSuccessSignIn';E={$_.SignInActivity.LastSuccessfulSignInDateTime}} |
  Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "User.ReadWrite.All" -NoWelcome
# Preview & Purge Abandoned "PendingAcceptance" B2B Invites Older Than 60 Days
$Cutoff = (Get-Date).AddDays(-60)
$Abandoned = Get-MgUser -Filter "userType eq 'Guest' and externalUserState eq 'PendingAcceptance'" -Property Id,Mail,CreatedDateTime -All |
    Where-Object { $_.CreatedDateTime -lt $Cutoff }
Write-Host "Found $($Abandoned.Count) unredeemed guest invites > 60 days old (Uncomment Remove-MgUser after review)" -ForegroundColor Yellow
# foreach ($G in $Abandoned) { Remove-MgUser -UserId $G.Id }`,
  },
];
