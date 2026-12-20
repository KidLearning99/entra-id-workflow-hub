export const EXPANSION_IDENTITY_WORKFLOWS = [
  {
    id: 'EXT-05',
    domainId: 'external-b2b',
    scenarioTag: '5. Multi-Tenant Organization (MTO)',
    title: 'Multi-Tenant Organization (MTO) Lifecycle: Tenant Join/Leave, Unified Teams Search & Cross-Tenant Licensing',
    subtitle: 'Unite M&A and subsidiary Entra tenants with automated B2B member provisioning, unified Teams collaboration, and clean divestiture',
    oneLiner:
      'Links multiple corporate Entra tenants into a governed MTO with automated B2B member sync, unified Teams search, and cross-tenant license control.',
    theory: [
      {
        heading: 'What a Multi-Tenant Organization Is and the Problem It Solves',
        body: 'Large enterprises frequently operate multiple Microsoft Entra tenants due to mergers, acquisitions, regional data residency mandates, or holding-company structures. Without a unified collaboration layer, employees across sister tenants face fragmented Global Address Lists, manual B2B guest invitations, repeated consent prompts, and broken Microsoft Teams chat and meeting discovery. A **Multi-Tenant Organization (MTO)** groups two or more corporate Entra tenants under a shared trust boundary. It automates cross-tenant user synchronization, promotes synced external users to `userType: Member` with `showInAddressList: true`, and unlocks native multi-tenant people search and Teams tenant switching so employees collaborate as one enterprise without forcing an immediate tenant-to-tenant migration.',
      },
      {
        heading: 'How MTO Provisioning, Cross-Tenant Access, and Unified Search Work Under the Hood',
        body: 'Under the hood, MTO orchestrates three existing Entra primitives through the Microsoft Graph `/tenantRelationships/multiTenantOrganization` API and the Microsoft 365 Admin Center. First, joining an MTO automatically writes bidirectional **Cross-Tenant Access Settings (XTAP)** templates for each member tenant, enabling automatic invitation redemption (`automaticUserConsentSettings`), inbound MFA trust, and optional device compliance trust. Second, MTO provisions **Cross-Tenant Synchronization** jobs using Entra\'s SCIM-style provisioning engine on a 40-minute incremental cycle, stamping `userType = Member` and `showInAddressList = true` so Exchange Online and Teams index those accounts in the unified people-search graph. Third, the new Microsoft Teams desktop and web clients read MTO membership metadata to render real-time cross-tenant notifications and instant tenant switching.',
      },
      {
        heading: 'Key Concepts: Owner vs. Member Tenants, Join Requests, and B2B Member Semantics',
        body: 'Every MTO starts with an **Owner tenant** that creates the organization object and invites **Member tenants** by Tenant ID; once joined, additional tenants can be promoted to Owner to avoid single-tenant governance bottlenecks. A tenant\'s MTO lifecycle transitions through `pending`, `active`, and `removed` states during join and leave operations. Unlike standard B2B guests (`userType: Guest`), MTO-synced accounts are external B2B **members** (`userType: Member`, `creationType: Invitation`, UPN containing `#EXT#`). Because they are Members rather than Guests, they inherit standard member directory visibility and Exchange GAL presence while still authenticating against their home tenant\'s identity provider, password, and MFA policies.',
      },
      {
        heading: 'Interactions With Conditional Access, Teams, SharePoint, and Cross-Tenant Licensing',
        body: 'Because MTO users authenticate as `B2B collaboration member` principals, **Conditional Access** policies targeting `All users` or `External users → B2B collaboration member` apply immediately in resource tenants. Enabling inbound MFA and compliant-device trust in the MTO XTAP template prevents double MFA prompts while preserving Zero Trust enforcement. For licensing, **Microsoft Teams** and **SharePoint Online** access across MTO tenants relies on the user\'s **home tenant** Microsoft 365 license for basic cross-tenant chat, meetings, and shared files; however, advanced features such as **Microsoft 365 Copilot**, Viva Engage, or resource-tenant-specific Power BI Pro workspaces require appropriate license assignment or cross-tenant license eligibility checks. External users synced via MTO do not consume a duplicate full Microsoft 365 E3/E5 seat in every target tenant simply to appear in search or join Teams chats.',
      },
      {
        heading: 'Licensing, Limits, and Operational Boundaries',
        body: 'MTO requires **Microsoft Entra ID P1** (or P2 / Microsoft 365 E3/E5) for every user synchronized across tenants, because Cross-Tenant Synchronization is a P1 capability. Each MTO supports up to **100 member tenants** per organization, and a single Entra tenant can belong to only **one** MTO at a time. Cross-Tenant Synchronization runs on an approximately **40-minute** incremental schedule after initial sync completes, and Exchange Online / Teams people-search propagation can take up to **24 hours** after the external member object is created. MTO supports commercial cloud tenants; cross-cloud MTO spanning Commercial and Government clouds (GCC High / DoD) is not supported.',
      },
      {
        heading: 'Design Guidance: Hub-and-Spoke Sync, Scoped Groups, and Divestiture Planning',
        body: 'Avoid syncing `All users` blindly in a full-mesh topology across large subsidiaries, which bloats every tenant\'s Global Address List with service accounts, contractors, and shared mailboxes. Instead, scope each outbound Cross-Tenant Sync job to a dedicated dynamic security group (for example, `SG-MTO-Sync-ActiveEmployees`) filtered on `accountEnabled -eq true` and `userType -eq "Member"`. For M&A integrations where a subsidiary may later be divested, document an explicit **Leave MTO** runbook: stop outbound sync jobs first, disable automatic redemption in XTAP, leave the MTO in the Microsoft 365 Admin Center, and then run a cleanup script to soft-delete or convert orphaned `#EXT#` member accounts in each remaining tenant.',
      },
    ],
    examples: [
      {
        title: 'Post-Acquisition Integration of Two 6,000-Seat Manufacturing Tenants',
        situation: 'A manufacturing group acquired a European subsidiary running its own Microsoft 365 tenant and needed unified Teams chat, calendar free/busy visibility, and people search within two weeks while legal entity consolidation remained 18 months away.',
        configuration: 'MTO Owner Tenant: `contoso-hq.onmicrosoft.com`\nMTO Member Tenant: `eurofab-sub.onmicrosoft.com`\nXTAP Template: `AutoRedemption = Enabled`, `TrustMFA = Enabled`, `TrustCompliantDevice = Enabled`\nSync Scope: `SG-MTO-Sync-Employees` (dynamic group excluding shared mailboxes and contractors)\nAttribute Mapping: `userType = "Member"`, `showInAddressList = True`',
        result: 'All 12,000 combined employees appeared in Teams people search and Outlook GAL within 24 hours, with zero double-MFA prompts and no forced tenant migration.',
      },
      {
        title: 'Four-Tenant Financial Holding Company Avoiding Service-Account Sprawl',
        situation: 'A holding company with four regulated banking subsidiaries needed executives and risk teams to collaborate across tenants without exposing 2,200 local service accounts and external vendors in every subsidiary\'s directory.',
        configuration: 'MTO Topology: 4 tenants (1 Owner + 3 Members)\nOutbound Sync Filter: `Assigned users and groups` → `SG-MTO-EligibleStaff`\nSource Attribute Filter: `department -ne "ServiceAccounts"` and `userType -eq "Member"`\nConditional Access (all 4 tenants): Target `B2B collaboration member` → Grant `Require MFA` + `Require compliant device`',
        result: 'Only 1,850 vetted staff synced across the four directories; service accounts remained isolated, and cross-tenant access satisfied internal audit controls.',
      },
      {
        title: 'Clean Divestiture of a Business Unit Leaving a 5-Tenant MTO',
        situation: 'A media conglomerate sold one of its five business units and needed to sever cross-tenant synchronization, unified Teams search, and B2B member access on the legal close date without impacting the four retained tenants.',
        configuration: 'Step 1 (T-24h): Pause outbound Cross-Tenant Sync jobs to/from `divested-bu.onmicrosoft.com`\nStep 2 (T-0): Remove `divested-bu` via `Remove-MgBetaTenantRelationshipMultiTenantOrganizationTenant`\nStep 3 (T+1h): Disable `Inbound/Outbound Auto-Redemption` and `Device Trust` in XTAP\nStep 4 (T+2h): Soft-delete orphaned `#EXT#` users from `divested-bu` in the 4 retained tenants',
        result: 'Cross-tenant token issuance and Teams search visibility terminated cleanly on close day with zero disruption to the remaining four MTO tenants.',
      },
    ],
    license: 'Entra ID P1 / M365 E3 (per synced user)',
    minRole: 'Global Administrator (MTO creation) / Security Administrator (XTAP)',
    portalUrl: 'https://admin.microsoft.com/#/multitenantorganization',
    steps: [
      {
        stepNumber: 1,
        title: 'Create the Multi-Tenant Organization & Join Member Tenants',
        where: 'Microsoft 365 Admin Center → Settings → Org settings → Multitenant organization (or Entra Graph API)',
        screenshots: [
          {
            src: 'screenshots/xts-diagram.png',
            caption: 'Cross-tenant synchronization topology underlying a Multi-Tenant Organization',
          },
          {
            src: 'screenshots/ext-xtap-add-org.png',
            caption: 'Adding partner Tenant IDs into Cross-Tenant Access organizational settings',
          },
        ],
        clicks: [
          '**Create MTO in Owner Tenant:** Open `Microsoft 365 Admin Center → Settings → Org settings → Multitenant organization` and select `Get started` to name the MTO.',
          '**Add Member Tenants:** Enter each subsidiary\'s `Tenant ID` (GUID) and choose whether the tenant joins as `Member` or `Owner`.',
          '**Accept Join Request in Member Tenant:** Sign in to each invited tenant as a Global Administrator, open the `Multitenant organization` blade, and approve the pending join request.',
          '**Verify Active State:** Confirm every tenant transitions from `pending` to `active` before starting user synchronization.',
        ],
        fieldTable: {
          title: 'MTO Tenant Roles & Lifecycle States',
          headers: ['Property / Role', 'Allowed Values', 'Operational Impact'],
          rows: [
            ['Tenant Role', '`owner` / `member`', 'Owners can add or remove tenants and update MTO metadata; Members can sync users and initiate self-leave.'],
            ['Tenant State', '`pending` → `active` → `removed`', 'Sync templates and Teams unified search activate only after state reaches `active`.'],
            ['Max Tenants per MTO', 'Up to `100` tenants', 'Each Entra tenant can participate in only one MTO at any given time.'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Configure Cross-Tenant Access Templates & Auto-Redemption',
        where: 'Entra Admin Center → External Identities → Cross-tenant access settings → Organizational settings',
        screenshots: [
          {
            src: 'screenshots/xts-inbound-sync.png',
            caption: 'Enabling inbound cross-tenant user synchronization for a sister MTO tenant',
          },
          {
            src: 'screenshots/xts-auto-redemption.png',
            caption: 'Suppressing B2B consent prompts via automatic invitation redemption',
          },
        ],
        clicks: [
          '**Inspect Auto-Created XTAP Policies:** Open `External Identities → Cross-tenant access settings → Organizational settings` and select a joined MTO tenant.',
          '**Enable Inbound & Outbound Auto-Redemption:** Confirm `Automatically redeem invitations with the tenant` is checked on both sides so users never click manual B2B consent dialogs.',
          '**Configure Trust Settings:** Enable `Trust multifactor authentication` and, if Intune baselines are aligned across subsidiaries, `Trust compliant devices` and `Trust Microsoft Entra hybrid joined devices`.',
          '**Allow Cross-Tenant Sync:** On each target tenant\'s `Cross-tenant sync` tab, verify `Allow users sync into this tenant` is enabled.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Scope Outbound User Sync as B2B Members for Unified Teams Search',
        where: 'Entra Admin Center → External Identities → Cross-tenant synchronization → Configurations',
        screenshots: [
          {
            src: 'screenshots/xts-attr-member.png',
            caption: 'Mapping userType to Member and showInAddressList to True for GAL and Teams discovery',
          },
          {
            src: 'screenshots/xts-job-start.png',
            caption: 'Starting the cross-tenant synchronization provisioning job on a 40-minute cycle',
          },
        ],
        clicks: [
          '**Assign Scoped Security Group:** Under `Users and groups`, assign `SG-MTO-Sync-Employees` rather than syncing all directory objects.',
          '**Verify Attribute Mappings:** Confirm `userType` maps to constant `Member` and `showInAddressList` maps to `True` so synced users appear in Exchange GAL and Teams people search.',
          '**Start Provisioning:** Click `Start provisioning` and monitor `Provisioning logs` for initial cycle completion (`40-minute` incremental interval thereafter).',
        ],
        fieldTable: {
          title: 'MTO Cross-Tenant Collaboration & Licensing Matrix',
          headers: ['Workload / Capability', 'License Location', 'Technical Requirement'],
          rows: [
            ['Cross-Tenant User Sync', 'Home tenant (`Entra ID P1`)', 'Required for every synchronized user; target tenant does not need a duplicate P1 seat for sync.'],
            ['Unified Teams Chat, Search & Switching', 'Home tenant (`M365 / Teams`)', 'Requires `userType = Member`, `showInAddressList = True`, and new Teams client.'],
            ['SharePoint / OneDrive Cross-Tenant Access', 'Home tenant (`M365`)', 'External members access shared sites; Conditional Access in resource tenant governs session controls.'],
            ['M365 Copilot / Resource-Tenant Workloads', 'Assigned tenant per SKU terms', 'Specialized add-on workloads are not automatically shared across tenant boundaries without explicit licensing.'],
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Execute Controlled Tenant Leave & Offboarding (Divestiture)',
        where: 'Entra Admin Center → Cross-tenant synchronization & External Identities → Cross-tenant access settings',
        screenshots: [
          {
            src: 'screenshots/ext-xtap-edit.png',
            caption: 'Reverting inbound/outbound trust and auto-redemption when a tenant leaves the MTO',
          },
        ],
        clicks: [
          '**Stop Sync Jobs First:** Pause or delete outbound Cross-Tenant Sync configurations pointing to or from the departing tenant so accounts are not recreated.',
          '**Remove Tenant from MTO:** Have an MTO Owner remove the tenant (or have the departing tenant initiate `Leave organization`) in M365 Admin Center or Graph.',
          '**Revoke Residual XTAP Trust:** Remove `Automatically redeem invitations` and `Device Trust` on the departing tenant\'s XTAP entry.',
          '**Clean Up Synced `#EXT#` Members:** Disable or delete residual B2B member accounts originating from the departing tenant if cross-company collaboration has ended.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Post-M&A Collaboration & Holding Companies',
          text: 'Use MTO whenever two or more corporate Entra tenants must share unified Teams search, GAL visibility, and seamless B2B member access without immediate tenant consolidation.',
        },
        {
          label: 'Regional Data Residency Multi-Tenant Architectures',
          text: 'Ideal when EU, US, and APAC subsidiaries maintain separate Entra tenants for sovereignty while collaborating daily in Microsoft 365.',
        },
      ],
      exclusions: [
        {
          tag: 'EXTERNAL PARTNERS',
          color: 'rose',
          item: 'Never Add Independent Vendors or Customers to an MTO',
          note: 'MTO promotes synced accounts to `userType: Member` with GAL visibility and trust templates; external vendors belong in standard B2B Collaboration or B2B Direct Connect instead.',
        },
        {
          tag: 'SINGLE MTO LIMIT',
          color: 'amber',
          item: 'One Tenant Cannot Belong to Two MTOs Simultaneously',
          note: 'A tenant must completely leave its current MTO before joining another MTO.',
        },
      ],
      nuances: [
        {
          title: 'B2B Members Inherit Member Directory Permissions in Target Tenants',
          body: 'Because MTO syncs external employees as `userType: Member` rather than `Guest`, `guestUserRoleId` (`2af84b1e...`) does not restrict them. Ensure internal SharePoint "Everyone except external users" policies and member-targeted Conditional Access rules account for B2B collaboration members.',
        },
        {
          title: 'Leaving an MTO Does Not Automatically Delete Existing `#EXT#` Users',
          body: 'Removing a tenant from an MTO stops future MTO orchestration and removes the MTO relationship object, but previously provisioned external member accounts remain in target directories until Cross-Tenant Sync deprovisioning runs or administrators remove them explicitly.',
        },
        {
          title: 'Teams People Search Propagation Lags Behind Entra Sync',
          body: 'Even after a user appears in the target Entra directory with `showInAddressList = True`, Exchange Online substrate sync and Teams search indexing can take up to 24 hours before the user resolves in Teams people search.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Tenant join request remains stuck in `pending` state in MTO',
        cause: 'Only the Owner tenant added the Member Tenant ID; a Global Administrator in the target Member tenant has not yet submitted the reciprocal join request.',
        fix: 'Sign in to the target tenant as Global Administrator and approve the join in `M365 Admin Center → Multitenant organization` or run `New-MgBetaTenantRelationshipMultiTenantOrganizationJoinRequest`.',
        verify: 'Run `Get-MgBetaTenantRelationshipMultiTenantOrganizationTenant` and confirm `State` equals `active` for all member tenants.',
      },
      {
        issue: 'Synced MTO users still receive a B2B consent prompt on first Teams or SharePoint access',
        cause: 'Automatic invitation redemption (`automaticUserConsentSettings.inboundAllowed` and `outboundAllowed`) is enabled on only one side of the Cross-Tenant Access relationship.',
        fix: 'Enable `Automatically redeem invitations` on both the source tenant\'s Outbound XTAP and the target tenant\'s Inbound XTAP for the partner Tenant ID.',
        verify: 'Check `Get-MgPolicyCrossTenantAccessPolicyPartner -CrossTenantAccessPolicyConfigurationPartnerTenantId <TenantId>` and confirm `AutomaticUserConsentSettings.InboundAllowed` and `OutboundAllowed` are both `True`.',
      },
      {
        issue: 'Synced MTO users do not appear in Microsoft Teams people search or Outlook GAL',
        cause: 'The Cross-Tenant Sync attribute mapping left `showInAddressList` unset/`False` or synced users as `Guest` instead of `Member`.',
        fix: 'Update the Cross-Tenant Sync attribute mapping to set `showInAddressList = True` and `userType = Member`, then restart provisioning.',
        verify: "Run `Get-MgUser -Filter \"userType eq 'Member' and externalUserState eq 'Accepted'\" -Property DisplayName,ShowInAddressList` and confirm `ShowInAddressList : True`.",
      },
      {
        issue: 'Cross-Tenant Sync fails with `CrossTenantSyncNotAllowed` or `ErrorCode: CrossTenantAccessPolicyBlocked`',
        cause: 'The target tenant has not enabled `Allow users sync into this tenant` (`identitySynchronization.userSyncInbound.isSyncAllowed = true`) for the source Tenant ID.',
        fix: 'In the target tenant, open `Cross-tenant access settings → Organizational settings → <SourceTenant> → Cross-tenant sync` and check `Allow users sync into this tenant`.',
        verify: 'Inspect `AADProvisioningLogs` for the sync job and confirm `ResultType == "Success"` on the next provisioning cycle.',
      },
      {
        issue: 'MTO users are prompted for MFA a second time when switching tenants in Teams',
        cause: 'Inbound MFA trust (`inboundTrust.isMfaAccepted`) is disabled in the resource tenant\'s XTAP policy for the home tenant.',
        fix: 'Enable `Trust multifactor authentication from Microsoft Entra tenants` under `Inbound access → Trust settings` for the sister tenant.',
        verify: 'Check `SigninLogs` in the resource tenant and verify `AuthenticationProcessingDetails` shows home-tenant MFA claim accepted with `ResultType == 0`.',
      },
      {
        issue: 'Attempt to add a subsidiary tenant fails with `TenantAlreadyInMultiTenantOrganization`',
        cause: 'The target tenant already belongs to another MTO (a tenant can belong to only one MTO at a time).',
        fix: 'Have a Global Administrator in the target tenant leave its existing MTO before re-issuing the join request.',
        verify: 'Run `Get-MgBetaTenantRelationshipMultiTenantOrganization` in the target tenant to confirm it is no longer bound to the old MTO ID.',
      },
      {
        issue: 'Divested tenant employees retain access to retained-tenant SharePoint sites after leaving MTO',
        cause: 'Leaving an MTO does not automatically delete previously synced `#EXT#` member objects or revoke existing refresh tokens.',
        fix: 'Revoke sessions via `Revoke-MgUserSignInSession`, disable or remove the departing tenant\'s `#EXT#` users, and block the departing Tenant ID in Inbound XTAP.',
        verify: 'Confirm `SigninLogs` shows `AADSTS50057` or `AADSTS53003` for the departing tenant\'s users and `Get-MgUser` returns zero active `#EXT#` users from that domain.',
      },
    ],
    diagnosticKql: `AADProvisioningLogs
| where TimeGenerated > ago(7d)
| where ServicePrincipalName has "Cross-tenant"
| extend TargetUser = tostring(TargetIdentity.userPrincipalName),
         ResultStatus = tostring(ResultType),
         ErrorCode = tostring(StatusInfo.errorCode)
| summarize Events=count() by ServicePrincipalName, Action, ResultStatus, ErrorCode
| order by Events desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "MultiTenantOrganization.Read.All","Policy.Read.All" -NoWelcome
# Inspect MTO metadata and all member tenant lifecycle states
Get-MgBetaTenantRelationshipMultiTenantOrganization | Format-List Id, DisplayName, State
Get-MgBetaTenantRelationshipMultiTenantOrganizationTenant |
  Select-Object TenantId, DisplayName, Role, State, JoinedDateTime | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "MultiTenantOrganization.ReadWrite.All","Policy.ReadWrite.CrossTenantAccess" -NoWelcome
# Create MTO in Owner tenant and add a Member tenant (replace GUID with target subsidiary Tenant ID)
New-MgBetaTenantRelationshipMultiTenantOrganization -DisplayName "Contoso Global MTO" -Description "Corporate multi-tenant collaboration"
New-MgBetaTenantRelationshipMultiTenantOrganizationTenant -TenantId "22222222-2222-2222-2222-222222222222"`,
  },

  {
    id: 'EXT-06',
    domainId: 'external-b2b',
    scenarioTag: '6. External ID (CIAM) vs. Workforce B2B',
    title: 'Microsoft Entra External ID for Customers (CIAM) vs. Workforce B2B & Self-Service Sign-Up User Flows',
    subtitle: 'Separate consumer/customer CIAM tenants from workforce directories and build governed self-service sign-up user flows',
    oneLiner:
      'Separates customer CIAM tenants from workforce B2B directories and configures self-service sign-up user flows, social IdPs, and custom attributes.',
    theory: [
      {
        heading: 'What Entra External ID (CIAM) Is and How It Differs From Workforce B2B',
        body: 'Organizations routinely confuse **Workforce B2B collaboration** (inviting external partners into your corporate employee tenant) with **Customer Identity and Access Management (CIAM)** (authenticating millions of consumers, patients, or SaaS buyers into customer-facing web and mobile apps). **Microsoft Entra External ID** in an **External tenant** configuration is Microsoft\'s modern CIAM platform that replaces Azure AD B2C for new deployments. While a Workforce tenant is optimized for employees, M365 workloads, and partner B2B guests, an External (CIAM) tenant isolates customer accounts in a dedicated directory with white-labeled sign-up/sign-in branding, email OTP/passwordless registration, social identity providers (Google, Facebook, Apple), and consumer-scale authentication flows—keeping customer identities completely decoupled from corporate employee resources.',
      },
      {
        heading: 'How External Tenants, User Flows, and Custom Authentication Extensions Work Under the Hood',
        body: 'An External (CIAM) tenant runs on the same core Microsoft Entra authentication engine (`ciamlogin.com` authority endpoint: `https://<subdomain>.ciamlogin.com/<tenantId>/v2.0`) rather than the legacy B2C policy engine. Instead of writing XML Identity Experience Framework (IEF) policies, administrators bind one or more registered applications to a **Sign-up and sign-in User Flow**. During authentication, Entra orchestrates identity provider selection (local email/password, Email OTP, Google, or federated SAML/OIDC), collects built-in or custom user attributes, and optionally invokes **Custom Authentication Extensions** (REST webhooks backed by Azure Functions or Logic Apps) at lifecycle events such as `OnAttributeCollectionStart`, `OnAttributeCollectionSubmit`, and `OnTokenIssuanceStart` to validate loyalty numbers or enrich JWT claims dynamically.',
      },
      {
        heading: 'Key Concepts: Tenant Configuration Types, User Flows, and Custom Attributes',
        body: 'When creating an Entra tenant, the **Configuration** choice (`Workforce` vs. `External`) is permanent and cannot be converted later. **Workforce** tenants support Microsoft 365, Intune, B2B Collaboration, and B2B Self-Service Sign-Up for partner apps; **External** tenants support CIAM user flows, consumer branding, and customer apps, and do not host Microsoft 365 productivity licenses for customers. Inside an External tenant, **User Attributes** extend the directory schema (for example, `LoyaltyTier` or `AccountNumber`) and can be exposed in sign-up forms and emitted as claims in ID and access tokens. Because External tenants use standard Entra principals, administrators manage them with familiar Microsoft Graph `/users`, `/identity/authenticationEventsFlows`, and Conditional Access APIs.',
      },
      {
        heading: 'Interactions With Conditional Access, Identity Protection, and Workforce Admins',
        body: 'Unlike legacy Azure AD B2C, Entra External ID integrates natively with standard **Microsoft Entra Conditional Access** and **Microsoft Entra ID Protection**. Security teams can enforce risk-based MFA, block high-risk sign-ins, or apply country-based location blocks on customer apps using the same CA engine used in workforce tenants. Administrators managing the External tenant do not need separate local passwords in the CIAM directory: corporate IT staff should be invited from the **Workforce tenant** as B2B admins into the External tenant so they sign in with phishing-resistant corporate MFA and PIM-governed admin roles, while keeping break-glass accounts isolated.',
      },
      {
        heading: 'Licensing, MAU Billing, and Platform Limits',
        body: 'Microsoft Entra External ID is billed by **Monthly Active Users (MAU)** linked to an Azure subscription. The first **50,000 MAU per month are free** for core CIAM and B2B authentication features, with tiered per-MAU pricing above 50,000 MAU and incremental add-on billing for **External ID P1/P2** features such as Identity Protection risk policies and SMS/Voice MFA. External tenants support up to **millions of consumer accounts** and use the dedicated `*.ciamlogin.com` domain (with optional **Azure Front Door** custom URL domains like `login.contoso.com`). Email OTP codes expire after **30 minutes**, and Custom Authentication Extension webhooks must respond within **2 seconds** (with one retry) to avoid degrading sign-in latency.',
      },
      {
        heading: 'Design Guidance: Choosing External CIAM vs. Workforce B2B Self-Service Sign-Up',
        body: 'Choose an **External (CIAM) tenant** whenever users are consumers, retail customers, citizens, or SaaS end-users signing into custom web/mobile apps—never place 500,000 consumers inside your corporate M365 Workforce tenant where directory sprawl, GAL exposure, and licensing bleed create risk. Choose **Workforce B2B** (with optional B2B Self-Service Sign-Up or Entitlement Management) only when external users are business partners, suppliers, or contractors collaborating on internal Teams, SharePoint, or LOB SaaS apps. In External tenants, prefer **Email with One-Time Passcode** or **Passkeys/Email OTP** over legacy passwords where UX allows, and front `ciamlogin.com` with **Azure Front Door** custom domains to prevent phishing confusion.',
      },
    ],
    examples: [
      {
        title: 'Retail E-Commerce Brand Migrating 250,000 Shoppers Out of a Workforce Tenant',
        situation: 'A retail company previously invited 250,000 customer portal users into its corporate M365 Workforce tenant, polluting directory searches and risking accidental access to internal apps assigned to `All Users`.',
        configuration: 'Tenant Type: New `External` (CIAM) tenant (`contosoretail.ciamlogin.com`)\nCustom Domain: `auth.contosoretail.com` via Azure Front Door\nUser Flow: `UF-Shopper-SignUpSignIn` (Email OTP + Google + Apple)\nCustom Attributes: `LoyaltyNumber`, `PreferredStoreId` (validated via `OnAttributeCollectionSubmit` Azure Function)\nWorkforce Admin Access: 4 IAM engineers invited from corporate Workforce tenant with PIM',
        result: 'Customer identities were fully isolated from the corporate M365 directory, sign-up conversion rose 18% with passwordless Email OTP, and internal `All Users` exposure dropped to zero.',
      },
      {
        title: 'B2B2C Healthcare Patient Portal Enforcing Risk-Based MFA',
        situation: 'A regional hospital system launched a patient portal requiring self-service registration, identity proofing against an EHR patient ID, and automatic MFA step-up for anomalous sign-ins.',
        configuration: 'Tenant Type: `External` (CIAM) tenant\nUser Flow: `UF-Patient-Portal` (Email + Password, Email OTP verification)\nCustom Auth Extension: `OnTokenIssuanceStart` webhook injecting `patientMrn` claim from EHR API\nConditional Access: `CA-CIAM-RiskySignIn` → Sign-in risk `Medium/High` → Grant `Require MFA`',
        result: 'Patients self-registered with real-time EHR verification while credential-stuffing attacks were automatically challenged with MFA or blocked.',
      },
      {
        title: 'Enterprise Software Vendor Choosing Workforce B2B Self-Service Sign-Up for Partner Portal',
        situation: 'A B2B software vendor needed 1,200 reseller engineers to self-register for an internal SharePoint/Jira partner hub using their own corporate Entra or Google Workspace accounts.',
        configuration: 'Tenant Type: Existing `Workforce` tenant (not CIAM)\nSelf-Service Sign-Up: Enabled for `Partner-Portal-App` with `Most Restrictive` guest access (`2af84b1e...`)\nApproval Gate: `OnAttributeCollectionSubmit` / Entitlement Management Access Package requiring partner manager approval\nDomain Restriction: Allowlist of 85 contracted reseller domains',
        result: 'Reseller engineers authenticated with their existing corporate credentials without creating another password, while non-partner consumer domains were blocked automatically.',
      },
    ],
    license: 'Entra External ID (First 50,000 MAU Free; Azure Subscription Linked)',
    minRole: 'External Identity User Flow Administrator / Application Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/ExternalIdentitiesMenuBlade/~/UserFlows',
    steps: [
      {
        stepNumber: 1,
        title: 'Select Tenant Architecture (External CIAM vs. Workforce) & Register the Application',
        where: 'Entra Admin Center → Identity → Overview → Manage tenants → Create (External) & App registrations',
        screenshots: [
          {
            src: 'screenshots/app-create-reg.png',
            caption: 'Registering a customer-facing application in the External (CIAM) tenant',
          },
        ],
        clicks: [
          '**Provision External Tenant:** In `Manage tenants → Create`, select `External` (for customers) rather than `Workforce`, choose a unique subdomain (`<brand>.ciamlogin.com`), and link an Azure subscription for MAU billing.',
          '**Register Customer App:** Navigate to `App registrations → New registration`, select `Accounts in this organizational directory only`, and configure your SPA/Web/Mobile redirect URIs.',
          '**Configure Authority URL:** Point your MSAL SDK to `https://<subdomain>.ciamlogin.com/<tenantId>` instead of `login.microsoftonline.com`.',
        ],
        fieldTable: {
          title: 'Workforce B2B vs. External ID (CIAM) Architecture Decision Matrix',
          headers: ['Dimension', 'Workforce Tenant (B2B)', 'External Tenant (CIAM)'],
          rows: [
            ['Primary Audience', 'Employees, contractors, B2B business partners', 'Consumers, retail shoppers, patients, SaaS end-users'],
            ['Authority Endpoint', '`https://login.microsoftonline.com/<tenantId>`', '`https://<subdomain>.ciamlogin.com/<tenantId>`'],
            ['Microsoft 365 / Teams Support', 'Full M365, Teams, SharePoint, Intune', 'Not supported for customer accounts (app auth only)'],
            ['Sign-Up Experience', 'Invitation-led or scoped B2B Self-Service Sign-Up', 'White-labeled CIAM User Flows + Social IdPs + Custom Auth Extensions'],
            ['Directory Isolation', 'Shared with corporate employee directory', '100% isolated from corporate employee directory'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Create a Self-Service Sign-Up & Sign-In User Flow with Identity Providers',
        where: 'Entra Admin Center → External Identities → User flows → New user flow',
        screenshots: [
          {
            src: 'screenshots/ext-collab-restrictions.png',
            caption: 'Governing external identity providers and sign-up restrictions',
          },
          {
            src: 'screenshots/ext-guest-invite-settings.png',
            caption: 'Controlling external self-service sign-up and invitation policies',
          },
        ],
        clicks: [
          '**Create User Flow:** Open `External Identities → User flows → New user flow` and give it a clear name (e.g., `UF-Customer-SignUpSignIn`).',
          '**Select Identity Providers:** Choose `Email with one-time passcode` or `Email with password`, and optionally add configured `Google`, `Facebook`, or `Apple` identity providers.',
          '**Collect User Attributes:** Select built-in attributes (`Display Name`, `Given Name`, `Surname`) and any custom attributes (`LoyaltyId`, `Country`) to collect during sign-up.',
          '**Associate Applications:** Open the user flow\'s `Applications` blade and bind the registered customer app(s).',
        ],
      },
      {
        stepNumber: 3,
        title: 'Attach Custom Authentication Extensions & Conditional Access',
        where: 'Entra Admin Center → External Identities → Custom authentication extensions & Protection → Conditional Access',
        screenshots: [
          {
            src: 'screenshots/app-api-perms.png',
            caption: 'Granting token-enrichment and API permissions for custom authentication extensions',
          },
          {
            src: 'screenshots/ad-ca-create-new.png',
            caption: 'Applying Conditional Access policies to customer-facing CIAM applications',
          },
        ],
        clicks: [
          '**Configure Custom Auth Extension (Optional):** Under `Enterprise applications → Custom authentication extensions`, register an Azure Function webhook for `OnAttributeCollectionSubmit` (input validation) or `OnTokenIssuanceStart` (custom JWT claims).',
          '**Enable Company Branding:** Configure `Company branding` with your customer-facing logo, CSS, and favicon so `ciamlogin.com` matches your brand.',
          '**Apply Customer Conditional Access:** Create a CA policy targeting the customer app with `Require MFA` (Email OTP / SMS) on risky sign-ins or sensitive actions, excluding break-glass admin accounts.',
        ],
        fieldTable: {
          title: 'Custom Authentication Extension Lifecycle Events',
          headers: ['Event Trigger', 'Primary Use Case', 'Timeout / Reliability Rule'],
          rows: [
            ['`OnAttributeCollectionStart`', 'Pre-fill sign-up form fields or block sign-up based on external CRM state', 'Must return HTTP 200 within `2 seconds` (1 automatic retry).'],
            ['`OnAttributeCollectionSubmit`', 'Validate loyalty ID, invite code, or customer number before creating account', 'Returns `continueWithDefaultBehavior`, `showValidationError`, or `showBlockPage`.'],
            ['`OnTokenIssuanceStart`', 'Inject dynamic claims (roles, subscription tier, tenant ID) into ID/access tokens', 'Requires claims mapping enabled on the target application manifest.'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Customer-Facing Web, Mobile, and SaaS Applications',
          text: 'Mandatory pattern whenever external consumers or non-workforce customers self-register for your applications.',
        },
        {
          label: 'Legacy Azure AD B2C Modernization',
          text: 'Use Entra External ID (External tenant) for all new greenfield CIAM projects instead of Azure AD B2C.',
        },
      ],
      exclusions: [
        {
          tag: 'TENANT CONVERSION',
          color: 'rose',
          item: 'Workforce Tenants Cannot Be Converted to External (CIAM) Tenants',
          note: 'Tenant configuration is immutable at creation; always provision a separate External tenant for CIAM workloads.',
        },
        {
          tag: 'M365 ACCESS',
          color: 'sky',
          item: 'Do Not Use External (CIAM) Tenants for Teams or SharePoint Collaboration',
          note: 'Partners who need Teams channels or SharePoint libraries must be onboarded via Workforce B2B, not CIAM.',
        },
      ],
      nuances: [
        {
          title: 'External Tenants Use `ciamlogin.com` Rather Than `login.microsoftonline.com`',
          body: 'MSAL applications targeting an External tenant must configure `authority: https://<subdomain>.ciamlogin.com/`. Pointing MSAL at `login.microsoftonline.com` causes `AADSTS50020` or skips the CIAM user flow entirely.',
        },
        {
          title: 'Workforce Admins Should Be Invited as B2B Guests Into the External Tenant',
          body: 'Do not create standalone local admin accounts with separate passwords inside the CIAM tenant (except two emergency break-glass accounts). Invite corporate IAM admins from your Workforce tenant so corporate Conditional Access and PIM protect CIAM administration.',
        },
        {
          title: 'Token Enrichment Claims Require `acceptMappedClaims` or Claims Mapping Policy',
          body: 'Even if `OnTokenIssuanceStart` returns valid JSON claims, Entra omits those custom claims from the JWT unless the target application\'s `Token configuration` explicitly maps each custom extension claim.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Customer sign-in fails with `AADSTS50020` or bypasses the self-service sign-up form',
        cause: 'The application\'s MSAL configuration points to `https://login.microsoftonline.com/<tenantId>` instead of the External tenant\'s `https://<subdomain>.ciamlogin.com/<tenantId>` authority, or the app is not linked to the User Flow.',
        fix: 'Update the app authority URL to `https://<subdomain>.ciamlogin.com/` and bind the application under `User flows → <FlowName> → Applications`.',
        verify: 'Open the sign-in page in a private browser window and confirm the URL redirects to `*.ciamlogin.com` and displays the `No account? Create one!` sign-up link.',
      },
      {
        issue: 'Sign-up fails with `AADSTS1003031` or generic extension timeout error during attribute submission',
        cause: 'The `OnAttributeCollectionSubmit` Custom Authentication Extension webhook exceeded the 2-second timeout (often due to Azure Function cold start) or returned malformed JSON.',
        fix: 'Move the Azure Function to a Flex Consumption / Premium plan with warm instances and validate the JSON response schema (`data.@odata.type`).',
        verify: 'Check `SigninLogs` for `AuthenticationProcessingDetails` and confirm webhook latency is `< 500ms` with `ResultType == 0`.',
      },
      {
        issue: 'Custom claims returned by `OnTokenIssuanceStart` are missing from the decoded JWT',
        cause: 'The application registration does not have the custom extension claims mapped under `Enterprise applications → Single sign-on → Attributes & Claims` or `acceptMappedClaims: true` in the manifest.',
        fix: 'Add the custom extension claims to the application\'s claims mapping and set `acceptMappedClaims: true` on the app registration manifest.',
        verify: 'Sign in with a test customer account, inspect the decoded ID token at `jwt.ms`, and verify the custom claim key/value is present.',
      },
      {
        issue: 'Google social sign-in fails with `redirect_uri_mismatch` (`Error 400`)',
        cause: 'The Google Cloud OAuth 2.0 client\'s Authorized Redirect URIs list is missing the External tenant\'s exact `https://<tenantId>.ciamlogin.com/<tenantId>/federation/oauth2` callback URI.',
        fix: 'Copy the exact redirect URI from `External Identities → All identity providers → Google` into Google Cloud Console and save.',
        verify: 'Test Google sign-up in a private browser session and verify a federated user object is created in Entra `Users`.',
      },
      {
        issue: 'Customer never receives Email One-Time Passcode (OTP) during sign-up',
        cause: 'The customer\'s mail provider quarantined `account-security-noreply@accountprotection.microsoft.com`, or `Email with one-time passcode` is not enabled in the User Flow\'s Identity Providers blade.',
        fix: 'Verify `Email with one-time passcode` is checked in the User Flow and check `SigninLogs` for `OTP` delivery events; advise corporate/ISP recipients to allowlist Microsoft\'s sender domain.',
        verify: 'Test sign-up with a fresh mailbox and confirm the 8-digit OTP arrives within 30 seconds and completes registration.',
      },
      {
        issue: 'External tenant hits unexpected billing or cannot enable Identity Protection policies',
        cause: 'The External tenant is not linked to an active Azure subscription, or the linked subscription\'s External ID tier does not include the P2 risk add-on.',
        fix: 'Link an active Azure subscription under `Entra Admin Center → Billing → Link subscription` and verify External ID add-on enablement.',
        verify: 'Confirm `Billing` shows `Active` subscription linkage and Conditional Access sign-in risk conditions save without license errors.',
      },
      {
        issue: 'Custom URL domain (`login.contoso.com`) returns `404` or TLS handshake error on CIAM sign-in',
        cause: 'Azure Front Door origin host header or custom domain verification TXT record (`asuid.<domain>`) was misconfigured when binding the custom URL domain to `*.ciamlogin.com`.',
        fix: 'Verify the custom domain in `Entra Admin Center → Custom domain names`, confirm Front Door forwards the original host header to `<subdomain>.ciamlogin.com`, and re-test.',
        verify: 'Browse to `https://login.contoso.com/<tenantId>/v2.0/.well-known/openid-configuration` and confirm HTTP 200 with valid OIDC metadata.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(24h)
| where AppDisplayName != ""
| extend AuthFlow = tostring(AuthenticationProcessingDetails),
         ErrCode = tostring(ResultType)
| summarize Attempts=count(), Failures=countif(ResultType != "0") by AppDisplayName, ErrCode, ResultDescription
| order by Failures desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "EventListener.Read.All","IdentityUserFlow.Read.All","Application.Read.All" -NoWelcome
# List External ID (CIAM) authentication events flows (User Flows) and custom auth extensions
Get-MgIdentityAuthenticationEventsFlow | Select-Object Id, DisplayName, Priority | Format-Table -AutoSize
Get-MgIdentityCustomAuthenticationExtension | Select-Object Id, DisplayName | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "IdentityUserFlow.ReadWrite.All" -NoWelcome
# Create a CIAM Sign-Up and Sign-In User Flow using Email OTP via Microsoft Graph
$body = @{
  "@odata.type" = "#microsoft.graph.externalUsersSelfServiceSignUpEventsFlow"
  displayName = "UF-Customer-EmailOTP"
  onInteractiveAuthFlowStart = @{
    "@odata.type" = "#microsoft.graph.onInteractiveAuthFlowStartExternalUsersSelfServiceSignUp"
    isSignUpAllowed = $true
  }
  onAuthenticationMethodLoadStart = @{
    "@odata.type" = "#microsoft.graph.onAuthenticationMethodLoadStartExternalUsersSelfServiceSignUp"
    identityProviders = @(
      @{ id = "EmailOtpSignup-OAUTH" }
    )
  }
}
New-MgIdentityAuthenticationEventsFlow -BodyParameter $body`,
  },

  {
    id: 'GRP-05',
    domainId: 'groups-licensing',
    scenarioTag: '5. Custom Security Attributes & ABAC',
    title: 'Custom Security Attributes: Attribute Sets, RBAC Scoping & Attribute-Based Access Control (ABAC) for Apps/Storage',
    subtitle: 'Eliminate role explosion with protected Entra key-value attributes driving Conditional Access app filters and Azure Storage ABAC',
    oneLiner:
      'Defines RBAC-protected custom security attributes to drive Conditional Access application filters and Azure Storage ABAC conditions without role sprawl.',
    theory: [
      {
        heading: 'What Custom Security Attributes and ABAC Are and the Problem They Solve',
        body: 'In large enterprises, managing access solely through static RBAC role assignments or manual application lists creates severe **role explosion**. A company with 400 enterprise applications and 150 Azure Storage containers cannot sustainably maintain hundreds of separate Conditional Access policies or individual `Storage Blob Data Reader` assignments per project. **Custom Security Attributes** in Microsoft Entra ID are strongly typed, business-defined key-value pairs attached to users, enterprise applications (service principals), or managed identities. Unlike open directory extension attributes that any user or app can read, Custom Security Attributes are strictly access-controlled via dedicated Entra RBAC roles and can be evaluated dynamically by **Attribute-Based Access Control (ABAC)** in Azure Storage and **Application Filters** in Conditional Access.',
      },
      {
        heading: 'How Attribute Sets, Dedicated RBAC Roles, and ABAC Evaluation Work Under the Hood',
        body: 'Custom Security Attributes are organized into **Attribute Sets** (logical containers such as `Engineering`, `AppClassification`, or `HRData`). Crucially, **even a Global Administrator cannot read, define, or assign Custom Security Attributes by default**; an admin must explicitly hold **Attribute Definition Administrator** (to create sets and schema definitions) or **Attribute Assignment Administrator** (to assign values to objects), optionally scoped down to a single Attribute Set. During **Azure Storage ABAC** evaluation, Azure Resource Manager evaluates a condition expression on a role assignment (such as `Storage Blob Data Reader`), comparing the caller\'s principal Custom Security Attribute (`@Principal[Microsoft.Directory/CustomSecurityAttributes/Engineering:Project]`) against the blob\'s index tag (`@Resource[Microsoft.Storage/storageAccounts/blobServices/containers/blobs/tags:Project<$key_case_sensitive$>]`) at data-plane request time.',
      },
      {
        heading: 'Key Concepts: Data Types, Multi-Value vs. Single-Value, and Immutability',
        body: 'Each attribute definition specifies a data type (**String**, **Integer**, or **Boolean**), whether **multiple values** are permitted, and whether values are restricted to a **predefined list** (strongly recommended to prevent typos from silently breaking ABAC rules). Once an Attribute Set or Attribute Definition is created, its name and data type **cannot be deleted or changed**—it can only be **deactivated**, which preserves audit history and prevents dangling ABAC references. For Conditional Access, assigning attributes like `AppClassification.DataSensitivity = "Confidential"` to Enterprise Applications lets a single CA policy dynamically target every confidential app using an **Application Filter** (`CustomSecurityAttribute.AppClassification_DataSensitivity -eq "Confidential"`), eliminating manual app-picker maintenance.',
      },
      {
        heading: 'Interactions With Conditional Access, Azure RBAC, PIM, and Dynamic Groups',
        body: 'Custom Security Attributes integrate directly with **Conditional Access Filters for Applications**, **Azure RBAC ABAC conditions** (for Azure Storage Blobs, Queues, and Role Assignment delegation), and **Microsoft Entra Identity Governance** workflows. Because **Global Administrators** lack default visibility into sensitive attributes (such as `HourlyPayRate` or `ClearanceLevel`), security teams can isolate HR or defense classification metadata by scoping `Attribute Assignment Reader/Administrator` roles solely to an HR Administrative Unit or specific Attribute Set via **PIM**. Note that while Custom Security Attributes work natively in CA Application Filters and Azure Storage ABAC, they are **not** currently supported as filter properties in standard Entra Dynamic Security Group membership rules.',
      },
      {
        heading: 'Licensing, Limits, and Operational Boundaries',
        body: 'Defining and assigning Custom Security Attributes is included in **Microsoft Entra ID Free** (while consuming them in Conditional Access Application Filters requires **Entra ID P1**). Each tenant supports up to **500 active Attribute Sets** and up to **500 active Attribute Definitions** total across all sets. Each user or service principal can hold up to **500 attribute value assignments**; String values support up to **256 characters** (or 64 characters for predefined values). Azure Storage ABAC requires **Blob Index Tags** (supported on General-purpose v2 accounts with hierarchical namespace disabled, or via container/path attributes where HNS is enabled). Changes to principal Custom Security Attributes take effect on the next token issuance (up to ~1 hour for cached Azure Storage data-plane tokens unless refreshed).',
      },
      {
        heading: 'Design Guidance: Predefined Value Lists, Naming Conventions, and Least-Privilege Scoping',
        body: 'Always enable **Only assign predefined values** for attributes that drive Conditional Access or Azure Storage ABAC; free-text strings (`"confidential"` vs. `"Confidential"` vs. `"Conf"`) cause silent policy misses. Group attributes into Attribute Sets by **owning governance team** (for example, `SecOps_AppTier`, `DataGov_Storage`, `HR_Confidential`) rather than putting everything in one giant set, so you can delegate `Attribute Assignment Administrator` at the Attribute Set scope without exposing other teams\' attributes. Pair **Conditional Access Application Filters** with a mandatory onboarding checklist so every newly registered Enterprise App receives its `AppTier` attribute before go-live.',
      },
    ],
    examples: [
      {
        title: 'Financial Institution Eliminating Manual App Lists Across 320 Enterprise Apps',
        situation: 'A bank maintained 14 Conditional Access policies with manually selected lists of 320 enterprise applications, causing newly onboarded Tier-1 apps to miss phishing-resistant MFA controls for weeks.',
        configuration: 'Attribute Set: `AppGovernance` (scoped to `SG-IAM-AppOwners`)\nAttribute: `SecurityTier` (`String`, Predefined: `Tier0`, `Tier1`, `Tier2`)\nConditional Access Policy: `CA-Tier0-PhishingResistantMFA`\nTarget Resources: `Filter for apps` → `CustomSecurityAttribute.AppGovernance_SecurityTier -eq "Tier0"`\nGrant: `Require authentication strength: Phishing-resistant MFA`',
        result: 'Any new Tier-0 application tagged during onboarding automatically inherited phishing-resistant MFA within minutes without editing a single Conditional Access policy.',
      },
      {
        title: 'Pharma Research Lab Reducing 240 Azure Storage Role Assignments to 1 ABAC Rule',
        situation: 'A biotech firm stored 120 clinical trial datasets in Azure Blob Storage and previously created two separate RBAC role assignments per trial container, approaching Azure\'s 4,000 subscription role assignment limit.',
        configuration: 'Attribute Set: `ClinicalTrials` → Attribute: `AllowedTrialIds` (`String`, Multi-value, Predefined)\nPrincipal Assignment: Researcher receives `AllowedTrialIds = ["TRIAL-401", "TRIAL-409"]`\nAzure RBAC Role: `Storage Blob Data Reader` assigned once to `SG-AllResearchers`\nABAC Condition: `@Resource[Microsoft.Storage/.../blobs/tags:TrialId<$key_case_sensitive$>] ForAnyOfAnyValues:StringEquals @Principal[Microsoft.Directory/CustomSecurityAttributes/ClinicalTrials:AllowedTrialIds]`',
        result: '240 container-level RBAC assignments collapsed into 1 group-level ABAC role assignment, and onboarding a researcher to a new trial required only updating one Entra attribute.',
      },
      {
        title: 'Isolating Confidential HR Attributes From IT Helpdesk and Global Admins',
        situation: 'An HR team needed to store employee `CompensationBand` and `UnionStatus` in Entra for downstream payroll integrations without allowing IT admins or standard Graph readers to view the values.',
        configuration: 'Attribute Set: `HR_Sensitive` (Max attributes: 10)\nRBAC Scope: `Attribute Assignment Administrator` assigned ONLY at `HR_Sensitive` set scope to `SG-HR-Systems-Admins` via PIM\nIT Admins & Global Admins: Zero attribute-set role assignments',
        result: 'IT administrators querying `GET /v1.0/users/{id}?$select=customSecurityAttributes` received `403 Forbidden` on `HR_Sensitive`, preserving strict data separation.',
      },
    ],
    license: 'Entra ID Free (Definitions) / Entra ID P1 (CA App Filters)',
    minRole: 'Attribute Definition Administrator / Attribute Assignment Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/CustomSecurityAttributesBlade',
    steps: [
      {
        stepNumber: 1,
        title: 'Assign Attribute Definition & Assignment Roles (Least-Privilege Scoping)',
        where: 'Entra Admin Center → Identity → Roles & admins → Attribute Definition Administrator',
        screenshots: [
          {
            src: 'screenshots/pim-roles-list.png',
            caption: 'Locating Attribute Definition Administrator and Attribute Assignment Administrator roles',
          },
          {
            src: 'screenshots/pim-add-assignment.png',
            caption: 'Assigning custom security attribute roles via PIM rather than permanent standing access',
          },
        ],
        clicks: [
          '**Assign Definition Role:** Activate or assign `Attribute Definition Administrator` to your IAM schema architect (remember: Global Administrator does NOT include this permission by default).',
          '**Create Attribute Set:** Open `Protection → Custom security attributes → Add attribute set`, name it (e.g., `AppGovernance`), and set `Maximum number of attributes`.',
          '**Scope Assignment Role:** Inside the new Attribute Set, open `Roles and administrators` and assign `Attribute Assignment Administrator` scoped specifically to that Attribute Set.',
        ],
        fieldTable: {
          title: 'Custom Security Attributes Built-In RBAC Roles',
          headers: ['Built-In Role', 'Permissions Granted', 'Scoping Support'],
          rows: [
            ['`Attribute Definition Administrator`', 'Create/deactivate attribute sets and attribute definitions (cannot assign values to users/apps)', 'Tenant or Attribute Set'],
            ['`Attribute Definition Reader`', 'Read attribute set and definition schemas only', 'Tenant or Attribute Set'],
            ['`Attribute Assignment Administrator`', 'Read and assign attribute values on users, service principals, and managed identities', 'Tenant or Attribute Set'],
            ['`Attribute Assignment Reader`', 'Read assigned attribute values on directory objects', 'Tenant or Attribute Set'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Define Strongly Typed Attributes & Assign Values to Apps or Users',
        where: 'Entra Admin Center → Protection → Custom security attributes & Enterprise applications',
        screenshots: [
          {
            src: 'screenshots/app-ent-apps-list.png',
            caption: 'Selecting Enterprise Applications (service principals) to stamp with Custom Security Attributes',
          },
          {
            src: 'screenshots/grp-create-new.png',
            caption: 'Pairing group-based Azure RBAC assignments with principal Custom Security Attributes',
          },
        ],
        clicks: [
          '**Add Attribute Definition:** Inside `AppGovernance`, click `Add attribute`, choose `Data type = String`, set `Only assign predefined values = Yes`, and enter allowed values (`Tier0`, `Tier1`, `Tier2`).',
          '**Tag Enterprise Applications:** Open `Enterprise applications → <Target App> → Custom security attributes → Add assignment` and set `AppGovernance.SecurityTier = Tier0`.',
          '**Tag Users / Managed Identities (for Storage ABAC):** Open `Users → <User> → Custom security attributes` and assign the corresponding project or clearance attribute value.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Consume Attributes in Conditional Access App Filters & Azure Storage ABAC',
        where: 'Entra Admin Center → Conditional Access → New policy (Target resources → Filter for apps) & Azure Portal → Storage IAM',
        screenshots: [
          {
            src: 'screenshots/ad-ca-create-new.png',
            caption: 'Configuring a Conditional Access policy with an Application Filter referencing Custom Security Attributes',
          },
          {
            src: 'screenshots/ca-policies-list.png',
            caption: 'Validating active Conditional Access policies driven by dynamic application filters',
          },
        ],
        clicks: [
          '**Configure CA Application Filter:** In a Conditional Access policy, under `Target resources → Cloud apps → Edit filter`, toggle `Configure = Yes` and build the rule `CustomSecurityAttribute.AppGovernance_SecurityTier -eq "Tier0"`.',
          '**Configure Azure Storage ABAC Condition:** In Azure Portal → `Storage Account → Access Control (IAM) → Add role assignment`, select `Storage Blob Data Reader`, assign to your security group, and open the `Conditions (optional)` tab.',
          '**Build Matching Expression:** Add an expression matching `Blob index tags [Values in key]` against `Principal → Custom security attributes` so access is granted only when the user\'s attribute matches the blob tag.',
        ],
        fieldTable: {
          title: 'Custom Security Attribute Limits & Consumer Compatibility',
          headers: ['Capability / Limit', 'Specification', 'Operational Note'],
          rows: [
            ['Active Attribute Sets / Definitions', 'Max `500` sets / `500` active definitions per tenant', 'Definitions cannot be deleted—only deactivated—so plan schema names carefully.'],
            ['Conditional Access App Filters', 'Supported on Enterprise Apps (Service Principals)', 'Replaces manual app selection; requires `Entra ID P1`.'],
            ['Azure Storage ABAC', 'Supported on Blob & Queue data-plane RBAC roles', 'Requires Blob Index Tags (not supported on ADLS Gen2 HNS-enabled accounts for blob index tags).'],
            ['Entra Dynamic Groups', 'Not supported directly in dynamic group rules', 'Use standard user attributes or `extensionAttribute1-15` for dynamic group membership instead.'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Scaling Conditional Access Across 50+ Enterprise Apps',
          text: 'Use `AppGovernance` Custom Security Attributes with CA Application Filters so app-tier policies scale automatically during app onboarding.',
        },
        {
          label: 'Fine-Grained Azure Blob Storage Access Control',
          text: 'Use ABAC conditions when container-level RBAC would create hundreds of role assignments or exceed Azure\'s 4,000 role-assignment subscription cap.',
        },
      ],
      exclusions: [
        {
          tag: 'ADLS GEN2 HNS',
          color: 'amber',
          item: 'Blob Index Tags Are Not Supported on Hierarchical Namespace (ADLS Gen2) Accounts',
          note: 'For ADLS Gen2 accounts, use container/path-based ABAC conditions or POSIX ACLs rather than blob index tag comparisons.',
        },
        {
          tag: 'DYNAMIC GROUPS',
          color: 'sky',
          item: 'Cannot Drive Entra Dynamic Group Membership Rules',
          note: 'Custom Security Attributes are access-controlled metadata and are not exposed to the dynamic group rule engine.',
        },
      ],
      nuances: [
        {
          title: 'Global Administrator Does Not Automatically Grant Attribute Access',
          body: 'By design, Global Administrators see the Custom Security Attributes blade disabled until they explicitly assign themselves `Attribute Definition Administrator` or `Attribute Assignment Administrator`—enabling true separation of duties.',
        },
        {
          title: 'Deactivating an Attribute Does Not Automatically Rewrite CA or ABAC Rules',
          body: 'If you deactivate an attribute still referenced by an Azure Storage ABAC condition or Conditional Access filter, evaluations depending on that attribute can fail closed (deny access) or skip matching. Audit all policy references before deactivation.',
        },
        {
          title: 'Graph Queries Require Explicit `$select=customSecurityAttributes`',
          body: 'Microsoft Graph does not return `customSecurityAttributes` in default `GET /v1.0/users` or `/servicePrincipals` payloads; callers must pass `$select=id,displayName,customSecurityAttributes` and hold `CustomSecAttributeAssignment.Read.All`.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Global Administrator sees `You do not have access` on the Custom Security Attributes blade',
        cause: 'Global Administrator intentionally excludes Custom Security Attribute permissions by default to enforce separation of duties.',
        fix: 'Assign `Attribute Definition Administrator` and/or `Attribute Assignment Administrator` to your admin account (preferably via PIM) and refresh the portal session.',
        verify: 'Sign out and back in, open `Custom security attributes`, and confirm `Add attribute set` is enabled.',
      },
      {
        issue: 'PowerShell `Get-MgUser` returns empty `CustomSecurityAttributes` even though values are assigned',
        cause: 'Microsoft Graph omits `customSecurityAttributes` unless explicitly requested via `-Property customSecurityAttributes` and the session holds `CustomSecAttributeAssignment.Read.All`.',
        fix: 'Reconnect with `Connect-MgGraph -Scopes "CustomSecAttributeAssignment.Read.All"` and run `Get-MgUser -UserId <Id> -Property Id,DisplayName,CustomSecurityAttributes`.',
        verify: 'Inspect `(Get-MgUser -UserId <Id> -Property CustomSecurityAttributes).CustomSecurityAttributes.AdditionalProperties` and confirm the expected set/key values appear.',
      },
      {
        issue: 'Azure Storage ABAC returns `403 AuthorizationPermissionMismatch` after assigning the matching user attribute',
        cause: 'The user\'s cached OAuth2 access token for `https://storage.azure.com/` predates the attribute assignment, or the blob index tag key/value casing does not match the case-sensitive ABAC operator.',
        fix: 'Force a fresh token acquisition (re-authenticate in Azure Storage Explorer / `az login`) and verify exact key/value casing between the blob index tag and principal attribute.',
        verify: 'Run `az storage blob download` with `--auth-mode login` and confirm HTTP 200; inspect Storage diagnostic logs (`StorageBlobLogs`) for `StatusCode == 200`.',
      },
      {
        issue: 'Conditional Access policy with Application Filter does not trigger for a newly tagged Enterprise App',
        cause: 'The attribute was assigned to the wrong service principal (e.g., an older duplicate registration) or the filter syntax uses the wrong `AttributeSet_AttributeName` underscore separator.',
        fix: 'Verify the exact `AppId` / `ObjectId` of the target Enterprise App in `SigninLogs` and confirm the CA filter uses `CustomSecurityAttribute.<SetName>_<AttrName>`.',
        verify: 'Run the Conditional Access **What If** tool for a test user and the tagged app, confirming the policy appears under `Policies that will apply`.',
      },
      {
        issue: 'Attempt to delete a misspelled Custom Security Attribute definition fails',
        cause: 'Entra ID prohibits deleting Attribute Sets or Attribute Definitions once created to preserve referential integrity and audit trails.',
        fix: 'Set the misspelled attribute\'s `Status` to `Deprecated` (Deactivate) and create a new correctly spelled attribute definition.',
        verify: 'Run `Get-MgDirectoryCustomSecurityAttributeDefinition` and confirm the old attribute shows `Status : Deprecated` and no longer appears in assignment pickers.',
      },
      {
        issue: 'Azure Storage ABAC condition editor rejects Blob Index Tag condition on an ADLS Gen2 storage account',
        cause: 'Blob Index Tags are not supported on storage accounts with Hierarchical Namespace (HNS) enabled.',
        fix: 'Use a standard General-purpose v2 account without HNS for tag-based ABAC, or switch the ABAC condition to match `Blob path` / `Container name` instead of index tags.',
        verify: 'Save the role assignment condition in Azure Portal without validation errors and verify access with a scoped test user.',
      },
      {
        issue: 'Graph API update to assign a Custom Security Attribute fails with `Request_BadRequest: Invalid value for attribute`',
        cause: 'The attribute definition enforces `UsePreDefinedValuesOnly = true` and the supplied value is not in the allowed list, or the `@odata.type` annotation `#Microsoft.DirectoryServices.CustomSecurityAttributeValue` was omitted.',
        fix: 'Include `"@odata.type" = "#Microsoft.DirectoryServices.CustomSecurityAttributeValue"` in the JSON payload and use an exact predefined value.',
        verify: 'Re-run the `Update-MgServicePrincipal` or `Update-MgUser` call and confirm HTTP 204 No Content followed by a successful readback.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where Category == "CustomSecurityAttribute" or OperationName has "custom security attribute"
| extend Actor = tostring(InitiatedBy.user.userPrincipalName),
         Target = tostring(TargetResources[0].displayName)
| project TimeGenerated, OperationName, Result, Actor, Target
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "CustomSecAttributeDefinition.Read.All","CustomSecAttributeAssignment.Read.All" -NoWelcome
# List all Custom Security Attribute definitions and check tagged Enterprise Apps
Get-MgDirectoryCustomSecurityAttributeDefinition |
  Select-Object AttributeSet, Name, Type, IsCollection, UsePreDefinedValuesOnly, Status | Format-Table -AutoSize
Get-MgServicePrincipal -Filter "customSecurityAttributes/AppGovernance/SecurityTier eq 'Tier0'" -Property Id,DisplayName,AppId,CustomSecurityAttributes -ConsistencyLevel eventual -CountVariable spCount |
  Select-Object DisplayName, AppId`,
    deployPs: `Connect-MgGraph -Scopes "CustomSecAttributeDefinition.ReadWrite.All","CustomSecAttributeAssignment.ReadWrite.All" -NoWelcome
# 1. Create Attribute Set & Predefined String Attribute
New-MgDirectoryAttributeSet -Id "AppGovernance" -Description "Application security tiering for Conditional Access" -MaxAttributesPerSet 25
New-MgDirectoryCustomSecurityAttributeDefinition -AttributeSet "AppGovernance" -Name "SecurityTier" -Type "String" -IsCollection:$false -UsePreDefinedValuesOnly:$true -IsSearchable:$true -Status "Available"
New-MgDirectoryCustomSecurityAttributeDefinitionAllowedValue -CustomSecurityAttributeDefinitionId "AppGovernance_SecurityTier" -Id "Tier0" -IsActive:$true
New-MgDirectoryCustomSecurityAttributeDefinitionAllowedValue -CustomSecurityAttributeDefinitionId "AppGovernance_SecurityTier" -Id "Tier1" -IsActive:$true

# 2. Assign Tier0 to a target Enterprise Application (Service Principal)
$spId = "<ServicePrincipal-ObjectId>"
Update-MgServicePrincipal -ServicePrincipalId $spId -BodyParameter @{
  customSecurityAttributes = @{
    AppGovernance = @{
      "@odata.type" = "#Microsoft.DirectoryServices.CustomSecurityAttributeValue"
      SecurityTier  = "Tier0"
    }
  }
}`,
  },

  {
    id: 'GRP-06',
    domainId: 'groups-licensing',
    scenarioTag: '6. Group Writeback v2 to AD DS',
    title: 'Group Writeback v2: Syncing Cloud Security & M365 Groups Back to On-Premises Active Directory for Hybrid ACLs',
    subtitle: 'Govern on-premises NTFS, VPN, and legacy app ACLs from Entra ID by writing cloud security groups back to AD DS',
    oneLiner:
      'Writes Entra cloud security and Microsoft 365 groups back to on-premises Active Directory for hybrid ACLs, VPNs, and legacy Kerberos apps.',
    theory: [
      {
        heading: 'What Group Writeback Is and the Problem It Solves',
        body: 'In hybrid enterprises modernizing toward cloud-first identity governance (Entitlement Management, Access Reviews, and Dynamic Security Groups), a stubborn blocker remains: legacy on-premises file shares (NTFS ACLs), SQL Server roles, RADIUS/VPN policies, and Kerberos-authenticated line-of-business apps can only evaluate **on-premises Active Directory (AD DS)** security groups. Historically, IT had to keep authoring those groups on-premises, sacrificing Entra\'s self-service Access Packages and automated Access Reviews. **Group Writeback** (Microsoft Entra Cloud Sync Group Provisioning to AD and Entra Connect Sync Group Writeback v2) solves this by synchronizing cloud-born Entra **Security Groups** and **Microsoft 365 Groups** back into a designated on-premises AD DS Organizational Unit, complete with their synchronized member lists.',
      },
      {
        heading: 'How Cloud Sync Group Provisioning vs. Connect Sync Group Writeback v2 Work Under the Hood',
        body: 'Microsoft now provides **two** mechanisms for writing cloud groups to AD DS, and understanding the transition is critical. **Entra Connect Sync Group Writeback v2** (enabled via `Set-ADSyncAADCompanyFeature -GroupWritebackV2 $true`) uses the on-premises Entra Connect sync engine on a 30-minute cycle to write M365 and Cloud Security Groups as Universal, Global, or Domain Local groups into a single target OU. However, Microsoft has deprecated Group Writeback v2 in Connect Sync for cloud security groups in favor of **Microsoft Entra Cloud Sync (Provisioning to Active Directory)**, which uses lightweight Cloud Provisioning Agents on a **20-minute** cycle, supports granular scoping filters, custom `sAMAccountName` / `CN` naming patterns, and multiple target OUs without requiring Exchange schema extensions for security groups.',
      },
      {
        heading: 'Key Concepts: Group Scope Types, Member Resolution, and `isAssignableToRole` Restrictions',
        body: 'When a cloud group is written back to AD DS, its on-premises **Group Scope** can be configured as **Universal**, **Global**, or **Domain Local** (Universal is the default and safest for multi-domain forests). Only **hybrid-synchronized users** (users who already exist in on-premises AD DS with a matching `onPremisesSecurityIdentifier` / `sourceAnchor`) are written into the on-premises group\'s `member` attribute; cloud-only users and B2B guests are silently skipped on-premises because AD DS has no local SID for them. Additionally, **Role-assignable groups** (`isAssignableToRole = true`) and **nested cloud groups** that are not themselves enabled for writeback cannot be written back to AD DS—preventing on-premises Domain Admins from hijacking Entra privileged role groups.',
      },
      {
        heading: 'Interactions With Entitlement Management, Access Reviews, Kerberos, and Exchange Hybrid',
        body: 'Pairing Group Writeback with **Microsoft Entra ID Governance** lets employees request access to on-premises file shares or VPNs through a cloud **Access Package**, go through manager approval, and undergo quarterly **Access Reviews**—with membership changes automatically flowing down to AD DS within 20–30 minutes. On-premises Windows clients pick up the new group SID in their **Kerberos TGT/service ticket** at next sign-in or Kerberos ticket refresh (`klist purge`). For **Microsoft 365 Groups** in Exchange Hybrid environments, writing M365 groups back as **Distribution Groups** preserves mail routing and GAL visibility for on-premises Exchange mailboxes (note: M365 Group writeback still requires Entra Connect Sync rather than Cloud Sync).',
      },
      {
        heading: 'Licensing, Limits, and Operational Guardrails',
        body: 'Writing back **Cloud Security Groups** (via Entra Cloud Sync or Connect Sync v2) requires **Microsoft Entra ID P1** (or P2). Writing back **Microsoft 365 Groups** also requires **Entra ID P1**. Entra Cloud Sync supports writing back security groups with up to **50,000 members** per group (Microsoft recommends keeping very large groups scoped thoughtfully to avoid AD replication storms) and runs on a **20-minute** provisioning interval. Group Writeback is **one-way from Entra to AD DS** for the written-back group: any manual membership edits made directly in Active Directory Users and Computers (ADUC) are overwritten on the next sync cycle.',
      },
      {
        heading: 'Design Guidance: Migrate Security Group Writeback to Cloud Sync & Protect the Target OU',
        body: 'For all new deployments of **Cloud Security Group** writeback, use **Microsoft Entra Cloud Sync (Microsoft Entra ID to Active Directory)** rather than legacy Connect Sync v2, while retaining Connect Sync only if you still need Exchange Hybrid **M365 Group** writeback. Create a dedicated, locked-down target OU (for example, `OU=CloudWrittenBackGroups,OU=Groups,DC=corp,DC=contoso,DC=com`) and deny manual write permissions to Helpdesk admins so nobody edits group membership in ADUC. Adopt a clear naming prefix (such as `CLD-`) via `CN` and `sAMAccountName` attribute mappings so on-premises server admins immediately recognize that the group\'s source of truth lives in Microsoft Entra ID.',
      },
    ],
    examples: [
      {
        title: 'Governing On-Premises File Server NTFS ACLs via Entra Access Packages',
        situation: 'A 4,500-seat logistics enterprise wanted business owners to self-manage access to 80 sensitive on-premises finance file shares with quarterly Access Reviews instead of filing Active Directory helpdesk tickets.',
        configuration: 'Engine: Entra Cloud Sync (`Microsoft Entra ID to Active Directory`)\nTarget OU: `OU=EntraManagedGroups,OU=Groups,DC=corp,DC=contoso,DC=com`\nGroup Type: Cloud Security Groups (`CLD-FS-Finance-*`) written back as `Universal Security` groups\nGovernance: Entra Entitlement Management Access Packages + 90-day Access Reviews\nNTFS ACL: On-premises file server grants Modify to `CORP\\CLD-FS-Finance-AP`',
        result: 'Helpdesk AD group tickets fell by 78%, and auditors gained a complete Entra approval and Access Review trail for on-premises NTFS shares.',
      },
      {
        title: 'Dynamic Entra Security Group Driving On-Premises VPN RADIUS Policy',
        situation: 'An energy company\'s on-premises Cisco/NPS VPN gateway evaluated an AD DS security group to authorize remote access, but manual onboarding caused delays for new hires and contractors.',
        configuration: 'Cloud Group: `CLD-VPN-ActiveEmployees` (Dynamic Security Group: `user.accountEnabled -eq true -and user.department -ne "Restricted"`)\nWriteback: Entra Cloud Sync scoped to `CLD-VPN-ActiveEmployees` → AD DS `Global Security` group\nSync Interval: `20 minutes`\nVPN Policy: NPS Network Policy matches `CORP\\CLD-VPN-ActiveEmployees`',
        result: 'New hybrid hires automatically received VPN authorization within 20 minutes of HR provisioning, and terminated users lost VPN group membership immediately on account disablement.',
      },
      {
        title: 'Hybrid Exchange Coexistence Retaining Connect Sync v2 for M365 Groups Only',
        situation: 'A university with 3,000 on-premises Exchange mailboxes needed cloud-created Microsoft 365 Groups (Teams) to be mailable from on-premises Outlook clients while moving security group writeback to Cloud Sync.',
        configuration: 'Connect Sync v2: Enabled exclusively for `Microsoft 365 Groups` (`WritebackConfiguration.IsEnabled = $true`, `TargetGroupType = "UniversalDistributionGroup"`)\nCloud Sync: Configured separately for `Cloud Security Groups` into `OU=CloudSecGroups,DC=edu,DC=contoso,DC=org`\nConflict Prevention: Distinct OUs and zero overlap between Connect Sync and Cloud Sync scopes',
        result: 'On-premises mailboxes routed mail cleanly to Teams M365 Groups while security group writeback ran on the modern Cloud Sync agent with zero sync collisions.',
      },
    ],
    license: 'Entra ID P1 / P2',
    minRole: 'Hybrid Identity Administrator / Group Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_Connect_Provisioning/CloudSyncMenuBlade/~/Configurations',
    steps: [
      {
        stepNumber: 1,
        title: 'Prepare Dedicated Target OU & Verify Cloud Sync Agent Permissions',
        where: 'On-Premises AD DS (ADUC) & Entra Admin Center → Hybrid management → Microsoft Entra Connect → Cloud Sync',
        screenshots: [
          {
            src: 'screenshots/hyb-cloud-sync-configs.png',
            caption: 'Managing Microsoft Entra Cloud Sync configurations for Entra-to-AD provisioning',
          },
          {
            src: 'screenshots/hyb-cloud-sync-ou-scope.png',
            caption: 'Scoping the target on-premises Organizational Unit for written-back cloud groups',
          },
        ],
        clicks: [
          '**Create Dedicated Target OU:** In Active Directory Users and Computers, create `OU=EntraWrittenBackGroups,OU=Groups,DC=corp,DC=contoso,DC=com` and ensure it is excluded from inbound AD-to-Entra sync loops if needed (Entra automatically tags written-back objects, but a dedicated OU keeps ACLs clean).',
          '**Verify gMSA Permissions:** Confirm the Cloud Sync Provisioning Agent\'s gMSA (`provAgentgMSA$`) has Create/Delete Group and Write Member permissions on the target OU.',
          '**Create Entra-to-AD Configuration:** In `Entra Admin Center → Cloud Sync → New configuration`, select `Microsoft Entra ID to Active Directory sync`.',
        ],
        fieldTable: {
          title: 'Entra Cloud Sync vs. Connect Sync Group Writeback v2 Comparison',
          headers: ['Capability', 'Entra Cloud Sync (Recommended)', 'Entra Connect Sync v2'],
          rows: [
            ['Cloud Security Groups', 'Supported (preferred modern engine)', 'Deprecated for security groups; migrate to Cloud Sync'],
            ['Microsoft 365 Groups', 'Not supported (use Connect Sync for Exchange Hybrid)', 'Supported (Universal Distribution / Security)'],
            ['Sync Cycle Latency', '`~20 minutes` incremental', '`~30 minutes` incremental'],
            ['Target OU & Naming Flexibility', 'Multiple OUs, custom `CN`/`sAMAccountName` expressions', 'Single target OU per forest, fixed DN pattern'],
            ['Role-Assignable Groups (`isAssignableToRole`)', 'Blocked by design (security boundary)', 'Blocked by design (security boundary)'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Configure Scoping Filters, Attribute Mappings & Accidental Delete Protection',
        where: 'Entra Admin Center → Cloud Sync → <Entra-to-AD Config> → Manage provisioning',
        screenshots: [
          {
            src: 'screenshots/hyb-sync-service-manager.png',
            caption: 'Verifying sync engine export rules and connector configuration',
          },
          {
            src: 'screenshots/hyb-prevent-accidental-deletes.png',
            caption: 'Enabling accidental deletion thresholds to prevent mass on-premises group removal',
          },
        ],
        clicks: [
          '**Select Group Scope:** Choose `Selected security groups` (pilot with 2–3 test groups before expanding) or a scoping filter matching a prefix such as `displayName STARTSWITH "CLD-"`.',
          '**Verify Attribute Mappings:** Confirm `parentDistinguishedName` points to your dedicated target OU, `groupScope` is set to `Universal` (or `Global`), and `sAMAccountName` respects the 20-character/64-character AD naming constraints without illegal characters.',
          '**Enable Accidental Deletion Prevention:** Configure `Prevent accidental deletions` (e.g., threshold `50` objects) so a misconfigured scoping filter cannot delete all written-back groups from AD DS.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Enable Writeback on Target Cloud Security Groups & Verify Members',
        where: 'Entra Admin Center → Identity → Groups → All groups',
        screenshots: [
          {
            src: 'screenshots/grp-create-new.png',
            caption: 'Creating a cloud security group (with isAssignableToRole = No) for AD DS writeback',
          },
          {
            src: 'screenshots/grp-status.png',
            caption: 'Checking group processing status and hybrid member eligibility',
          },
        ],
        clicks: [
          '**Create or Select Cloud Group:** Create a cloud Security Group (Assigned or Dynamic) ensuring `Microsoft Entra roles can be assigned to the group` is set to `No`.',
          '**Assign Hybrid Members:** Add hybrid-synced test users (users whose `On-premises sync enabled = Yes`); cloud-only users will not populate in AD DS.',
          '**Trigger Provisioning on Demand:** In the Cloud Sync configuration, use `Provision on demand` for one test group to validate creation in AD DS immediately without waiting 20 minutes.',
        ],
        fieldTable: {
          title: 'On-Premises Group Writeback Eligibility Rules',
          headers: ['Object / Group Characteristic', 'Written Back to AD DS?', 'Reason'],
          rows: [
            ['Cloud Security Group (Assigned or Dynamic)', 'Yes', 'Fully supported via Entra Cloud Sync.'],
            ['Role-Assignable Group (`isAssignableToRole = true`)', 'No (Blocked)', 'Prevents on-premises AD compromise from escalating into Entra privileged roles.'],
            ['Hybrid-Synced User Member', 'Yes', 'Resolved via `onPremisesSecurityIdentifier` / `onPremisesDistinguishedName`.'],
            ['Cloud-Only User or B2B Guest Member', 'No (Skipped)', 'No corresponding SID exists in on-premises Active Directory.'],
            ['Nested Cloud Group (not itself written back)', 'No (Skipped)', 'Target nested group must also be in writeback scope or flattened.'],
          ],
        },
      },
      {
        stepNumber: 4,
        title: 'Validate AD DS Export, Kerberos Token Membership & Sync Health',
        where: 'Entra Admin Center → Cloud Sync → Provisioning logs & On-Premises AD DS',
        screenshots: [
          {
            src: 'screenshots/hyb-export-errors-duplicate.png',
            caption: 'Inspecting export errors such as duplicate sAMAccountName collisions in AD DS',
          },
        ],
        clicks: [
          '**Inspect Provisioning Logs:** Open `Provisioning logs` on the Entra-to-AD configuration and verify `Action = Create` and `Status = Success` for the test group.',
          '**Verify in AD DS:** Run `Get-ADGroup -Identity "CLD-*" -Properties Members,DistinguishedName` on a Domain Controller to verify the group object and member list.',
          '**Test Kerberos Token Refresh:** Have a pilot user run `klist purge` (or sign out/in) and run `whoami /groups` to confirm the written-back group SID appears in their Windows access token.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Cloud-First Governance Over On-Premises Resources',
          text: 'Use Group Writeback whenever you want Entra Entitlement Management, Dynamic Groups, or Access Reviews to govern on-premises NTFS shares, SQL roles, or VPNs.',
        },
        {
          label: 'Hybrid Exchange Coexistence',
          text: 'Use Connect Sync v2 M365 Group Writeback when on-premises Exchange mailboxes must send mail to cloud-created Microsoft 365 Groups.',
        },
      ],
      exclusions: [
        {
          tag: 'SECURITY BOUNDARY',
          color: 'rose',
          item: 'Never Attempt to Bypass the `isAssignableToRole` Writeback Block',
          note: 'Writing privileged Entra role groups to AD DS violates Tier-0 cloud/on-prem separation; keep Entra privileged groups strictly cloud-only.',
        },
        {
          tag: 'NO DUAL-ENGINE OVERLAP',
          color: 'amber',
          item: 'Do Not Write the Same Group With Both Connect Sync v2 and Cloud Sync',
          note: 'Running both engines against the same cloud security group causes `sAMAccountName` conflicts and alternating attribute overwrites.',
        },
      ],
      nuances: [
        {
          title: 'Manual ADUC Edits Are Silently Overwritten on the Next Cycle',
          body: 'Entra ID is the sole authority for written-back groups. If an on-premises admin manually adds a user to the group in ADUC, Cloud Sync removes that user on the next 20-minute cycle. Lock down ADUC write ACLs on the target OU.',
        },
        {
          title: 'Cloud-Only Users and B2B Guests Are Silently Skipped Without Failing the Group Sync',
          body: 'If a cloud security group contains 80 hybrid users and 5 cloud-only users, the group writes back cleanly with 80 AD DS members. Always verify user `OnPremisesSyncEnabled` status when troubleshooting missing on-premises access.',
        },
        {
          title: 'Kerberos Token Size and `klist` Caching',
          body: 'After Cloud Sync writes a user into an AD DS group, Windows endpoints do not see the new SID until the user acquires a fresh Kerberos TGT (lock/unlock is insufficient; sign-out/sign-in or `klist purge` is required).',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Cloud Security Group fails to write back with `HybridSynchronizationActiveDirectoryObjectAlreadyExists`',
        cause: 'An existing on-premises AD DS group already uses the same `sAMAccountName` or `CN` in the target domain.',
        fix: 'Adjust the Cloud Sync `sAMAccountName` expression to include a unique prefix (e.g., `Append("CLD-", [displayName])`) or rename the conflicting legacy AD group.',
        verify: 'Run `Provision on demand` for the group and confirm `Provisioning logs` reports `Status: Success` with the AD DS `DistinguishedName`.',
      },
      {
        issue: 'Written-back group exists in AD DS, but specific users are missing from its `Members` tab',
        cause: 'The missing users are cloud-only (`onPremisesSyncEnabled == false`) or B2B guest accounts with no corresponding on-premises AD DS SID.',
        fix: 'Confirm the user is a hybrid-synced account (`Get-MgUser -UserId <UPN> -Property OnPremisesSyncEnabled,OnPremisesSecurityIdentifier`); cloud-only users cannot be members of AD DS groups.',
        verify: 'Test with a confirmed hybrid-synced user and verify `Get-ADGroupMember -Identity <GroupName>` includes their AD account.',
      },
      {
        issue: 'Provisioning fails with `ActiveDirectoryInsufficientAccessRights` on the target OU',
        cause: 'The Cloud Sync Provisioning Agent\'s gMSA (`provAgentgMSA$`) lacks delegated `Create/Delete Group objects` and `Write Members` permissions on the target OU.',
        fix: 'Delegate full control over `Group` descendant objects on the target OU to the Cloud Sync gMSA account in ADUC.',
        verify: 'Re-run `Provision on demand` in Entra Admin Center and confirm the group object is created in the target OU.',
      },
      {
        issue: 'Cloud group cannot be selected or fails writeback with `RoleAssignableGroupNotSupported`',
        cause: 'The group has `isAssignableToRole = true`, which Entra blocks from writeback to prevent on-premises privilege escalation into Entra admin roles.',
        fix: 'Create a standard non-role-assignable cloud security group (`isAssignableToRole = false`) specifically for the on-premises resource ACL.',
        verify: 'Run `Get-MgGroup -GroupId <Id> -Property IsAssignableToRole` and confirm it is `False` (or null), then re-test provisioning.',
      },
      {
        issue: 'User appears in `Get-ADGroupMember` on-premises but still receives `Access Denied` on the NTFS file share',
        cause: 'The user\'s Windows workstation still holds a cached Kerberos TGT issued before the group membership synced to AD DS.',
        fix: 'Have the user sign out and back in to Windows (or run `klist purge` followed by re-accessing the UNC share) to refresh their Kerberos ticket.',
        verify: 'Run `whoami /groups | findstr /i "CLD-"` on the user\'s workstation and confirm the written-back group SID is present in the token.',
      },
      {
        issue: 'Cloud Sync quarantine triggers after changing the group scoping filter',
        cause: 'Narrowing the scoping filter exceeded the `Prevent accidental deletions` threshold, causing Entra Cloud Sync to pause exports to protect AD DS.',
        fix: 'Review the intended scope change, inspect `Provisioning logs` to confirm deletions are intentional, and click `Allow deletes` (or restore the broader filter) to clear quarantine.',
        verify: 'Confirm the Cloud Sync job status returns from `Quarantined` to `Healthy` and incremental cycles resume.',
      },
      {
        issue: 'Connect Sync v2 `GroupWritebackV2` fails to write back an M365 Group with `InsufficientPermissions` on AD container',
        cause: 'The Entra Connect AD DS connector account (`MSOL_...`) was not granted writeback permissions via `Set-ADSyncUnifiedGroupWritebackPermissions`.',
        fix: 'Run `Import-Module "C:\\Program Files\\Microsoft Azure Active Directory Connect\\AdSyncConfig\\AdSyncConfig.psm1"` and execute `Set-ADSyncUnifiedGroupWritebackPermissions -ADConnectorAccountName <MSOL_Account> -ADConnectorAccountDomain <Domain> -ADObjectDN "<TargetOU_DN>"`.',
        verify: 'Trigger `Start-ADSyncSyncCycle -PolicyType Delta` and confirm the M365 group appears in the target OU without export errors in `miisclient.exe`.',
      },
    ],
    diagnosticKql: `AADProvisioningLogs
| where TimeGenerated > ago(7d)
| where ServicePrincipalName has "Active Directory" or JobId startswith "AD2AAD" or JobId startswith "AAD2AD"
| extend GroupName = tostring(SourceIdentity.displayName),
         ResultStatus = tostring(ResultType),
         ErrCode = tostring(StatusInfo.errorCode)
| summarize Events=count() by Action, GroupName, ResultStatus, ErrCode
| order by Events desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Group.Read.All" -NoWelcome
# Audit cloud security groups eligible for AD DS writeback (excluding role-assignable groups)
Get-MgGroup -Filter "securityEnabled eq true and onPremisesSyncEnabled ne true" -ConsistencyLevel eventual -CountVariable grpCount -Property Id,DisplayName,GroupTypes,IsAssignableToRole,WritebackConfiguration |
  Where-Object { $_.IsAssignableToRole -ne $true } |
  Select-Object DisplayName, Id, @{N='Dynamic';E={$_.GroupTypes -contains 'DynamicMembership'}}, @{N='WritebackV2';E={$_.WritebackConfiguration.IsEnabled}} | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Group.ReadWrite.All" -NoWelcome
# Create a cloud-first security group ready for Entra Cloud Sync writeback to AD DS
$grp = New-MgGroup -DisplayName "CLD-FS-Finance-ReadOnly" \`
  -MailEnabled:$false -MailNickname "CLD-FS-Finance-ReadOnly" \`
  -SecurityEnabled:$true -IsAssignableToRole:$false \`
  -Description "Cloud-governed security group written back to AD DS via Entra Cloud Sync"
Write-Host "Created Cloud Group ObjectId: $($grp.Id) — add to Cloud Sync Entra-to-AD scoping filter."`,
  },

  {
    id: 'DEV-04',
    domainId: 'devices-lifecycle',
    scenarioTag: '4. macOS Platform SSO & Linux Join',
    title: 'Non-Windows Endpoints: macOS Platform SSO (PSSO Secure Enclave) & Linux Intune/Entra Registration',
    subtitle: 'Deliver phishing-resistant Secure Enclave SSO on macOS and compliant Entra device registration on Ubuntu/RHEL Linux desktops',
    oneLiner:
      'Configures macOS Platform SSO with Secure Enclave keys and Linux Intune/Entra device registration to enforce compliant-device Conditional Access.',
    theory: [
      {
        heading: 'What macOS Platform SSO and Linux Entra Registration Solve',
        body: 'Modern engineering and creative fleets routinely include 20–50% macOS and Linux workstations alongside Windows. Historically, non-Windows endpoints suffered from frequent browser re-authentication prompts, disconnected local Mac passwords, and blind spots in **Conditional Access** where IT had to exclude macOS or Linux from `Require compliant device` policies. **macOS Platform SSO (PSSO)** integrates Apple\'s native `Extensible Single Sign-On` framework directly with Microsoft Entra ID and the Mac\'s **Secure Enclave**, issuing hardware-bound Primary Refresh Tokens (PRTs) and optionally synchronizing local macOS login credentials. On **Linux** (Ubuntu LTS and RHEL), the **Microsoft Intune app** and **Microsoft Identity Broker** register the endpoint in Entra ID and issue device-bound tokens to Microsoft Edge so Linux developers satisfy the same Zero Trust device-compliance bar.',
      },
      {
        heading: 'How macOS Platform SSO (Secure Enclave) and Linux Broker Architecture Work Under the Hood',
        body: 'On **macOS 13+** (recommended macOS 14 Sonoma / 15 Sequoia), an Intune MDM profile configures Apple\'s `com.apple.extensiblesso` payload pointing to Microsoft\'s Enterprise SSO plug-in (`com.microsoft.CompanyPortalMac.ssoextension`). When configured in **Secure Enclave** mode, macOS generates a non-exportable asymmetric device key and user-signing key inside the Apple Silicon/T2 Secure Enclave and registers the public key with Entra ID. Upon Mac unlock (Touch ID or local password), the OS obtains an Entra **PRT** backed by that Secure Enclave key—satisfying **Phishing-resistant MFA** (`Authentication Strength`) across Safari, Chrome, Edge, and Microsoft 365 apps. On **Linux**, `intune-portal` registers the host in Entra ID and runs compliance scripts (disk encryption, OS version, password policy), while `microsoft-identity-broker` (communicating over D-Bus) brokers Entra PRT-equivalent tokens to **Microsoft Edge for Linux**.',
      },
      {
        heading: 'Key Concepts: PSSO Authentication Methods, Account Creation, and Linux Distro Boundaries',
        body: 'macOS Platform SSO supports three authentication modes: **Secure Enclave** (hardware-bound phishing-resistant key; Microsoft\'s recommended default), **Password** (synchronizes the local macOS account password with the user\'s Entra password), and **Smart Card** (PIV/CBA certificate authentication). On macOS 14+, PSSO also supports **Create new local user accounts** at the FileVault/login window using Entra credentials—ideal for shared or newly provisioned Macs. On Linux, Microsoft officially supports **Ubuntu Desktop 22.04 / 24.04 LTS** and **Red Hat Enterprise Linux (RHEL) 8 / 9** with GNOME desktop; unlike macOS PSSO, Linux registration does not replace local PAM/login authentication and brokers SSO tokens primarily through **Microsoft Edge** (plus VS Code/Azure CLI via broker integrations).',
      },
      {
        heading: 'Interactions With Conditional Access, Intune Compliance, and Authentication Strengths',
        body: 'Once a Mac completes Platform SSO registration, its Entra device record carries a valid `DeviceId`, `MDM = Microsoft Intune`, and `Compliant = Yes` (after Intune evaluates FileVault encryption, firewall, and OS patch level). Conditional Access policies requiring **Require device to be marked as compliant** and **Phishing-resistant MFA** evaluate the Secure Enclave-backed PRT seamlessly—eliminating repeated Authenticator prompts. On Linux, Intune evaluates LUKS full-disk encryption, distribution version, and custom shell-based compliance scripts; Conditional Access policies targeting `Linux` + `Require compliant device` pass when the user accesses corporate web apps through **Microsoft Edge for Linux** signed into their work profile.',
      },
      {
        heading: 'Licensing, Prerequisites, and Platform Limits',
        body: 'Both macOS Platform SSO and Linux Intune management require **Microsoft Intune Plan 1** (included in M365 E3/E5 or EMS E3) and **Microsoft Entra ID P1** for Conditional Access device compliance enforcement. macOS PSSO requires **macOS 13.0+** (macOS 14+ for account creation and enhanced Secure Enclave UX), **Company Portal v5.2404.0+**, and Intune MDM enrollment (Automated Device Enrollment via Apple Business Manager is strongly recommended). Linux registration requires `intune-portal`, `microsoft-identity-broker`, and `microsoft-edge-stable` installed from Microsoft\'s signed `apt`/`dnf` repository. Entra\'s default per-user device quota (**50 devices** max in `Device settings`) applies equally to macOS and Linux registrations.',
      },
      {
        heading: 'Design Guidance: Choose Secure Enclave Mode Over Password Sync on macOS',
        body: 'Prefer **Secure Enclave** mode for macOS Platform SSO over Password mode whenever possible: Secure Enclave unlocks hardware-bound **Phishing-resistant MFA** via Touch ID and avoids exposing Entra passwords to local macOS login prompts. Use **Password** mode only if your organization strictly requires the local Mac login password to stay synchronized with Entra password changes (note that Password mode alone does not satisfy phishing-resistant MFA without FIDO2/Passkey or CBA). For Linux developer workstations, scope a dedicated Conditional Access policy requiring **Compliant device** on `Linux` with **Microsoft Edge** as the supported browser, and document a clean onboarding script so engineers install `intune-portal` and LUKS encryption during initial imaging.',
      },
    ],
    examples: [
      {
        title: '1,200-Mac Engineering Organization Deploying PSSO Secure Enclave for Phishing-Resistant MFA',
        situation: 'A software company with 1,200 MacBook Pros wanted to enforce Phishing-resistant MFA and compliant-device Conditional Access on macOS without purchasing 1,200 physical YubiKeys.',
        configuration: 'Intune Settings Catalog: `Platform SSO` → `Authentication Method = Secure Enclave`\nExtension ID: `com.microsoft.CompanyPortalMac.ssoextension`\nUse Shared Device Keys: `True` | Registration Token: `{{DEVICEREGISTRATION}}`\nConditional Access: Target `macOS` → Grant `Require compliant device` + `Authentication Strength: Phishing-resistant MFA`',
        result: 'Engineers registered Secure Enclave keys in under 60 seconds after Company Portal sign-in, cutting macOS MFA prompts by 94% while achieving 100% phishing-resistant authentication.',
      },
      {
        title: '400 Ubuntu 24.04 Developer Laptops Enforcing Intune Compliance in Conditional Access',
        situation: 'A cloud infrastructure firm previously excluded `Linux` from its `Require compliant device` Conditional Access policy, creating an unmonitored gap for accessing GitHub Enterprise and Azure Portal.',
        configuration: 'OS Baseline: Ubuntu 24.04 LTS with LUKS full-disk encryption\nPackages: `intune-portal`, `microsoft-identity-broker`, `microsoft-edge-stable`\nIntune Compliance Policy (Linux): `Require device encryption = Yes`, `Min OS = 22.04`, custom compliance script verifying `ufw` active\nConditional Access: Include `Linux` → Grant `Require compliant device`',
        result: 'All 400 Linux laptops enrolled in Intune within 10 days, and unencrypted or personal Linux machines were blocked from accessing Azure Portal and corporate source code.',
      },
      {
        title: 'Shared Creative-Lab Macs Using PSSO Account Creation (macOS 14+)',
        situation: 'A media studio operated 60 shared Mac Studio workstations where rotating video editors previously used a generic local admin account with zero individual auditability.',
        configuration: 'macOS Version: `14.5+` (ADE-enrolled via Apple Business Manager)\nPlatform SSO: `Authentication Method = Password`, `Create New User at Login = Enabled`, `User Account Type = Standard`\nEntra Group Mapping: `SG-Mac-StandardUsers` → Standard local account; `SG-Mac-Admins` → Admin',
        result: 'Editors signed in directly at the macOS login window with their corporate Entra UPNs, automatically creating individual audited standard macOS profiles with instant M365 SSO.',
      },
    ],
    license: 'Entra ID P1 + Microsoft Intune Plan 1 (M365 E3/E5)',
    minRole: 'Intune Administrator / Cloud Device Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_Devices/DevicesMenuBlade/~/Devices/menuId~/',
    steps: [
      {
        stepNumber: 1,
        title: 'Verify Entra Device Registration Settings & Platform Prerequisites',
        where: 'Entra Admin Center → Identity → Devices → Overview → Device settings',
        screenshots: [
          {
            src: 'screenshots/dev-settings.png',
            caption: 'Checking Entra Device settings, join scope, and per-user maximum device quota',
          },
        ],
        clicks: [
          '**Confirm Join & Registration Scope:** Open `Devices → Device settings` and verify target users are allowed to register/join devices (`All` or scoped security group) and have sufficient `Maximum number of devices per user` headroom.',
          '**Enable Authentication Methods:** Under `Protection → Authentication methods → Policies`, ensure `FIDO2 / Passkey` or `Microsoft Authenticator` is enabled for initial PSSO bootstrap.',
          '**Verify Intune MDM Scope:** Confirm Intune MDM user scope covers your macOS and Linux user groups.',
        ],
        fieldTable: {
          title: 'macOS Platform SSO Authentication Modes Compared',
          headers: ['PSSO Mode', 'Credential Mechanism', 'Satisfies Phishing-Resistant MFA?', 'Best Fit'],
          rows: [
            ['`Secure Enclave` (Recommended)', 'Hardware-bound asymmetric key in Apple Secure Enclave + Touch ID / local PIN', 'Yes (hardware-backed PRT)', 'Corporate 1:1 MacBooks enforcing Zero Trust & Phishing-resistant MFA'],
            ['`Password`', 'Synchronizes local macOS login password with Entra ID password', 'No (requires separate MFA/Passkey)', 'Environments requiring Entra-synced local Mac login passwords or shared Macs'],
            ['`Smart Card`', 'PIV / Certificate-Based Authentication (CBA) smart card', 'Yes (CBA phishing-resistant)', 'Defense, federal, and high-assurance smart-card mandates'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Deploy macOS Platform SSO (Secure Enclave) Profile via Intune & Verify Registration',
        where: 'Intune Admin Center → Devices → macOS → Configuration → Settings catalog & Entra Devices',
        screenshots: [
          {
            src: 'screenshots/dev-all-devices.png',
            caption: 'Verifying macOS and Linux endpoints appear as Entra Registered/Joined and Compliant',
          },
          {
            src: 'screenshots/dev-details.png',
            caption: 'Inspecting device Join Type, MDM authority, and Compliance state on the device blade',
          },
        ],
        clicks: [
          '**Deploy Company Portal for macOS:** Assign the latest `Company Portal` pkg to all macOS devices so the `com.microsoft.CompanyPortalMac.ssoextension` binary is installed.',
          '**Create Settings Catalog Profile:** In Intune (`macOS → Configuration → Settings catalog`), search `Extensible Single Sign On (SSO)` and configure `Extension Identifier = com.microsoft.CompanyPortalMac.ssoextension`, `Team Identifier = UBF8T346G9`, `Type = Redirect`, `URLs = https://login.microsoftonline.com`, and `Platform SSO → Authentication Method = Secure Enclave`.',
          '**Complete User Registration:** After the profile lands, the user clicks the macOS `Registration Required` notification, authenticates once with Entra MFA, and binds the Secure Enclave key.',
          '**Validate on Device:** Run `app-sso platform -s` in macOS Terminal to confirm `registrationCompleted = 1` and `loginType = UserSecureEnclaveKey`.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Enroll Linux Workstations & Enforce Cross-Platform Compliant-Device Conditional Access',
        where: 'Linux Endpoint (`intune-portal`) & Entra Admin Center → Protection → Conditional Access',
        screenshots: [
          {
            src: 'screenshots/ad-ca-create-new.png',
            caption: 'Targeting macOS and Linux device platforms in a compliant-device Conditional Access policy',
          },
          {
            src: 'screenshots/ca-policies-list.png',
            caption: 'Validating unified Zero Trust device compliance coverage across Windows, macOS, and Linux',
          },
        ],
        clicks: [
          '**Install Linux Intune & Broker Packages:** On Ubuntu 22.04/24.04 LTS or RHEL 8/9, add Microsoft\'s package repo and install `intune-portal` (which pulls `microsoft-identity-broker`) and `microsoft-edge-stable`.',
          '**Register & Evaluate Compliance:** Launch `intune-portal`, sign in with corporate Entra credentials, and wait for Intune to verify LUKS encryption and OS compliance.',
          '**Enable Conditional Access for macOS & Linux:** Update your `Require compliant device` Conditional Access policy to include `macOS` and `Linux` under `Conditions → Device platforms` (start in `Report-only` mode to validate browser/app sign-ins).',
        ],
        fieldTable: {
          title: 'Linux vs. macOS Entra Device Capabilities',
          headers: ['Capability', 'macOS (Platform SSO)', 'Linux (Ubuntu LTS / RHEL)'],
          rows: [
            ['Entra Device Registration & Intune Compliance', 'Supported (`Microsoft Entra registered` / PSSO)', 'Supported (`Microsoft Entra registered` via `intune-portal`)'],
            ['Browser SSO & Device Claim Passing', 'Safari, Edge, Chrome (native OS SSO extension)', 'Microsoft Edge for Linux (via `microsoft-identity-broker`)'],
            ['Hardware-Backed Phishing-Resistant PRT', 'Yes (`Secure Enclave` mode)', 'No (uses brokered PRT; pair with FIDO2 Passkey for phishing-resistant MFA)'],
            ['OS Login / Local Password Sync', 'Optional (`Password` mode + Account Creation)', 'Not supported by Intune Linux agent'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Zero Trust Parity Across Mixed-OS Fleets',
          text: 'Apply to eliminate Conditional Access exclusions for macOS and Linux engineering workstations.',
        },
        {
          label: 'Phishing-Resistant MFA on macOS Without Hardware Tokens',
          text: 'Use PSSO Secure Enclave mode to leverage Apple Silicon / T2 hardware keys already built into corporate MacBooks.',
        },
      ],
      exclusions: [
        {
          tag: 'NON-EDGE LINUX BROWSERS',
          color: 'amber',
          item: 'Firefox and Chrome on Linux Do Not Pass Device Compliance Claims via Identity Broker',
          note: 'Linux users must access Conditional Access-protected web apps using **Microsoft Edge for Linux** signed into their Entra work profile.',
        },
        {
          tag: 'UNSUPPORTED LINUX DISTROS',
          color: 'rose',
          item: 'Arch, Fedora, and Non-LTS Ubuntu Builds Are Unsupported for Intune Compliance',
          note: 'Standardize corporate Linux desktops on Ubuntu 22.04/24.04 LTS or RHEL 8/9 GNOME to maintain reliable `intune-portal` compliance.',
        },
      ],
      nuances: [
        {
          title: 'Do Not Deploy Both Legacy Enterprise SSO and Conflicting PSSO Profiles',
          body: 'Assigning two separate `com.apple.extensiblesso` payloads to the same Mac causes macOS to reject or unpredictably override the Platform SSO extension. Consolidate Enterprise SSO and Platform SSO settings into a single Settings Catalog profile.',
        },
        {
          title: 'macOS PSSO Requires Non-User-Approved (Supervised) MDM for Silent Registration',
          body: 'While PSSO works on user-enrolled Macs, Apple Automated Device Enrollment (ADE / Supervised) provides the cleanest Secure Enclave registration and enables FileVault + login-window account creation.',
        },
        {
          title: 'Linux `microsoft-identity-broker` Runs Per-User Over D-Bus',
          body: 'If a Linux user runs Edge under `sudo`, inside a sandboxed Flatpak/Snap without D-Bus broker access, or in a headless SSH session, Edge cannot reach `microsoft-identity-broker` and Conditional Access sees an unregistered device.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'macOS never displays the `Registration Required` Platform SSO notification',
        cause: 'Either Company Portal is outdated (`< 5.2404.0`), the `com.apple.extensiblesso` profile has a conflicting legacy SSO payload, or `Platform SSO` keys were omitted.',
        fix: 'Remove duplicate legacy Enterprise SSO profiles, update Company Portal on the Mac, and verify the PSSO Settings Catalog profile applied in `System Settings → Privacy & Security → Profiles`.',
        verify: 'Run `app-sso platform -s` in Terminal and confirm the Entra PSSO extension is loaded and awaiting or completing registration.',
      },
      {
        issue: 'macOS PSSO registration fails with `Error -1000` or `Secure Enclave key creation failed`',
        cause: 'The Mac is running inside an unsupported VM without a virtual Secure Enclave, or the user\'s Entra account hit the tenant\'s `Maximum number of devices per user` quota.',
        fix: 'Delete stale devices for the user in Entra `Devices`, confirm the endpoint is physical Apple Silicon/T2 hardware (or switch VM test profiles to `Password` mode), and retry registration.',
        verify: 'Run `app-sso platform -s` and confirm `deviceSigningKey` and `userSigningKey` both report valid Secure Enclave keys.',
      },
      {
        issue: 'macOS Chrome or Safari sign-ins fail Conditional Access `Require compliant device` despite PSSO being active',
        cause: 'Chrome requires the `Microsoft Single Sign On` extension policy (`AllowCloudAuthentication` / native SSO integration) or Safari/Chrome is using an incognito profile that suppresses OS-level SSO extension hooks.',
        fix: 'Test in a standard (non-private) Safari or Edge window and ensure the Intune PSSO profile includes `https://login.microsoftonline.com` and `https://login.microsoft.com` in URLs.',
        verify: 'Check `SigninLogs` for the sign-in event and confirm `DeviceDetail.isCompliant == true` and `DeviceDetail.deviceId` is populated.',
      },
      {
        issue: 'Linux user on Ubuntu 24.04 fails Conditional Access with `AADSTS53000` (Device not compliant)',
        cause: 'The user opened the app in Firefox/Chrome or a Snap-packaged browser instead of the `.deb` `microsoft-edge-stable` package signed into their Entra work profile.',
        fix: 'Install `microsoft-edge-stable` from Microsoft\'s `apt` repo, sign in to the Edge work profile, and ensure `systemctl --user status microsoft-identity-broker` is `active (running)`.',
        verify: 'Access `https://portal.azure.com` in Edge for Linux and verify `SigninLogs` shows `DeviceDetail.operatingSystem == "Linux"` and `isCompliant == true`.',
      },
      {
        issue: 'Linux `intune-portal` reports `Not compliant` for disk encryption even though disk is encrypted',
        cause: 'Intune\'s Linux compliance check validates standard LUKS encryption on the root/home partition; custom non-LUKS encryption or unmounted/non-standard LVM layouts can fail detection.',
        fix: 'Inspect local compliance logs in `~/.cache/intune-portal/` and verify `lsblk -f` shows `crypto_LUKS` on the system volume.',
        verify: 'Click `Check status` in `intune-portal` and confirm the device transitions to `Compliant` in both Intune and Entra `Devices`.',
      },
      {
        issue: 'macOS `Phishing-resistant MFA` Conditional Access policy still prompts for Authenticator after PSSO setup',
        cause: 'The PSSO profile was configured with `Authentication Method = Password` instead of `Secure Enclave`, or the user has not yet re-authenticated since PSSO registration completed.',
        fix: 'Switch the PSSO profile to `Secure Enclave` (or pair with a Passkey), lock/unlock the Mac to refresh the PRT, and re-test.',
        verify: 'Inspect `SigninLogs → Authentication Details` and confirm `Authentication Method` reflects `Platform credential` / phishing-resistant strength with `ResultType == 0`.',
      },
      {
        issue: 'Duplicate macOS device records appear in Entra ID after wiping and re-enrolling a Mac',
        cause: 'The previous Entra device registration was not retired/deleted in Intune before re-enrollment, leaving an orphaned stale record alongside the new PSSO registration.',
        fix: 'Use Intune `Wipe` / `Retire` before reassigning Macs and run automated stale-device cleanup rules for macOS/Linux objects older than 90 days.',
        verify: "Run `Get-MgDevice -Filter \"displayName eq '<MacName>'\"` and confirm only one active, compliant device object exists.",
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(7d)
| extend OS = tostring(DeviceDetail.operatingSystem),
         IsCompliant = tostring(DeviceDetail.isCompliant),
         DeviceId = tostring(DeviceDetail.deviceId)
| where OS has_any ("MacOs", "Linux")
| summarize SignIns=count(), CompliantSignIns=countif(IsCompliant == "true"), MissingDeviceId=countif(isempty(DeviceId)) by OS, AppDisplayName, ResultType
| order by SignIns desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Device.Read.All" -NoWelcome
# Audit macOS and Linux Entra device registration and compliance posture
Get-MgDevice -All -Property DisplayName,OperatingSystem,OperatingSystemVersion,TrustType,IsCompliant,IsManaged,ApproximateLastSignInDateTime |
  Where-Object { $_.OperatingSystem -match "Mac|Linux" } |
  Select-Object DisplayName, OperatingSystem, OperatingSystemVersion, TrustType, IsCompliant, IsManaged, ApproximateLastSignInDateTime |
  Sort-Object OperatingSystem, DisplayName | Format-Table -AutoSize`,
    deployPs: `# Verification & onboarding helper for Ubuntu 24.04 LTS (run on Linux endpoint, not Windows):
# curl https://packages.microsoft.com/keys/microsoft.asc | gpg --dearmor > microsoft.gpg
# sudo install -o root -g root -m 644 microsoft.gpg /usr/share/keyrings/
# sudo apt-get update && sudo apt-get install -y intune-portal microsoft-edge-stable

# On Entra side: create a dynamic device group for compliant macOS & Linux endpoints
Connect-MgGraph -Scopes "Group.ReadWrite.All" -NoWelcome
New-MgGroup -DisplayName "DG-Devices-NonWindows-Managed" \`
  -MailEnabled:$false -MailNickname "DG-Devices-NonWindows-Managed" \`
  -SecurityEnabled:$true -GroupTypes @("DynamicMembership") \`
  -MembershipRule '(device.deviceOSType -eq "MacMDM") -or (device.deviceOSType -eq "Linux")' \`
  -MembershipRuleProcessingState "On"`,
  },

  {
    id: 'DEV-05',
    domainId: 'devices-lifecycle',
    scenarioTag: '5. Autopilot Device Prep (v2) vs. Classic',
    title: 'Windows Autopilot Device Preparation (v2) vs. Classic Hardware Hash: Identity Registration & Dynamic Group Differences',
    subtitle: 'Transition from 4K hardware-hash CSVs and dynamic ZTDId groups to instant assigned-group Windows Autopilot Device Preparation',
    oneLiner:
      'Contrasts Windows Autopilot Device Preparation (v2) assigned-group provisioning against Classic hardware-hash dynamic groups and corporate identifiers.',
    theory: [
      {
        heading: 'What Windows Autopilot Device Preparation (v2) Is and the Problem It Solves',
        body: '**Classic Windows Autopilot** revolutionized Windows provisioning by letting OEMs upload a 4,000-byte **Hardware Hash** (`ZTDId`) to Intune so a factory-sealed PC automatically joined Entra ID and enrolled in Intune during Out-of-Box Experience (OOBE). However, Classic Autopilot accumulated operational pain points: OEM hash upload delays, manual `Get-WindowsAutopilotInfo` CSV harvests, **Entra Dynamic Device Group** evaluation lag (often 15–60+ minutes) before the Autopilot profile synced down, and opaque ESP (Enrollment Status Page) timeouts. **Windows Autopilot Device Preparation (v2)** redesigns the pipeline from the ground up—eliminating hardware hashes and dynamic groups in favor of **user-driven Entra ID Join**, an **assigned security group** owned by the `Intune Provisioning Client` service principal, and real-time deployment monitoring.',
      },
      {
        heading: 'How Autopilot v2 Identity Registration Differs From Classic ZTDId Under the Hood',
        body: 'In **Classic Autopilot**, a pre-created Entra device stub (`physicalIds` containing `[ZTDId]:<guid>` and optional `[OrderID]:<GroupTag>`) exists in Entra ID **before** the user ever unboxes the laptop; an Entra Dynamic Device Group matches that `ZTDId`/`OrderID` and assigns an Autopilot Deployment Profile and ESP. In **Autopilot Device Preparation (v2)**, **no pre-created Entra device stub exists**. When the user signs into Windows 11 OOBE with their corporate Entra credentials, Windows performs standard Entra ID Join + Intune automatic enrollment, checks whether the user is targeted by a **Device Preparation Policy**, and then the **`Intune Provisioning Client`** enterprise app (`f1346770-5b25-470b-88bd-d5744ab7952c`) **immediately adds the newly joined device object to the designated assigned security group**—instantly triggering targeted apps and PowerShell scripts with zero dynamic group evaluation delay.',
      },
      {
        heading: 'Key Concepts: Assigned Device Group Ownership, Corporate Identifiers, and Supported Scenarios',
        body: 'The single most important Entra prerequisite for Autopilot v2 is setting **`Intune Provisioning Client`** (`f1346770-5b25-470b-88bd-d5744ab7952c`) as the **Owner** of the target **assigned** security group (Dynamic groups are explicitly unsupported as the v2 device group). Because v2 does not use hardware hashes, blocking personal Windows devices from enrolling requires **Corporate Device Identifiers** (uploading `Manufacturer, Model, Serial Number` CSVs into Intune) combined with Intune Enrollment Platform Restrictions that block personal Windows enrollment. Currently, Autopilot Device Preparation (v2) focuses on **User-driven Microsoft Entra Join** on **Windows 11 22H2/23H2/24H2+** (with specific KB updates); **Hybrid Entra Join**, **Self-deploying mode**, and **Pre-provisioning (White Glove)** remain Classic Autopilot workloads until v2 feature parity expands.',
      },
      {
        heading: 'Interactions With Entra Device Settings, Conditional Access, and App/Script Targeting',
        body: 'Because Autopilot v2 relies on standard user-driven Entra ID Join, **Entra Device Settings** (`Users may join devices to Microsoft Entra`) and **Intune MDM User Scope** must include the provisioning users. During OOBE, **Conditional Access** policies requiring `Compliant device` or blocking enrollment must exclude `Microsoft Intune Enrollment` (`d4ebce55-015a-49b5-a083-c84d1797ae8c`)—while still enforcing MFA if desired. Inside the Device Preparation Policy, administrators explicitly select up to **10 managed apps** and **10 PowerShell scripts** (targeted to the assigned device group) that must complete during OOBE, replacing Classic Autopilot\'s fragile Win32 + LOB app mixing issues with deterministic, logged execution.',
      },
      {
        heading: 'Licensing, OS Requirements, and Platform Limits',
        body: 'Both Classic Autopilot and Autopilot Device Preparation (v2) require **Microsoft Entra ID P1** (for automatic MDM enrollment) and **Microsoft Intune Plan 1** (included in M365 E3/E5, Business Premium, or EMS E3). Autopilot v2 requires **Windows 11 Pro, Enterprise, or Education** (22H2/23H2 with KB5035942+ or Windows 11 24H2+). Each Device Preparation Policy supports up to **10 required apps** and **10 required scripts** during OOBE, with configurable timeout (default **60 minutes**). Crucially, a device **cannot** be targeted by both a Classic Autopilot profile (via hardware hash) and an Autopilot v2 policy simultaneously—if a hardware hash exists in Intune, **Classic Autopilot takes precedence**.',
      },
      {
        heading: 'Design Guidance: Dual-Track Transition Strategy Without Breaking Classic Fleets',
        body: 'Do not mass-delete existing Classic Autopilot hardware hashes overnight. Adopt a **dual-track strategy**: keep **Classic Autopilot** for **Self-deploying kiosks**, **Pre-provisioning (White Glove)**, and any remaining **Hybrid Entra Join** devices; route all new **User-driven Entra Joined Windows 11** deployments to **Autopilot Device Preparation (v2)**. Always pair v2 with **Corporate Device Identifiers** (Manufacturer, Model, Serial Number) and `Block personal Windows enrollment` so a user cannot accidentally enroll a personal home PC into your corporate v2 flow. Never nest the v2 assigned device group inside a Classic Autopilot dynamic group.',
      },
    ],
    examples: [
      {
        title: '2,500-Seat Consulting Firm Eliminating 45-Minute Dynamic Group Lag With Autopilot v2',
        situation: 'New consultants unboxing freshly imaged Windows 11 laptops frequently experienced OOBE timeouts because Entra Dynamic Device Group evaluation for Classic `OrderID` tags took 30–50 minutes.',
        configuration: 'Assigned Device Group: `SG-APv2-Win11-Consultants` (Owner: `Intune Provisioning Client` `f1346770-5b25-470b-88bd-d5744ab7952c`)\nCorporate Identifiers: OEM `Manufacturer,Model,SerialNumber` CSV uploaded to Intune\nEnrollment Restriction: `Windows (MDM) Personally owned = Block`\nDevice Prep Policy: User-driven Entra Join, 6 core Win32 apps (M365 Apps, Edge, Defender, VPN, Zoom, Company Portal), 60-min timeout',
        result: 'Zero dynamic group wait time: devices joined `SG-APv2-Win11-Consultants` instantaneously at OOBE and reached desktop in 14 minutes average with 98.6% first-attempt success.',
      },
      {
        title: 'Healthcare Enterprise Running Dual-Track Classic + Autopilot v2',
        situation: 'A hospital network needed Autopilot v2 for 1,800 cloud-native clinician laptops while keeping Classic Autopilot for 350 shared clinical kiosks using Self-Deploying mode.',
        configuration: 'Track A (Clinician Laptops): Autopilot v2 (`SG-APv2-Clinicians`, no hardware hashes uploaded, Corporate Identifiers enforced)\nTrack B (Shared Kiosks): Classic Autopilot (`DG-APClassic-Kiosks` matching `[OrderID]:Kiosk`, Hardware Hashes uploaded, Self-Deploying profile)\nConflict Guardrail: Kiosk OEM serials excluded from v2 user groups; laptop OEMs stop uploading 4K hashes',
        result: 'Both provisioning tracks operated cleanly in parallel without policy collisions while cutting clinician laptop deployment overhead.',
      },
      {
        title: 'Blocking Personal Home PCs From Enrolling Into Autopilot v2',
        situation: 'During an Autopilot v2 pilot, a security review flagged that without hardware hashes, an employee could sign into a personal Windows 11 laptop\'s OOBE and enroll it as a corporate device.',
        configuration: 'Intune Enrollment Device Platform Restriction: `Windows (MDM) → Personally owned = Block`\nIntune Corporate Device Identifiers: Uploaded 600 corporate Dell/Lenovo serial numbers (`Manufacturer,Model,SerialNumber`)\nEntra Device Settings: `Users may join devices to Microsoft Entra = Selected (SG-EntraJoin-Eligible)`',
        result: 'Personal Windows 11 devices failed enrollment at OOBE with `80180014`, while verified corporate serial numbers completed Autopilot v2 automatically.',
      },
    ],
    license: 'Entra ID P1 + Microsoft Intune Plan 1 (M365 E3/E5)',
    minRole: 'Intune Administrator / Groups Administrator',
    portalUrl: 'https://intune.microsoft.com/#view/Microsoft_Intune_DeviceSettings/DevicesWindowsMenu/~/windowsEnrollment',
    steps: [
      {
        stepNumber: 1,
        title: 'Configure Entra Device Join Scope & Create the Autopilot v2 Assigned Security Group',
        where: 'Entra Admin Center → Devices → Device settings & Groups → New group',
        screenshots: [
          {
            src: 'screenshots/dev-settings.png',
            caption: 'Verifying Entra ID Join user scope and device limits for Windows 11 OOBE enrollment',
          },
          {
            src: 'screenshots/grp-create-new.png',
            caption: 'Creating an Assigned security group owned by the Intune Provisioning Client service principal',
          },
        ],
        clicks: [
          '**Verify Entra Join Scope:** In `Entra Admin Center → Devices → Device settings`, confirm `Users may join devices to Microsoft Entra` includes your target users.',
          '**Create Assigned Security Group:** In `Groups → New group`, create an **Assigned** (NOT Dynamic) security group named `SG-APv2-Win11-Corporate`.',
          '**Assign Intune Provisioning Client as Owner:** Under `Owners`, search for `Intune Provisioning Client` (AppId `f1346770-5b25-470b-88bd-d5744ab7952c` — if missing, instantiate the service principal via Graph) and add it as Group Owner.',
        ],
        fieldTable: {
          title: 'Autopilot Device Preparation (v2) vs. Classic Autopilot Architecture Matrix',
          headers: ['Dimension', 'Classic Windows Autopilot', 'Autopilot Device Preparation (v2)'],
          rows: [
            ['Hardware Identification', '4,000-byte Hardware Hash (`ZTDId`) CSV', 'No hardware hash; uses `Corporate Device Identifiers` (Make, Model, Serial)'],
            ['Entra Device Object Timing', 'Pre-created stub object (`physicalIds`) before OOBE', 'Created dynamically during user-driven Entra ID Join at OOBE'],
            ['Group Targeting Mechanism', 'Entra **Dynamic** Device Group (`ZTDId` / `OrderID`) — 15–60m lag', '**Assigned** Security Group populated instantly by `Intune Provisioning Client`'],
            ['Supported Join / Modes', 'Entra Join, Hybrid Join, Self-Deploying, Pre-Provisioning', 'User-driven **Entra ID Join** (Windows 11 22H2/23H2/24H2+)'],
            ['Precedence When Both Exist', 'Classic hardware hash **overrides** v2 policy', 'Applies only when device has no Classic Autopilot hardware hash registered'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Contrast Classic Dynamic Group Rules vs. Autopilot v2 Device Preparation Policy',
        where: 'Entra Admin Center → Groups → Dynamic membership rules & Intune → Device preparation policies',
        screenshots: [
          {
            src: 'screenshots/grp-add-dyn-rule.png',
            caption: 'Classic Autopilot dynamic rule matching ZTDId / OrderID (not used by Autopilot v2)',
          },
          {
            src: 'screenshots/grp-update-dyn-rule.png',
            caption: 'Maintaining Classic dynamic rules only for legacy/kiosk fleets while v2 uses assigned groups',
          },
        ],
        clicks: [
          '**Isolate Classic Dynamic Groups:** Keep Classic `(device.devicePhysicalIds -any (_ -contains "[ZTDId]"))` dynamic groups strictly for devices that still carry uploaded hardware hashes.',
          '**Create Device Preparation Policy (v2):** In `Intune → Devices → Windows → Enrollment → Device preparation policies → Create`, select `Automatic` (User-driven Entra Join).',
          '**Bind Assigned Group & Apps/Scripts:** Select `SG-APv2-Win11-Corporate` as the Device Group, configure OOBE settings (`User account type = Standard`, `Allow skip = No`), choose up to 10 Win32/Store apps and 10 scripts, and assign the policy to your **User** security group.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Upload Corporate Device Identifiers & Verify Entra Device Lifecycle',
        where: 'Intune Admin Center → Devices → Enrollment → Corporate device identifiers & Entra → Devices',
        screenshots: [
          {
            src: 'screenshots/dev-all-devices.png',
            caption: 'Confirming newly provisioned Windows 11 v2 devices appear as Microsoft Entra joined and Compliant',
          },
          {
            src: 'screenshots/dev-details.png',
            caption: 'Validating device TrustType, Owner, and group membership populated by Intune Provisioning Client',
          },
        ],
        clicks: [
          '**Upload Corporate Identifiers:** In `Intune → Devices → Enrollment → Corporate device identifiers → Add → Upload CSV file`, upload `Manufacturer,Model,SerialNumber` rows for corporate hardware (no header row).',
          '**Block Personal Windows Enrollment:** Under `Enrollment device platform restrictions`, set `Windows (MDM) → Personally owned = Block` so non-corporate Windows PCs cannot trigger v2.',
          '**Monitor Live Deployment:** During Windows 11 OOBE, open `Intune → Devices → Monitor → Windows Autopilot device preparation deployments` to inspect real-time step-by-step app, script, and join telemetry.',
        ],
        fieldTable: {
          title: 'Key Service Principals & Identifiers for Autopilot v2',
          headers: ['Component', 'Exact AppId / Property', 'Role in Provisioning'],
          rows: [
            ['`Intune Provisioning Client`', '`f1346770-5b25-470b-88bd-d5744ab7952c`', 'Must be **Owner** of the v2 Assigned Device Group to add devices instantly at OOBE.'],
            ['`Microsoft Intune Enrollment`', '`d4ebce55-015a-49b5-a083-c84d1797ae8c`', 'Exclude from `Require compliant device` Conditional Access policies during OOBE bootstrap.'],
            ['Corporate Identifier CSV', '`Manufacturer,Model,SerialNumber`', 'Exact WMI `Win32_ComputerSystem` / `Win32_BIOS` strings required to permit corporate enrollment when personal devices are blocked.'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Cloud-Native Windows 11 User-Driven Deployments',
          text: 'Use Autopilot Device Preparation (v2) for all new Entra-joined Windows 11 fleets to eliminate hardware hash logistics and dynamic group lag.',
        },
        {
          label: 'Retain Classic Autopilot for Specialized Modes',
          text: 'Continue using Classic Autopilot for Self-Deploying kiosks, White Glove Pre-Provisioning, and legacy Hybrid Entra Join until v2 parity arrives.',
        },
      ],
      exclusions: [
        {
          tag: 'CLASSIC PRECEDENCE',
          color: 'rose',
          item: 'Uploaded Classic Hardware Hashes Override Autopilot v2',
          note: 'If a laptop\'s 4K hardware hash is still registered in Intune `Windows Autopilot devices`, OOBE runs Classic Autopilot and ignores the v2 policy.',
        },
        {
          tag: 'NO DYNAMIC GROUPS IN V2',
          color: 'amber',
          item: 'Autopilot v2 Rejects Dynamic Security Groups as the Target Device Group',
          note: 'The device group in a v2 policy must be an **Assigned** security group owned by `Intune Provisioning Client`.',
        },
      ],
      nuances: [
        {
          title: 'Intune Provisioning Client Service Principal May Need Manual Instantiation',
          body: 'In older Entra tenants, `Intune Provisioning Client` (`f1346770-5b25-470b-88bd-d5744ab7952c`) may not yet exist as an Enterprise Application. Run `New-MgServicePrincipal -AppId "f1346770-5b25-470b-88bd-d5744ab7952c"` before assigning it as group owner.',
        },
        {
          title: 'Apps Targeted in the v2 Policy Must Also Be Assigned to the v2 Device Group',
          body: 'Listing an app inside the Device Preparation Policy does not by itself deploy the app; the app must also have a `Required` assignment targeting the same v2 Assigned Device Group.',
        },
        {
          title: 'Corporate Identifier Strings Are Exact WMI Matches',
          body: 'If an OEM ships `LENOVO` in WMI `Manufacturer` and your CSV lists `Lenovo Inc.`, personal-enrollment blocking will reject the device with `80180014`. Always validate exact WMI strings from one sample device per hardware model.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Cannot find `Intune Provisioning Client` when assigning Owner to the Autopilot v2 security group',
        cause: 'The `Intune Provisioning Client` service principal (`f1346770-5b25-470b-88bd-d5744ab7952c`) has not yet been instantiated in the tenant.',
        fix: 'Connect to Microsoft Graph with `Application.ReadWrite.All` and run `New-MgServicePrincipal -AppId "f1346770-5b25-470b-88bd-d5744ab7952c"`.',
        verify: 'Search `f1346770-5b25-470b-88bd-d5744ab7952c` in `Enterprise applications` and confirm you can assign it as Owner on `SG-APv2-Win11-Corporate`.',
      },
      {
        issue: 'Windows 11 OOBE runs Classic Autopilot instead of the new Autopilot Device Preparation (v2) policy',
        cause: 'The device\'s 4K hardware hash is still registered in `Intune → Devices → Windows → Enrollment → Devices` (Classic Autopilot always takes precedence over v2).',
        fix: 'Delete the device\'s hardware hash record from Classic Autopilot devices (and its pre-created Entra stub if present), wipe/reset the device, and re-run OOBE.',
        verify: 'Confirm the device no longer appears in Classic Autopilot devices and appears under `Monitor → Windows Autopilot device preparation deployments` during OOBE.',
      },
      {
        issue: 'Corporate Windows 11 laptop fails OOBE enrollment with error `80180014` (`MENROLL_E_DEVICECAPREACHED` / Personal blocked)',
        cause: 'Personal Windows enrollment is blocked and the device\'s `Manufacturer,Model,SerialNumber` does not exactly match an uploaded Corporate Device Identifier.',
        fix: 'Run `wmic computersystem get manufacturer,model` and `wmic bios get serialnumber` (or PowerShell `Get-CimInstance`) on a sample unit, fix the exact strings in the CSV, and re-upload.',
        verify: 'Confirm the serial number appears under `Corporate device identifiers` as `Imported` and retry OOBE sign-in.',
      },
      {
        issue: 'Device completes Entra ID Join at OOBE, but none of the v2 required apps install and deployment times out',
        cause: 'Either `Intune Provisioning Client` is missing as Owner of the v2 Assigned Device Group, or the required apps were assigned to a User group instead of the v2 Assigned Device Group.',
        fix: 'Verify `Intune Provisioning Client` is Owner of `SG-APv2-Win11-Corporate` and assign all selected v2 apps as `Required` to `SG-APv2-Win11-Corporate`.',
        verify: 'Check `SG-APv2-Win11-Corporate → Members` during OOBE to confirm the device object is added within seconds and app status turns `Installed` in the v2 deployment monitor.',
      },
      {
        issue: 'Intune rejects the selected device group when saving the Autopilot v2 Device Preparation Policy',
        cause: 'An Entra **Dynamic** security group was selected instead of an **Assigned** security group.',
        fix: 'Create a new **Assigned** security group, set `Intune Provisioning Client` as its Owner, and bind that group to the v2 policy.',
        verify: 'Save the Device Preparation Policy without validation errors and confirm the group shows `Membership type: Assigned`.',
      },
      {
        issue: 'Windows 11 OOBE skips Device Preparation completely and drops straight to a standard desktop',
        cause: 'The Windows 11 build is older than the minimum Autopilot v2 KB (`22H2/23H2` missing `KB5035942` or older), or the signed-in user is not in the policy\'s assigned User group.',
        fix: 'Update the base Windows 11 image to 23H2 (with KB5035942+) or 24H2 and verify the test user is a member of the v2 policy\'s assigned user group.',
        verify: 'Run `winver` on the image to confirm OS build compliance and check `Windows Autopilot device preparation deployments` after OOBE.',
      },
      {
        issue: 'OOBE fails at sign-in with Conditional Access `AADSTS53000` (`Device is not compliant`)',
        cause: 'A Conditional Access policy requiring a compliant device is blocking `Microsoft Intune Enrollment` (`d4ebce55-015a-49b5-a083-c84d1797ae8c`) before the new device can finish enrolling and report compliance.',
        fix: 'Exclude `Microsoft Intune Enrollment` from `Require compliant device` Conditional Access policies (keep MFA required if desired).',
        verify: 'Check `SigninLogs` for the OOBE `CorrelationId` and confirm `Microsoft Intune Enrollment` succeeds with `ResultType == 0`.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(7d)
| where OperationName == "Add member to group"
| where tostring(InitiatedBy.app.displayName) == "Intune Provisioning Client"
| extend AddedDevice = tostring(TargetResources[0].displayName),
         TargetGroup = tostring(TargetResources[0].modifiedProperties[1].newValue)
| project TimeGenerated, AddedDevice, TargetGroup, Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Application.Read.All","Group.Read.All","Device.Read.All" -NoWelcome
# 1. Verify Intune Provisioning Client service principal exists
$sp = Get-MgServicePrincipal -Filter "appId eq 'f1346770-5b25-470b-88bd-d5744ab7952c'"
$sp | Select-Object DisplayName, AppId, Id | Format-Table -AutoSize

# 2. Compare Classic ZTDId pre-created device count vs. Entra Joined Windows 11 devices
$classicCount = (Get-MgDevice -All -Property PhysicalIds | Where-Object { $_.PhysicalIds -match "\[ZTDId\]" }).Count
Write-Host "Classic Autopilot (ZTDId) Entra device objects: $classicCount"`,
    deployPs: `Connect-MgGraph -Scopes "Application.ReadWrite.All","Group.ReadWrite.All" -NoWelcome
# 1. Ensure Intune Provisioning Client service principal exists in the tenant
$sp = Get-MgServicePrincipal -Filter "appId eq 'f1346770-5b25-470b-88bd-d5744ab7952c'"
if (-not $sp) {
  $sp = New-MgServicePrincipal -AppId "f1346770-5b25-470b-88bd-d5744ab7952c"
}

# 2. Create Assigned Device Group for Autopilot Device Preparation (v2)
$grp = New-MgGroup -DisplayName "SG-APv2-Win11-Corporate" \`
  -MailEnabled:$false -MailNickname "SG-APv2-Win11-Corporate" \`
  -SecurityEnabled:$true -Description "Autopilot v2 assigned device group owned by Intune Provisioning Client"

# 3. Assign Intune Provisioning Client as Owner of the group
New-MgGroupOwnerByRef -GroupId $grp.Id -OdataId "https://graph.microsoft.com/v1.0/servicePrincipals/$($sp.Id)"
Write-Host "Autopilot v2 Group Ready: $($grp.DisplayName) ($($grp.Id))"`,
  },
];
