export const APPS_DEEP_WORKFLOWS = [
  {
    id: 'APP-01',
    domainId: 'apps-oauth',
    scenarioTag: '1. Architecture & Onboarding',
    title: 'App Registration vs. Enterprise App Architecture & Onboarding',
    subtitle: 'Global Blueprint vs Local Service Principal, Account Types, Redirect URIs & Token v2 Manifest',
    oneLiner:
      'Separates global App Registration blueprints from local Enterprise App Service Principals while hardening Redirect URIs and v2.0 token manifests.',
    theory: [
      {
        heading: "What App Registrations and Enterprise Applications Are",
        body: "Microsoft Entra ID splits every application identity into two distinct directory objects: an **App Registration** (`application` object) and an **Enterprise Application** (`servicePrincipal` object). The App Registration is the global blueprint created in the developer's home tenant; it holds the `appId`, redirect URIs, credentials, exposed APIs, and `signInAudience`. The Enterprise Application is the local runtime instance created in every tenant that consents to or installs the app. Separating the blueprint from the local instance solves a core multi-tenant problem: a SaaS vendor can maintain one codebase and one App Registration while each customer tenant independently controls user assignments, Conditional Access policies, and token issuance locally.",
      },
      {
        heading: "How Authentication and Token Issuance Work Under the Hood",
        body: "When a user signs in via OpenID Connect or OAuth 2.0, the client directs the browser to the `/oauth2/v2.0/authorize` endpoint with `client_id`, `redirect_uri`, `response_type`, and a PKCE `code_challenge`. Entra ID locates the App Registration globally by `client_id` to validate the `redirect_uri` and `signInAudience`, then looks up the local Service Principal in the user's tenant to evaluate `Assignment required?`, `Enabled for users to sign-in?`, and Conditional Access. After authentication, Entra issues an authorization code, which the client exchanges at `/oauth2/v2.0/token` for an ID token and access token. Setting `accessTokenAcceptedVersion` to `2` in the manifest ensures custom APIs receive v2.0 JWTs with `scp` and `roles` claims.",
      },
      {
        heading: "Key Concepts: Single-Tenant vs. Multi-Tenant and Client Types",
        body: "The `signInAudience` property controls which directories can authenticate: `AzureADMyOrg` restricts sign-ins to the home tenant, whereas `AzureADMultipleOrgs` allows any Entra ID tenant. Multi-tenant apps must validate the `tid` (tenant ID) claim in every token to prevent unauthorized tenants from accessing data. Clients are also classified as **confidential** (`Web` platform, running on a secure backend with a certificate or federated credential) or **public** (`Single-page application` or `Mobile and desktop applications`, running in browsers or devices where secrets cannot be kept safe). Public clients must use Authorization Code flow with PKCE rather than the deprecated Implicit Grant flow.",
      },
      {
        heading: "Interactions with Conditional Access, PIM, and Governance",
        body: "Conditional Access policies target the local **Enterprise Application** (`servicePrincipal`), not the App Registration blueprint. Setting `Assignment required?` to `Yes` on the Enterprise App blocks users and B2B guests who lack a direct or group assignment before Conditional Access even grants a session. App Registration **Owners** have full permission to add client secrets or certificates to the blueprint; if an app holds privileged Microsoft Graph `Application` permissions, any owner can generate a secret and authenticate as the app, bypassing PIM and Conditional Access for users. Restricting `AllowedToCreateApps` to `false` in authorization policy prevents unvetted registrations.",
      },
      {
        heading: "Limits, Defaults, and Tenant Quotas",
        body: "By default in new Entra ID tenants, non-administrative users can register up to 250 applications unless `AllowedToCreateApps` is set to `false`. Each App Registration supports up to 256 redirect URIs across platforms and a maximum manifest size limit enforced by the directory. In the token manifest, `accessTokenAcceptedVersion` defaults to `null` (which issues v1.0 access tokens for backward compatibility) unless explicitly set to `2`. A Service Principal created from the Entra SaaS Gallery or as a Non-gallery app exists only in the local tenant and does not create a corresponding App Registration in your directory.",
      },
      {
        heading: "Common Misconceptions",
        body: "A frequent misconception is that deleting an Enterprise Application deletes the app's code registration; in reality, deleting the Enterprise App only removes the local Service Principal, while the App Registration remains intact if it resides in the same or vendor tenant. Conversely, deleting the App Registration breaks authentication globally for all tenants using that `appId`. Another misconception is that `Assignment required? = Yes` applies to daemon `client_credentials` flows; user assignment only governs interactive and delegated user sign-ins, not app-only tokens. Finally, enabling `accessTokenAcceptedVersion: 2` affects tokens issued *for* your API, not tokens your app requests *from* Microsoft Graph.",
      },
      {
        heading: "Design Guidance: Choosing the Right Onboarding Path",
        body: "Start in **App registrations** only when your organization owns and develops the application code (internal web apps, SPAs, mobile apps, or custom APIs). Start in **Enterprise applications** when onboarding third-party SaaS products: pick from the **Entra SaaS Gallery** first to get pre-tested SAML and SCIM templates, and use **Non-gallery** only for custom SAML or header-based apps. For vendor multi-tenant OIDC/OAuth apps, never create a manual App Registration; instead, have an administrator grant consent to the vendor's consent URL, which provisions the local Enterprise Application automatically. Always assign at least two accountable owners to custom App Registrations.",
      },
    ],
    examples: [
      {
        title: "Regional Hospital Onboarding a Custom React Patient Portal",
        situation: "A 4,000-seat hospital built an internal React SPA that calls a custom ASP.NET Core backend API for shift scheduling. Developers initially registered the SPA under the `Web` platform with Implicit Grant enabled.",
        configuration: "Platform: `Single-page application (SPA)`\nRedirect URI: `https://scheduling.hospital.org/auth-callback`\nImplicit Grant: `Access tokens = Unchecked`, `ID tokens = Unchecked`\nAPI App Manifest: `\"accessTokenAcceptedVersion\": 2`\nEnterprise App `Assignment required?`: `Yes` (scoped to `SG-Hospital-Staff`)",
        result: "MSAL.js 3.x switched cleanly to Authorization Code + PKCE. `AADSTS7000218` errors stopped, third-party cookie blocking in Safari no longer broke silent token refresh, and B2B vendor guests were blocked from accessing the scheduling portal.",
      },
      {
        title: "Global SaaS Onboarding via Entra Gallery vs. Non-Gallery",
        situation: "A 1,200-employee financial firm needed to onboard both Workday (supported in Entra Gallery) and an internal legacy Java SAML app (not in the Gallery).",
        configuration: "Workday: `Enterprise applications → + New application → Workday` (Gallery template)\nLegacy Java App: `Enterprise applications → + New application → Create your own application (Non-gallery)`\nUser Settings: `Users can register applications = No`\nDelegated Role: `Application Developer` assigned via PIM for internal engineering leads",
        result: "Workday SAML and SCIM provisioning deployed in under two hours using Gallery attributes. Standard users could no longer create shadow App Registrations, reducing unmanaged app sprawl to zero.",
      },
      {
        title: "Locking Down Ownership on a Privileged HR Sync App",
        situation: "An enterprise discovered that three junior developers were listed as Owners on an App Registration that held `User.ReadWrite.All` application permissions for HR-to-Entra sync.",
        configuration: "App Registration `Owners`: Removed junior developers; retained 2 IAM service engineers\nApp Registration `Supported account types`: `Accounts in this organizational directory only (Single tenant)`\nCredentials: Replaced client secret with certificate-based authentication\nEnterprise App `Assignment required?`: `Yes`",
        result: "Eliminated the Tier-0 privilege escalation path where a developer could mint a secret and modify any user's directory attributes without PIM elevation.",
      },
    ],
    license: 'Entra ID Free / P1',
    minRole: 'Application Administrator / Cloud Application Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade',
    steps: [
      {
        stepNumber: 1,
        title: 'Choose App Registration vs. Enterprise App Gallery/Non-Gallery',
        where: 'Applications → App registrations  VS.  Applications → Enterprise applications',
        screenshots: [
          {
            src: 'screenshots/app-create-reg.png',
            caption: 'App registrations → + New registration: Creating the application code blueprint & Redirect URI',
          },
          {
            src: 'screenshots/app-ent-apps-list.png',
            caption: 'Enterprise applications: Managing the local Service Principal instance (Users, SAML, Conditional Access)',
          },
        ],
        clicks: [
          '**Custom Internal Code (OIDC/OAuth2/Graph):** Start in `App registrations → + New registration`. Entra automatically creates both the blueprint **App Registration** and a local **Enterprise Application** (Service Principal).',
          '**3rd-Party SaaS Vendor (SAML/SCIM):** Start in `Enterprise applications → + New application`. Pick from the **Entra SaaS Gallery** first, or select **Create your own application (Non-gallery)**.',
          '**Multi-Tenant Vendor OAuth App:** The App Registration lives in the **vendor\'s home tenant**. Granting consent in your tenant creates **only** a local `Enterprise Application` Service Principal.',
        ],
        fieldTable: {
          title: 'Architectural Comparison: App Registration Object vs. Enterprise Application Object',
          headers: ['Capability / Property', 'App Registration (Application Object)', 'Enterprise App (Service Principal Object)'],
          rows: [
            ['Where It Lives', 'Only in the developer\'s home tenant', 'In every tenant that installs or consents to the app'],
            ['Graph Resource', '`/v1.0/applications` (App ID + Object ID #1)', '`/v1.0/servicePrincipals` (Same App ID, distinct Object ID #2)'],
            ['Configured Here', 'Client certs/OIDC, Redirect URIs, App Roles, requested API scopes, `accessTokenAcceptedVersion`', 'User/group assignments, SAML 2.0 SSO & certs, SCIM sync, Conditional Access, `Enabled for users to sign-in`'],
            ['Impact of Deletion', 'Breaks the app globally across all tenants', 'Revokes access and tokens strictly inside your local tenant'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Select Supported Account Types & Secure Redirect URI Platform',
        where: 'App registrations → + New registration → Supported account types & Redirect URI',
        screenshots: [
          {
            src: 'screenshots/scen-oidc_fed-2.png',
            caption: 'App Registration Overview: Application (client) ID, Directory (tenant) ID & Supported account types',
          },
        ],
        clicks: [
          '**Supported Account Types:** Select `Accounts in this organizational directory only (Single tenant)` for internal apps. Choosing `Multi-tenant` lets any external Entra tenant authenticate unless your code validates the JWT `tid` claim.',
          '**Redirect URI Platform:** Select `Single-page application (SPA)` for React/Angular/Vue frontends so Auth Code + PKCE is enforced with zero client secrets in browser JS.',
          '**Block Wildcard URIs:** Never register `https://*.contoso.com/*`. Attackers exploit dangling subdomain takeovers to hijack OAuth authorization codes.',
        ],
        fieldTable: {
          title: 'Redirect URI Platform Selection Matrix',
          headers: ['Platform Type', 'Client Architecture', 'Required OAuth Grant & Security Rule'],
          rows: [
            ['Web', 'Server-side backend (ASP.NET, Node, Java, Python)', 'Confidential Client: Auth Code + Certificate/OIDC assertion on backend; `https://` mandatory'],
            ['Single-page application (SPA)', 'Browser JS frontend (MSAL.js 2.x/3.x)', 'Public Client: Auth Code + PKCE with CORS `/token` support; **never** store secrets in JS'],
            ['Mobile and desktop applications', 'WinUI/WPF, iOS/Android, CLI tools', 'Public Client + WAM Broker URI (`ms-appx-web://microsoft.aad.brokerplugin/<ClientId>`) or `http://localhost`'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Harden Manifest (accessTokenAcceptedVersion = 2) & Lock Assignment',
        where: 'App registrations → [App] → Manifest & Owners  |  Enterprise App → Properties',
        screenshots: [
          {
            src: 'screenshots/scen-app_roles-2.png',
            caption: 'Configuring Manifest, App roles, and Ownership governance on the App Registration',
          },
        ],
        clicks: [
          '**Upgrade Token Version:** Open `Manifest` and set `"accessTokenAcceptedVersion": 2` so custom APIs receive modern OIDC v2.0 JWTs instead of legacy ADAL v1.0 tokens.',
          '**Disable Unneeded Public Flows:** Keep `"allowPublicClient": false` unless the app is a native desktop/mobile/CLI tool.',
          '**Govern App Owners:** Assign `>= 2` accountable owners, and **never** add standard developers as owners of apps holding high-privilege Graph Application scopes.',
          '**Enforce User Assignment:** Click `Managed application in local directory → Properties` and set `Assignment required?` = `Yes` to block unassigned users and B2B guests.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Every New Custom App or Vendor Onboarding',
          text: 'Set `Users → User settings → Users can register applications` = `No` (CIS M365 L1) and delegate registration strictly via the `Application Developer` role or an approved intake pipeline.',
        },
      ],
      exclusions: [
        {
          tag: 'TIER-0 PRIVILEGE ESCALATION',
          color: 'rose',
          item: 'Never Add Standard Developers as Owners of Privileged Apps',
          note: 'An App Owner can add a Client Secret and impersonate every Graph `Application` permission the app holds—completely bypassing PIM and Conditional Access.',
        },
        {
          tag: 'CIS M365 LEVEL 1',
          color: 'emerald',
          item: 'Set `AllowedToCreateApps = $false` in User Settings',
          note: 'Stops standard employees from creating unmonitored App Registrations and rogue OAuth clients.',
        },
      ],
      nuances: [
        {
          title: 'Two Distinct Object IDs Share the Same Application (Client) ID',
          body: 'Every app has one shared `Application (client) ID`, but **two different Object IDs**: one on `App registrations` (`/applications`) and a separate one on `Enterprise applications` (`/servicePrincipals`). Cmdlets like `New-MgServicePrincipalAppRoleAssignment` require the **Enterprise Application Object ID**—passing the App Registration Object ID throws `Request_ResourceNotFound`.',
        },
        {
          title: 'Instant Incident Kill-Switch Without Deleting Credentials',
          body: 'During active compromise, do not delete the App Registration first. Open `Enterprise applications → [App] → Properties`, toggle `Enabled for users to sign-in?` = `No`, and click `Save`. This immediately halts both interactive logins and background `client_credentials` token issuance while preserving forensic evidence.',
        },
        {
          title: 'Keep Implicit Grant Checkboxes Unchecked',
          body: 'Under `Authentication → Implicit grant and hybrid flows`, leave both `Access tokens` and `ID tokens` **unchecked**. Implicit flow exposes bearer tokens in URL `#fragments` and breaks silent refresh when third-party cookies are blocked—always use `SPA` Auth Code + PKCE.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: '`AADSTS50011`: The reply URL specified in the request does not match the reply URLs configured',
        cause: 'Trailing slash mismatch (`/callback` vs `/callback/`), case mismatch, or `http://` sent by an internal app behind a TLS-terminating reverse proxy.',
        fix: 'Copy the exact `redirect_uri` from the failed sign-in query string, fix `ForwardedHeaders` on your reverse proxy to emit `https://`, and register the exact URI under `Authentication`.',
        verify: "Re-test the login flow and check `Entra ID → Sign-in logs` for `Status: Success` with the matching `Resource` and `AppId`, confirming `AADSTS50011` no longer appears.",
      },
      {
        issue: '`AADSTS7000218`: The request body must contain `client_assertion` or `client_secret`',
        cause: 'A public SPA, mobile, or CLI app attempted Auth Code + PKCE against a Redirect URI registered under the `Web` (confidential client) platform.',
        fix: 'Move the Redirect URI from `Web` to `Single-page application` or `Mobile and desktop applications`.',
        verify: "Inspect the `/oauth2/v2.0/token` network request in browser DevTools to confirm a `200 OK` response with `code_verifier` and no `client_secret` parameter.",
      },
      {
        issue: "`AADSTS50105`: Your administrator has configured the application to block users unless they are specifically assigned",
        cause: "`Assignment required?` is set to `Yes` on the Enterprise Application, and the signing-in user (or their security group) is not listed under `Users and groups`.",
        fix: "Open `Enterprise applications → [App] → Users and groups → + Add user/group` and assign the user or an appropriate Entra security group.",
        verify: "Confirm the user or group appears under `Users and groups` and check `Sign-in logs` for `Status: Success` on the next login attempt.",
      },
      {
        issue: "`AADSTS700016`: Application with identifier was not found in the directory",
        cause: "The `client_id` is misspelled, the App Registration was deleted, or a single-tenant app (`AzureADMyOrg`) is being called from a different Entra ID tenant.",
        fix: "Verify the `Application (client) ID` on the App Registration Overview blade, or update `Supported account types` to `AzureADMultipleOrgs` if multi-tenant access is intended.",
        verify: "Run `Get-MgApplication -Filter \"appId eq '<AppId>'\"` in Microsoft Graph PowerShell to confirm the object exists and `SignInAudience` matches the target tenants.",
      },
      {
        issue: "`AADSTS700054`: `response_type` `id_token` is not enabled for the application",
        cause: "An older OIDC client requested `response_type=id_token` or `token` while Implicit Grant checkboxes are disabled on the App Registration.",
        fix: "Upgrade the client library (e.g., MSAL.js 2.x/3.x) to use Authorization Code + PKCE (`response_type=code`), or temporarily enable `ID tokens` only if legacy OIDC middleware requires it.",
        verify: "Check the `/authorize` request URL in browser DevTools to confirm `response_type=code` is used and `Sign-in logs` record a successful interactive sign-in.",
      },
      {
        issue: "`AADSTS50020`: User account from identity provider does not exist in tenant",
        cause: "A single-tenant app received a sign-in from an external MSA or guest user who has not been invited as a B2B guest to the resource tenant, or the `/common` endpoint was used instead of `/<tenantId>`.",
        fix: "Invite the external user as a B2B guest if they need access, or point the single-tenant app's authority URL to `https://login.microsoftonline.com/<tenantId>`.",
        verify: "Confirm the user's `UserType` is `Guest` in `Entra ID → Users` (if B2B) and verify `Sign-in logs` show `Status: Success`.",
      },
      {
        issue: "Custom API receives v1.0 tokens (`iss` is `sts.windows.net`) instead of v2.0 JWTs",
        cause: "The API's App Registration manifest still has `accessTokenAcceptedVersion` set to `null` or `1`, which defaults Entra ID to issuing v1.0 access tokens.",
        fix: "Open `App registrations → [API App] → Manifest`, set `\"accessTokenAcceptedVersion\": 2`, and save the manifest.",
        verify: "Decode a newly acquired access token for the API and confirm `\"ver\": \"2.0\"` and `\"iss\": \"https://login.microsoftonline.com/<tenantId>/v2.0\"`.",
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName in ("Add application", "Update application", "Add service principal", "Add owner to application")
| extend Actor = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName)),
         AppName = tostring(TargetResources[0].displayName)
| project TimeGenerated, OperationName, Actor, AppName, Result
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Application.Read.All" -NoWelcome
# Audit risky App Registrations: Multi-Tenant enabled, Legacy Implicit Flow enabled, or Zero Owners
Get-MgApplication -All -Property Id,AppId,DisplayName,SignInAudience,Web -ExpandProperty Owners | ForEach-Object {
    $Implicit = ($_.Web.ImplicitGrantSettings.EnableAccessTokenIssuance -or $_.Web.ImplicitGrantSettings.EnableIdTokenIssuance)
    if ($_.SignInAudience -ne "AzureADMyOrg" -or $Implicit -or $_.Owners.Count -eq 0) {
        [PSCustomObject]@{
            DisplayName    = $_.DisplayName
            AppId          = $_.AppId
            SignInAudience = $_.SignInAudience
            ImplicitFlow   = $Implicit
            OwnerCount     = $_.Owners.Count
        }
    }
} | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.Authorization" -NoWelcome
# CIS M365 5.1.2.2: Block standard non-admin users from registering arbitrary App Registrations
Update-MgPolicyAuthorizationPolicy -DefaultUserRolePermissions @{
    AllowedToCreateApps = $false
}`,
  },

  {
    id: 'APP-02',
    domainId: 'apps-oauth',
    scenarioTag: '2. Permissions & Mailbox/Site Scoping',
    title: 'Delegated vs. Application Permissions & Exchange/SharePoint Scoping',
    subtitle: 'Fence dangerous tenant-wide Mail.Read & Sites.FullControl.All permissions to 1 mailbox or 1 site',
    oneLiner:
      'Fences tenant-wide `Mail.Read` and SharePoint daemon permissions to single mailboxes or sites using Exchange RBAC and `Sites.Selected`.',
    theory: [
      {
        heading: "What Delegated vs. Application Permissions Solve",
        body: "Microsoft Graph and M365 APIs separate permissions into **Delegated** (`scp` claim) and **Application** (`roles` claim). Delegated permissions require a signed-in user and act as the intersection of what the user can access and what the app is permitted to do. Application permissions are used by background daemons (`client_credentials` flow) with no signed-in user, granting access across the entire tenant by default. Because tenant-wide `Mail.Read` or `Sites.ReadWrite.All` violates least privilege, Exchange Online RBAC for Applications and SharePoint `Sites.Selected` allow administrators to fence daemon apps to specific mailboxes or sites.",
      },
      {
        heading: "How Permission Grants and Resource Scoping Work Under the Hood",
        body: "When an administrator grants consent, Entra ID writes `oauth2PermissionGrants` (for delegated scopes) or `appRoleAssignments` (for application roles) onto the local **Enterprise Application** (`servicePrincipal`). During token issuance, Entra ID places those granted `scp` or `roles` values into the JWT access token without checking individual mailboxes or SharePoint sites. The resource service enforces the boundary: Exchange Online evaluates `ManagementScope` and `New-ManagementRoleAssignment` against the calling app's `ServicePrincipalId` (`ObjectId` from Enterprise Applications), while SharePoint checks `/sites/{site-id}/permissions` when the token carries `Sites.Selected`.",
      },
      {
        heading: "Key Concepts: Static Manifest vs. Live Grants and RBAC Objects",
        body: "A common architectural distinction exists between `requiredResourceAccess` on the App Registration and live grants on the Service Principal. Adding or removing a permission in **App registrations → API permissions** only updates the static manifest; live access is controlled exclusively by `appRoleAssignments` and `oauth2PermissionGrants`. For Exchange Online RBAC, you must register a `New-ServicePrincipal` in EXO referencing the Entra **AppId** and the **Enterprise Application ObjectId** (not the App Registration ObjectId), then bind an Exchange role such as `Application Mail.Read` with a `CustomResourceScope`.",
      },
      {
        heading: "Interactions with Conditional Access, Defender, and M365 Services",
        body: "Because `client_credentials` tokens do not represent a human user, standard user-targeted Conditional Access policies do not evaluate them; only **Workload Identity Conditional Access** (Entra ID Workload ID Premium) can restrict daemon token issuance by IP or risk. Microsoft Defender for Cloud Apps and Entra ID Audit Logs monitor `Add app role assignment to service principal` events to flag unexpected `Mail.Read` or `Directory.ReadWrite.All` grants. In SharePoint, `Sites.Selected` requires a privileged administrator or an app with `Sites.FullControl.All` to call `POST /sites/{site-id}/permissions` before the scoped app can read or write.",
      },
      {
        heading: "Licensing, Limits, and Timing Behavior",
        body: "Configuring `appRoleAssignments`, `Sites.Selected`, and Exchange Online RBAC for Applications is included with Entra ID Free and standard Microsoft 365 plans; no P1/P2 add-on is required for scoping, though **Workload Identity Conditional Access** requires the separate Workload Identities license. Exchange Online deprecates legacy `ApplicationAccessPolicy` in favor of RBAC for Applications, which caches authorization decisions for **30 minutes to 2 hours** after a `ManagementScope` or role assignment change. SharePoint `Sites.Selected` supports `read`, `write`, `manage`, and `fullcontrol` roles per site collection.",
      },
      {
        heading: "Common Misconceptions",
        body: "Administrators frequently assume that removing `Mail.Read` from **App registrations → API permissions** immediately blocks a daemon app; in reality, the active `AppRoleAssignment` on the Enterprise Application continues issuing valid tokens until revoked under **Enterprise applications → Permissions**. Another misconception is that granting `Sites.Selected` alone gives access to any site; it actually grants zero access until an explicit `/sites/{site-id}/permissions` entry is created. Finally, passing the App Registration's `ObjectId` instead of the Enterprise App's `ObjectId` to `New-ServicePrincipal` in Exchange Online silently breaks scope matching.",
      },
      {
        heading: "Design Guidance: Choosing Delegated vs. Scoped Application",
        body: "Use **Delegated** permissions whenever a human initiates the action in an interactive session, because the user's own Exchange or SharePoint ACLs naturally bound access. When a headless service must run unattended—such as an invoice-ingestion daemon or a ticketing integration—never grant tenant-wide `Mail.Read`, `Mail.Send`, or `Sites.ReadWrite.All`. Instead, pair **Exchange Online RBAC for Applications** with a `ManagementScope` targeting a specific mail-enabled security group or shared mailbox, and use **`Sites.Selected`** for SharePoint and OneDrive automation.",
      },
    ],
    examples: [
      {
        title: "Fencing an Invoice-Ingestion Daemon to One Shared Mailbox",
        situation: "A 2,500-employee manufacturing company deployed an ERP daemon that reads PDF invoices from `ap-invoices@contoso.com`, but the vendor requested tenant-wide `Mail.Read`.",
        configuration: "Entra App Permission: None granted directly in Entra for `Mail.Read` (or scoped via EXO RBAC)\nEXO Service Principal: `New-ServicePrincipal -AppId <AppId> -ObjectId <EnterpriseAppObjectId>`\nEXO Scope: `New-ManagementScope -Name \"AP-Mailbox-Only\" -RecipientRestrictionFilter {PrimarySmtpAddress -eq 'ap-invoices@contoso.com'}`\nEXO Role Assignment: `New-ManagementRoleAssignment -App <EnterpriseAppObjectId> -Role \"Application Mail.Read\" -CustomResourceScope \"AP-Mailbox-Only\"`",
        result: "Running `Test-ServicePrincipalAuthorization` confirmed `Allowed` for `ap-invoices@contoso.com` and `Denied` for executive mailboxes. After the EXO cache window (30 minutes to 2 hours), executive mailbox calls returned `403 ErrorAccessDenied`.",
      },
      {
        title: "Scoping a Legal Document Sync Service with Sites.Selected",
        situation: "A law firm needed an external e-discovery sync tool to write files only to a single `Case-402` SharePoint site without seeing HR or Finance sites.",
        configuration: "App Registration API Permission: `Sites.Selected` (Application, Admin Consent granted)\nSite Permission Grant: `POST /sites/{site-id}/permissions` with `roles: [\"write\"]` and `grantedToIdentitiesV2` referencing the app's `id` and `displayName`",
        result: "The sync service successfully uploaded documents to `Case-402` while Graph API requests to all other SharePoint site collections returned `403 Forbidden`.",
      },
      {
        title: "Revoking Orphaned Tenant-Wide Grants After App Migration",
        situation: "During a security audit, a 900-seat fintech discovered an old reporting script still reading user calendars despite `Calendars.Read` being removed from the App Registration blade weeks earlier.",
        configuration: "PowerShell Query: `Get-MgServicePrincipalAppRoleAssignedTo` against Microsoft Graph Service Principal\nRevocation: `Enterprise applications → [Reporting App] → Security → Permissions → Revoke permission` (or `Remove-MgServicePrincipalAppRoleAssignment`)",
        result: "The stale `AppRoleAssignment` was deleted from the Service Principal; subsequent token requests no longer contained `Calendars.Read` in the `roles` claim.",
      },
    ],
    license: 'Entra ID Free / P1 + M365',
    minRole: 'Global Admin / Privileged Role Admin (to Grant Admin Consent)',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade',
    steps: [
      {
        stepNumber: 1,
        title: 'Choose Delegated vs. Application Permissions Correctly',
        where: 'App registrations → [App] → API permissions → + Add a permission → Microsoft Graph',
        screenshots: [
          {
            src: 'screenshots/app-api-perms.png',
            caption: 'Inspecting Configured Permissions: Delegated (User-in-the-loop) vs Application (Unattended Daemon)',
          },
          {
            src: 'screenshots/app-grant-admin-consent.png',
            caption: 'Grant admin consent button — grants tenant-wide privileges immediately upon click',
          },
        ],
        clicks: [
          '**Human Signed In → Always Choose `Delegated`:** Effective access is the intersection `(App Scope ∩ User\'s Own Access)`. Delegated `Files.Read.All` still only reads files the signed-in user already owns or has shared with them.',
          '**Unattended Daemon → Audit `Application` Scopes Strictly:** `Application` permissions run with no user context and default to **every mailbox, site, or user in the entire tenant**.',
          '**Never Click `Grant admin consent` Blindly:** Replace broad `Mail.*` and `Sites.*.All` scopes with scoped RBAC bindings in Steps 2 and 3.',
        ],
        fieldTable: {
          title: 'High-Risk Microsoft Graph Application Permissions & Least-Privilege Replacements',
          headers: ['Requested Application Scope', 'Unscoped Blast Radius', 'Mandatory Enterprise Replacement'],
          rows: [
            ['`Mail.Read` / `Mail.ReadWrite` / `Mail.Send`', 'Reads or sends email as **any** executive/user in the tenant', 'Scope via **Exchange Online RBAC for Applications** to 1 shared mailbox'],
            ['`Sites.ReadWrite.All` / `Sites.FullControl.All`', 'Reads/modifies **every** SharePoint site & OneDrive in the tenant', 'Grant `Sites.Selected` only, then bind to 1 target Site ID via Graph'],
            ['`Directory.ReadWrite.All` / `RoleManagement.ReadWrite.Directory`', 'Full Tier-0 takeover (can promote any account to Global Admin)', 'Reject; use `User.ReadWrite.All` or an AU-scoped Custom Directory Role'],
            ['`AppRoleAssignment.ReadWrite.All` / `Application.ReadWrite.All`', 'Can grant itself Tier-0 Graph scopes or inject secrets into Tier-0 apps', 'Treat strictly as Tier-0 Global Admin equivalent'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Restrict Mail.Read / Mail.Send Daemon App to 1 Mailbox (EXO RBAC for Apps)',
        where: 'Exchange Online PowerShell (`Connect-ExchangeOnline`)',
        screenshots: [
          {
            src: 'screenshots/app-api-perms.png',
            caption: 'For Exchange RBAC for Applications, do NOT grant tenant-wide Graph Mail.Read — assign via EXO Management Scope',
          },
        ],
        clicks: [
          '**Do NOT Grant Tenant-Wide `Mail.Read` in Entra:** Modern **Exchange RBAC for Applications** replaces legacy `New-ApplicationAccessPolicy` without needing tenant-wide Graph admin consent.',
          '**Register Service Principal in EXO:** Run `New-ServicePrincipal` using the `AppId` and `ObjectId` from the **Enterprise Applications** blade (not App Registrations).',
          '**Bind Management Scope:** Create `New-ManagementScope` filtering `PrimarySmtpAddress -eq "invoices@contoso.com"` and assign `Role "Application Mail.Read"` via `New-ManagementRoleAssignment` (full script in the Automation & Code tab).',
        ],
      },
      {
        stepNumber: 3,
        title: 'Restrict SharePoint Daemon App to 1 Site Using Sites.Selected',
        where: 'App registrations → API permissions → Microsoft Graph → Application → `Sites.Selected`',
        screenshots: [
          {
            src: 'screenshots/app-grant-admin-consent.png',
            caption: 'Granting Sites.Selected gives ZERO SharePoint access until you explicitly bind 1 target Site ID',
          },
        ],
        clicks: [
          '**Grant `Sites.Selected`:** Add `Microsoft Graph → Application permissions → Sites.Selected` and click `Grant admin consent` (grants access to **zero** sites by default).',
          '**Bind Target Site Only:** Execute `New-MgSitePermission` (`POST /v1.0/sites/{site-id}/permissions`) as a SharePoint Admin to grant `read` or `write` strictly on that single site to the target `AppId`.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Helpdesk, ERP & Invoice Bots Polling Shared Mailboxes or SharePoint',
          text: 'Ticketing and AP tools (ServiceNow, Jira, Salesforce) routinely request unscoped `Mail.ReadWrite` just to read `support@contoso.com`. Fence them to that single mailbox before production go-live.',
        },
      ],
      exclusions: [
        {
          tag: 'MODERN EXO RBAC',
          color: 'sky',
          item: 'Use Exchange RBAC for Applications Over Legacy `ApplicationAccessPolicy`',
          note: 'Legacy `New-ApplicationAccessPolicy` caps at 100 policies tenant-wide and requires granting tenant-wide `Mail.Read` first; modern EXO RBAC supports 10,000+ scoped assignments without tenant-wide Graph consent.',
        },
      ],
      nuances: [
        {
          title: 'Removing Scopes in App registrations Does NOT Revoke Live Grants',
          body: 'Clicking `Remove permission` under `App registrations → API permissions` only edits the static `requiredResourceAccess` manifest. Live OAuth grants (`appRoleAssignments` and `oauth2PermissionGrants`) reside on **`Enterprise applications → Security → Permissions`** and remain active until explicitly revoked there or via `Remove-MgServicePrincipalAppRoleAssignment`.',
        },
        {
          title: 'Exchange Online RBAC Token Cache Delay (30 Minutes to 2 Hours)',
          body: 'After binding or updating an Exchange `ManagementScope`, EXO caches app authorization decisions for `30 minutes to 2 hours` before out-of-scope mailboxes begin returning `HTTP 403 ErrorAccessDenied`. Test with `Test-ServicePrincipalAuthorization` immediately in EXO PowerShell.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Removed `Mail.Read` from App Registration API Permissions, yet daemon app still reads emails',
        cause: 'Active `AppRoleAssignment` lives on the Enterprise Application Service Principal, not the App Registration manifest.',
        fix: 'Navigate to `Enterprise applications → [App] → Security → Permissions`, click `... → Revoke permission`, or run `Remove-MgServicePrincipalAppRoleAssignment`.',
        verify: "Run `Get-MgServicePrincipalAppRoleAssignment -ServicePrincipalId <EnterpriseAppObjectId>` to confirm `Mail.Read` is gone, and decode a fresh token to verify the `roles` claim no longer includes `Mail.Read`.",
      },
      {
        issue: 'App granted `Sites.Selected` receives `403 Forbidden` on the intended SharePoint site',
        cause: '`Sites.Selected` grants zero site access until a `/sites/{site-id}/permissions` grant binds the app to that site.',
        fix: 'Run `New-MgSitePermission` (the script in the Automation & Code tab) passing the composite SharePoint `SiteId` and exact `AppId` + `DisplayName`.',
        verify: "Run `Get-MgSitePermission -SiteId <SiteId>` to confirm the app's `AppId` and `write`/`read` role appear, then retry the Graph `/sites/{site-id}/drive` call for `200 OK`.",
      },
      {
        issue: "Exchange Online RBAC `Test-ServicePrincipalAuthorization` returns `Denied` for the target mailbox",
        cause: "`New-ServicePrincipal` in EXO was created using the App Registration's `ObjectId` instead of the Enterprise Application's `ObjectId`, or the `RecipientRestrictionFilter` does not match the mailbox.",
        fix: "Remove the misconfigured EXO service principal with `Remove-ServicePrincipal` and recreate it using the `ObjectId` from `Enterprise applications → [App] → Overview`.",
        verify: "Run `Test-ServicePrincipalAuthorization -Identity <EnterpriseAppObjectId> -Resource <TargetMailbox>` in Exchange Online PowerShell and confirm `InScope` is `True` and `Access` is `Allowed`.",
      },
      {
        issue: "Exchange Online RBAC changes appear ignored for the first 30–45 minutes",
        cause: "Exchange Online caches service principal authorization decisions for 30 minutes to 2 hours after creating or modifying a `ManagementScope` or `ManagementRoleAssignment`.",
        fix: "Wait up to 2 hours for the EXO authorization cache to expire before re-testing live Graph/EWS calls from the daemon. `Test-ServicePrincipalAuthorization` skips the cache, so use it to check the new setup straight away.",
        verify: "Confirm `Test-ServicePrincipalAuthorization` reports `Allowed` immediately in EXO PowerShell, then verify live API calls to out-of-scope mailboxes return `HTTP 403 ErrorAccessDenied` after the cache expires (up to 2 hours).",
      },
      {
        issue: "Delegated app fails with `AADSTS65001`: The user or administrator has not consented to use the application",
        cause: "The app requested a delegated scope that requires admin consent (or user consent is disabled in the tenant) and no `oauth2PermissionGrant` exists.",
        fix: "Grant tenant-wide admin consent under `Enterprise applications → [App] → Security → Permissions → Grant admin consent` or configure an Admin Consent Workflow.",
        verify: "Check `Enterprise applications → [App] → Security → Permissions` to confirm the scope appears under `Admin consent`, and re-test sign-in for `Status: Success`.",
      },
      {
        issue: "Daemon token contains empty `roles` claim even after granting Application permissions",
        cause: "The daemon requested a scope other than `https://graph.microsoft.com/.default`, or admin consent was not completed for the application permissions.",
        fix: "Ensure the `client_credentials` token request uses `scope=https://graph.microsoft.com/.default` and click `Grant admin consent` on the API permissions blade.",
        verify: "Decode the issued JWT access token and confirm the `roles` array contains the expected permission strings (for example, `Sites.Selected`).",
      },
      {
        issue: "`New-MgSitePermission` fails with `403 Access Denied` when executed by a SharePoint Administrator",
        cause: "Calling `/sites/{site-id}/permissions` via Microsoft Graph requires an app-only or delegated token with `Sites.FullControl.All` and Site Collection Admin rights on the target site.",
        fix: "Connect `Connect-MgGraph` using an administrative app or account with `Sites.FullControl.All` consented, and ensure the caller is a Site Collection Administrator on the target site.",
        verify: "Re-run `New-MgSitePermission` and confirm a `201 Created` response returning the new permission `Id`.",
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName in ("Add app role assignment to service principal", "Add delegated permission grant")
| extend Actor = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName)),
         ResourceAPI = tostring(TargetResources[0].displayName),
         Props = tostring(TargetResources[0].modifiedProperties)
| project TimeGenerated, OperationName, Actor, ResourceAPI, Props
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Application.Read.All", "Directory.Read.All" -NoWelcome
# Audit EVERY Enterprise App holding tenant-wide Microsoft Graph Application Permissions
$GraphSp = Get-MgServicePrincipal -Filter "appId eq '00000003-0000-0000-c000-000000000000'"
$RoleMap = @{}; foreach ($R in $GraphSp.AppRoles) { $RoleMap[$R.Id] = $R.Value }

Get-MgServicePrincipalAppRoleAssignedTo -ServicePrincipalId $GraphSp.Id -All | ForEach-Object {
    [PSCustomObject]@{
        EnterpriseApp     = $_.PrincipalDisplayName
        PrincipalObjectId = $_.PrincipalId
        AppPermission     = $RoleMap[$_.AppRoleId]
        GrantedOn         = $_.CreatedDateTime
    }
} | Sort-Object AppPermission, EnterpriseApp | Format-Table -AutoSize`,
    deployPs: `# PATTERN A: Fence an App strictly to 1 Shared Mailbox via Exchange Online RBAC for Applications
Connect-ExchangeOnline -ShowBanner:$false
# IMPORTANT: Pass ObjectId from ENTERPRISE APPLICATIONS blade (NOT App Registrations ObjectId)
New-ServicePrincipal -AppId "<APP-CLIENT-ID>" -ObjectId "<ENTERPRISE-APP-SPN-OBJECT-ID>" -DisplayName "SPN-InvoiceBot"
New-ManagementScope -Name "Scope-InvoicesMailboxOnly" -RecipientRestrictionFilter "PrimarySmtpAddress -eq 'invoices@contoso.com'"
New-ManagementRoleAssignment -App "<APP-CLIENT-ID>" -Role "Application Mail.Read" -CustomResourceScope "Scope-InvoicesMailboxOnly"
Test-ServicePrincipalAuthorization -Identity "SPN-InvoiceBot" -Resource "ceo@contoso.com"

# PATTERN B: Fence Sites.Selected App strictly to 1 SharePoint Site via Microsoft Graph
Connect-MgGraph -Scopes "Sites.FullControl.All" -NoWelcome
New-MgSitePermission -SiteId "contoso.sharepoint.com,<SITE-GUID>,<WEB-GUID>" -BodyParameter @{
    roles = @("write")
    grantedToIdentities = @( @{ application = @{ id = "<APP-CLIENT-ID>"; displayName = "InvoiceBot" } } )
}`,
  },

  {
    id: 'APP-03',
    domainId: 'apps-oauth',
    scenarioTag: '3. SAML 2.0 SSO & Cert Rollover',
    title: 'Enterprise App SAML 2.0 SSO Onboarding & Signing Cert Rollover',
    subtitle: 'Configure Entity ID, ACS Reply URL, NameID claims & execute zero-downtime SAML certificate rotation',
    oneLiner:
      'Onboards third-party SaaS apps via SAML 2.0 SSO, maps persistent NameID claims, and rotates signing certificates with zero outage.',
    theory: [
      {
        heading: "What SAML 2.0 SSO and Certificate Rollover Solve",
        body: "Security Assertion Markup Language (SAML 2.0) enables federated single sign-on between Microsoft Entra ID (the **Identity Provider**, or IdP) and third-party SaaS or line-of-business applications (the **Service Provider**, or SP). Instead of storing separate passwords in every vendor database, Entra ID authenticates the user and issues a cryptographically signed XML assertion. Because every SAML assertion is signed with an X.509 certificate that expires—by default after **3 years** in Entra ID—unmonitored certificate expiration causes immediate, tenant-wide login outages. Structured SAML configuration and staged certificate rollover eliminate both password sprawl and unexpected certificate cutover downtime.",
      },
      {
        heading: "How the SAML 2.0 AuthnRequest and Assertion Flow Works",
        body: "In **SP-initiated SSO**, the user visits the vendor's login URL, and the SP redirects the browser to Entra ID's SAML endpoint with an `AuthnRequest` containing an `Issuer` (matching `Identifier (Entity ID)`) and an `AssertionConsumerServiceURL` (matching `Reply URL`). Entra ID validates user assignment and Conditional Access, signs an XML `SAMLResponse` using the **Active** SAML signing certificate's private key, and posts it via the user's browser to the SP's ACS URL. The SP verifies the XML signature against its stored IdP public certificate or **App Federation Metadata Url**, extracts the `NameID` and attribute claims, and establishes a local session.",
      },
      {
        heading: "Key Concepts: Entity ID, ACS URL, NameID, and Metadata",
        body: "Four parameters govern every SAML 2.0 integration. **Identifier (Entity ID)** is the globally unique URI naming the SP in Entra ID. **Reply URL (Assertion Consumer Service URL)** is the HTTPS endpoint where the browser posts the signed SAML response. **Unique User Identifier (NameID)** maps an Entra attribute—typically `user.userprincipalname` or `user.mail`—to the SP's primary account key. **App Federation Metadata Url** publishes Entra ID's current signing certificates and endpoints dynamically; SPs that poll metadata automatically pick up staged certificates without manual XML uploads.",
      },
      {
        heading: "Interactions with Conditional Access, Assignment, and SCIM",
        body: "SAML Enterprise Applications inherit all Entra ID Conditional Access policies, MFA requirements, and session controls before Entra issues the signed assertion. Non-gallery SAML apps default to `Assignment required? = Yes`, meaning even administrators receive `AADSTS50105` until assigned under **Users and groups**. Because SAML assertions only update user attributes at login time, organizations pair SAML with **SCIM provisioning** to create, update, and disable accounts proactively in the vendor database. Sign-in logs record SAML attempts with `AuthenticationProtocol == \"saml20\"` for KQL auditing.",
      },
      {
        heading: "Limits, Certificate Lifetimes, and Rollover Behavior",
        body: "Entra ID supports SAML 2.0 SSO on Entra ID Free for gallery and non-gallery apps, though group-based assignment and advanced Conditional Access require **Entra ID P1/P2**. Self-signed SAML signing certificates generated in Entra ID default to a **3-year** validity period. A Service Principal can hold multiple certificates in `KeyCredentials`, but only **one** certificate is marked `Active` (tracked by `PreferredTokenSigningKeyThumbprint`) at any moment. Generating a new certificate stages it as `Inactive` while immediately publishing both certificates in the Federation Metadata XML.",
      },
      {
        heading: "Common Misconceptions",
        body: "A common misconception is that clicking **New Certificate** immediately breaks the active SAML integration; in fact, new certificates are created as `Inactive`, allowing safe staging until you click **Make certificate active**. Another misconception is that deleting the old certificate right after cutover is best practice; keeping the prior certificate `Inactive` for 48 hours provides an instant rollback if a secondary vendor node cached the old thumbprint. Finally, admins often assume `Notification Email` defaults to an operations mailbox, whereas it defaults to the creator's personal email unless updated to a distribution list.",
      },
      {
        heading: "Design Guidance: Metadata URL vs. Manual Certificate Upload",
        body: "Always configure the SP using Entra's **App Federation Metadata Url** whenever the vendor supports automatic metadata refresh, because staged certificates appear in the metadata XML before activation and prevent manual cutover coordination. If the vendor requires manual **Certificate (Base64)** upload and supports only one active IdP certificate, schedule a maintenance window to upload the new certificate on the vendor side and click **Make certificate active** in Entra simultaneously. Standardize `NotificationEmailAddresses` on every SAML app to a monitored IAM distribution list.",
      },
    ],
    examples: [
      {
        title: "Zero-Downtime SAML Certificate Rollover for a 6,000-User ERP",
        situation: "A 6,000-employee retailer's Workday-like ERP SAML signing certificate was 14 days from expiry, and the vendor only accepted manual Base64 certificate uploads during a 15-minute maintenance window.",
        configuration: "Step 1: `SAML Certificates → + New Certificate` (3-year expiry, saved as `Inactive`)\nStep 2: Downloaded `Certificate (Base64)` of the new inactive cert\nStep 3 (Window): Uploaded new cert in vendor admin console, then clicked `... → Make certificate active` in Entra\nNotification Email: Updated to `iam-alerts@retailer.com`",
        result: "Cutover completed in 90 seconds with zero failed logins. The prior certificate remained `Inactive` for 48 hours before removal as a rollback safeguard.",
      },
      {
        title: "Fixing NameID Mismatch After Corporate Domain Rebrand",
        situation: "After a merger, 800 users had their `UserPrincipalName` changed from `@oldcorp.com` to `@newcorp.com`, breaking SAML logins to an external expense SaaS that keyed accounts on `@oldcorp.com`.",
        configuration: "Attributes & Claims → `Unique User Identifier (Name ID)`\nSource attribute: Changed from `user.userprincipalname` to `user.mail` (which retained `@oldcorp.com` as primary SMTP during transition)\nName identifier format: `Email address`",
        result: "Users signed in immediately without duplicate accounts being created in the expense SaaS, confirmed by `saml20` `Status: Success` in Entra Sign-in logs.",
      },
      {
        title: "Configuring Multi-Environment SAML Identifiers for a SaaS App",
        situation: "A software company needed separate SAML integrations for Production and Staging instances of an internal HR portal.",
        configuration: "Prod Enterprise App: `Identifier (Entity ID)` = `https://hr.contoso.com/saml/metadata`, `Reply URL` = `https://hr.contoso.com/saml/acs`\nStaging Enterprise App: `Identifier (Entity ID)` = `https://hr-staging.contoso.com/saml/metadata`, `Reply URL` = `https://hr-staging.contoso.com/saml/acs`\n`Assignment required?`: `Yes` on Staging (scoped to `SG-HR-QA`)",
        result: "Both environments operated independently with distinct signing certificates and Conditional Access policies without `AADSTS700016` Entity ID collisions.",
      },
    ],
    license: 'Entra ID Free / P1 (Custom claims & group filtering)',
    minRole: 'Cloud Application Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/StartboardApplicationsMenuBlade/~/AppAppsPreview',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Enterprise App & Configure Basic SAML Parameters',
        where: 'Enterprise applications → + New application → Single sign-on → SAML',
        screenshots: [
          {
            src: 'screenshots/scen-saml-1.png',
            caption: 'Enterprise App SAML-based Sign-on blade: Basic SAML Configuration, Attributes & Claims, and Signing Certificates',
          },
        ],
        clicks: [
          '**Check Entra Gallery First:** Search `Enterprise applications → + New application` before picking `Create your own application (Non-gallery)`. Gallery templates pre-wire ACS URLs and SCIM schemas.',
          '**Import SP Metadata XML:** Open `Single sign-on → SAML` and click `Upload metadata file` from the vendor, or edit **Section 1 (Basic SAML Configuration)** manually.',
          '**Verify Persistent `NameID`:** In **Section 2 (Attributes & Claims)**, confirm whether the vendor keys accounts off `user.userprincipalname`, `user.mail`, or immutable `user.employeeid` / `user.objectid`.',
        ],
        fieldTable: {
          title: 'Section 1 & Section 2 SAML Field Reference',
          headers: ['SAML Blade Field', 'Expected Value', 'Common Production Pitfall'],
          rows: [
            ['`Identifier (Entity ID)`', 'Unique URI of the SaaS SP (e.g. `https://saml.vendor.com/sp`)', 'Case-sensitive; trailing-slash mismatch triggers `AADSTS700016`'],
            ['`Reply URL (ACS URL)`', 'HTTPS endpoint where Entra POSTs `SAMLResponse`', 'Must use `https://`; supports multiple Prod/UAT URLs with 1 Default checked'],
            ['`Sign on URL`', 'SP-initiated login page URL (leave **blank** for IdP-initiated)', 'Populating `Sign on URL` switches the portal Test button to SP-initiated mode'],
            ['`Unique User Identifier (NameID)`', '`user.userprincipalname` (default) or `user.employeeid`', 'Name/marriage UPN renames create duplicate SaaS accounts unless keyed off persistent ID or synced via SCIM'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Harden SAML Signing Option, Notification DL & Group Assignment',
        where: 'Single sign-on → SAML Certificates (Section 3)  |  Properties & Users and groups',
        screenshots: [
          {
            src: 'screenshots/app-ent-apps-list.png',
            caption: 'Assigning permitted Security Groups & setting Assignment Required = Yes under Properties',
          },
        ],
        clicks: [
          '**Sign Both Response & Assertion:** Edit **Section 3 (`SAML Certificates`)** and set `Signing Option` = `Sign SAML response and assertion` to block XML Signature Wrapping (XSW) attacks.',
          '**Set Shared Notification Email:** Replace the creator\'s personal email in `Notification Email` with your permanent `iam-ops@contoso.com` distribution list for 60/30/7-day cert expiry alerts.',
          '**Require Explicit Group Assignment:** Confirm `Properties → Assignment required?` = `Yes`, then assign authorized security groups under `Users and groups`.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Execute Zero-Downtime SAML Certificate Rollover',
        where: 'Single sign-on → SAML Certificates → Edit → + New certificate',
        screenshots: [
          {
            src: 'screenshots/scen-saml-1.png',
            caption: 'Staging an Inactive SAML signing certificate alongside the Active certificate before cutover',
          },
        ],
        clicks: [
          '**Stage 30 Days Ahead:** Open `SAML Certificates → Edit → + New certificate → Save`. Entra generates the new 3-year certificate as `Inactive` with zero disruption to live logins.',
          '**Dynamic Metadata Vendors:** If the vendor polls your **App Federation Metadata Url**, Entra publishes **both** `Active` and `Inactive` public keys automatically—wait 24h, then click `... → Make certificate active`.',
          '**Manual `.cer` Upload Vendors:** Download the `Inactive` Base64 cert, open a 5-minute maintenance bridge with the vendor admin, upload the new `.cer` on the vendor side, and click `Make certificate active` simultaneously.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Prefer OIDC vs. SAML When Both Are Offered',
          text: 'Both OIDC and SAML 2.0 enforce identical Conditional Access policies; OIDC eliminates 3-year XML signing certificate rollovers, while SAML remains standard for Workday, AWS IAM Identity Center, ServiceNow, and Salesforce.',
        },
      ],
      exclusions: [
        {
          tag: 'SAML TOKEN ENCRYPTION (P1)',
          color: 'sky',
          item: 'Encrypt SAML Assertions Only When Passing Sensitive PII Claims',
          note: 'Standard SAML assertions travel base64-encoded through the user\'s browser POST body. When emitting SSN/compensation attributes, upload the vendor\'s X.509 public cert under `Enterprise App → Token encryption`.',
        },
      ],
      nuances: [
        {
          title: 'Why Admins Hit AADSTS50105 Immediately After SAML Setup',
          body: 'Non-gallery SAML apps default to `Properties → Assignment required?` = `Yes`. Even a **Global Administrator** clicking `Test this application` gets blocked with `AADSTS50105` until their user or test group is assigned under `Users and groups`.',
        },
        {
          title: 'Keep Old Inactive Certificate for 48 Hours Post-Cutover',
          body: 'Never delete the prior certificate immediately after clicking `Make certificate active`. Retaining it as `Inactive` for 48 hours gives you a 10-second rollback if a secondary vendor cluster node cached the old thumbprint.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: '`AADSTS700016`: Application with identifier `<EntityID>` was not found in the directory',
        cause: 'Vendor `AuthnRequest` `Issuer` differs by a trailing slash, `http` vs `https`, or capitalization from Section 1 `Identifier (Entity ID)`.',
        fix: 'Copy the exact identifier string shown in the `AADSTS700016` error message and add it under `Basic SAML Configuration → Identifier (Entity ID)`.',
        verify: "Retry SP-initiated sign-in and confirm `Entra ID → Sign-in logs` shows `AuthenticationProtocol: saml20` with `Status: Success`.",
      },
      {
        issue: '`AADSTS750054`: `SAMLRequest` or `SAMLResponse` must be present as query string parameters',
        cause: 'User bookmarked Entra\'s raw SAML endpoint URL instead of the vendor\'s SP login URL.',
        fix: 'Populate the vendor login URL in `Basic SAML Configuration → Sign on URL`, or distribute the `User access URL` from the Enterprise App `Properties` blade.',
        verify: "Open the `User access URL` in an InPrivate browser window and confirm the vendor login flow completes without `AADSTS750054`.",
      },
      {
        issue: "`AADSTS50105`: User not assigned to the SAML application immediately after creation",
        cause: "Non-gallery SAML Enterprise Applications default to `Assignment required? = Yes`, blocking all users—including Global Admins—until explicitly assigned.",
        fix: "Open `Enterprise applications → [App] → Users and groups → + Add user/group` and assign your test user or pilot security group.",
        verify: "Click `Test this application` on the `Single sign-on` blade and confirm the SAML assertion succeeds without `AADSTS50105`.",
      },
      {
        issue: "Vendor returns `Invalid Signature` or `Certificate Mismatch` after SAML certificate renewal",
        cause: "The new signing certificate was made `Active` in Entra ID before the vendor updated its stored public certificate or refreshed the Federation Metadata URL.",
        fix: "If the old certificate is still `Inactive` in Entra, click `... → Make certificate active` on the old cert to restore service, coordinate metadata/cert upload with the vendor, then re-activate the new cert.",
        verify: "Confirm `PreferredTokenSigningKeyThumbprint` matches the thumbprint configured on the vendor SP and verify a test user completes SAML login.",
      },
      {
        issue: "User signs into the vendor SaaS but lands in the wrong account or receives `User not found`",
        cause: "The `Unique User Identifier (Name ID)` claim in Entra sends `user.userprincipalname` while the vendor expects `user.mail` or `user.employeeid`.",
        fix: "Open `Single sign-on → Attributes & Claims → Unique User Identifier (Name ID)` and update the `Source attribute` to match the vendor's expected identifier.",
        verify: "Use `Test this application` → `View SAML response` (or browser SAML-tracer) to confirm `<NameID>` contains the expected attribute value.",
      },
      {
        issue: "`AADSTS75011`: Authentication method `X509` / `Password` by which the user authenticated does not match requested `AuthnContext`",
        cause: "The vendor's `AuthnRequest` includes a strict `<RequestedAuthnContext>` element (such as `PasswordProtectedTransport`) that conflicts with passwordless or MFA sign-in in Entra ID.",
        fix: "Ask the vendor to omit `RequestedAuthnContext` or set `Comparison=\"minimum\"` in their SAML `AuthnRequest`.",
        verify: "Inspect the decoded `AuthnRequest` in SAML-tracer to confirm `RequestedAuthnContext` is removed or relaxed, and verify sign-in succeeds in `Sign-in logs`.",
      },
      {
        issue: "`AADSTS7000112`: Application is disabled",
        cause: "`Enabled for users to sign-in?` is set to `No` under `Enterprise applications → [App] → Properties`.",
        fix: "Navigate to `Enterprise applications → [App] → Properties`, toggle `Enabled for users to sign-in?` to `Yes`, and click `Save`.",
        verify: "Re-test the SAML sign-in and confirm `Sign-in logs` show `Status: Success` instead of `AADSTS7000112`.",
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(7d)
| where AuthenticationProtocol == "saml20" and ResultType != 0
| project TimeGenerated, UserPrincipalName, AppDisplayName, ResultType, ResultDescription, IPAddress
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Application.Read.All" -NoWelcome
# Export ALL SAML Enterprise Apps & Days Remaining Before Active Signing Certificate Expiry
Get-MgServicePrincipal -Filter "preferredSingleSignOnMode eq 'saml'" -All -Property DisplayName,AppId,PreferredTokenSigningKeyThumbprint,KeyCredentials,NotificationEmailAddresses |
  ForEach-Object {
      $Sp = $_
      $ActiveCert = $Sp.KeyCredentials | Where-Object {
          $_.CustomKeyIdentifier -and ([System.BitConverter]::ToString($_.CustomKeyIdentifier) -replace '-','') -eq $Sp.PreferredTokenSigningKeyThumbprint
      } | Select-Object -First 1
      if (-not $ActiveCert) { $ActiveCert = $Sp.KeyCredentials | Sort-Object EndDateTime -Descending | Select-Object -First 1 }
      if ($ActiveCert) {
          [PSCustomObject]@{
              SAMLApp       = $Sp.DisplayName
              ExpiresOn     = $ActiveCert.EndDateTime
              DaysLeft      = ($ActiveCert.EndDateTime - (Get-Date)).Days
              NotifyAddress = ($Sp.NotificationEmailAddresses -join '; ')
          }
      }
  } | Sort-Object DaysLeft | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Application.ReadWrite.All" -NoWelcome
# Stage a fresh 3-year SAML Signing Certificate (created Inactive until cutover) & standardize alert DL
$SpObjectId = "<ENTERPRISE-APP-SERVICE-PRINCIPAL-OBJECT-ID>"
Add-MgServicePrincipalTokenSigningCertificate -ServicePrincipalId $SpObjectId -EndDateTime (Get-Date).AddYears(3)
Update-MgServicePrincipal -ServicePrincipalId $SpObjectId -NotificationEmailAddresses @("iam-alerts@contoso.com")`,
  },

  {
    id: 'APP-04',
    domainId: 'apps-oauth',
    scenarioTag: '4. SCIM 2.0 Automated Provisioning',
    title: 'Automated SCIM 2.0 SaaS User & Group Provisioning',
    subtitle: 'Automate SaaS account creation, attribute expressions, scoping filters & T+0 leaver deprovisioning',
    oneLiner:
      'Automates SCIM 2.0 SaaS account creation, attribute expressions, and 40-minute leaver deprovisioning while preventing license leaks and quarantine outages.',
    theory: [
      {
        heading: "What SCIM 2.0 Provisioning Solves",
        body: "System for Cross-domain Identity Management (**SCIM 2.0**) is an open REST/JSON standard that automates user and group lifecycle management between Microsoft Entra ID and external SaaS applications. While SAML 2.0 and OIDC handle authentication at login time, they cannot create accounts before a user's first sign-in or disable a SaaS license when an employee leaves. SCIM solves this by having Entra ID push `POST /Users`, `PATCH /Users`, and `PATCH /Groups` calls automatically, ensuring SaaS directories stay synchronized for joiners, movers, and leavers without manual CSV uploads.",
      },
      {
        heading: "How the Entra Provisioning Service Works Under the Hood",
        body: "When **Provisioning Mode** is set to `Automatic`, the Entra Provisioning Service runs an initial full sync followed by incremental sync cycles every **40 minutes**. In each cycle, Entra queries its directory delta log and evaluates every object against three sequential gates: **App Assignment** (when `Scope` is `Sync only assigned users and groups`), **Scoping Filters** (for example, `userType EQUALS Member`), and **Attribute Mapping**. For each in-scope user, Entra issues a `GET /Users?filter=...` lookup using the **Matching Precedence** attributes; if no match exists, it sends `POST /Users`; if matched, it sends `PATCH /Users` for changed attributes or `active: false` on removal.",
      },
      {
        heading: "Key Concepts: Matching Precedence, Watermarks, and Quarantine",
        body: "**Matching Precedence** defines the ordered keys (`userName`, `externalId`, `emails`) Entra uses to link an Entra user to an existing SaaS account without creating duplicates. **Sync Watermarks** track the directory delta cursor; clicking **Restart provisioning** clears the watermark and forces a full re-evaluation. If a SaaS SCIM endpoint returns repeated `401 Unauthorized`, `429`, or `5xx` errors over an extended window, Entra places the job into **Quarantine**—halting all syncs until the credential or endpoint is fixed and the job is restarted.",
      },
      {
        heading: "Interactions with Dynamic Groups, HR Joiner/Leaver, and Governance",
        body: "SCIM provisioning pairs directly with Entra ID **Dynamic User Groups** and **Lifecycle Workflows**. When HR sets a user's `accountEnabled` to `false` or removes them from an assigned Dynamic Group, the next 40-minute SCIM cycle sends `PATCH /Users/{id}` with `active: false` to revoke the SaaS seat immediately. Note that Entra App Assignments do **not** traverse nested security groups for SCIM provisioning; only direct members of an assigned group are provisioned. **Provision on demand** (`POST /synchronization/jobs/{id}/provisionOnDemand`) bypasses the 40-minute timer for urgent onboarding or offboarding.",
      },
      {
        heading: "Licensing, Limits, and Timing Behavior",
        body: "Automated SCIM provisioning to gallery and custom non-gallery apps requires **Entra ID P1 or P2** (though Entra ID Free supports provisioning for a small subset of Microsoft-partnered apps). Incremental cycles run about every **40 minutes**. **Provision on demand** in the admin center handles one user at a time, or one group with up to 5 members. In-progress **Soft Deletes** (`active: false`) are reversible if the user is re-assigned within the SaaS app's retention window; permanent `DELETE` calls depend on the vendor's SCIM schema support.",
      },
      {
        heading: "Common Misconceptions",
        body: "A frequent misconception is that setting `Sync only assigned users and groups` provisions nested subgroups; in fact, Entra ignores nested groups in Enterprise App assignments, so nested users are silently skipped. Another misconception is that `Sync all users and groups` is safer during rollout; in reality, syncing all users often pushes service accounts, guests, and contractors into paid SaaS seats, exhausting licenses immediately. Finally, admins sometimes assume disabling a user in Entra immediately logs them out of every SaaS app; SCIM takes up to 40 minutes unless triggered via **Provision on demand**.",
      },
      {
        heading: "Design Guidance: Scope, Scoping Filters, and Accidental Deletions",
        body: "Always set `Scope` to **Sync only assigned users and groups** and bind a flat security group or Dynamic User Group rather than `All Users`. Add a **Scoping Filter** on the user mapping (such as `userType EQUALS Member`) to guarantee B2B guests are never provisioned into paid SaaS licenses. Enable **Prevent accidental deletions** with a threshold (for example, `500` objects) so an upstream HR sync error does not mass-disable SaaS accounts, and route **Notification Email** alerts to an IAM distribution list to catch **Quarantine** events early.",
      },
    ],
    examples: [
      {
        title: "Automating Slack Enterprise Grid Provisioning for 3,500 Staff",
        situation: "A 3,500-employee media company wanted Slack accounts and channel groups provisioned automatically for full-time staff while excluding 900 B2B guests and contractors.",
        configuration: "Provisioning Scope: `Sync only assigned users and groups` (assigned `DYNG-FTE-AllStaff`)\nScoping Filter: `userType EQUALS Member` AND `accountEnabled EQUALS True`\nMatching Precedence: `#1 userPrincipalName → userName`, `#2 mail → emails[type eq \"work\"].value`\nAccidental Deletion Threshold: `250` users",
        result: "Initial sync matched 3,480 existing Slack accounts without duplicates and provisioned 20 new hires. Zero B2B guests consumed Slack seats.",
      },
      {
        title: "Immediate Leaver Deprovisioning via Provision on Demand",
        situation: "A financial services firm needed terminated employees' AWS IAM Identity Center and ServiceNow accounts disabled within 2 minutes of HR termination instead of waiting up to 40 minutes.",
        configuration: "HR Offboarding PowerShell / Logic App webhook:\n1. Set Entra `accountEnabled = $false`\n2. Invoke Graph `Invoke-MgProvisionServicePrincipalSynchronizationJobOnDemand` passing the user's `ObjectId` and `ruleId`",
        result: "SCIM `PATCH /Users/{id}` (`active: false`) completed in under 5 seconds for terminated users, verified in `AADProvisioningLogs`.",
      },
      {
        title: "Recovering a Quarantined SCIM Job After Bearer Token Expiry",
        situation: "A SaaS vendor's SCIM OAuth bearer token expired after 12 months, causing Entra to place the ServiceNow provisioning job into Quarantine.",
        configuration: "1. Generated new long-lived SCIM token in ServiceNow\n2. Pasted into `Enterprise applications → ServiceNow → Provisioning → Admin Credentials → Secret Token`\n3. Clicked `Test Connection` → `Save`\n4. Clicked `Restart provisioning`",
        result: "The job exited Quarantine immediately, cleared the backlog of 42 pending joiner/leaver updates in the next cycle, and resumed 40-minute incremental syncs.",
      },
    ],
    license: 'Entra ID P1 / P2',
    minRole: 'Application Administrator / Cloud Application Admin',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/StartboardApplicationsMenuBlade/~/AppAppsPreview',
    steps: [
      {
        stepNumber: 1,
        title: 'Connect SCIM 2.0 Endpoint, Bearer Token & Assigned Scope',
        where: 'Enterprise applications → [SaaS App] → Provisioning → Provisioning Mode: Automatic',
        screenshots: [
          {
            src: 'screenshots/scen-scim_cfg-1.png',
            caption: 'Enterprise App Provisioning blade: Connecting SCIM 2.0 Tenant URL + Secret Token & Testing Connection',
          },
          {
            src: 'screenshots/scen-scim-1.png',
            caption: 'How Entra Provisioning Service syncs assigned Users & Groups to SCIM /Users and /Groups endpoints',
          },
        ],
        clicks: [
          '**Enable Automatic Mode:** Open `Enterprise applications → [App] → Provisioning → Get started` and set `Provisioning Mode` = `Automatic`.',
          '**Validate SCIM Credentials:** Enter the vendor\'s SCIM 2.0 `Tenant URL` and OAuth `Secret Token` under **Admin Credentials**, then click `Test Connection`.',
          '**Lock Scope & Quarantine Alerts:** Expand **Settings**, set `Notification Email` to your IAM ops DL, check `Send an email notification when a failure occurs`, and set `Scope` = `Sync only assigned users and groups`.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Configure Attribute Expressions, Soft-Delete Mapping & Scoping Filters',
        where: 'Provisioning → Mappings → Provision Microsoft Entra ID Users → Source Object Scope',
        screenshots: [
          {
            src: 'screenshots/scen-scim-3.png',
            caption: 'Customizing SCIM Attribute Mapping expressions & Matching Precedence (userName vs externalId)',
          },
        ],
        clicks: [
          '**Block Guest Seat Leaks:** Open `Mappings → Provision Microsoft Entra ID Users → Source Object Scope` and add scoping clause `userType EQUALS "Member"` so external B2B guests never consume paid SaaS seats.',
          '**Verify Leaver Deactivation Formula:** Confirm target SCIM attribute `active` uses `Switch([IsSoftDeleted], , "False", "True", "True", "False")` so disabling or unassigning a user flips `active = false` in the SaaS app.',
          '**Check Matching Precedence #1:** Keep `userPrincipalName → userName` as Precedence `1` so Entra links cleanly to pre-existing manual SaaS accounts instead of failing with duplicate POST errors.',
        ],
        fieldTable: {
          title: 'Essential Entra SCIM Expression Builder Formulas',
          headers: ['Use Case', 'Entra Provisioning Expression', 'Runtime Behavior'],
          rows: [
            ['Auto-Disable Leavers in SaaS', '`Switch([IsSoftDeleted], , "False", "True", "True", "False")`', 'Flips SCIM `active=false` on Entra disable, soft-delete, or app unassignment'],
            ['Fallback Email If Mail Null', '`Coalesce([mail], [userPrincipalName])`', 'Populates `userPrincipalName` whenever `mail` is empty'],
            ['Normalize Lowercase Login', '`ToLower([userPrincipalName], )`', 'Prevents case-sensitive duplicate users in AWS, Linux, or GitHub targets'],
            ['Extract SamAccountName Prefix', '`Item(Split([userPrincipalName], "@"), 1)`', 'Extracts `"jane.doe"` prefix before the `@` domain'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Validate With Provision on demand Before Starting 40-Minute Sync',
        where: 'Provisioning → Provision on demand → Start provisioning',
        screenshots: [
          {
            src: 'screenshots/scen-scim-4.png',
            caption: 'Running Provision on demand for 1 test user to inspect all evaluation stages before bulk sync',
          },
        ],
        clicks: [
          '**Dry-Run 1 Test User First:** Click `Provision on demand`, select an assigned test user, and verify all 4 stages: `Import`, `Determine if user is in scope`, `Match user between source and target`, and `Perform action`.',
          '**Start Continuous Sync:** Return to `Overview` and click `Start provisioning` (runs initial full sync once, then incremental delta syncs every **40 minutes**).',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Always Pair SCIM With SAML/OIDC SSO',
          text: 'SAML SSO alone does not kill active vendor API tokens or reclaim expensive SaaS licenses when an employee terminates. SAML + SCIM guarantees automated `T+40m` (or instant on-demand) SaaS account deactivation.',
        },
      ],
      exclusions: [
        {
          tag: 'CRITICAL SCOPE GUARDRAIL',
          color: 'rose',
          item: 'Never Select `Sync all users and groups`',
          note: 'Syncing all directory objects pushes shared mailboxes, room equipment, break-glass accounts, and B2B guests straight into external vendor SaaS tenants.',
        },
      ],
      nuances: [
        {
          title: 'Preventing SCIM Quarantine Outages From Expiring Vendor Bearer Tokens',
          body: 'Vendors like AWS IAM Identity Center, Slack, and Atlassian issue SCIM bearer tokens that expire after `365 days`. When a token returns `HTTP 401/403`, Entra places the job in **Quarantine** and halts new-hire onboarding. Track SCIM bearer tokens in your secret rotation calendar and monitor `Quarantine` via the PowerShell audit in the Troubleshooting & KQL tab.',
        },
        {
          title: 'Avoid Restart provisioning on 20k+ User Tenants During Business Hours',
          body: '`Restart provisioning` wipes the sync watermark and re-evaluates every assigned user from scratch (taking hours on large tenants). Use `Provision on demand` to push an urgent new hire or VIP termination in **5 seconds**.',
        },
        {
          title: 'Nested Groups Are Ignored by SCIM App Assignments',
          body: 'Assigning a parent group that contains nested child groups only provisions **direct** members of the parent group. Flatten group assignments or use Dynamic User Groups.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'User added to assigned group 15 minutes ago still has no account in AWS / Slack / ServiceNow',
        cause: 'Incremental SCIM cycles run every 40 minutes, or the user sits inside a nested subgroup.',
        fix: 'Confirm direct group membership, then open `Provisioning → Provision on demand` to push the user in 5 seconds.',
        verify: "Check the `Provision on demand` result panel for `Success` on all 4 steps (Import, Scope, Match, Export) and confirm the account appears in `AADProvisioningLogs`.",
      },
      {
        issue: 'Provisioning log shows `Skipped: OutOfScope` or `Error: DuplicateTargetEntries`',
        cause: 'User failed a scoping filter (e.g., `userType != Member`) or already existed manually in the SaaS app under a different `externalId`.',
        fix: 'Set `userPrincipalName → userName` as **Matching Precedence #1** so Entra adopts the existing SaaS account.',
        verify: "Run `Provision on demand` for the affected user and confirm `Action: Update` with `ResultType: Success` in `Provisioning logs`.",
      },
      {
        issue: "Provisioning job enters `Quarantine` with `401 Unauthorized` or `InvalidCredentials`",
        cause: "The vendor SCIM bearer token expired, was rotated on the vendor side, or the `Tenant URL` changed.",
        fix: "Generate a fresh SCIM bearer token in the SaaS admin portal, update `Secret Token` under `Provisioning → Admin Credentials`, click `Test Connection`, `Save`, and `Restart provisioning`.",
        verify: "Check `Provisioning → Overview` to confirm the status banner changes from `Quarantined` to `Healthy` and `Last cycle` completes with `Success`.",
      },
      {
        issue: "Terminated user remains `Active` in the SaaS app after `accountEnabled` was set to `false` in Entra",
        cause: "The `active` attribute mapping is missing or modified, the user is still within the 40-minute cycle window, or the SaaS app requires `IsSoftDeleted` mapped to `active` via `Not([IsSoftDeleted])`.",
        fix: "Verify the `Not([IsSoftDeleted]) → active` mapping under `Attribute Mapping → Users`, then trigger `Provision on demand` for the terminated user.",
        verify: "Inspect `Provisioning logs` for `Action: Disable` (`active: false`) with `ResultType: Success` and confirm the user is deactivated in the SaaS admin console.",
      },
      {
        issue: "Provisioning paused with `Accidental deletions threshold exceeded`",
        cause: "More users than the configured threshold were queued for deprovisioning in a single cycle (often caused by a Dynamic Group rule edit or HR sync glitch).",
        fix: "Verify whether the deletions are legitimate; if legitimate, click `Allow accidental deletions` for that cycle under `Provisioning → Overview`, otherwise fix the group/HR filter first.",
        verify: "Confirm the `Provisioning → Overview` status returns to `Healthy` and `AADProvisioningLogs` records expected updates.",
      },
      {
        issue: "SCIM `Test Connection` fails with `403 Forbidden` or `404 Not Found`",
        cause: "The `Tenant URL` is missing the `/scim/v2` path suffix required by the vendor, or the vendor's IP allowlist is blocking Azure Entra Provisioning Service IP ranges.",
        fix: "Verify the exact SCIM v2 base URL in the vendor documentation and allowlist the `AzureActiveDirectory` service tag / Entra Provisioning IP ranges if the vendor restricts inbound traffic.",
        verify: "Click `Test Connection` under `Admin Credentials` and confirm the green notification `The supplied credentials are authorized to enable provisioning`.",
      },
      {
        issue: "Group memberships fail to sync while user provisioning succeeds",
        cause: "The `Groups` mapping is disabled, the vendor SCIM endpoint does not support `/Groups`, or the group itself is not directly assigned under `Users and groups`.",
        fix: "Verify `Provision Microsoft Entra ID Groups` is enabled under `Mappings`, confirm the vendor supports SCIM `/Groups`, and ensure the target group is directly assigned to the Enterprise App.",
        verify: "Filter `Provisioning logs` by `Type: Group` and confirm `ResultType: Success` for `Create` or `Update` actions.",
      },
    ],
    diagnosticKql: `AADProvisioningLogs
| where TimeGenerated > ago(7d)
| where ResultType != "Success"
| project TimeGenerated, ServicePrincipalName, Action, ResultType, SourceIdentity, TargetIdentity, Description
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Synchronization.Read.All", "Application.Read.All" -NoWelcome
# Find ALL Enterprise App SCIM Provisioning Jobs currently stuck in QUARANTINE across the tenant
Get-MgServicePrincipal -All -Property Id,DisplayName | ForEach-Object {
    $Sp = $_
    try {
        $Jobs = Get-MgServicePrincipalSynchronizationJob -ServicePrincipalId $Sp.Id -ErrorAction Stop
        foreach ($J in $Jobs | Where-Object { $null -ne $_.Status.Quarantine }) {
            [PSCustomObject]@{
                EnterpriseApp    = $Sp.DisplayName
                JobId            = $J.Id
                QuarantineReason = $J.Status.Quarantine.Reason
                QuarantinedSince = $J.Status.Quarantine.SeriesBegan
            }
        }
    } catch {}
} | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Synchronization.ReadWrite.All" -NoWelcome
# Trigger instant On-Demand SCIM Provisioning / Deprovisioning for 1 User (e.g. from HR Joiner/Leaver webhook)
$SpId   = "<ENTERPRISE-APP-SPN-OBJECT-ID>"
$JobId  = (Get-MgServicePrincipalSynchronizationJob -ServicePrincipalId $SpId | Select-Object -First 1).Id
$RuleId = (Get-MgServicePrincipalSynchronizationJobSchema -ServicePrincipalId $SpId -SynchronizationJobId $JobId).SynchronizationRules[0].Id

Invoke-MgGraphRequest -Method POST -Uri "https://graph.microsoft.com/v1.0/servicePrincipals/$SpId/synchronization/jobs/$JobId/provisionOnDemand" -Body (@{
    parameters = @( @{
        ruleId   = $RuleId
        subjects = @( @{ objectId = "<USER-OBJECT-ID>"; objectTypeName = "User" } )
    } )
} | ConvertTo-Json -Depth 6)`,
  },

  {
    id: 'APP-05',
    domainId: 'apps-oauth',
    scenarioTag: '5. OAuth Consent & Illicit Grants',
    title: 'OAuth User Consent Lockdown, Admin Workflow & Illicit Grant Triage',
    subtitle: 'Stop OAuth consent phishing, route business requests to reviewers & revoke malicious grants',
    oneLiner:
      'Stops OAuth consent phishing by blocking unverified user consent, routing business requests to reviewers, and revoking illicit grants.',
    theory: [
      {
        heading: "What OAuth Consent Governance Solves",
        body: "OAuth consent phishing tricks users into granting a malicious third-party multi-tenant application delegated permissions such as `Mail.Read`, `Files.Read.All`, or `Notes.Read.All`. Unlike password phishing, OAuth consent bypasses MFA because the user authenticates legitimately to Entra ID and authorizes an `oauth2PermissionGrant` that issues refresh tokens to the attacker's app. Locking down **User consent settings** and enabling the **Admin Consent Workflow** stops end users from authorizing unvetted apps while providing a structured request-and-review pipeline for legitimate business tools.",
      },
      {
        heading: "How Consent Evaluation and Grant Storage Work Under the Hood",
        body: "During an interactive OAuth `/authorize` request, Entra ID checks whether an `oauth2PermissionGrant` already exists on the local Service Principal with `ConsentType = AllPrincipals` (admin consent) or `ConsentType = Principal` for that specific user. If no grant covers the requested `scope`, Entra evaluates the tenant's **User consent policy** (`permissionGrantPoliciesAssigned`). If user consent is blocked (`Do not allow user consent`) or the scope exceeds the allowed low-impact policy, Entra checks if the **Admin Consent Workflow** is enabled: if enabled, it renders a business-justification form and creates a pending `appConsentRequest` for designated reviewers.",
      },
      {
        heading: "Key Concepts: ConsentType, Verified Publisher, and Low-Impact Scopes",
        body: "Entra ID classifies delegated grants into `AllPrincipals` (tenant-wide admin consent) and `Principal` (per-user consent). The **Microsoft-managed `ManagePermissionGrantsForSelf.*-low` policy** permits users to consent only to apps from a **Verified Publisher** requesting low-impact permissions such as `User.Read`, `openid`, `profile`, `email`, and `offline_access`—never `Mail.*`, `Files.*`, or `Sites.*`. **Verified Publisher** status indicates the vendor completed Microsoft Partner Center MPN verification, though it is not a guarantee against compromised vendor apps.",
      },
      {
        heading: "Interactions with Conditional Access, Defender, and Assignment",
        body: "Approving a request in the **Admin Consent Workflow** writes an `AllPrincipals` grant onto the Enterprise Application, meaning every user in the tenant can consentless-sign in unless `Assignment required?` is set to `Yes` on the Enterprise App. **Microsoft Defender for Cloud Apps** and **Entra ID Audit Logs** monitor `Consent to application` events to detect suspicious `AllPrincipals` or `Principal` grants. Additionally, Conditional Access policies targeting the app or `All cloud apps` still evaluate at sign-in time, but cannot retroactively revoke an already-issued refresh token without session revocation.",
      },
      {
        heading: "Licensing, Limits, and Workflow Defaults",
        body: "User consent policies, the Admin Consent Workflow, and custom `permissionGrantPolicies` are available on **Entra ID Free** and **P1/P2**. Pending admin consent requests in the Admin Consent Workflow automatically **expire after 30 days** if no reviewer acts on them, and email notifications are sent to configured reviewers (or fallback admins). Note that setting user consent to `Do not allow user consent` does **not** retroactively revoke existing `oauth2PermissionGrants` created before the policy change; pre-existing grants must be audited and deleted separately.",
      },
      {
        heading: "Common Misconceptions",
        body: "A widespread misconception is that disabling user consent automatically cleans up past illicit grants; in reality, every prior `Principal` grant remains active until explicitly deleted via `Remove-MgOauth2PermissionGrant`. Another misconception is that `Verified Publisher` blue badges guarantee an app is benign, whereas threat actors have abused compromised partner accounts to obtain verified status. Finally, admins often assume approving an Admin Consent Request scopes the app only to the requester; it actually grants `AllPrincipals` tenant-wide unless `Assignment required?` is enabled.",
      },
      {
        heading: "Design Guidance: Blocking User Consent Safely",
        body: "Always enable and configure the **Admin Consent Workflow** with at least two active reviewers (such as Security Ops and App Admins) *before* switching **User consent for applications** to `Do not allow user consent` or `Allow user consent for apps from verified publishers, for selected permissions (Recommended)`. Immediately audit and purge legacy `Principal` grants holding `Mail.*`, `Files.*`, `Sites.*`, or `Chat.*` scopes. Whenever a reviewer approves a department-specific tool, immediately set `Assignment required? = Yes` and scope the Enterprise App to that department's security group.",
      },
    ],
    examples: [
      {
        title: "Eliminating Shadow OAuth Phishing Risk at a 5,000-Seat University",
        situation: "A university had default `Allow user consent for apps` enabled and discovered 140 unverified third-party apps holding user-consented `Mail.Read` and `Files.Read.All` grants.",
        configuration: "1. Enabled `Admin consent requests`: Reviewers = `SG-IAM-ConsentReviewers`, `Request expires after (days): 30`\n2. Switched `User consent for applications` to `Do not allow user consent`\n3. Ran Graph audit of `oauth2PermissionGrants` and deleted all `Principal` grants containing `Mail.*` or `Files.*`",
        result: "Illicit OAuth phishing attempts dropped to blocked `Approval required` prompts with justification routing, while legitimate academic tools were reviewed within 4 business hours.",
      },
      {
        title: "Scoping an Approved Marketing Analytics App After Admin Consent",
        situation: "A 12-person Marketing team requested access to a verified social analytics SaaS via the Admin Consent Workflow.",
        configuration: "1. Reviewer approved request in `Enterprise applications → Admin consent requests`\n2. Opened `Enterprise applications → [Social Analytics] → Properties`\n3. Set `Assignment required?` = `Yes`\n4. Assigned `SG-Marketing-Team` under `Users and groups`",
        result: "The Marketing team gained immediate access under the `AllPrincipals` consent grant, while the remaining 1,800 employees were blocked by `AADSTS50105`.",
      },
      {
        title: "Rapid Containment of a Compromised Multi-Tenant OAuth App",
        situation: "SOC received an alert that 9 users had consented to a rogue PDF-converter app requesting `Mail.ReadWrite` and `offline_access`.",
        configuration: "1. `Enterprise applications → [Rogue PDF App] → Properties`: Set `Enabled for users to sign-in?` = `No`\n2. PowerShell: `Remove-MgOauth2PermissionGrant` for every grant tied to the app's `ClientId`\n3. Revoked user refresh tokens with `Revoke-MgUserSignInSession` for the 9 affected accounts",
        result: "Token issuance halted immediately, all active refresh tokens were invalidated, and the Service Principal was preserved in a disabled state for forensic review.",
      },
    ],
    license: 'Entra ID Free / P1',
    minRole: 'Privileged Role Admin (Consent Policy) / Cloud App Admin (Reviewers)',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/ConsentPoliciesMenuBlade/~/UserSettings',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Admin Consent Workflow BEFORE Blocking User Consent',
        where: 'Enterprise applications → Consent and permissions → Admin consent settings',
        screenshots: [
          {
            src: 'screenshots/app-admin-consent-wf.png',
            caption: 'Enabling Admin consent workflow FIRST so users get a clean "Justification + Request Approval" screen',
          },
        ],
        clicks: [
          '**Sequence Rule:** Turn on **Admin consent workflow** *before* locking down user consent so employees see a justification request box instead of a hard `Need admin approval` dead-end.',
          '**Configure Reviewers:** Set `Users can request admin consent to apps they are unable to consent to` = `Yes`, add your IAM/AppSec reviewer group, enable email alerts, and set `Requests will expire after (days)` = `30`.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Lock Down User Consent & Group Owner Consent Settings',
        where: 'Enterprise applications → Consent and permissions → User consent settings',
        screenshots: [
          {
            src: 'screenshots/app-user-consent.png',
            caption: 'Disabling open user consent (CIS L1: Do not allow user consent; Balanced: Verified Publishers Low-Impact only)',
          },
        ],
        clicks: [
          '**Enforce CIS L1 Baseline:** Under `User consent for applications`, select `Do not allow user consent` (recommended), or use the `Verified publishers + Low impact` posture below.',
          '**Lock Group Owner Consent:** Under `Group owner consent for apps accessing data`, select `Do not allow group owner consent` so regular Teams owners cannot grant bots access to Team files and chats.',
          '**Save & Audit Classifications:** If using the balanced tier, open `Permission classifications` and classify **only** `openid`, `profile`, `email`, `offline_access`, and `User.Read` as `Low impact`.',
        ],
        fieldTable: {
          title: 'OAuth User Consent Postures & Permission Classification Matrix',
          headers: ['Consent Posture Option', 'Graph Grant Policy Assigned', 'Security Verdict & Allowed Scopes'],
          rows: [
            ['`Do not allow user consent` (CIS L1 Recommended)', 'Empty `@()` (Zero user self-consent)', '**Maximum Protection:** All 3rd-party OAuth apps route through Admin Consent Workflow'],
            ['`Allow for verified publishers, selected permissions`', '`managePermissionGrantsForSelf.microsoft-user-default-low`', '**Balanced:** Safe *only* if `Low impact` is strictly limited to `openid`, `profile`, `email`, `User.Read`'],
            ['`Allow user consent for apps` (Legacy Default)', '`microsoft-user-default-legacy`', '**CRITICAL RISK:** Any phished employee can grant rogue external apps `Mail.ReadWrite` & `Files.ReadWrite.All`'],
            ['`Group owner consent = Do not allow`', 'Empty group-owner grant policy', '**Mandatory:** Blocks standard M365 Group/Team owners from authorizing 3rd-party data extraction bots'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Triage Requests Safely & Purge Pre-Existing Illicit Grants',
        where: 'Enterprise applications → Admin consent requests  |  Microsoft Defender App Governance',
        screenshots: [
          {
            src: 'screenshots/ja-img-24.png',
            caption: 'Auditing existing User-consented OAuth apps & Graph permissions in Defender App Governance / Entra',
          },
        ],
        clicks: [
          '**Scope Approved Apps Immediately:** Approving an request in `Admin consent requests` grants **tenant-wide** consent (`AllPrincipals`). Immediately open `Enterprise applications → [App] → Properties`, set `Assignment required?` = `Yes`, and assign only the requester\'s group.',
          '**Hunt Legacy User Grants:** Blocking user consent only prevents *future* grants—run the PowerShell hunter in the Troubleshooting & KQL tab to find and revoke pre-existing user-consented `Mail.*`, `Files.*`, and `Chat.*` tokens.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Defend Against Passwordless & MFA-Bypassing Consent Phishing',
          text: 'Illicit OAuth consent grants bypass FIDO2 Passkeys and Compliant Device CA because the victim signs in legitimately and hands a persistent OAuth token directly to the attacker\'s multi-tenant app.',
        },
      ],
      exclusions: [
        {
          tag: 'GROUP OWNER BLIND SPOT',
          color: 'rose',
          item: 'Disable `Group owner consent for apps accessing data`',
          note: 'Admins frequently disable User Consent while leaving Group Owner Consent enabled—allowing any employee who owns a Teams channel to approve 3rd-party apps reading all SharePoint files in that Team.',
        },
      ],
      nuances: [
        {
          title: 'Admin Consent Approval Grants AllPrincipals Access Until Scoped',
          body: 'Clicking `Review permissions and consent → Accept` inside the Admin Consent Workflow grants consent for **every user in the tenant**. If only a 5-person Marketing team requested the tool, immediately set `Assignment required?` = `Yes` on the new Enterprise App and assign `SG-App-MarketingTool`.',
        },
        {
          title: 'Verified Publisher Blue Badge Does NOT Guarantee App Safety',
          body: 'Threat actors have abused compromised or fraudulently verified Partner Center accounts to display blue checkmarks during OAuth phishing campaigns. Never classify `Mail.*`, `Files.*`, `Sites.*`, or `Calendars.*` as `Low impact`.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Admin Consent Workflow is enabled, yet user still hits `Approval required` with no justification box',
        cause: 'Vendor login URL hardcodes legacy `prompt=admin_consent` query parameter, which forces an admin credential prompt instead of the user request screen.',
        fix: 'Strip `prompt=admin_consent` from the authorization URL, or have an Application Admin review and open the `/adminconsent` URL directly once.',
        verify: "Re-test the login URL without `prompt=admin_consent` as a standard user and confirm the `Approval required` screen displays the justification text box and `Request approval` button.",
      },
      {
        issue: 'Need to immediately contain a malicious OAuth app already consented by 12 employees',
        cause: 'Existing `oauth2PermissionGrants` and refresh tokens remain active until the local Service Principal is disabled and grants are deleted.',
        fix: 'Open `Enterprise applications → [Malicious App] → Properties`, set `Enabled for users to sign-in?` = `No`, and delete its `oauth2PermissionGrants` via `Remove-MgOauth2PermissionGrant`.',
        verify: "Run `Get-MgServicePrincipalOauth2PermissionGrant -ServicePrincipalId <SpObjectId>` to confirm zero grants remain, and verify `Sign-in logs` show `AADSTS7000112` (disabled) for any subsequent token refresh attempts.",
      },
      {
        issue: "`AADSTS90094`: Admin approval is required for the requested permissions, and no reviewers receive notifications",
        cause: "The Admin Consent Workflow is enabled, but `Selected users` / `Groups` under `Reviewers` is empty or the reviewer mailbox blocks external/system notifications.",
        fix: "Open `Enterprise applications → Consent and permissions → Admin consent settings`, add active reviewers under `Reviewers`, and set `Users can request admin consent` = `Yes`.",
        verify: "Submit a test request as a non-admin user and confirm it appears under `Enterprise applications → Activity → Admin consent requests → Pending`.",
      },
      {
        issue: "Users can still consent to a `Verified Publisher` app even though `Do not allow user consent` was selected",
        cause: "The `User consent settings` radio button was set to `Allow user consent for apps from verified publishers, for selected permissions`, or the user already had an existing `Principal` grant from before the change.",
        fix: "Switch `User consent for applications` to `Do not allow user consent` if zero user consent is desired, and delete pre-existing `oauth2PermissionGrants`.",
        verify: "Check `Get-MgPolicyAuthorizationPolicy` (`PermissionGrantPolicyIdsAssignedToDefaultUserRole`) to confirm it is empty, and test sign-in with a fresh user account.",
      },
      {
        issue: "Reviewer clicks `Review permissions and consent` in the Admin Consent queue and receives `AADSTS65001` or permission denied",
        cause: "The reviewer has `Cloud Application Administrator` or `Application Administrator` role, which can review requests, but the app requests a privileged permission or the reviewer lacks `Privileged Role Administrator` / `Global Administrator`.",
        fix: "Ensure a `Global Administrator` or `Privileged Role Administrator` reviews requests that include high-privilege Graph `Application` or directory-write scopes.",
        verify: "Have the Global/Privileged Role Admin approve the request and confirm the status moves from `Pending` to `Approved` in `Admin consent requests`.",
      },
      {
        issue: "Pending Admin Consent Request disappeared after a month without anyone rejecting it",
        cause: "Admin Consent Workflow requests automatically expire after the configured `Request expires after (days)` window (default 30 days).",
        fix: "Ask the user to resubmit the request and ensure reviewers monitor the `Admin consent requests` blade or email notifications within 30 days.",
        verify: "Check `Admin consent requests → Expired` tab to confirm the prior request timed out, then verify the newly submitted request appears under `Pending`.",
      },
      {
        issue: "User consented to `offline_access` + `User.Read` before lockdown, and the app still refreshes tokens",
        cause: "Disabling user consent only blocks *new* `oauth2PermissionGrants`; existing `Principal` grants and refresh tokens continue working.",
        fix: "Delete the user's `oauth2PermissionGrant` via `Remove-MgOauth2PermissionGrant` and call `Revoke-MgUserSignInSession` for the user.",
        verify: "Confirm `Get-MgUserOauth2PermissionGrant -UserId <UserId>` no longer lists the app and the app receives `invalid_grant` on its next refresh attempt.",
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName == "Consent to application"
| mv-expand Prop = TargetResources[0].modifiedProperties
| where tostring(Prop.displayName) in ("ConsentContext.IsAdminConsent", "ConsentAction.Permissions")
| project TimeGenerated, Actor=tostring(InitiatedBy.user.userPrincipalName), App=tostring(TargetResources[0].displayName), PropName=tostring(Prop.displayName), Value=tostring(Prop.newValue)
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Directory.Read.All" -NoWelcome
# Hunt ALL pre-existing User-Consented OAuth Grants holding high-risk Mail, Files, Sites, Chat, or Directory scopes
Get-MgOauth2PermissionGrant -All | Where-Object {
    $_.ConsentType -eq "Principal" -and $_.Scope -match "Mail|Files|Sites|Chat|Contacts|Directory"
} | ForEach-Object {
    $Sp = Get-MgServicePrincipal -ServicePrincipalId $_.ClientId -ErrorAction SilentlyContinue
    [PSCustomObject]@{
        AppName      = $Sp.DisplayName
        Publisher    = $Sp.VerifiedPublisher.DisplayName
        UserObjectId = $_.PrincipalId
        RiskyScopes  = $_.Scope
        GrantId      = $_.Id
    }
} | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.Authorization" -NoWelcome
# CIS M365 5.1.5.1: Disable open User Consent AND Group Owner Consent tenant-wide
Invoke-MgGraphRequest -Method PATCH -Uri "https://graph.microsoft.com/v1.0/policies/authorizationPolicy" -Body (@{
    defaultUserRolePermissions = @{
        permissionGrantPoliciesAssigned = @()
    }
} | ConvertTo-Json -Depth 4)`,
  },

  {
    id: 'APP-06',
    domainId: 'apps-oauth',
    scenarioTag: '6. OIDC Federation & Zero Secrets',
    title: 'Secret Elimination: Workload Identity Federation (OIDC) & Property Lock',
    subtitle: 'Replace expiring Client Secrets in GitHub/Azure DevOps/AWS/K8s with OIDC & lock SPN credentials',
    oneLiner:
      'Replaces expiring Client Secrets in GitHub, Kubernetes, and AWS with OIDC Workload Identity Federation and Service Principal property locks.',
    theory: [
      {
        heading: "What Workload Identity Federation (OIDC) Solves",
        body: "External CI/CD pipelines (GitHub Actions, GitLab, Azure DevOps) and workloads running outside Azure (AWS IAM, Kubernetes/EKS/GKE) traditionally authenticate to Entra ID using static **Client Secrets** (`passwordCredentials`). Static secrets create two operational risks: leaked secrets in CI/CD variables allow silent, long-lived impersonation, and expired secrets cause sudden deployment outages. **Workload Identity Federation** eliminates static secrets by establishing an OpenID Connect (OIDC) trust between Entra ID and the external identity provider, allowing the workload to exchange short-lived signed OIDC tokens for Entra ID access tokens.",
      },
      {
        heading: "How OIDC Token Exchange Works Under the Hood",
        body: "When a GitHub Actions job or Kubernetes pod starts, its local platform issues a short-lived, cryptographically signed OIDC JWT containing `iss` (issuer URL), `sub` (subject identifier, such as `repo:Org/Repo:environment:Production`), and `aud` (`api://AzureADTokenExchange`). The workload sends this JWT as a `client_assertion` (`client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer`) to Entra ID's `/oauth2/v2.0/token` endpoint. Entra ID fetches the external issuer's public JWKS keys via its OIDC discovery document, verifies the JWT signature and exact `iss`/`sub`/`aud` match against the configured **Federated Identity Credential**, and issues a standard Entra access token.",
      },
      {
        heading: "Key Concepts: Federated Credentials and Service Principal Property Locks",
        body: "A **Federated Identity Credential (FIC)** is defined by three exact-match fields: `Issuer`, `Subject`, and `Audience` (`api://AzureADTokenExchange`). Wildcards are not supported in `Subject` because exact matching prevents unauthorized branches or pull requests from assuming production roles. Separately, attackers with `Application.ReadWrite.All` can inject hidden `passwordCredentials` directly onto an Enterprise Application (`servicePrincipal`)—bypassing App Registration secret monitoring. Configuring a **Service Principal Property Lock** (`servicePrincipalLockConfiguration`) blocks `passwordCredentials` and `keyCredentials` from being added directly to the Service Principal.",
      },
      {
        heading: "Interactions with Managed Identities, Workload ID Premium, and Audit Logs",
        body: "For Azure deployments and Graph app-only automation, OIDC Federated Identity Credentials can be attached directly to an **Azure User-Assigned Managed Identity** instead of an App Registration, eliminating App Registration ownership and secret management altogether. With **Entra ID Workload Identities Premium**, organizations can enforce `defaultAppManagementPolicy` to block new `passwordAddition` tenant-wide or cap certificate lifetimes. Every token exchange and credential modification is logged in `AuditLogs` and `SigninLogs` (`ServicePrincipalSignInLogs` in Log Analytics).",
      },
      {
        heading: "Licensing, Limits, and Token Lifetimes",
        body: "Configuring OIDC **Federated Identity Credentials** on App Registrations and User-Assigned Managed Identities is included in **Entra ID Free** at no extra cost. Up to **20** federated identity credentials can be added per App Registration or User-Assigned Managed Identity (with exact-match subject strings). Blocking `passwordAddition` or enforcing certificate lifetime policies via `appManagementPolicy` requires **Entra ID Workload Identities Premium**. External OIDC assertion tokens are typically valid for only a few minutes, and issued Entra access tokens default to a 1-hour lifetime.",
      },
      {
        heading: "Common Misconceptions",
        body: "A common misconception is that Federated Identity Credentials support wildcard subjects like `repo:Contoso/*`; Entra ID enforces exact string matching on `sub` (and case sensitivity) to prevent privilege escalation from untrusted branches or pull requests. Another misconception is that deleting all secrets from the **App Registration** guarantees no secrets exist; an attacker can still store a secret directly on the **Enterprise Application** (`servicePrincipal.passwordCredentials`) unless `servicePrincipalLockConfiguration` is enabled. Finally, some teams forget that `id-token: write` permission must be declared in GitHub Actions YAML.",
      },
      {
        heading: "Design Guidance: Managed Identity vs. App Registration with OIDC",
        body: "Prefer attaching OIDC Federated Identity Credentials to a **User-Assigned Managed Identity** whenever the workload only needs Azure RBAC permissions or Microsoft Graph Application roles, because Managed Identities have no client secrets and cannot be configured with redirect URIs. Use an **App Registration** with OIDC only when you need multi-tenant behavior or delegated user flows. For GitHub Actions, always scope the `Subject` to a protected **GitHub Environment** (e.g., `environment:Production`) with required reviewers, and enable `servicePrincipalLockConfiguration` on every high-privilege Service Principal.",
      },
    ],
    examples: [
      {
        title: "Passwordless Terraform Deployments from GitHub Actions",
        situation: "A SaaS company deployed Terraform to Azure from GitHub Actions using a 2-year Client Secret stored in GitHub Secrets, which failed security audit.",
        configuration: "Identity: Azure User-Assigned Managed Identity `mi-tf-prod`\nFIC Issuer: `https://token.actions.githubusercontent.com`\nFIC Subject: `repo:AcmeSaaS/infra-terraform:environment:Production`\nFIC Audience: `api://AzureADTokenExchange`\nGitHub Workflow: `permissions: { id-token: write, contents: read }`, `environment: Production`, `azure/login@v2` with `client-id`, `tenant-id`, `subscription-id` (no `client-secret`)",
        result: "Removed the static Client Secret completely. Pull requests could not assume the Production identity, and `azure/login@v2` exchanged OIDC tokens cleanly during approved Production runs.",
      },
      {
        title: "EKS Kubernetes Workload Accessing Azure Key Vault via OIDC",
        situation: "A fintech running microservices on AWS EKS needed pods to read secrets from Azure Key Vault without storing Entra Client Secrets in Kubernetes Secrets.",
        configuration: "App Registration: `app-eks-kv-reader` (Client Secrets: 0)\nFIC Issuer: `https://oidc.eks.us-east-1.amazonaws.com/id/<EKS-OIDC-ID>`\nFIC Subject: `system:serviceaccount:payments:kv-reader-sa`\nFIC Audience: `api://AzureADTokenExchange`\nKey Vault RBAC: `Key Vault Secrets User` assigned to `app-eks-kv-reader`",
        result: "EKS pods projected their Kubernetes Service Account JWT and exchanged it via Azure Identity SDK (`WorkloadIdentityCredential`) for Key Vault access tokens with zero stored secrets.",
      },
      {
        title: "Blocking Backdoor Service Principal Secrets on a Tier-0 Sync App",
        situation: "A security review found that an App Registration had no secrets, but its corresponding Enterprise Application could still accept `Add-MgServicePrincipalPasswordSingleSignOn` or Graph `addPassword` calls.",
        configuration: "Graph PATCH `/servicePrincipals/{spObjectId}`:\n`servicePrincipalLockConfiguration: { isEnabled: true, allProperties: true, credentialsWithUsageVerify: \"Sensitive\", credentialsWithUsageSign: \"Sensitive\", identifierUris: true, tokenEncryptionKeyId: true }`",
        result: "Subsequent attempts by an Application Admin to inject a `passwordCredential` onto the Service Principal returned `403 Forbidden`, closing the backdoor credential vector.",
      },
    ],
    license: 'Entra ID Free / P1 / Workload ID Premium',
    minRole: 'Application Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade',
    steps: [
      {
        stepNumber: 1,
        title: 'Configure OIDC Federated Identity Credential & Delete Client Secrets',
        where: 'App registrations → [App] → Certificates & secrets → Federated credentials → + Add credential',
        screenshots: [
          {
            src: 'screenshots/scen-oidc_fed-1.png',
            caption: 'Adding a Federated Credential (GitHub Actions, Kubernetes, Customer Managed Keys, or Other OIDC Issuer)',
          },
        ],
        clicks: [
          '**Add OIDC Trust:** Open `Certificates & secrets → Federated credentials → + Add credential` and select `GitHub Actions deploying Azure resources`, `Kubernetes accessing Azure resources`, or `Other issuer` (GitLab, Terraform Cloud, AWS).',
          '**Scope Strict Subject Claims:** Bind production deploy apps strictly to `Entity type = Environment` (e.g. `Production` gated by required GitHub reviewers) or protected branch `main`.',
          '**Delete Static Client Secrets:** Once your pipeline authenticates via `azure/login@v2` OIDC, remove all legacy entries under the `Client secrets` tab.',
        ],
        fieldTable: {
          title: 'Exact OIDC Federated Credential Settings (Preventing Fork/PR Takeover)',
          headers: ['OIDC Field', 'Production Value (GitHub Actions Example)', 'Security Trap to Avoid'],
          rows: [
            ['`Issuer`', '`https://token.actions.githubusercontent.com`', 'Exact trailing-slash match required against OIDC `.well-known` discovery'],
            ['`Entity type`', '`Environment` (`Production`) or `Branch` (`main`)', '**Never** bind Prod SPNs to `Pull request`—unmerged PR workflows could assume Prod roles'],
            ['`Subject identifier`', '`repo:ContosoOrg/InfraRepo:environment:Production`', 'Case-sensitive on GitHub Org, Repo, and Environment name'],
            ['`Audience`', '`api://AzureADTokenExchange`', 'Standard Microsoft Entra Workload Identity Federation audience URI'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Enable App Instance Property Lock (Block Backdoor SPN Credentials)',
        where: 'App registrations → [App] → Authentication / Graph `servicePrincipalLockConfiguration`',
        screenshots: [
          {
            src: 'screenshots/scen-oidc_fed-2.png',
            caption: 'Locking sensitive application credentials so attackers cannot inject rogue PasswordCredentials onto the Service Principal',
          },
        ],
        clicks: [
          '**Close the Midnight Blizzard Vector:** Attackers with `Cloud Application Administrator` rights can inject backdoor secrets directly onto an **Enterprise Application (`ServicePrincipal`)**—where secrets are invisible on the `App registrations` blade.',
          '**Enable Instance Property Lock:** Configure `servicePrincipalLockConfiguration` (`isEnabled = true`, `allProperties = true` or `credentialsWithUsageVerify/Sign = true`) to block local Service Principal credential injection.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Enterprise Zero-Client-Secrets Standard',
          text: 'Use **Managed Identities** for workloads inside Azure, **OIDC Workload Identity Federation** for GitHub/GitLab/Azure DevOps/AWS/EKS, and hardware/PKI **X.509 Certificates** strictly for on-premises servers.',
        },
      ],
      exclusions: [
        {
          tag: '20 CREDENTIAL QUOTA',
          color: 'sky',
          item: 'Maximum 20 Federated Credentials per App Registration',
          note: 'Do not share 1 monolithic SPN across 50 repos. Create per-workload **User-Assigned Managed Identities** (each supports 20 OIDC federated credentials with zero App Registration needed).',
        },
      ],
      nuances: [
        {
          title: 'Attach OIDC Directly to User-Assigned Managed Identities (Skip App Registrations)',
          body: 'If a CI/CD pipeline or AKS pod only calls Azure ARM or Microsoft Graph App Roles (no interactive user Redirect URIs), configure OIDC Federated Credentials directly on an **Azure User-Assigned Managed Identity**—eliminating both App Registration sprawl and secret rotation.',
        },
        {
          title: 'Block Long-Lived Secrets Tenant-Wide via appManagementPolicy',
          body: 'With **Workload Identities Premium**, enforce a tenant-wide `defaultAppManagementPolicy` blocking `passwordAddition` (Client Secrets) altogether or capping certificate lifetimes to `<= 180 days`.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'GitHub Action fails with `AADSTS700213`: No matching federated identity record found for presented assertion subject',
        cause: 'Workflow ran on a Pull Request (`pull_request`) or tag (`ref:refs/tags/v1`) without declaring `environment: Production`, or Org/Repo capitalization mismatched.',
        fix: 'Inspect the exact `sub` claim printed inside the `AADSTS700213` error and ensure the GitHub job declares `environment: Production` matching your Entra `Subject identifier`.',
        verify: "Re-run the GitHub Actions job on the `Production` environment and confirm the `azure/login` step succeeds and `ServicePrincipalSignInLogs` shows `ResultType: 0`.",
      },
      {
        issue: "GitHub Action fails with `AADSTS70021`: No matching federated identity record found for presented assertion (Audience mismatch)",
        cause: "The `Audience` field on the Federated Identity Credential does not match `api://AzureADTokenExchange` (or `api://AzureADTokenExchange-<cloud>` for sovereign clouds).",
        fix: "Set `Audiences` to `api://AzureADTokenExchange` on the Federated Identity Credential and verify the GitHub `azure/login` action uses the default audience.",
        verify: "Re-run the workflow and confirm the token exchange step completes without `AADSTS70021`.",
      },
      {
        issue: "GitHub Actions workflow fails with `Error: Unable to get ACTIONS_ID_TOKEN_REQUEST_URL env variable`",
        cause: "The GitHub Actions YAML workflow is missing `permissions: id-token: write`, so GitHub does not issue an OIDC token to the runner.",
        fix: "Add `permissions:\\n  id-token: write\\n  contents: read` at the workflow or job level in `.github/workflows/*.yml`.",
        verify: "Trigger the workflow and confirm `azure/login` receives the OIDC token and authenticates to Entra ID.",
      },
      {
        issue: "`AADSTS70022`: Invalid federated token — signature validation or issuer discovery failed",
        cause: "The external OIDC issuer URL in the FIC is unreachable from Entra ID (e.g., a private Kubernetes cluster OIDC issuer not exposed publicly) or the `Issuer` URL has a trailing slash mismatch.",
        fix: "Ensure the OIDC discovery endpoint (`<Issuer>/.well-known/openid-configuration`) and JWKS URI are publicly reachable over HTTPS and match the exact `Issuer` string.",
        verify: "Run `curl <Issuer>/.well-known/openid-configuration` from an external network to confirm `200 OK` JSON, then re-test the workload login.",
      },
      {
        issue: "Trying to add a 21st Federated Identity Credential fails with `Request_BadRequest` / quota exceeded",
        cause: "Entra ID enforces a limit of 20 Federated Identity Credentials per App Registration or User-Assigned Managed Identity.",
        fix: "Split workloads across dedicated User-Assigned Managed Identities or App Registrations per team/service rather than sharing one identity across >20 repositories.",
        verify: "Run `Get-MgApplicationFederatedIdentityCredential -ApplicationId <AppObjectId>` to confirm each identity stays under 20 credentials.",
      },
      {
        issue: "`AADSTS700024`: Client assertion is not within its valid time range",
        cause: "The external workload's clock is skewed or the cached OIDC assertion expired before reaching Entra ID's `/token` endpoint.",
        fix: "Ensure NTP time synchronization on self-hosted runners/pods and request a fresh OIDC token immediately before calling `/token`.",
        verify: "Re-run the job and confirm the `exp` and `iat` claims in the OIDC token are within Entra ID's valid window and `ServicePrincipalSignInLogs` shows `ResultType: 0`.",
      },
      {
        issue: "Attempt to update `servicePrincipalLockConfiguration` fails or still allows adding secrets on the App Registration",
        cause: "`servicePrincipalLockConfiguration` only locks credentials on the local **Enterprise Application (Service Principal)**, not on the parent App Registration.",
        fix: "Keep `servicePrincipalLockConfiguration` enabled on the Service Principal *and* govern the App Registration via `Owners` restrictions or `appManagementPolicy` (`passwordAddition` disabled).",
        verify: "Run `Get-MgServicePrincipal -ServicePrincipalId <SpObjectId> -Property ServicePrincipalLockConfiguration` to confirm `IsEnabled: True` and test that `Add-MgServicePrincipalPasswordSingleSignOn` is blocked.",
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where OperationName in ("Update service principal", "Add service principal credentials", "Update application – Certificates and secrets management")
| extend Actor = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName)),
         Target = tostring(TargetResources[0].displayName)
| project TimeGenerated, OperationName, Actor, Target, ModifiedProps = tostring(TargetResources[0].modifiedProperties)
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Application.Read.All" -NoWelcome
# Hunt hidden backdoor PasswordCredentials injected directly onto ENTERPRISE APPLICATIONS (Service Principals)
Get-MgServicePrincipal -All -Property DisplayName,AppId,ServicePrincipalType,PasswordCredentials |
  Where-Object { $_.ServicePrincipalType -eq "Application" -and $_.PasswordCredentials.Count -gt 0 } |
  Select-Object DisplayName, AppId, @{N='SPNSecretCount';E={$_.PasswordCredentials.Count}} | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Application.ReadWrite.All" -NoWelcome
# Add passwordless GitHub Actions OIDC Federated Credential & lock local Service Principal properties
$AppObjectId = "<APP-REGISTRATION-OBJECT-ID>"
New-MgApplicationFederatedIdentityCredential -ApplicationId $AppObjectId -BodyParameter @{
    Name        = "GitHub-Prod-Deploy"
    Issuer      = "https://token.actions.githubusercontent.com"
    Subject     = "repo:ContosoOrg/Infra-Terraform:environment:Production"
    Audiences   = @("api://AzureADTokenExchange")
    Description = "Passwordless OIDC federation for Production GitHub Environment"
}
Update-MgApplication -ApplicationId $AppObjectId -ServicePrincipalLockConfiguration @{
    IsEnabled                  = $true
    AllProperties              = $true
    CredentialsWithUsageVerify = $true
    CredentialsWithUsageSign   = $true
}`,
  },

  {
    id: 'APP-07',
    domainId: 'apps-oauth',
    scenarioTag: '7. Entra App Proxy & KCD',
    title: 'Publish Internal Web Apps via Entra Application Proxy & KCD',
    subtitle: 'Expose on-prem IIS/SAP/Intranet apps securely with Entra MFA/CA pre-auth & zero inbound firewall ports',
    oneLiner:
      'Publishes internal on-premises web apps externally with Entra Conditional Access pre-authentication, outbound-only HA connectors, and Kerberos KCD SSO.',
    theory: [
      {
        heading: "What Entra Application Proxy and KCD Solve",
        body: "Organizations often host legacy internal web applications—such as on-premises IIS portals, SAP, or ERP dashboards—that rely on Integrated Windows Authentication (Kerberos/NTLM) and cannot speak modern OIDC or SAML. Exposing them via a DMZ reverse proxy or VPN creates inbound firewall attack surface and lacks cloud-native Conditional Access. **Microsoft Entra Application Proxy** publishes internal HTTP/HTTPS web apps externally using lightweight, **outbound-only** Private Network Connectors (port `443`), enforcing Entra ID pre-authentication and MFA in the cloud before any traffic reaches the corporate network.",
      },
      {
        heading: "How Outbound Connectors and Kerberos Constrained Delegation Work",
        body: "Private Network Connectors installed on domain-joined Windows Server VMs establish persistent outbound TLS connections (`443`) to Azure Service Bus / Application Proxy cloud endpoints. When a remote user hits the **External URL**, Entra ID authenticates the user and evaluates Conditional Access. Once approved, Entra relays the HTTP request down the outbound connector tunnel. For Integrated Windows Authentication apps, the connector performs **Kerberos Constrained Delegation (KCD)**—using S4U2Self and S4U2Proxy to obtain a Kerberos service ticket on the user's behalf for the target backend SPN (such as `HTTP/erp.corp.contoso.local`) without needing the user's password.",
      },
      {
        heading: "Key Concepts: Pre-Authentication, Split-DNS, and Connector Groups",
        body: "**Pre-Authentication (`Microsoft Entra ID`)** ensures unauthenticated internet traffic is dropped in the cloud before touching internal connectors, whereas `Passthrough` forwards all requests directly to the backend. **Connector Groups** pin specific applications to regional or network-segmented connector pairs for high availability and low latency. Using a **Custom Domain** with **Split-Brain DNS** (matching the external and internal FQDNs, such as `https://erp.contoso.com`) avoids HTML/JS **Body URL Translation**, which otherwise rewrites links on the fly and frequently breaks modern JavaScript bundles.",
      },
      {
        heading: "Interactions with Conditional Access, Entra Private Access, and Hybrid Sync",
        body: "Because App Proxy registers an **Enterprise Application**, every published app supports full **Conditional Access** (MFA, compliant device, Risky Sign-In blocking) and `Assignment required? = Yes`. KCD requires **Microsoft Entra Connect Sync** or Cloud Sync so the cloud user's `onPremisesUserPrincipalName` or `onPremisesSamAccountName` maps cleanly to an on-premises Active Directory account. While App Proxy handles clientless browser HTTP/HTTPS apps, non-HTTP protocols (`RDP`, `SSH`, `SMB`, `SQL`) use **Microsoft Entra Private Access** (Global Secure Access) over the same Private Network Connectors.",
      },
      {
        heading: "Licensing, Limits, and Infrastructure Requirements",
        body: "Microsoft Entra Application Proxy requires **Entra ID P1 or P2** (included in M365 E3/E5). Connectors run on Windows Server 2016/2019/2022/2025 (64-bit) with `.NET Framework 4.7.2+` and require outbound TCP `443` and `80` (for CRL checks) without TLS inspection/SSL termination on `*.msappproxy.net` and `*.servicebus.windows.net`. Deploy at least **two** connectors per Connector Group for automatic failover and rolling auto-updates. For KCD across multiple AD domains, **Resource-Based KCD** (`PrincipalsAllowedToDelegateToAccount`) works without requiring Domain Admin classic delegation.",
      },
      {
        heading: "Common Misconceptions",
        body: "A frequent misconception is that Application Proxy connectors require inbound firewall ports from the internet; connectors initiate all connections outbound over TLS `443`. Another misconception is that `Passthrough` mode provides Entra security; `Passthrough` bypasses Entra authentication and Conditional Access entirely, exposing the internal web server directly to unauthenticated internet scanners. Finally, enabling `Translate URLs in application body` is often assumed harmless, but it adds proxy CPU overhead and breaks hardcoded JSON/SPA routes compared to Split-Brain DNS.",
      },
      {
        heading: "Design Guidance: Securing Legacy Web Apps",
        body: "Always select **Pre Authentication = Microsoft Entra ID** and reserve `Passthrough` strictly for public PKI CRLs or webhooks that implement their own cryptographic signature checks. Deploy at least two connectors per site in a dedicated **Connector Group** and exclude `*.msappproxy.net` from TLS-inspecting firewalls. Use **Resource-Based KCD** (`Set-ADUser`/`Set-ADComputer -PrincipalsAllowedToDelegateToAccount`) for single-sign-on to IIS apps, and configure **Custom Domains + Split-Brain DNS** so internal and external users share the exact same URL.",
      },
    ],
    examples: [
      {
        title: "Publishing an On-Premises IIS ERP Portal with KCD SSO",
        situation: "A 3,000-employee logistics company hosted an internal IIS ERP at `https://erp.corp.logistics.local` using Integrated Windows Authentication and wanted remote managers to access it without VPN.",
        configuration: "Connectors: 2x Windows Server 2022 VMs in `CG-HQ-Prod`\nExternal URL: `https://erp.logistics.com` (Custom Domain with wildcard TLS cert)\nInternal URL: `https://erp.logistics.com` (Split-Brain DNS pointing to internal VIP)\nPre-Auth: `Microsoft Entra ID`, `Assignment required? = Yes`\nSSO Mode: `Integrated Windows Authentication`, `Internal Application SPN = HTTP/erp.corp.logistics.local`, `Delegated Login Identity = On-premises SAM account name`\nAD RB-KCD: `Set-ADUser svc-iis-erp -PrincipalsAllowedToDelegateToAccount $Connector1, $Connector2`",
        result: "Remote managers authenticated with Entra MFA and Conditional Access compliant-device checks, then landed directly in the ERP with zero NTLM password prompts and zero inbound firewall ports opened.",
      },
      {
        title: "Replacing Body URL Translation for a Legacy SharePoint / Reporting Portal",
        situation: "A healthcare network published an internal SSRS reporting portal via `*.msappproxy.net` with `Translate URLs in application body = Yes`, causing broken charts and 404 AJAX calls.",
        configuration: "1. Acquired TLS cert for `reports.healthorg.org` and uploaded PFX to App Proxy\n2. Created External CNAME `reports.healthorg.org -> reports-healthorg.msappproxy.net`\n3. Created Internal A record `reports.healthorg.org -> 10.20.4.50`\n4. Set `Translate URLs in headers = Yes` and `Translate URLs in application body = No`",
        result: "All JavaScript bundles and SSRS AJAX callbacks loaded cleanly with 40% lower page-load latency.",
      },
      {
        title: "Isolating Regional Connectors for Low-Latency European Intranet Access",
        situation: "A global manufacturer had US and EU datacenters; EU users were experiencing 350ms latency because App Proxy traffic routed through US connectors.",
        configuration: "Created `CG-EU-Frankfurt` with 2 connectors deployed in Frankfurt datacenter\nAssigned EU-hosted Intranet Enterprise App to `CG-EU-Frankfurt` connector group",
        result: "Round-trip latency for European employees dropped from 350ms to 38ms, and US connector failures no longer affected EU intranet availability.",
      },
    ],
    license: 'Entra ID P1 / P2',
    minRole: 'Application Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/AppProxyMenuBlade/~/Overview',
    steps: [
      {
        stepNumber: 1,
        title: 'Deploy >= 2 Private Network Connectors in a Dedicated HA Group',
        where: 'Enterprise applications → Application proxy → Download connector service & + New connector group',
        screenshots: [
          {
            src: 'screenshots/scen-app_proxy-1.png',
            caption: 'Entra Application Proxy architecture: Outbound-only TCP 443 Private Network Connectors behind corporate firewall',
          },
        ],
        clicks: [
          '**Deploy Redundant Connectors:** Install **Microsoft Entra Private Network Connector** on `>= 2` domain-joined Windows Server 2022/2025 VMs near the target app servers (requires **zero inbound firewall ports**—outbound TCP `443`/`80` only).',
          '**Bypass TLS Inspection:** Exclude `*.msappproxy.net` and `*.servicebus.windows.net` from outbound firewall SSL decryption (connectors use pinned mutual-TLS client certificates).',
          '**Assign Connector Group:** Group both VMs into a dedicated Connector Group (e.g. `CG-DC1-InternalWeb`) for active-active HA load balancing.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Publish App With Pre Authentication = Microsoft Entra ID & Custom Domain',
        where: 'Application proxy → + Configure an app  (or Enterprise App → Application proxy)',
        screenshots: [
          {
            src: 'screenshots/app-ent-apps-list.png',
            caption: 'Published App Proxy applications appear as standard Enterprise Applications targetable by Conditional Access',
          },
        ],
        clicks: [
          '**Match Internal & External FQDNs:** Set both `Internal Url` and `External Url` to `https://erp.contoso.com/` (upload your PFX TLS cert and create public DNS `CNAME → *.msappproxy.net`) to avoid broken hardcoded HTML links.',
          '**Enforce Entra Pre-Authentication:** Keep `Pre Authentication` = `Microsoft Entra ID` so unauthenticated traffic is blocked at Microsoft\'s cloud edge and evaluated by Conditional Access before touching your connector.',
          '**Harden Session Cookies:** Under **Additional Settings**, enable `Validate Backend SSL certificate`, `Http-Only Cookie = Yes`, and `Secure Cookie = Yes`.',
        ],
        fieldTable: {
          title: 'App Proxy Connector, Pre-Authentication & KCD Settings Matrix',
          headers: ['App Proxy Parameter', 'Recommended Production Value', 'Why It Matters'],
          rows: [
            ['`Pre Authentication`', '`Microsoft Entra ID` (**Never** `Passthrough` on internal apps)', 'Blocks unauthenticated internet traffic at Microsoft edge and enforces Conditional Access MFA/Device Compliance'],
            ['`Connector Group`', 'Dedicated group with `>= 2` active Windows Server connectors', 'Prevents single-VM patching/reboot outages and isolates DMZ/datacenter routing'],
            ['`External Url` vs `Internal Url`', 'Matching custom FQDN (`https://erp.contoso.com`) via Split-DNS', 'Eliminates brittle `Translate URLs in application body` rewriting and CORS failures'],
            ['`Single sign-on` Mode', '`Integrated Windows Authentication` (KCD)', 'Connector mints an on-prem Kerberos service ticket via Resource-Based KCD (`HTTP/erp.corp.contoso.local`)'],
            ['`Delegated Login Identity`', '`On-premises SAM account name` or `On-premises UPN`', 'Matches cloud-authenticated hybrid user to local AD account without prompting for NTLM password'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Configure Resource-Based Kerberos Constrained Delegation (KCD) SSO',
        where: 'On-Premises AD PowerShell (`PrincipalsAllowedToDelegateToAccount`)  |  Enterprise App → Single sign-on',
        screenshots: [
          {
            src: 'screenshots/scen-app_proxy-1.png',
            caption: 'Connector performing Kerberos Constrained Delegation (KCD) on behalf of the cloud-authenticated Entra user',
          },
        ],
        clicks: [
          '**Grant Resource-Based KCD in AD:** Configure `Set-ADUser` (or `Set-ADComputer`) `-PrincipalsAllowedToDelegateToAccount` on the backend IIS AppPool identity allowing both Connector computer accounts (works across multi-domain forests).',
          '**Bind SPN in Entra:** Open `Enterprise App → Single sign-on → Integrated Windows Authentication`, enter `Internal Application SPN` = `HTTP/erp.corp.contoso.local`, choose `On-premises user principal name` (or `SAM account name`), and save.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Retire VPN & DMZ Reverse Proxies for Legacy Internal Web Apps',
          text: 'Wraps legacy non-MFA IIS, SAP Fiori, SSRS, and SharePoint On-Premises web portals in modern FIDO2 Passkey & Compliant Device Conditional Access without opening inbound firewall ports.',
        },
      ],
      exclusions: [
        {
          tag: 'NEVER USE PASSTHROUGH',
          color: 'rose',
          item: 'Reserve `Pre Authentication = Passthrough` Strictly for Public PKI CRLs or Self-Authenticating Webhooks',
          note: '`Passthrough` disables Entra login and Conditional Access completely, forwarding unauthenticated internet requests straight to your internal web server.',
        },
      ],
      nuances: [
        {
          title: 'Use Split-Brain DNS Custom Domains Instead of Body URL Translation',
          body: 'Enabling `Translate URLs in application body` parses every HTML response on the fly, adding latency and breaking modern SPA JS bundles. Instead, match external and internal FQDNs (`https://erp.contoso.com`) via Split-DNS (`Internal DNS → Internal VIP`, `External DNS → *.msappproxy.net` CNAME).',
        },
        {
          title: 'App Proxy (HTTP/HTTPS) vs. Entra Private Access (Non-HTTP TCP/UDP)',
          body: '**Application Proxy** publishes browser HTTP/HTTPS apps clientlessly. For non-HTTP workloads (`RDP`, `SSH`, `SMB`, `SQL 1433`), deploy **Microsoft Entra Private Access** (Global Secure Access client) over the exact same Private Network Connectors.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Browser returns `502 Bad Gateway / This corporate app can\'t be accessed`',
        cause: 'Connector VM cannot resolve internal DNS, does not trust the internal PKI CA root certificate, or firewall TLS inspection broke `*.msappproxy.net`.',
        fix: 'Test opening `Internal Url` inside Edge directly on the Connector VM, import your Enterprise Root CA into `LocalMachine\\Root`, and check `Microsoft-AadApplicationProxy-Connector/Admin` Event Logs.',
        verify: "Confirm the `Internal Url` loads cleanly in Edge on the Connector VM, and re-test the `External Url` externally to observe `HTTP 200 OK`.",
      },
      {
        issue: 'User passes Entra MFA, then still gets a browser NTLM/Basic password prompt from IIS',
        cause: 'Duplicate/missing SPN in AD or missing `PrincipalsAllowedToDelegateToAccount` KCD permission on the IIS AppPool identity.',
        fix: 'Run `setspn -Q HTTP/erp.corp.contoso.local` to verify a single unique SPN owner, then apply the Resource-Based KCD PowerShell snippet in the Troubleshooting & KQL tab.',
        verify: "Check `Get-ADUser svc-iis-erp -Properties PrincipalsAllowedToDelegateToAccount` to confirm both connector computer accounts appear, and verify SSO completes without an NTLM prompt.",
      },
      {
        issue: "Application Proxy Connector status shows `Inactive` in the Entra admin center",
        cause: "The `Microsoft Entra private network connector` Windows service stopped, outbound `443` traffic to `*.msappproxy.net` / `*.servicebus.windows.net` is blocked, or TLS inspection is breaking certificate pinning.",
        fix: "Restart the connector service (`Restart-Service WAPCSvc`), bypass SSL/TLS inspection on the proxy/firewall for Microsoft Entra Application Proxy endpoints, and verify outbound `443` connectivity.",
        verify: "Open `Enterprise applications → Private network connectors` and confirm the connector status turns green (`Active`).",
      },
      {
        issue: "KCD fails with `Kerberos authentication failed` for cloud-only or B2B guest users",
        cause: "B2B guests and cloud-only Entra users have no on-premises Active Directory account (`onPremisesSamAccountName` / `onPremisesUserPrincipalName`), so KCD S4U2Self cannot impersonate them.",
        fix: "Only assign AD-synced hybrid users to KCD-enabled App Proxy apps, or switch the app's SSO mode if the backend supports header-based/anonymous auth for guests.",
        verify: "Inspect the user's `On-premises SAM account name` property in `Entra ID → Users` and confirm KCD SSO succeeds for an AD-synced test user.",
      },
      {
        issue: "SPA or legacy web app loads the login page but images, CSS, or API calls fail with `404` or CORS errors",
        cause: "The internal app hardcodes internal hostnames (`.corp.local`) in HTML/JS while `Translate URLs in application body` is disabled and Split-Brain DNS is not configured.",
        fix: "Configure a **Custom Domain** with **Split-Brain DNS** so the External URL and Internal URL share the exact same FQDN (`https://app.contoso.com`).",
        verify: "Open browser DevTools `Network` tab and confirm all JS/CSS/API requests resolve to the custom domain with `200 OK`.",
      },
      {
        issue: "Upload of Custom Domain TLS certificate fails with `Invalid certificate`",
        cause: "The uploaded `.pfx` file is missing the private key, is missing the intermediate CA chain, or does not cover the exact External URL hostname.",
        fix: "Export the certificate as a `.pfx` including the private key and full certificate chain, ensuring the SAN matches the External URL.",
        verify: "Upload the `.pfx` under `Application proxy → Custom domain` and confirm the certificate thumbprint and expiration date display without error.",
      },
      {
        issue: "`AADSTS50105`: User not assigned to the Application Proxy Enterprise App",
        cause: "`Assignment required?` is set to `Yes` on the Enterprise App and the user is not a member of an assigned security group.",
        fix: "Open `Enterprise applications → [App] → Users and groups → + Add user/group` and assign the user or their security group.",
        verify: "Re-test the External URL and check `Sign-in logs` for `Status: Success` and `ConditionalAccessStatus: success`.",
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(7d)
| where AppDisplayName has "ERP" or ResourceDisplayName has "Application Proxy"
| project TimeGenerated, UserPrincipalName, AppDisplayName, ResultType, ResultDescription, ConditionalAccessStatus, IPAddress
| order by TimeGenerated desc`,
    diagnosticPs: `# Run in On-Premises AD PowerShell to configure Resource-Based KCD for 2 HA App Proxy Connectors
$Connector1  = Get-ADComputer "APPPROXY-VM01"
$Connector2  = Get-ADComputer "APPPROXY-VM02"
$IisPoolAcct = Get-ADUser "svc-iis-erp" # Use Get-ADComputer if IIS AppPool runs as NetworkService/LocalSystem
Set-ADUser -Identity $IisPoolAcct -PrincipalsAllowedToDelegateToAccount @($Connector1, $Connector2)
Get-ADUser -Identity $IisPoolAcct -Properties PrincipalsAllowedToDelegateToAccount |
  Select-Object -ExpandProperty PrincipalsAllowedToDelegateToAccount`,
    deployPs: `Connect-MgGraph -Scopes "Directory.Read.All" -NoWelcome
# Audit all App Proxy Connector Groups & flag any Single-Point-Of-Failure (< 2 active connectors)
Invoke-MgGraphRequest -Method GET -Uri "https://graph.microsoft.com/beta/onPremisesPublishingProfiles/applicationProxy/connectorGroups?$expand=members" -OutputType PSObject |
  Select-Object -ExpandProperty value | ForEach-Object {
      $Count = @($_.members).Count
      [PSCustomObject]@{
          ConnectorGroup = $_.name
          IsDefault      = $_.isDefault
          ConnectorCount = $Count
          HAStatus       = if ($Count -ge 2) { "HEALTHY_HA" } else { "SINGLE_POINT_OF_FAILURE" }
      }
  } | Format-Table -AutoSize`,
  },

  {
    id: 'APP-08',
    domainId: 'apps-oauth',
    scenarioTag: '8. App Roles & Group Claim Overage',
    title: 'Custom App Roles, Group Claims & Fixing >150 Group Token Overage',
    subtitle: 'Emit clean RBAC roles in JWT/SAML tokens & fix broken logins when users belong to >150–200 groups',
    oneLiner:
      'Emits clean RBAC `roles` claims and eliminates 150/200-group Token Overage failures by scoping group claims strictly to assigned groups.',
    theory: [
      {
        heading: "What App Roles and Group Claim Scoping Solve",
        body: "Applications integrated with Microsoft Entra ID need authorization metadata—such as admin, approver, or viewer privileges—delivered inside SAML assertions or OIDC/OAuth JWT tokens. Emitting raw `All` or `Security` groups into tokens causes two major operational problems: application code becomes tightly coupled to hardcoded directory GUIDs, and users who belong to many groups trigger **Token Overage**, where Entra strips the `groups` claim completely to keep HTTP headers and cookies within size limits. **Custom App Roles** and **Groups assigned to the application** (`ApplicationGroup`) solve both problems cleanly.",
      },
      {
        heading: "How Group Claims, Token Overage, and App Roles Work Under the Hood",
        body: "When an app requests `groups` via `groupMembershipClaims` (OIDC) or SAML Group Claims, Entra ID counts the user's transitive group memberships matching the filter. If the count exceeds **150 groups** in a SAML token or **200 groups** in an OIDC/OAuth JWT access or ID token, Entra omits the `groups` array and instead emits `_claim_names` / `_claim_sources` (for JWT) or a Graph link (for SAML) pointing to `/users/{id}/getMemberObjects`. Most SaaS apps ignore that overage pointer and silently drop the user's roles. By contrast, **App Roles** evaluate only the Enterprise App's `Users and groups` assignments and emit compact strings in the `roles` claim.",
      },
      {
        heading: "Key Concepts: App Roles vs. ApplicationGroup vs. sAMAccountName",
        body: "**App Roles** are defined on the App Registration (`appRoles`) with a human-readable `Display name` and a code-facing `Value` (such as `Invoice.Approver`), then mapped to Entra security groups on the Enterprise Application. **Groups assigned to the application** (`ApplicationGroup`) restricts the `groups` claim exclusively to groups directly assigned to that Enterprise Application, keeping token sizes small. When legacy apps require `sAMAccountName` instead of Group Object IDs, cloud-native Entra groups have no on-premises `sAMAccountName` unless **Emit group name for cloud-only groups** is checked.",
      },
      {
        heading: "Interactions with SAML, OIDC, PIM, and Governance",
        body: "Both SAML 2.0 Enterprise Applications and OIDC/OAuth App Registrations support **App Roles** and `ApplicationGroup` filtering. For high-privilege application roles (such as `Portal.Admin`), organizations can bind **Privileged Identity Management (PIM) for Groups** to the security group mapped to that App Role, requiring MFA and justification before a user receives the `roles` claim in their next token. Furthermore, **Entitlement Management** access packages can govern membership in the security groups mapped to App Roles.",
      },
      {
        heading: "Licensing, Limits, and Token Ceilings",
        body: "Defining **App Roles** and configuring `groupMembershipClaims` is available in **Entra ID Free**, while assigning **Security Groups** (rather than individual users) to App Roles requires **Entra ID P1 or P2**. Entra ID enforces hard group-claim ceilings of **150 groups** for SAML tokens and **200 groups** for JWTs (ID/access tokens), including nested transitive memberships. Note that `Groups assigned to the application` (`ApplicationGroup`) still counts against those ceilings if you assign more than 150/200 groups to a single Enterprise Application.",
      },
      {
        heading: "Common Misconceptions",
        body: "A frequent misconception is that **Token Overage** throws an `AADSTS` error; in reality, Entra issues a valid token without the `groups` claim (replacing it with `_claim_names`), causing the target app to treat tenured admins as having zero permissions while new hires log in normally. Another misconception is that `sAMAccountName` group claims include cloud-only Entra groups automatically; without `Emit group name for cloud-only groups`, cloud-created groups are silently omitted. Finally, App Roles do not require the app to call Microsoft Graph—the `roles` array is already inside the JWT/SAML token.",
      },
      {
        heading: "Design Guidance: App Roles First, Scoped Groups Second",
        body: "For all custom-developed applications (OIDC or SAML), define semantic **App Roles** (`Invoice.Approver`, `Portal.Admin`) and read the `roles` claim in code rather than hardcoding group GUIDs. For third-party SaaS apps (such as Grafana, ArgoCD, or AWS) that require a `groups` claim instead of `roles`, always set the group claim filter to **Groups assigned to the application** (`ApplicationGroup`) and assign only the specific RBAC groups needed by that app. Use **Group ID** (`objectId`) wherever possible, or enable **Emit group name for cloud-only groups** if `sAMAccountName` is mandatory.",
      },
    ],
    examples: [
      {
        title: "Fixing >200 Group Token Overage in Grafana Enterprise OIDC",
        situation: "A 2,000-person engineering org used Grafana with OIDC group claims set to `Security groups`. Senior engineers belonging to >220 AD/Entra groups lost all Grafana Admin/Editor access.",
        configuration: "App Registration → `Token configuration → Edit groups claim`:\nChanged from `Security groups` to `Groups assigned to the application`\nEnterprise App → `Users and groups`: Assigned `SG-Grafana-Admins`, `SG-Grafana-Editors`, and `SG-Grafana-Viewers`",
        result: "The JWT `groups` claim dropped from >220 groups (overage) to 1–3 assigned GUIDs per user. Senior engineers immediately regained Grafana Admin access.",
      },
      {
        title: "Implementing Semantic App Roles for an Internal Expense Portal",
        situation: "An internal ASP.NET Core expense portal previously checked 6 hardcoded Entra Group Object IDs in code, requiring code deployments whenever Finance reorganized groups.",
        configuration: "App Registration → `App roles`: Created `Expense.Approver` and `Expense.Auditor` (`Allowed member types: Users/Groups`)\nEnterprise App → `Users and groups`: Mapped `SG-Finance-Managers` → `Expense.Approver` and `SG-Internal-Audit` → `Expense.Auditor`",
        result: "Application code now checks `[Authorize(Roles = \"Expense.Approver\")]`, decoupling IAM group changes from application releases and eliminating overage risk.",
      },
      {
        title: "Emitting Cloud-Only Group Names in a Legacy SAML App",
        situation: "A manufacturing company migrated RBAC groups for a SAML wiki from on-premises AD to cloud-only Entra Security Groups, and users lost wiki permissions.",
        configuration: "Enterprise App → `Single sign-on → Attributes & Claims → Groups returned in claim`:\nSelection: `Groups assigned to the application`\nSource attribute: `sAMAccountName`\nChecked: `Emit group name for cloud-only groups`",
        result: "Both legacy AD-synced groups (`sAMAccountName`) and new cloud-only Entra groups (`displayName`) appeared in the SAML `groups` assertion.",
      },
    ],
    license: 'Entra ID Free / P1',
    minRole: 'Application Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade',
    steps: [
      {
        stepNumber: 1,
        title: 'Define Clean Business App roles Inside App Registration',
        where: 'App registrations → [App] → App roles → + Create app role',
        screenshots: [
          {
            src: 'screenshots/scen-app_roles-3.png',
            caption: 'Creating clean business App Roles (e.g. Invoice.Approver, Portal.Admin) emitted inside the JWT "roles" array',
          },
        ],
        clicks: [
          '**Create Semantic App Roles:** Open `App registrations → [App] → App roles → + Create app role`, set `Display name` = `Invoice Approver`, `Allowed member types` = `Users/Groups`, and `Value` = `Invoice.Approver`.',
          '**Map Security Groups to Roles:** Open `Enterprise applications → [App] → Users and groups → + Add user/group` and map `SG-Finance-Approvers` to `Invoice Approver`.',
          '**Simplify App Code:** Application code checks `token.roles.includes("Invoice.Approver")` with zero hardcoded Entra Group GUIDs and zero token overage risk.',
        ],
      },
      {
        stepNumber: 2,
        title: 'Scope Group Claims Strictly to Groups assigned to the application',
        where: 'Enterprise applications → Single sign-on (or App Registration → Token configuration) → + Add groups claim',
        screenshots: [
          {
            src: 'screenshots/scen-grp_claims-2.png',
            caption: 'CRITICAL SETTING: Choose "Groups assigned to the application" (NOT "All security groups") to prevent >150 Group Overage',
          },
          {
            src: 'screenshots/scen-grp_claims-3.png',
            caption: 'Selecting Group ID vs sAMAccountName vs Cloud-only group display names for SAML/JWT emission',
          },
        ],
        clicks: [
          '**Never Emit `All security groups`:** Senior staff routinely belong to `> 150–200` transitive groups, triggering Entra\'s hard **Group Claim Overage** removal.',
          '**Select `Groups assigned to the application`:** Click `+ Add groups claim` and tick **only** `Groups assigned to the application` so Entra emits strictly the 3–10 groups assigned on the Enterprise App.',
          '**Include Cloud-Only Group Names:** If a vendor requires `sAMAccountName` instead of Group Object GUIDs, also tick `Emit group name for cloud-only groups` so cloud-native Entra groups are not silently dropped.',
        ],
        fieldTable: {
          title: 'Entra Token Group Claim Overage Limits vs. Scoped Alternatives',
          headers: ['Token / Claim Mode', 'Hard Group Ceiling', 'What Happens Above Limit & Best Practice'],
          rows: [
            ['SAML 2.0 (`All security groups`)', '**150 groups**', 'Entra strips `groups` assertion and emits `http://schemas.microsoft.com/claims/groups.link` — breaks 95% of SaaS apps'],
            ['OIDC / OAuth JWT (`All security groups`)', '**200 groups** (`6` in legacy Implicit URL)', 'Entra removes `groups` array and emits `_claim_names` / `_claim_sources` Graph lookup pointer'],
            ['`Groups assigned to the application`', 'Up to 150/200 *assigned* to that 1 app', '**Recommended for 3rd-Party Apps:** Emits only the 3–10 app-assigned groups; immune to tenant group sprawl'],
            ['`App roles` (`roles` claim)', 'Emits assigned App Role values only', '**Recommended for Custom Apps:** Tiny fast JWT (`roles: ["Admin"]`), zero Group GUID coupling'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Every SAML or OIDC App Using Group-Based RBAC (AWS, Grafana, Jenkins, ArgoCD)',
          text: 'Eliminates the classic escalation ticket where a veteran engineer or newly promoted Director suddenly loses all SaaS roles after joining their 151st (SAML) or 201st (JWT) security group.',
        },
      ],
      exclusions: [
        {
          tag: 'PRIVACY & TOKEN SIZE',
          color: 'emerald',
          item: 'Stop Leaking All 140 Internal Security Group Names to External Vendors',
          note: 'Emitting `All security groups` exposes your internal AD group naming taxonomy (including M&A project groups and incident response groups) inside every 3rd-party SAML POST.',
        },
      ],
      nuances: [
        {
          title: 'Why Cloud-Only Entra Groups Vanish When sAMAccountName Is Selected',
          body: 'Cloud-created Entra Security Groups do not have an on-premises `sAMAccountName`. Selecting `sAMAccountName` without checking **`Emit group name for cloud-only groups`** causes Entra to emit AD-synced groups while silently omitting every cloud-native group.',
        },
        {
          title: 'Flat Group Assignment Required for Groups assigned to the application',
          body: '`Groups assigned to the application` evaluates groups **directly assigned** under `Enterprise App → Users and groups`. If `User A` sits in `ChildGroup` nested inside `ParentGroup` (assigned to the app), **neither** group is emitted, because this option has no support for nested groups: the user must be a direct member of an assigned group. Assign `ChildGroup` directly, or add the user to `ParentGroup`.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Tenured IT admin loses all permissions in Grafana / Jenkins / AWS while new hires work normally',
        cause: 'Tenured user exceeded `150` groups (SAML) or `200` groups (OIDC JWT), causing Entra to strip the `groups` claim via Token Overage.',
        fix: 'Switch the app\'s group claim from `Security groups` to `Groups assigned to the application` and assign only the required RBAC groups.',
        verify: "Decode a fresh JWT or SAML assertion for the tenured admin and confirm `groups` contains the assigned group IDs with no `_claim_names` / `_claim_sources` overage indicator.",
      },
      {
        issue: 'Cloud-created Entra Security Group is missing from SAML assertion while AD-synced groups appear',
        cause: 'Group claim source attribute was set to `sAMAccountName` without enabling cloud-only display name emission.',
        fix: 'Edit the `groups` claim → `Customize the name of the group claim` → check `Emit group name for cloud-only groups` (or switch to `Group ID` / `App roles`).',
        verify: "Use `Single sign-on → Test this application → View SAML response` and confirm the cloud-only group's display name appears in the `<Attribute Name=\".../claims/groups\">` element.",
      },
      {
        issue: "JWT access token or ID token is missing the `roles` claim after creating an App Role",
        cause: "The user or their group was not assigned to that specific App Role under `Enterprise applications → [App] → Users and groups`, or the token was cached before the assignment.",
        fix: "Assign the user or security group to the App Role under `Enterprise applications → [App] → Users and groups`, and have the user sign out and sign back in to mint a fresh token.",
        verify: "Decode the newly issued JWT at `jwt.ms` and confirm the `\"roles\": [\"...\"]` array contains the expected App Role `Value`.",
      },
      {
        issue: "Trying to assign a Security Group to an App Role in the portal shows `Groups are not available for assignment`",
        cause: "The tenant only has **Entra ID Free** licensing; assigning groups to Enterprise Applications and App Roles requires **Entra ID P1 or P2**.",
        fix: "Upgrade licensing to Entra ID P1/P2 for group-based role assignment, or assign individual users directly if on Entra ID Free.",
        verify: "Confirm `Entra ID → Overview → License` shows `Microsoft Entra ID P1` or `P2`, then verify the group can be selected under `Users and groups → + Add user/group`.",
      },
      {
        issue: "Nested child group does not appear when `Groups assigned to the application` is configured",
        cause: "`ApplicationGroup` only emits groups that are assigned to the Enterprise Application and that the user is a direct member of. Nested groups are not supported, so a user who is only in a child group of an assigned parent gets neither group in the claim.",
        fix: "Assign the specific RBAC child groups directly under `Enterprise applications → [App] → Users and groups` (or use Dynamic User Groups).",
        verify: "Inspect the decoded token's `groups` claim and confirm the exact assigned group Object IDs are emitted.",
      },
      {
        issue: "SAML application expects role names like `Admin`, but receives Group Object ID GUIDs instead",
        cause: "The SAML group claim is configured with `Source attribute = Group ID` instead of `sAMAccountName` or **App Roles**.",
        fix: "Either map `App Roles` (`user.assignedroles` in SAML claims) to `Admin`, or change the group claim `Source attribute` to `sAMAccountName` with `Emit group name for cloud-only groups` enabled.",
        verify: "Inspect the SAML assertion via SAML-tracer or `Test this application` and confirm the expected string (`Admin` or group name) is present.",
      },
      {
        issue: "App Role assignment fails or cannot be saved when a user has multiple roles in a single-role app",
        cause: "The application's `Users and groups` assignment already has the user assigned via a different group, or the user's token includes multiple `roles` that the app does not parse as an array.",
        fix: "Check `Users and groups` for overlapping group/user assignments and ensure the application parses `roles` as a string array (`string[]`).",
        verify: "Decode the user's JWT and confirm `roles` contains the expected role list without unexpected duplicates, and verify authorization succeeds in the app.",
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(7d)
| where AppDisplayName has "<YOUR-SAML-OR-OIDC-APP>"
| project TimeGenerated, UserPrincipalName, ResultType, ResultDescription, AuthenticationProtocol
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "User.Read.All", "GroupMember.Read.All" -NoWelcome
# Check an affected user's transitive group count against SAML (150) & JWT (200) Token Overage ceilings
$Upn    = "<AFFECTED-USER-UPN>"
$Groups = Get-MgUserTransitiveMemberOf -UserId $Upn -All
Write-Host "User $Upn belongs to $($Groups.Count) transitive directory objects (SAML Ceiling = 150 | JWT Ceiling = 200)" -ForegroundColor Cyan`,
    deployPs: `Connect-MgGraph -Scopes "Application.ReadWrite.All" -NoWelcome
# Scope App Registration group claims strictly to "ApplicationGroup" (Groups assigned to the Enterprise App)
Update-MgApplication -ApplicationId "<APP-REGISTRATION-OBJECT-ID>" -GroupMembershipClaims "ApplicationGroup"`,
  },
];
