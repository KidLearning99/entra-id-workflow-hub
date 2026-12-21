// Theory & enterprise scenarios: Applications, OAuth, SAML, SCIM, workload identities (APP-01 .. APP-09).
// Grounded in Microsoft Learn: app-objects-and-service-principals, how-applications-are-added, permissions-consent,
// configure-user-consent, configure-admin-consent-workflow, detect-and-remediate-illicit-consent-grants,
// tutorial-manage-certificates-for-federated-single-sign-on, certificate-signing-options, debug-saml-sso-issues,
// how-provisioning-works, application-provisioning-quarantine-status, provision-on-demand, accidental-deletions,
// workload-identity-federation, workload-identity-federation-considerations, howto-configure-app-instance-property-locks,
// tutorial-enforce-secret-standards, application-rbac (Exchange Online), permissions-selected-overview,
// how-to-configure-sso-with-kcd, conceptual-deployment-plan (application proxy), how-to-configure-connectors,
// configure-tokens-group-claims-app-roles, directory-service-limits-restrictions, workload-identity (Conditional Access),
// concept-workload-identity-risk, workload-identities-faqs, access-tokens, configurable-token-lifetimes.

export const LEARN_APPS = {
  appObjects: { title: 'Application and service principal objects in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals' },
  howAdded: { title: 'How and why applications are added to Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity-platform/how-applications-are-added' },
  restoreApp: { title: 'Restore a soft deleted enterprise application', url: 'https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/restore-application' },
  deleteFaq: { title: 'Deletion and recovery of applications FAQ', url: 'https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/delete-recover-faq' },
  accessTokens: { title: 'Access tokens in the Microsoft identity platform', url: 'https://learn.microsoft.com/en-us/entra/identity-platform/access-tokens' },
  tokenLifetimes: { title: 'Configurable token lifetimes in the Microsoft identity platform', url: 'https://learn.microsoft.com/en-us/entra/identity-platform/configurable-token-lifetimes' },
  appSecurityBp: { title: 'Security best practices for application properties in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity-platform/security-best-practices-for-app-registration' },
  propertyLock: { title: 'How to configure app instance property lock for your applications', url: 'https://learn.microsoft.com/en-us/entra/identity-platform/howto-configure-app-instance-property-locks' },
  serviceLimits: { title: 'Microsoft Entra service limits and restrictions', url: 'https://learn.microsoft.com/en-us/entra/identity/users/directory-service-limits-restrictions' },
  delegatedStrategy: { title: 'Develop delegated permissions strategy', url: 'https://learn.microsoft.com/en-us/security/zero-trust/develop/developer-strategy-delegated-permission' },
  exoAppRbac: { title: 'Role Based Access Control for Applications in Exchange Online', url: 'https://learn.microsoft.com/en-us/exchange/permissions-exo/application-rbac' },
  sitesSelected: { title: 'Overview of Selected permissions in OneDrive and SharePoint', url: 'https://learn.microsoft.com/en-us/graph/permissions-selected-overview' },
  graphPermissions: { title: 'Microsoft Graph permissions reference', url: 'https://learn.microsoft.com/en-us/graph/permissions-reference' },
  samlCerts: { title: 'Tutorial: Manage certificates for federated single sign-on', url: 'https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/tutorial-manage-certificates-for-federated-single-sign-on' },
  samlCertFaq: { title: 'Application Management certificates frequently asked questions', url: 'https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/application-management-certs-faq' },
  samlSigning: { title: 'Certificate signing options in a SAML token', url: 'https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/certificate-signing-options' },
  samlDebug: { title: 'Debug SAML-based single sign-on to applications', url: 'https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/debug-saml-sso-issues' },
  samlAppError: { title: 'An app page shows an error message after the user signs in', url: 'https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/application-sign-in-problem-application-error' },
  saml50011: { title: 'Error AADSTS50011 with SAML authentication', url: 'https://learn.microsoft.com/en-us/troubleshoot/entra/entra-id/app-integration/error-code-aadsts50011-reply-url-mismatch' },
  planSso: { title: 'Plan a single sign-on deployment', url: 'https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/plan-sso-deployment' },
  provHow: { title: 'How Application Provisioning works in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity/app-provisioning/how-provisioning-works' },
  provQuarantine: { title: 'Application provisioning in quarantine status', url: 'https://learn.microsoft.com/en-us/entra/identity/app-provisioning/application-provisioning-quarantine-status' },
  provOnDemand: { title: 'On-demand provisioning in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity/app-provisioning/provision-on-demand' },
  provDeletes: { title: 'Enable accidental deletions prevention in the Microsoft Entra provisioning service', url: 'https://learn.microsoft.com/en-us/entra/identity/app-provisioning/accidental-deletions' },
  provPlan: { title: 'Plan an automatic user provisioning deployment', url: 'https://learn.microsoft.com/en-us/entra/identity/app-provisioning/plan-auto-user-provisioning' },
  provStatus: { title: 'Check the status of user provisioning', url: 'https://learn.microsoft.com/en-us/entra/identity/app-provisioning/application-provisioning-when-will-provisioning-finish-specific-user' },
  provKnownIssues: { title: 'Known issues for provisioning in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity/app-provisioning/known-issues' },
  userConsent: { title: 'Configure how users consent to applications', url: 'https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/configure-user-consent' },
  consentOverview: { title: 'Overview of user and admin consent', url: 'https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/user-admin-consent-overview' },
  consentPolicies: { title: 'Manage app consent policies', url: 'https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/manage-app-consent-policies' },
  adminConsentWorkflow: { title: 'Configure the admin consent workflow', url: 'https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/configure-admin-consent-workflow' },
  illicitConsent: { title: 'Detect and remediate illicit consent grants in Microsoft 365', url: 'https://learn.microsoft.com/en-us/defender-office-365/detect-and-remediate-illicit-consent-grants' },
  consentPlaybook: { title: 'App consent grant investigation', url: 'https://learn.microsoft.com/en-us/security/zero-trust/security-operations-playbook-app-consent' },
  consentPhishing: { title: 'Protect against consent phishing', url: 'https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/protect-against-consent-phishing' },
  wif: { title: 'Workload identity federation concepts', url: 'https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation' },
  wifConsiderations: { title: 'Important considerations and restrictions for federated identity credentials', url: 'https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation-considerations' },
  flexibleFic: { title: 'Flexible federated identity credentials (preview)', url: 'https://learn.microsoft.com/en-us/entra/workload-id/workload-identities-flexible-federated-identity-credentials' },
  appMgmtPolicy: { title: 'Tutorial: Enforce secret and certificate standards using application management policies', url: 'https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/tutorial-enforce-secret-standards' },
  wlidFaq: { title: 'Frequently asked questions about Microsoft Entra Workload ID', url: 'https://learn.microsoft.com/en-us/entra/workload-id/workload-identities-faqs' },
  compromisedApp: { title: 'Compromised and malicious applications investigation', url: 'https://learn.microsoft.com/en-us/security/zero-trust/security-operations-playbook-compromised-malicious-app' },
  appProxyPlan: { title: 'Plan a Microsoft Entra application proxy deployment', url: 'https://learn.microsoft.com/en-us/entra/identity/app-proxy/conceptual-deployment-plan' },
  connectors: { title: 'How to configure private network connectors', url: 'https://learn.microsoft.com/en-us/entra/global-secure-access/how-to-configure-connectors' },
  kcd: { title: 'Kerberos Constrained Delegation for single sign-on to your apps with application proxy', url: 'https://learn.microsoft.com/en-us/entra/identity/app-proxy/how-to-configure-sso-with-kcd' },
  appProxyFaq: { title: 'Microsoft Entra application proxy frequently asked questions', url: 'https://learn.microsoft.com/en-us/entra/identity/app-proxy/application-proxy-faq' },
  appProxyTroubleshoot: { title: 'Troubleshoot application proxy issues and errors', url: 'https://learn.microsoft.com/en-us/entra/identity/app-proxy/application-proxy-troubleshoot' },
  appProxyOutboundProxy: { title: 'Work with existing on-premises proxy servers', url: 'https://learn.microsoft.com/en-us/entra/identity/app-proxy/application-proxy-configure-connectors-with-proxy-servers' },
  groupClaimsZt: { title: 'Configure group claims and app roles in tokens', url: 'https://learn.microsoft.com/en-us/security/zero-trust/develop/configure-tokens-group-claims-app-roles' },
  groupClaimsHybrid: { title: 'Configure group claims for applications by using Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-fed-group-claims' },
  customRbacDev: { title: 'Role-based access control for application developers', url: 'https://learn.microsoft.com/en-us/entra/identity-platform/custom-rbac-for-developers' },
  customizeTokens: { title: 'Customize tokens', url: 'https://learn.microsoft.com/en-us/entra/architecture/customize-tokens' },
  idTokenClaims: { title: 'ID token claims reference', url: 'https://learn.microsoft.com/en-us/entra/identity-platform/id-token-claims-reference' },
  wlCa: { title: 'Conditional Access for workload identities', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/workload-identity' },
  wlCae: { title: 'Continuous access evaluation for workload identities', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-continuous-access-evaluation-workload' },
  wlRisk: { title: 'Securing workload identities with ID Protection', url: 'https://learn.microsoft.com/en-us/entra/id-protection/concept-workload-identity-risk' },
};
const L = LEARN_APPS;

// ---------------------------------------------------------------------------------------------
// APP-01: App registration vs enterprise app architecture & onboarding
// ---------------------------------------------------------------------------------------------
const APP01 = {
  theory: {
    summary:
      'An application in Entra ID is two objects, not one. The **application object** (App registrations) is the global blueprint that lives only in the home tenant: it says how tokens are issued, which APIs the app wants and which roles it defines. The **service principal** (Enterprise applications) is the local instance in each tenant that uses the app: it holds who may sign in, what was actually consented, Conditional Access targeting, SAML and provisioning settings. Most onboarding mistakes come from editing the wrong object, for example removing a permission from the blueprint and expecting the live grant on the instance to disappear, or deleting the blueprint and breaking every tenant at once. Get the object model right first, then harden what each object exposes: who can create apps, who owns them, which redirect URIs and flows are allowed, and which credentials can be added.',
    concepts: [
      {
        heading: 'Blueprint and instance: the class and object analogy',
        body: [
          'Microsoft describes the application object as similar to a class in object-oriented programming: it has static properties that are applied to every service principal created from it. An application object has a one-to-one relationship with the software and a one-to-many relationship with its service principals. A single-tenant app has exactly one service principal, in its home tenant. A multitenant app gets an additional service principal in every tenant where a user or admin consents to it.',
          'Both objects share the same `appId` (Application or client ID), but each has its own object ID. That is why Graph calls and PowerShell cmdlets that act on assignments, grants or sign-in settings need the **service principal** object ID, and why passing the application object ID returns `Request_ResourceNotFound`. When you register an app in the portal, both objects are created for you. When you create an app through Microsoft Graph, creating the service principal is a separate step, and until it exists the app cannot sign anyone in to your tenant.',
        ],
      },
      {
        heading: 'Three kinds of service principal',
        body: [
          'Not every service principal has a blueprint behind it. **Application** service principals are instances of an application object, either yours or a vendor\'s. **Managed identity** service principals represent Azure managed identities: they can be granted permissions but cannot be edited directly, and they have no application object. **Legacy** service principals come from apps created before app registrations existed or through legacy experiences: they can carry credentials and reply URLs but only work in the tenant where they were created.',
          'This matters during audits. A script that only enumerates `/applications` misses managed identities, every vendor app consented into the tenant, and legacy principals. Inventory always starts from `/servicePrincipals`, then joins back to `/applications` for the subset you own.',
        ],
      },
      {
        heading: 'What lives where, and how changes flow',
        body: [
          'Changes to an application object flow to its service principal **in the home tenant only**. A vendor editing their multitenant blueprint does not rewrite the local settings in your tenant, and you cannot edit a vendor blueprint at all. Your controls over a third-party app are therefore all on the service principal: assignment required, user and group assignments, consent grants, Conditional Access, claims mapping, provisioning, and the `Enabled for users to sign-in` switch.',
          'Permission state is the classic trap. `requiredResourceAccess` on the application object is only a **request**: it drives what the consent prompt shows. What the app can actually do is recorded on the service principal as `oauth2PermissionGrants` (delegated) and `appRoleAssignments` (application). Removing a permission from API permissions in App registrations edits the request and leaves the live grant in place. To take access away you revoke the grant on the enterprise application (see APP-02).',
        ],
      },
      {
        heading: 'Supported account types and token versions',
        body: [
          'The `signInAudience` decides which tenants can obtain tokens for the app. A single-tenant app (`AzureADMyOrg`) only accepts users from the home tenant. A multitenant app accepts users from any Entra tenant, and the application code must decide which tenants it trusts, typically by validating the `tid` and issuer claims. Choosing multitenant "just in case" makes the app reachable by every Entra tenant in the world and shifts tenant filtering into code that is easy to get wrong.',
          'For APIs you own, `accessTokenAcceptedVersion` controls whether Entra issues v1.0 or v2.0 access tokens for that API. The token version is decided by the resource (the API being called), not by the endpoint the client used, which surprises developers who switched the client to the v2.0 endpoint and still receive v1.0 tokens.',
        ],
      },
      {
        heading: 'Client types, redirect URIs and grant flows',
        body: [
          'A **confidential client** (a web app or daemon running on a server) can keep a credential and proves its identity at the token endpoint. A **public client** (a single-page app, mobile or desktop app, CLI) cannot keep a secret, so it relies on the authorization code flow with PKCE, where the proof is a one-time code verifier rather than a stored secret. The redirect URI platform you register (Web, SPA, Mobile and desktop) tells Entra which rules to apply, and a mismatch shows up as errors such as `AADSTS7000218` when a public client calls the token endpoint against a Web redirect.',
          'Redirect URIs are where authorization codes and tokens are delivered, so they are an attack surface. A URI pointing at a hostname you no longer control (a dangling DNS record) lets an attacker receive codes issued for your app. Keep the list short, exact and owned, and do not enable the implicit grant: implicit flow returns tokens in the URL and is no longer recommended for single-page apps.',
        ],
      },
      {
        heading: 'Owners and credentials are a privilege escalation path',
        body: [
          'An owner of an application object can add a secret or certificate to it. If that app holds powerful application permissions, the owner can authenticate as the app and use those permissions with no user context: no MFA, no user Conditional Access and no PIM. That makes the owner list of a privileged app as sensitive as the roles the app holds. Credentials can also be added directly to a service principal, where they do not appear on the App registrations blade.',
          '**App instance property lock** prevents credentials (and the token encryption key) from being added or changed on the service principal of your app in any tenant. Microsoft recommends locking every sensitive property, especially for multitenant apps, and Learn notes that since June 2026 the lock is enabled by default for new applications. Older apps still need it configured (see APP-06).',
        ],
      },
      {
        heading: 'Deleting, disabling and restoring',
        body: [
          'Deleting an application object also deletes its home-tenant service principal, and for a multitenant app it stops token issuance for the app everywhere. Application registrations and service principals are soft deleted and can be restored for 30 days. Restoring the application through App registrations restores its service principal too, but previous policies such as Conditional Access policies that targeted it are not restored. Learn also notes that multitenant application objects are not hard deleted automatically after 30 days and must be removed manually.',
          'For incidents, prefer disabling over deleting. Setting `Enabled for users to sign-in` to No on the service principal stops new tokens for that tenant while keeping every object, credential and log for the investigation. Deleting a malicious third-party service principal is worse than disabling it, because the next user who consents recreates it.',
        ],
      },
    ],
    keyFacts: {
      title: 'App Object Facts',
      headers: ['Fact', 'Value', 'Why it matters'],
      rows: [
        ['Service principal types', 'Application, Managed identity, Legacy', 'Inventory from `/servicePrincipals`, not `/applications`'],
        ['Soft delete window (apps and service principals)', '30 days', 'Restore quickly after an accidental cleanup; CA targeting is not restored'],
        ['Non-admin object creation quota', '250 Entra resources per non-admin user (deleted items count)', 'Explains `Directory_QuotaExceeded` for developers who create many test apps'],
        ['Application manifest entries', 'Maximum 1,200', 'Very large reply URL or role lists hit a hard limit'],
        ['Default access token lifetime', 'Random 60 to 90 minutes (75 on average)', 'Disabling an app does not instantly invalidate already-issued access tokens'],
        ['Refresh token max inactive time', '90 days (not configurable)', 'Delegated access persists while refresh tokens keep being used'],
        ['App instance property lock', 'Enabled by default for new apps since June 2026', 'Older apps still need the lock configured'],
      ],
    },
    licensing: [
      'App registrations, enterprise applications and service principals are available in **Entra ID Free**. Group-based assignment to applications needs **Entra ID P1**.',
      '**Application Developer:** can create app registrations even when `Users can register applications` is No, and becomes owner of what it creates. **Cloud Application Administrator:** manages all apps except application proxy settings. **Application Administrator:** also manages application proxy. Neither role manages directory role assignments.',
      'Restoring deleted apps or service principals: Application Administrator, Cloud Application Administrator, or the owner of the service principal.',
      'Reading app configuration for audits: Global Reader or Directory Readers with `Application.Read.All` in Graph.',
    ],
    signals: [
      { source: 'AuditLogs (category ApplicationManagement)', tells: '`Add application`, `Add service principal`, `Add owner to application`, `Update application - Certificates and secrets management`, `Delete application`, with the actor.' },
      { source: 'Enterprise applications → Sign-in logs / SigninLogs', tells: 'Interactive user sign-ins per app, including `AppId`, resource, CA result and AADSTS error codes.' },
      { source: 'AADServicePrincipalSignInLogs', tells: 'App-only (client credentials) sign-ins: which credential type was used, source IP, resource, success or failure.' },
      { source: 'Graph `/servicePrincipals` and `/applications`', tells: 'The real inventory: `signInAudience`, owners, `passwordCredentials` and `keyCredentials` on both objects, `servicePrincipalLockConfiguration`.' },
      { source: 'Deleted applications (App registrations) and `/directory/deletedItems`', tells: 'Soft-deleted apps and service principals still restorable inside the 30-day window.' },
      { source: 'Entra recommendations and Workload ID app health', tells: 'Expiring or unused credentials and inactive apps (some recommendations need Workload ID Premium).' },
    ],
    misconceptions: [
      { myth: 'An enterprise application and an app registration are two different apps.', reality: 'They are two objects for one app: the blueprint and its local instance. They share the `appId` and differ only in object ID.' },
      { myth: 'Removing a permission under API permissions revokes it.', reality: 'That only edits the request. The live grant lives on the service principal and must be revoked there.' },
      { myth: 'Deleting a malicious multitenant app from Enterprise applications removes it for good.', reality: 'The next consent recreates it. Disable it instead so it cannot sign in or be consented again.' },
      { myth: 'Restoring a deleted app brings everything back.', reality: 'The objects come back, but Conditional Access policies that targeted the old service principal are not restored and must be checked.' },
      { myth: 'Secrets only exist on App registrations → Certificates & secrets.', reality: 'Credentials can be added directly to the service principal through Graph, where that blade does not show them.' },
    ],
    references: [L.appObjects, L.howAdded, L.restoreApp, L.deleteFaq, L.appSecurityBp, L.propertyLock, L.serviceLimits],
  },
  enterpriseScenarios: [
    {
      title: 'Building an app onboarding standard for a 4,000 person engineering organisation',
      situation:
        'A 4,000 person software company has 1,900 app registrations, 640 of which have no owner. Any user can register apps, 300 are multitenant for no stated reason, 110 still have implicit grant enabled, and nobody can say which apps hold application permissions. An external audit flagged unmanaged app registrations as a high finding with a 90-day remediation deadline.',
      objective:
        'Every app registration has at least two accountable owners, a justified account type and redirect URIs, no implicit grant, and is created through a governed intake path. New sprawl is prevented without blocking developers.',
      planning: {
        scope: 'In scope: all application objects owned by the tenant and their home-tenant service principals. Out of scope for this project: third-party multitenant service principals (handled by consent governance in APP-05) and managed identities (no application object, governed through Azure RBAC). Separating them keeps the project about things the company actually controls.',
        stakeholders: [
          'Identity team: owns the standard, the tenant setting change and the inventory scripts.',
          'Engineering leads: confirm ownership and business purpose for apps in their area.',
          'Platform team: builds the intake pipeline (request form plus automation with the Application Developer role or a scoped service principal).',
          'Security architecture: signs off the rules for multitenant apps and redirect URIs.',
          'Internal audit: agrees what evidence closes the finding.',
        ],
        prerequisites: [
          'Read-only inventory of `/applications` and `/servicePrincipals` exported with owners, `signInAudience`, implicit grant settings, credentials and last sign-in from `AADServicePrincipalSignInLogs` and `SigninLogs` (at least 30 days, longer if logs are in Log Analytics).',
          'A list of developers who legitimately create apps, to receive Application Developer through an access package or PIM.',
          'Communication sent before the tenant setting changes so nobody is surprised by a disabled New registration button.',
        ],
        pilot: 'Run the intake path for one engineering department (about 400 people) for three weeks while the tenant setting still allows self-registration. Measure how many apps arrive through intake versus self-service, time to fulfil a request, and how many requests fail the standard (multitenant without reason, wildcard redirect, implicit grant). Use the rejection reasons to improve the request form before enforcing.',
        rollout: [
          'Weeks 1 to 2: publish the standard; tag every app with an owner team using the inventory, assign two owners for apps with a clear team, and mark the rest as orphan candidates.',
          'Weeks 3 to 4: remediate low-risk settings in bulk (disable implicit grant where no sign-ins used it, change multitenant to single tenant where every sign-in in 30 days came from the home tenant).',
          'Week 5: set `Users can register applications` to No and grant Application Developer to the approved creator list.',
          'Weeks 6 to 8: orphan handling. Disable sign-in on orphan service principals with no sign-ins in 90 days, wait 30 days for complaints, then delete (they stay restorable for another 30 days).',
          'Ongoing: weekly report of new apps, owner count and credential expiry; quarterly owner attestation.',
        ],
        rollback: 'The tenant setting can be switched back to Yes in seconds if the intake path fails. Disabled service principals are re-enabled by flipping `Enabled for users to sign-in` back to Yes. Deleted apps are restored from Deleted applications within 30 days; any Conditional Access policy that targeted them must be re-pointed manually, so keep an export of policy assignments before deleting.',
        monitoring: [
          'AuditLogs `Add application` where the actor is not in the approved creator list: target zero after week 5.',
          'Count of apps with fewer than two owners: should fall every week; flag any newly created app with one owner.',
          'Sign-in failures (`AADSTS700016` application not found, `AADSTS50011` reply URL mismatch) in the 7 days after each bulk change: investigate any spike before the next batch.',
        ],
        risks: [
          { risk: 'An orphan app that looks unused is actually a quarterly batch job.', mitigation: 'Use 90 days of sign-in history, disable before delete, and keep the 30-day restore window as a safety net.' },
          { risk: 'Switching an app to single tenant breaks a genuine B2B partner integration.', mitigation: 'Only change apps where every sign-in came from the home tenant; anything else goes to the owner for review.' },
          { risk: 'Developers bypass intake by using personal Azure subscriptions in other tenants.', mitigation: 'Make intake fast (target one business day) and block sign-ins from unmanaged tenant apps through consent governance (APP-05).' },
          { risk: 'Adding owners en masse gives credential-add rights to people on privileged apps.', mitigation: 'For apps with application permissions on Graph, owners must be in a privileged admin group and the app gets property lock (APP-06).' },
        ],
      },
      successCriteria: [
        'Zero app registrations with fewer than two owners at day 90, or a documented exception.',
        'Zero apps with implicit grant enabled unless an exception is approved and recorded.',
        'Every multitenant app has a recorded business reason.',
        'No app created outside the approved creator list after the setting change.',
        'Audit finding closed with the inventory export and AuditLogs evidence.',
      ],
    },
    {
      title: 'Production integration broke after an app registration cleanup',
      situation:
        'At 06:10 a payroll export between a 1,200 person retailer and its payroll provider starts failing with `AADSTS700016: Application with identifier was not found in the directory`. The previous evening a contractor ran a cleanup script that deleted app registrations with no sign-ins in the portal list. The integration uses client credentials once a week, so it looked unused.',
      objective:
        'Restore the integration before the payroll cutoff at 14:00, prove nothing else was deleted that matters, and change the cleanup process so it cannot happen again.',
      planning: {
        scope: 'All application objects and service principals deleted in the last 48 hours. Out of scope: rotating credentials, unless the restore fails and a new registration is needed.',
        stakeholders: [
          'Identity on-call: restores objects and validates sign-ins.',
          'Payroll application owner: confirms which app ID the integration uses and tests the export.',
          'Contractor and change manager: provide the script and the list it acted on.',
          'Security: confirms the deletion was a mistake and not malicious activity.',
        ],
        prerequisites: [
          'Application Administrator or Cloud Application Administrator role.',
          'The `appId` from the error message or the payroll system configuration.',
        ],
        pilot: 'Not applicable to an incident. After the incident, test the improved cleanup process against a copy of the inventory in report-only mode for two cycles before letting it delete anything.',
        rollout: [
          'Restore (0 to 30 minutes): find the app under Deleted applications, restore it, confirm the service principal returned and the client secret or certificate is intact.',
          'Validate (30 to 60 minutes): run the export, check `AADServicePrincipalSignInLogs` for a successful sign-in, and confirm the app role assignments are still present.',
          'Sweep (1 to 3 hours): list every object deleted in the same run and decide restore or keep deleted with each owner.',
          'Fix the process (next week): cleanup decisions use sign-in history from logs, not the portal list, and always disable before delete.',
        ],
        rollback: 'A restored app can be deleted again from the same blade if the restore was the wrong object. Because the soft-delete window is 30 days, there is no hurry to hard delete anything during the incident.',
        monitoring: [
          '`AuditLogs | where OperationName in ("Delete application", "Hard delete application", "Restore application")` for the next 7 days.',
          'Weekly integration runs: alert on any `AADSTS700016` or `AADSTS7000215` in `AADServicePrincipalSignInLogs` for the payroll app ID.',
        ],
        risks: [
          { risk: 'Restoring the application does not bring back Conditional Access targeting.', mitigation: 'Check workload identity CA policies (APP-09) that referenced the old service principal and re-add it.' },
          { risk: 'The script also deleted service principals of third-party apps, which do not show under Deleted applications.', mitigation: 'Query `/directory/deletedItems/microsoft.graph.servicePrincipal` and restore through Graph or PowerShell.' },
          { risk: 'Someone creates a brand new registration as a shortcut, breaking the provider-side configuration.', mitigation: 'Restore keeps the same `appId`; a new registration changes it. Only re-register if restore is impossible.' },
        ],
      },
      investigation: [
        {
          question: 'Is the application object actually gone, or is the error something else?',
          check: 'App registrations → Deleted applications, search by the `appId` from the error. Also check `AuditLogs` for `Delete application` with that target.',
          interpretation: 'Found in deleted applications: restore it. Not deleted: `AADSTS700016` can also mean the wrong tenant or a typo in the client ID, so compare the tenant ID the integration uses.',
        },
        {
          question: 'Who deleted it and how?',
          check: 'AuditLogs `InitiatedBy` on the delete event: user or app, IP, time.',
          interpretation: 'The contractor account during the change window: accidental. An unknown app or account, or deletion outside the change window: treat as a security incident and involve the SOC before restoring.',
        },
        {
          question: 'Did the service principal come back with the application?',
          check: 'Enterprise applications, search the app ID; confirm `Enabled for users to sign-in` and the Permissions blade show the app role grants.',
          interpretation: 'Restoring through App registrations restores both. If the service principal is missing, restore it from deleted items through Graph.',
        },
        {
          question: 'Are the credentials still valid?',
          check: 'Certificates & secrets on the restored app; expiry dates of the secret the payroll provider uses.',
          interpretation: 'Restore keeps credentials. If the export still fails with `AADSTS7000222` the secret simply expired and the cleanup was a coincidence (see APP-06).',
        },
        {
          question: 'What else was deleted in the same run?',
          check: 'AuditLogs filtered to the contractor actor and the change window; deleted items list for both object types.',
          interpretation: 'Anything with sign-ins in the last 90 days in `SigninLogs` or `AADServicePrincipalSignInLogs` is restored first, then owners decide the rest.',
        },
      ],
      decision: {
        title: 'Restore Decision Matrix',
        headers: ['Evidence', 'Verdict', 'Action'],
        rows: [
          ['Deleted by approved change, sign-ins in last 90 days', 'Accidental deletion of a live app', 'Restore immediately, validate sign-in, re-check CA targeting.'],
          ['Deleted by approved change, no sign-ins in 90 days, owner confirms retired', 'Correct cleanup', 'Leave deleted; it hard deletes after 30 days.'],
          ['Deleted by unknown actor or outside change window', 'Possible malicious activity', 'Hand to SOC, preserve logs, then restore if the business needs it.'],
          ['Object restored but sign-in still fails with `AADSTS7000222`', 'Unrelated expired secret', 'Rotate the credential using the APP-06 runbook.'],
          ['Older than 30 days', 'Not recoverable', 'Register a new app, issue a new credential, update the provider; record the new app ID.'],
        ],
      },
      successCriteria: [
        'Payroll export succeeds before the 14:00 cutoff.',
        'Every object deleted in the run has a recorded restore or keep decision.',
        'Cleanup process changed to log-based activity checks and disable-before-delete.',
        'No other integration fails in the following 7 days.',
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// APP-02: Delegated vs application permissions & Exchange/SharePoint scoping
// ---------------------------------------------------------------------------------------------
const APP02 = {
  theory: {
    summary:
      'A permission answers "what may this app do", and the **permission type** answers "on whose authority". A **delegated** permission (a scope, shown in the token as `scp`) lets the app act for a signed-in user, and the effective access is the intersection of what the app was granted and what that user can already do. An **application** permission (an app role, shown as `roles`) lets the app act as itself with no user, and the access is everything the permission names across the whole tenant. That is why `Mail.Read` application permission means every mailbox, and why resource-level fences exist: **Exchange RBAC for Applications** scopes mail, calendar and contacts to a set of mailboxes, and **Sites.Selected** gives an app zero SharePoint access until an admin grants it specific sites. Both only work if the broad tenant-wide grant is removed, because permissions add up.',
    concepts: [
      {
        heading: 'Effective permissions: intersection for delegated, everything for application',
        body: [
          'With delegated access, Microsoft describes effective permissions as the intersection of what the app was consented for and what the user is allowed to do. Granting an app delegated `User.ReadWrite.All` does not let an ordinary user edit other profiles through it; the user still needs the directory rights. The app is constrained by the user, and the user is constrained by the app.',
          'With application access there is no user to intersect with. A daemon holding `Sites.ReadWrite.All` can write to every site collection and every OneDrive. A daemon holding `Mail.Send` can send as any mailbox, including the CEO. Only administrators can consent to application permissions, and Microsoft recommends delegated access whenever a user is present, because the blast radius of a stolen app credential is the whole permission.',
        ],
      },
      {
        heading: 'Where grants are stored, and why removing them from App registrations is not enough',
        body: [
          'The `requiredResourceAccess` list on the application object is a request that drives the consent prompt. Consent creates the real grant on the client service principal. Delegated consent creates an `oauth2PermissionGrant` with `consentType` of `AllPrincipals` (admin consent for everyone) or `Principal` (one user). Application consent creates an `appRoleAssignment` from the client service principal to the resource service principal (for example Microsoft Graph, app ID `00000003-0000-0000-c000-000000000000`).',
          'Revoking access therefore means deleting the grant objects, from Enterprise applications → Permissions or with `Remove-MgOauth2PermissionGrant` and `Remove-MgServicePrincipalAppRoleAssignment`. A token already issued keeps its claims until it expires (access tokens default to a random 60 to 90 minutes), so revocation takes effect at the next token request, not instantly.',
        ],
      },
      {
        heading: 'Exchange RBAC for Applications: resource scoping for mail',
        body: [
          'RBAC for Applications in Exchange Online lets an admin grant an app a mail, calendar or contacts permission together with a **resource scope**: a management scope (a recipient filter such as one mailbox or a custom attribute) or an administrative unit. It replaces Application Access Policies. The service principal in Exchange is a pointer to the Entra service principal, created with `New-ServicePrincipal` using the **Enterprise applications** object ID, not the App registrations one.',
          'The most important rule is that Exchange RBAC grants and Entra grants form a **union**. If the app still has tenant-wide `Mail.Read` consented in Entra, the scoped Exchange assignment adds nothing and the app can still read every mailbox. Learn says it plainly: remove the unscoped Entra grant. Changes are cached between 30 minutes and 2 hours depending on recent app activity; `Test-ServicePrincipalAuthorization` bypasses the cache, so use it to confirm the intended scope immediately. Exclusive management scopes do not restrict app access, and nested group members are out of scope when you build a scope from a group with `MemberOfGroup`.',
        ],
      },
      {
        heading: 'Application Access Policies: the legacy model and how the two interact',
        body: [
          'Application Access Policies constrain only permissions granted in Entra ID. RBAC for Applications is a separate authority. An app can hold both, and Learn walks through edge cases where the combination widens rather than narrows access, for example a policy allowing mailbox A plus an RBAC scope allowing everything except A, which together allow everything. Microsoft does not expect the two to be used together.',
          'The migration path Learn documents is: create a management scope that points at the group used by the old policy, create the service principal pointer, assign the scoped role, remove the Entra consent, then remove the old policy. Doing the Entra removal before the scoped assignment is live causes an outage; doing it never leaves the app unscoped.',
        ],
      },
      {
        heading: 'Sites.Selected and the Selected family',
        body: [
          '`Sites.Selected` starts at **zero** access. An admin then grants the app a role (read, write, owner or fullcontrol) on a specific site through `POST /sites/{site-id}/permissions`. The newer `Lists.SelectedOperations.Selected`, `ListItems.SelectedOperations.Selected` and `Files.SelectedOperations.Selected` scopes go further down to a list, item or file, and all Selected scopes now work in both delegated and application mode.',
          'Two practical consequences. First, granting the per-site permission requires a caller with `Sites.FullControl.All` (or Selected plus FullControl on that site), so the person or automation doing the grant is far more privileged than the app receiving it, and that step should be done by a controlled admin process. Second, like Exchange, scopes are additive: if the app also holds `Sites.Read.All` or `Files.Read.All`, those broad permissions apply and Sites.Selected no longer limits anything.',
        ],
      },
      {
        heading: 'Permissions that are really Tier 0',
        body: [
          'Some Graph application permissions let an app change its own or another principal\'s privileges, which makes them equivalent to Global Administrator. `RoleManagement.ReadWrite.Directory` can assign directory roles. `AppRoleAssignment.ReadWrite.All` can grant any app role, including to itself. `Application.ReadWrite.All` can add credentials to any app, including apps that already hold Tier 0 permissions. Treat a request for any of these as a request for Global Administrator.',
          'The same logic applies to delegated permissions with admin consent, because the signed-in admin\'s own rights are the ceiling. A delegated `Directory.AccessAsUser.All` grant in a tool used by Global Administrators is effectively Global Administrator through that tool.',
        ],
      },
    ],
    keyFacts: {
      title: 'Permission Scoping Facts',
      headers: ['Fact', 'Value', 'Why it matters'],
      rows: [
        ['Exchange RBAC for Apps cache', '30 minutes to 2 hours', 'Scope changes are not instant; use `Test-ServicePrincipalAuthorization` to verify'],
        ['Apps supported by Exchange RBAC for Apps', 'Up to 10,000 per organisation', 'Scales to one scoped assignment per integration'],
        ['Exchange RBAC plus Entra grant', 'Union (additive)', 'Leaving tenant-wide `Mail.Read` in Entra makes the scope pointless'],
        ['Sites.Selected default access', 'No sites until granted', 'An admin must grant each site explicitly'],
        ['Granting a per-site permission', 'Requires `Sites.FullControl.All` (or Selected + FullControl)', 'Keep the granting step in a controlled admin process'],
        ['Microsoft Graph resource app ID', '`00000003-0000-0000-c000-000000000000`', 'Filter grants to Graph when auditing app roles'],
        ['Access token lifetime after revocation', 'Existing token valid until expiry (60 to 90 minutes default)', 'Revocation is effective at next token request'],
      ],
    },
    licensing: [
      'Permissions, consent and grants: **Entra ID Free**. Exchange RBAC for Applications and Sites.Selected need the corresponding Exchange Online and SharePoint Online licences in the tenant.',
      'Granting tenant-wide admin consent: **Privileged Role Administrator** or **Global Administrator** for application permissions to Microsoft Graph; **Cloud Application Administrator** and **Application Administrator** can consent to delegated permissions that require admin consent, subject to the `microsoft-application-admin` consent policy.',
      'Exchange RBAC for Applications: membership of **Organization Management** in Exchange, or the **Exchange Administrator** role in Entra.',
      'Per-site grants for Sites.Selected: an identity holding `Sites.FullControl.All`, typically a SharePoint Administrator using a dedicated admin app.',
    ],
    signals: [
      { source: 'AuditLogs', tells: '`Add app role assignment to service principal` (application permission granted), `Add delegated permission grant`, `Consent to application`, with who did it.' },
      { source: 'Enterprise applications → Permissions', tells: 'Admin consent and user consent grants as they exist now, per app.' },
      { source: 'Graph `/servicePrincipals/{graph-sp}/appRoleAssignedTo`', tells: 'Every app holding Graph application permissions, the full Tier 0 review list.' },
      { source: '`Test-ServicePrincipalAuthorization` (Exchange Online)', tells: 'Scoped roles, allowed resource scope, and whether a given mailbox is in scope, bypassing the cache.' },
      { source: 'AADServicePrincipalSignInLogs', tells: 'Which resources the app actually calls; an app with `Mail.Read` that only ever calls SharePoint is over-permissioned.' },
      { source: 'MicrosoftGraphActivityLogs (if enabled)', tells: 'The actual Graph requests made by the app, useful to prove what data an over-permissioned app touched.' },
    ],
    misconceptions: [
      { myth: 'Delegated `Files.Read.All` lets the app read every file.', reality: 'Delegated access is the intersection with the user; the app only sees files that user can already open.' },
      { myth: 'Adding an Exchange management scope restricts the app.', reality: 'Only if the tenant-wide Entra grant is removed. The two authorities are added together.' },
      { myth: 'Sites.Selected plus `Files.Read.All` gives least privilege.', reality: 'The broad permission still applies, so the app can read all files. Selected scopes only help when they are the only file or site permission.' },
      { myth: 'Removing the permission from API permissions takes access away.', reality: 'The grant on the service principal stays until it is revoked there.' },
      { myth: '`Application.ReadWrite.All` is an app management permission, not a security risk.', reality: 'It can add credentials to any app, including Tier 0 apps, so it is a Tier 0 permission itself.' },
    ],
    references: [L.delegatedStrategy, L.exoAppRbac, L.sitesSelected, L.graphPermissions, L.consentOverview, L.appObjects],
  },
  enterpriseScenarios: [
    {
      title: 'Fencing an accounts payable bot from tenant-wide mail access to one shared mailbox',
      situation:
        'A 2,500 person manufacturer runs an invoice processing service that reads attachments from `invoices@contoso.com`. Three years ago it was granted Graph application `Mail.ReadWrite` with tenant-wide admin consent and a client secret. A penetration test showed that anyone holding that secret could read the board members\' mail. The vendor says the product "needs" `Mail.ReadWrite`.',
      objective:
        'The service keeps working against the invoices mailbox and can read or write no other mailbox, with evidence for the audit committee that the fence holds.',
      planning: {
        scope: 'In scope: this one service principal and its Graph mail permission. The pattern becomes the standard for the 14 other mail daemons later. Out of scope now: replacing the client secret with a certificate (tracked separately in APP-06) and the vendor\'s other Graph permissions.',
        stakeholders: [
          'Messaging team: creates the management scope and role assignment in Exchange Online.',
          'Identity team: removes the tenant-wide Entra grant at the agreed moment.',
          'Accounts payable lead: provides test invoices and confirms processing.',
          'Vendor support: confirms the product only uses Microsoft Graph (EWS has a separate application role).',
          'Audit committee contact: receives the evidence pack.',
        ],
        prerequisites: [
          'Enterprise application object ID and app ID for the service.',
          'Exchange Online PowerShell with Organization Management rights.',
          'Confirmation from `AADServicePrincipalSignInLogs` and the vendor of which protocol the app uses (Graph or EWS).',
          'A change window outside month-end close.',
        ],
        pilot: 'Create the scoped assignment while the tenant-wide grant still exists (no behaviour change, because grants add up). Run `Test-ServicePrincipalAuthorization -Resource invoices@contoso.com` and against a control mailbox to prove the Exchange side is correct before touching Entra. Then, in a test tenant or with a test instance of the bot if the vendor provides one, remove the Entra grant and process 20 invoices.',
        rollout: [
          'Step 1: `New-ServicePrincipal` pointer, `New-ManagementScope` filtered to the invoices mailbox, `New-ManagementRoleAssignment` with `Application Mail.ReadWrite`.',
          'Step 2: verify with `Test-ServicePrincipalAuthorization` that the invoices mailbox shows `InScope = True` and an executive mailbox shows `False`.',
          'Step 3 (change window): revoke the Graph `Mail.ReadWrite` app role assignment on the enterprise application.',
          'Step 4: allow for the 30 minute to 2 hour cache, then process live invoices and attempt a read of a control mailbox from a test harness using the same app (expect 403).',
          'Step 5: record the evidence and apply the same pattern to the next daemon.',
        ],
        rollback: 'If invoices stop processing, re-grant the Graph app role (admin consent from the enterprise application or `New-MgServicePrincipalAppRoleAssignment`). The app regains tenant-wide access at its next token, within minutes. Keep the Exchange assignment in place so the next attempt only needs the Entra removal.',
        monitoring: [
          'AADServicePrincipalSignInLogs for the app: failure rate after the change; any `ResultType` other than 0 within 2 hours triggers review.',
          'Invoice queue depth in the AP system: alert if no invoices processed for 1 hour during business hours.',
          'AuditLogs `Add app role assignment to service principal` for this app: any re-grant outside a change ticket is escalated.',
        ],
        risks: [
          { risk: 'The vendor product also calls EWS, which is a different application role.', mitigation: 'Check sign-in logs for the Exchange resource and assign `Application EWS.AccessAsApp` with the same scope if needed.' },
          { risk: 'Testing during the cache window gives a false pass or fail.', mitigation: 'Rely on `Test-ServicePrincipalAuthorization` for configuration and wait at least 2 hours before the behavioural test.' },
          { risk: 'Someone re-grants admin consent later to fix an unrelated issue, silently undoing the fence.', mitigation: 'Alert on the AuditLogs event and document the fence in the app\'s CMDB record.' },
          { risk: 'The management scope filter matches more mailboxes than intended.', mitigation: 'Filter on `PrimarySmtpAddress` for a single mailbox and test a control mailbox.' },
        ],
      },
      successCriteria: [
        'Invoices processed without interruption after the change.',
        'A read attempt on a non-invoice mailbox returns HTTP 403.',
        'No Graph `Mail.*` application permission remains on the service principal in Entra.',
        'Evidence pack (test output, AuditLogs entries) delivered to audit.',
      ],
    },
    {
      title: 'Scoped app still reads mailboxes outside its scope',
      situation:
        'Two weeks after a project fenced a CRM sync service to the 40 sales mailboxes, a security review finds Graph activity from that app against an HR mailbox. The project team insists the Exchange management scope is correct. The CISO wants to know whether the fence failed, the app is compromised, or the review is wrong.',
      objective:
        'Determine why out-of-scope access is possible, close the gap, and decide whether the HR data access was legitimate, a misconfiguration, or malicious.',
      planning: {
        scope: 'One service principal, its Entra grants, its Exchange RBAC assignments, and Graph activity in the last 30 days. Out of scope: other apps, unless the root cause turns out to be a tenant-wide process gap.',
        stakeholders: [
          'Identity engineer: reviews Entra grants and sign-ins.',
          'Messaging engineer: reviews Exchange assignments and scopes.',
          'SOC analyst: reviews Graph activity and decides on compromise.',
          'CRM owner: explains expected behaviour.',
          'HR data owner: informed if HR data was accessed.',
        ],
        prerequisites: [
          'Read access to AuditLogs, AADServicePrincipalSignInLogs and, if enabled, MicrosoftGraphActivityLogs.',
          'Exchange Online PowerShell with permission to run `Test-ServicePrincipalAuthorization`.',
        ],
        pilot: 'Not applicable. After the fix, test for one week with daily `Test-ServicePrincipalAuthorization` checks and Graph activity review before closing.',
        rollout: [
          'Hour 1: collect the current Entra grants, the Exchange assignments and the test output.',
          'Hours 1 to 3: walk the investigation below and reach a verdict.',
          'Hour 3: remove the cause (usually the Entra grant) and record the verdict.',
          'Day 2 to 7: confirm no further out-of-scope activity.',
        ],
        rollback: 'If removing the Entra grant breaks the CRM sync, re-add it temporarily (minutes) while the Exchange scope is corrected, and record a time-boxed exception.',
        monitoring: [
          'Daily: `Test-ServicePrincipalAuthorization -Identity <app> -Resource <hr-mailbox>` must show `InScope = False` for every role.',
          'MicrosoftGraphActivityLogs where the app ID requests `/users/{id}/messages` for users outside the sales scope: target zero.',
        ],
        risks: [
          { risk: 'Assuming compromise and rotating credentials destroys evidence.', mitigation: 'Collect logs and grant state first; rotate only after the verdict.' },
          { risk: 'Fixing the grant but missing a second assignment with a broader scope.', mitigation: 'List all role assignments for the app in Exchange, not only the one the project created.' },
          { risk: 'Revoking the Entra grant during the cache window and concluding the fix failed because access continues.', mitigation: 'Expect up to 2 hours of cached authorization; judge the fix with `Test-ServicePrincipalAuthorization` and activity after the window.' },
        ],
      },
      investigation: [
        {
          question: 'Does the app still hold a tenant-wide grant in Entra?',
          check: 'Enterprise applications → the app → Permissions; or `Get-MgServicePrincipalAppRoleAssignment` filtered to Graph.',
          interpretation: 'If `Mail.Read` or `Mail.ReadWrite` application permission is present, the union rule explains everything: Exchange scoping cannot restrict an unscoped Entra grant. This is the most common cause.',
        },
        {
          question: 'What does Exchange say the app is allowed to do on the HR mailbox?',
          check: '`Test-ServicePrincipalAuthorization -Identity <app> -Resource <hr-mailbox>`.',
          interpretation: '`InScope = True` for a mail role means the management scope or an additional assignment includes HR. `False` for every role means Exchange is not the source of access.',
        },
        {
          question: 'Are there assignments beyond the one the project created?',
          check: '`Get-ManagementRoleAssignment -RoleAssignee <app>` and review each `CustomResourceScope` or administrative unit scope.',
          interpretation: 'An older organisation-wide assignment or a scope built from a filter that matches HR (for example a department attribute that HR also has) widens access.',
        },
        {
          question: 'Is the access from the expected workload?',
          check: 'AADServicePrincipalSignInLogs: IP addresses and credential type (`ClientCredentialType`) for the app, compared with the CRM hosting IPs.',
          interpretation: 'Same IPs and credential as the normal sync: misconfiguration. New IPs, a new credential type, or a credential added recently: possible compromise; involve the SOC.',
        },
        {
          question: 'Was a credential added or a grant changed recently?',
          check: 'AuditLogs: `Update application - Certificates and secrets management`, `Add app role assignment to service principal` for this app in 30 days.',
          interpretation: 'A grant added by an admin during a CRM support case explains broad access. A credential added by an unexpected actor is a compromise indicator.',
        },
        {
          question: 'What exactly was read from the HR mailbox?',
          check: 'MicrosoftGraphActivityLogs request URIs for the HR user ID; Purview audit `MailItemsAccessed` for the HR mailbox filtered to the app ID.',
          interpretation: 'Folder enumeration during a full sync suggests a configuration issue in the CRM. Targeted reads of specific messages are suspicious and need the HR data owner involved.',
        },
      ],
      decision: {
        title: 'Out-of-Scope Access Verdict',
        headers: ['Evidence', 'Verdict', 'Action'],
        rows: [
          ['Tenant-wide Graph mail grant still in Entra, normal IPs and credential', 'Misconfiguration (union rule)', 'Revoke the Entra grant, re-test after the cache window, record in change log.'],
          ['Exchange test shows HR in scope through a broad filter or old assignment', 'Misconfiguration (scope too wide)', 'Fix the management scope or remove the extra assignment; re-test.'],
          ['Grant re-added by an admin during a support case', 'Process failure', 'Revoke, add an alert on re-grants, brief the support team.'],
          ['New credential or new source IPs, targeted message reads', 'Likely compromise', 'Disable the service principal, preserve logs, follow APP-09 compromised workload response.'],
          ['No grant explains it and access is from a different app ID', 'Wrong attribution in the review', 'Re-run the review on the correct app and close this ticket.'],
        ],
      },
      successCriteria: [
        'Root cause identified with log evidence.',
        'HR mailbox shows `InScope = False` for every role and no Graph activity against it for 7 days.',
        'If HR data was read, the HR data owner and privacy team were informed with what was accessed.',
        'An alert exists for any future re-grant of tenant-wide mail permissions to scoped apps.',
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// APP-03: Enterprise app SAML 2.0 SSO onboarding & signing cert rollover
// ---------------------------------------------------------------------------------------------
const APP03 = {
  theory: {
    summary:
      'SAML single sign-on is a signed letter of introduction carried by the browser. The service provider (the SaaS app) sends the user to Entra with an `AuthnRequest` naming itself by its **Identifier (Entity ID)** and saying where to deliver the answer (the **Reply URL**, or Assertion Consumer Service URL). Entra checks that the identifier exists in the tenant, that the reply URL is registered, that the user is allowed (assignment and Conditional Access), then posts a SAML response through the browser containing a **NameID** and claims, signed with a certificate that belongs to that one enterprise app. Almost every SAML failure is one of three mismatches: the app names itself differently from what Entra has (`AADSTS700016`), asks for delivery to an unregistered address (`AADSTS50011`), or receives a token it does not accept (wrong NameID, missing claim, or a signing certificate it does not trust). The first two fail on the Entra sign-in page; the third fails on the app\'s own page, and telling those apart is the first step of every investigation.',
    concepts: [
      {
        heading: 'SP-initiated and IdP-initiated flows',
        body: [
          'In **SP-initiated** sign-in the user starts at the app, which builds an `AuthnRequest` and redirects to the Entra SAML endpoint. Entra uses the `Issuer` in that request to find the enterprise app, so the issuer must match the configured Identifier exactly. The response then carries `InResponseTo`, tying it to the request. In **IdP-initiated** sign-in the user starts at My Apps or the portal Test button; Entra sends an unsolicited response to the default Reply URL, without `InResponseTo`.',
          'The `Sign on URL` field decides which flow the My Apps tile uses. When it is filled in, the tile sends the user to the app, which then starts SP-initiated sign-in. Some apps only support one flow, so a configuration that works from My Apps can fail from a bookmark and the other way round. Learn notes that a response containing `InResponseTo` during a supposedly IdP-initiated test usually means a Sign on URL is set.',
        ],
      },
      {
        heading: 'Identifier, Reply URL and multiple instances',
        body: [
          'The Identifier is how Entra finds the app. Because Entra looks it up across the tenant, two enterprise apps cannot share the same identifier. Learn states that adding a second instance of the same SaaS app needs a unique identifier and a different certificate; if the vendor cannot vary its entity ID per instance, a second instance cannot be configured that way. Entra also supports targeting a specific service principal by putting its GUID in the SAML endpoint path for SP-initiated multi-instance scenarios, with the exception that signed requests are rejected in that mode.',
          'The Reply URL list is an allow-list. When the request asks for an ACS URL that is not on the list, Entra fails with `AADSTS50011` and shows the requested URL in the error, which is the exact value to compare. Multiple reply URLs are allowed, with one marked default for IdP-initiated sign-in.',
        ],
      },
      {
        heading: 'NameID and claims: the account-matching contract',
        body: [
          'The NameID is how the app decides which local account the user is. Whatever attribute you choose (UPN, mail, employee ID, object ID) becomes a contract with the app. If it changes for a user, for example a UPN change after a name change, many apps create a second account or fail to find the old one. Choose an attribute that is stable for the life of the person in the organisation, and pair SAML with SCIM provisioning (APP-04) so the app learns about changes before the next sign-in.',
          'Extra claims (email, display name, groups, roles) are configured on the service principal under Attributes & Claims. Group claims follow the same limits as tokens in general: 150 groups in a SAML assertion before the groups claim is omitted (see APP-08). Missing or wrongly named claims do not fail at Entra; they fail on the app page, which is why the SAML response must be captured and read.',
        ],
      },
      {
        heading: 'Signing: what is signed, and with which algorithm',
        body: [
          'Entra offers three signing options: **Sign SAML assertion** (the default for most gallery apps), **Sign SAML response**, and **Sign SAML response and assertion**. The default algorithm is **SHA-256**; SHA-1 should only be selected when the app cannot accept anything else. When an app shows a signature error on its own page after a successful Entra sign-in, the usual causes are a signing option the app does not expect, SHA-1 versus SHA-256, or a certificate the app does not have.',
          'Unlike OIDC and OAuth tokens, which are signed with global keys published by Entra, SAML tokens are signed with a certificate specific to the enterprise application. That is why SAML needs a per-app certificate lifecycle and OIDC does not.',
        ],
      },
      {
        heading: 'Certificate lifecycle and rollover mechanics',
        body: [
          'When SAML SSO is configured from the gallery or a non-gallery template, Entra creates a self-signed certificate valid for **three years**. A new certificate can be created with any expiry from today up to three years, is saved as **Inactive**, and only starts signing when you select Make certificate active. Entra emails expiry notices **60, 30 and 7 days** before expiry, to up to five addresses including the admin who added the app, so a distribution list is the only way to reach a team.',
          'Rollover is a coordination problem between two systems. Apps that read the per-app federation metadata URL can learn the new certificate in advance; Microsoft\'s guidance to vendors is to poll metadata at least every 24 hours and accept a secondary certificate. Apps that hold one uploaded certificate need the upload and the activation to happen together. Learn also warns of two edge cases: if the existing certificate has already expired, a newly generated certificate is used for signing even before it is made active, and if an app does not validate certificate expiry it can keep working with an expired certificate that matches, which hides the problem until the vendor fixes their validation.',
        ],
      },
      {
        heading: 'Assignment, Conditional Access and token lifetime',
        body: [
          'Before issuing a SAML response Entra evaluates user assignment (if `Assignment required` is Yes the user must be assigned directly or through a group, otherwise `AADSTS50105`) and Conditional Access for that enterprise app. A Global Administrator is not exempt from assignment, which is why the portal Test button fails for admins who are not assigned.',
          'The SAML token itself is valid for one hour by default (`NotOnOrAfter`), adjustable through a token lifetime policy. Sessions inside the app usually last much longer, so a user who is disabled or unassigned in Entra can stay inside the app until the app session ends. Deprovisioning through SCIM (APP-04) is what actually ends access in the app.',
        ],
      },
    ],
    keyFacts: {
      title: 'SAML Facts',
      headers: ['Fact', 'Value', 'Why it matters'],
      rows: [
        ['Default Entra-generated signing certificate validity', '3 years', 'Every SAML app needs a rollover at least every three years'],
        ['Expiry notification emails', '60, 30 and 7 days before expiry', 'Late notices only reach whoever is on the list'],
        ['Notification addresses', 'Up to 5 (including the admin who added the app)', 'Use a distribution list, not individual admins'],
        ['Default signing option', 'Sign SAML assertion (most gallery apps)', 'Some apps require response signing; mismatches fail on the app page'],
        ['Default signing algorithm', 'SHA-256', 'Only switch to SHA-1 when the app cannot accept SHA-256'],
        ['SAML token default lifetime', '1 hour', 'App sessions usually outlive the token; deprovisioning ends access'],
        ['Groups in a SAML assertion', 'Up to 150, then the groups claim is omitted', 'Large group memberships break group-based roles (APP-08)'],
      ],
    },
    licensing: [
      'SAML SSO to gallery and non-gallery apps: **Entra ID Free**. Group-based assignment and some claim customisations need **Entra ID P1**. Conditional Access on the app needs **P1**.',
      '**Cloud Application Administrator** or **Application Administrator** to configure SSO, claims, signing options and certificates (Privileged Role Administrator can also manage certificates).',
      'Reading SAML sign-in failures: **Reports Reader** or **Security Reader**.',
    ],
    signals: [
      { source: 'SigninLogs (filter `AuthenticationProtocol` = SAML)', tells: 'Error code, application, user, CA result; failures at Entra (AADSTS50011, 700016, 50105) appear here.' },
      { source: 'Test single sign-on page and My Apps Secure Sign-in Extension', tells: 'Captures the SAML request and response and gives resolution guidance, sometimes with a Fix it button.' },
      { source: 'Captured SAML response (extension or browser developer tools)', tells: 'NameID value and format, claims emitted, signing certificate used, `InResponseTo` presence.' },
      { source: 'AuditLogs', tells: 'Changes to the SSO configuration, claims, and certificate creation or activation, with the actor and time.' },
      { source: 'Graph `/servicePrincipals` `keyCredentials` and `preferredTokenSigningKeyThumbprint`', tells: 'Which certificate is active and when every certificate expires, for inventory and alerting.' },
      { source: 'Vendor application logs', tells: 'Why the app rejected a valid Entra response: unknown user, signature validation failure, missing attribute.' },
    ],
    misconceptions: [
      { myth: 'If Entra shows the sign-in as successful, SSO is configured correctly.', reality: 'Entra success only means a token was issued. The app can still reject it for NameID, claims or signature reasons.' },
      { myth: 'Global Administrators can always test any SAML app.', reality: 'Assignment required applies to everyone, so an unassigned admin gets `AADSTS50105`.' },
      { myth: 'The certificate expiry email will reach the right team.', reality: 'It goes only to the listed addresses, often a former admin. Add a monitored distribution list.' },
      { myth: 'A new certificate starts signing as soon as it is created.', reality: 'It stays Inactive until activated, except when the current certificate has already expired.' },
      { myth: 'Disabling a user in Entra signs them out of SAML apps.', reality: 'The app session continues until it ends; deprovisioning or the app\'s own session controls end access.' },
    ],
    references: [L.samlDebug, L.samlCerts, L.samlSigning, L.samlAppError, L.saml50011, L.planSso, L.tokenLifetimes],
  },
  enterpriseScenarios: [
    {
      title: 'All users locked out of an HR SaaS after the vendor moved to a new platform',
      situation:
        'At 08:30 on payday, 1,800 staff at a healthcare provider cannot sign in to the HR self-service portal. The vendor completed a platform migration overnight. Some users see an Entra error page, others reach the vendor page and see "User not recognised". Nothing was changed in Entra according to the change calendar.',
      objective:
        'Restore sign-in within the hour, determine which side changed, and leave a written contract of SAML settings that both parties keep.',
      planning: {
        scope: 'One enterprise app, its SAML configuration and certificates, and sign-ins since midnight. Out of scope: provisioning changes, unless the "User not recognised" errors turn out to be account mismatches.',
        stakeholders: [
          'Identity on-call: reads sign-in logs and SAML traces, changes Entra configuration.',
          'Vendor support: confirms what changed in the migration (entity ID, ACS URL, NameID expectations, certificate store).',
          'HR systems owner: approves changes and communicates to staff.',
          'Service desk: collects correlation IDs and screenshots from affected users.',
        ],
        prerequisites: [
          'Cloud Application Administrator role.',
          'A test account assigned to the app and the My Apps Secure Sign-in Extension or browser developer tools to capture the SAML exchange.',
          'Vendor contact on an open bridge.',
        ],
        pilot: 'Not applicable for a live incident. Every fix is tested with the single test account through Test single sign-on before staff retry.',
        rollout: [
          'Triage (0 to 10 minutes): classify failures by where they occur, Entra page versus vendor page, from sign-in logs and user screenshots.',
          'Evidence (10 to 30 minutes): capture a SAML request and response for each failure type; compare with the stored configuration.',
          'Fix (30 to 50 minutes): change the side that drifted (add the new identifier or reply URL, adjust NameID or signing option, or give the vendor the current certificate).',
          'Confirm (50 to 60 minutes): test account succeeds through both My Apps and the vendor URL, then announce.',
        ],
        rollback: 'Every Entra change here is additive or reversible: an added identifier or reply URL can be removed, a signing option or algorithm switched back from the same blade within seconds. Record the before values in the ticket before editing.',
        monitoring: [
          '`SigninLogs | where AppId == "<app>" and ResultType != 0 | summarize count() by ResultType, bin(TimeGenerated, 5m)`: expect the count to fall to near zero after the fix.',
          'Vendor portal error rate from the vendor for the following 24 hours.',
        ],
        risks: [
          { risk: 'Changing the NameID to fix new sign-ins duplicates accounts for existing users.', mitigation: 'Only change NameID if the vendor confirms how existing accounts will be matched; otherwise ask the vendor to match on the existing value.' },
          { risk: 'Switching to SHA-1 to make the error go away weakens signing permanently.', mitigation: 'Use SHA-1 only as a time-boxed exception with a vendor commitment to support SHA-256.' },
          { risk: 'Editing the live app during payday causes further breakage.', mitigation: 'Test each change with the test account first; change one variable at a time.' },
        ],
      },
      investigation: [
        {
          question: 'Does the failure happen on the Entra page or on the vendor page?',
          check: 'User screenshots and `SigninLogs` for the app since midnight: errors with `ResultType` other than 0 versus successful sign-ins followed by vendor errors.',
          interpretation: 'Entra page errors mean the request does not match Entra configuration. Vendor page errors after a successful Entra sign-in mean the token was issued but rejected.',
        },
        {
          question: 'Is the error `AADSTS700016` (application not found)?',
          check: 'Error detail and the `Issuer` in the captured `AuthnRequest`.',
          interpretation: 'The vendor now sends a different entity ID, often a trailing slash or a new hostname. Add the exact value as an additional identifier after the vendor confirms it is intended.',
        },
        {
          question: 'Is the error `AADSTS50011` (reply URL mismatch)?',
          check: 'The ACS URL shown in the error versus the Reply URL list.',
          interpretation: 'The new platform posts to a new ACS URL. Add it; keep the old one until the vendor confirms it is retired.',
        },
        {
          question: 'For vendor page errors, what NameID did Entra send and what does the vendor expect?',
          check: 'Captured SAML response: NameID value and format; vendor log for the lookup it attempted.',
          interpretation: 'If Entra sends the UPN and the new platform expects email or employee ID, the vendor changed its matching. Agree which value is the contract before changing anything.',
        },
        {
          question: 'Is the signature being rejected?',
          check: 'Vendor error text; signing option and algorithm on the SAML Signing Certificate page; thumbprint the vendor has stored.',
          interpretation: 'If the vendor lost the uploaded certificate during migration, give them the active certificate or metadata URL. If they now require response signing, change the signing option.',
        },
        {
          question: 'Are only some users failing?',
          check: 'Group failures by user attributes (domain suffix, recently renamed, guest versus member).',
          interpretation: 'Only renamed users failing points to NameID drift. Only one domain failing points to vendor-side domain configuration.',
        },
      ],
      decision: {
        title: 'SAML Failure Decision Matrix',
        headers: ['Evidence', 'Root cause', 'Action'],
        rows: [
          ['`AADSTS700016`, new issuer value in the request', 'Vendor entity ID changed', 'Add the new identifier; document it in the SAML contract.'],
          ['`AADSTS50011`, new ACS URL in the error', 'Vendor ACS URL changed', 'Add the reply URL, keep the old one until retired.'],
          ['`AADSTS50105`', 'User not assigned', 'Assign the group; check `Assignment required` was not toggled.'],
          ['Entra success, vendor says user not found', 'NameID contract changed on the vendor side', 'Vendor matches on the agreed value, or plan a coordinated NameID change with SCIM.'],
          ['Entra success, vendor signature error', 'Vendor lost certificate or expects different signing', 'Re-supply certificate or metadata, or change signing option after confirming.'],
        ],
      },
      successCriteria: [
        'Sign-in restored for all assigned users within 60 minutes.',
        'Root cause documented as vendor-side or Entra-side with SAML trace evidence.',
        'A written SAML contract (entity ID, ACS URLs, NameID source and format, signing option, algorithm, certificate handling) agreed with the vendor.',
        'No duplicate accounts created in the vendor platform.',
      ],
    },
    {
      title: 'Onboarding a finance SaaS with SAML for 6,000 users without duplicate accounts',
      situation:
        'A 6,000 person logistics company is moving its expense platform from local passwords to Entra SAML. The platform already has 5,400 accounts keyed by email address, and about 300 users have a mail address that differs from their UPN after past name changes. Finance wants SSO before the financial year end.',
      objective:
        'All users sign in through Entra with no duplicate or orphaned accounts, local passwords are disabled, and access ends automatically when people leave.',
      planning: {
        scope: 'In scope: SAML SSO, the NameID decision, assignment by group, Conditional Access, and pairing with SCIM provisioning. Out of scope: the platform\'s internal approval roles, which stay managed in the app for this phase.',
        stakeholders: [
          'Identity team: configures the enterprise app, claims, certificate and assignment.',
          'Finance systems owner: owns the platform, runs the account matching report.',
          'Vendor implementation consultant: confirms supported NameID formats and SP-initiated versus IdP-initiated support.',
          'HR: confirms which attribute is stable through name changes.',
          'Service desk: handles first-week sign-in issues.',
        ],
        prerequisites: [
          'Export of the platform accounts compared with Entra users on `mail` and `userPrincipalName`, listing every mismatch.',
          'Decision on the NameID source attribute (stable through name changes), agreed with the vendor in writing.',
          'A notification distribution list for certificate expiry.',
          'An assignment group for platform users and a pilot group.',
        ],
        pilot: 'Two weeks with 150 users from finance and the 30 users with the most complex history (renamed, rehired, shared mailboxes). Collect: sign-in success rate, duplicate accounts created (target zero), SP-initiated and IdP-initiated both working, and how many users still try the local password.',
        rollout: [
          'Week 1: configure SSO from the gallery template, set the NameID, set the signing option the vendor requires, add the distribution list, assign the pilot group.',
          'Weeks 2 to 3: pilot; fix the matching for any mismatched account by correcting data in the source, not by changing NameID per user.',
          'Week 4: enable SCIM provisioning (APP-04) matched on the same attribute, so the platform knows about joiners and leavers.',
          'Weeks 5 to 6: assign all users in waves of about 1,500; the vendor disables local password sign-in for each wave after it succeeds.',
          'Week 7: Conditional Access (require MFA or compliant device) applied to the app; record the certificate expiry date in the rollover calendar.',
        ],
        rollback: 'Before local passwords are disabled, rollback is simply removing the wave from the assignment group; users fall back to local passwords. After local passwords are disabled, the vendor can re-enable them per user; keep that procedure agreed and tested before wave 1.',
        monitoring: [
          'Daily during waves: SAML sign-in failures for the app grouped by error code; more than 2 percent of the wave failing pauses the next wave.',
          'Vendor duplicate account report after each wave: target zero.',
          'Certificate: alert 90 days before expiry from a Graph-based script, in addition to the built-in 60, 30 and 7 day emails.',
        ],
        risks: [
          { risk: 'NameID based on UPN breaks for the 300 renamed users.', mitigation: 'Pick the attribute the vendor already keys on (email) and fix the data mismatches before go-live, or agree an immutable identifier with SCIM populating it.' },
          { risk: 'Users bookmark the Entra SAML endpoint and get `AADSTS750054`.', mitigation: 'Publish the app through My Apps or the vendor login URL and set the Sign on URL.' },
          { risk: 'Leavers keep access because SAML alone does not end app sessions.', mitigation: 'SCIM deprovisioning in week 4; app session timeout agreed with the vendor.' },
          { risk: 'Certificate expires in three years with nobody remembering.', mitigation: 'Distribution list, calendar entry and Graph expiry report (see APP-09).' },
        ],
      },
      successCriteria: [
        'All 6,000 users sign in through Entra; local password sign-in disabled.',
        'Zero duplicate accounts created during the migration.',
        'Leavers lose access within one provisioning cycle of being disabled.',
        'Certificate expiry tracked with a distribution list and a calendar entry.',
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// APP-04: Automated SCIM 2.0 SaaS user & group provisioning
// ---------------------------------------------------------------------------------------------
const APP04 = {
  theory: {
    summary:
      'SAML or OIDC decides whether a user can sign in; **SCIM provisioning** decides whether the account exists in the app at all, with the right attributes, and whether it is disabled when the person leaves. The Entra provisioning service runs as a loop: an **initial cycle** that evaluates everyone in scope, then **incremental cycles** that use a watermark to process only what changed. For each object it decides scope (assignment and scoping filters), matches against the target using **matching attributes**, then creates, updates, disables or deletes. When most calls fail for the same reason, typically a bad or expired credential, the job goes into **quarantine**, slows down to once a day, and is disabled after four weeks. Understanding that loop is what lets you predict when a change will land, why a user was skipped, and what a restart actually costs.',
    concepts: [
      {
        heading: 'Initial and incremental cycles',
        body: [
          'The initial cycle queries every user and group in the source that could be in scope, evaluates them, matches them in the target and writes the result. It takes longer than any later cycle because every object is evaluated. Afterwards the service stores a watermark and each incremental cycle queries only objects changed since then. Learn describes incremental cycles as running approximately every 40 minutes for most apps (the status page phrases it as typically every 20 to 40 minutes).',
          'This explains most "why has the new hire not appeared" tickets. A change made just after a cycle started waits for the next one. Changing attribute mappings or scoping filters triggers a new initial cycle automatically, which on a large tenant can take hours, so mapping changes belong in a planned window.',
        ],
      },
      {
        heading: 'Scope: assignment, scoping filters and nested groups',
        body: [
          'With `Sync only assigned users and groups`, a user is in scope only if they are assigned to the app directly or through a group assigned to it. Group assignment does **not** follow nesting: members of a group nested inside the assigned group are not in scope, a limitation Learn lists for app role assignment for both access and provisioning. Scoping filters then add attribute conditions on top, such as `userType EQUALS Member` to keep guests out.',
          '`Sync all users and groups` ignores assignment and pushes every object that passes the filters, including service accounts and break-glass accounts unless they are filtered out. The more objects in scope the slower every cycle, which is why Learn recommends syncing assigned users and keeping assigned groups small.',
        ],
      },
      {
        heading: 'Matching and the target ID',
        body: [
          'Before creating anything, the service searches the target for an existing object using the attributes marked as matching, in precedence order. If it finds one, it adopts it and caches the target system\'s ID; if not, it creates the object and caches the new ID. All future updates use the cached ID, not the matching attributes.',
          'Matching is what makes the first connection to an app with existing manual accounts safe or dangerous. If the matching attribute value in Entra differs from the target (an old email, different case), the service creates a duplicate. If two source users match the same target object, the second fails. Fix matching data before the first cycle, because cached IDs persist and later corrections do not re-match automatically without a restart.',
        ],
      },
      {
        heading: 'Deprovisioning: disable first, delete later',
        body: [
          'For SCIM apps a disable is an update setting `active` to false, driven by the `IsSoftDeleted` expression in the mappings. The service disables a target user when the user is unassigned, falls out of scope through a scoping filter, or is disabled or soft-deleted in Entra. When the Entra user is permanently deleted, which happens automatically 30 days after soft deletion, the service sends a DELETE. If the target app does not support soft delete, the service may hard delete instead.',
          'Learn also notes that by default users going out of scope are disabled, and a flag exists to skip out-of-scope deletions. Getting this wrong is how a scoping filter typo disables half the company in the target app, which is what **accidental deletions prevention** exists for: when a cycle would disable or delete more objects than the threshold, the job quarantines and waits for an admin to allow or reject the deletions. Staged items appear in the provisioning logs as `StagedAction` or `StagedDelete`.',
        ],
      },
      {
        heading: 'Quarantine, escrows and restart',
        body: [
          'Individual failures (a missing required attribute, a uniqueness conflict) are retried each cycle with gradually reduced frequency. When most or all calls fail consistently, for example invalid admin credentials, the job enters **quarantine**: incremental cycles slow to once per day, notification emails go to the configured address, and after more than four weeks in quarantine the job is disabled.',
          'The job leaves quarantine when the cause is fixed and the next cycle starts. Restart provisioning in the portal runs a full initial cycle, clears escrows, removes quarantine and clears watermarks, which re-evaluates everyone and takes time. The Graph `restart` API lets you choose what to reset (escrows, quarantine, watermarks), which is gentler on a large tenant.',
        ],
      },
      {
        heading: 'Provision on demand: a test tool, not a bypass',
        body: [
          'On-demand provisioning runs the same pipeline for one object immediately: import, scope check, match, action, and shows each step. It typically completes in under 30 seconds and is the best way to test expressions, scoping and matching. Limits matter: one user at a time from the portal, groups with up to five members, no nested groups that are not directly assigned, and apps that authorize with OAuth (such as some gallery apps) require the provisioning job to be stopped first.',
          'Because it only acts on what you select, on-demand is useful to push an urgent joiner or leaver but does not replace fixing a broken job.',
        ],
      },
    ],
    keyFacts: {
      title: 'Provisioning Facts',
      headers: ['Fact', 'Value', 'Why it matters'],
      rows: [
        ['Incremental cycle interval', 'Approximately every 40 minutes (typically 20 to 40)', 'Sets expectations for joiner and leaver timing'],
        ['Quarantine cycle frequency', 'Gradually reduced to once per day', 'A quarantined job silently delays every joiner'],
        ['Quarantine to disabled', 'More than four weeks', 'Unwatched jobs eventually stop entirely'],
        ['Hard delete in Entra after soft delete', '30 days, then a DELETE is sent to the app', 'Disable happens at once; delete happens a month later'],
        ['On-demand provisioning duration', 'Typically under 30 seconds', 'Fast test of mappings and scope'],
        ['On-demand limits', 'One user per run in the portal; groups up to 5 members', 'Not a bulk tool'],
        ['Nested groups in assignment', 'Not supported for provisioning', 'Only direct members of assigned groups are in scope'],
        ['Global Reader and provisioning config', 'Cannot read it; needs a custom role with `microsoft.directory/applications/synchronization/standard/read`', 'Auditors need a specific read role'],
      ],
    },
    licensing: [
      'Per the Entra licensing page: **automated user provisioning to SaaS apps** is available in **Free**; **automated group provisioning to SaaS apps** and **provisioning logs** need **Entra ID P1** (or P2). Group-based assignment to the app also needs P1, so in practice most enterprise deployments run on P1.',
      '**Application Administrator** or **Cloud Application Administrator** to configure provisioning. **Reports Reader** to read provisioning logs.',
      'Global Reader cannot read the provisioning configuration; create a custom role with `microsoft.directory/applications/synchronization/standard/read` for read-only reviewers.',
    ],
    signals: [
      { source: 'AADProvisioningLogs / Provisioning logs', tells: 'Every create, update, disable, delete or skip per object, with the step that failed, the error code and `StagedAction` or `StagedDelete` for held deletions.' },
      { source: 'Provisioning overview (progress bar, current status)', tells: 'Initial versus incremental cycle, last run time, objects in scope, and quarantine status with its reason.' },
      { source: 'Graph `synchronization/jobs/{id}` status', tells: '`quarantine.reason`, `seriesBegan`, `nextAttempt`, escrow counts, for monitoring at scale.' },
      { source: 'AuditLogs', tells: '`Update provisioning setting or credentials`, `Update attribute mappings or scope`, `Enable/restart provisioning configuration`, with the actor.' },
      { source: 'Provisioning Insights workbook', tells: 'Trends of failures and actions over time once logs are in Log Analytics.' },
      { source: 'Quarantine notification emails', tells: 'Early warning, if a monitored address was configured before the job started.' },
    ],
    misconceptions: [
      { myth: 'Adding someone to a group gives them an app account straight away.', reality: 'They are picked up in the next incremental cycle, roughly every 40 minutes, and only if the group is directly assigned.' },
      { myth: 'Restart provisioning is a safe quick fix.', reality: 'It runs a full initial cycle, clears watermarks and escrows, and re-evaluates every object; on large tenants it takes hours.' },
      { myth: 'Deleting a user in Entra deletes them in the app.', reality: 'It disables first; the DELETE is sent when the user is hard deleted, by default 30 days later.' },
      { myth: 'Quarantine means provisioning has stopped.', reality: 'It still runs, but only about once a day, and stops completely after four weeks.' },
      { myth: 'Nested groups work because they work for Conditional Access.', reality: 'Group nesting is not supported for app assignment and provisioning.' },
    ],
    references: [L.provHow, L.provQuarantine, L.provOnDemand, L.provDeletes, L.provPlan, L.provStatus, L.provKnownIssues],
  },
  enterpriseScenarios: [
    {
      title: 'Provisioning job to the ticketing SaaS is in quarantine and new starters have no accounts',
      situation:
        'On Monday the service desk at a 3,500 person insurer reports that eight new starters from last week cannot log in to the ticketing platform. The provisioning overview shows `Quarantined` since Thursday with the reason `EncounteredQuarantineException`. Nobody received an email. Leavers from last week also still have active accounts in the platform.',
      objective:
        'Find and fix the cause, release the job from quarantine without a damaging full restart, catch up joiners and leavers, and make sure the next quarantine is noticed within hours.',
      planning: {
        scope: 'One provisioning job and the objects it touched since Thursday. Out of scope: redesigning attribute mappings, unless the cause is a mapping change.',
        stakeholders: [
          'Identity engineer: reads provisioning logs and job status, applies the fix.',
          'Ticketing platform admin: checks the platform side (token validity, API limits, recent changes).',
          'Service desk lead: confirms the affected joiners and leavers list.',
          'Security: informed about leavers who kept access, to decide whether any session review is needed.',
        ],
        prerequisites: [
          'Application Administrator role and access to provisioning logs (and Log Analytics if exported).',
          'Platform admin access to generate a new SCIM token if needed.',
          'List of joiners and leavers since Thursday from HR.',
        ],
        pilot: 'Not applicable for a live issue. Validate the fix with Provision on demand for one joiner and one leaver before letting the scheduled cycle run.',
        rollout: [
          'Diagnose (0 to 30 minutes): read the quarantine reason and the first failures in the provisioning logs after the quarantine began.',
          'Fix (30 to 60 minutes): correct the cause (new token, platform-side setting, mapping) and Test Connection.',
          'Validate (60 to 75 minutes): on-demand provisioning for one joiner and one leaver; confirm success in the target.',
          'Release (75 to 90 minutes): restart with the Graph restart API clearing quarantine and escrows but keeping the watermark, or use the portal restart if the job is small.',
          'Catch up and harden (same day): confirm all joiners and leavers processed; set the notification email and an alert on quarantine status.',
        ],
        rollback: 'If the fix makes things worse (for example a new token with fewer rights), stop the provisioning job, which pauses all writes to the platform, restore the previous token if it is still valid, and resume once the cause is understood.',
        monitoring: [
          'A daily check (Graph or a Logic App) on `synchronization/jobs` where `status.quarantine` is not null: alert within one hour.',
          '`AADProvisioningLogs | where ResultType == "Failure" | summarize count() by bin(TimeGenerated, 1h)`: alert when failures exceed the normal baseline by a factor of five.',
          'Joiner to account latency: sample new starters weekly; target under two cycles.',
        ],
        risks: [
          { risk: 'A portal restart on a large job re-evaluates everyone and runs for hours during business time.', mitigation: 'Prefer the Graph restart with only quarantine and escrows cleared, or restart after hours.' },
          { risk: 'The quarantine was triggered by accidental deletions prevention, and allowing deletes disables real users.', mitigation: 'Check for `StagedDelete` entries first; only allow deletes after confirming each object should go.' },
          { risk: 'Leavers kept access for four days.', mitigation: 'Security reviews platform audit logs for activity by those accounts after their leave date.' },
        ],
      },
      investigation: [
        {
          question: 'What does the quarantine reason say, and when did it start?',
          check: 'Provisioning overview current status, or Graph `synchronization/jobs/{id}` `status.quarantine` (`reason`, `seriesBegan`).',
          interpretation: 'The start time narrows the search to changes around that moment. A reason mentioning credentials or authorization points to the token; one mentioning a deletion threshold points to accidental deletions prevention.',
        },
        {
          question: 'What error do the first failures after quarantine began show?',
          check: '`AADProvisioningLogs` filtered to the job, status Failure, ordered by time, and look at `StatusInfo` and the failed step.',
          interpretation: 'HTTP 401 or 403 on every call means the bearer token expired or was revoked. HTTP 429 means the target is throttling. HTTP 5xx means the target is down. A single attribute error repeated for many users means a mapping or data problem.',
        },
        {
          question: 'Does Test Connection succeed with the stored credentials?',
          check: 'Provisioning → Admin Credentials → Test Connection.',
          interpretation: 'Failure confirms a credential problem; ask the platform admin whether the token expired, was rotated, or the integration user was disabled.',
        },
        {
          question: 'Were deletions held by the threshold?',
          check: 'Provisioning logs filtered on action `StagedDelete` or `StagedAction`; AuditLogs entry for quarantine due to accidental deletions.',
          interpretation: 'If present, something in scope changed (a scoping filter edit, a mass unassignment, a dynamic group rule change). Fix the cause, then reject the deletions by restoring scope before restarting.',
        },
        {
          question: 'Did someone change the job configuration around the start time?',
          check: 'AuditLogs: `Update attribute mappings or scope` and `Update provisioning setting or credentials`.',
          interpretation: 'A mapping change to a required attribute that some users lack causes mass failures and can lead to quarantine; revert or fix the source data.',
        },
        {
          question: 'Is the platform itself healthy?',
          check: 'Platform status page and admin console; call the SCIM endpoint health check if the vendor provides one.',
          interpretation: 'If the platform was down, the job recovers on its own once it is back, but only at the reduced once-a-day frequency until restarted.',
        },
      ],
      decision: {
        title: 'Quarantine Decision Matrix',
        headers: ['Evidence', 'Root cause', 'Action'],
        rows: [
          ['401 or 403 on every call, Test Connection fails', 'Expired or revoked SCIM token', 'Generate a new token, save, Test Connection, restart clearing quarantine; add the token expiry to the rotation calendar.'],
          ['`StagedDelete` entries, scoping filter edited at start time', 'Accidental deletions threshold tripped by a bad change', 'Revert the filter, reject the deletions, restart.'],
          ['`StagedDelete` entries, expected mass leaver event', 'Legitimate bulk deprovisioning', 'Review the list with HR, then Allow deletes.'],
          ['Same attribute error for many users after a mapping change', 'Mapping requires data that is missing', 'Fix the mapping or the source data; on-demand test; restart.'],
          ['5xx or 429 from the target, Test Connection succeeds', 'Target outage or throttling', 'Wait for the vendor; restart to return to normal frequency once stable.'],
        ],
      },
      successCriteria: [
        'Job out of quarantine and running incremental cycles at normal frequency.',
        'All joiners since Thursday have accounts and all leavers are disabled in the platform.',
        'Notification email set to a monitored list and a quarantine alert in place.',
        'The token expiry date recorded with an owner and a renewal reminder.',
      ],
    },
    {
      title: 'Connecting SCIM to a SaaS app that already has 3,000 manual accounts',
      situation:
        'A 3,200 person university is adding SCIM provisioning to its collaboration SaaS, which has 3,000 accounts created by hand over five years. Usernames are mostly email addresses, with inconsistent casing, some old aliases, and about 120 accounts for people who have left. SSO already works through SAML.',
      objective:
        'Entra takes over the lifecycle of every legitimate account without creating duplicates or disabling anyone by mistake, and leavers are disabled automatically from then on.',
      planning: {
        scope: 'In scope: user provisioning with matching, attribute mappings, scoping, and deprovisioning. Group provisioning is out of scope for phase one because group memberships in the app are still managed by teaching staff.',
        stakeholders: [
          'Identity team: configures the job, mappings and scope.',
          'SaaS application owner: provides account exports and approves cleanup of leaver accounts.',
          'HR and student records: confirm the authoritative email attribute.',
          'Service desk: handles users who see a changed display name or username.',
          'Data protection officer: approves the attributes sent to the vendor.',
        ],
        prerequisites: [
          'Export of all 3,000 target accounts with username, email and status.',
          'Comparison of that export with Entra `userPrincipalName` and `mail` (case-insensitive), producing three lists: exact matches, near matches (alias or case), and no match.',
          'A minimal attribute set approved by the data protection officer.',
          'Accidental deletions prevention enabled with a low threshold for the first weeks.',
        ],
        pilot: 'Assign a group of 100 users, including near-match and no-match examples. Use on-demand provisioning for 20 of them first and read the Match step for each. Then let two incremental cycles run. Evidence: number of matched versus created accounts (creates should only be genuinely new users), zero `StagedDelete` entries, and attributes written as expected.',
        rollout: [
          'Week 1: clean data. Fix near matches by correcting the Entra mail attribute or the target username so they are identical; decide the fate of the 120 leaver accounts with the owner.',
          'Week 2: configure mappings with `userName` matched on the agreed attribute, lowercased by expression if the target is case-sensitive; set scope to assigned users; set notification email; enable accidental deletions prevention.',
          'Week 3: pilot group of 100 as above.',
          'Weeks 4 to 5: assign remaining users in groups of about 1,000, checking provisioning logs after each initial cycle.',
          'Week 6: confirm that unassigned leaver accounts are handled as agreed (disabled manually or left for the vendor to purge), then raise the deletion threshold to its steady-state value.',
        ],
        rollback: 'Stop provisioning to halt all writes immediately. Accounts that were created by mistake can be disabled in the target. Matching mistakes are corrected by fixing the data and restarting the job, which clears the cached matches.',
        monitoring: [
          'After each wave: `AADProvisioningLogs | where Action == "Create"`: compare count with the expected new-user count; unexpected creates usually mean failed matching.',
          'Any `StagedDelete` entry: review before allowing.',
          'Weekly: leavers disabled within one cycle of their Entra account being disabled.',
        ],
        risks: [
          { risk: 'Case differences create duplicates in a case-sensitive target.', mitigation: 'Normalise with `ToLower()` in the mapping and in the target before the first cycle.' },
          { risk: 'Leaver accounts that still match an Entra user (rehired or name reused) are reactivated.', mitigation: 'Review the leaver list against Entra before assigning groups.' },
          { risk: 'Sending more attributes than the vendor needs.', mitigation: 'Map only the approved attribute set; remove default mappings that are not needed.' },
          { risk: 'A scoping mistake disables many users in one cycle.', mitigation: 'Accidental deletions prevention with a low threshold during rollout.' },
        ],
      },
      successCriteria: [
        'Zero duplicate accounts created; every existing legitimate account matched and managed by Entra.',
        'Leavers disabled in the app within one provisioning cycle.',
        'No unplanned `StagedDelete` events allowed during rollout.',
        'Only the approved attributes are sent to the vendor.',
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// APP-05: OAuth user consent lockdown, admin workflow & illicit grant triage
// ---------------------------------------------------------------------------------------------
const APP05 = {
  theory: {
    summary:
      'Consent is the moment a person tells Entra "this app may act with my data". If a user consents, the app gets a service principal in your tenant and a delegated grant for that user, and from then on it receives refresh tokens and can call the API **without the user being present**. That is why consent phishing is so effective: the victim signs in to the real Microsoft page with real MFA, nothing is stolen in the usual sense, and resetting the password does not remove the app. Defending against it has three layers. **Prevention**: limit who can consent to what (user consent settings, permission classifications, group owner consent) and give people a safe path to ask (the admin consent workflow). **Detection**: watch consent events and new high-privilege grants. **Response**: triage each suspicious grant to a verdict, then disable the app, revoke the grants and work out what data it touched.',
    concepts: [
      {
        heading: 'What a consent actually creates',
        body: [
          'When the first person in your tenant consents to a third-party app, Entra creates a service principal for it (see APP-01) and an `oauth2PermissionGrant` for the delegated scopes. User consent creates a grant with `consentType` = `Principal` for that one user. Admin consent on behalf of the organisation creates a grant with `consentType` = `AllPrincipals`, which covers every user in the tenant. Application permissions are always admin consent and create `appRoleAssignments`.',
          'With a grant and `offline_access`, the app holds a refresh token and can keep obtaining access tokens. Learn describes the illicit consent attack exactly this way: after consent the app has account-level access to data without needing an organisational account, and normal remediation like password resets or requiring MFA is not effective because the app is external. Remediation therefore targets the app and the grant, not the user password.',
        ],
      },
      {
        heading: 'User consent settings and app consent policies',
        body: [
          'Three built-in postures exist. **Do not allow user consent** sends every request to an admin. **Allow user consent for apps from verified publishers, for selected permissions** (`microsoft-user-default-low`) lets users consent only to apps from verified publishers or registered in your tenant, and only for permissions you classified as low impact. **Allow user consent for apps** (`microsoft-user-default-legacy`) lets users consent to any permission that does not require admin consent, which includes reading their own mail and files: the posture consent phishing relies on.',
          'Microsoft also publishes Microsoft-managed policies such as `microsoft-user-default-recommended`, whose conditions Microsoft updates over time based on its current recommendations. Advanced tenants can build custom app consent policies. Two behaviours to remember: changing the setting only affects **future** consents, so existing grants stay until revoked; and when an app has `Assignment required` set to Yes, its permissions must be consented by an admin even if user consent policies would otherwise allow the user.',
        ],
      },
      {
        heading: 'Permission classifications and the meaning of low impact',
        body: [
          'Under the balanced posture, the low impact list decides what users can grant on their own. It should contain only sign-in and basic profile scopes such as `openid`, `profile`, `email`, `offline_access` and `User.Read`. Adding `Mail.Read`, `Files.Read` or `Calendars.Read` to the list turns the balanced posture back into the risky one for verified publishers.',
          'Publisher verification is a useful signal, not a guarantee. Learn says that even when an app has a verified publisher it is still important to review the consent prompt and check that the requested permissions fit the scenario. Attackers have used verified or compromised publisher accounts; the protection comes from limiting the permissions users can grant, not from the badge.',
        ],
      },
      {
        heading: 'Group owner and resource-specific consent',
        body: [
          'Separate settings control whether owners of Microsoft 365 groups and Teams can consent to apps accessing the data of groups they own. Tenants often lock user consent and forget this one, leaving any team owner able to let an app read the files and chats of that team. Treat it with the same posture as user consent.',
        ],
      },
      {
        heading: 'The admin consent workflow',
        body: [
          'When users cannot consent, the workflow lets them submit a request with a justification instead of hitting a dead end. Reviewers (users, groups or roles) get emails and can view, block or deny requests, and approve them **only if they already hold a role that can grant that consent**; being a reviewer does not elevate privilege. Learn states that only Global Administrators can approve requests for apps asking for Microsoft Graph application permissions. Turning the workflow on requires Global Administrator, and it can take up to an hour to become enabled.',
          'Approving a request grants **tenant-wide** consent. If only a small team needs the app, set `Assignment required` to Yes on the new enterprise application and assign that team, otherwise everyone in the tenant can sign in to it. New reviewers are not assigned to requests created before they were added, and removed reviewers keep seeing requests made while they were reviewers.',
        ],
      },
      {
        heading: 'Disable, do not delete: responding to a malicious app',
        body: [
          'Learn\'s consent investigation playbook says to immediately disable a malicious application rather than delete it. Once disabled, the app cannot obtain new tokens and other users cannot sign in or consent to it. If you only delete it, it can come back the next time someone consents. Then revoke the grants (`Remove-MgOauth2PermissionGrant` for delegated, `Remove-MgServicePrincipalAppRoleAssignment` for application permissions) and report the app to Microsoft.',
          'Already-issued access tokens stay valid until they expire (by default 60 to 90 minutes), so the scope of the attack includes that window. Scoping the damage relies on Purview audit data, which requires mailbox auditing and activity auditing to have been enabled before the attack, and audit entries for consent can take 30 minutes to 24 hours to appear.',
        ],
      },
    ],
    keyFacts: {
      title: 'Consent Facts',
      headers: ['Fact', 'Value', 'Why it matters'],
      rows: [
        ['Built-in user consent policy (balanced)', '`microsoft-user-default-low`', 'Verified publishers or own-tenant apps, low impact permissions only'],
        ['Built-in user consent policy (permissive)', '`microsoft-user-default-legacy`', 'Lets users grant mail and file access to any app'],
        ['Effect of changing consent settings', 'Future consents only', 'Existing grants must be found and revoked separately'],
        ['Admin consent workflow enable time', 'Up to one hour', 'Do not lock user consent until the workflow is live'],
        ['Approving requests for Graph application permissions', 'Global Administrator only (per the workflow article)', 'Reviewer membership does not grant approval rights'],
        ['Purview audit delay for consent events', '30 minutes to 24 hours', 'Fresh grants may not yet appear in audit search'],
        ['Admin consent history in the portal (playbook note)', 'About 90 days', 'Use PowerShell or exported logs for older grants'],
      ],
    },
    licensing: [
      'User consent settings, permission classifications, admin consent workflow and grant revocation: **Entra ID Free**.',
      'Defender for Cloud Apps OAuth app policies and app governance: Microsoft Defender for Cloud Apps licensing (for example Microsoft 365 E5).',
      '**Privileged Role Administrator** configures user consent settings (Global Administrator is needed only when using the admin center). **Global Administrator** turns on the admin consent workflow. Reviewers approve only what their own role allows.',
      'Investigators: **Global Reader** or **Security Reader** to read grants and logs; Purview **Audit** roles to search the unified audit log.',
    ],
    signals: [
      { source: 'AuditLogs (category ApplicationManagement)', tells: '`Consent to application` with `IsAdminConsent`, `Add delegated permission grant`, `Add app role assignment to service principal`, `Add service principal` for brand-new third-party apps.' },
      { source: 'Purview unified audit log', tells: '`Consent to application` events and, if mailbox auditing was on, what the app did in mailboxes (for example `MailItemsAccessed` with the app ID).' },
      { source: 'Enterprise applications → app → Permissions (User consent tab)', tells: 'Which users consented, to which scopes, and when.' },
      { source: 'SigninLogs and AADNonInteractiveUserSignInLogs', tells: 'The victim interactive sign-in to the consent page, then non-interactive token use by the app (app ID, IP, location).' },
      { source: 'Defender for Cloud Apps / app governance', tells: 'OAuth app risk, unusual app activity and alerts for apps with high privilege and low usage.' },
      { source: 'Consent Insights workbook', tells: 'Failed consent requests by app, useful to see what users are trying to consent to after a lockdown.' },
    ],
    misconceptions: [
      { myth: 'MFA and phishing-resistant authentication stop consent phishing.', reality: 'The user signs in legitimately and grants access. Strong authentication protects the sign-in, not the decision to consent.' },
      { myth: 'Resetting the victim password removes the attacker.', reality: 'The app holds its own grant and refresh token. Disable the app and revoke the grant.' },
      { myth: 'Blocking user consent cleans up the tenant.', reality: 'It only affects future consents; existing grants remain.' },
      { myth: 'A verified publisher badge means the app is safe.', reality: 'Verification proves who the publisher is, not that the permissions are appropriate. Review the requested scopes.' },
      { myth: 'Being an admin consent reviewer lets you approve any request.', reality: 'Reviewers can only approve what their own role allows; Graph application permission requests need a Global Administrator.' },
    ],
    references: [L.userConsent, L.consentOverview, L.consentPolicies, L.adminConsentWorkflow, L.illicitConsent, L.consentPlaybook, L.consentPhishing],
  },
  enterpriseScenarios: [
    {
      title: 'Illicit consent grant triage: an unknown app with Mail.ReadWrite consented by 12 users',
      situation:
        'A weekly consent review at a 5,000 person professional services firm finds a multitenant app named "Document Viewer Secure" with delegated `Mail.ReadWrite`, `Files.ReadWrite.All` and `offline_access`, consented by 12 users over the last three days, including two partners. The app has no verified publisher. User consent was still on the permissive legacy setting.',
      objective:
        'Decide within the hour whether this is consent phishing, a shadow-IT tool, or a legitimate product, stop any malicious access, and scope what data the app touched.',
      planning: {
        scope: 'The app, every user who consented, their mailboxes and OneDrive activity since the first consent, and any other app from the same publisher or reply URL. Out of scope at first: changing the tenant consent settings (done right after containment, in the second scenario).',
        stakeholders: [
          'SOC analyst: owns triage and the verdict.',
          'Identity engineer: disables the app and revokes grants.',
          'Messaging and SharePoint admins: run Purview audit searches.',
          'Legal and privacy: involved if client data was accessed, because of notification obligations.',
          'Affected users: contacted out of band to ask how they encountered the app.',
        ],
        prerequisites: [
          'Cloud Application Administrator or Application Administrator to disable and revoke.',
          'Purview audit search access; mailbox auditing confirmed on.',
          'Sign-in and audit logs in Log Analytics or Sentinel for pivots beyond the portal window.',
        ],
        pilot: 'Not applicable for an incident. Rehearse this walk twice a year with a test app registered in a lab tenant that requests the same scopes.',
        rollout: [
          'Triage (0 to 15 minutes): app properties, publisher, reply URLs, requested scopes, consent timeline.',
          'Contain (15 to 25 minutes): if the verdict leans malicious, disable the service principal first, then revoke grants.',
          'Scope (25 minutes to 1 day): audit searches for app activity per user; identify messages and files accessed.',
          'Recover and report (1 to 3 days): notify affected users and legal, report the app to Microsoft, block similar apps through consent settings.',
        ],
        rollback: 'If the app turns out to be a legitimate tool, re-enable sign-in on the service principal (seconds) and re-grant consent through the admin consent workflow with assignment required, so it comes back in a governed way rather than as user consents.',
        monitoring: [
          '`AuditLogs | where OperationName == "Consent to application"` joined to the app ID: alert on any new consent for this app ID or the same reply URL domain.',
          'AADNonInteractiveUserSignInLogs for the app ID after disablement: expect failures only; any success means a missed grant or another app ID.',
          'Weekly: new third-party service principals with mail or file scopes.',
        ],
        risks: [
          { risk: 'Deleting the app instead of disabling it.', mitigation: 'Disable; deleting lets the next consent recreate it.' },
          { risk: 'Missing a second app from the same campaign with a different name.', mitigation: 'Search for service principals sharing the reply URL host, publisher domain or creation time window.' },
          { risk: 'Audit data incomplete because mailbox auditing was off.', mitigation: 'Confirm auditing first; if gaps exist, state them in the report rather than assuming no access.' },
          { risk: 'Asking users by email whether they consented while their mailbox is readable by the app.', mitigation: 'Contact users by phone or Teams call.' },
        ],
      },
      investigation: [
        {
          question: 'Who is the publisher, and is the app registered in a tenant you know?',
          check: 'Enterprise applications → the app → Properties and Graph `servicePrincipal`: `appOwnerOrganizationId`, `verifiedPublisher`, `publisherName`, homepage and reply URLs.',
          interpretation: 'A recognised vendor tenant with a verified publisher points towards shadow IT. An unknown tenant, no verified publisher, a reply URL on a free hosting or newly registered domain, and a generic name point towards consent phishing.',
        },
        {
          question: 'Do the requested scopes match what the app claims to do?',
          check: 'Permissions tab: delegated scopes and whether `offline_access` is included.',
          interpretation: 'A "document viewer" needs at most file read on demand. `Mail.ReadWrite` plus `offline_access` means persistent mailbox access, which has no reason to exist for a viewer. Scope mismatch is one of the strongest malicious indicators.',
        },
        {
          question: 'How did users arrive at the consent prompt?',
          check: 'For each consenting user, `SigninLogs` interactive sign-in just before the consent time (app ID, referrer if available), plus Defender for Office 365 URL click data for emails received shortly before.',
          interpretation: 'A cluster of consents minutes after the same email campaign with a link is consent phishing. Users finding the app through a web search over several weeks points to shadow IT.',
        },
        {
          question: 'Is the app using the grants, and from where?',
          check: '`AADNonInteractiveUserSignInLogs` filtered on the app ID: IP addresses, ASN, location, and which resources (Exchange, SharePoint, Graph).',
          interpretation: 'Token refresh activity from hosting provider IPs unrelated to the users, at regular intervals, means an automated harvester. No activity after consent lowers urgency but does not change the containment decision.',
        },
        {
          question: 'What did the app access?',
          check: 'Purview audit: `MailItemsAccessed`, `FileAccessed`, `FileDownloaded` with the app ID as the client, per affected user, since the first consent.',
          interpretation: 'Bulk mail sync or downloads of client folders confirm data exfiltration and trigger legal notification steps. Access limited to a few files opened by the user themself suggests normal product use.',
        },
        {
          question: 'Did the app or attacker create persistence elsewhere?',
          check: 'Exchange `Get-InboxRule -IncludeHidden` for the affected users; AuditLogs for new app registrations or credentials created by the affected users; other new service principals from the same publisher.',
          interpretation: 'Inbox rules forwarding or hiding mail, or new apps created by victim accounts, mean the campaign went beyond consent and the users need full account remediation (see IDP-02).',
        },
        {
          question: 'Do the users recognise the app when asked out of band?',
          check: 'Call two or three of the users. Ask how they found it and what it was supposed to do.',
          interpretation: '"An email said I had a shared document and asked me to accept" confirms phishing. "Our team uses it for client PDFs and I installed it from their website" points to shadow IT that still needs a governed review.',
        },
      ],
      decision: {
        title: 'Consent Grant Verdict Matrix',
        headers: ['Evidence pattern', 'Verdict', 'Action'],
        rows: [
          ['Unverified publisher, unknown tenant, scopes exceed purpose, consents cluster after an email, token use from hosting IPs', 'Malicious (consent phishing)', 'Disable app, revoke all grants, scope data access, notify legal, report to Microsoft, block via consent settings.'],
          ['Known vendor, verified publisher, scopes fit purpose, users found it themselves, activity from vendor infrastructure', 'Shadow IT, not malicious', 'Leave enabled short term, move to admin-consented with assignment required, or replace with an approved tool.'],
          ['Known vendor but scopes far beyond purpose (for example mail read for a calendar tool)', 'Risky but not malicious', 'Revoke the excess scopes, ask the vendor for a least-privilege version, review again.'],
          ['App activity shows bulk mail or file downloads regardless of publisher', 'Data exposure confirmed', 'Contain first, then legal review; publisher reputation does not change the data handling duty.'],
          ['Consents present but app never used and publisher unknown', 'Suspicious, unproven', 'Disable and revoke anyway; there is no business loss in removing an unused unknown app.'],
        ],
      },
      successCriteria: [
        'Verdict recorded with supporting evidence within one hour.',
        'If malicious: app disabled and every grant revoked within 30 minutes of the verdict; no successful token use afterwards.',
        'Data accessed by the app documented per user, with any gaps in audit coverage stated.',
        'Related apps from the same campaign found and handled.',
      ],
    },
    {
      title: 'Locking down user consent for 6,000 users without breaking productivity',
      situation:
        'After the incident above, the same firm wants to stop users granting mail and file access to unvetted apps. The tenant has 900 third-party service principals created by user consent over eight years. Partners rely on several scheduling and e-signature tools that users added themselves.',
      objective:
        'User consent limited to low impact permissions for verified publishers, a working request path with a two business day turnaround, and the existing grant backlog reviewed.',
      planning: {
        scope: 'In scope: user consent setting, group owner consent setting, permission classifications, admin consent workflow, and review of existing user-consented grants with mail, file, chat or calendar scopes. Out of scope: application permissions (already admin-only) and first-party Microsoft apps.',
        stakeholders: [
          'Identity team: owns settings and workflow configuration.',
          'App review board (security plus procurement): reviews requests against a published checklist.',
          'Global Administrators on rotation: approve requests that need their role.',
          'Practice heads: champion the change with partners and nominate test users.',
          'Service desk: handles "approval required" questions with a knowledge article.',
        ],
        prerequisites: [
          'Inventory of all delegated grants with `consentType = Principal`, their scopes, user count and last token use.',
          'A reviewer group and a checklist (publisher, scopes versus purpose, data location, vendor security posture).',
          'Admin consent workflow enabled at least one hour before user consent is restricted.',
        ],
        pilot: 'The user consent setting applies to the whole tenant, so it cannot be piloted on a subset of users. Pilot the process instead: for three weeks before the switch, enable the admin consent workflow, ask 300 users from two practices to request new tools through it rather than consenting themselves, and review every new user consent in AuditLogs as if it had been a request. Measure request volume, approval time, the share of requests that are low impact and could be pre-approved, and which existing tools users would have been blocked from adding (existing grants are not affected by the change).',
        rollout: [
          'Week 1: enable admin consent workflow with reviewers, notifications and a 30 day expiry; publish the knowledge article.',
          'Week 2: classify only `openid`, `profile`, `email`, `offline_access` and `User.Read` as low impact.',
          'Week 3: set user consent to verified publishers with selected permissions; set group owner consent to not allowed.',
          'Weeks 4 to 8: review the 900 existing apps, starting with mail, file and chat scopes and apps with many users. Convert approved ones to admin consent with assignment required; revoke the rest.',
          'Ongoing: weekly review of requests and of new third-party service principals.',
        ],
        rollback: 'Switching the user consent setting back takes effect for new consents immediately. Revoked grants for a tool that turns out to be needed are restored by approving it through the workflow (tenant-wide, then scoped with assignment required).',
        monitoring: [
          'Admin consent requests pending more than two business days: target zero.',
          '`AuditLogs | where OperationName == "Consent to application" and TargetResources has "Mail"`: any user consent to mail scopes after week 3 indicates a misconfigured classification.',
          'Consent Insights workbook: apps with many failed consent attempts, which are candidates for review or pre-approval.',
        ],
        risks: [
          { risk: 'Locking consent before the workflow is live gives users a dead end.', mitigation: 'Enable the workflow first and wait at least an hour; test with a pilot user.' },
          { risk: 'Approvals grant tenant-wide access to tools requested by one team.', mitigation: 'Every approval is followed by setting assignment required and assigning the requesting group.' },
          { risk: 'Reviewers approve without the right role and requests stall.', mitigation: 'Include a Global Administrator rotation for Graph application permission requests.' },
          { risk: 'Revoking a widely used grant breaks a critical workflow mid-deal.', mitigation: 'Notify app users a week before revocation and check last token use first.' },
        ],
      },
      successCriteria: [
        'No user consent to mail, file, chat or calendar scopes after the change.',
        'Median admin consent request turnaround under two business days.',
        'All pre-existing user-consented grants with high-impact scopes reviewed and either converted or revoked.',
        'Group owner consent disabled.',
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// APP-06: Secret elimination: workload identity federation (OIDC) & property lock
// ---------------------------------------------------------------------------------------------
const APP06 = {
  theory: {
    summary:
      'A client secret is a password that a machine keeps. It can be copied, committed to a repository, read from a pipeline variable, and it expires on a date someone forgot, which is the most common cause of avoidable integration outages. **Workload identity federation** removes the stored credential: the workload gets a short-lived token from an identity provider it already trusts (GitHub, Kubernetes, another cloud), presents that token to Entra, and Entra exchanges it for an access token if the token\'s issuer, subject and audience exactly match a **federated identity credential** on the app or user-assigned managed identity. Nothing long-lived exists to steal or to expire. Around that, **app instance property lock** stops credentials being added to a service principal behind your back, and **application management policies** stop new secrets being created in the first place.',
    concepts: [
      {
        heading: 'The order of preference for workload credentials',
        body: [
          'Microsoft guidance is consistent: use a **managed identity** when the workload runs on Azure (there is nothing to store or rotate), **workload identity federation** when it runs outside Azure or authenticates as an app registration, **certificates** when neither is possible, and **client secrets** only for local development or prototypes. The reason is the same each time: every step down adds something that can leak and something that can expire.',
          'Federation is not only for CI/CD. It covers Kubernetes service accounts, workloads in other clouds, SPIFFE identities, and trust from a managed identity to an app registration, which lets an Azure workload act as an app (for example a multitenant app) without a secret.',
        ],
      },
      {
        heading: 'How the token exchange works',
        body: [
          'The external workload asks its own identity provider for a token. It sends that token to the Entra token endpoint as a client assertion in a client credentials request. Entra looks for a federated identity credential on the target app or user-assigned managed identity whose **issuer** matches the token `iss`, **subject** matches `sub` and **audience** matches `aud`, then validates the token signature using keys fetched from the issuer OIDC discovery document. If everything matches, Entra issues an access token for the app.',
          'Three details cause most failures. The match on issuer, subject and audience is **case-sensitive** and exact, and leading or trailing whitespace in the issuer blocks the exchange. Entra stores only the first 100 signing keys from the external issuer, so an issuer publishing more can fail intermittently. And for GitHub, Learn warns that if the subject does not exactly match the workflow configuration the exchange is rejected; the error shown in pipelines is typically `AADSTS700213` (no matching federated identity record).',
        ],
      },
      {
        heading: 'Designing subjects so the trust is narrow',
        body: [
          'The subject is the security boundary. For GitHub Actions it can identify an environment (`repo:org/repo:environment:Production`), a branch, a tag, or pull requests. Binding a production identity to an environment that has required reviewers means only approved deployments can obtain the token. Binding to `pull_request` means any pull request workflow, including from a contributor branch, can request it, which is rarely what a production identity should allow.',
          'Each app or user-assigned managed identity can hold at most **20** federated identity credentials, and the issuer and subject combination must be unique on the object. Teams with many repositories or branches hit this limit; options are one identity per workload, or the preview **flexible federated identity credentials**, which allow a restricted expression language to match subjects and some custom claims.',
        ],
      },
      {
        heading: 'User-assigned managed identity or app registration',
        body: [
          'Federated credentials can sit on an app registration or on a user-assigned managed identity (not on a system-assigned one). A user-assigned managed identity is usually the cleaner choice for workloads that only need Azure RBAC or Graph app roles: it has no application object, no client secret option, and it is governed with the Azure resources it serves. App registrations are needed when the identity must be multitenant, expose an API, or use features only applications have.',
          'Managed identities are not covered by Conditional Access for workload identities, while single-tenant app service principals are (see APP-09). Factor that in when the workload needs an IP fence.',
        ],
      },
      {
        heading: 'Hidden credentials and app instance property lock',
        body: [
          'Credentials can be attached to the service principal, not only to the application object. A credential on the service principal does not show on the App registrations blade, so an attacker who can modify service principals can add a backdoor that most admins never look for. This was the pattern in well-known attacks against tenants where privileged apps already existed.',
          '**App instance property lock**, set on the application object, blocks changes to sensitive properties on its service principals: credentials with usage `Sign` (SAML) and `Verify` (OIDC client credentials), and `tokenEncryptionKeyId`. Microsoft recommends locking all sensitive properties for every app, and since June 2026 the lock is enabled by default for new applications. It must be disabled deliberately for apps that legitimately need per-tenant credentials on their service principal.',
        ],
      },
      {
        heading: 'Application management policies: stopping secrets at creation',
        body: [
          'The tenant default application management policy (`defaultAppManagementPolicy`) can block `passwordAddition`, `customPasswordAddition` and `symmetricKeyAddition`, and limit certificate lifetime, for example to 180 days, which is the maximum Microsoft recommends. Each restriction carries `restrictForAppsCreatedAfterDateTime`, so it applies only to apps created after the chosen date; existing apps are unaffected unless you target them with a separate policy. Policies are managed only through Microsoft Graph or Graph PowerShell.',
          'Learn warns that these policies can have a significant impact on application authentication: copy the current policy before changing it and test outside production. The Workload ID FAQ lists application management policies among the capabilities available without Workload ID Premium.',
        ],
      },
    ],
    keyFacts: {
      title: 'Federation and Credential Facts',
      headers: ['Fact', 'Value', 'Why it matters'],
      rows: [
        ['Federated identity credentials per app or user-assigned MI', 'Maximum 20', 'Plan one identity per workload or use flexible credentials'],
        ['Issuer, subject, audience matching', 'Case-sensitive, exact', 'Capitalisation of org, repo or environment breaks the exchange'],
        ['Default audience for Entra global cloud', '`api://AzureADTokenExchange`', 'Must match the `aud` the external IdP issues'],
        ['External issuer signing keys stored', 'First 100 only', 'Issuers with more keys can cause intermittent failures'],
        ['Issuer and subject field length', 'Up to 600 characters each', 'Long Kubernetes or SPIFFE subjects must fit'],
        ['Recommended maximum certificate lifetime', '180 days', 'Enforceable with an application management policy'],
        ['Expired secret error', '`AADSTS7000222`', 'Distinguish from `AADSTS7000215` (wrong secret value)'],
      ],
    },
    licensing: [
      'Workload identity federation, managed identities and application management policies are listed as available without Workload ID Premium in the Workload ID FAQ.',
      'Conditional Access and ID Protection for workload identities need **Workload ID Premium** (see APP-09).',
      'Creating or editing federated identity credentials on an app: **Application Administrator**, **Application Developer**, **Cloud Application Administrator** or an app owner. On a user-assigned managed identity: the relevant Azure RBAC role on that resource.',
      'Application management policies: at least **Cloud Application Administrator** or **Application Administrator**; the Learn tutorial connects to Graph with `Policy.ReadWrite.All` to update the policy and `Policy.Read.All` to read it.',
    ],
    signals: [
      { source: 'AADServicePrincipalSignInLogs', tells: '`ClientCredentialType` per sign-in (client secret, certificate, federated identity credential), so you can prove a secret is no longer used before deleting it.' },
      { source: 'AADManagedIdentitySignInLogs', tells: 'Managed identity token requests, including those used as a federation source.' },
      { source: 'AuditLogs', tells: '`Update application - Certificates and secrets management`, federated credential changes, and changes to `servicePrincipalLockConfiguration`.' },
      { source: 'Graph `/applications/{id}/federatedIdentityCredentials`', tells: 'Every trust: issuer, subject, audiences, for review against the pipeline configuration.' },
      { source: 'Graph `passwordCredentials` and `keyCredentials` on both applications and service principals', tells: 'Secret and certificate inventory including hidden service principal credentials, with end dates.' },
      { source: 'Pipeline logs (GitHub Actions, Azure DevOps)', tells: 'The exact `sub` claim presented, printed in `AADSTS700213` errors, to compare with the configured subject.' },
    ],
    misconceptions: [
      { myth: 'Federation just hides a secret somewhere else.', reality: 'No long-lived credential exists. The external token is short-lived and only accepted if issuer, subject and audience match exactly.' },
      { myth: 'Binding the production identity to pull requests is fine because PRs need review.', reality: 'The workflow runs before merge. A PR-bound subject lets unreviewed code obtain the token.' },
      { myth: 'Checking App registrations → Certificates & secrets shows every credential.', reality: 'Credentials on the service principal are not shown there. Query Graph for both objects.' },
      { myth: 'A tenant policy blocking secrets removes existing secrets.', reality: 'Restrictions apply to apps created after `restrictForAppsCreatedAfterDateTime`. Existing secrets need their own migration.' },
      { myth: 'A certificate removes the expiry problem.', reality: 'Certificates expire too and must be rotated; federation and managed identities are what remove expiry.' },
    ],
    references: [L.wif, L.wifConsiderations, L.flexibleFic, L.propertyLock, L.appMgmtPolicy, L.wlidFaq, L.appSecurityBp],
  },
  enterpriseScenarios: [
    {
      title: 'Migrating 40 deployment pipelines from client secrets to workload identity federation',
      situation:
        'A 1,500 person fintech deploys to Azure from 40 GitHub repositories using six shared app registrations with client secrets stored as repository secrets. Two secrets expired in the last quarter, each causing a failed release, and an internal review found the same secret in 14 repositories. One app registration holds Contributor on the production subscription.',
      objective:
        'Every pipeline authenticates with workload identity federation, production deployment is possible only from an approved GitHub environment, and no client secret remains on the deployment identities.',
      planning: {
        scope: 'In scope: the six deployment app registrations, their Azure RBAC assignments, and the 40 repositories. Out of scope: application runtime identities (already managed identities) and the GitHub organisation security settings beyond environments.',
        stakeholders: [
          'Platform engineering: owns the pipelines and GitHub environments.',
          'Identity team: creates identities and federated credentials, removes secrets.',
          'Cloud security: approves the subject design and RBAC scoping.',
          'Repository owners: test their pipeline after cutover.',
          'Change advisory board: approves the production cutover window.',
        ],
        prerequisites: [
          'GitHub environments (`Production`, `Staging`) with required reviewers on Production.',
          'Inventory of each repository, which identity it uses, which subscriptions and resource groups it deploys to.',
          'Decision: one user-assigned managed identity per repository and environment, so each stays well under the 20 credential limit and RBAC can be narrowed per workload.',
          'Sign-in log retention long enough to show `ClientCredentialType` for 30 days.',
        ],
        pilot: 'Three low-risk repositories for two weeks. For each, add the federated credential, update the workflow to request an OIDC token, and run deployments to Staging and Production. Evidence: successful runs, `AADServicePrincipalSignInLogs` showing the federated credential type, and no use of the old secret. Deliberately run the production job from a feature branch to prove the exchange is refused.',
        rollout: [
          'Wave 1 (week 1 to 2): pilot repositories as above.',
          'Wave 2 (weeks 3 to 4): remaining non-production repositories; create one managed identity per repository with narrow RBAC.',
          'Wave 3 (weeks 5 to 6): production environments, inside the CAB window, one business unit per day.',
          'Week 7: confirm in sign-in logs that no deployment identity used a client secret in 14 days, then delete the secrets and the shared registrations.',
          'Week 8: set an application management policy blocking `passwordAddition` for apps created after the cutover date.',
        ],
        rollback: 'During each wave, the old secret is left in place until the new path has worked for two weeks. If a pipeline fails after cutover, revert the workflow file to the secret-based login (one commit). After the secrets are deleted, rollback means creating a new secret, so the deletion step only happens once sign-in logs prove the secret is unused.',
        monitoring: [
          '`AADServicePrincipalSignInLogs | where AppId in (<deployment apps>) | summarize count() by ClientCredentialType, bin(TimeGenerated, 1d)`: secret usage must reach zero before deletion.',
          'Pipeline failures with `AADSTS700213`: each one is a subject mismatch to fix, not a reason to widen the subject.',
          'AuditLogs for any new credential added to deployment identities: alert immediately.',
        ],
        risks: [
          { risk: 'Subject strings differ in case from GitHub, so exchanges fail.', mitigation: 'Copy the `sub` from a test run error message rather than typing it.' },
          { risk: 'Production trust bound to a branch instead of an environment lets anyone with push rights deploy.', mitigation: 'Production subjects must use `environment:Production` with required reviewers.' },
          { risk: 'Deleting a secret that an overlooked script still uses.', mitigation: 'Use 14 days of sign-in evidence per app before deletion.' },
          { risk: 'Replacing six shared identities with 40 new ones increases sprawl.', mitigation: 'Tag each managed identity with repository and owner; include them in the quarterly review.' },
        ],
      },
      successCriteria: [
        'All 40 pipelines authenticate with federated credentials; zero client secrets on deployment identities.',
        'Production deployment from a non-approved branch fails at token exchange.',
        'RBAC for each identity limited to the resource groups its repository deploys to.',
        'No release failures caused by credential expiry in the following two quarters.',
      ],
    },
    {
      title: 'Expired client secret takes down a nightly data integration',
      situation:
        'At 02:00 the nightly export from a 900 person distributor\'s ERP to its data warehouse fails. The job log shows `AADSTS7000222: The provided client secret keys are expired`. The integration was built by a consultant who has left. The CFO needs the morning sales report by 08:00.',
      objective:
        'Restore the integration before 08:00, confirm the failure is expiry and not compromise, and remove the dependency on an expiring secret.',
      planning: {
        scope: 'One app registration and the systems that store its secret. Out of scope for the morning: re-architecting the integration; that is the follow-up.',
        stakeholders: [
          'Identity on-call: creates the new credential and checks logs.',
          'ERP or integration admin: updates the secret in the integration configuration or key vault.',
          'Data warehouse owner: re-runs the job and validates the report.',
          'Security: reviews only if the investigation shows anything other than simple expiry.',
        ],
        prerequisites: [
          'Application Administrator or Cloud Application Administrator, or ownership of the app.',
          'Access to wherever the secret is stored (key vault, integration platform, configuration file).',
        ],
        pilot: 'Not applicable for an incident. The follow-up migration is piloted by running the federated or certificate path in parallel for one week.',
        rollout: [
          'Confirm (0 to 15 minutes): read the error and the secret end dates on the app registration.',
          'Restore (15 to 45 minutes): create a new secret with a short lifetime, update the integration store, re-run.',
          'Verify (45 to 60 minutes): successful sign-in in `AADServicePrincipalSignInLogs`, job completes, report generated.',
          'Follow-up (within two weeks): move to a managed identity if the integration runs in Azure, federation if it runs in another platform that issues OIDC tokens, or a certificate in a key vault with automated renewal; then delete the secret.',
        ],
        rollback: 'If the new secret does not work (for example it was pasted as the secret ID instead of the value, which gives `AADSTS7000215`), delete it and create another. The expired secret cannot be revived, so there is no rollback to it.',
        monitoring: [
          'A weekly report of `passwordCredentials` and `keyCredentials` ending within 60 days across applications and service principals, sent to owners.',
          '`AADServicePrincipalSignInLogs | where ResultType in ("7000222", "7000215")`: alert on any occurrence.',
        ],
        risks: [
          { risk: 'Creating a two-year secret to avoid the next outage.', mitigation: 'Use a short lifetime and fix the root cause; long secrets just move the outage and widen the leak window.' },
          { risk: 'The secret is stored in several places and only one is updated.', mitigation: 'Search integration configs and key vaults for the app ID; if unsure, check which caller IPs fail after the update.' },
          { risk: 'Assuming expiry when the real cause is a removed or replaced credential.', mitigation: 'Check AuditLogs for credential changes before restoring.' },
        ],
      },
      investigation: [
        {
          question: 'Which error is it exactly?',
          check: 'Job log and `AADServicePrincipalSignInLogs` for the app ID: `ResultType` and description.',
          interpretation: '`7000222` means the secret presented has expired. `7000215` means the value is wrong (often the secret ID was used, or the secret was deleted). `700016` means the app is not found in the tenant (see APP-01). Each has a different fix.',
        },
        {
          question: 'Does the end date of the secret match the failure time?',
          check: 'App registrations → the app → Certificates & secrets: end dates; Graph `passwordCredentials` on both the application and its service principal.',
          interpretation: 'An end date just before 02:00 confirms simple expiry. A secret that should still be valid points to deletion or replacement; check AuditLogs.',
        },
        {
          question: 'Did anyone change credentials on this app recently?',
          check: 'AuditLogs `Update application - Certificates and secrets management` and service principal credential changes for the last 90 days.',
          interpretation: 'No changes: expiry. An unexplained added credential, especially on the service principal, is a compromise indicator; hand to the SOC before simply rotating.',
        },
        {
          question: 'Where else is this app signing in from?',
          check: '`AADServicePrincipalSignInLogs` for 30 days: source IPs and credential types.',
          interpretation: 'Only the integration server IP: normal. Sign-ins from unknown IPs or hosting providers, or with a credential type the integration does not use, need security review (see APP-09).',
        },
        {
          question: 'Can this workload avoid secrets entirely?',
          check: 'Where the integration runs (Azure VM or service, another cloud, on-premises) and whether the platform can issue OIDC tokens or use a managed identity.',
          interpretation: 'Azure-hosted: managed identity. Platform with an OIDC issuer: federation. On-premises without OIDC: certificate in a protected store with automated renewal and expiry alerts.',
        },
      ],
      decision: {
        title: 'Credential Failure Decision Matrix',
        headers: ['Evidence', 'Verdict', 'Action'],
        rows: [
          ['`7000222`, end date matches failure, no credential changes, normal IPs', 'Simple expiry', 'New short-lived secret now; migrate off secrets within two weeks.'],
          ['`7000215` right after a rotation', 'Wrong value stored (secret ID instead of value) or wrong app', 'Create a new secret, copy the value, verify the client ID pairing.'],
          ['`7000215`, secret deleted by an unknown actor', 'Possible tampering', 'Involve the SOC; review all credentials on application and service principal.'],
          ['Unexplained credential added in AuditLogs, sign-ins from new IPs', 'Possible compromise', 'Disable the service principal, follow the APP-09 compromised workload response.'],
          ['`700016`', 'App missing or wrong tenant', 'Follow the APP-01 restore walk.'],
        ],
      },
      successCriteria: [
        'Report available before 08:00.',
        'Root cause recorded as expiry with log evidence, or escalated if not.',
        'Within two weeks the integration uses a managed identity, federation or an automatically renewed certificate, and the secret is deleted.',
        'Expiry report covering both application and service principal credentials in place.',
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// APP-07: Publish internal web apps via Entra application proxy & KCD
// ---------------------------------------------------------------------------------------------
const APP07 = {
  theory: {
    summary:
      'Application proxy turns the usual reverse proxy inside out. Instead of opening an inbound port to a DMZ server, you install lightweight **private network connectors** inside the network that make **outbound-only** connections to the Microsoft cloud service and wait for work. A user browses to the external URL, Entra **pre-authenticates** them (MFA, Conditional Access, assignment) at the cloud edge, and only then does the service hand the request to a connector, which forwards it to the internal server. For apps that use Windows Integrated Authentication, the connector performs **Kerberos Constrained Delegation**: it asks Active Directory for a Kerberos ticket on behalf of the user, so the user gets single sign-on without the app ever seeing a password. Most problems are network (the connector cannot reach the cloud or the app, often because of TLS inspection), URL design (internal links that do not work externally), or Kerberos (SPNs, delegation rights, or the identity the connector impersonates).',
    concepts: [
      {
        heading: 'Request flow and why no inbound ports are needed',
        body: [
          'Connectors register with the service using a certificate issued at installation; the admin credentials typed during setup are not used afterwards. Each connector keeps outbound connections open to the application proxy endpoints (`*.msappproxy.net`) and Azure Service Bus (`*.servicebus.windows.net`) on TCP 443, with port 80 used for certificate revocation checks. Because the connector initiates every connection, the firewall only needs outbound rules.',
          'A user request arrives at the cloud service, which (with pre-authentication set to Microsoft Entra ID) redirects the user to sign in, applies Conditional Access, then passes the request to an available connector in the app\'s connector group. The connector sends it to the internal URL and returns the response. The internal server sees requests coming from the connector, not from the internet.',
        ],
      },
      {
        heading: 'Connectors, connector groups and high availability',
        body: [
          'An application is bound to one connector group, and any active connector in that group can serve it. Learn recommends at least two connectors per group for availability and scale, and three as optimal so one can be serviced at any time. Load balancing the connectors themselves is neither supported nor necessary; the service distributes work. Place connectors close to the back-end servers, ideally in the same network segment, because the connector-to-app hop is where latency and name resolution problems appear.',
          'Connector groups also express network reachability. A group in one data centre cannot serve an app that is only reachable from another site, so groups usually map to locations or security zones.',
        ],
      },
      {
        heading: 'Network requirements and TLS inspection',
        body: [
          'Connectors need TLS 1.2 and outbound access to the documented URLs. TLS inspection or termination between connectors and the cloud service is **not supported**: the connector authenticates with a client certificate and that is lost when a device terminates TLS, producing errors such as `ConnectorError:Unauthorized`. Outbound forward proxies are supported if they tunnel with the CONNECT method to ports 443 and 80 and do not require authentication from the connector service accounts.',
          'Between the connector and the back-end application, a forward proxy is supported from connector version 1.5.1526.0 for application proxy, but inspection there degrades the user experience and is not recommended.',
        ],
      },
      {
        heading: 'Pre-authentication: Microsoft Entra ID versus Passthrough',
        body: [
          'With **Microsoft Entra ID** pre-authentication, nothing reaches the connector until the user has signed in and passed Conditional Access, which is what makes it safe to expose a legacy app with no MFA of its own. With **Passthrough**, the service forwards unauthenticated requests to the app, so the app is effectively published to the internet with whatever authentication it has. Passthrough is only for content that is meant to be public or that authenticates every request itself.',
          'Users of published apps need Entra ID P1 or P2. A user without the licence sees "This corporate app can\'t be accessed... Make sure that the user has a license for Microsoft Entra ID P1 or P2".',
        ],
      },
      {
        heading: 'URLs, custom domains and link translation',
        body: [
          'Every app has an internal URL (what the connector calls) and an external URL (what users browse to). Using a custom domain so that internal and external URLs are identical, with split DNS pointing internally at the server and externally at the application proxy CNAME, means hard-coded links, redirects and cookies work the same inside and outside. The alternative, link translation in the response body, rewrites HTML on the fly and is fragile with modern JavaScript applications.',
          'A custom domain needs a certificate for the external name uploaded to the app, and a mistake there shows as "A server with the specified host name could not be found".',
        ],
      },
      {
        heading: 'Kerberos Constrained Delegation: the eight-step flow',
        body: [
          'Learn describes the flow: the user browses to the app; the service redirects to Entra for pre-authentication; Entra issues a token; the service validates it and takes the UPN; the connector receives the UPN and the internal SPN over a secure channel; the connector performs KCD with Active Directory, impersonating the user to get a Kerberos ticket for that SPN; it sends the request to the app with the ticket; and returns the response. The user is never asked for a password by the app.',
          'Prerequisites are strict. The app must use Integrated Windows Authentication and have a correct, unique SPN. The connector server and app server must be domain-joined in the same or trusting domains. The connector must be able to read the `TokenGroupsGlobalAndUniversal` attribute of users, which hardened domains often block; adding the connector computer accounts to the **Windows Authorization Access** group fixes it. NTLM cannot be used for pre-authentication or single sign-on; if the app falls back to NTLM the user sees a browser credential prompt.',
        ],
      },
      {
        heading: 'Classic KCD, resource-based KCD and the delegated login identity',
        body: [
          'When the connector and the app service account are in the same domain, classic KCD is configured on each connector computer account: trust for delegation to specified services only, use any authentication protocol, and add the app SPN. When they are in different domains, use **resource-based** constrained delegation: set `PrincipalsAllowedToDelegateToAccount` on the app service account (user or computer) to the connector computer accounts, with PowerShell on a domain controller in the app domain. Every connector in the group must be included, or requests fail randomly depending on which connector serves them.',
          'The **delegated login identity** decides which on-premises account the connector impersonates: user principal name, on-premises UPN, on-premises SAM account name and others. If cloud and on-premises names differ (for example a different UPN suffix in AD), choosing the wrong one makes Kerberos fail even though Entra sign-in succeeded. B2B guests have no on-premises attributes, so those identities fall back to the UPN, and guests need a shadow account in AD for KCD to work.',
        ],
      },
    ],
    keyFacts: {
      title: 'Application Proxy Facts',
      headers: ['Fact', 'Value', 'Why it matters'],
      rows: [
        ['Connector outbound ports', '443 (service), 80 (certificate revocation)', 'No inbound firewall rules needed'],
        ['Core endpoints', '`*.msappproxy.net`, `*.servicebus.windows.net`', 'Allow by domain suffix or by Azure service tags'],
        ['TLS inspection connector to cloud', 'Not supported', 'Breaks the connector client certificate authentication'],
        ['TLS version', 'TLS 1.2 required', 'Old OS defaults break registration and traffic'],
        ['Connectors per group', 'At least 2, 3 optimal', 'Patching one connector must not take the app down'],
        ['User licence', 'Entra ID P1 or P2', 'Unlicensed users get an authorization error'],
        ['NTLM for SSO', 'Not supported', 'Apps must accept Kerberos for seamless sign-in'],
      ],
    },
    licensing: [
      '**Entra ID P1 or P2** for users accessing application proxy apps (Microsoft Entra licensing page).',
      '**Application Administrator** to install and register connectors and publish apps (Cloud Application Administrator cannot manage application proxy settings).',
      'Active Directory: **Domain Admins** or delegated rights to configure SPNs and constrained delegation; a domain controller in the app domain for resource-based KCD.',
      'Non-HTTP apps (RDP, SSH, SMB) use **Microsoft Entra Private Access** with the same connectors, licensed separately or through Microsoft Entra Suite.',
    ],
    signals: [
      { source: 'Connector event log (Applications and Services Logs → Microsoft → Microsoft Entra private network → Connector → Admin)', tells: 'Kerberos and back-end errors per request, the first place to look for KCD failures.' },
      { source: 'Application proxy blade → connector groups', tells: 'Connector status (active or inactive), version and IP; an inactive connector cannot serve requests.' },
      { source: 'SigninLogs for the published app', tells: 'Pre-authentication result, CA result and assignment errors before the request reaches a connector.' },
      { source: 'Error page shown to the user', tells: 'Messages such as BadGateway, Incorrect Kerberos, ConnectorError:Unauthorized or host name not found, each pointing to a different layer.' },
      { source: 'Performance Monitor counters on connectors', tells: 'Load and request rates per connector, to size the group.' },
      { source: 'Domain controller security logs (Kerberos service ticket events)', tells: 'Whether the connector requested a ticket for the SPN and why AD refused it.' },
    ],
    misconceptions: [
      { myth: 'Connectors need a public IP and inbound port 443.', reality: 'Connectors only make outbound connections; no inbound rules are needed.' },
      { myth: 'Our proxy can inspect connector traffic like any other.', reality: 'TLS inspection between connectors and the service is not supported and breaks the connector certificate authentication.' },
      { myth: 'Passthrough is fine because the app has its own login page.', reality: 'Passthrough exposes the app directly to the internet without Entra MFA or Conditional Access.' },
      { myth: 'If Entra sign-in succeeds, SSO to the app is working.', reality: 'Entra pre-authentication and Kerberos delegation are separate steps; Kerberos can still fail and fall back to a password prompt.' },
      { myth: 'Configuring delegation on one connector is enough.', reality: 'Every connector in the group must be allowed to delegate, or failures depend on which connector serves the request.' },
    ],
    references: [L.appProxyPlan, L.connectors, L.kcd, L.appProxyFaq, L.appProxyTroubleshoot, L.appProxyOutboundProxy],
  },
  enterpriseScenarios: [
    {
      title: 'Retiring the VPN for 12 internal web applications at a regional council',
      situation:
        'A 2,200 staff local government organisation gives remote staff VPN access only to reach 12 intranet web apps, including an IIS-based permit system using Windows authentication and an SSRS reporting portal. The VPN appliance reaches end of support in six months. Several apps have no MFA of their own, and auditors want MFA and device compliance in front of them.',
      objective:
        'All 12 apps are reachable from managed devices over the internet with Entra pre-authentication, MFA and compliance, the Windows-authenticated apps have seamless SSO, and the VPN can be retired for web access.',
      planning: {
        scope: 'In scope: HTTP and HTTPS web apps only. Out of scope: RDP and file shares, which need Entra Private Access and are a separate project, and any app that cannot work behind a reverse proxy (for example ones relying on client IP addresses), which are listed as exceptions.',
        stakeholders: [
          'Identity team: publishes apps, assignments and Conditional Access.',
          'Network and firewall team: outbound rules and exemption of connector traffic from TLS inspection.',
          'Active Directory team: SPNs and constrained delegation.',
          'Application owners: test functions, links and printing from each app.',
          'Service desk and communications: user guidance on the new URLs.',
        ],
        prerequisites: [
          'Three Windows Server VMs per site for connectors, domain-joined, TLS 1.2 enabled.',
          'Outbound access to the documented URLs, with TLS inspection bypassed for connector traffic.',
          'Custom domain certificates for the external names and split DNS so internal and external URLs match.',
          'An app inventory listing authentication type, SPN, service account and any hard-coded URLs.',
          'Entra ID P1 licences for all remote users.',
        ],
        pilot: 'Publish two apps (one forms-based, the permit system with KCD) to 50 IT and permit office staff for three weeks. Evidence: sign-in success rate, number of users who see a browser password prompt (should be zero for KCD apps), broken links reported, page load times compared with VPN, and connector event log errors.',
        rollout: [
          'Phase 1: install connectors, create connector groups per site, confirm all connectors active.',
          'Phase 2: pilot two apps as above, fix KCD and link issues.',
          'Phase 3: publish the remaining ten apps in batches of three or four, each with assignment required and a Conditional Access policy requiring MFA and a compliant device.',
          'Phase 4: switch My Apps tiles and bookmarks to the external URLs; communicate.',
          'Phase 5: remove web app routes from the VPN profile, keep VPN for out-of-scope services until Private Access is ready.',
        ],
        rollback: 'Each app can be unpublished or reverted to VPN-only access immediately by removing user assignment; the VPN stays available until phase 5 is signed off. Conditional Access policies are created in report-only first, so they can be switched off without affecting sign-ins.',
        monitoring: [
          'Connector status: alert if fewer than two connectors in a group are active.',
          'Connector Admin event log: Kerberos errors per hour; any sustained increase after a change triggers review.',
          'SigninLogs for published apps: failure rate by error code; target under 1 percent after the first week.',
        ],
        risks: [
          { risk: 'TLS inspection on the outbound firewall breaks connectors after a firewall policy change.', mitigation: 'Document the exemption as a permanent rule with the network team and alert on connectors going inactive.' },
          { risk: 'Hard-coded internal URLs break when users are outside.', mitigation: 'Use identical internal and external FQDNs with split DNS rather than link translation.' },
          { risk: 'Duplicate SPNs make Kerberos fail for some users.', mitigation: 'Check with `setspn -Q` before publishing each KCD app.' },
          { risk: 'A connector patched or rebooted takes an app down.', mitigation: 'Three connectors per group and staggered patching.' },
        ],
      },
      successCriteria: [
        'All 12 apps accessible externally with MFA and device compliance enforced by Conditional Access.',
        'Zero browser credential prompts on KCD apps during the pilot and first month.',
        'Each connector group has at least two active connectors at all times.',
        'VPN web routes removed and VPN usage for web apps at zero.',
      ],
    },
    {
      title: 'Users pass MFA, then get a password prompt or BadGateway on the published permit system',
      situation:
        'After a domain controller upgrade weekend, users of the permit system published through application proxy pass Entra sign-in and MFA, then about half of them get a browser credential prompt and the rest see "BadGateway: Incorrect Kerberos constrained delegation configuration". It worked on Friday. The application team says nothing changed on IIS.',
      objective:
        'Restore seamless SSO for all users, identify the exact Kerberos break, and add checks so infrastructure changes do not silently break delegation.',
      planning: {
        scope: 'The published app, its connectors, the IIS service account, SPNs and delegation settings, and the domain controllers that changed. Out of scope: Conditional Access and pre-authentication, which are succeeding.',
        stakeholders: [
          'Identity engineer: application proxy configuration and connector logs.',
          'Active Directory engineer: SPNs, delegation, domain controller changes.',
          'IIS application owner: authentication providers and application pool identity.',
          'Change manager: details of the weekend domain controller work.',
        ],
        prerequisites: [
          'Access to the connector event logs on every connector in the group.',
          'Domain admin or delegated rights to read SPNs and delegation settings.',
          'A test user who reproduces the issue.',
        ],
        pilot: 'Not applicable to an incident. After the fix, add a synthetic test that signs in as a test account through the external URL every 15 minutes and alerts on any non-200 response.',
        rollout: [
          'Evidence (0 to 30 minutes): connector event logs from each connector, current SPNs and delegation settings, change records.',
          'Diagnose (30 to 60 minutes): walk the investigation below.',
          'Fix (60 to 90 minutes): correct the delegation or SPN; Kerberos tickets cached on connectors may need a connector service restart or wait for expiry.',
          'Verify (90 to 120 minutes): test from several sessions so requests hit every connector.',
        ],
        rollback: 'Delegation and SPN changes are reversible in seconds from PowerShell; record the values before editing. If the fix cannot be found quickly, temporarily allow users through VPN, not by switching the app to Passthrough.',
        monitoring: [
          'Connector Admin log Kerberos error count per connector per hour.',
          'Synthetic sign-in test through the external URL.',
        ],
        risks: [
          { risk: 'Switching single sign-on off or to Passthrough to make it work.', mitigation: 'Never remove pre-authentication as a fix; it exposes the app.' },
          { risk: 'Fixing one connector and declaring success because the test happened to use it.', mitigation: 'Check delegation for every connector computer account and test until each connector has served a request.' },
          { risk: 'Cached Kerberos tickets make a fixed configuration look broken, or a broken one look fixed, for a while.', mitigation: 'After each change restart the connector service or wait for ticket expiry, and test with a fresh browser session.' },
        ],
      },
      investigation: [
        {
          question: 'Do all connectors fail, or only some?',
          check: 'Connector Admin event log on each connector; note which hosts log Kerberos errors.',
          interpretation: 'About half of users failing with two connectors usually means one connector lost its delegation rights or cannot reach a domain controller. All connectors failing points to the SPN or the service account.',
        },
        {
          question: 'Is the SPN still unique and on the right account?',
          check: '`setspn -Q HTTP/<internal host>` and compare with the Internal Application SPN configured in the app single sign-on settings.',
          interpretation: 'A duplicate SPN or one moved to another account during the weekend work makes AD issue tickets the IIS pool cannot decrypt, which shows as a credential prompt.',
        },
        {
          question: 'Are the delegation rights still in place for every connector?',
          check: 'Same domain: Delegation tab on each connector computer account. Different domains: `Get-ADUser <iis-account> -Properties PrincipalsAllowedToDelegateToAccount` (or Get-ADComputer).',
          interpretation: 'A connector computer account missing from the list, or a reinstalled connector with a new computer account, explains partial failure. The "BadGateway Incorrect Kerberos" error points directly here.',
        },
        {
          question: 'Can the connectors read the user token groups?',
          check: 'Membership of connector computer accounts in the Windows Authorization Access group; any hardening changes applied to new domain controllers.',
          interpretation: 'If the new domain controllers restrict reading `TokenGroupsGlobalAndUniversal`, KCD fails with authorization errors; re-add the connectors to the group.',
        },
        {
          question: 'Is the connector impersonating the right on-premises identity?',
          check: 'Delegated login identity setting for the app; compare a failing user cloud UPN with their on-premises UPN and SAM account name.',
          interpretation: 'If failing users are those whose cloud and on-premises names differ, the delegated login identity should be on-premises UPN or SAM account name.',
        },
        {
          question: 'Is IIS still offering Kerberos?',
          check: 'IIS authentication providers for the site (Negotiate before NTLM), kernel-mode authentication and application pool identity versus the account holding the SPN.',
          interpretation: 'If the provider order changed or the pool now runs as a different account, the browser falls back to NTLM, which application proxy cannot use for SSO, and the user gets a prompt.',
        },
      ],
      decision: {
        title: 'KCD Failure Decision Matrix',
        headers: ['Evidence', 'Root cause', 'Action'],
        rows: [
          ['Errors only on one connector, its account missing from delegation', 'Delegation lost on a connector', 'Add the connector account to delegation (classic or resource-based), restart the connector service.'],
          ['Duplicate or moved SPN', 'SPN conflict', 'Remove the duplicate, register the SPN on the pool identity, test.'],
          ['All connectors fail after DC hardening, authorization errors', 'Token groups not readable', 'Add connector accounts to Windows Authorization Access group.'],
          ['Only users with differing on-premises UPN fail', 'Wrong delegated login identity', 'Change to on-premises UPN or SAM account name.'],
          ['IIS pool identity changed or NTLM first', 'Back-end no longer negotiates Kerberos', 'Restore the pool identity and Negotiate provider; re-check SPN ownership.'],
        ],
      },
      successCriteria: [
        'No credential prompts or BadGateway errors for any user, verified through every connector.',
        'Root cause identified and linked to the weekend change.',
        'Delegation and SPN checks added to the domain controller change checklist.',
        'Synthetic sign-in monitoring alerting within 15 minutes of a future break.',
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// APP-08: Custom app roles, group claims & fixing group token overage
// ---------------------------------------------------------------------------------------------
const APP08 = {
  theory: {
    summary:
      'Apps need to know what a user may do, and Entra can tell them in two ways inside the token: a **groups** claim listing group IDs (or names) the user belongs to, or a **roles** claim listing app roles the user was assigned for that specific app. Groups are convenient but grow without limit as organisations grow, while tokens cannot: once a user is in more than **200** groups for a JWT, **150** for SAML, or **6** for the implicit flow, Entra omits the groups claim and sends an **overage** indicator instead. Apps that do not handle overage suddenly treat long-serving staff as having no permissions. The fixes, in order of preference, are: use **app roles** (designed for app authorization and not subject to overage), or emit only **groups assigned to the application**, or make the app call Microsoft Graph when it sees an overage.',
    concepts: [
      {
        heading: 'Groups claim options and what each emits',
        body: [
          'The groups claim can be configured to include security groups, all groups (including distribution lists), directory roles, or only groups assigned to the application. Values can be group object IDs, or for groups synchronised from AD the `sAMAccountName` or SID, or for cloud-only groups the display name when that option is enabled. The choice is made per app: under Token configuration on the app registration for OIDC and OAuth tokens, and under Attributes & Claims on the enterprise application for SAML.',
          'Nested group memberships are included when the token emits all of a user\'s groups, which is one reason the count grows so quickly: a user directly in 20 groups can be transitively in hundreds.',
        ],
      },
      {
        heading: 'Overage limits and how overage is signalled',
        body: [
          'Learn documents three limits: 200 groups for JWT, 150 for SAML (SAML tokens are larger), and six when the implicit flow returns tokens in the URL, for example the ID token in an OAuth hybrid flow. Above the limit the groups claim is omitted entirely, not truncated. In a JWT the token contains `_claim_names` with a `groups` entry pointing to `_claim_sources`, which names a Microsoft Graph endpoint to fetch memberships. In the implicit flow the token contains `hasgroups`. In SAML an overage claim is sent instead of the groups.',
          'Learn also notes that group filtering (emitting only some groups) is applied only when the user belongs to **1,000 or fewer** groups, direct and transitive; above that, filtering does not apply and an overage claim is sent. Apps must therefore always be ready to fall back to Graph (for example `transitiveMemberOf` or `getMemberObjects`), because there is no way to know in advance which users will cross the limit.',
        ],
      },
      {
        heading: 'Groups assigned to the application',
        body: [
          'This option emits only the groups that are assigned to the enterprise application and that the user is a member of. For a third-party SaaS app that needs, say, five role groups, the claim stays tiny no matter how many other groups the user has, and the vendor no longer receives the company\'s whole group taxonomy.',
          'The constraint is nesting: Learn states that with this option the user must be a direct member of the assigned group; nested groups are not supported. Group-based assignment also needs Entra ID P1. Design role groups as flat groups that are assigned directly to the app.',
        ],
      },
      {
        heading: 'App roles: authorization defined by the app',
        body: [
          'App roles are defined on the application object (for example `Invoice.Approver`), and users, groups or service principals are assigned to them on the enterprise application. The token then carries a `roles` claim with the role values. Learn recommends app roles as the preferred approach for application-level authorization, and the Cognito migration guidance notes that app roles are not subject to the groups overage limit.',
          'App roles decouple the app from directory group IDs: the code checks a stable string, and administrators decide which groups map to which role. As with assignment in general, nested groups are not supported for app role assignment, so assign the groups that directly contain the users. App roles of type Application can also be granted to other service principals, which is how APIs expose application permissions.',
        ],
      },
      {
        heading: 'Choosing between roles and groups',
        body: [
          'Use app roles for custom apps and APIs you write: they are small, stable and explicit. Use groups assigned to the application for third-party apps that only understand group claims. Emit all security groups only when an app genuinely needs arbitrary group membership, and then implement the Graph fallback. Keep group names out of external SAML tokens unless needed, because they reveal internal structure.',
          'Other limits interact with large memberships: Conditional Access evaluation supports up to 2,048 group memberships per user, SharePoint Online supports up to 2,047 security groups per user, and users or groups in more than 2,048 groups may have access blocked. Very large memberships are a hygiene problem, not only a token problem.',
        ],
      },
    ],
    keyFacts: {
      title: 'Token Claim Limits',
      headers: ['Fact', 'Value', 'Why it matters'],
      rows: [
        ['Groups in a JWT before overage', '200', 'Above it, `_claim_names` and `_claim_sources` replace the groups claim'],
        ['Groups in a SAML assertion before overage', '150', 'SAML apps lose all group-based roles at the limit'],
        ['Groups in implicit flow tokens', '6 (signalled with `hasgroups`)', 'Hybrid flows with ID tokens in the URL overflow almost immediately'],
        ['Group filtering applies only if', 'User in 1,000 or fewer groups (direct and transitive)', 'Above it an overage claim is sent even with filtering'],
        ['Groups assigned to the application', 'Direct membership only, no nesting', 'Flat role groups are required'],
        ['App role assignment nesting', 'Not supported', 'Assign groups that directly contain users'],
        ['Conditional Access group evaluation', 'Up to 2,048 memberships per user', 'Large memberships can break policy evaluation too'],
      ],
    },
    licensing: [
      'App roles and groups claims: **Entra ID Free**. Assigning **groups** to applications (needed for groups assigned to the application and for group-to-role mapping) requires **Entra ID P1**.',
      '**Application Administrator** or **Cloud Application Administrator** to define app roles, configure token claims and assign users and groups. App owners can manage their own app.',
      'Apps that fall back to Microsoft Graph on overage need a Graph permission that can read the user memberships; use the least-privileged permission listed on the Graph `transitiveMemberOf` or `getMemberObjects` API page for the app type.',
    ],
    signals: [
      { source: 'Decoded token (for example a JWT decoder or the SAML response from the Test SSO page)', tells: 'Whether `groups`, `roles`, `_claim_names`, `hasgroups` or a SAML overage claim is present for a given user.' },
      { source: 'Graph `/users/{id}/transitiveMemberOf/$count`', tells: 'How many groups a user is in, direct and transitive, compared with 150, 200 and 1,000.' },
      { source: 'App registration manifest (`groupMembershipClaims`, `optionalClaims`, `appRoles`)', tells: 'Exactly which groups setting and claim format the app is configured to emit.' },
      { source: 'Enterprise applications → Users and groups', tells: 'Which groups are assigned and to which app role, the source of a `roles` claim or a filtered groups claim.' },
      { source: 'Application logs', tells: 'Authorization decisions made from the token, to show that the app saw no groups rather than wrong groups.' },
    ],
    misconceptions: [
      { myth: 'The groups claim is truncated at the limit.', reality: 'It is removed entirely and replaced by an overage indicator.' },
      { myth: 'Filtering groups always avoids overage.', reality: 'Filtering only applies for users in 1,000 or fewer groups; above that an overage claim is sent.' },
      { myth: 'Groups assigned to the application includes nested groups.', reality: 'Only direct members of assigned groups are emitted.' },
      { myth: 'App roles are just groups with a different name.', reality: 'Roles are defined by the app, emitted only for that app, and not subject to the group overage limit.' },
      { myth: 'Overage only affects a few admins.', reality: 'Transitive memberships grow over a career; any long-tenured user can cross the limit after a reorganisation.' },
    ],
    references: [L.groupClaimsZt, L.groupClaimsHybrid, L.customRbacDev, L.customizeTokens, L.idTokenClaims, L.serviceLimits],
  },
  enterpriseScenarios: [
    {
      title: 'Long-serving engineers lose all permissions in the monitoring platform',
      situation:
        'After a reorganisation that created 60 new project groups, 35 senior engineers at a 7,000 person telco can sign in to the self-hosted monitoring platform (OIDC) but see a viewer-only dashboard. New hires and junior staff are fine. The platform maps the `groups` claim to its Admin and Editor roles.',
      objective:
        'Restore correct roles for affected users within the day and change the integration so group growth can never cause this again.',
      planning: {
        scope: 'The monitoring platform app registration, its token configuration and role mapping. Out of scope: cleaning up the tenant\'s group sprawl, which is raised as a separate hygiene item.',
        stakeholders: [
          'Identity engineer: token configuration and assignments.',
          'Platform owner: role mapping configuration in the monitoring tool.',
          'Affected engineers: test sign-in after changes.',
          'IAM governance: owns the group hygiene follow-up.',
        ],
        prerequisites: [
          'Application Administrator role.',
          'List of affected users and a few unaffected users for comparison.',
          'The platform\'s documentation on whether it supports a `roles` claim or only groups.',
        ],
        pilot: 'Change the configuration for a test copy of the app registration (or test the token with a test user who is in more than 200 groups) before switching production; confirm the token contains only the expected groups or roles.',
        rollout: [
          'Confirm (0 to 30 minutes): decode a token for an affected and an unaffected user.',
          'Short-term fix (30 to 90 minutes): switch the groups claim to groups assigned to the application and assign the three role groups directly to the enterprise app.',
          'Verify (90 to 120 minutes): affected users sign out and back in; roles correct.',
          'Long-term (within a month): if the platform supports it, move to app roles (`Monitoring.Admin`, `Monitoring.Editor`) mapped from the role groups, and update the platform mapping to read `roles`.',
        ],
        rollback: 'The token configuration change is reversible from Token configuration or the manifest in seconds; users pick up the new claim set at their next sign-in.',
        monitoring: [
          'Weekly: count of users with more than 150 transitive group memberships (an early warning for SAML apps too).',
          'Platform logs: sign-ins with no role mapped; any occurrence for a user in a role group is investigated.',
        ],
        risks: [
          { risk: 'Role groups are nested inside department groups, so groups assigned to the application emits nothing for some users.', mitigation: 'Assign the role groups directly and keep them flat; move users into them directly.' },
          { risk: 'Changing the claim breaks other consumers of the same app registration.', mitigation: 'Check whether any API or second app uses this registration before changing.' },
          { risk: 'Users keep old tokens and report the fix did not work.', mitigation: 'Ask them to sign out fully; tokens refresh within the normal lifetime.' },
        ],
      },
      investigation: [
        {
          question: 'Does the token for an affected user contain a groups claim at all?',
          check: 'Decode the ID or access token the platform receives (from a test sign-in or the platform debug log).',
          interpretation: '`_claim_names` with `groups` instead of a `groups` array confirms JWT overage. A groups array that is missing the expected group is a different problem (wrong group type or not a member).',
        },
        {
          question: 'How many groups are affected users in?',
          check: 'Graph `transitiveMemberOf/$count` for affected and unaffected users.',
          interpretation: 'Affected users above 200 and unaffected below confirms overage. If affected users are below 200, look at claim format (for example sAMAccountName chosen and the role groups are cloud-only).',
        },
        {
          question: 'Which groups setting does the app use?',
          check: 'App registration → Token configuration, or manifest `groupMembershipClaims`.',
          interpretation: '`SecurityGroup` or `All` emits every membership and is exposed to overage. `ApplicationGroup` emits only assigned groups.',
        },
        {
          question: 'Are the role groups flat and directly assigned?',
          check: 'Enterprise application → Users and groups; group membership of affected users (direct or through nesting).',
          interpretation: 'If users reach the role group only through nesting, groups assigned to the application will not emit it; add them directly or assign the child groups.',
        },
        {
          question: 'Does the platform handle overage by calling Graph?',
          check: 'Platform documentation and configuration.',
          interpretation: 'If it does not, the only robust fixes are on the Entra side (assigned groups or app roles).',
        },
      ],
      decision: {
        title: 'Group Claim Fix Matrix',
        headers: ['Evidence', 'Root cause', 'Action'],
        rows: [
          ['`_claim_names` present, user above 200 groups', 'JWT overage', 'Switch to groups assigned to the application or app roles.'],
          ['SAML app, user above 150 groups', 'SAML overage', 'Groups assigned to the application; SAML apps rarely call Graph.'],
          ['Groups array present but role group missing, group is cloud-only, sAMAccountName format', 'Claim format drops cloud-only groups', 'Enable emitting the name for cloud-only groups or use object IDs.'],
          ['Assigned groups configured, role group nested', 'Nesting not supported', 'Flatten the role group or assign the child group directly.'],
          ['Platform supports roles claim', 'Long-term best practice', 'Define app roles, map groups to roles, read `roles` in the platform.'],
        ],
      },
      successCriteria: [
        'All 35 affected users have the correct role the same day.',
        'Token for any user contains at most the app\'s role groups or roles, regardless of total memberships.',
        'The platform reads `roles` (or assigned groups) and no longer depends on total group count.',
        'Group hygiene item raised with the number of users above 150 and 200 memberships.',
      ],
    },
    {
      title: 'Moving a custom line-of-business API from group IDs to app roles',
      situation:
        'A 2,000 person insurer has an internal claims API whose code checks 14 hard-coded group object IDs. Every time a group is recreated or renamed, a developer must change code and redeploy, and two incidents this year were caused by a deleted group. Some users are already near 200 group memberships.',
      objective:
        'The API authorizes with app roles, administrators manage access by assigning groups to roles, and no group ID remains in code.',
      planning: {
        scope: 'In scope: the API app registration, its client app (a web front end), role definitions, assignments and code changes. Out of scope: the claims data model and other APIs, which will follow the same pattern later.',
        stakeholders: [
          'Development team: changes the authorization code and tests.',
          'Identity team: defines app roles and manages assignments.',
          'Claims operations managers: confirm which job functions map to which role.',
          'Security architecture: reviews the role design for least privilege.',
        ],
        prerequisites: [
          'Mapping of each of the 14 groups to a business function and the permissions it grants in the API.',
          'Role design: a small number of roles named for what they allow (for example `Claims.Read`, `Claims.Approve`, `Claims.Admin`).',
          'Entra ID P1 for assigning groups to the app.',
          'A test environment registration that mirrors production.',
        ],
        pilot: 'In the test environment, define the roles, assign test groups, and run the code in dual mode for two weeks: authorize by roles, but log any request where the old group-based decision would have differed. Evidence: zero differences, or each difference explained and accepted by the business.',
        rollout: [
          'Step 1: define app roles on the API registration with `allowedMemberTypes` User (and Application if service callers need them).',
          'Step 2: assign the existing groups to the matching roles on the enterprise application; set assignment required to Yes so only assigned users get tokens.',
          'Step 3: deploy the dual-mode code to production for one week, comparing decisions.',
          'Step 4: switch to roles-only authorization; remove the groups claim from the token configuration.',
          'Step 5: document role ownership and add the role assignments to quarterly access reviews.',
        ],
        rollback: 'Until step 4 the old group logic is still in the code path; rollback is a configuration flag. After step 4, redeploying the previous build and re-adding the groups claim restores the old behaviour.',
        monitoring: [
          'API logs: requests denied for missing role, broken down by role; a spike after a change means a missing assignment.',
          'AuditLogs: `Add app role assignment grant to user` and removals for the API enterprise application, reviewed weekly.',
        ],
        risks: [
          { risk: 'Assigning nested groups to roles silently gives nobody access.', mitigation: 'Assign groups that directly contain users; test with a member of each.' },
          { risk: 'Roles designed per group rather than per permission recreate the sprawl.', mitigation: 'Keep roles few and permission-based; map many groups to one role if needed.' },
          { risk: 'Service-to-service callers lose access because they relied on group membership of a service account.', mitigation: 'Define Application-type roles and grant them to the calling service principals.' },
        ],
      },
      successCriteria: [
        'No group object ID remains in the API code.',
        'Access changes are made by role assignment without redeploying code.',
        'Tokens for the API contain a `roles` claim and no groups claim.',
        'Role assignments included in quarterly access reviews.',
      ],
    },
  ],
};

// ---------------------------------------------------------------------------------------------
// APP-09: Workload identities Conditional Access & SAML signing cert lifecycle
// ---------------------------------------------------------------------------------------------
const APP09 = {
  theory: {
    summary:
      'Workload identities (apps and service principals) cannot do MFA, often have no lifecycle owner, and must store a credential somewhere, which makes a leaked credential the whole compromise. **Conditional Access for workload identities** adds a control that does not depend on keeping the secret secret: even with a valid credential, a token request is blocked if it comes from outside known IP ranges or if ID Protection rates the service principal as risky. It only applies to **single-tenant service principals registered in your tenant** and assigned directly to the policy; managed identities, Microsoft apps and multitenant SaaS apps are out of scope. The second half of this runbook is the predictable failure of SAML apps: per-app signing certificates expire, and a lifecycle with shared notifications, an inventory and a rehearsed rollover is what prevents a Monday morning outage. Both topics share one idea: non-human access needs the same planned controls and evidence as human access.',
    concepts: [
      {
        heading: 'What workload identity Conditional Access covers',
        body: [
          'Policies can target single-tenant service principals registered in your tenant. Microsoft and third-party SaaS applications, including multitenant apps, are not covered, and neither are managed identities (Learn suggests access reviews for those instead). A service principal must be selected **directly** as a workload identity in the policy: a policy assigned to a group that contains a service principal is not enforced for it.',
          'The policy can block service principals signing in from outside known public IP ranges, block based on service principal risk from ID Protection, and combine with authentication contexts. Creating or modifying these policies requires **Workload ID Premium**; if licences lapse, existing workload policies keep working but cannot be edited. Learn\'s FAQ adds that licences do not need to be assigned to individual identities.',
        ],
      },
      {
        heading: 'Continuous access evaluation for workload identities',
        body: [
          'Access tokens for service principals normally live until expiry. With **CAE for workload identities**, Microsoft Graph can revoke tokens in near real time when the service principal is disabled or deleted, or when ID Protection detects high service principal risk, and it enforces location and risk Conditional Access policies in real time. Today this applies only to Microsoft Graph as the resource, only to single-tenant service principals, and not to managed identities.',
          'The practical effect: disabling a compromised service principal stops its Graph access almost immediately instead of after the token lifetime, which matters during containment.',
        ],
      },
      {
        heading: 'Workload identity risk: what the detections mean',
        body: [
          'ID Protection evaluates risk on single-tenant, multitenant and third-party SaaS service principals (not managed identities). Detections include **Leaked credentials** (a valid credential for the app was found on GitHub, paste sites or breach data and checked against current credentials), **Suspicious sign-ins** (unfamiliar IP or ASN, target resource, user agent, hosting change, country or credential type compared with a baseline learned over 2 to 60 days), **Microsoft Entra threat intelligence**, **Malicious application** and **Suspicious application** (terms of service violations), **Anomalous service principal activity** (unusual directory changes), **Suspicious API traffic** (abnormal Graph traffic or enumeration), and **Admin confirmed service principal compromised**.',
          'All detections are offline, so they arrive after the activity. Learn notes that suspicious sign-ins can fire after an authorised configuration change, and because workload sign-ins are programmatic, the detection gives a timestamp rather than a single sign-in event. Without Workload ID Premium, tenants still receive detections but with limited reporting detail.',
        ],
      },
      {
        heading: 'Separating a false positive from a compromised workload',
        body: [
          'Learn frames the investigation as four questions: does the identity show suspicious sign-in activity, were there unauthorised changes to credentials, were there suspicious configuration changes, and did it acquire unauthorised app roles. A deployment that moved the workload to a new region explains new IPs and a new ASN; it does not explain a new credential that nobody on the team added, or sign-ins to a resource the app never needed.',
          'So the evidence that separates benign from malicious is mostly outside the detection itself: the change calendar, the owner, the credential inventory on both the application and service principal objects, AuditLogs for role and credential changes, and the resources the app accessed. A Leaked credentials detection is different: the credential is valid and public, so it must be rotated even if nobody has used it yet.',
        ],
      },
      {
        heading: 'Rolling out workload CA without breaking automation',
        body: [
          'Service principal sign-ins are unattended, so a policy that blocks the wrong IP breaks a job silently at 3am. Use **report-only** first and read the report-only results in the service principal sign-in logs. Location fences only suit workloads with static egress, such as automation behind a NAT gateway or a fixed on-premises range; cloud-hosted CI runners with dynamic IPs fail them (`AADSTS53003`) and are better served by workload identity federation (APP-06) and risk-based blocking.',
          'Learn also documents a Microsoft-managed policy for risky workload identities in eligible tenants that starts in report-only and is enabled automatically on a communicated schedule; only its state and exclusions can be edited. Check whether it exists in your tenant before building a duplicate.',
        ],
      },
      {
        heading: 'SAML certificate lifecycle as a programme',
        body: [
          'Every SAML app has its own signing certificate, three years by default, with expiry emails 60, 30 and 7 days ahead to at most five addresses. Learn adds a caution for automation: if notification addresses are set programmatically, open the SAML Certificates section in the admin center to confirm them, because notification registration may not exist otherwise and emails might not be sent. Relying on the default address (the admin who created the app) is how expiries reach nobody.',
          'A lifecycle programme has four parts: an inventory of active certificates and expiry dates from Graph, a shared notification address on every app, a rollover procedure per app type (metadata-polling apps versus single-certificate apps), and a calendar. Microsoft\'s guidance to vendors is to read federation metadata at least every 24 hours and support a secondary certificate, which makes zero-downtime rollover possible; where vendors cannot, the rollover is a coordinated window (see APP-03).',
        ],
      },
    ],
    keyFacts: {
      title: 'Workload CA and Risk Facts',
      headers: ['Fact', 'Value', 'Why it matters'],
      rows: [
        ['Workload CA scope', 'Single-tenant service principals in your tenant', 'Managed identities and multitenant SaaS apps are not covered'],
        ['Group-based targeting of service principals', 'Not enforced', 'Select each service principal directly in the policy'],
        ['Licence to create or edit workload CA', 'Workload ID Premium', 'Lapsed licences keep policies running but read-only'],
        ['CAE for workload identities', 'Microsoft Graph only; disable, delete and high risk events', 'Containment is near real time for Graph calls'],
        ['Suspicious sign-ins baseline', '2 to 60 days of learning', 'New workloads get no behavioural protection at first'],
        ['Risk detections report history', 'Up to 90 days', 'Export risk data for longer investigations'],
        ['SAML certificate expiry emails', '60, 30, 7 days; up to five addresses', 'Use a distribution list and verify notification registration'],
      ],
    },
    licensing: [
      '**Workload ID Premium** to create or modify Conditional Access policies scoped to service principals and for full workload risk details and risk-based controls. Without it, detections still arrive with limited detail.',
      '**Conditional Access Administrator** to create policies. **Security Reader** to view service principal sign-ins and risky workload identities. **Security Operator** or **Security Administrator** to confirm compromise or dismiss risk.',
      'SAML certificates: **Cloud Application Administrator** or **Application Administrator** (Privileged Role Administrator also allowed).',
    ],
    signals: [
      { source: 'AADServicePrincipalSignInLogs (Service principal sign-ins)', tells: 'IP, location, resource, credential type, CA result and report-only outcome for each app-only sign-in.' },
      { source: 'Risky workload identities and risk detections (ID Protection)', tells: 'Detection type, timing, risk level and history, including who confirmed or dismissed.' },
      { source: 'AuditLogs', tells: '`Update application - Certificates and secrets management`, app role assignments to service principals, owner changes, policy changes.' },
      { source: 'Graph `riskyServicePrincipals` and `servicePrincipalRiskDetections`', tells: 'Programmatic access to the same risk data for SOAR playbooks.' },
      { source: 'MicrosoftGraphActivityLogs', tells: 'What a suspicious service principal actually called in Graph, for scoping data access.' },
      { source: 'Graph `keyCredentials` with usage `Sign` on SAML service principals', tells: 'Certificate expiry inventory and the active thumbprint.' },
    ],
    misconceptions: [
      { myth: 'A CA policy on a group of service principals protects all of them.', reality: 'Group-based assignment is not enforced for service principals; each must be selected directly.' },
      { myth: 'Workload CA protects managed identities and vendor apps.', reality: 'It covers only single-tenant service principals registered in your tenant.' },
      { myth: 'A Leaked credentials detection can be dismissed if no attacker used it.', reality: 'The credential is valid and public. Rotate it, then dismiss.' },
      { myth: 'Suspicious sign-ins on a workload always mean compromise.', reality: 'Authorised changes such as a region move can trigger it; the change record and credential inventory decide.' },
      { myth: 'Setting notification emails with Graph is enough.', reality: 'Learn advises confirming them in the SAML Certificates section, or emails might not be sent.' },
    ],
    references: [L.wlCa, L.wlCae, L.wlRisk, L.wlidFaq, L.compromisedApp, L.samlCerts, L.samlCertFaq],
  },
  enterpriseScenarios: [
    {
      title: 'Leaked credentials detection on a privileged automation service principal',
      situation:
        'At 11:20 ID Protection raises a High **Leaked credentials** detection on "HR-Sync-Automation", a single-tenant service principal with Graph `User.ReadWrite.All` at a 3,000 person retailer. A second detection, **Suspicious sign-ins**, fired the day before. The owner says the team moved the job from an on-premises server to an Azure Function last week and that "the alerts are just the migration".',
      objective:
        'Reach a defensible verdict, decide whether the migration explains the signals, rotate whatever is exposed, and contain quickly if the identity was used by someone else.',
      planning: {
        scope: 'The service principal and its application object, all their credentials, sign-ins and audit events for 30 days, and any directory changes it made. Out of scope at first: other apps owned by the same team, unless evidence points to a shared source of the leak.',
        stakeholders: [
          'SOC analyst: owns the investigation and the verdict.',
          'App owner team: provides the migration details, the new egress IPs and the credential they use.',
          'Identity engineer: rotates credentials, disables the service principal if needed, updates CA.',
          'Source code owner: removes the secret from the repository history where it was found.',
          'HR systems lead: informed if user records may have been altered.',
        ],
        prerequisites: [
          'Security Operator to confirm compromise or dismiss risk; Application Administrator to rotate or disable.',
          'Service principal sign-in and audit logs in Log Analytics for at least 30 days.',
          'The detection `AdditionalInfo`, which for leaked credentials includes where the credential was found.',
        ],
        pilot: 'Not applicable for a live incident. Rehearse quarterly using the documented simulation (a lab app with a secret committed to a public test repository produces a Leaked credentials detection in about eight hours).',
        rollout: [
          'Triage (0 to 15 minutes): read both detections, their timing and details; identify which credential leaked.',
          'Evidence (15 to 45 minutes): sign-in comparison against the migration, credential and role change review, directory changes made by the app.',
          'Rotate (45 to 60 minutes, regardless of verdict): add a new credential (certificate or federation), update the Function, remove the leaked one.',
          'Verdict and follow-up (60 to 90 minutes): confirm compromise and contain, or dismiss with recorded reasons; add a location or risk CA policy.',
        ],
        rollback: 'If disabling the service principal stops a legitimate business process, re-enable it once the leaked credential is removed and a new credential is in place. Credential rotation itself has no rollback to the leaked value, by design.',
        monitoring: [
          '`AADServicePrincipalSignInLogs | where ServicePrincipalId == "<id>"` for 14 days: only the new Azure Function egress IPs and the new credential type should appear.',
          'Risky workload identities: any new detection on this service principal within 14 days reopens the case.',
          'AuditLogs: any credential added to the app or service principal outside a change ticket alerts the SOC.',
        ],
        risks: [
          { risk: 'Accepting "it is just the migration" for both detections.', mitigation: 'A migration explains new IPs; it never explains a credential found in public. Rotate the leaked credential regardless.' },
          { risk: 'Rotating only the application credential while a second credential sits on the service principal.', mitigation: 'Inventory credentials on both objects through Graph.' },
          { risk: 'Leaving the secret in repository history.', mitigation: 'Remove it from history and treat the repository as exposed even after cleanup.' },
          { risk: 'A location CA policy blocks the new Function because its egress is dynamic.', mitigation: 'Give the Function a static outbound IP (for example a NAT gateway) before adding the location fence, and start in report-only.' },
        ],
      },
      investigation: [
        {
          question: 'Which credential leaked, where, and is it the one the workload uses?',
          check: 'Risk detection details (`AdditionalInfo` includes the source, such as a GitHub URL), and the credential key ID compared with `passwordCredentials` on the application and service principal.',
          interpretation: 'If it is the current production secret, it is a true positive for exposure no matter who used it. If it is an old secret that is still valid, it is equally exposed. Either way it must be removed.',
        },
        {
          question: 'Do the suspicious sign-ins come from the new Function or from somewhere else?',
          check: '`AADServicePrincipalSignInLogs`: IPs, ASN, location and user agent around the Suspicious sign-ins timestamp, compared with the egress IPs the team provides for the Function.',
          interpretation: 'All new sign-ins from Azure IPs matching the Function: the migration explains this detection. Any sign-in from an unrelated hosting provider, residential proxy or another country: someone else is using the credential.',
        },
        {
          question: 'Did the credential type or resource change unexpectedly?',
          check: 'Same logs: `ClientCredentialType` and `ResourceDisplayName` before and after the migration.',
          interpretation: 'The job only ever called Microsoft Graph with a secret. Calls to Azure Resource Manager, Key Vault or Exchange, or a certificate credential nobody configured, are strong compromise indicators.',
        },
        {
          question: 'Were credentials, owners or app roles changed?',
          check: 'AuditLogs for the app and service principal: `Update application - Certificates and secrets management`, `Add owner to service principal`, `Add app role assignment to service principal`, with actors.',
          interpretation: 'Changes matching the migration ticket by the app team: expected. A new credential on the service principal, a new owner or a new role grant by an unknown actor: persistence, treat as compromise.',
        },
        {
          question: 'What did the service principal change in the directory?',
          check: 'AuditLogs where `InitiatedBy.app` is this service principal: user updates, especially to manager, department, `accountEnabled` or authentication methods; MicrosoftGraphActivityLogs for request volume.',
          interpretation: 'Writes in line with the normal HR sync pattern support benign activity. Unusual writes (for example changes to privileged users, or a spike in reads that looks like enumeration) indicate misuse.',
        },
        {
          question: 'Does the app owner recognise every sign-in and change?',
          check: 'Walk the timeline with the owner on a call: deployments, tests, credentials created.',
          interpretation: 'Every item explained with tickets or deployment logs supports a dismiss after rotation. Any unexplained item tips the verdict to compromise.',
        },
      ],
      decision: {
        title: 'Workload Identity Risk Verdict Matrix',
        headers: ['Evidence pattern', 'Verdict', 'Action'],
        rows: [
          ['Leaked credential valid, sign-ins only from the new Function, no unexplained changes', 'True positive for exposure, no misuse found', 'Rotate and remove the leaked credential, then dismiss risk with the evidence recorded; add a risk-based CA block.'],
          ['Suspicious sign-ins match the documented migration IPs, no leak detection', 'False positive (authorised change)', 'Dismiss with the change reference; no credential change needed.'],
          ['Sign-ins from unrelated hosting IPs or new resources, or credential added by unknown actor', 'Compromised', 'Disable service principal, confirm compromised, remove all credentials, review directory changes, rotate any Key Vault secrets it could read.'],
          ['Unexplained role grant or owner added', 'Compromised (persistence)', 'Remove the grant and owner, confirm compromised, review the actor that made the change.'],
          ['Evidence mixed and owner unavailable', 'Unresolved', 'Rotate anyway, add a report-only location policy, keep the case open and recheck in 48 hours.'],
        ],
      },
      successCriteria: [
        'Leaked credential removed within one hour of the detection.',
        'Verdict recorded with sign-in, audit and owner evidence.',
        'If compromised: service principal disabled, every credential replaced, and directory changes it made reviewed and reverted where needed.',
        'A workload CA policy (risk, and location once egress is static) applied to the service principal.',
      ],
    },
    {
      title: 'Introducing workload identity CA and a SAML certificate programme for 60 privileged apps',
      situation:
        'A 4,500 person bank has 60 single-tenant service principals with Graph or Azure privileges and 140 SAML enterprise apps. Last year two SAML certificates expired unnoticed, each causing a half-day outage, and a penetration test showed a stolen service principal secret worked from the tester\'s home connection. The regulator expects documented controls for non-human identities.',
      objective:
        'Every privileged single-tenant service principal is protected by risk-based and, where possible, location-based Conditional Access, and every SAML certificate is inventoried, notified to a team and rolled over before expiry.',
      planning: {
        scope: 'In scope: the 60 privileged single-tenant service principals and the 140 SAML apps. Out of scope: managed identities (covered by access reviews), multitenant vendor apps (covered by consent governance in APP-05 and property lock in APP-06), and non-privileged service principals, which get the risk policy only.',
        stakeholders: [
          'Identity team: policies, inventory scripts and the certificate calendar.',
          'App owners: confirm egress IPs and accept the certificate rollover dates.',
          'Network team: provides static NAT IP ranges for automation.',
          'SOC: monitors report-only results and risk detections.',
          'Risk and compliance: maps controls to regulatory requirements.',
        ],
        prerequisites: [
          'Workload ID Premium purchased.',
          'Inventory of the 60 service principals with owners, hosting location and egress IPs from 30 days of service principal sign-ins.',
          'Named locations for each static egress range.',
          'Graph script listing SAML apps, active certificate thumbprint, expiry and notification addresses.',
          'A shared IAM distribution list for certificate notifications.',
        ],
        pilot: 'Two weeks in report-only for a risk policy covering all 60 service principals and a location policy for 10 with known static egress. Evidence: report-only results showing which sign-ins would be blocked; every would-be block is explained (an unknown IP is either added after owner confirmation or investigated). In parallel, add the distribution list to 20 SAML apps and confirm notifications register in the admin center.',
        rollout: [
          'Phase 1 (weeks 1 to 2): pilot as above; check whether a Microsoft-managed risky workload policy already exists.',
          'Phase 2 (week 3): enable the risk policy (block High and Medium service principal risk) for all 60.',
          'Phase 3 (weeks 4 to 6): location policies in batches of 10, report-only one week each, then on.',
          'Phase 4 (weeks 2 to 8, in parallel): notification list on all 140 SAML apps, confirmed in the admin center; calendar entries 90 days before every expiry; classify apps as metadata-polling or manual.',
          'Phase 5 (ongoing): monthly certificate report and quarterly review of workload CA exclusions.',
        ],
        rollback: 'Each workload policy can be switched to report-only or off within seconds if it blocks a business process; record the reason and the service principal. For SAML, the old certificate stays inactive and available for re-activation until the vendor confirms the new one works.',
        monitoring: [
          '`AADServicePrincipalSignInLogs | where ConditionalAccessStatus == "failure"`: daily review; any block of a known workload is an exception to fix.',
          'Report-only failures during each batch: target zero unexplained before enforcing.',
          'SAML certificates expiring within 90 days without a scheduled rollover: target zero.',
        ],
        risks: [
          { risk: 'Location policy breaks automation hosted on dynamic IPs.', mitigation: 'Only fence workloads with static egress; others get risk policy plus federation (APP-06).' },
          { risk: 'Adding service principals to a group and targeting the group.', mitigation: 'Select service principals directly; group targeting is not enforced.' },
          { risk: 'Notification addresses set by script do not register.', mitigation: 'Open the SAML Certificates section for each app to confirm, as Learn advises.' },
          { risk: 'A vendor cannot handle two certificates and the rollover causes an outage.', mitigation: 'Classify manual apps and schedule coordinated windows with the vendor well before expiry.' },
        ],
      },
      successCriteria: [
        'All 60 privileged service principals covered by an enforced risk policy; those with static egress also by a location policy.',
        'A stolen-secret test from an external network is blocked with `AADSTS53003` for fenced service principals.',
        'Every SAML app has the IAM distribution list as a notification address and a calendar entry before expiry.',
        'Zero SAML certificate expiry outages in the following 12 months.',
      ],
    },
  ],
};

export const THEORY_APPS = {
  'APP-01': APP01,
  'APP-02': APP02,
  'APP-03': APP03,
  'APP-04': APP04,
  'APP-05': APP05,
  'APP-06': APP06,
  'APP-07': APP07,
  'APP-08': APP08,
  'APP-09': APP09,
};
