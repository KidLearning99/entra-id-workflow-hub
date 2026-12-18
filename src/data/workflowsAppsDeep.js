export const APPS_DEEP_WORKFLOWS = [
  {
    id: 'APP-01',
    domainId: 'apps-oauth',
    scenarioTag: '1. Architecture & Onboarding',
    title: 'App Registration vs. Enterprise App Architecture & Onboarding',
    subtitle: 'Global Blueprint vs Local Service Principal, Account Types, Redirect URIs & Token v2 Manifest',
    oneLiner:
      'Separates global App Registration blueprints from local Enterprise App Service Principals while hardening Redirect URIs and v2.0 token manifests.',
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
        title: 'Harden Manifest (`accessTokenAcceptedVersion = 2`) & Lock Assignment',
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
      },
      {
        issue: '`AADSTS7000218`: The request body must contain `client_assertion` or `client_secret`',
        cause: 'A public SPA, mobile, or CLI app attempted Auth Code + PKCE against a Redirect URI registered under the `Web` (confidential client) platform.',
        fix: 'Move the Redirect URI from `Web` to `Single-page application` or `Mobile and desktop applications`.',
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
        title: 'Restrict `Mail.Read` / `Mail.Send` Daemon App to 1 Mailbox (EXO RBAC for Apps)',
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
          '**Bind Management Scope:** Create `New-ManagementScope` filtering `PrimarySmtpAddress -eq "invoices@contoso.com"` and assign `Role "Application Mail.Read"` via `New-ManagementRoleAssignment` (full script in Tab 4).',
        ],
      },
      {
        stepNumber: 3,
        title: 'Restrict SharePoint Daemon App to 1 Site Using `Sites.Selected`',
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
          title: 'Removing Scopes in `App registrations` Does NOT Revoke Live Grants!',
          body: 'Clicking `Remove permission` under `App registrations → API permissions` only edits the static `requiredResourceAccess` manifest. Live OAuth grants (`appRoleAssignments` and `oauth2PermissionGrants`) reside on **`Enterprise applications → Security → Permissions`** and remain active until explicitly revoked there or via `Remove-MgServicePrincipalAppRoleAssignment`.',
        },
        {
          title: 'Exchange Online RBAC Token Cache Delay (30–60 Minutes)',
          body: 'After binding or updating an Exchange `ManagementScope`, EXO caches app authorization decisions for `30–60 minutes` before out-of-scope mailboxes begin returning `HTTP 403 ErrorAccessDenied`. Test with `Test-ServicePrincipalAuthorization` immediately in EXO PowerShell.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Removed `Mail.Read` from App Registration API Permissions, yet daemon app still reads emails',
        cause: 'Active `AppRoleAssignment` lives on the Enterprise Application Service Principal, not the App Registration manifest.',
        fix: 'Navigate to `Enterprise applications → [App] → Security → Permissions`, click `... → Revoke permission`, or run `Remove-MgServicePrincipalAppRoleAssignment`.',
      },
      {
        issue: 'App granted `Sites.Selected` receives `403 Forbidden` on the intended SharePoint site',
        cause: '`Sites.Selected` grants zero site access until a `/sites/{site-id}/permissions` grant binds the app to that site.',
        fix: 'Run `New-MgSitePermission` (Tab 4 script) passing the composite SharePoint `SiteId` and exact `AppId` + `DisplayName`.',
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
          headers: ['SAML Blade Field', 'Expected Value', 'Common Production Gotcha'],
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
          title: 'Why Admins Hit `AADSTS50105` Immediately After SAML Setup',
          body: 'Non-gallery SAML apps default to `Properties → Assignment required?` = `Yes`. Even a **Global Administrator** clicking `Test this application` gets blocked with `AADSTS50105` until their user or test group is assigned under `Users and groups`.',
        },
        {
          title: 'Keep Old `Inactive` Certificate for 48 Hours Post-Cutover',
          body: 'Never delete the prior certificate immediately after clicking `Make certificate active`. Retaining it as `Inactive` for 48 hours gives you a 10-second rollback if a secondary vendor cluster node cached the old thumbprint.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: '`AADSTS700016`: Application with identifier `<EntityID>` was not found in the directory',
        cause: 'Vendor `AuthnRequest` `Issuer` differs by a trailing slash, `http` vs `https`, or capitalization from Section 1 `Identifier (Entity ID)`.',
        fix: 'Copy the exact identifier string shown in the `AADSTS700016` error message and add it under `Basic SAML Configuration → Identifier (Entity ID)`.',
      },
      {
        issue: '`AADSTS750054`: `SAMLRequest` or `SAMLResponse` must be present as query string parameters',
        cause: 'User bookmarked Entra\'s raw SAML endpoint URL instead of the vendor\'s SP login URL.',
        fix: 'Populate the vendor login URL in `Basic SAML Configuration → Sign on URL`, or distribute the `User access URL` from the Enterprise App `Properties` blade.',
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
        title: 'Validate With `Provision on demand` Before Starting 40-Minute Sync',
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
          body: 'Vendors like AWS IAM Identity Center, Slack, and Atlassian issue SCIM bearer tokens that expire after `365 days`. When a token returns `HTTP 401/403`, Entra places the job in **Quarantine** and halts new-hire onboarding. Track SCIM bearer tokens in your secret rotation calendar and monitor `Quarantine` via the Tab 3 PowerShell audit.',
        },
        {
          title: 'Avoid `Restart provisioning` on 20k+ User Tenants During Business Hours',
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
      },
      {
        issue: 'Provisioning log shows `Skipped: OutOfScope` or `Error: DuplicateTargetEntries`',
        cause: 'User failed a scoping filter (e.g., `userType != Member`) or already existed manually in the SaaS app under a different `externalId`.',
        fix: 'Set `userPrincipalName → userName` as **Matching Precedence #1** so Entra adopts the existing SaaS account.',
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
          '**Scope Approved Apps Immediately:** Approving an request in `Admin consent requests` grants **tenant-wide** consent (`AllPrincipals`)! Immediately open `Enterprise applications → [App] → Properties`, set `Assignment required?` = `Yes`, and assign only the requester\'s group.',
          '**Hunt Legacy User Grants:** Blocking user consent only prevents *future* grants—run the Tab 3 PowerShell hunter to find and revoke pre-existing user-consented `Mail.*`, `Files.*`, and `Chat.*` tokens.',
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
          title: 'Admin Consent Approval Grants `AllPrincipals` Access Until Scoped!',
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
      },
      {
        issue: 'Need to immediately contain a malicious OAuth app already consented by 12 employees',
        cause: 'Existing `oauth2PermissionGrants` and refresh tokens remain active until the local Service Principal is disabled and grants are deleted.',
        fix: 'Open `Enterprise applications → [Malicious App] → Properties`, set `Enabled for users to sign-in?` = `No`, and delete its `oauth2PermissionGrants` via `Remove-MgOauth2PermissionGrant`.',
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
          '**Close the Midnight Blizzard Vector:** Attackers with `Cloud Application Administrator` rights can inject backdoor secrets directly onto an **Enterprise Application (`ServicePrincipal`)**—where secrets are invisible on the `App registrations` blade!',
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
          note: 'Do not share 1 monolithic SPN across 50 repos. Create per-workload **User-Assigned Managed Identities** (each supports 20 OIDC federated credentials with zero App Registration needed!).',
        },
      ],
      nuances: [
        {
          title: 'Attach OIDC Directly to User-Assigned Managed Identities (Skip App Registrations!)',
          body: 'If a CI/CD pipeline or AKS pod only calls Azure ARM or Microsoft Graph App Roles (no interactive user Redirect URIs), configure OIDC Federated Credentials directly on an **Azure User-Assigned Managed Identity**—eliminating both App Registration sprawl and secret rotation.',
        },
        {
          title: 'Block Long-Lived Secrets Tenant-Wide via `appManagementPolicy`',
          body: 'With **Workload Identities Premium**, enforce a tenant-wide `defaultAppManagementPolicy` blocking `passwordAddition` (Client Secrets) altogether or capping certificate lifetimes to `<= 180 days`.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'GitHub Action fails with `AADSTS700213`: No matching federated identity record found for presented assertion subject',
        cause: 'Workflow ran on a Pull Request (`pull_request`) or tag (`ref:refs/tags/v1`) without declaring `environment: Production`, or Org/Repo capitalization mismatched.',
        fix: 'Inspect the exact `sub` claim printed inside the `AADSTS700213` error and ensure the GitHub job declares `environment: Production` matching your Entra `Subject identifier`.',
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
    license: 'Entra ID P1 / P2',
    minRole: 'Application Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/AppProxyMenuBlade/~/Overview',
    steps: [
      {
        stepNumber: 1,
        title: 'Deploy `>= 2` Private Network Connectors in a Dedicated HA Group',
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
        title: 'Publish App With `Pre Authentication = Microsoft Entra ID` & Custom Domain',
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
          '**Grant Resource-Based KCD in AD:** Configure `Set-ADUser` (or `Set-ADComputer`) `-PrincipalsAllowedToDelegateToAccount` on the backend IIS AppPool identity allowing both Connector computer accounts (works across multi-domain forests!).',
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
      },
      {
        issue: 'User passes Entra MFA, then still gets a browser NTLM/Basic password prompt from IIS',
        cause: 'Duplicate/missing SPN in AD or missing `PrincipalsAllowedToDelegateToAccount` KCD permission on the IIS AppPool identity.',
        fix: 'Run `setspn -Q HTTP/erp.corp.contoso.local` to verify a single unique SPN owner, then apply the Tab 3 Resource-Based KCD PowerShell snippet.',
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
    license: 'Entra ID Free / P1',
    minRole: 'Application Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade',
    steps: [
      {
        stepNumber: 1,
        title: 'Define Clean Business `App roles` Inside App Registration',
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
        title: 'Scope Group Claims Strictly to `Groups assigned to the application`',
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
          title: 'Why Cloud-Only Entra Groups Vanish When `sAMAccountName` Is Selected',
          body: 'Cloud-created Entra Security Groups do not have an on-premises `sAMAccountName`. Selecting `sAMAccountName` without checking **`Emit group name for cloud-only groups`** causes Entra to emit AD-synced groups while silently omitting every cloud-native group.',
        },
        {
          title: 'Flat Group Assignment Required for `Groups assigned to the application`',
          body: '`Groups assigned to the application` evaluates groups **directly assigned** under `Enterprise App → Users and groups`. If `User A` sits in `ChildGroup` nested inside `ParentGroup` (assigned to the app), `ParentGroup` is emitted if transitive membership resolves, or assign `ChildGroup` directly for deterministic role mapping.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Tenured IT admin loses all permissions in Grafana / Jenkins / AWS while new hires work normally',
        cause: 'Tenured user exceeded `150` groups (SAML) or `200` groups (OIDC JWT), causing Entra to strip the `groups` claim via Token Overage.',
        fix: 'Switch the app\'s group claim from `Security groups` to `Groups assigned to the application` and assign only the required RBAC groups.',
      },
      {
        issue: 'Cloud-created Entra Security Group is missing from SAML assertion while AD-synced groups appear',
        cause: 'Group claim source attribute was set to `sAMAccountName` without enabling cloud-only display name emission.',
        fix: 'Edit the `groups` claim → `Customize the name of the group claim` → check `Emit group name for cloud-only groups` (or switch to `Group ID` / `App roles`).',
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
