// Theory & enterprise scenarios: External identities & cross-tenant collaboration (EXT-01 .. EXT-04).
// Grounded in Microsoft Learn: cross-tenant-access-overview, external-collaboration-settings-configure,
// users-restrict-guest-permissions, users-default-permissions, allow-deny-list, one-time-passcode,
// b2b-direct-connect-overview, tenant-restrictions-v2, authentication-conditional-access,
// concept-authentication-strength-external-users, cross-tenant-synchronization-overview,
// multi-tenant-organization-overview, b2b-sponsors, create-access-review, access-reviews-external-users,
// entitlement-management-external-users.

export const LEARN_EXT = {
  ctaOverview: { title: 'Overview: Cross-tenant access with Microsoft Entra External ID', url: 'https://learn.microsoft.com/en-us/entra/external-id/cross-tenant-access-overview' },
  extCollab: { title: 'Configure external collaboration settings for B2B', url: 'https://learn.microsoft.com/en-us/entra/external-id/external-collaboration-settings-configure' },
  restrictGuest: { title: 'Restrict guest access permissions in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity/users/users-restrict-guest-permissions' },
  defaultPerms: { title: 'What are the default user permissions in Microsoft Entra ID?', url: 'https://learn.microsoft.com/en-us/entra/fundamentals/users-default-permissions' },
  allowDeny: { title: 'Allow or block B2B collaboration with organizations', url: 'https://learn.microsoft.com/en-us/entra/external-id/allow-deny-list' },
  otp: { title: 'Email one-time passcode authentication for B2B guest users', url: 'https://learn.microsoft.com/en-us/entra/external-id/one-time-passcode' },
  redemption: { title: 'B2B collaboration invitation redemption', url: 'https://learn.microsoft.com/en-us/entra/external-id/redemption-experience' },
  sponsors: { title: 'Sponsors field for B2B users', url: 'https://learn.microsoft.com/en-us/entra/external-id/b2b-sponsors' },
  directConnect: { title: 'B2B direct connect overview', url: 'https://learn.microsoft.com/en-us/entra/external-id/b2b-direct-connect-overview' },
  trv2: { title: 'Set up tenant restrictions v2', url: 'https://learn.microsoft.com/en-us/entra/external-id/tenant-restrictions-v2' },
  authCa: { title: 'Authentication and Conditional Access for External ID', url: 'https://learn.microsoft.com/en-us/entra/external-id/authentication-conditional-access' },
  authStrengthExt: { title: 'How Conditional Access authentication strengths work for external users', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-authentication-strength-external-users' },
  cts: { title: 'What is cross-tenant synchronization?', url: 'https://learn.microsoft.com/en-us/entra/identity/multi-tenant-organizations/cross-tenant-synchronization-overview' },
  mto: { title: 'What is a multitenant organization in Microsoft Entra ID?', url: 'https://learn.microsoft.com/en-us/entra/identity/multi-tenant-organizations/multi-tenant-organization-overview' },
  createReview: { title: 'Create an access review of groups and applications', url: 'https://learn.microsoft.com/en-us/entra/id-governance/create-access-review' },
  reviewExternal: { title: 'Review and remove external users who no longer have resource access', url: 'https://learn.microsoft.com/en-us/entra/id-governance/access-reviews-external-users' },
  emExternal: { title: 'Govern access for external users in entitlement management', url: 'https://learn.microsoft.com/en-us/entra/id-governance/entitlement-management-external-users' },
};
const LEARN = LEARN_EXT;

export const THEORY_EXTERNAL = {
  // ---------------------------------------------------------------------------
  'EXT-01': {
    theory: {
      summary:
        'External collaboration settings decide **who may bring an outsider into your directory, which outsiders may be brought in, and what that outsider can see once inside**. They are tenant-wide switches that act at three moments: at invitation (who can invite, and the domain allow or block list), at redemption (which identity provider the guest uses), and for the rest of the guest\'s life (the guest access level that limits directory reads). None of them replace Conditional Access, cross-tenant access settings or lifecycle reviews. They shrink the attack surface: fewer people creating guests, fewer domains guests can come from, and less directory data each guest can read. Because they are tenant-wide, every change here is a change for every Team, site and app at once, so the real work is the impact assessment before the switch.',
      concepts: [
        {
          heading: 'What a B2B guest actually is in your directory',
          body: [
            'A B2B collaboration user is a real user object in your tenant that carries no credential of its own. The person authenticates with their home identity provider (another Entra tenant, a Microsoft account, Google, a SAML or WS-Fed partner, or email one-time passcode) and your tenant issues the tokens for your resources. The object has a `userType` (usually `Guest`), a UPN of the form `user_domain.com#EXT#@yourtenant.onmicrosoft.com`, and an `externalUserState` that reads `PendingAcceptance` until the invitation is redeemed. Before redemption the **Identities** property shows your own domain and the inviter is added as the default **Sponsor**.',
            'Redemption follows a fixed order unless you change it on the **Redemption order** tab: Entra account discovery first, then SAML or WS-Fed federation for a matching domain, then Google federation, then an existing Microsoft account, and finally email one-time passcode if nothing else matches. This order matters for security reviews: a partner whose staff have no Entra tenant will usually land on email one-time passcode, which proves only that they control the mailbox.',
          ],
        },
        {
          heading: 'The three guest access levels and what they really expose',
          body: [
            'Guest access is set by `guestUserRoleId` on the authorization policy. **Same as members** (`a0b1b346-4d3e-4e8b-98f8-753987be4970`) gives guests member-level directory reads. **Limited access** (`10dae51f-b6af-4016-8d66-8c2a99b929b3`) is the default. **Restricted access** (`2af84b1e-32c8-42b7-82bc-daa82404023b`) is the most restrictive. Copy the GUID from Learn or Graph, not from memory: a single wrong character makes the update call fail.',
            'The default is often described as "guests can dump the org chart", which overstates it. Under Limited access a guest cannot enumerate the list of all users or groups. They can, however, read the display name, email, UPN, photo and user type of other users they search for, read manager and direct report information, and read properties and membership of non-hidden groups, including groups they are not in. That is enough for targeted reconnaissance once a guest knows one name. Under Restricted access a guest can read only their own profile and the object ID of groups they joined; searches by UPN or object ID for other users fail.',
            'Restricted access is enforced across Graph, PowerShell, the Azure portal, My Apps and the Microsoft 365 group experiences in Outlook, Teams and SharePoint, but it does not stop a guest seeing the members of a Team they belong to inside Teams. Learn lists services that are not yet supported and may misbehave with restricted guests, including Forms, Project Online, Viva Engage and Planner in SharePoint. Test those before you switch.',
          ],
        },
        {
          heading: 'Who can invite, and the side doors that bypass the setting',
          body: [
            'The **Guest invite settings** map to `allowInvitesFrom` with four values: `everyone` (the default outside US Government), `adminsGuestInvitersAndAllMembers`, `adminsAndGuestInviters` and `none`. With `adminsAndGuestInviters`, only Global Administrator, User Administrator and **Guest Inviter** holders can invite. Guest Inviter is a narrow role: it can invite guests and read a small set of user properties, nothing else.',
            'Inviting is not the only way a guest object is created. Microsoft 365 group and Teams guest settings, SharePoint and OneDrive sharing, and entitlement management all create guests through the same B2B invitation service, so the domain allow or block list still applies to them, but each has its own on or off switch. Cross-tenant synchronization creates B2B users through provisioning rather than invitation (EXT-03). When you restrict invitations, inventory these paths too, or the business will route around the restriction.',
          ],
          bullets: [
            '**Guests inviting guests:** only possible with `everyone`. Turn this off before anything else, because it lets an outsider extend your directory without any employee involved.',
            '**Sponsors:** the inviter becomes the sponsor unless another person or group is named (up to five on invite). Guests created by SharePoint sharing currently get no sponsor, which is a known gap for lifecycle work (EXT-04).',
          ],
        },
        {
          heading: 'Domain allow and block lists: when they are checked and what they do not touch',
          body: [
            'Collaboration restrictions are one policy per tenant: either an allow list or a block list, never both, and switching type discards the old list. The whole policy is limited to 25 KB of text, roughly 1,600 domains of average length. The list is checked **at invitation time** together with cross-tenant access settings. It does not affect guests who already redeemed. A pending invitation for a newly blocked domain fails when the person tries to redeem it.',
            'The Entra list works independently from the SharePoint and OneDrive domain restriction list. If you want file sharing restricted by domain as well, configure both, and keep them consistent so users do not get one answer from Teams and another from SharePoint. The domain list is also the wrong tool for Entra-to-Entra partners whose staff use several email domains: cross-tenant access settings target the partner\'s **tenant ID** and are evaluated at every sign-in (EXT-02).',
          ],
        },
        {
          heading: 'Email one-time passcode guests and the limits of Conditional Access',
          body: [
            'Email one-time passcode is on by default for new tenants. Each passcode is valid for 30 minutes and the session lasts 24 hours, after which the guest gets a new code. Turning the feature off later stops existing OTP guests from signing in until you reset their redemption status, so do not toggle it casually.',
            'OTP proves mailbox control, which is a single factor. Pair it with a Conditional Access policy that requires MFA for guests. Authentication strength policies cannot currently be applied to email OTP, SAML/WS-Fed or Google federated guests: for them only the plain **Require MFA** grant works, and they register MFA in your tenant. Plan high-assurance resources around that limit rather than discovering it in production.',
          ],
        },
        {
          heading: 'How these settings interact with the rest of the external stack',
          body: [
            'Think of the layers in order. External collaboration settings decide whether a guest object can be created and what it can read. Cross-tenant access settings (EXT-02) decide whether users from a given Entra tenant can sign in to your apps and whether you trust their MFA and device claims. Conditional Access decides what each sign-in must prove. Lifecycle controls (EXT-04, GOV-02, GOV-03) decide how long the guest stays. A gap in any layer is not fixed by tightening another: a perfect allow list does nothing about the 3,000 guests already inside.',
          ],
        },
      ],
      keyFacts: {
        title: 'External Collaboration Facts',
        headers: ['Setting or fact', 'Value', 'Why it matters'],
        rows: [
          ['Restricted guest role GUID', '`2af84b1e-32c8-42b7-82bc-daa82404023b`', 'A one-character typo makes `Update-MgPolicyAuthorizationPolicy` fail'],
          ['Default guest role GUID', '`10dae51f-b6af-4016-8d66-8c2a99b929b3`', 'Use it as the rollback value'],
          ['Default `allowInvitesFrom`', '`everyone` (outside US Government)', 'Out of the box, guests can invite guests'],
          ['Allow or block list size', '25 KB policy, about 1,600 domains', 'Large partner ecosystems need cross-tenant settings instead'],
          ['Allow or block list scope', 'Checked at invitation; existing redeemed guests unaffected', 'Tightening the list is not a cleanup'],
          ['Email OTP code and session', 'Code valid 30 minutes; session 24 hours', 'Explains repeated code prompts for OTP guests'],
          ['Sponsors on invite', 'Up to five; inviter is default', 'SharePoint-created guests get none today'],
        ],
      },
      licensing: [
        'Guest access level, invite settings and domain allow or block lists are tenant settings; the Learn pages for them state role requirements rather than a premium licence requirement.',
        'Conditional Access for guests needs **Entra ID P1**. Governance of guests (access reviews, entitlement management) is billed on the External ID monthly active user model and needs an Azure subscription linked for guest billing.',
        'Learn names Global Administrator or **External Identity Provider Administrator** as portal roles that can update external collaboration settings; with Graph, `Policy.ReadWrite.Authorization` covers the authorization policy. **Guest Inviter** is the least privilege for people who only invite. **Authentication Policy Administrator** manages email one-time passcode.',
      ],
      signals: [
        { source: 'AuditLogs: `Invite external user`, `Redeem external user invite`', tells: 'Who invited whom, from which domain, and whether redemption completed. Group by inviter to find the real invitation population before restricting it.' },
        { source: 'AuditLogs: `Update authorization policy`', tells: 'Who changed the guest access level or invite setting, with old and new values in the modified properties.' },
        { source: 'SigninLogs filtered on `UserType == "Guest"`', tells: 'Which guests actually sign in, to which apps, from which home tenant (`HomeTenantId`) and with which identity provider.' },
        { source: 'Microsoft Graph activity logs (`MicrosoftGraphActivityLogs`), if enabled', tells: 'Directory read patterns from a guest account, for example a burst of `/users` requests that suggests reconnaissance.' },
        { source: 'Users list filtered by `externalUserState`', tells: 'Pending invitations that were never redeemed and are still redeemable.' },
      ],
      misconceptions: [
        { myth: 'With the default setting, any guest can enumerate every employee.', reality: 'Default guests cannot list all users or groups. They can look up individuals they already know about and read non-hidden group membership, which is still worth closing with Restricted access.' },
        { myth: 'Adding a domain to the block list removes guests from that domain.', reality: 'The list is checked only when an invitation is created or redeemed. Existing redeemed guests stay until you review or remove them (EXT-04).' },
        { myth: 'Restricting invites to Guest Inviters stops all new guests.', reality: 'Microsoft 365 group, Teams and SharePoint sharing can still create guests if their own settings allow it. Inventory every path.' },
        { myth: 'An authentication strength policy will force phishing-resistant MFA on all guests.', reality: 'Authentication strength applies only to guests who authenticate with Entra ID. Email OTP, SAML/WS-Fed and Google guests can only be held to Require MFA.' },
      ],
      references: [LEARN.extCollab, LEARN.restrictGuest, LEARN.defaultPerms, LEARN.allowDeny, LEARN.otp, LEARN.redemption, LEARN.sponsors],
    },
    enterpriseScenarios: [
      {
        title: 'Moving a 4,000-person professional services firm from open invitations to governed guest access',
        situation:
          'A consulting firm has run with the defaults for six years: anyone can invite, guests can invite guests, Limited guest access, no domain list. There are about 7,500 guest objects. An internal audit found that a former subcontractor\'s guest account could still look up partner names and group memberships. The CISO wants Restricted guest access, invitations limited to trained staff, and a block list for consumer and disposable mail domains, without breaking client delivery.',
        objective:
          'Restricted guest access and `adminsAndGuestInviters` live within six weeks, with every legitimate invitation path still working through a governed route and no client project blocked for more than one business day.',
        planning: {
          scope: 'In scope: authorization policy (guest role, invite setting, guests-can-invite), collaboration restrictions, and the Guest Inviter delegation model. Out of scope for this change: cleanup of existing guests (EXT-04, runs after), cross-tenant access defaults (EXT-02) and SharePoint sharing levels, which are owned by the collaboration team and changed in a separate window so each change can be rolled back on its own.',
          stakeholders: [
            'CISO: approves the target state and accepts the residual risk of the chosen block list.',
            'Collaboration and Teams service owner: confirms which Microsoft 365 services guests use, especially Forms, Planner and Viva Engage.',
            'Practice leads (top 20 inviters from the audit data): nominate who in each practice becomes a Guest Inviter.',
            'Service desk: handles "sharing failed" calls during the first two weeks with a scripted answer and a fast path to the request form.',
            'Identity engineering: makes the change, owns rollback, and builds the monitoring queries.',
          ],
          prerequisites: [
            '90 days of AuditLogs in Log Analytics so the inviter population and invitation paths can be measured.',
            'A role-assignable group (for example `SG-Role-GuestInviters`) with the Guest Inviter role assigned, ideally fed by an access package with approval and expiry (GOV-02).',
            'A tested list of the Microsoft 365 apps that guests use, with the Learn list of services not yet supported under Restricted access checked against it.',
            'Current `Get-MgPolicyAuthorizationPolicy` output saved, so rollback values are on record.',
          ],
          pilot: 'Guest access level and invite settings are tenant-wide, so there is no per-user pilot. Instead run a two-week evidence phase: export every invitation in the last 90 days grouped by inviter and path, and stand up a test tenant with Restricted access where the collaboration team runs each guest scenario (Teams chat, channel files, Planner, Forms, SharePoint site) with a test guest. Record which ones break and decide a workaround before production.',
          rollout: [
            'Week 1 to 2: evidence phase as above; publish the list of approved invitation routes.',
            'Week 3: create the Guest Inviter group and access package; enrol nominated inviters; communicate the date.',
            'Week 4: set guests-can-invite to off and add the block list (consumer and disposable domains only, agreed with practice leads).',
            'Week 5: switch `allowInvitesFrom` to `adminsAndGuestInviters`.',
            'Week 6: switch `guestUserRoleId` to `2af84b1e-32c8-42b7-82bc-daa82404023b`, after the test tenant results are signed off.',
          ],
          rollback: 'Each switch is a single `Update-MgPolicyAuthorizationPolicy` call that takes effect within minutes: restore `guestUserRoleId` to `10dae51f-b6af-4016-8d66-8c2a99b929b3` or `allowInvitesFrom` to the saved value. The block list can be deleted from the portal. Because each change ships in its own week, a rollback undoes one decision only.',
          monitoring: [
            'Daily for two weeks after each switch: count of failed `Invite external user` events by inviter. More than 10 failures from one practice in a day triggers a call to that practice lead.',
            'Weekly: invitations by path (direct, Teams, SharePoint, entitlement management) to confirm the governed routes are being used.',
            'Service desk ticket tag "guest-access" trending; more than 15 a day for three days triggers a review of the communication.',
          ],
          risks: [
            { risk: 'Restricted access breaks a guest experience the firm relies on (for example Forms or Viva Engage).', mitigation: 'Test tenant run in the evidence phase; switch the guest role last and on its own.' },
            { risk: 'Staff switch to personal file sharing to avoid the new process.', mitigation: 'Approved routes published first, Guest Inviter access granted through a quick self-service package before the restriction lands.' },
            { risk: 'Copying the restricted GUID wrong in automation.', mitigation: 'Use the GUID from the authorizationPolicy Graph reference and read the policy back after the update.' },
            { risk: 'Assuming the block list cleans up existing consumer-domain guests.', mitigation: 'Schedule the EXT-04 review of existing guests by domain immediately after.' },
          ],
        },
        successCriteria: [
          '`guestUserRoleId` reads `2af84b1e-32c8-42b7-82bc-daa82404023b` and `allowInvitesFrom` reads `adminsAndGuestInviters`.',
          'No guest-initiated invitations in AuditLogs after week 4.',
          'Fewer than 5 percent of invitation attempts fail after week 6, and every failure has a documented route.',
          'Zero client projects blocked for more than one business day, confirmed by practice leads.',
        ],
      },
      {
        title: 'Investigation: a guest account made hundreds of directory lookups. Reconnaissance or a legitimate app?',
        situation:
          'A detection fires: a guest from a partner domain made about 600 Graph user lookups in 40 minutes. The partner runs a project management integration for one client team. The tenant is still on Limited guest access. The SOC must decide whether this is a malicious insider at the partner, a compromised partner account, or the integration doing its job.',
        objective:
          'A defensible verdict within two hours, containment if malicious, and a root-cause fix whichever way the verdict goes.',
        planning: {
          scope: 'One guest account and any other guest from the same home tenant. The partner tenant itself is outside your control, so evidence about their side comes from the partner\'s security contact.',
          stakeholders: [
            'SOC analyst: owns the investigation and verdict.',
            'Client team owner who sponsored the guest: explains what the integration should do.',
            'Partner security contact: confirms whether the account and app are theirs and behaving as expected.',
            'Identity engineering: applies containment and the guest access level fix.',
          ],
          prerequisites: [
            'Sign-in logs, AuditLogs and, if enabled, Microsoft Graph activity logs in Log Analytics.',
            'User Administrator or equivalent to block sign-in for the guest if needed.',
            'The partner security contact recorded before an incident, not looked up during one.',
          ],
          pilot: 'Not applicable for a live investigation. Rehearse it once with a test guest and a script that lists users, to confirm which logs capture the activity in this tenant.',
          rollout: [
            'Triage (0 to 20 minutes): identify the guest, sponsor, home tenant and the app that made the calls.',
            'Evidence (20 to 90 minutes): sign-in and Graph activity review, comparison with the guest\'s history.',
            'Verification (parallel): sponsor and partner contact confirm the integration\'s expected behaviour.',
            'Verdict and action (90 to 120 minutes).',
          ],
          rollback: 'If the guest was blocked and the verdict is benign, unblock sign-in (`accountEnabled = true`). Blocking a guest does not delete group memberships, so access returns as it was.',
          monitoring: [
            'For 14 days: Graph request volume per guest account; alert on more than 200 user-object reads per hour from any guest.',
            'After the fix: confirm the same pattern now returns errors for guests (Restricted access) rather than data.',
          ],
          risks: [
            { risk: 'Treating any bulk read as malicious and breaking a sanctioned integration.', mitigation: 'Identify the client app ID and confirm it with the sponsor before blocking, unless other evidence points to compromise.' },
            { risk: 'Treating it as benign because "it is the partner\'s app" when the partner account is compromised.', mitigation: 'Check the guest\'s sign-in properties against its own history, and ask the partner to check risk on their side, because the home tenant holds the user\'s risk data.' },
            { risk: 'Fixing the account but not the cause.', mitigation: 'Whatever the verdict, move to Restricted access (scenario 1) so the data is not readable by any guest.' },
          ],
        },
        investigation: [
          {
            question: 'Which identity and which app made the calls?',
            check: 'Graph activity logs (`MicrosoftGraphActivityLogs`) for the guest\'s object ID: `AppId`, request URIs, IP. Match the AppId to a service principal in your tenant.',
            interpretation: 'A known third-party integration app consented in your tenant points to automation. A first-party client such as Graph Explorer or a PowerShell client ID, run interactively by a guest, points to a person exploring your directory.',
          },
          {
            question: 'Is the request pattern consistent with what the integration needs?',
            check: 'Ask the sponsor what the integration reads. Compare with the URIs: lookups of named project members versus sequential reads of many unrelated users.',
            interpretation: 'Reads of the 20 project members are expected. Reads of hundreds of users outside the project, executives, or `/groups/{id}/members` across many groups are reconnaissance.',
          },
          {
            question: 'Does the sign-in look like the guest\'s normal pattern?',
            check: 'SigninLogs and AADNonInteractiveUserSignInLogs for the guest: IP, ASN, user agent, home tenant, and the client app compared with the previous 30 days.',
            interpretation: 'Same egress and client as always fits the integration. A new ASN, a scripting user agent and a first sign-in from a new client are signs of a different actor using the account.',
          },
          {
            question: 'What is the guest\'s risk at home?',
            check: 'Ask the partner security contact to check the user in their ID Protection and sign-in logs. Your tenant does not hold the home-tenant risk score.',
            interpretation: 'Risk or a recent password reset at home supports compromise. A clean record plus a matching app supports benign automation.',
          },
          {
            question: 'Did the guest do anything beyond reading?',
            check: 'AuditLogs where the initiator is the guest: invitations, group changes, app consents, and SharePoint audit for downloads.',
            interpretation: 'Any write, invitation or mass download moves the verdict to malicious or compromised regardless of the app story.',
          },
          {
            question: 'Are other guests from the same home tenant doing the same?',
            check: 'Group Graph activity and sign-ins by `HomeTenantId` for the last 7 days.',
            interpretation: 'Several accounts doing the same reads suggests a partner-side tool (benign) or a partner-side compromise; the partner\'s answer decides which.',
          },
        ],
        decision: {
          title: 'Verdict Matrix',
          headers: ['Evidence pattern', 'Verdict', 'Action'],
          rows: [
            ['Known integration app, reads match project members, normal sign-in, partner confirms', 'Benign', 'Close; move tenant to Restricted access; give the integration an app identity with least-privilege permissions instead of a guest user.'],
            ['Known app but reads far beyond the project', 'Misconfigured integration', 'Ask the partner to scope it; restrict the guest; reduce app permissions.'],
            ['Interactive first-party client, new IP or user agent, reads across executives or many groups', 'Malicious or compromised', 'Block sign-in for the guest, revoke sessions, remove from groups, notify partner, check other guests from that tenant.'],
            ['Any invitations, consents or mass downloads by the guest', 'Compromised', 'Contain as above, then a full data-access review with the sponsor.'],
          ],
        },
        successCriteria: [
          'Verdict recorded with app ID, request pattern and sign-in comparison within two hours.',
          'Partner confirmation obtained in writing for a benign verdict.',
          'Restricted guest access in place within 30 days whatever the verdict.',
          'A standing alert exists for bulk directory reads by guests.',
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  'EXT-02': {
    theory: {
      summary:
        'Cross-tenant access settings answer three separate questions. **Inbound**: may accounts from another Entra tenant use my apps, and do I trust their MFA and device claims? **Outbound**: may my accounts use another tenant\'s apps? **Tenant restrictions**: may anyone on my devices or network use an account issued by another tenant at all? Inbound and outbound are evaluated on both sides of every cross-tenant sign-in, so access works only when the user\'s home tenant allows outbound and the resource tenant allows inbound. B2B collaboration (a guest object in the resource tenant) is allowed by default; B2B direct connect (no guest object, Teams shared channels only) is blocked by default and needs a mutual opt-in. Tenant restrictions v2 are independent of both and are enforced only where something signals the policy on the request.',
      concepts: [
        {
          heading: 'Inbound, outbound and tenant restrictions are three different controls',
          body: [
            'Learn puts it simply: inbound settings control **external** accounts using your **internal** apps, outbound settings control **internal** accounts using **external** apps, and tenant restrictions control **external** accounts using **external** apps. The first two follow the account; the third follows the device or network. That is why tenant restrictions can stop an employee signing in to a personal tenant from a corporate laptop, which no inbound or outbound setting can see.',
            'For a B2B or direct connect sign-in, both tenants evaluate their own settings. Contoso can allow inbound access from Fabrikam, but if Fabrikam blocks outbound to Contoso the sign-in fails. When troubleshooting, always ask "whose settings blocked this?" before changing your own.',
          ],
        },
        {
          heading: 'Default settings versus organisational settings',
          body: [
            'Default settings apply to every external Entra tenant that you have not added. Out of the box, B2B collaboration is allowed both ways for all users and apps, B2B direct connect is blocked both ways, no MFA or device claims are trusted, and no organisations are listed. Organisational settings for a specific tenant take precedence over the defaults for that tenant, and there is no limit on the number of organisations you can add.',
            'A common enterprise pattern is to tighten the defaults (for example block inbound B2B collaboration from unknown tenants, or block all direct connect) and then open specific partners by tenant ID. Users, groups and applications in one direction must be consistent: you cannot block all external users inbound and still allow some apps, and if you allow outbound for any users you must allow at least one external app. To target specific users or groups in a partner tenant you need their object IDs from the partner.',
          ],
          bullets: [
            '**Change safety:** Learn warns that blocking in defaults can cut off business-critical access. Sign-in logs in the portal may only go back 30 days, so inventory with the cross-tenant access activity workbook or exported logs first.',
            '**App IDs to keep allowed if you block apps by default:** `00000012-0000-0000-c000-000000000000` (Microsoft Rights Management, needed to read OME encrypted mail), `0000000c-0000-0000-c000-000000000000` (Microsoft App Access Panel, for MFA registration) and `d52792f4-ba38-424d-8140-ada5b883f293` (Terms of Use).',
            '**Audit:** every change lands in AuditLogs under category `CrossTenantAccessSettings`, and changes can be protected with Conditional Access protected actions.',
          ],
        },
        {
          heading: 'Trust settings: what trusting MFA and devices actually changes',
          body: [
            'Trust settings are inbound only. Trusting MFA does not exempt anyone from your Conditional Access: your policies still apply, but an MFA claim from the user\'s home tenant satisfies them, so the user is not asked to register and perform MFA again in your tenant. Without trust, guests register MFA in your tenant, which means a second set of methods that you, not the partner, must help them recover. Device trust works the same way for compliant and hybrid joined claims, and should only be turned on for tenants whose device management you would accept as your own.',
            'Authentication strength interacts with trust. With MFA trust on, only methods completed in the home tenant count, and the home tenant can satisfy phishing-resistant strength with FIDO2, Windows Hello for Business or certificate-based authentication. With trust off, the guest completes MFA in your tenant, where only SMS, voice, Authenticator push and software OATH are available to external users, so a phishing-resistant strength cannot be met. Authentication strength does not apply to email OTP, SAML/WS-Fed or Google guests at all.',
            'One trap from Learn: if you trust external MFA, exclude external users from the ID Protection MFA registration policy, otherwise they cannot satisfy both requirements.',
          ],
        },
        {
          heading: 'B2B direct connect: a mutual trust with no guest object',
          body: [
            'B2B direct connect lets users from two organisations work together in **Teams shared channels** using their home credentials, without a guest object in either directory. It requires both tenants to allow it, inbound and outbound, for the relevant users and apps; Microsoft has stated there is no plan to extend it beyond Teams shared channels. Entra ID P1 is needed in both tenants, and it is not supported across Microsoft clouds.',
            'If your Conditional Access requires MFA for these users, you **must** trust MFA from the partner, because there is no guest object to register methods against. Tokens issued for direct connect are valid for one hour. Because there is no directory object, these users do not appear in your user list. Look for them in sign-in logs (both tenants log them with cross-tenant access type B2B direct connect), in Teams admin center shared channel reports, and in access reviews of the Team that hosts the shared channel (single-stage reviews of selected Teams, not the all-groups guest review).',
            'Enabling outbound direct connect has a privacy effect: users in the partner tenant can search for your users by full email address and see limited data such as first and last name.',
          ],
        },
        {
          heading: 'Tenant restrictions v2: authentication plane and data plane',
          body: [
            'Tenant restrictions v2 (TRv2) is a cloud policy in your cross-tenant access settings plus a signal that tells Entra which policy to enforce. The signal is the `sec-Restrict-Tenant-Access-Policy: <tenantId>:<policyId>` header, injected by a corporate proxy, by Global Secure Access (universal tenant restrictions) or by Windows itself when configured through Group Policy or device management. Without the signal on a request, nothing is enforced.',
            '**Authentication plane** protection blocks sign-ins with external accounts to external tenants and is available through all three methods. **Data plane** protection blocks use of tokens or anonymous links (anonymous Teams meeting join, anyone-links in SharePoint, Forms) and needs the Windows client-side signal for SharePoint, Exchange and Graph; Global Secure Access gives data plane protection for Graph only, and proxy injection gives authentication plane only. Chrome, Firefox and .NET tools like PowerShell are not covered by the Windows signal, so Learn suggests App Control for Business or Windows Firewall to block them from Microsoft endpoints.',
            'Default TRv2 settings cannot be scoped to individual users or groups; partner policies can be scoped to users, groups and apps, but not per-user for Microsoft accounts. Blocked sign-ins return `AADSTS5000211` and Windows logs TRv2 events under `Microsoft > Windows > TenantRestrictions > Operational`.',
          ],
        },
        {
          heading: 'Putting the pieces together for one partner',
          body: [
            'A well-governed partner relationship usually combines: an organisational setting for the partner tenant (inbound B2B collaboration scoped to the groups and apps they need, MFA trust on, device trust only if justified), outbound settings that let your staff into their tenant if they host anything, a TRv2 partner entry allowing your users\' external accounts in that tenant if needed, Conditional Access for guests that requires MFA or a strength, and lifecycle controls for the guests that result (EXT-04). Document the partner\'s tenant ID and the partner admin contact next to the setting, because every troubleshooting call starts with "what did they change?".',
          ],
        },
      ],
      keyFacts: {
        title: 'Cross-Tenant Access Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Default B2B collaboration', 'Allowed inbound and outbound for all', 'Every Entra tenant can be a guest source until you change it'],
          ['Default B2B direct connect', 'Blocked inbound and outbound', 'Shared channels need a deliberate, mutual opt-in'],
          ['Licence for trust settings or scoping', 'Entra ID P1 in the tenant you configure; P1 in both for direct connect', 'Free tenants cannot scope or trust'],
          ['Least privilege role', 'Security Administrator', 'Protect changes with protected actions'],
          ['Direct connect token lifetime', '1 hour', 'Removal from a shared channel takes effect quickly'],
          ['TRv2 header', '`sec-Restrict-Tenant-Access-Policy: <tenantId>:<policyId>`', 'No header, no enforcement'],
          ['TRv2 block error', '`AADSTS5000211`', 'Distinguishes TRv2 from inbound or CA blocks'],
          ['Organisations you can add', 'No limit', 'Prefer explicit partners over loose defaults'],
        ],
      },
      licensing: [
        '**Entra ID P1** in the tenant you configure for trust settings, redemption order and scoping to users, groups or apps. **P1 in both tenants** for B2B direct connect. TRv2 requires P1 or P2.',
        'Universal tenant restrictions use **Global Secure Access** and its licensing.',
        '**Security Administrator** is the least privileged built-in role for cross-tenant access settings and TRv2; custom roles are supported.',
      ],
      signals: [
        { source: 'SigninLogs: `CrossTenantAccessType`, `HomeTenantId`, `ResourceTenantId`', tells: 'Whether a sign-in was B2B collaboration or direct connect, and in which direction. Logged in both tenants.' },
        { source: 'SigninLogs error codes', tells: '`AADSTS5000211` for TRv2 blocks; Conditional Access failures show the policy; cross-tenant access blocks show which tenant\'s policy refused.' },
        { source: 'AuditLogs category `CrossTenantAccessSettings`', tells: 'Every create, update and delete of default, partner and TRv2 policies, with the actor.' },
        { source: 'Cross-tenant access activity workbook', tells: 'Inbound and outbound sign-in volume per external tenant, the inventory you need before tightening defaults.' },
        { source: 'Teams admin center shared channel reports and Teams audit events', tells: 'Which direct connect users are in which shared channels; membership events appear only in the hosting tenant.' },
        { source: 'Windows Event Viewer `TenantRestrictions/Operational`', tells: 'Whether a device is applying the TRv2 policy and which requests it blocked.' },
      ],
      misconceptions: [
        { myth: 'Trusting a partner\'s MFA means my Conditional Access no longer applies to their users.', reality: 'Your policies still apply. Trust only lets their home-tenant MFA claim satisfy them.' },
        { myth: 'Allowing inbound direct connect for a partner is enough to share a channel with them.', reality: 'The partner must also allow outbound direct connect to you. Both sides must agree.' },
        { myth: 'Turning on a TRv2 policy blocks personal tenants everywhere.', reality: 'TRv2 is enforced only on requests that carry the signal, from your proxy, Global Secure Access or configured Windows devices.' },
        { myth: 'Require MFA for guests forces strong MFA.', reality: 'With MFA trust on, a partner\'s SMS satisfies Require MFA. Use an authentication strength for Entra guests when the method matters.' },
        { myth: 'Shared channel users show up as guests, so the guest review covers them.', reality: 'Direct connect users have no object in your directory. Review the Team that hosts the channel, and read sign-in logs.' },
      ],
      references: [LEARN.ctaOverview, LEARN.directConnect, LEARN.trv2, LEARN.authCa, LEARN.authStrengthExt],
    },
    enterpriseScenarios: [
      {
        title: 'Tightening inbound defaults to named partners and rolling out TRv2 at a 6,000-user financial services firm',
        situation:
          'Regulators asked how the firm controls which external organisations can access client data and how it prevents staff moving data to personal tenants. Today the defaults allow inbound B2B collaboration from any Entra tenant and nothing stops an employee signing in to an outside tenant from a corporate laptop. There are about 140 external tenants with guest sign-ins in the last 90 days.',
        objective:
          'Inbound B2B collaboration allowed only from approved partner tenants, MFA trust only for partners who meet the bar, and TRv2 blocking unknown tenants on all managed Windows devices, with no approved partner losing access.',
        planning: {
          scope: 'In scope: default inbound B2B collaboration, organisational settings for approved partners, TRv2 default and partner policies, Windows TRv2 signalling via Group Policy or device management. Out of scope: B2B direct connect (stays blocked), non-Entra guests (governed by EXT-01 and EXT-04), and macOS and mobile, which will follow with Global Secure Access in a later phase.',
          stakeholders: [
            'Third-party risk team: owns the approved partner list and the criteria for MFA trust.',
            'Business relationship owners for each partner: confirm who needs access and to what.',
            'Endpoint team: deploys the TRv2 device configuration in rings.',
            'Security operations: monitors `AADSTS5000211` and inbound blocks after each phase.',
            'Partner IT contacts: provide object IDs if access is scoped to their groups, and confirm their outbound settings.',
          ],
          prerequisites: [
            '90 days of SigninLogs exported, plus the cross-tenant access activity workbook, to list every external tenant with inbound sign-ins and every external tenant your users sign in to.',
            'Approved partner list with tenant IDs, signed off by third-party risk.',
            'Security Administrator access protected by a Conditional Access protected action.',
            'TRv2 default policy created, tenant ID and policy ID recorded for the device configuration.',
            'A pilot ring of 50 IT and security staff devices.',
          ],
          pilot: 'TRv2 can be piloted by device, unlike the inbound defaults. Enforce TRv2 on the 50-device pilot ring for two weeks with the default set to block external accounts and external apps, partner policies for the approved tenants, and Microsoft Learn allowed for Microsoft accounts. Collect TenantRestrictions event logs and every `AADSTS5000211` sign-in, and classify each block as intended or business-needed. For the inbound change, the pilot is the inventory: every one of the 140 tenants is classified as approved, retire, or unknown before the default changes.',
          rollout: [
            'Phase 1: create organisational settings for every approved partner (inbound B2B collaboration allowed, scoped where the partner supplied group IDs; MFA trust where criteria met).',
            'Phase 2: two weeks later, change the default inbound B2B collaboration to block. Unknown tenants lose access; their sponsors are told in advance.',
            'Phase 3: TRv2 pilot ring (50 devices) for two weeks.',
            'Phase 4: TRv2 to 20 percent of devices, then 100 percent over three weeks.',
            'Phase 5: block Chrome, Firefox and PowerShell from Microsoft endpoints with App Control or firewall rules where TRv2 cannot signal.',
          ],
          rollback: 'Inbound defaults: set default inbound B2B collaboration back to allow in the portal or by Graph; effective within minutes for new sign-ins. A single partner: edit or delete its organisational setting. TRv2: remove the device configuration from the affected ring (takes effect at the next policy refresh) or set the TRv2 default to allow, which stops enforcement for all devices at once.',
          monitoring: [
            'Daily during phases 2 to 4: inbound sign-in failures caused by cross-tenant access policy, grouped by home tenant. Any approved partner appearing triggers an immediate fix of its organisational setting.',
            'Daily: count of `AADSTS5000211` by user and target tenant. A single user with many blocks to one tenant either needs a partner entry or a conversation with their manager.',
            'Weekly: AuditLogs `CrossTenantAccessSettings` changes, reviewed by the third-party risk team.',
          ],
          risks: [
            { risk: 'An approved partner uses several Entra tenants and only one was added.', mitigation: 'Build the list from sign-in log `HomeTenantId` values, not from domain names.' },
            { risk: 'Blocking all apps for a partner breaks reading encrypted mail.', mitigation: 'Keep the Rights Management app ID `00000012-0000-0000-c000-000000000000` allowed in any app-scoped policy.' },
            { risk: 'Staff bypass TRv2 using a browser it does not cover.', mitigation: 'Phase 5 controls for Chrome, Firefox and .NET clients.' },
            { risk: 'MFA trust granted to a partner with weak MFA.', mitigation: 'For sensitive apps require an authentication strength; with trust on, it must be met by methods completed in the home tenant.' },
          ],
        },
        successCriteria: [
          'Inbound B2B collaboration default set to block, with every remaining external tenant explicitly listed and owned.',
          'Zero approved partners blocked for more than four business hours during the change.',
          'TRv2 enforced on at least 98 percent of managed Windows devices, verified from device configuration reports.',
          'A regulator-ready document listing each partner tenant, its scope, its trust settings and its owner.',
        ],
      },
      {
        title: 'Investigation: partner staff suddenly blocked or prompted again after a cross-tenant change. Is it us or them?',
        situation:
          'Monday morning, 30 users from a key partner report they cannot open a shared SharePoint site; others from the same partner are asked to register MFA in your tenant again. Over the weekend your team tightened defaults, and the partner\'s IT team says they "changed nothing". Business pressure is high to "just open it back up".',
        objective:
          'Find the exact control that is failing (your inbound, their outbound, trust settings, Conditional Access, or TRv2 on their side) and fix the right one, without widening defaults for everyone.',
        planning: {
          scope: 'Sign-ins from the partner\'s tenant to your tenant in the last 72 hours. Their tenant\'s configuration is out of your control; evidence about it comes from their sign-in logs and their admin.',
          stakeholders: [
            'Identity engineer on call: owns the diagnosis and any change on your side.',
            'Partner IT admin: checks their outbound and TRv2 settings and their sign-in logs.',
            'Relationship owner: communicates with affected partner staff.',
            'Change manager: approves an emergency change if an organisational setting must be edited.',
          ],
          prerequisites: [
            'Reports Reader or Security Reader to read sign-in logs; Security Administrator to change settings.',
            'The weekend change record with before and after values.',
            'Partner tenant ID and admin contact.',
          ],
          pilot: 'Not applicable. After the fix, test with one affected partner user before telling everyone.',
          rollout: [
            'Collect three failing sign-ins and three successful ones from the partner (0 to 20 minutes).',
            'Classify each failure by error and by which tenant\'s policy refused (20 to 45 minutes).',
            'Fix the specific control with an emergency change (45 to 75 minutes).',
            'Validate with one user, then communicate.',
          ],
          rollback: 'If an organisational setting was edited and makes things worse, restore it from the audit log values recorded in `CrossTenantAccessSettings` events. Do not change defaults as a shortcut.',
          monitoring: [
            'For 7 days: failed sign-ins with this partner\'s `HomeTenantId`, broken down by error code. Target zero cross-tenant policy failures.',
            'MFA registration events in your tenant for this partner\'s users; any spike means trust settings are still wrong.',
          ],
          risks: [
            { risk: 'Fixing by reopening the default for all tenants.', mitigation: 'Only the partner\'s organisational setting is changed.' },
            { risk: 'Spending hours on your side when the block is in their tenant.', mitigation: 'Check the error and which tenant logged the failure first.' },
            { risk: 'Partner users registering methods in your tenant that you then have to support.', mitigation: 'Restore MFA trust for the partner quickly if it was lost.' },
          ],
        },
        investigation: [
          {
            question: 'Is the partner listed in organisational settings, or is it now falling under the new default?',
            check: 'Cross-tenant access settings → Organizational settings; search by the `HomeTenantId` seen in the failing sign-ins.',
            interpretation: 'If the partner is missing, the weekend default change is the cause. If it is listed, the defaults are irrelevant for them and the cause is elsewhere.',
          },
          {
            question: 'Does the partner use more than one tenant?',
            check: 'Compare `HomeTenantId` across the failing and the working users from the same partner domain.',
            interpretation: 'Working users from tenant A and failing users from tenant B means only A was added. Add B with the same settings.',
          },
          {
            question: 'Which tenant refused the sign-in?',
            check: 'Your sign-in log entry for the failure: error code and the cross-tenant access details. Ask the partner to look for the same correlation ID in their logs.',
            interpretation: 'A failure logged in your tenant citing inbound policy is yours to fix. A failure only in their tenant, or citing outbound policy, is theirs. `AADSTS5000211` means a TRv2 policy, and if it is not yours, the partner\'s devices or proxy are applying their own TRv2.',
          },
          {
            question: 'Why are some users asked to register MFA in your tenant?',
            check: 'Partner organisational setting → Inbound → Trust settings. Check whether MFA trust is still on, or whether the new organisational entry was created without copying trust from the old defaults.',
            interpretation: 'Trust off means your Conditional Access demands MFA performed in your tenant, so users must register here. Turning trust back on stops the prompts for users who did MFA at home.',
          },
          {
            question: 'Is a Conditional Access policy blocking rather than cross-tenant access?',
            check: 'Sign-in → Conditional Access tab. Look for an authentication strength the user cannot meet.',
            interpretation: 'A phishing-resistant strength cannot be met if MFA trust is off, because external users completing MFA in your tenant only have SMS, voice, Authenticator push or software OATH available.',
          },
          {
            question: 'Are users and apps scoped consistently?',
            check: 'In the partner\'s inbound setting, confirm the allowed groups contain the failing users (object IDs supplied by the partner) and the app list includes SharePoint Online.',
            interpretation: 'A user outside the allowed groups, or an app missing from the list, fails even though the partner is listed.',
          },
        ],
        decision: {
          title: 'Root Cause Matrix',
          headers: ['Evidence', 'Cause', 'Fix'],
          rows: [
            ['Partner tenant not listed, error cites inbound policy in your logs', 'Your new default', 'Add an organisational setting for the partner tenant, copying trust settings.'],
            ['Partner listed, users from a second tenant fail', 'Incomplete partner inventory', 'Add the second tenant ID.'],
            ['Users prompted to register MFA in your tenant', 'MFA trust missing on the partner entry', 'Enable inbound MFA trust for that partner.'],
            ['Failure only in the partner\'s logs, or outbound policy cited', 'Partner\'s outbound settings', 'Partner admin allows outbound to your tenant ID.'],
            ['`AADSTS5000211` and you have no TRv2 for these devices', 'Partner\'s TRv2', 'Partner adds your tenant to their TRv2 partner policy.'],
            ['Conditional Access failure on authentication strength', 'Strength cannot be met with current trust', 'Enable MFA trust, or adjust the policy for that app.'],
          ],
        },
        successCriteria: [
          'Root cause identified from sign-in evidence, not guessed, within 75 minutes.',
          'Fix applied only to the partner\'s organisational setting or by the partner; defaults unchanged.',
          'No further cross-tenant policy failures for this partner over the next 7 days.',
          'Change checklist updated so new partner entries always copy trust settings.',
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  'EXT-03': {
    theory: {
      summary:
        'Cross-tenant synchronization is the Entra provisioning engine pointed at another Entra tenant. The **source** tenant pushes its own internal members, and optionally security groups, into a **target** tenant as B2B collaboration users, by default as external **members** rather than guests. Authentication still happens in the source tenant; the target object is a governed shadow whose lifecycle follows the source: created when a user comes into scope, updated every cycle, blocked when disabled at source, soft deleted when they leave scope. A **multitenant organization** (MTO) is a separate, lightweight agreement that draws a boundary around tenants you own so Microsoft 365 apps such as new Teams and Viva Engage can treat those external members as colleagues. Neither feature is a migration tool: the source tenant must keep existing for the users to sign in.',
      concepts: [
        {
          heading: 'Push from source, permission from target',
          body: [
            'Configuration is split deliberately. The source tenant owns who is in scope, the attribute mappings and transformations, and the outbound automatic redemption trust. The target tenant owns whether it accepts synchronization at all (**Allow user synchronization into this tenant**, and separately group synchronization) and the inbound automatic redemption trust. The target admin can stop synchronization at any time by removing the inbound permission.',
            'Automatic redemption must be ticked on **both** sides, outbound in the source and inbound in the target, for the consent prompt and invitation email to be suppressed. For cross-tenant synchronization it is required, not optional. It does not affect application consent prompts.',
          ],
        },
        {
          heading: 'What gets synchronised, and what never can be',
          body: [
            'Only **internal members** of the source tenant can be synchronised. The source cannot push its own guests or external users, which is what prevents loops and stops a vendor guest in tenant A cascading into tenant B. Users land in the target as external members by default, or as external guests if you map `userType` that way. Commonly used attributes, directory extension attributes and the `manager` attribute (commercial cloud, when both user and manager are in scope) are supported. Photos, custom security attributes and data outside the directory are not.',
            'Security groups can also be synchronised (static or dynamic security groups and Microsoft 365 groups in the source become static security groups in the target), but group sync needs Entra ID Governance or Entra Suite licences for each synchronised user, requires the scope "Sync only assigned users and groups", does not support nested groups and does not create Microsoft 365, distribution or mail-enabled groups. Role-assignable group sync copies the ability to receive roles, never the role assignments. Devices and contacts are not supported.',
          ],
        },
        {
          heading: 'How existing B2B users are matched',
          body: [
            'The engine uses an internal attribute, `alternativeSecurityIdentifier`, to match a source member with an existing B2B user in the target, so a person invited manually years ago is adopted rather than duplicated. It updates the existing object (for example display name) but by default does not change `userType` from guest to member unless you map it. It cannot match a source user to an internal user in the target, so a person with two internal accounts, one in each tenant, stays as two accounts.',
          ],
        },
        {
          heading: 'Lifecycle: cycles, deprovisioning and the edge cases that leave access behind',
          body: [
            'Synchronization runs on a fixed cycle that starts every 40 minutes; the first cycle takes far longer than later incremental ones. A user is **soft deleted** in the target when they are deleted at source, unassigned from the configuration, removed from an assigned group, or no longer match a scoping filter. They can be restored automatically if they come back into scope within 30 days, and soft-deleted users are hard deleted after 30 days. When a source user is disabled (`accountEnabled = false`), the target user is blocked from sign-in; that is an update, not a deletion.',
            'Learn documents an edge case worth memorising: if a user is disabled at source, that change syncs, and only then is the user removed from the assigned group, the target user is **not** soft deleted. They stay blocked, but they stay. Two other behaviours surprise target admins. Changes made to a synced user in the target persist only until the user changes at source, and a target-side sign-in block is re-enabled if any change is detected for that user at source. Deleting the synchronization configuration changes nothing on users it created: they remain until cleaned up.',
          ],
        },
        {
          heading: 'Topologies: one direction per pair',
          body: [
            'Each configuration is one-way, one source to one target, and only one configuration can exist per pair. You build hub-and-spoke or mesh topologies out of several pairs. Typical patterns are a central tenant that receives everyone (good for a shared intranet or Viva Engage hub), a central tenant that pushes HR-mastered identities out to satellites, or a full mesh where every tenant syncs to every other (the pattern Teams in an MTO assumes, because it expects reciprocal provisioning of members).',
          ],
        },
        {
          heading: 'Multitenant organizations: a boundary, not a provisioning engine',
          body: [
            'An MTO is a tenant group. One tenant creates it and becomes **owner**; it adds others as **pending**; each pending tenant must join to become **active**, after which the relationship is reciprocal between all active tenants. Joining can take up to two hours to process. A tenant can belong to only one MTO, an MTO cannot be formed between a CSP and its customers, and the limit is 100 active tenants unless raised by support. Each active tenant must have cross-tenant access settings for every other active tenant, and optional templates can pre-configure those for tenants that join later.',
            'The MTO itself does not create users. Its value is that external members from inside the MTO are recognised as in-organisation colleagues, separate from external members and guests from outside, which new Teams and Viva Engage use for a more seamless experience. You still need cross-tenant synchronization (or another bulk provisioning method) to create those members. MTO needs Entra ID P1: one licence per employee per MTO, and at least one P1 licence in each tenant.',
          ],
        },
        {
          heading: 'How synced members interact with security controls in the target',
          body: [
            'Synced users are B2B collaboration users, so the target\'s cross-tenant access trust settings decide whether their MFA and device claims count, and the target\'s Conditional Access treats them as external users of the "B2B collaboration member" type. Because their `userType` is member, guest-only access reviews and guest-only policies skip them, which is usually what you want for colleagues, but it means they need their own review path. Risk detections for these users live in the source tenant, which holds their sign-in behaviour.',
          ],
        },
      ],
      keyFacts: {
        title: 'Cross-Tenant Sync and MTO Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Sync cycle', 'Starts every 40 minutes (fixed)', 'Leavers can retain target access until the next cycle'],
          ['Soft delete to hard delete', '30 days', 'Restore window if a user is removed by mistake'],
          ['Who can be synced', 'Internal members of the source only', 'Source guests can never cascade onward'],
          ['Default target `userType`', 'External member', 'Guest-only reviews and policies skip them'],
          ['User sync licence', 'Entra ID P1 per synced user in the source', 'Target needs no licence for sync itself'],
          ['Group sync and cross-cloud licence', 'Entra ID Governance or Entra Suite per synced user', 'Budget before scoping groups'],
          ['MTO active tenant limit', '100 (support can raise)', 'Large holding groups may need a request'],
          ['MTO join processing', 'Up to 2 hours', 'Do not troubleshoot an MTO join for the first two hours'],
        ],
      },
      licensing: [
        '**Entra ID P1** for each user synchronised, in the source tenant. **Entra ID Governance or Entra Suite** for group sync and for cross-cloud sync. No licence is required in the target for synchronization itself.',
        'Multitenant organization: **Entra ID P1**, one per employee per MTO and at least one per tenant.',
        'Roles: **Security Administrator** for cross-tenant access settings in each tenant; **Hybrid Identity Administrator** to configure the synchronization job in the source.',
      ],
      signals: [
        { source: '`AADProvisioningLogs` in the source tenant', tells: 'Every create, update, disable and delete action per user, with the reason a user was skipped (scoping filter, not assigned).' },
        { source: 'Provisioning status and quarantine in the configuration', tells: 'Whether the job is healthy or quarantined, for example after the target removed inbound permission.' },
        { source: 'AuditLogs in the target', tells: 'User creation and updates by the synchronization service, and any target-side changes made by admins.' },
        { source: 'AuditLogs category `CrossTenantAccessSettings` in both tenants', tells: 'Who changed inbound sync permission or automatic redemption on either side.' },
        { source: 'SigninLogs in the target with `CrossTenantAccessType` B2B collaboration', tells: 'Whether synced users actually use the target, which matters when deciding scope.' },
      ],
      misconceptions: [
        { myth: 'Cross-tenant sync can move users from one tenant to another before decommissioning the old one.', reality: 'It is not a migration tool. Users authenticate in the source, so the source must stay.' },
        { myth: 'Groups never sync, only users.', reality: 'Security groups can sync with Governance licences; nested groups, Microsoft 365 groups in the target, and role assignments do not.' },
        { myth: 'Without a `userType` filter, a vendor guest in tenant A will appear in tenant B as a member.', reality: 'Only internal members of the source can be synced. Guests in the source are never pushed.' },
        { myth: 'Blocking a synced user in the target is a reliable way to cut them off.', reality: 'If the user changes at source, synchronization re-enables them. Block at source, or remove them from scope.' },
        { myth: 'Creating an MTO provisions users into each tenant.', reality: 'The MTO is a boundary. Users still have to be provisioned, usually by cross-tenant synchronization.' },
      ],
      references: [LEARN.cts, LEARN.mto, LEARN.ctaOverview, LEARN.authCa],
    },
    enterpriseScenarios: [
      {
        title: 'Post-acquisition: synchronising 1,200 staff of an acquired subsidiary into the parent tenant',
        situation:
          'Contoso (8,000 staff) acquired Fabrikam (1,200 staff). Both keep their own tenants for at least two years because Fabrikam has regulated data and its own device estate. Fabrikam staff need Contoso\'s intranet, two line-of-business apps and the Contoso address book within 60 days. About 300 Fabrikam staff were already invited to Contoso as guests over the last year.',
        objective:
          'All in-scope Fabrikam staff appear in Contoso as external members with correct attributes, see and are seen in the address book, reach the intranet and apps with single sign-on and no consent prompts, and are removed from Contoso within one sync cycle of leaving Fabrikam\'s scope.',
        planning: {
          scope: 'In scope: one configuration, Fabrikam (source) to Contoso (target), users only, scoped by an assigned group in Fabrikam. Out of scope: group sync (no Governance licences yet), reverse sync Contoso to Fabrikam (phase 2), the MTO (phase 2, once reverse sync exists), and Fabrikam contractors, who stay as invited guests governed by EXT-04.',
          stakeholders: [
            'Integration programme lead: owns timeline and scope decisions.',
            'Fabrikam identity admin: owns the scoping group, mappings and the sync job.',
            'Contoso identity admin: owns inbound sync permission, trust settings and Conditional Access treatment of the new members.',
            'Contoso Exchange and Teams owners: validate address book and people search.',
            'Fabrikam HR: confirms leaver process so scope changes reflect real departures.',
          ],
          prerequisites: [
            'Entra ID P1 for all 1,200 Fabrikam users.',
            'Contoso: organisational setting for the Fabrikam tenant with inbound B2B collaboration allowed, inbound automatic redemption ticked, MFA trust on, and **Allow user synchronization into this tenant** ticked.',
            'Fabrikam: organisational setting for Contoso with outbound automatic redemption ticked.',
            'Inventory of the 300 existing Fabrikam guests in Contoso, so you know which will be matched and changed.',
            'Agreed attribute map: `userType` member, `showInAddressList` true (the default mapping), a display name suffix, and an extension attribute to drive dynamic groups in Contoso.',
          ],
          pilot: 'Two weeks with 25 Fabrikam users, including five who already have Contoso guest accounts. Use **Provision on demand** for each, then let normal cycles run. Evidence: provisioning log result per user, no duplicate objects for the five existing guests (matched by `alternativeSecurityIdentifier`), address book visibility in Outlook on the web, single sign-on to the intranet without consent prompts, Conditional Access results in Contoso sign-in logs, and a test leaver removed from the group and soft deleted in Contoso.',
          rollout: [
            'Week 1 to 2: pilot as above.',
            'Week 3: decide on the existing guests: update `userType` to member through mapping (with Contoso sign-off) or leave them as guests.',
            'Week 4: expand scope to 300 users (one division).',
            'Week 5 to 6: expand to all 1,200; monitor first full cycle duration.',
            'Week 7: hand over to business-as-usual monitoring; start the phase 2 design for reverse sync and MTO.',
          ],
          rollback: 'Pause the job in Fabrikam to stop all changes immediately. To undo users, unassign the group: users are soft deleted in Contoso over the next cycles and can be restored within 30 days. Contoso can independently untick inbound sync permission, which stops further changes but leaves created users in place until cleaned up.',
          monitoring: [
            'After every cycle for the first month: provisioning failures in `AADProvisioningLogs`; more than 2 percent failed actions triggers investigation before further expansion.',
            'Weekly: count of Fabrikam users in Contoso versus members of the scoping group; any difference over 1 percent is investigated.',
            'Leaver check: every Fabrikam leaver from HR is absent or soft deleted in Contoso within 2 hours.',
          ],
          risks: [
            { risk: 'Existing Fabrikam guests silently become members and gain member-targeted access.', mitigation: 'Decide explicitly in week 3; list which Contoso groups and policies target `userType` member.' },
            { risk: 'Conditional Access in Contoso blocks the new members because device policies cannot see Fabrikam devices.', mitigation: 'Pilot evidence; enable device trust only if Contoso accepts Fabrikam\'s device compliance, otherwise target external members with app-appropriate policies.' },
            { risk: 'Leavers retain Contoso access because of the disable-then-remove edge case.', mitigation: 'Fabrikam process removes leavers from the scoping group before or at the same time as disabling, and a weekly query flags blocked Fabrikam objects older than 30 days in Contoso.' },
            { risk: 'Target admins block a user in Contoso and assume it sticks.', mitigation: 'Runbook rule: block at source; a target block is overwritten by the next source change.' },
          ],
        },
        successCriteria: [
          '1,200 Fabrikam users present in Contoso as external members, zero duplicates for previously invited guests.',
          'Fabrikam users visible in the Contoso address book and people search.',
          'No consent prompts in sign-in to Contoso apps.',
          'Every leaver removed or soft deleted in Contoso within two hours of leaving scope, measured for 30 days.',
        ],
      },
      {
        title: 'Investigation: a Fabrikam leaver still appears in Contoso three weeks after leaving',
        situation:
          'Contoso\'s quarterly review finds a former Fabrikam engineer still present in Contoso with the Fabrikam display name suffix, last signed in 22 days ago. Fabrikam HR says the person left a month ago. The Contoso auditor asks whether synchronization is broken, whether other leavers are affected, and whether the person could still sign in.',
        objective:
          'Explain exactly why the object remains, confirm whether it could be used, fix this user and every other user affected by the same cause.',
        planning: {
          scope: 'This user and all Fabrikam-synced objects in Contoso. The Fabrikam side is examined by the Fabrikam identity admin.',
          stakeholders: [
            'Contoso identity admin: owns the investigation in the target.',
            'Fabrikam identity admin: reads source provisioning logs and the user\'s source state.',
            'Fabrikam HR: confirms leave date and the leaver process followed.',
            'Auditor: receives the root cause and evidence.',
          ],
          prerequisites: [
            'Reports Reader in Contoso; access to `AADProvisioningLogs` in Fabrikam.',
            'The user\'s object IDs in both tenants.',
          ],
          pilot: 'Not applicable. Validate the fix on this one user before bulk remediation.',
          rollout: [
            'Establish the user\'s current state in both tenants.',
            'Read the provisioning history for the user in Fabrikam.',
            'Classify the cause and remediate this user.',
            'Query for every other object with the same pattern and remediate.',
          ],
          rollback: 'If a user is deleted in Contoso in error, restore from deleted users within 30 days, or bring the user back into scope at source within 30 days for automatic restore.',
          monitoring: [
            'Weekly query in Contoso: Fabrikam-synced users with `accountEnabled = false` for more than 30 days. Target zero.',
            'Monthly reconciliation of Fabrikam HR leavers against Contoso objects.',
          ],
          risks: [
            { risk: 'Assuming the object is usable and causing alarm when it was blocked all along.', mitigation: 'Check `accountEnabled` and sign-in logs before declaring exposure.' },
            { risk: 'Fixing the user in Contoso only, so the next source change undoes it.', mitigation: 'Fix the cause at source.' },
            { risk: 'Bulk-deleting every blocked synced object and catching users on legitimate leave who are disabled at source.', mitigation: 'Reconcile against the Fabrikam HR leaver list before deleting; leave long-term leave cases blocked.' },
          ],
        },
        investigation: [
          {
            question: 'What is the user\'s state in Fabrikam?',
            check: 'Fabrikam: does the user exist, is `accountEnabled` false, is the user still a member of the scoping group?',
            interpretation: 'Deleted or out of scope should have produced a soft delete in Contoso. Still in scope but disabled means the process never removed them from scope.',
          },
          {
            question: 'What did the provisioning engine do, and in what order?',
            check: '`AADProvisioningLogs` in Fabrikam for this user over the last 45 days: look for an Update setting `accountEnabled` false, followed later by no Delete.',
            interpretation: 'Disable synced first, then the user was removed from the group: this is the documented case where the target user is not soft deleted. It stays blocked but present.',
          },
          {
            question: 'Could the person still sign in to Contoso?',
            check: 'Contoso: `accountEnabled` on the synced object; SigninLogs for the user since the leave date, including non-interactive.',
            interpretation: 'Blocked with no successful sign-ins since the leave date means no exposure, only hygiene. Enabled, or any success after leaving, is an incident: block at source, revoke sessions in Contoso, and review activity.',
          },
          {
            question: 'Is the job healthy?',
            check: 'Fabrikam configuration: provisioning status and quarantine; Contoso: inbound sync permission still ticked.',
            interpretation: 'A quarantined job or removed inbound permission means nothing has been updating, which would affect many users, not one.',
          },
          {
            question: 'How many other users share this pattern?',
            check: 'Contoso: synced users (by the display name suffix or extension attribute) with `accountEnabled = false`; compare with Fabrikam HR leavers.',
            interpretation: 'Several matches confirm a process cause on the Fabrikam side rather than a one-off.',
          },
        ],
        decision: {
          title: 'Cause and Remediation Matrix',
          headers: ['Evidence', 'Cause', 'Remediation'],
          rows: [
            ['Disabled at source, then removed from group; Contoso object blocked', 'Documented disable-then-remove edge case', 'Delete the Contoso object (or temporarily re-add and remove at source while enabled); change the Fabrikam leaver order.'],
            ['Still in scope at source and enabled', 'Leaver process never ran at source', 'Fix at source (disable and remove from scope); treat any Contoso sign-ins as an incident.'],
            ['Job quarantined or inbound permission removed', 'Sync stopped', 'Restore the job; reconcile all users after the first successful cycle.'],
            ['Out of scope recently, inside the 40-minute cycle', 'Timing', 'No action; confirm soft delete after the next cycle.'],
          ],
        },
        successCriteria: [
          'Root cause shown from provisioning log entries in order.',
          'Exposure confirmed or ruled out from sign-in logs.',
          'All affected users remediated in the same week.',
          'Fabrikam leaver procedure updated and the weekly blocked-object query in place.',
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  'EXT-04': {
    theory: {
      summary:
        'A guest account outlives the reason it was created unless something removes it. Removing a guest from a Team or group removes that access but leaves the user object, its other memberships, direct shares and app assignments in place. Good guest hygiene therefore works on three layers: **invitations that never complete** (pending objects), **access to specific resources** (reviewed by the people who own them), and **the account itself** (blocked and deleted when nothing justifies it). The tools are access reviews, entitlement management\'s external user lifecycle and sign-in activity data. The judgement is deciding that a guest is genuinely stale and not a false positive, such as a seasonal auditor or a user who signs in only through another path.',
      concepts: [
        {
          heading: 'The guest lifecycle and what each removal actually removes',
          body: [
            'A guest moves through invited (`externalUserState` `PendingAcceptance`), redeemed, active, dormant, and gone. Each removal method acts at a different level. Removing membership from a group or Team removes only that resource. Blocking sign-in stops the person authenticating to your tenant but keeps every membership, so unblocking restores everything. Deleting the user object removes the account and therefore all access that depends on it; deleted users can be restored for 30 days.',
            'Pending invitations matter because the invitation can still be redeemed later by whoever controls that mailbox. A pending object also clutters people pickers. Deleting old pending invitations is low risk: if the person turns up, they can be invited again.',
          ],
        },
        {
          heading: 'Measuring inactivity correctly',
          body: [
            'The user object\'s `signInActivity` holds last interactive, last non-interactive and last successful sign-in times, and is the basis of most staleness queries. The tenant-level inactivity view used by access reviews counts both interactive and non-interactive sign-ins. Access review decision helpers flag anyone without a sign-in in the previous 30 days and evaluate this once, when the review starts. For reviews of an application, the check is the last sign-in to that application rather than to the tenant.',
            'Common false positives: guests invited recently (inactive-user reviews skip users who have not existed for the full inactivity period), guests who only use email OTP links occasionally, seasonal or annual users such as external auditors, guests whose only access is through a Teams shared channel (they are B2B direct connect users with no object at all), and guests whose activity is in a service that the reviewer forgot to scope. Decide the inactivity window per population, not one number for all.',
          ],
        },
        {
          heading: 'Access reviews for guests: two designs with different powers',
          body: [
            '**All Microsoft 365 groups with guest users** creates recurring reviews across every Team and Microsoft 365 group containing guests, including future ones, scoped to guests only. It excludes dynamic and role-assignable groups. Crucially, the **Action to apply on denied guest users** is not configurable for this review type: a denied guest only loses membership of that group, and the account stays.',
            'To block and delete accounts, create a review of a **specific group** scoped to **Guest users only**; only then is "Block user from signing-in for 30 days, then remove user from the tenant" available. Learn\'s recommended pattern is to build a group of guests who no longer have resource access (Microsoft publishes a sample script for this), let them self-attest with a required justification, and apply block-and-delete to those who deny or do not respond. During the 30 days the review stays in an applying state and its results cannot be viewed, and denied guests are blocked and deleted regardless of any other access they have.',
            'Inactive-users-only scope (up to 730 days) and multi-stage reviews help large programmes; B2B direct connect users can be included only in single-stage reviews of a selected Team, not in the all-groups review. Guests asked to review their own access must have redeemed their invitation to receive the email.',
          ],
        },
        {
          heading: 'Entitlement management makes lifecycle automatic for guests it invites',
          body: [
            'When guests arrive through an access package (GOV-02), their access has an expiry, and when their last assignment ends the default is to block sign-in and delete the guest after 30 days. That setting is tenant-wide under entitlement management\'s external user lifecycle, and it only acts on guests invited through entitlement management or later marked as governed. A guest blocked this way cannot request a new package, so do not block if they are expected back soon. Directing new partner access through access packages is the most effective long-term fix for guest sprawl, because the expiry is built in.',
          ],
        },
        {
          heading: 'Sponsors make every guest somebody\'s responsibility',
          body: [
            'The **Sponsors** field names the person or group accountable for a guest. The inviter is added by default, up to five sponsors can be set on invite, and sponsors can be approvers in entitlement management. Sponsors are not added for guests created by SharePoint sharing today, and a sponsor who leaves leaves the guest orphaned unless offboarding reassigns them. A periodic query for guests with no sponsor, or whose sponsor is disabled, finds the accounts nobody will review.',
          ],
        },
        {
          heading: 'Licensing and cost of governing guests',
          body: [
            'Access reviews and entitlement management need Entra ID Governance (or Suite) licences for the employees who configure, review or are reviewed. Guests are counted through the External ID monthly active user billing model, which requires an Azure subscription linked to the tenant, and each guest with a governance action in a month appears on the bill. Budget for that before a review of 10,000 guests, and use the inactive-guest views and targeted scopes to keep the reviewed population meaningful.',
          ],
        },
      ],
      keyFacts: {
        title: 'Guest Lifecycle Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Denied-guest block and delete', 'Block 30 days, then delete', 'Gives a recovery window before the object is gone'],
          ['Block and delete availability', 'Only on reviews scoped to guest users only, not on the all-groups guest review', 'The all-groups review removes membership only'],
          ['Inactive-users review range', 'Up to 730 days', 'Choose the window per population'],
          ['Decision helper window', '30 days, evaluated at review start', 'A user active yesterday may already have been flagged'],
          ['Entitlement management guest lifecycle default', 'Block, then delete after 30 days', 'Only for guests invited by or marked governed in entitlement management'],
          ['Deleted user restore window', '30 days', 'Hard deletion after that'],
          ['Groups excluded from the all-groups guest review', 'Dynamic and role-assignable groups', 'Review those separately'],
        ],
      },
      licensing: [
        '**Entra ID Governance** or Entra Suite for access reviews and entitlement management for member users; some review capabilities still run on Entra ID P2. Inactive-users-only reviews and user-to-group affiliation need Governance.',
        'Guest governance is billed by monthly active users and needs an **Azure subscription linked** for guest billing.',
        'Roles: **Identity Governance Administrator** to create reviews and set the external user lifecycle; **User Administrator** to delete or restore users; **Guest Inviter** or User Administrator to set sponsors on invite.',
      ],
      signals: [
        { source: 'User `signInActivity` (lastSignInDateTime, lastNonInteractiveSignInDateTime, lastSuccessfulSignInDateTime)', tells: 'Real inactivity per guest; combine interactive and non-interactive before calling anyone stale.' },
        { source: 'Users filtered by `externalUserState` and `createdDateTime`', tells: 'Pending invitations and their age.' },
        { source: 'AuditLogs: access review `Deny decision`, `Apply decision`, user disable and delete events', tells: 'What a review actually did, when, and to whom.' },
        { source: 'AuditLogs category `EntitlementManagement`', tells: 'Access package expiries and external user removal by entitlement management.' },
        { source: 'SigninLogs `UserType == "Guest"` grouped by `HomeTenantId`', tells: 'Which partner organisations are still active, to target reviews by organisation.' },
        { source: 'Teams admin center shared channel membership', tells: 'External direct connect users, who never appear in guest queries.' },
      ],
      misconceptions: [
        { myth: 'Removing a guest from the Team removes the guest.', reality: 'Only that membership goes. The account, other groups, direct file shares and app assignments remain.' },
        { myth: 'The all-groups guest review can delete stale guests.', reality: 'Its denied action is fixed to removing membership. Use a guest-only review of a specific group for block and delete.' },
        { myth: 'No sign-in for 90 days means the guest is unused.', reality: 'Check non-interactive sign-ins, seasonal patterns and creation date first; recently invited guests are skipped by inactive reviews by design.' },
        { myth: 'Shared channel participants are in the guest list.', reality: 'Direct connect users have no object in your directory; review them through the hosting Team.' },
      ],
      references: [LEARN.createReview, LEARN.reviewExternal, LEARN.emExternal, LEARN.sponsors, LEARN.directConnect],
    },
    enterpriseScenarios: [
      {
        title: 'Quarterly guest recertification across 2,500 Teams at a 9,000-person engineering firm with 11,000 guests',
        situation:
          'An engineering and construction firm works with hundreds of subcontractors. It has 11,000 guest objects, 1,800 of them pending invitations older than 60 days, and about 2,500 Teams with at least one guest. No guest has ever been reviewed. Client contracts now require evidence that external access is recertified quarterly.',
        objective:
          'A repeatable quarterly programme where Team owners recertify guest membership, stale guest accounts are blocked and deleted with a recovery window, and the evidence pack for clients is produced from the review results.',
        planning: {
          scope: 'In scope: all guests (`userType` Guest), all Microsoft 365 groups and Teams with guests, pending invitations. Out of scope: synced members from sister tenants (`userType` member, EXT-03), B2B direct connect users in shared channels (reviewed through selected Team reviews in a later phase), and guests in dynamic or role-assignable groups, which the all-groups review excludes and the IAM team reviews separately.',
          stakeholders: [
            'Head of IT governance: owns the programme and the client evidence pack.',
            'Team owners (around 1,900 people): reviewers for their Teams.',
            'IAM governance group: fallback reviewers for Teams without active owners.',
            'Project controls: provides the list of active projects and subcontractors so reviewers can check against it.',
            'Service desk: restores wrongly blocked guests within the 30-day window.',
          ],
          prerequisites: [
            'Entra ID Governance licences for reviewers and an Azure subscription linked for guest billing.',
            'Sponsors populated on existing guests where possible (MSIdentityTools script based on `InvitedBy`).',
            'A fallback reviewer group and a communication pack for Team owners explaining what Deny does.',
            'Restore procedure tested: unblock sign-in for a blocked guest, and restore a deleted guest from deleted users.',
          ],
          pilot: 'Run the first cycle on 50 Teams chosen across three business units, with `If reviewers don\'t respond` set to **No change** and auto-apply off, so nothing is removed automatically. Collect: response rate, deny rate, the number of denials later reversed by owners, and how many denied guests had a sign-in in the previous 30 days (a false-positive indicator). Also delete pending invitations older than 90 days for the pilot units and count re-invitation requests.',
          rollout: [
            'Month 1: pilot as above; tune reviewer guidance from the reversal data.',
            'Month 2: delete all pending invitations older than 90 days tenant-wide (the deployPs in this runbook, reviewed first).',
            'Month 3: launch the all-groups guest review, quarterly, 14-day duration, owners plus fallback, decision helpers on, auto-apply on, no-response set to **Remove access**.',
            'Month 4: after the first cycle, build a group of guests with no remaining group, role or app access and run a guest-only self-attestation review on it with **Block user from signing-in for 30 days, then remove user from the tenant**.',
            'Ongoing: new partner access through access packages with 90-day expiry so future guests age out automatically (GOV-02).',
          ],
          rollback: 'Auto-applied membership removals can be reversed by re-adding the guest to the Team. Guests blocked by the block-and-delete review can be unblocked by an admin within 30 days; after deletion, restore from deleted users within 30 days. If a cycle is clearly wrong, turn off auto-apply on the current instance before it ends so nothing is applied automatically; stopping the review is not a safe brake, because denied users are removed when the review ends or an administrator stops it.',
          monitoring: [
            'During each cycle: response rate by business unit; below 60 percent at the midpoint reminder triggers manager escalation.',
            'After apply: count of restore requests in the first 14 days. Above 2 percent of removed guests signals a reviewer guidance problem.',
            'Monthly: guests with no sponsor or a disabled sponsor; target a downward trend.',
            'Quarterly: total guest objects and pending invitations, reported to the client evidence pack.',
          ],
          risks: [
            { risk: 'Owners deny guests they do not recognise who are actually active subcontractors.', mitigation: 'Show last sign-in through decision helpers, require justification, and give owners the project controls list.' },
            { risk: 'Expecting the all-groups review to delete accounts.', mitigation: 'The design uses a second, guest-only review on a specific group for block and delete.' },
            { risk: 'Removing a seasonal auditor before year-end.', mitigation: 'Auditors and other known seasonal guests get access through an access package with a fixed end date and are excluded from the self-attestation group.' },
            { risk: 'Guest billing cost surprise.', mitigation: 'Estimate monthly active guests touched by governance before launch; scope reviews to groups that actually contain guests.' },
          ],
        },
        successCriteria: [
          'Quarterly reviews complete with at least 80 percent reviewer response.',
          'Pending invitations older than 90 days reduced to near zero and kept there.',
          'Guest object count reduced by at least 30 percent in two cycles without more than 2 percent restore requests.',
          'Client evidence pack generated from review results each quarter.',
        ],
      },
      {
        title: 'Investigation: the review wants to remove 400 "inactive" guests. Which ones are false positives?',
        situation:
          'The first self-attestation review is about to auto-apply block-and-delete to 400 guests who did not respond and show no sign-in in 90 days. A project director warns that some of them are subcontractors on a live tunnel project who "only use the shared channel and the document links". The review ends in 48 hours.',
        objective:
          'Separate genuinely stale accounts from false positives before the block-and-delete applies, without abandoning the review.',
        planning: {
          scope: 'The 400 guests flagged by the review, and the review settings. Their home tenants are out of your control.',
          stakeholders: [
            'IAM governance analyst: owns the investigation and the decision to proceed, extend or exclude.',
            'Project director and project controls: confirm which subcontractors are active.',
            'Review owner: can change the current instance settings (such as auto-apply) and record decisions before it ends.',
            'Service desk: briefed to restore any wrongly blocked subcontractor within the 30-day window.',
          ],
          prerequisites: [
            'Identity Governance Administrator to manage the review.',
            'Sign-in logs in Log Analytics covering at least 90 days, including non-interactive sign-ins.',
            'The list of active subcontractor organisations and their domains.',
          ],
          pilot: 'Not applicable. Validate the classification approach on a sample of 20 guests first, then apply it to all 400.',
          rollout: [
            'Pull the 400 guests and their `signInActivity`, creation date, domain and group memberships.',
            'Run the checks below and sort each guest into stale, false positive, or unsure.',
            'If the false-positive count is significant, turn off auto-apply on the current instance; otherwise record approve decisions with justification for the false positives.',
            'Apply, and route false positives to the right access path (access package or Team membership).',
          ],
          rollback: 'Anyone blocked by mistake can be unblocked within 30 days; after deletion, restored from deleted users within 30 days.',
          monitoring: [
            'Restore requests for 30 days after apply.',
            'For the next cycle: false-positive rate in the sample, target under 2 percent.',
          ],
          risks: [
            { risk: 'Removing active subcontractors on a live project.', mitigation: 'Check activity beyond interactive sign-ins and confirm against project controls.' },
            { risk: 'Over-correcting and approving everyone the director mentions.', mitigation: 'Each override must be backed by evidence of activity or a named project.' },
            { risk: 'Running out of time before the review auto-applies.', mitigation: 'If classification cannot finish, the review owner edits the current instance to turn off auto-apply, so results wait for a manual apply after the cleanup. Do not simply stop the review: Learn notes that denied users are removed when the review ends or an administrator stops it.' },
          ],
        },
        investigation: [
          {
            question: 'Were the guests really inactive, or only interactively inactive?',
            check: 'Compare `lastSignInDateTime` with `lastNonInteractiveSignInDateTime`; query AADNonInteractiveUserSignInLogs for the guests over 90 days.',
            interpretation: 'Recent non-interactive sign-ins mean a client is refreshing tokens on their behalf: they are using your resources. Not stale.',
          },
          {
            question: 'Are these guests actually the people in the shared channel?',
            check: 'Teams admin center: shared channel membership for the project Team. Compare with the flagged guest list.',
            interpretation: 'Shared channel participants use B2B direct connect and have no guest object. If the flagged guest objects are old invitations for the same people, those objects may be genuinely unused even though the people are active; deleting them does not affect channel access.',
          },
          {
            question: 'Do they access documents anonymously or through direct shares?',
            check: 'SharePoint audit for the project site: access by the guest UPNs over 90 days.',
            interpretation: 'File access under the guest identity proves use and makes the guest a false positive. Access only through anyone-links is not tied to the account and does not justify keeping it.',
          },
          {
            question: 'Were any created recently, or are they seasonal?',
            check: '`createdDateTime` and history: did they sign in in the same quarter last year?',
            interpretation: 'Annual patterns (auditors, seasonal works) are false positives for a 90-day window; move them to an access package with a fixed end date instead.',
          },
          {
            question: 'Does the organisation still have a live contract?',
            check: 'Project controls list against the guest domains.',
            interpretation: 'No live contract and no activity: stale. Live contract and no activity for one person: likely stale for that person, confirm with the subcontract manager.',
          },
        ],
        decision: {
          title: 'Stale or False Positive',
          headers: ['Evidence', 'Verdict', 'Action'],
          rows: [
            ['No interactive or non-interactive sign-ins, no file access, no live contract', 'Stale', 'Let the review block and delete.'],
            ['Recent non-interactive sign-ins or file access under the guest identity', 'False positive', 'Override to approve; move to an access package with expiry.'],
            ['Person active only through the shared channel, guest object unused', 'Stale object, active person', 'Delete the object; channel access is unaffected.'],
            ['Seasonal pattern, live contract', 'False positive for this window', 'Approve; give access through a dated access package.'],
            ['Evidence mixed, sponsor unreachable', 'Unsure', 'Approve this cycle with justification; re-review next quarter.'],
          ],
        },
        successCriteria: [
          'Every one of the 400 guests classified with evidence before apply.',
          'Fewer than 1 percent of blocked guests restored afterwards.',
          'False-positive causes fed back into review scope for the next cycle.',
        ],
      },
    ],
  },
};
