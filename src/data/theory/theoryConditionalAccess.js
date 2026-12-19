// Theory & enterprise scenarios: Conditional Access (CA-01 .. CA-07).
// Grounded in Microsoft Learn: concept-conditional-access-policies, concept-conditional-access-report-only,
// what-if-tool, troubleshoot-conditional-access, concept-authentication-flows, policy-teams-devices-device-code-flow,
// policy-block-legacy-authentication, concept-conditional-access-conditions, concept-authentication-strengths,
// concept-conditional-access-grant, concept-continuous-access-evaluation (+ strict enforcement),
// howto-identity-protection-configure-risk-policies, concept-token-protection, concept-condition-filters-for-devices,
// concept-conditional-access-cloud-apps, concept-session-lifetime, plan-conditional-access,
// external-id/authentication-conditional-access, sharepoint/control-access-from-unmanaged-devices.

export const LEARN_CA = {
  policies: { title: 'Build a Conditional Access policy (evaluation phases)', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-policies' },
  reportOnly: { title: 'Analyze Conditional Access policy impact (report-only)', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-report-only' },
  whatIf: { title: 'Troubleshoot Conditional Access with the What If tool', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/what-if-tool' },
  troubleshoot: { title: 'Troubleshoot sign-in problems with Conditional Access', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/troubleshoot-conditional-access' },
  plan: { title: 'Plan a Conditional Access deployment', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/plan-conditional-access' },
  errorCodes: { title: 'Microsoft Entra authentication and authorization error codes', url: 'https://learn.microsoft.com/en-us/entra/identity-platform/reference-error-codes' },
  authFlows: { title: 'Conditional Access: Authentication flows', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-authentication-flows' },
  blockAuthFlows: { title: 'Block authentication flows with Conditional Access policy', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-block-authentication-flows' },
  teamsDeviceCode: { title: 'Restrict device code flow for Microsoft Teams devices', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-teams-devices-device-code-flow' },
  mtrSupported: { title: 'Supported Conditional Access policies for Teams Rooms and Teams Android devices', url: 'https://learn.microsoft.com/en-us/microsoftteams/rooms/supported-ca-and-compliance-policies' },
  legacy: { title: 'Block legacy authentication with Conditional Access', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-block-legacy-authentication' },
  conditions: { title: 'Conditional Access: Conditions (client apps, platforms, browsers)', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-conditions' },
  exoBasic: { title: 'Deprecation of Basic authentication in Exchange Online', url: 'https://learn.microsoft.com/en-us/exchange/clients-and-mobile-in-exchange-online/deprecation-of-basic-authentication-exchange-online' },
  authStrengths: { title: 'Conditional Access authentication strengths', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-authentication-strengths' },
  adminPortalMfa: { title: 'Require MFA for admins accessing Microsoft admin portals', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-old-require-mfa-admin-portals' },
  emergency: { title: 'Manage emergency access accounts in Microsoft Entra ID', url: 'https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access' },
  grant: { title: 'Conditional Access: Grant controls', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-grant' },
  tokenProtection: { title: 'Token Protection in Conditional Access', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-token-protection' },
  tokenProtectionWin: { title: 'Token Protection deployment guide - Windows', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/deployment-guide-token-protection-windows' },
  cae: { title: 'Continuous access evaluation', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-continuous-access-evaluation' },
  caeStrict: { title: 'Strictly enforce location policies using CAE', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-continuous-access-evaluation-strict-enforcement' },
  riskPolicies: { title: 'Configure and enable risk policies', url: 'https://learn.microsoft.com/en-us/entra/id-protection/howto-identity-protection-configure-risk-policies' },
  filters: { title: 'Conditional Access: Filter for devices', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-condition-filters-for-devices' },
  targetResources: { title: 'Conditional Access: Target resources', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-cloud-apps' },
  sessionLifetime: { title: 'Conditional Access adaptive session lifetime policies', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-session-lifetime' },
  externalCa: { title: 'Authentication and Conditional Access for External ID', url: 'https://learn.microsoft.com/en-us/entra/external-id/authentication-conditional-access' },
  spoUnmanaged: { title: 'SharePoint and OneDrive unmanaged device access controls', url: 'https://learn.microsoft.com/en-us/sharepoint/control-access-from-unmanaged-devices' },
};
const LEARN = LEARN_CA;

export const THEORY_CONDITIONAL_ACCESS = {
  // ───────────────────────────────────────────── CA-01 ─────────────────────────────────────────────
  'CA-01': {
    theory: {
      summary:
        'Device code flow lets a device with no keyboard or browser borrow a second device to sign in: the first device shows a code, the user types it at `microsoft.com/devicelogin` on any other device, and the **first** device receives the tokens. That separation is exactly what an attacker abuses. The attacker starts the flow, sends the victim the code, and the victim signs in on a genuine Microsoft page, with their own MFA or passkey, while the tokens land on the attacker\'s machine. Because the user is on a real Microsoft page and authenticates strongly, nothing about the sign-in looks wrong. Conditional Access can see this flow as a condition (**Authentication flows**) and the only safe control for it is **Block**. The planning problem is not the policy itself, which is four clicks, but finding and governing the small set of legitimate users (Teams Android devices, some CLI tooling) without turning the exception into a hole.',
      concepts: [
        {
          heading: 'How Conditional Access evaluates a device code sign-in',
          body: [
            'Every sign-in is evaluated in two phases. In **phase 1** Entra collects the session details: user, app, client, network location, device identity and, here, the authentication flow. Report-only and enabled policies both take part. In **phase 2** it enforces: if any applicable enabled policy says **Block**, evaluation stops and the user is blocked. Otherwise the user is asked to satisfy missing grant controls. All applicable policies are combined, so a block in one policy cannot be outweighed by a grant in another.',
            'In a device code sign-in, the device that completes authentication (the victim\'s laptop or phone) is not the device that receives the token. Learn is explicit that device-based grant controls such as compliant or hybrid joined device are not supported with device code flow, because the device providing the code cannot supply its device state and the device state in the token is locked to the device that performed the authentication. That is why "require compliant device" is not a valid alternative to block: the compliant laptop completes the check, and the attacker still gets a token.',
          ],
        },
        {
          heading: 'Protocol tracking: why one device code sign-in taints the whole session',
          body: [
            'When a session is created through device code flow or authentication transfer, Entra marks it as **protocol tracked**, and that state survives every later refresh. Any refresh token derived from it remains subject to authentication flows policies, even when the later request is a normal refresh to a different app. Learn\'s own example: a policy allows device code only for SharePoint, a user signs in to SharePoint by device code, then tries Exchange in the same session and is blocked.',
            'Two consequences matter in operations. First, you cannot carve out a safe single-app exception, because the taint follows the session. Second, when you turn the policy on, existing sessions that were bootstrapped by device code months ago (a room panel, a developer\'s cached CLI token) break on their next refresh. The sign-in log shows this as **Original transfer method = Device code flow** in Basic info, and when the policy targets all resources you may see `AADSTS530036` (the refresh token is invalid due to authentication flow checks and will never be usable). That break is expected behaviour, not a fault.',
          ],
        },
        {
          heading: 'Authentication transfer is a separate risk with the same mechanics',
          body: [
            'Authentication transfer moves an authenticated state from one device to another, for example scanning a QR code in desktop Outlook to sign in on a phone. It is convenient, but it also moves a corporate session onto a device that may not be managed, and it is protocol tracked in the same way. It is selected separately inside the same **Authentication flows** condition, so you can block it in the same policy or in a companion policy if you want separate reporting and rollout timing.',
          ],
        },
        {
          heading: 'The Device Registration Service and Teams device exceptions',
          body: [
            'Since early September 2024, authentication flows policies that target **All resources** are also enforced on the Device Registration Service (`01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9`). If any device registers through device code, you must exclude that resource or registration fails. Learn\'s Teams devices guidance goes further: Teams Rooms on Android, Teams phones, panels and displays use device code during first sign-in **and** during reauthentication (password changes, policy changes). Microsoft lists Authentication flows as not supported for those devices and recommends a **persistent** exception group containing only Teams device resource accounts, plus the DRS exclusion.',
            'An exception is scoped to an account, not to a scenario. An excluded resource account can use device code for any app in scope of the policy. That is why the exception group must hold only genuine room resource accounts, have an owner, be reviewed, and ideally be fenced by a companion policy (for example a named location or a device filter) so that the exception cannot be used from anywhere.',
          ],
        },
        {
          heading: 'Why exclusions need governance, not just a group',
          body: [
            'Exclusions are evaluated like any other assignment: a user in an excluded group is simply not in scope, and nothing in the policy records why. Over time exception groups collect developers who "needed it once", contractors and test accounts. Treat each exception group as a controlled object: a named owner, a documented reason per member, a review cadence (access reviews work well), and an alert when membership changes. Learn\'s planning guidance also asks you to test the exclusion criteria: confirm that an excluded user is still caught by your other baseline policies.',
          ],
        },
        {
          heading: 'Testing with report-only and What If before you enforce',
          body: [
            'Report-only evaluates the policy on real sign-ins and records the result on the sign-in event\'s **Report-only** tab without blocking anyone. For a block policy the interesting result is **Report-only: Failure**, which means "this sign-in would have been blocked". Policy impact in the portal shows the same picture across the last 24 hours, 7 days or month for interactive sign-ins. Because protocol-tracked refreshes are non-interactive, also query `AADNonInteractiveUserSignInLogs` during the report-only window.',
            'The What If tool evaluates a simulated sign-in against enabled and report-only policies. It needs the user, the app by App ID, the platform and the client app, and it reports the first condition that did not match for each policy that does not apply. It does not model service dependencies, so treat it as a check on your assignments, not as a guarantee.',
          ],
        },
      ],
      keyFacts: {
        title: 'Device Code and Authentication Flow Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Device Registration Service app ID', '`01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9`', 'Must be excluded if anything registers by device code and the policy targets All resources'],
          ['DRS enforcement start', 'Early September 2024', 'Older policies started affecting device registration without being edited'],
          ['Protocol-tracked refresh failure', '`AADSTS530036`', 'Means an old device code session hit an all-resources flows policy; fresh sign-in needed'],
          ['Blocked by CA', '`AADSTS53003` (BlockedByConditionalAccess)', 'Expected result when a user or attacker starts device code after enforcement'],
          ['Sign-in log field', '`Original transfer method`', 'Shows whether the session was bootstrapped by device code even when this request was a refresh'],
          ['Device-based grant with device code', 'Not supported', 'Compliant or hybrid joined device cannot protect this flow; use Block'],
          ['Teams Android devices', 'Authentication flows not supported (do not block)', 'Room resource accounts need a persistent, monitored exception'],
          ['Policy limit per tenant', '240 policies in any state', 'Prefer one flows policy with governed exceptions over many narrow ones'],
        ],
      },
      licensing: [
        '**Entra ID P1** for Conditional Access, including the Authentication flows condition.',
        '**Conditional Access Administrator** to create and edit policies. **Security Reader** to read policies and use policy impact. **Reports Reader** to read sign-in logs.',
        'Log Analytics or Sentinel (diagnostic settings) to query interactive and non-interactive sign-ins beyond the portal retention window.',
        'For MSP work across tenants, the GDAP relationship needs Conditional Access Administrator (or Security Administrator) to change policies, not only reader roles.',
      ],
      signals: [
        { source: 'SigninLogs (filter Authentication Protocol = Device code)', tells: 'Who uses device code interactively, from which IP and app. The baseline for exceptions.' },
        { source: 'AADNonInteractiveUserSignInLogs', tells: 'Silent refreshes of protocol-tracked sessions that will break on enforcement; often the room panels and CLI caches.' },
        { source: 'Sign-in event → Basic info → Original transfer method', tells: 'Whether a blocked refresh came from a device code bootstrap rather than a new device code attempt.' },
        { source: 'Sign-in event → Report-only tab / Policy impact', tells: 'Which sign-ins the new block would stop during the pilot window.' },
        { source: 'AuditLogs (group membership changes)', tells: 'Additions to the device code exception group; each one should match a change ticket.' },
        { source: 'Defender XDR / mail and Teams message data', tells: 'Messages that carried a device code lure, which ties a sign-in to a phishing campaign.' },
      ],
      misconceptions: [
        { myth: 'Phishing-resistant MFA or passkeys stop device code phishing.', reality: 'The victim authenticates on the genuine Microsoft page with their own strong method. The flow itself hands the token to the device that started it. Only blocking the flow removes the attack.' },
        { myth: 'Requiring a compliant device is a softer alternative to Block.', reality: 'Device-based grant controls are not supported with device code flow because the device state is locked to the device that authenticated, not the one that receives the token.' },
        { myth: 'You can safely allow device code for one app.', reality: 'Protocol tracking follows the session, so a device code session allowed for one app is still subject to the policy for everything else, and an account-level exception allows the flow for every app in scope.' },
        { myth: 'Rooms that drop after enforcement are a policy bug.', reality: 'Sessions bootstrapped by device code are protocol tracked and are expected to fail on refresh once the block is on. Plan the reprovisioning window and the persistent exception for Teams devices that need the flow.' },
      ],
      references: [LEARN.authFlows, LEARN.blockAuthFlows, LEARN.teamsDeviceCode, LEARN.mtrSupported, LEARN.grant, LEARN.reportOnly, LEARN.whatIf],
    },
    enterpriseScenarios: [
      {
        title: 'Tenant-wide device code block for a 4,000 person engineering firm with Teams Rooms and developer tooling',
        situation:
          'A 4,000 person engineering consultancy has 120 meeting rooms, about 40 of them Teams Rooms on Android with touch consoles, plus Teams phones in reception areas. Around 200 engineers use Azure CLI and other command-line tools daily. After a peer organisation was breached through device code phishing, the CISO wants device code and authentication transfer blocked within six weeks without taking any meeting rooms offline.',
        objective:
          'Device code and authentication transfer blocked for every account except a documented, monitored Teams device exception group; zero unplanned room outages; developer tooling moved to interactive or managed identity sign-in.',
        planning: {
          scope: 'In scope: all users and all resources, both device code flow and authentication transfer. Out of scope for the block: Teams device resource accounts (persistent exception, because Microsoft lists the condition as unsupported on Teams Android devices) and emergency access accounts. Service principals are out of scope by design, because user-scoped policies do not apply to them.',
          stakeholders: [
            'Identity team: owns the policy, the exception group and the weekly report-only review.',
            'Workplace / AV team: owns room resource accounts and reprovisioning of any room that drops.',
            'Engineering leads: confirm which CLI workflows use `--use-device-code` and test alternatives.',
            'Service desk: briefed on the `AADSTS53003` and `AADSTS530036` patterns and the room reprovisioning steps.',
            'SOC: alerts on any device code success outside the exception group after enforcement.',
          ],
          prerequisites: [
            'Two emergency access accounts excluded and tested (Learn recommends validation at least every 90 days).',
            'Sign-in logs, including non-interactive, streaming to Log Analytics so 30 days of device code usage can be inventoried.',
            'A naming standard for room resource accounts so a dynamic or assigned group can hold them cleanly.',
            'A decision on whether authentication transfer goes in the same policy or a companion one.',
          ],
          pilot: 'Two weeks in report-only for all users. Evidence: count of `Report-only: Failure` results by user and app from both interactive and non-interactive logs, list of accounts with `Original transfer method = Device code flow`, and per-room confirmation that every Teams Android resource account is in the exception group. A second, enforced pilot of one week covers the identity team and 20 volunteer engineers.',
          rollout: [
            'Week 1: inventory 30 days of device code and authentication transfer usage; classify each account as Teams device, developer, unknown.',
            'Week 2: create the persistent Teams device exception group with an owner; exclude Device Registration Service; publish CLI alternatives (interactive browser sign-in, port forwarding, managed identity).',
            'Weeks 2 to 3: report-only for all users; review failures twice a week; chase every unknown account.',
            'Week 4: enforce for IT and the engineering pilot; measure breakage.',
            'Week 5: enforce for all users in business hours with the AV team on standby for rooms.',
            'Week 6: enable alerting on exception group changes and on device code successes from accounts outside the group.',
          ],
          rollback: 'Set the policy back to Report-only (seconds, takes effect on the next token request). Note that sessions already broken by protocol tracking do not heal on rollback: affected devices need a fresh sign-in. For a single room, add its resource account to the exception group rather than rolling back the whole policy.',
          monitoring: [
            'Daily during enforcement: `union SigninLogs, AADNonInteractiveUserSignInLogs | where AuthenticationProtocol == "deviceCode" | summarize by UserPrincipalName, ResultType` and investigate any `ResultType == 0` outside the exception group.',
            'Count of `ResultType == 530036` per day; a rising count after day 3 means cached sessions are still failing somewhere and need a visit.',
            'Audit log alert on add-member events to the exception group.',
          ],
          risks: [
            { risk: 'A room resource account is missed and the room cannot reprovision after a password change.', mitigation: 'Reconcile the exception group against the room inventory before enforcement and on every new room deployment.' },
            { risk: 'Engineers are added to the exception group as a convenience.', mitigation: 'Exception group membership requires an owner-approved ticket; quarterly access review of the group.' },
            { risk: 'The exception is abused because it allows device code for every app from anywhere.', mitigation: 'Companion policy for the exception group: block unless from the office named locations or a filter for devices that matches the room devices.' },
            { risk: 'Device registration breaks because DRS was not excluded.', mitigation: 'Exclude `01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9` under Target resources before report-only starts, and verify with What If.' },
          ],
        },
        successCriteria: [
          'Zero successful device code sign-ins from accounts outside the exception group 14 days after enforcement.',
          'Every member of the exception group is a Teams device resource account with an owner and a ticket.',
          'No meeting room offline for more than one business hour because of the change.',
          'All developer workflows documented with a non device code alternative.',
        ],
      },
      {
        title: 'Investigating a suspected device code phishing campaign against finance staff',
        situation:
          'Several finance staff at a 1,500 person retailer report a Teams message from an "IT support" external account asking them to "verify their mailbox" by entering a code at microsoft.com/devicelogin. Two of them did. The device code block (CA-01) is still in report-only because the rollout was planned for next month.',
        objective:
          'Determine within one hour which accounts issued tokens to an attacker, contain them, and decide whether to enforce the device code block immediately.',
        planning: {
          scope: 'All accounts that received the lure, plus any account with a successful device code sign-in in the last 14 days. Mail and Teams message tracing is in scope to find all recipients.',
          stakeholders: [
            'SOC lead: owns the investigation and containment decision.',
            'Identity team: owns the emergency policy change.',
            'Messaging team: traces and removes the lure messages and blocks the external sender.',
            'Finance manager: confirms which staff interacted and handles business impact.',
          ],
          prerequisites: [
            'Security Operator or Security Administrator for risk verdicts; User Administrator to revoke sessions.',
            'Sign-in logs in Log Analytics so device code sign-ins can be pivoted by IP and session.',
            'An approved emergency change path to switch a report-only policy to On.',
          ],
          pilot: 'Not applicable to a live incident. Afterwards, run this walk as a tabletop with a test account so the team recognises the device code pattern in logs.',
          rollout: [
            'Contain the lure: remove messages, block the external sender or domain.',
            'Identify victims: device code sign-ins in the lure window.',
            'Contain victims: revoke sessions, review persistence, reset where needed (see IDP-02).',
            'Decide on emergency enforcement of the block for all users except the Teams device exception group.',
          ],
          rollback: 'If emergency enforcement breaks a critical workflow, add the specific account to the exception group with an expiry date rather than reverting the policy.',
          monitoring: [
            'For 14 days: any device code success from an IP that is not a known office egress.',
            'New inbox rules, MFA methods and app consents on the victim accounts.',
          ],
          risks: [
            { risk: 'Assuming MFA protected the victims because they used Authenticator.', mitigation: 'Device code phishing relays a genuine strong sign-in; judge by where the token was used, not by the method.' },
            { risk: 'Password reset alone leaves the attacker\'s refresh token alive.', mitigation: 'Revoke sessions first, then reset; check for registered devices and methods added by the attacker.' },
            { risk: 'Emergency enforcement drops meeting rooms.', mitigation: 'Confirm the Teams device exception group exists before switching to On.' },
          ],
        },
        investigation: [
          {
            question: 'Which accounts completed a device code sign-in during the lure window?',
            check: '`SigninLogs | where AuthenticationProtocol == "deviceCode" and ResultType == 0` for the window, project user, app, IP, ASN, device detail.',
            interpretation: 'Finance users with no history of device code usage who now have a success are presumed victims.',
          },
          {
            question: 'Where were the tokens used afterwards?',
            check: '`AADNonInteractiveUserSignInLogs` for the victims, compare `IPAddress` and `AutonomousSystemNumber` with the device code sign-in and with the user\'s normal baseline.',
            interpretation: 'Refresh activity from a hosting ASN the user has never used is the attacker. Refreshes only from the user\'s own office or home IP lean towards no use yet.',
          },
          {
            question: 'Does the report-only block show what would have happened?',
            check: 'Sign-in event → Report-only tab for the device code policy.',
            interpretation: '`Report-only: Failure` on the victim sign-ins proves the block would have stopped this campaign; use it in the emergency change justification.',
          },
          {
            question: 'What did the attacker do with the access?',
            check: 'Audit logs for new methods, devices and consents; `Get-InboxRule -IncludeHidden`; mailbox and SharePoint audit for bulk reads.',
            interpretation: 'Any persistence or bulk access is a confirmed compromise and moves to full IDP-02 containment.',
          },
          {
            question: 'Is anyone else using device code legitimately that an emergency block would break?',
            check: '30-day inventory of device code usage excluding the victims; reconcile against the room resource account list.',
            interpretation: 'If only Teams device accounts remain, enforcement is safe once they are in the exception group.',
          },
          {
            question: 'Did the lure reach people who have not reported it?',
            check: 'Teams and mail message trace for the external sender; compare recipients with the device code success list.',
            interpretation: 'Recipients with a success who did not report are still victims; recipients without a success need awareness only.',
          },
        ],
        decision: {
          title: 'Device Code Incident Decision Matrix',
          headers: ['Evidence', 'Verdict', 'Action'],
          rows: [
            ['Device code success, refresh from an unfamiliar hosting ASN', 'Compromised', 'Revoke sessions, contain per IDP-02, confirm user compromised in ID Protection.'],
            ['Device code success, all later activity from the user\'s own IPs, user confirms they entered a code', 'Token issued, use not yet seen', 'Revoke sessions anyway; the token sits on the attacker\'s device even if unused.'],
            ['Received the lure, no device code sign-in', 'Not compromised', 'Awareness message; no account action.'],
            ['Only Teams device resource accounts use device code legitimately', 'Safe to enforce', 'Switch the CA-01 policy to On now, with the Teams device exception group.'],
            ['Unknown business accounts also use device code', 'Enforce with temporary exceptions', 'Enforce, add named accounts to the exception group with an expiry and owner.'],
          ],
        },
        successCriteria: [
          'Every victim identified and sessions revoked within one hour of the first report.',
          'Device code block enforced within 24 hours with only governed exceptions.',
          'No further device code successes outside the exception group after enforcement.',
        ],
      },
    ],
  },

  // ───────────────────────────────────────────── CA-02 ─────────────────────────────────────────────
  'CA-02': {
    theory: {
      summary:
        'Legacy authentication sends a username and password with each request and has no way to carry an MFA prompt or device state. Microsoft\'s analysis attributes more than 97 percent of credential stuffing and more than 99 percent of password spray attacks to legacy protocols. A Conditional Access policy that targets the legacy **client app** types and grants **Block** removes that path. The important mental model is that Conditional Access runs **after** first-factor authentication: a blocked legacy attempt has already proved whether the password was correct. So the policy stops the attacker getting a token, but the sign-in log still tells you which passwords were valid, and that is evidence you must act on.',
      concepts: [
        {
          heading: 'How the client apps condition sorts modern from legacy',
          body: [
            'The client apps condition has four boxes: **Browser** and **Mobile apps and desktop clients** (modern authentication), and **Exchange ActiveSync clients** and **Other clients** (legacy). When you set Configure to Yes, the policy applies only to the checked types. If you leave the condition unconfigured, a new policy applies to all client app types. A legacy block therefore checks only the two legacy boxes and grants Block. Checking Browser or Mobile apps and desktop clients in a block policy for all users would block the whole organisation.',
            '**Other clients** covers basic and legacy protocols such as SMTP, Autodiscover, Exchange Online PowerShell (basic auth), EWS, IMAP4, MAPI over HTTP, Offline Address Book, Outlook Anywhere, Outlook Service, POP3 and Reporting Web Services when they authenticate without modern auth. These names describe protocols, not apps: Outlook using MAPI over HTTP with modern authentication is a modern client.',
          ],
        },
        {
          heading: 'Why a legacy block in CA still matters after Exchange retired basic auth',
          body: [
            'Exchange Online removed basic authentication for EAS, POP, IMAP, Remote PowerShell, EWS, OAB, Autodiscover and Outlook for Windows and Mac (the general date was 1 October 2022), and disabled SMTP AUTH in tenants where it was not used. SMTP AUTH client submission with basic auth is itself on a published retirement timeline. So for Exchange the service-side door is mostly shut already.',
            'The CA policy is still the right control for three reasons. It is tenant-wide and covers any resource that still accepts legacy auth, not only Exchange. It makes every legacy attempt visible in the sign-in log with a clear `AADSTS53003` result. And it is the layer that keeps working if a service-side setting changes or a new app is onboarded. Microsoft places it in phase 1 of its recommended deployment for that reason.',
          ],
        },
        {
          heading: 'All policies apply together, and why legacy clients fail other policies anyway',
          body: [
            'Every applicable policy is evaluated for a sign-in and all must be satisfied. Learn notes that legacy clients cannot do MFA and do not pass device state, so they already fail any policy that requires MFA or a compliant device. The dedicated block policy is still needed, because a legacy sign-in to an app that no grant policy covers, or by a user excluded from your MFA policy, would otherwise succeed with a password alone.',
            'This interaction also explains a trap: if you exclude a legacy-dependent account from the block policy, it is still caught by your MFA policy and still fails. The working pattern for a genuine dependency is a narrow, temporary policy set, not an exclusion from one policy.',
          ],
        },
        {
          heading: 'What a blocked legacy sign-in tells you about the password',
          body: [
            'Conditional Access is enforced after first-factor authentication. When a legacy attempt is blocked with `53003`, Entra has already validated the username and password. A wrong password fails earlier with a credential error. During a password spray this is the most valuable signal you have: every user with a `53003` on a legacy protocol from an unfamiliar IP has a password the attacker now knows, even though no token was issued.',
            'That is also why Learn says Conditional Access is not a first line of defence against denial-of-service style attacks: the first factor is always processed. Smart lockout and password protection handle that layer.',
          ],
        },
        {
          heading: 'Exchange ActiveSync specifics',
          body: [
            'When a policy blocks Exchange ActiveSync, the affected user receives a single quarantine email explaining why. Admins can scope EAS policies to platforms only through the Microsoft Graph API. If an EAS policy grants MFA, terms of use or custom controls, EAS users are blocked because basic authentication cannot satisfy those controls. Native mail apps on iOS and Android that support modern authentication sign in as **Mobile apps and desktop clients**, so re-adding the account with the OAuth flow moves them off the legacy path.',
          ],
        },
        {
          heading: 'Finding the long tail before you block',
          body: [
            'Learn\'s method is the sign-in log Client App filter on both the **interactive** and **User sign-ins (non-interactive)** tabs, plus the Sign-ins using legacy authentication workbook. The long tail is usually devices and services, not people: multifunction printers that scan to email over SMTP AUTH, line-of-business apps polling IMAP, old scripts, and monitoring tools. Each needs a migration (Graph `sendMail`, OAuth for IMAP/POP/SMTP, High Volume Email or Azure Communication Services for relay) rather than an exclusion.',
          ],
        },
      ],
      keyFacts: {
        title: 'Legacy Authentication Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Credential stuffing using legacy auth', 'More than 97 percent (Microsoft analysis)', 'The case for a tenant-wide block'],
          ['Password spray using legacy auth', 'More than 99 percent (Microsoft analysis)', 'Blocking legacy removes most spray success paths'],
          ['Client app boxes to check', '`Exchange ActiveSync clients` and `Other clients` only', 'Checking Browser or Mobile/desktop with Block locks out everyone'],
          ['Unconfigured client apps condition', 'Applies to all client app types', 'An unscoped block policy is a full outage'],
          ['When CA runs', 'After first-factor authentication', 'A `53003` on legacy means the password was correct'],
          ['Exchange Online basic auth removal', 'From 1 October 2022 (except SMTP AUTH)', 'Most remaining legacy traffic is SMTP AUTH or non-Exchange'],
          ['SMTP AUTH default', 'Disabled for organisations created after January 2020', 'Older tenants may still have it on per mailbox'],
          ['Without CA licences', 'Security defaults block legacy authentication', 'Small tenants have a fallback'],
        ],
      },
      licensing: [
        '**Entra ID P1** for Conditional Access. Tenants without it can use security defaults, which block legacy authentication.',
        '**Conditional Access Administrator** to create the policy; **Reports Reader** to run the legacy usage analysis; **Exchange Administrator** to change SMTP AUTH and authentication policies in Exchange Online.',
        'The Sign-ins using legacy authentication workbook needs sign-in logs in a Log Analytics workspace.',
      ],
      signals: [
        { source: 'SigninLogs `ClientAppUsed`', tells: 'Legacy protocol per sign-in (IMAP4, POP3, Authenticated SMTP, Exchange ActiveSync and others) with user, IP and result.' },
        { source: 'AADNonInteractiveUserSignInLogs', tells: 'Background legacy polling by apps and devices that never show up as interactive sign-ins.' },
        { source: 'Sign-ins using legacy authentication workbook', tells: 'Trend of legacy usage by protocol and user to track migration progress.' },
        { source: 'ResultType on legacy sign-ins', tells: '`53003` means password valid but blocked; credential errors mean the password was wrong. Separates exposed from safe accounts during a spray.' },
        { source: 'Sign-in event → Report-only tab', tells: 'Which legacy sign-ins the new policy would block during the pilot.' },
        { source: 'Exchange Online SMTP AUTH settings and message trace', tells: 'Which mailboxes still allow SMTP AUTH and which devices relay through them.' },
      ],
      misconceptions: [
        { myth: 'Exchange already disabled basic auth, so this policy is pointless.', reality: 'The CA block is tenant-wide, covers non-Exchange resources, makes every attempt visible, and is Microsoft\'s phase 1 baseline. SMTP AUTH is also still in use in many tenants.' },
        { myth: 'A blocked legacy sign-in means the attacker learned nothing.', reality: 'CA runs after the first factor. A `53003` on a legacy protocol confirms the password was correct; reset it.' },
        { myth: 'Excluding a printer account from the block policy fixes it.', reality: 'Legacy clients also fail any MFA or device policy that applies. Exclusions spread; migrate the device or use a narrow, time-boxed policy set.' },
        { myth: 'Native iPhone Mail is always legacy.', reality: 'Current iOS Mail supports modern authentication. Accounts set up years ago with basic auth need removing and re-adding to switch.' },
      ],
      references: [LEARN.legacy, LEARN.conditions, LEARN.exoBasic, LEARN.reportOnly, LEARN.troubleshoot, LEARN.plan],
    },
    enterpriseScenarios: [
      {
        title: 'Legacy authentication block for a 2,500 person manufacturer with scan-to-email printers and an ERP relay',
        situation:
          'A 2,500 person manufacturer across nine sites has about 90 multifunction printers that scan to email using SMTP AUTH with a shared mailbox, an ERP system that sends invoices through SMTP AUTH, and a ticketing tool that polls a support mailbox. Security wants the CA-02 block on within eight weeks; operations is worried about invoice runs failing at month end.',
        objective:
          'All legacy authentication blocked tenant-wide with no exclusions except emergency access, printers and ERP migrated to supported mail submission, and no missed invoice runs.',
        planning: {
          scope: 'In scope: all users, all resources, Exchange ActiveSync and Other clients. Out of scope of the CA policy: service principals (not affected by user policies). Printers and ERP are in scope for migration, not exclusion. The ticketing tool moves to OAuth IMAP or Graph.',
          stakeholders: [
            'Identity team: owns the policy and the legacy usage report.',
            'Messaging team: owns SMTP AUTH settings, connectors and the relay design.',
            'Site IT and the print vendor: reconfigure each printer.',
            'ERP owner: tests the new submission method in a non-production run.',
            'Finance operations: agrees the cutover date away from month end.',
          ],
          prerequisites: [
            '30 days of interactive and non-interactive sign-ins filtered by Client App, exported per protocol and account.',
            'A target relay design per sender type (High Volume Email for internal-only, Azure Communication Services or an on-premises relay for external, Graph for apps).',
            'Emergency access accounts excluded and tested.',
          ],
          pilot: 'Two weeks report-only for all users. Evidence: every `Report-only: Failure` grouped by `ClientAppUsed`, user and IP, reconciled against the printer and app inventory. Then one week enforced for one site and the identity team.',
          rollout: [
            'Weeks 1 to 2: inventory legacy usage; assign an owner and migration path to every account.',
            'Weeks 2 to 5: migrate printers site by site and the ERP in a test run; move the ticketing tool to OAuth.',
            'Weeks 3 to 6: policy in report-only; weekly review until legacy failures fall to known items only.',
            'Week 6: enforce for one site plus IT.',
            'Week 7: enforce for all users on a date at least five business days from month end.',
            'Week 8: switch off SMTP AUTH on mailboxes that no longer need it.',
          ],
          rollback: 'Switch the policy to Report-only (immediate for new token requests). For a single critical sender that fails, the faster fix is reverting that sender to its old configuration while the policy stays on only if it no longer depends on legacy auth; otherwise use report-only for the shortest time possible and record the gap.',
          monitoring: [
            '`SigninLogs | where ClientAppUsed !in ("Browser","Mobile Apps and Desktop clients") | summarize count() by ClientAppUsed, UserPrincipalName, ResultType` daily during enforcement.',
            'Alert: any legacy sign-in with `ResultType == 0` after enforcement (should be zero).',
            'Alert: legacy `53003` from an IP outside your sites, which indicates a valid password in attacker hands.',
          ],
          risks: [
            { risk: 'Invoice run fails because the ERP was not migrated in time.', mitigation: 'ERP cutover tested in a non-production run and scheduled before enforcement; enforcement date away from month end.' },
            { risk: 'Someone checks Browser in the client apps condition by mistake.', mitigation: 'Peer review of the policy JSON before switching to On; What If test with a browser sign-in should show the policy as not applying.' },
            { risk: 'A shared printer mailbox password is reused and exposed.', mitigation: 'Retire the shared mailbox credential once printers move to a relay that does not need it.' },
            { risk: 'Unknown legacy senders appear after enforcement.', mitigation: 'Daily report of blocked legacy attempts for two weeks; each one gets an owner.' },
          ],
        },
        successCriteria: [
          'Zero successful legacy sign-ins 14 days after enforcement.',
          'No exclusions on the policy other than emergency access accounts.',
          'All printers and the ERP sending through supported methods, with no missed invoice runs.',
          'SMTP AUTH disabled on every mailbox that no longer needs it.',
        ],
      },
      {
        title: 'Password spray hitting the legacy endpoint after the block is on',
        situation:
          'Two weeks after enforcing CA-02, the SOC sees thousands of failed legacy sign-ins overnight against about 600 accounts from a few hundred IPs. Most are credential failures, but around 40 accounts show `53003` on `Authenticated SMTP` and `IMAP4`. The service desk asks whether this is a problem since "the policy blocked it".',
        objective:
          'Separate accounts whose password the attacker now knows from accounts that are safe, reset exposed credentials within four hours, and confirm no token was issued.',
        planning: {
          scope: 'All accounts targeted in the spray window, plus any account with a legacy `53003` from an external IP in the last 7 days.',
          stakeholders: [
            'SOC analyst: runs the triage and owns the verdicts.',
            'Identity team: forces password changes and checks risk state.',
            'Service desk: handles user calls after resets.',
            'Messaging team: confirms no mailbox access succeeded.',
          ],
          prerequisites: [
            'Sign-in logs in Log Analytics with at least 30 days retention.',
            'User Administrator or Authentication Administrator for password actions; Security Operator for risk verdicts.',
            'Smart lockout and Entra password protection reviewed (they act on the first factor, which CA does not).',
          ],
          pilot: 'Not applicable. Save the queries below as a hunting query or analytics rule so the next spray is triaged automatically.',
          rollout: [
            'Group spray results by account and result code.',
            'Force password changes for every account with a legacy `53003` from attacker IPs.',
            'Check those accounts for any successful modern sign-in from the same IPs.',
            'Tune detection and lockout; communicate to affected users.',
          ],
          rollback: 'Not applicable; password resets are not rolled back. If a reset hits a service account by mistake, coordinate with its owner and move it to a supported credential type.',
          monitoring: [
            'Analytics rule: legacy `ResultType == 53003` from an IP with more than 20 distinct users in one hour.',
            'For 14 days: any successful sign-in for the exposed accounts from a new ASN.',
          ],
          risks: [
            { risk: 'Treating `53003` as harmless.', mitigation: 'Policy: a legacy `53003` from an external IP is a confirmed valid password and triggers a reset.' },
            { risk: 'Attacker reuses the valid password on a modern client where only a weak MFA method stands in the way.', mitigation: 'Check modern sign-ins from the same IPs; require MFA strength (CA-03) for all users.' },
            { risk: 'Mass resets overload the service desk.', mitigation: 'Use the user risk policy with self-service remediation where possible; brief the desk before resets.' },
          ],
        },
        investigation: [
          {
            question: 'Which result codes did each targeted account get?',
            check: '`SigninLogs | where ClientAppUsed !in ("Browser","Mobile Apps and Desktop clients") | summarize make_set(ResultType) by UserPrincipalName`.',
            interpretation: 'Only credential failures: password not known. Any `53003`: the password was correct and CA stopped the token.',
          },
          {
            question: 'Did any legacy attempt succeed?',
            check: 'Same query filtered on `ResultType == 0`.',
            interpretation: 'Any success means an exclusion or misconfiguration exists; treat as compromise and fix the policy scope immediately.',
          },
          {
            question: 'Was the same valid password used on a modern client?',
            check: 'Modern `SigninLogs` for the exposed users from the spray IPs; look at `AuthenticationRequirement` and `ConditionalAccessStatus`.',
            interpretation: 'An interrupted MFA prompt from the spray IP means the attacker tried; a success means compromise and IDP-02 containment.',
          },
          {
            question: 'Are the exposed accounts linked by anything?',
            check: 'Compare department, creation date, last password change and whether they are shared or service mailboxes.',
            interpretation: 'Old, never-changed passwords or shared mailboxes point to a policy fix (password rotation, removing shared credentials).',
          },
          {
            question: 'Did ID Protection raise risk on these accounts?',
            check: 'Risky users and risk detections (for example Password spray) for the exposed accounts.',
            interpretation: 'A Password spray detection confirms the pattern; user risk policy can force secure password change at next sign-in.',
          },
        ],
        decision: {
          title: 'Spray Triage Matrix',
          headers: ['Evidence', 'Verdict', 'Action'],
          rows: [
            ['Only credential failures on legacy protocols', 'Password not exposed', 'No account action; monitor.'],
            ['Legacy `53003` from attacker IP, no modern success', 'Password exposed, no token issued', 'Force password change; check MFA methods are strong.'],
            ['Legacy `53003` plus modern sign-in interrupted at MFA from the same IP', 'Active attempt, contained by MFA', 'Force password change; confirm sign-in compromised if risk raised.'],
            ['Any successful sign-in from the spray IPs', 'Compromised', 'Full IDP-02 containment; review CA scope for the gap.'],
            ['Legacy success at all', 'Policy gap', 'Find the exclusion or condition gap and close it the same day.'],
          ],
        },
        successCriteria: [
          'All accounts with a legacy `53003` from spray IPs have new passwords within four hours.',
          'No successful legacy sign-in in the window.',
          'A saved analytics rule raises the next spray automatically.',
        ],
      },
    ],
  },

  // ───────────────────────────────────────────── CA-03 ─────────────────────────────────────────────
  'CA-03': {
    theory: {
      summary:
        'Not all MFA is equal. Push approvals, one-time codes and SMS can all be relayed in real time by an attacker-in-the-middle proxy, because the user is approving something they cannot see is fake. **Phishing-resistant** methods (passkeys and FIDO2 keys, Windows Hello for Business or platform credentials, and multifactor certificate-based authentication) bind the sign-in to the real Microsoft origin, so a proxy cannot complete them. **Authentication strengths** let a Conditional Access policy demand a specific set of method combinations instead of "any MFA". The safe deployment pattern is two layers: phishing-resistant strength for privileged roles, MFA strength for everyone, with a tightly scoped bootstrap path (usually a Temporary Access Pass) so that people can register a strong method without being locked out by the policy that requires it.',
      concepts: [
        {
          heading: 'What an authentication strength is, and what it is not',
          body: [
            'An authentication strength is a list of allowed method **combinations**. It is a grant control: Conditional Access checks the methods recorded in the session and, if they are not in the list, prompts for one that is. It sits on top of the **Authentication methods** policy, which decides which methods users may register and use at all. A strength cannot allow a method the methods policy has disabled.',
            'Because CA runs after initial authentication, a strength does not stop the user entering a password first. With Phishing-resistant MFA required, a user can type their password but must then use a phishing-resistant method before they get a token. One known limitation: if a user signs in with a password and the strength requires Windows Hello for Business, they are not prompted for WHfB. They need to restart and choose Sign-in options. This produces many "I have WHfB and I am still blocked" tickets.',
          ],
        },
        {
          heading: 'The three built-in strengths',
          body: [
            '**MFA strength** contains every combination that satisfies "Require multifactor authentication", including password plus something you have (SMS, voice, push, OATH tokens), Temporary Access Pass and federated MFA. **Passwordless MFA strength** adds the constraint of no password: FIDO2, WHfB or platform credential, multifactor CBA and Authenticator phone sign-in. **Phishing-resistant MFA strength** keeps only FIDO2, WHfB or platform credential and multifactor CBA. Built-in strengths cannot be edited and Microsoft updates them as methods are added.',
            'Temporary Access Pass appears only in the MFA strength. That is deliberate: it is a bootstrap credential for registering stronger methods, not a phishing-resistant method. If you need TAP to satisfy a phishing-resistant policy during onboarding, create a custom strength and scope it to the registration user action, not to admin access in general.',
          ],
        },
        {
          heading: 'How strengths combine with other policies',
          body: [
            'All applicable policies must be satisfied. If one policy requires MFA strength for all users and another requires phishing-resistant strength for admins, an admin must satisfy the stronger one, because a phishing-resistant method also satisfies MFA strength. You cannot put **Require multifactor authentication** and **Require authentication strength** in the same policy, because the built-in MFA strength is equivalent to the classic control. Migrating means replacing the checkbox with the strength, not adding to it.',
            'Grant controls inside one policy combine with the operator you choose. "Require all" means the user must meet every selected control; "require one" means any. For a strength plus a compliant device for admins, "require all" is usually the intent. Learn also documents that when multiple grant controls apply, they are prompted in a fixed order (MFA first, then device, then other controls), so logs show an "interrupt" for MFA before later controls are evaluated.',
          ],
        },
        {
          heading: 'Targeting privileged roles correctly',
          body: [
            'Policies can include **Directory roles**, but Learn warns that only built-in roles assigned at tenant scope are supported. Roles scoped to an administrative unit and custom roles are not enforced. Microsoft\'s recommended minimum list for phishing-resistant MFA is 14 roles: Global, Application, Authentication, Billing, Cloud Application, Conditional Access, Exchange, Helpdesk, Password, Privileged Authentication, Privileged Role, Security, SharePoint and User Administrator.',
            'Role-targeted and group-targeted policies are evaluated when a token is issued. A user who activates a PIM role keeps their existing token and is not subject to the role-targeted policy until they get a new one. That is why Learn recommends triggering Conditional Access during PIM activation (an authentication context on activation) rather than relying on directory role assignment alone. Including your role-assignable PIM groups in the policy closes part of the gap; authentication context on activation closes the rest.',
          ],
        },
        {
          heading: 'The bootstrap problem and the registration user action',
          body: [
            'A user who has only a push method cannot register a passkey if every route to `My Security Info` already requires a passkey. The pattern is a separate policy on the **Register security information** user action that allows a one-time TAP (via a custom strength) only from trusted locations, while admin access to everything else requires phishing-resistant strength. Report-only cannot evaluate policies that target user actions, so test the registration policy with real test accounts rather than relying on report-only results.',
          ],
        },
        {
          heading: 'External users and strengths',
          body: [
            'Strengths apply to guests too, but only to external users who authenticate with Microsoft Entra ID. Email one-time passcode, SAML/WS-Fed and Google federation guests must be handled with the classic MFA control. When inbound MFA trust is on, the guest\'s home-tenant methods count, and the set of acceptable home-tenant methods is wider (FIDO2, WHfB and CBA count from the home tenant, but cannot be registered in the resource tenant). See CA-07.',
          ],
        },
      ],
      keyFacts: {
        title: 'Authentication Strength Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Built-in strengths', 'MFA, Passwordless MFA, Phishing-resistant MFA', 'Built-ins cannot be modified; create custom strengths for special cases'],
          ['Phishing-resistant methods', 'FIDO2 / passkey, WHfB or platform credential, multifactor CBA', 'Push, OTP, SMS and TAP do not satisfy it'],
          ['Temporary Access Pass', 'In MFA strength only', 'Bootstrap needs a custom strength scoped to registration'],
          ['Require MFA + Require strength in one policy', 'Not supported', 'Replace the checkbox when migrating'],
          ['Directory role targeting', 'Built-in roles at tenant scope only', 'AU-scoped and custom roles are not enforced'],
          ['Role or group policy evaluation', 'At token issuance', 'PIM activation needs a new token or an authentication context'],
          ['Email one-time passcode guests', 'Not supported by strengths', 'Use the classic MFA control for those guests'],
          ['Microsoft minimum role list', '14 privileged built-in roles', 'Includes Password, Authentication and Privileged Authentication Administrator'],
        ],
      },
      licensing: [
        '**Entra ID P1** for Conditional Access and authentication strengths.',
        '**Conditional Access Administrator** to create strengths and policies. **Authentication Policy Administrator** to change the Authentication methods policy. **Authentication Administrator** or **Privileged Authentication Administrator** to issue TAPs (privileged for admin targets).',
        'PIM (Entra ID P2 or ID Governance) if you use authentication context on role activation.',
      ],
      signals: [
        { source: 'SigninLogs `AuthenticationDetails`', tells: 'Which method satisfied each step, so you can prove admins actually use phishing-resistant methods.' },
        { source: 'Sign-in event → Conditional Access tab', tells: 'Whether the strength control was satisfied and which policy demanded it.' },
        { source: 'User registration details report (`Get-MgReportAuthenticationMethodUserRegistrationDetail`)', tells: 'Which admins are passwordless capable and which methods they registered, before you enforce.' },
        { source: 'AuditLogs (security info registered, TAP created)', tells: 'Bootstrap activity: who issued a TAP to whom and when a passkey was added.' },
        { source: 'Report-only tab during pilot', tells: 'Admins who would hit `Report-only: User action required` because they lack a strong method.' },
        { source: 'PIM activation history', tells: 'Activations that happened in sessions not yet evaluated against the role policy.' },
      ],
      misconceptions: [
        { myth: 'Number matching makes Authenticator push phishing resistant.', reality: 'Number matching defeats blind approval fatigue but an attacker-in-the-middle proxy can still relay the number. Only origin-bound methods are in the phishing-resistant strength.' },
        { myth: 'Selecting all admin roles covers every admin.', reality: 'Only built-in roles assigned at tenant scope are enforced. Admins with AU-scoped or custom roles need group-based targeting.' },
        { myth: 'An admin who activates a role in PIM is immediately under the admin policy.', reality: 'Role-targeted policies apply at token issuance. Use authentication context on activation to force evaluation at that moment.' },
        { myth: 'Report-only will show whether the registration bootstrap policy works.', reality: 'Report-only does not evaluate policies that target user actions such as Register security information. Test with real accounts.' },
      ],
      references: [LEARN.authStrengths, LEARN.grant, LEARN.adminPortalMfa, LEARN.policies, LEARN.reportOnly, LEARN.emergency],
    },
    enterpriseScenarios: [
      {
        title: 'Phishing-resistant MFA for 180 administrators in a 3,000 person insurance broker, including MSP admins',
        situation:
          'A 3,000 person insurance broker has about 150 internal admins (many through PIM) and 30 MSP engineers who administer through delegated access. Most use Authenticator push. A red team showed an attacker-in-the-middle kit capturing an admin session in minutes. The board wants phishing-resistant MFA for all privileged access within one quarter.',
        objective:
          'Every privileged sign-in satisfies Phishing-resistant MFA strength, every admin has two registered phishing-resistant methods, and no admin is locked out during the change.',
        planning: {
          scope: 'In scope: Microsoft\'s 14 recommended roles plus any other built-in privileged role in use, assigned directly or through PIM role-assignable groups, all resources. Admins with AU-scoped or custom roles are included through a group because role targeting does not cover them. Out of scope: emergency access accounts (they already use FIDO2 keys and are excluded and monitored). MSP engineers authenticate in their own tenant, so they are handled through cross-tenant MFA trust and the partner\'s own policy rather than this tenant\'s role policy.',
          stakeholders: [
            'Identity architect: owns the strengths, the policies and the bootstrap design.',
            'Security operations: issues TAPs and verifies identity before issuing.',
            'Procurement: supplies FIDO2 keys for admins without suitable devices.',
            'MSP account manager: confirms the partner enforces phishing-resistant MFA for its engineers.',
            'Change advisory board: approves the cut-over and the rollback plan.',
          ],
          prerequisites: [
            'Passkey (FIDO2) and WHfB enabled in the Authentication methods policy for the admin group.',
            'Registration report showing each admin\'s current methods.',
            'Custom strength "Phishing-resistant or one-time TAP" for the registration bootstrap policy.',
            'Bootstrap policy on the Register security information user action, limited to trusted locations.',
            'Two emergency access accounts with FIDO2, validated in the last 90 days.',
          ],
          pilot: 'Three weeks with the identity team (10 admins). Evidence: every pilot admin registers two phishing-resistant methods, sign-in logs show only phishing-resistant methods in `AuthenticationDetails`, and the bootstrap TAP flow is tested end to end with a new admin account. Report-only for the full admin population runs at the same time to count admins who would see `User action required`.',
          rollout: [
            'Weeks 1 to 2: enable methods, publish the bootstrap policy, start issuing keys and TAPs.',
            'Weeks 2 to 5: report-only for all admins; chase every admin still showing `User action required`.',
            'Week 5: enforce for Global and Privileged Role Administrators.',
            'Week 7: enforce for the remaining 12 roles and the AU-scoped admin group.',
            'Week 9: add authentication context on PIM activation for Tier-0 roles.',
            'Week 10: remove push from the methods allowed for the admin group where policy permits.',
          ],
          rollback: 'Switch the enforced policy to Report-only (immediate for new token requests). For one locked-out admin, issue a one-time TAP through the bootstrap policy rather than excluding them from the admin policy.',
          monitoring: [
            'Weekly: admins whose last sign-in used a non phishing-resistant method (`AuthenticationDetails` method not in FIDO2, WHfB, CBA).',
            'Daily: TAP creation events for admin accounts, each matched to a ticket.',
            'Alert: any change to the admin policy or the strengths (AuditLogs, Conditional Access category).',
          ],
          risks: [
            { risk: 'Admin with only push is locked out at enforcement.', mitigation: 'Report-only count must reach zero `User action required` before each phase; bootstrap TAP path tested.' },
            { risk: 'TAP issuance becomes a social engineering target.', mitigation: 'Identity verification by video call or in person before issuing; one-time, short-lived TAP; alert on issuance.' },
            { risk: 'Admins sign in with password and are not offered WHfB.', mitigation: 'User guidance to choose Sign-in options; prefer passkeys on admin devices.' },
            { risk: 'PIM activations happen inside old sessions.', mitigation: 'Authentication context on activation forces a fresh evaluation.' },
          ],
        },
        successCriteria: [
          '100 percent of privileged sign-ins in the last 30 days satisfied Phishing-resistant MFA strength.',
          'Every admin has at least two phishing-resistant methods registered.',
          'Zero admin lockouts requiring policy rollback.',
          'Every TAP issued to an admin matches a ticket.',
        ],
      },
      {
        title: 'Admin blocked with "You cannot access this right now" after the phishing-resistant policy went live',
        situation:
          'The morning after the admin policy was enforced, a SharePoint administrator reports a loop: they enter their password, approve Authenticator, and then see an error asking for a different method. A second admin on a MacBook says their YubiKey "used to work". A third, an Exchange admin who works through an administrative unit, is not prompted at all, which worries the security lead more than the lockouts.',
        objective:
          'Fix each case with the least privilege change, and prove the policy covers every admin it should.',
        planning: {
          scope: 'The three reported admins, plus a coverage check of every admin account against the policy.',
          stakeholders: [
            'Identity engineer: investigates each sign-in and owns the fix.',
            'Security operations: issues TAPs after identity verification.',
            'Security lead: approves any scope change to the admin policy.',
            'Service desk: routes admin lockout calls to the identity team and never resets methods without verification.',
          ],
          prerequisites: [
            'Reports Reader to read sign-in events; Authentication Administrator to issue TAPs.',
            'Bootstrap registration policy in place.',
          ],
          pilot: 'Not applicable. Add the coverage check to the monthly CA review.',
          rollout: [
            'Triage each admin from the sign-in event Conditional Access tab.',
            'Apply the per-case fix (TAP and registration, sign-in options guidance, key allow list).',
            'Run the coverage check of all role assignments at every scope.',
            'Add the AU-scoped and custom role admins group to the policy in report-only, then enforce after 48 hours.',
            'Add the coverage check to the monthly Conditional Access review.',
          ],
          rollback: 'No policy rollback needed for individual cases; fixes are per user. The scope expansion for AU-scoped admins goes in as report-only first and can be removed from the include list in seconds.',
          monitoring: [
            'For one week: `SigninLogs | where ConditionalAccessStatus == "failure"` for admin accounts, grouped by policy.',
            'Monthly: admins (any role scope) whose sign-ins show the admin policy as Not applied.',
          ],
          risks: [
            { risk: 'Fixing the loop by excluding the admin from the policy.', mitigation: 'Exclusions for admins require security lead approval; the standard fix is TAP plus registration.' },
            { risk: 'Missing admins outside role targeting.', mitigation: 'Coverage check compares all role holders (any scope) with policy scope.' },
            { risk: 'A TAP is issued to an attacker impersonating a locked-out admin.', mitigation: 'Identity verification by video or in person before any TAP; alert on TAP creation for admin accounts.' },
          ],
        },
        investigation: [
          {
            question: 'What does the Conditional Access tab say for the looping SharePoint admin?',
            check: 'Sign-in event → Conditional Access tab → admin policy → grant controls. Then Authentication details.',
            interpretation: 'Authentication strength not satisfied with Authenticator push as the only method means the admin has no phishing-resistant method registered.',
          },
          {
            question: 'Does the admin have any phishing-resistant method?',
            check: 'User → Authentication methods, or the registration details report (`IsPasswordlessCapable`, methods registered).',
            interpretation: 'None registered: issue a one-time TAP and have them register a passkey through the bootstrap policy.',
          },
          {
            question: 'Why does the YubiKey on the MacBook fail?',
            check: 'Authentication details: was a FIDO2 method attempted? Is FIDO2 still enabled for this user in the methods policy, and do key restrictions (AAGUID allow list) include this key model?',
            interpretation: 'FIDO2 not attempted: user signed in with password and was not offered the key; guide them to Sign-in options. Key restricted: update the allow list or issue an approved key.',
          },
          {
            question: 'Why was the Exchange admin not prompted at all?',
            check: 'Role assignments for that user: scope column. Sign-in event → Conditional Access tab shows the admin policy as Not applied.',
            interpretation: 'Exchange Administrator assigned at an administrative unit scope. CA role targeting does not enforce AU-scoped roles: this is a coverage gap, not a fix for the user.',
          },
          {
            question: 'Are there other admins outside policy scope?',
            check: 'List all role assignments at any scope and custom role holders; compare with policy role list and included groups.',
            interpretation: 'Any admin with an AU-scoped or custom role must be added through a security group to the policy.',
          },
          {
            question: 'Did any admin get access during PIM activation without the strength?',
            check: 'PIM activation times vs the sign-in that issued the token used afterwards.',
            interpretation: 'Activation inside an older session means the role policy did not run; add authentication context on activation.',
          },
        ],
        decision: {
          title: 'Admin Strength Failure Matrix',
          headers: ['Evidence', 'Cause', 'Fix'],
          rows: [
            ['Strength not satisfied, only push or OTP registered', 'No phishing-resistant method', 'Verify identity, issue one-time TAP, register a passkey.'],
            ['Strength not satisfied, FIDO2 registered but not attempted', 'Password-first sign-in, not prompted', 'Sign-in options → security key; prefer passkey-first sign-in.'],
            ['FIDO2 attempted and rejected', 'Key restrictions or method disabled', 'Fix the methods policy or issue an approved key.'],
            ['Admin policy Not applied, role assigned at AU scope', 'Coverage gap', 'Add an AU-admins group to the policy include list.'],
            ['Token issued before PIM activation used for admin work', 'Evaluation timing', 'Authentication context on PIM activation.'],
          ],
        },
        successCriteria: [
          'All three admins working without any exclusion.',
          'Coverage check shows every role holder, any scope, in policy scope.',
          'No admin sign-in in the following week satisfied only MFA strength.',
        ],
      },
    ],
  },

  // ───────────────────────────────────────────── CA-04 ─────────────────────────────────────────────
  'CA-04': {
    theory: {
      summary:
        'MFA proves who the user is. A device control proves **where** the session lives. Requiring a compliant or hybrid joined device means a stolen password, and in many cases a stolen session cookie, is useless from the attacker\'s own machine, because Entra cannot see a registered, managed device behind the request. On phones you often cannot or should not manage the whole device, so **app protection policies** (MAM) protect the corporate data inside approved apps instead. **Token Protection** goes one step further on supported platforms by accepting only sign-in session tokens that are cryptographically bound to the device. The hard parts are mechanical: getting the device identity to Conditional Access through every browser and app, choosing the right AND/OR operator, handling platforms that can be spoofed, and not locking new devices out of the enrolment that would make them compliant.',
      concepts: [
        {
          heading: 'How device state reaches Conditional Access',
          body: [
            'A device control can only be satisfied if the sign-in carries a device identity that Entra trusts. On Windows that comes from the Primary Refresh Token through the platform broker; on iOS, Android and macOS the device is identified with a client certificate provisioned at registration, which is why users see a certificate prompt in the browser the first time. A device must be registered in Entra before Intune can mark it compliant, and compliance itself comes from Intune (or a supported third-party compliance partner for Windows).',
            'Browsers matter. Learn lists Edge, Chrome and Firefox 91+ on Windows 10 and later, with conditions: Chrome needs the `CloudApAuthEnabled` policy (Chrome 111+) or the Microsoft Single Sign On extension, Firefox needs "Allow Windows single sign-on for Microsoft, work, and school accounts", and Edge needs the user signed in to the browser profile. The device check fails in private browsing or with cookies disabled, and Edge InPrivate is always treated as a noncompliant device. Most "compliant laptop blocked" tickets are one of these, not a compliance problem.',
          ],
        },
        {
          heading: 'Grant operators: require all versus require one',
          body: [
            'Inside one policy, grant controls combine with an operator. **Require all the selected controls** (AND) is the default. **Require one of the selected controls** (OR) lets any selected control satisfy the policy. For desktops, "compliant device OR hybrid joined device" is the common pattern because cloud-only Entra joined devices are never hybrid joined, so AND would block them.',
            'Across policies there is no operator: every applicable policy must be satisfied, and a Block anywhere wins. So if a separate policy requires MFA for all users, the effective requirement on a desktop is MFA AND (compliant OR hybrid). When controls are prompted, the order is fixed: MFA, compliant device, hybrid joined device, approved client app, app protection policy, password change, terms of use, then custom controls. The sign-in log may therefore show an MFA interrupt before the device result.',
          ],
        },
        {
          heading: 'Device platforms are not verified, so close the gaps',
          body: [
            'The device platform condition comes from information the device sends, such as the user agent, and Learn warns that it is not verified. A policy that requires compliance only for Windows and macOS can be bypassed by a client that claims to be something else. Microsoft\'s recommendation is a companion policy that includes any device platform, excludes the platforms you support, and blocks. Combined with a compliant-device requirement for all known platforms, that leaves no unclaimed platform.',
            'There are platform limits on controls too: macOS and Linux are not supported when **Require approved client app** or **Require app protection policy** are the only grant controls, or when you use **Require all the selected controls** with them. Keep mobile MAM policies scoped to iOS and Android.',
          ],
        },
        {
          heading: 'App protection for phones and BYOD',
          body: [
            '**Require app protection policy** checks that an Intune app protection policy is present on the client app before access. It needs the device registered through a broker app (Authenticator on iOS, Company Portal on Android), and the user is sent to the store if the broker is missing. It is generally available on iOS and Android and in preview for Edge on Windows. **Require approved client app** is retiring in early March 2026: Microsoft asks you to move policies that use only that grant to approved app OR app protection policy, and to use only app protection policy for new policies.',
            'App protection does not work for external users, because their device can only be registered with their home tenant. For guests, use app-enforced restrictions in the browser instead (see CA-07).',
          ],
        },
        {
          heading: 'The enrolment chicken-and-egg problem',
          body: [
            'Learn\'s troubleshooting guide lists "Require device to be marked as compliant" for all users and all resources as a configuration to avoid: users who have not enrolled are blocked from everything, including the Intune portal, and an admin without an enrolled device is blocked from fixing the policy. Plan the enrolment path first: exclude what enrolment and registration need, keep emergency access accounts excluded, and roll out compliance after devices are enrolled rather than as the trigger for enrolment.',
            'There is one built-in exception worth knowing: Microsoft Authenticator\'s delegated use of `UserAuthenticationMethod.ReadWrite` to register credentials is not blocked by the compliant device control, so users can still register Authenticator from a phone that is not compliant.',
          ],
        },
        {
          heading: 'Report-only has a visible side effect for device policies',
          body: [
            'Report-only normally changes nothing for the user. The exception is device compliance: report-only policies that require a compliant device can prompt users on macOS, iOS and Android to pick a device certificate during evaluation, repeatedly, until the device is compliant. Learn recommends excluding those platforms from report-only device compliance policies. Plan a Windows report-only phase first, then a short enforced pilot for mobile and Mac with volunteer users.',
          ],
        },
        {
          heading: 'Token Protection: binding the session token to the device',
          body: [
            'Token Protection is a session control that makes Entra accept only device-bound sign-in session tokens (such as the PRT) from supported applications. A stolen token then cannot be replayed from another device. It requires Entra ID P1. For native apps it can be enforced on Exchange Online, SharePoint Online and Teams, plus Azure Virtual Desktop and Windows 365 on Windows; Learn now lists native app support on Windows, iOS/iPadOS and macOS (Apple requires MDM-managed devices and the Enterprise SSO plug-in). Browser support is limited to selected web apps that access Azure Resource Manager, in preview.',
            'The Windows deployment guide sets the policy shape: select only Exchange Online, SharePoint Online and Teams Services (not the Office 365 group), platform Windows, client apps **Mobile apps and desktop clients only** (leaving Browser selected can block MSAL.js apps such as Teams web). Unsupported devices include Surface Hub, Windows Teams Rooms, Autopilot self-deploying devices, bulk-enrolled devices and Entra joined Cloud PCs and AVD session hosts. The `Token Protection - Sign In Session` field and `TokenProtectionStatusDetails` status codes (1002 no device state, 1003 device state does not meet requirements, 1006 unsupported OS, 1008 client not using the broker) tell you why a request was unbound.',
          ],
        },
      ],
      keyFacts: {
        title: 'Device Control Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Chrome on Windows', 'Chrome 111+ with `CloudApAuthEnabled`, or the SSO extension', 'Without it Chrome sends no device identity and fails device policies'],
          ['Firefox on Windows', 'Firefox 91+ with Windows SSO setting enabled', 'Same failure mode as Chrome'],
          ['Edge InPrivate', 'Treated as noncompliant', 'Private browsing never satisfies a device control'],
          ['Default grant operator', 'Require all the selected controls', 'Compliant AND hybrid blocks cloud-only devices'],
          ['Require approved client app', 'Retiring early March 2026', 'Migrate to app protection policy'],
          ['Report-only compliant device policies', 'Can prompt for certificates on macOS, iOS, Android', 'Exclude those platforms from report-only'],
          ['Token Protection licence', 'Entra ID P1', 'Not a P2-only feature'],
          ['Unbound token status 1003', 'Device state does not meet token protection requirements', 'Often an unsupported registration type; exclude by device filter'],
        ],
      },
      licensing: [
        '**Entra ID P1** for Conditional Access device controls and Token Protection; **Microsoft Intune** for compliance and app protection policies.',
        '**Conditional Access Administrator** for policies; **Intune Administrator** (or a scoped Intune role) for compliance and app protection policies; **Cloud Device Administrator** to manage device objects.',
        'Log Analytics for the token protection and compliance KQL in non-interactive logs.',
      ],
      signals: [
        { source: 'SigninLogs `DeviceDetail`', tells: 'Device ID, isCompliant, isManaged, trustType, OS and browser for each sign-in; an empty device ID means no device identity reached Entra.' },
        { source: 'Sign-in event → Conditional Access tab', tells: 'Which device control failed (`53000` noncompliant, `53001` not hybrid joined, `53002` not approved app, `53009` app protection needed).' },
        { source: 'Intune device compliance report', tells: 'Which setting made a device noncompliant and when it last checked in.' },
        { source: 'AADNonInteractiveUserSignInLogs `TokenProtectionStatusDetails`', tells: 'Bound or unbound status and the status code for each token protection request.' },
        { source: 'Policy impact and Report-only tab', tells: 'Users and apps that would fail the device policy before enforcement (Windows first).' },
        { source: 'Intune app protection reports', tells: 'Which users have protected apps and which app versions check in.' },
      ],
      misconceptions: [
        { myth: 'If Intune says the device is compliant, Conditional Access will pass it.', reality: 'Only if the sign-in carries the device identity. Chrome without `CloudApAuthEnabled`, private browsing or an Edge profile that is not signed in all arrive without it.' },
        { myth: 'Scoping the policy to Windows and macOS covers the estate.', reality: 'Platform comes from unverified signals. Add a policy that blocks every platform you do not support.' },
        { myth: 'Report-only device policies are invisible to users.', reality: 'They can trigger repeated certificate prompts on macOS, iOS and Android. Exclude those platforms from report-only.' },
        { myth: 'Token Protection works for every app on every device.', reality: 'It covers specific resources and native apps on supported, properly registered devices. Unsupported devices and apps are blocked if you include them.' },
      ],
      references: [LEARN.grant, LEARN.conditions, LEARN.troubleshoot, LEARN.reportOnly, LEARN.tokenProtection, LEARN.tokenProtectionWin, LEARN.policies],
    },
    enterpriseScenarios: [
      {
        title: 'Compliant device and MAM rollout for a 6,000 person logistics company with a mixed fleet',
        situation:
          'A 6,000 person logistics company has 3,500 Windows laptops (a mix of hybrid joined and Entra joined), 400 Macs, 2,000 corporate iPhones in Intune and about 1,500 staff who use personal Android or iOS phones for Teams and Outlook. A token theft incident last year (a session cookie replayed from an overseas VPS) prompted the board to require managed devices for desktops and protected apps on phones.',
        objective:
          'Desktop access to Microsoft 365 requires a compliant or hybrid joined device, mobile access requires an app protection policy, unknown platforms are blocked, and no user loses access for more than one business day.',
        planning: {
          scope: 'In scope: all employees, all resources. Desktop policy: Windows and macOS, compliant OR hybrid joined. Mobile policy: iOS and Android, app protection policy. Unknown platform policy: block. Out of scope: emergency access accounts, external users (handled by CA-07 browser restrictions because they cannot enrol), and service principals.',
          stakeholders: [
            'Identity team: owns the three policies and the report-only analysis.',
            'Endpoint team: owns compliance and app protection policies, Chrome and Firefox SSO settings.',
            'Service desk: owns the "blocked device" runbook and enrolment help.',
            'HR and works council: approve the BYOD app protection approach (no device wipe, app data only).',
            'Communications: user guidance per platform and timeline.',
          ],
          prerequisites: [
            'Compliance policies assigned and reporting; target of 98 percent of active Windows devices compliant before enforcement.',
            '`CloudApAuthEnabled` deployed to Chrome and the Windows SSO setting to Firefox.',
            'App protection policies assigned to Outlook, Teams, Edge and the Office apps for iOS and Android.',
            'Enrolment path tested for new Autopilot devices with the policies in place.',
            'Emergency access accounts excluded from all three policies.',
          ],
          pilot: 'Report-only for Windows only (to avoid certificate prompts on Mac and mobile) for two weeks; evidence: `Report-only: Failure` grouped by OS, browser and empty device ID. Then a one-week enforced pilot of 200 volunteers across all platforms, measuring tickets per 100 users and time to fix.',
          rollout: [
            'Weeks 1 to 2: Windows report-only; fix browser SSO gaps and noncompliant devices found.',
            'Week 3: enforced pilot across all platforms with 200 volunteers.',
            'Week 4: enforce the unknown platform block for all users.',
            'Weeks 5 to 6: enforce desktop policy by business unit, 1,000 users per wave.',
            'Weeks 7 to 8: enforce mobile app protection policy, starting with corporate iPhones, then BYOD.',
            'Week 9: retire any policy still using only Require approved client app.',
          ],
          rollback: 'Each wave is a group include on the policy; removing the wave group from the include list restores access on the next token request. Full rollback is switching the policy to Report-only. Avoid adding users to exclusions as a fix; remove them from the wave group instead so the exception is visible.',
          monitoring: [
            '`SigninLogs | where ResultType in (53000, 53001, 53002, 53009) | summarize count() by tostring(DeviceDetail.operatingSystem), tostring(DeviceDetail.browser), EmptyDevice = isempty(tostring(DeviceDetail.deviceId))` daily; a rising empty-device count means a browser SSO gap.',
            'Threshold: more than 2 percent of a wave blocked for more than 4 hours pauses the next wave.',
            'Intune: devices that fell out of compliance in the last 24 hours, by setting.',
          ],
          risks: [
            { risk: 'Chrome users blocked because SSO policy did not reach them.', mitigation: 'Report on empty device ID by browser before each wave; Edge as an immediate workaround.' },
            { risk: 'Certificate prompts on Macs and phones during report-only.', mitigation: 'Exclude macOS, iOS and Android from the report-only phase.' },
            { risk: 'New starters cannot enrol their first device.', mitigation: 'Test the Autopilot and enrolment path with the policies on before enforcement; exclude what enrolment needs.' },
            { risk: 'Platform spoofing bypasses a Windows/macOS-only policy.', mitigation: 'Unknown platform block enforced before the desktop policy.' },
          ],
        },
        successCriteria: [
          'Fewer than 1 percent of active users blocked by device controls for more than one business day.',
          'Zero successful sign-ins from unregistered desktops to Microsoft 365 after enforcement.',
          'All mobile access to Exchange and SharePoint through apps with an app protection policy.',
          'No policy uses Require approved client app as its only grant.',
        ],
      },
      {
        title: 'Compliant user blocked with AADSTS53000 on a laptop Intune shows as compliant',
        situation:
          'A finance manager is blocked from SharePoint with "You can\'t get there from here" and `AADSTS53000`. Intune shows the laptop as compliant and Outlook desktop works. The same morning, three more users report the same thing, all using Chrome.',
        objective:
          'Find the real cause within 30 minutes and fix it for the group, not only the first user.',
        planning: {
          scope: 'The reporting users and any user with `53000` in the last 24 hours.',
          stakeholders: [
            'Service desk: first-line triage with the checklist below.',
            'Endpoint team: browser policy deployment and compliance.',
            'Identity team: policy review if the cause is a policy change.',
            'Affected users\' manager: informed of the workaround (Edge) while the fix rolls out.',
          ],
          prerequisites: [
            'Reports Reader for sign-in logs; Intune read access to device compliance.',
            'The More details information from the error page (correlation ID, timestamp).',
          ],
          pilot: 'Not applicable. Add the empty device ID by browser query to the weekly CA health review.',
          rollout: [
            'Pull the failing sign-in by correlation ID.',
            'Work the investigation walk and classify the cause.',
            'Give affected users the immediate workaround (Edge signed in to the work profile) if the cause is the browser.',
            'Fix the root cause for all affected users (browser policy, compliance setting or stale registration).',
            'Confirm with a fresh sign-in per affected user that Device ID and Compliant are populated.',
          ],
          rollback: 'No policy rollback unless a policy change caused it; then revert that change only.',
          monitoring: [
            'For 48 hours after the fix: count of `53000` with empty device ID by browser.',
            'Intune configuration profile status for the Chrome policy on all Windows devices, target 100 percent succeeded.',
          ],
          risks: [
            { risk: 'Fixing by excluding the user from the device policy.', mitigation: 'Device policy exclusions require identity team approval; fix the device or browser.' },
            { risk: 'Missing a real compliance failure because the first few were browser issues.', mitigation: 'Check device ID in each case; a populated ID with isCompliant false is a different cause.' },
            { risk: 'New device groups miss the browser profile assignment again.', mitigation: 'Assign the Chrome and Firefox SSO settings to all Windows devices rather than to selected groups.' },
          ],
        },
        investigation: [
          {
            question: 'Did a device identity reach Entra at all?',
            check: 'Sign-in event → Device info: Device ID, Compliant, Managed, Join type, Browser.',
            interpretation: 'Empty Device ID means the browser did not present the device. Populated ID with Compliant false means a real compliance issue.',
          },
          {
            question: 'Which browser and mode was used?',
            check: 'Device info → Browser; ask whether it was a private window or a profile not signed in.',
            interpretation: 'Chrome without `CloudApAuthEnabled` or the extension, Firefox without the Windows SSO setting, any private window or Edge InPrivate all fail device checks.',
          },
          {
            question: 'Is the browser policy actually applied on the device?',
            check: '`chrome://policy` for `CloudAPAuthEnabled`; Intune configuration profile status for the device.',
            interpretation: 'Policy missing: deployment gap (new device group, failed profile). Policy present but still failing: check Chrome version is 111 or later.',
          },
          {
            question: 'If the device ID is present, why is it noncompliant?',
            check: 'Intune device → Device compliance: which setting failed and the last check-in time.',
            interpretation: 'A recently failed setting (for example OS version, encryption) explains it. A stale check-in can be fixed by syncing the device.',
          },
          {
            question: 'Is the device object the one Intune manages?',
            check: 'Compare the Device ID in the sign-in with the Entra device ID in Intune; look for duplicate device objects for the same hostname.',
            interpretation: 'A mismatch means the user is signed in with a different registration (for example an old Entra registered object). Remove the stale object and re-register.',
          },
          {
            question: 'Did a policy change cause a wave of failures?',
            check: 'AuditLogs Conditional Access category for changes in the last 24 hours; compare failure start time.',
            interpretation: 'Failures starting right after a change point to the change (for example an operator switched to AND).',
          },
        ],
        decision: {
          title: 'AADSTS53000 Triage Matrix',
          headers: ['Evidence', 'Cause', 'Fix'],
          rows: [
            ['Empty Device ID, Chrome or Firefox', 'Browser not passing device identity', 'Deploy `CloudApAuthEnabled` or the Firefox setting; Edge as workaround.'],
            ['Empty Device ID, private window or Edge InPrivate', 'Private browsing', 'Use a normal window; no admin change.'],
            ['Device ID present, Compliant false', 'Real compliance failure', 'Fix the failing setting; sync device.'],
            ['Device ID does not match the Intune device', 'Duplicate or stale registration', 'Clean up the stale object; re-register.'],
            ['Many users fail right after a policy edit', 'Policy change', 'Revert or correct the change (operator, platforms).'],
          ],
        },
        successCriteria: [
          'Root cause identified within 30 minutes of the first ticket.',
          'All affected users fixed without any exclusion.',
          'Empty device ID failures by browser return to baseline within 48 hours.',
        ],
      },
    ],
  },

  // ───────────────────────────────────────────── CA-05 ─────────────────────────────────────────────
  'CA-05': {
    theory: {
      summary:
        'This runbook combines three controls that answer the same question at different moments. **Risk-based policies** decide, at sign-in, how much proof to ask for based on ID Protection\'s estimate that the sign-in or the user is compromised. **Session controls** (sign-in frequency, persistent browser) decide how long that proof stays valid. **Continuous access evaluation (CAE)** lets Exchange, SharePoint, Teams and Graph reject a still-valid token in near real time when something critical changes, such as a disabled account, a password reset, high user risk or the client moving to a disallowed IP. The design challenge is to make each layer self-remediating for legitimate users and strict for attackers, without network topology (split tunnels, proxies, IPv6) turning location enforcement into an outage.',
      concepts: [
        {
          heading: 'Risk as a Conditional Access condition',
          body: [
            '**Sign-in risk** is the probability that this authentication request is not from the owner; **user risk** is the probability that the identity is compromised. Both are conditions, evaluated like any other assignment, and Learn warns not to combine them in one policy: create separate policies for each. Microsoft\'s recommendation is to require MFA strength plus sign-in frequency **Every time** for Medium and High sign-in risk, and **Require risk remediation** for High user risk.',
            'Risk is only as good as the detections behind it (see IDP-04). Real-time detections can influence the sign-in; offline detections arrive later and raise user risk afterwards. Trusted named locations are used by some detections to reduce false positives, which is one reason only dedicated corporate egress ranges should be marked trusted.',
          ],
        },
        {
          heading: 'Self-remediation and why registration must come first',
          body: [
            'A sign-in risk policy that requires MFA lets the user prove it is them; successful MFA or passwordless authentication remediates the sign-in risk. **Require risk remediation** for user risk automatically adds an authentication strength grant and Sign-in frequency Every time. For users with passwords it prompts a secure password change after MFA; for passwordless users it revokes sessions so they must reauthenticate. The older pattern of "Require MFA and Require password change" still exists; the password change control must target all resources and cannot be combined with device controls.',
            'Remediation only works for users who registered MFA before they became risky. The sign-in risk policy prevents MFA registration during a risky session, so an unregistered user is blocked with `AADSTS53004`. Hybrid users need password writeback for a secure password change. External users cannot remediate user risk in your tenant at all, which is why Learn suggests excluding a group of external users from risk policies. Legacy risk policies configured in ID Protection retire on 1 October 2026, so the policies must live in Conditional Access.',
          ],
        },
        {
          heading: 'Sign-in frequency and persistent browser sessions',
          body: [
            'The default sign-in frequency is a rolling 90 days. That sounds long, but sessions are revoked on any posture change (password change, noncompliant device, disabled account). Shortening it everywhere trains users to type credentials into any prompt. Use it where it adds value: risky sign-ins, unmanaged devices, privileged access.',
            '**Every time** forces reauthentication when the session is evaluated, with five minutes of clock skew so users are not prompted more than once every five minutes. Using Every time without MFA can cause sign-in loops. On Entra joined and hybrid joined Windows devices the PRT refreshes about every four hours, which affects when a time-based frequency is satisfied. Disable the MFA service setting "Remember MFA on trusted devices" before using sign-in frequency, as the two together cause unexpected prompts. Persistent browser session controls whether the "Stay signed in" cookie survives a browser restart; on unmanaged devices set it to never persistent.',
          ],
        },
        {
          heading: 'How CAE works: critical events and policy evaluation at the resource',
          body: [
            'Normally an access token is valid for one hour and policy is rechecked only at refresh. CAE turns this into a conversation. **Critical event evaluation** lets CAE-capable services subscribe to events (account disabled or deleted, password changed or reset, MFA enabled, all refresh tokens revoked, high user risk) and reject tokens in near real time; propagation can take up to 15 minutes. **Conditional Access policy evaluation** lets Exchange, SharePoint, Teams and Graph enforce IP-based location policies themselves, and that check is instant.',
            'When a resource rejects a token, it returns a 401 with a claim challenge. CAE-capable clients bypass their cache, go back to Entra with the refresh token and the challenge, and Entra reevaluates everything. Because revocation is driven by events, CAE sessions get long-lived tokens of up to 28 hours, and configurable token lifetime policies are not honoured for them. Non-CAE clients keep the default one hour.',
          ],
        },
        {
          heading: 'Standard versus strict location enforcement',
          body: [
            'With CAE, two IP addresses matter: the one Entra saw at authentication and the one the resource sees when the token is used. In **standard** mode, if the resource sees a disallowed IP but Entra sees an allowed one (typical with split tunnels and proxies), Entra issues a one-hour token that suspends IP checks at the resource. This protects productivity. **Strictly enforce location policies** removes that exception: if the resource sees a disallowed IP, access is blocked.',
            'Strict mode is only safe when every egress IP for both Entra and resource traffic is dedicated, known and in your IP-based named locations, IPv4 and IPv6. The sign-in log field **IP address (seen by resource)** is blank when both IPs match, so filtering for non-blank values finds split paths. The Continuous Access Evaluation Insights workbook does the same at scale. Sending non-Microsoft 365 traffic through Global Secure Access is incompatible with strict mode because source IP restoration is not supported there.',
          ],
        },
        {
          heading: 'What CAE location enforcement cannot see',
          body: [
            'CAE only understands **IP-based named locations**. Country or region locations and the legacy MFA trusted IPs setting are not enforced by CAE; sessions from those locations get a one-hour token without instant IP checks. If the total of all IP ranges in your location policies exceeds 5,000, CAE cannot enforce location changes in real time and issues one-hour tokens, while still enforcing critical events.',
            'Other limits to plan around: changes to Conditional Access policies and group membership can take up to a day to reach resource providers (Microsoft has optimised some cases to two hours), so revoke sessions when a change must take effect now. CAE does not support guest accounts. Teams calls and chat do not adhere to IP-based policies. Coauthoring sessions in Office may keep access until the document or app is closed, or up to an hour with an IP policy.',
          ],
        },
      ],
      keyFacts: {
        title: 'Risk, Session and CAE Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Default sign-in frequency', 'Rolling 90 days', 'Shorten only where it adds value'],
          ['Every time clock skew', '5 minutes', 'Users are not prompted more than once per five minutes'],
          ['CAE critical event latency', 'Up to 15 minutes; IP location enforcement instant', 'Revocation is near real time, not immediate for every event'],
          ['CAE token lifetime', 'Up to 28 hours', 'Configurable token lifetime is not honoured for CAE sessions'],
          ['IP ranges in location policies', 'Over 5,000 disables real-time location change enforcement', 'Keep named locations lean'],
          ['CA and group changes reaching resources', 'Up to one day (some cases two hours)', 'Revoke sessions to apply a change immediately'],
          ['Unregistered user hits risky sign-in policy', '`AADSTS53004`', 'Registration must happen before risk'],
          ['Legacy ID Protection risk policies', 'Retire 1 October 2026', 'Risk policies belong in Conditional Access'],
        ],
      },
      licensing: [
        '**Entra ID P2** (or Microsoft Entra Suite) for sign-in risk and user risk conditions.',
        '**Entra ID P1** for sign-in frequency, persistent browser, named locations and CAE customisation.',
        '**Conditional Access Administrator** for policies; **Security Operator** for risk verdicts; password writeback in Entra Connect or Cloud Sync for hybrid user remediation.',
      ],
      signals: [
        { source: 'SigninLogs `RiskLevelDuringSignIn`, `RiskState`, `RiskDetail`', tells: 'What risk the policy saw and whether the user remediated it.' },
        { source: 'SigninLogs IP address vs IP address (seen by resource)', tells: 'Split egress paths that will break strict location enforcement.' },
        { source: 'Continuous Access Evaluation Insights workbook', tells: 'Tenant-wide view of IP mismatches between Entra and resources.' },
        { source: 'Risky users report and risk history', tells: 'Users stuck at risk because they cannot remediate (unregistered, no writeback, external).' },
        { source: 'Sign-in event → Conditional Access policy details', tells: 'Locations seen and which location policy applied when CAE blocked a session.' },
        { source: 'AuditLogs (named location changes)', tells: 'Who changed a trusted range; a change here can raise false risk or cause CAE blocks.' },
      ],
      misconceptions: [
        { myth: 'CAE strict mode is just a stronger setting you can turn on everywhere.', reality: 'It removes the split-path exception. Unless every egress IP for Entra and resources is dedicated and listed, users are blocked mid-session.' },
        { myth: 'Country-based named locations are enforced instantly by CAE.', reality: 'CAE only sees IP-based named locations. Country locations and MFA trusted IPs fall back to one-hour tokens without instant checks.' },
        { myth: 'Turning on a risk policy fixes risky users automatically.', reality: 'Only users who registered MFA beforehand (and hybrid users with writeback) can self-remediate. Others are blocked with 53004 or stay at risk.' },
        { myth: 'A policy change applies to everyone the moment you save it.', reality: 'New token requests see it immediately, but resource providers can take up to a day to sync it for CAE sessions. Revoke sessions when timing matters.' },
      ],
      references: [LEARN.riskPolicies, LEARN.cae, LEARN.caeStrict, LEARN.sessionLifetime, LEARN.grant, LEARN.reportOnly],
    },
    enterpriseScenarios: [
      {
        title: 'Moving a 2,000 person firm from legacy ID Protection risk policies to Conditional Access self-remediation',
        situation:
          'A 2,000 person professional services firm still uses the legacy user risk and sign-in risk policies in ID Protection, which retire on 1 October 2026. About 300 users are currently flagged at risk and never remediated, 60 percent of staff are hybrid synced, and some users still have no MFA method registered. Leadership wants risky users to fix themselves without calling the service desk.',
        objective:
          'Risk policies run in Conditional Access with self-remediation, the backlog of risky users is cleared, and the service desk sees fewer risk-related calls than before.',
        planning: {
          scope: 'In scope: all employees, all resources; sign-in risk Medium and High, user risk High. Out of scope: emergency access accounts, and a group of external users (they cannot remediate user risk in this tenant). Service principals are handled separately with workload identity policies.',
          stakeholders: [
            'Identity team: owns the CA risk policies and the migration.',
            'SOC: investigates the existing backlog before policies go live.',
            'Hybrid identity owner: confirms password writeback is healthy.',
            'Service desk: handles users who cannot remediate.',
            'Communications: explains what a risk prompt looks like.',
          ],
          prerequisites: [
            'MFA registration campaign so that every active user has at least one method before enforcement.',
            'Password writeback enabled and tested for hybrid users.',
            'Backlog of at-risk users investigated (IDP-04) and remediated or confirmed safe before enabling policies, as Learn recommends.',
            'External users group created for exclusion.',
          ],
          pilot: 'Two weeks report-only for both CA policies while the legacy policies stay on, comparing results. Evidence: number of users who would be `User action required` versus `Failure`, and how many of those have no registered method. Then one week enforced for IT and a volunteer group.',
          rollout: [
            'Weeks 1 to 2: MFA registration campaign; work the risky users backlog.',
            'Weeks 2 to 3: CA sign-in risk policy (MFA strength + Every time) and user risk policy (Require risk remediation) in report-only.',
            'Week 4: enforce CA policies for IT and volunteers; keep legacy policies on for others.',
            'Week 5: enforce CA policies for all users; disable the legacy ID Protection policies the same day.',
            'Week 6: review users stuck at risk and fix the cause per user.',
          ],
          rollback: 'Set the CA risk policies to Report-only and re-enable the legacy ID Protection policies (minutes, applies to new sign-ins). Do not dismiss user risk in bulk as a rollback step.',
          monitoring: [
            'Daily: `SigninLogs | where ResultType == 53004` (users blocked because they never registered).',
            'Weekly: count of users with `RiskState == "atRisk"` older than 7 days, target falling to near zero.',
            'Weekly: remediated vs dismissed vs confirmed compromised counts.',
          ],
          risks: [
            { risk: 'Unregistered users are blocked by the sign-in risk policy.', mitigation: 'Registration campaign before enforcement; daily 53004 report.' },
            { risk: 'Hybrid users loop on password change.', mitigation: 'Writeback health check; on-premises reset with the remediation option as fallback.' },
            { risk: 'Real compromises in the backlog get self-remediated by the attacker.', mitigation: 'Investigate the backlog before enabling; attacker-registered methods would let the attacker pass MFA.' },
            { risk: 'Both legacy and CA policies apply during overlap and confuse users.', mitigation: 'Short overlap only for the pilot group; switch legacy off when CA is enforced for all.' },
          ],
        },
        successCriteria: [
          'Legacy ID Protection risk policies disabled; CA risk policies enforced for all employees.',
          'Fewer than 10 users at risk for longer than 7 days.',
          'Daily `53004` blocks fall below 5 within two weeks.',
          'Risk-related service desk tickets lower than the month before migration.',
        ],
      },
      {
        title: 'Investigating mid-session Outlook disconnects after enabling CAE strict location enforcement',
        situation:
          'A 1,200 person company enabled strict location enforcement on a policy that blocks Exchange and SharePoint outside the corporate named locations. Within an hour, remote staff on the corporate VPN report Outlook and SharePoint disconnecting seconds after signing in. Office staff are fine. The VPN team says "all traffic goes through the VPN".',
        objective:
          'Find the IP mismatch, restore service within one hour, and decide whether strict mode can stay on.',
        planning: {
          scope: 'The strict location policy, remote VPN users, and every egress path for Entra and Microsoft 365 traffic.',
          stakeholders: [
            'Identity engineer: owns the policy and the investigation.',
            'Network/VPN team: owns tunnel configuration and egress IPs.',
            'Service desk: collects affected users and times.',
            'Security lead: decides whether to stay in strict mode.',
          ],
          prerequisites: [
            'Reports Reader for sign-in logs; the Continuous Access Evaluation Insights workbook if logs are in Log Analytics.',
            'Current list of VPN and office egress IPs, IPv4 and IPv6.',
          ],
          pilot: 'In hindsight, strict mode should have been piloted on a small test group with the IP address (seen by resource) filter reviewed first, as Learn describes. Repeat that before re-enabling.',
          rollout: [
            'Contain: switch the policy session control back to standard enforcement (or remove the remote group) to stop disconnects.',
            'Investigate the IP mismatch with the walk below.',
            'Fix the network path or named locations.',
            'Re-pilot strict mode with a small group.',
          ],
          rollback: 'Remove the strict enforcement session control (or set the policy to Report-only). New tokens are issued under standard enforcement on the next request; affected users may need to restart Outlook.',
          monitoring: [
            'Sign-in logs with IP address (seen by resource) not empty, grouped by IP, before and after the fix.',
            'Count of CAE-related blocks for the policy per hour.',
          ],
          risks: [
            { risk: 'Adding the users\' home ISP ranges to the trusted location to make it work.', mitigation: 'Only dedicated, enumerable egress IPs belong in named locations; fix the route instead.' },
            { risk: 'Missing IPv6 egress.', mitigation: 'Check both address families in the resource-seen IPs.' },
            { risk: 'Named location ranges grow past 5,000.', mitigation: 'Summarise ranges; over 5,000 disables real-time location enforcement.' },
          ],
        },
        investigation: [
          {
            question: 'Do Entra and the resource see different IPs for the affected sign-ins?',
            check: 'Sign-in logs → add column IP address (seen by resource) → filter not empty for the affected users.',
            interpretation: 'A populated value means a split path: Entra saw one IP, Exchange or SharePoint saw another.',
          },
          {
            question: 'What is the resource-seen IP?',
            check: 'Look up the resource-seen IP owner; compare with VPN, office and SASE egress lists.',
            interpretation: 'The user\'s home ISP means split tunnelling of Microsoft 365 optimise endpoints. A proxy or SASE IP not in named locations means a missing range.',
          },
          {
            question: 'Is IPv6 involved?',
            check: 'Check whether the resource-seen IP is IPv6 while named locations list only IPv4.',
            interpretation: 'Dual-stack clients often reach Microsoft 365 over IPv6; missing IPv6 prefixes cause strict blocks.',
          },
          {
            question: 'Which policy and location decision blocked the session?',
            check: 'Sign-in event → Conditional Access policy details for the block.',
            interpretation: 'Confirms the strict location policy and the location it evaluated; rules out an unrelated policy.',
          },
          {
            question: 'Is the egress dedicated and enumerable?',
            check: 'VPN and SASE vendor documentation for egress: dedicated to your organisation or shared with other customers?',
            interpretation: 'Shared or unknown egress means strict mode is not suitable; Learn says not to enable it in that case.',
          },
          {
            question: 'Does anything else depend on location policies that CAE cannot see?',
            check: 'Review policies using country locations or MFA trusted IPs.',
            interpretation: 'Those locations fall back to one-hour tokens and do not get instant enforcement, so they are not a reliable part of a strict design.',
          },
        ],
        decision: {
          title: 'Strict Location Decision Matrix',
          headers: ['Evidence', 'Verdict', 'Action'],
          rows: [
            ['Resource-seen IP is the user\'s home ISP (split tunnel)', 'Network path mismatch', 'Route Microsoft 365 traffic through the dedicated egress, or stay on standard enforcement.'],
            ['Resource-seen IP is a dedicated corporate or SASE IP missing from named locations', 'Missing range', 'Add the range (IPv4 and IPv6), re-pilot strict mode.'],
            ['Resource-seen IP is a shared SASE or proxy IP', 'Not suitable for strict mode', 'Return to standard enforcement; do not add shared ranges as trusted.'],
            ['Only IPv6 addresses mismatch', 'Missing IPv6 prefixes', 'Add corporate IPv6 prefixes; verify in logs.'],
            ['IPs match but users still blocked', 'Different policy or cause', 'Check the Conditional Access tab for the actual blocking policy.'],
          ],
        },
        successCriteria: [
          'Disconnects stopped within one hour of the first report.',
          'Root cause documented with the resource-seen IP evidence.',
          'Strict mode re-enabled only after a pilot shows zero non-empty resource-seen IPs outside named locations, or a documented decision to stay on standard.',
        ],
      },
    ],
  },

  // ───────────────────────────────────────────── CA-06 ─────────────────────────────────────────────
  'CA-06': {
    theory: {
      summary:
        'Admin consoles are where a single stolen session becomes a tenant compromise. This runbook layers three ideas. First, people who are not admins have no reason to open admin portals, so blocking them removes reconnaissance and a pivot point. Second, admins should only reach Tier-0 consoles from hardened Privileged Access Workstations, which you can enforce with a **filter for devices** that excludes approved PAWs from a block policy. Third, admin sessions should expire sooner and never persist in a browser. The theory that makes this work is precise knowledge of what each target resource actually covers, how device filters treat unregistered devices, and which admins Conditional Access role targeting can and cannot see.',
      concepts: [
        {
          heading: 'What "Microsoft Admin Portals" actually targets',
          body: [
            'The Microsoft Admin Portals target is a grouping of specific resource application IDs: the Exchange admin center, the Azure portal, the Microsoft Office 365 Portal and the Microsoft 365 Security and Compliance Center (Protection Center). The policy is enforced on tokens issued to those resources. It does **not** include the backend services those portals call, and Learn says the grouping is meant for include scenarios (such as requiring MFA for admins), not as a bulk exclusion mechanism. Use audience reporting in the sign-in log to see which other resources a portal session touches.',
            'One side effect catches every rollout: a block policy on Microsoft Admin Portals also blocks end users from the Microsoft 365 self-install page, because that page lives in the Microsoft 365 admin center. If staff install Office from the portal, you need another deployment path before blocking non-admins.',
          ],
        },
        {
          heading: 'Windows Azure Service Management API and the command line',
          body: [
            'The **Windows Azure Service Management API** target covers a set of services bound to the Azure portal: Azure Resource Manager, the Azure portal (which also covers the Microsoft Entra admin center), Azure Data Lake, Application Insights API and Log Analytics API. Anything that depends on ARM is affected, including Azure CLI and Azure PowerShell. It does not apply to Microsoft Graph PowerShell, which calls Graph, and it no longer covers Azure DevOps.',
            'So a design that wants to keep admin tooling on PAWs needs both targets, and you still cannot fully fence Graph-based tooling through these targets. Graph is an umbrella resource that cannot be directly assigned; use audience reporting to see the underlying services.',
          ],
        },
        {
          heading: 'Filter for devices: why PAW enforcement uses exclude plus block',
          body: [
            'A device filter is evaluated against the device object Entra finds through device authentication. For an **unregistered** device, all properties are null. Learn\'s table is the key: with positive operators (Equals, Contains, In) the filter never applies to an unregistered device; with negative operators (NotEquals, NotContains, NotIn) it does. So "exclude devices where extensionAttribute1 equals PAW, then block" is evaluated as: a registered PAW is excluded, and everything else, including unregistered devices and personal laptops, is blocked. An include filter with a positive operator would silently skip unregistered devices.',
            'Two more rules matter. Extension attributes 1 to 15 are only available at evaluation if the device is Intune managed, compliant or hybrid joined. And Microsoft recommends using at least one system-defined or admin-configured property: `displayName` is neither, because users can influence it. Good PAW markers are an admin-written extension attribute, `enrollmentProfileName` from a dedicated Autopilot profile, `physicalIds`, or `deviceOwnership` combined with `isCompliant`. The filter rule has a maximum length of 3,072 characters.',
          ],
        },
        {
          heading: 'Who Conditional Access recognises as an admin',
          body: [
            'Including **Directory roles** only enforces built-in Entra roles assigned at tenant scope. Administrative unit-scoped roles and custom roles are not enforced, so those admins need group-based targeting. Azure RBAC roles (Owner, Contributor on subscriptions) are not Entra directory roles at all: an engineer with subscription Owner and no Entra role is a "non-admin" to a policy that excludes directory roles, and will be blocked from the Azure portal by a non-admin block unless you plan for it.',
            'Role and group targeting is evaluated at token issuance. A newly activated PIM role does not change an existing token, so require an authentication context on PIM activation if the moment of elevation must be evaluated.',
          ],
        },
        {
          heading: 'Admin session controls',
          body: [
            'Block policies stop at Block; session controls apply only after all grant controls are satisfied. So admin session hardening lives in a grant policy: phishing-resistant strength (CA-03), compliant device, sign-in frequency and **Never persistent** browser sessions. Learn advises time-based sign-in frequency for the Azure portal and Entra admin center, or authentication context on PIM activation, rather than Every time, because Every time on those portals degrades the experience and invites MFA fatigue.',
          ],
        },
        {
          heading: 'Testing admin policies with What If, and its limits',
          body: [
            'What If is the right tool to check that a standard user is blocked and a PAW-bound admin is allowed, but it has two traps for this runbook. It does not match app groups: entering **Microsoft Admin Portals** or **Office 365** as the app does not result in a match, so test with the App ID of a specific portal. And it does not evaluate service dependencies, so a policy on one portal will not show the effect on resources that portal calls. Combine What If with report-only results on real admin sign-ins.',
          ],
        },
        {
          heading: 'Protecting the protection: break-glass and protected actions',
          body: [
            'A PAW policy is only safe if recovery does not depend on PAWs or Intune being healthy. Emergency access accounts must be excluded, use phishing-resistant methods different from normal admin methods, and be monitored with alerts on any use. Learn notes that report-only policies do not need the exclusion, but enforced block policies do. Enable **protected actions** so that creating, changing or deleting Conditional Access policies requires a fresh strong authentication, because the admin who can edit CA can switch off every other control.',
          ],
        },
      ],
      keyFacts: {
        title: 'Admin Portal and PAW Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Microsoft Admin Portals app IDs', 'Exchange admin center, Azure portal, Office 365 Portal, Security and Compliance Center', 'Backend services are not included'],
          ['Admin Portals block side effect', 'Blocks the Microsoft 365 self-install page for end users', 'Plan Office deployment before blocking non-admins'],
          ['Windows Azure Service Management API', 'ARM, Azure portal (incl. Entra admin center), Data Lake, App Insights API, Log Analytics API', 'Affects Azure CLI and Azure PowerShell, not Graph PowerShell'],
          ['Unregistered device in a filter', 'All properties null', 'Only negative operators apply to it'],
          ['Extension attributes at evaluation', 'Need Intune managed, compliant or hybrid joined device', 'An unmanaged device cannot carry a PAW marker'],
          ['Device filter rule maximum length', '3,072 characters', 'Avoid long device ID lists; use attributes'],
          ['Role targeting coverage', 'Built-in roles at tenant scope only', 'AU-scoped, custom and Azure RBAC holders need groups'],
          ['What If with app groups', 'No match for Office 365 or Microsoft Admin Portals', 'Test with a specific App ID'],
        ],
      },
      licensing: [
        '**Entra ID P1** for Conditional Access and filter for devices. **Intune** to manage PAWs and expose extension attributes at evaluation.',
        '**Conditional Access Administrator** for policies; **Cloud Device Administrator** (or Intune Administrator) to stamp device attributes through Graph `Update device`.',
        'PIM (Entra ID P2 or ID Governance) for authentication context on role activation.',
      ],
      signals: [
        { source: 'SigninLogs for admin portal app IDs', tells: 'Who opens admin portals, from which device ID and whether the device was compliant.' },
        { source: 'Sign-in event → Conditional Access tab → policy details', tells: 'Whether the device filter matched and which condition made a policy apply or not.' },
        { source: 'Audience reporting in the sign-in event', tells: 'Which resources a portal session requested, to find dependencies outside the Admin Portals grouping.' },
        { source: 'Device objects (extensionAttributes, enrollmentProfileName)', tells: 'Which devices carry the PAW marker; drift here changes who is allowed.' },
        { source: 'AuditLogs (Conditional Access and device updates)', tells: 'Changes to PAW policies and to device attributes used by filters.' },
        { source: 'Emergency access account sign-in alerts', tells: 'Any use of the break-glass path, which should always be an incident.' },
      ],
      misconceptions: [
        { myth: 'Microsoft Admin Portals covers everything an admin does.', reality: 'It covers four specific resource apps, not the backend APIs they call, Graph PowerShell or ARM-based tooling.' },
        { myth: 'An include filter for PAWs with Grant: compliant device is the same as exclude PAWs with Block.', reality: 'Positive filters do not apply to unregistered devices. Exclude plus Block is the pattern that fails closed for unknown devices.' },
        { myth: 'Excluding all directory roles exempts everyone who administers Azure.', reality: 'Azure RBAC roles are not directory roles, and AU-scoped or custom roles are not enforced in role targeting.' },
        { myth: 'What If shows the effect on "Microsoft Admin Portals".', reality: 'What If does not match app groups and does not model service dependencies. Use specific App IDs and report-only.' },
      ],
      references: [LEARN.targetResources, LEARN.filters, LEARN.whatIf, LEARN.sessionLifetime, LEARN.adminPortalMfa, LEARN.emergency, LEARN.plan],
    },
    enterpriseScenarios: [
      {
        title: 'Enforcing Privileged Access Workstations for 60 Tier-0 admins in a 7,000 person financial services provider',
        situation:
          'A 7,000 person financial services provider has 60 Tier-0 admins (Global, Privileged Role, Conditional Access, Security and Privileged Authentication Administrators) who currently administer from their daily laptops. Auditors require Tier-0 access only from dedicated, hardened workstations. 40 PAWs have been built through a dedicated Autopilot profile.',
        objective:
          'Tier-0 admins can reach admin portals and ARM only from enrolled, compliant PAWs, with phishing-resistant MFA and a 4 hour session, and break-glass recovery never depends on PAWs.',
        planning: {
          scope: 'In scope: the Tier-0 directory roles and the PIM role-assignable groups for them, targets Microsoft Admin Portals and Windows Azure Service Management API. Out of scope: Tier-1 admins (later phase), Graph PowerShell (not covered by these targets; handled by a separate app-based control), emergency access accounts (excluded and monitored).',
          stakeholders: [
            'Privileged access owner: owns the PAW standard and the policies.',
            'Endpoint team: builds PAWs and maintains the Autopilot profile used in the filter.',
            'Tier-0 admins: pilot users and on-call coverage during cut-over.',
            'Internal audit: defines the evidence needed.',
            'SOC: monitors break-glass and policy changes.',
          ],
          prerequisites: [
            'PAWs enrolled through a dedicated Autopilot profile so `enrollmentProfileName` is admin controlled; compliant in Intune.',
            'Policy 1 (grant): Tier-0 roles on both targets require phishing-resistant strength and compliant device, sign-in frequency 4 hours, never persistent browser.',
            'Policy 2 (block): same scope, filter for devices exclude `device.enrollmentProfileName -eq "PAW-Tier0"`, grant Block.',
            'Protected actions enabled for Conditional Access policy changes.',
            'Two emergency access accounts excluded from both policies and validated in the last 90 days.',
          ],
          pilot: 'Two weeks with 8 Tier-0 admins enforced, the rest in report-only. Evidence: report-only results for non-PAW sign-ins of the other admins, What If tests per specific portal App ID (not the group), and confirmation that each pilot admin can complete routine tasks and on-call procedures from a PAW.',
          rollout: [
            'Week 1: stamp PAWs and verify the filter in sign-in logs on the pilot devices.',
            'Weeks 1 to 2: pilot with 8 admins; all others report-only.',
            'Week 3: distribute remaining PAWs; confirm each admin has signed in from one.',
            'Week 4: enforce for all Tier-0 admins.',
            'Week 5: add authentication context on PIM activation for Tier-0 roles.',
            'Week 6: audit evidence pack; schedule quarterly review of PAW filter membership.',
          ],
          rollback: 'Switch Policy 2 (block) to Report-only (immediate for new tokens) while keeping Policy 1 enforced. If PAWs or Intune are unavailable during an incident, use an emergency access account, which is excluded by design.',
          monitoring: [
            'Daily: Tier-0 sign-ins to admin portal app IDs where `DeviceDetail.deviceId` is empty or not a PAW (should be zero after enforcement).',
            'Alert: changes to the PAW Autopilot profile, to the device filter or to either policy.',
            'Alert: any emergency access account sign-in.',
          ],
          risks: [
            { risk: 'An on-call admin without a PAW cannot respond to an outage.', mitigation: 'On-call rota requires a PAW; emergency access accounts as the last resort with an incident record.' },
            { risk: 'PAW marker can be set by the wrong people.', mitigation: 'Use the Autopilot enrolment profile or an extension attribute written only by a scoped automation; never displayName.' },
            { risk: 'Admins move to Graph PowerShell to bypass the portal block.', mitigation: 'Separate control for Graph tooling (for example a policy on specific app registrations) and monitoring of Graph PowerShell sign-ins from non-PAWs.' },
            { risk: 'AU-scoped or custom role admins are missed.', mitigation: 'Include a group of those admins; quarterly coverage check against all role assignments.' },
          ],
        },
        successCriteria: [
          'Zero Tier-0 admin portal or ARM sign-ins from non-PAW devices in the 30 days after enforcement.',
          'Every Tier-0 admin has a PAW and has used it within 14 days.',
          'Emergency access accounts validated and excluded from both policies.',
          'Audit evidence produced from sign-in logs without manual exceptions.',
        ],
      },
      {
        title: 'Ticket wave after blocking non-admins from Microsoft admin portals',
        situation:
          'The day after enabling the non-admin block on Microsoft Admin Portals in a 3,500 person company, the service desk logs three ticket types: new starters cannot install Office from the Microsoft 365 portal, cloud engineers with subscription Contributor are blocked from the Azure portal, and one Global Administrator on a PAW is blocked when using Chrome. The CIO asks whether to roll back.',
        objective:
          'Explain each ticket type, fix them without weakening the control, and decide on rollback within two hours.',
        planning: {
          scope: 'The non-admin block policy, the PAW policies and the three ticket groups.',
          stakeholders: [
            'Identity engineer: owns the investigation.',
            'Endpoint team: Office deployment path and Chrome policy.',
            'Cloud platform lead: confirms which engineers need the Azure portal.',
            'Service desk: groups tickets by symptom.',
          ],
          prerequisites: [
            'Reports Reader for sign-in logs.',
            'List of Azure RBAC role holders by subscription.',
          ],
          pilot: 'In hindsight a report-only week would have shown all three patterns. Keep the policy in report-only for one week after any scope change.',
          rollout: [
            'Classify tickets and pull one sign-in per type.',
            'Give the CIO a rollback decision within two hours based on the classification.',
            'Apply the targeted fix per type.',
            'Re-test with What If using specific App IDs and with a real user per type.',
            'Keep the policy under hourly monitoring for the rest of the day.',
          ],
          rollback: 'Only if the Office install path cannot be fixed the same day: remove new starters from scope temporarily by group, not the whole policy.',
          monitoring: [
            'Sign-ins with `ResultType == 53003` for the non-admin block, grouped by app and user group, hourly for the first day.',
            'Membership changes to the engineer exclusion group, each matched to a ticket.',
          ],
          risks: [
            { risk: 'Excluding all engineers with any Azure role weakens the control.', mitigation: 'Exclude a reviewed group of engineers who need the portal, and keep them under MFA and device policies.' },
            { risk: 'Rolling back the whole policy for one symptom.', mitigation: 'Per-symptom fixes; rollback only by group.' },
            { risk: 'The engineer exclusion group becomes a general bypass.', mitigation: 'Owner-approved membership and quarterly access review of the group.' },
          ],
        },
        investigation: [
          {
            question: 'Why are new starters blocked from installing Office?',
            check: 'Sign-in event for the new starter: app is the Microsoft 365 portal, policy is the non-admin block.',
            interpretation: 'Expected: the self-install page lives in the Microsoft 365 admin center, so a block on Microsoft Admin Portals stops it. Fix the deployment path (Intune app deployment), do not exclude users.',
          },
          {
            question: 'Why are cloud engineers blocked from the Azure portal?',
            check: 'User\'s Entra role assignments vs Azure RBAC assignments; Conditional Access tab shows the non-admin block applied.',
            interpretation: 'Subscription Owner or Contributor is not an Entra directory role, so the engineer is a non-admin to the policy. Exclude a reviewed engineer group from the non-admin block.',
          },
          {
            question: 'Why is the Global Administrator on a PAW blocked in Chrome?',
            check: 'Sign-in event → Device info: Device ID and browser; Conditional Access tab → PAW block policy → device filter result.',
            interpretation: 'Empty Device ID in Chrome means the browser did not pass device identity, so the filter saw an unregistered device and the block applied. Deploy `CloudApAuthEnabled` or use Edge.',
          },
          {
            question: 'Are any blocked users actually admins with AU-scoped or custom roles?',
            check: 'Role assignments at all scopes for blocked users.',
            interpretation: 'Those admins are not recognised by directory role targeting; add them through a group to the exclude list of the non-admin block and to the admin policies.',
          },
          {
            question: 'Does What If confirm the fixes?',
            check: 'What If with a specific portal App ID (for example the Azure portal) for a standard user, an excluded engineer and a PAW admin.',
            interpretation: 'Using the Microsoft Admin Portals group will not match; a specific App ID gives a real result.',
          },
        ],
        decision: {
          title: 'Admin Portal Block Ticket Matrix',
          headers: ['Symptom', 'Cause', 'Fix'],
          rows: [
            ['New starter blocked from Office self-install', 'Self-install page is in the Microsoft 365 admin center', 'Deploy Office through Intune; no exclusion.'],
            ['Engineer with Azure RBAC role blocked from Azure portal', 'Azure RBAC is not an Entra directory role', 'Reviewed engineer group excluded from the non-admin block.'],
            ['PAW admin blocked in Chrome', 'No device identity from Chrome', 'Chrome `CloudApAuthEnabled` or use Edge.'],
            ['Admin with AU-scoped role blocked', 'Role targeting does not see AU-scoped roles', 'Add an AU-admins group to excludes and admin policies.'],
            ['Standard user blocked from admin portal', 'Working as intended', 'No change; explain the policy.'],
          ],
        },
        successCriteria: [
          'Decision on rollback made within two hours, with no full rollback needed.',
          'Each ticket type fixed without a blanket exclusion.',
          'No non-admin sign-in to admin portals succeeds after the fixes.',
        ],
      },
    ],
  },

  // ───────────────────────────────────────────── CA-07 ─────────────────────────────────────────────
  'CA-07': {
    theory: {
      summary:
        'External users sign in somewhere else and come to you with a token from their home identity provider. Your Conditional Access still decides what they can do in your tenant, but some controls cannot work for them: you cannot manage their device, you cannot make them change their home password, and for B2B direct connect users there is no user object in your tenant at all. **Cross-tenant access settings** decide whether you trust the MFA and device claims their home tenant already collected. **App-enforced restrictions** let SharePoint and Exchange give a limited, browser-only experience on devices you cannot see as managed. Good external access design starts from the support matrix of which control works for which external user type, then builds the minimum policies that fit it.',
      concepts: [
        {
          heading: 'External user types as Conditional Access sees them',
          body: [
            'The **Guest or external users** assignment has six sub-types. **B2B collaboration guest users** (UserType Guest, the usual invited partner), **B2B collaboration member users** (UserType Member, common in multi-tenant organisations and cross-tenant sync), **B2B direct connect users** (no object in your directory, today used for Teams shared channels), **Local guest users** (credentials in your directory but UserType Guest), **Service provider users** (partners flagged as service providers in cross-tenant settings) and **Other external users**.',
            'Users can fall into more than one picture. Learn notes that policies targeted at B2B direct connect users also apply to B2B collaboration users accessing Teams or SharePoint who are eligible for direct connect, and policies for B2B collaboration users apply to people in shared channels who also have a guest object. Test with both kinds of account.',
          ],
        },
        {
          heading: 'How cross-tenant trust changes the flow',
          body: [
            'When an external Entra user signs in, your STS evaluates your Conditional Access policies and the cross-tenant settings (their outbound, your inbound). If your inbound trust settings trust MFA or device claims from their tenant, Entra checks their session for those claims and, if needed, sends the MFA or device challenge to their **home** tenant. If you do not trust them, B2B collaboration users are prompted for MFA in **your** tenant (and consume your licence), B2B direct connect users are **blocked**, and any compliant device requirement blocks both because device state cannot be evaluated.',
            'Trusting a partner\'s claims is a decision about that partner\'s controls, not yours. Configure it per partner organisation where you know their posture, rather than in the default settings for every tenant, unless your risk appetite says otherwise.',
          ],
        },
        {
          heading: 'Which controls work for which external users',
          body: [
            'Learn\'s support matrix is the backbone of the design. For B2B collaboration users: block, MFA, compliant and hybrid joined device (with inbound device trust), terms of use, app-enforced restrictions, Defender for Cloud Apps session control, sign-in frequency and persistent browser are supported. For B2B direct connect users only block, MFA (with inbound MFA trust) and device controls (with inbound device trust) are supported: **terms of use, app-enforced restrictions, Conditional Access App Control, sign-in frequency and persistent browser are not supported**. Approved client app, app protection policy and password change are not supported for any external users.',
            'The practical consequence: put terms of use and session controls in a policy targeted at B2B collaboration types only, and keep B2B direct connect in a policy with MFA (and trust) only.',
          ],
        },
        {
          heading: 'Authentication strength, risk and CAE for guests',
          body: [
            'Authentication strengths apply only to external users who authenticate with Entra ID. Email one-time passcode, SAML/WS-Fed and Google federation users need the classic MFA control. With MFA trust on, home-tenant methods such as FIDO2, WHfB and CBA can satisfy your strength, but they cannot be registered in your tenant, so without trust a guest can only meet your strength with methods registrable in the resource tenant.',
            'User risk for a guest is evaluated in their home tenant and cannot be remediated in yours: a "require password change" policy simply blocks them, and you cannot dismiss their risk. Learn suggests a group of external users excluded from risk policies. CAE does not support guest accounts, so revocation events and IP policies are not enforced instantly for them; rely on shorter sign-in frequency and access reviews.',
          ],
        },
        {
          heading: 'App-enforced restrictions: Conditional Access passes the signal, the app enforces',
          body: [
            'The **Use app enforced restrictions** session control makes Entra pass device information to Exchange Online and SharePoint Online so they can give a full experience on managed devices and a limited one on unmanaged devices. Conditional Access does not block the download itself; the service does, and only if configured. In SharePoint the **Unmanaged devices** access control set to **Allow limited, web-only access** (or `Set-SPOTenant -ConditionalAccessPolicy AllowLimitedAccess`) creates a matching Conditional Access policy and applies to all users; site-level settings can be stricter but not more permissive than the organisation setting.',
            'Know the edges. Users on unmanaged devices can preview but not download, print or sync. Microsoft recommends also blocking apps that do not use modern authentication. "Anyone" links are not affected and still allow download. People with specific-people links who verify with a code are affected unless `ApplyAppEnforcedRestrictionsToAdHocRecipients` is set to false. Reverting to full access can take up to 24 hours.',
          ],
        },
        {
          heading: 'Designing the minimum policy set',
          body: [
            'All applicable policies combine, so an external user hit by your all-users MFA policy, a guest-specific policy and a SharePoint session policy must satisfy all three. That is a reason to make external policies explicit rather than relying on all-users policies that include guests by accident. A typical set: MFA (or strength) for all external types with trust configured per partner; terms of use and sign-in frequency for B2B collaboration guests only; app-enforced restrictions for browser access to SharePoint and Exchange from devices that are not compliant or hybrid joined; and exclusions from user risk policies for external users.',
          ],
        },
      ],
      keyFacts: {
        title: 'External User Control Support',
        headers: ['Control', 'B2B collaboration', 'B2B direct connect'],
        rows: [
          ['Require MFA', 'Supported (resource tenant MFA if no trust)', 'Supported only with inbound MFA trust; otherwise blocked'],
          ['Require compliant or hybrid joined device', 'Supported with inbound device trust', 'Supported with inbound device trust'],
          ['Terms of use', 'Supported', 'Not supported'],
          ['Sign-in frequency / persistent browser', 'Supported', 'Not supported'],
          ['App-enforced restrictions / CA App Control', 'Supported', 'Not supported'],
          ['Approved client app / app protection / password change', 'Not supported', 'Not supported'],
          ['Authentication strength', 'Entra-authenticated guests only', 'Entra-authenticated, with trust'],
          ['CAE', 'Not supported for guest accounts', 'Not supported'],
        ],
      },
      licensing: [
        '**Entra ID P1** for Conditional Access; external users are billed under the External ID monthly active user model, and resource-tenant MFA for guests consumes the resource tenant\'s capability.',
        '**Conditional Access Administrator** for policies; **Security Administrator** to change cross-tenant access settings; **SharePoint Administrator** for unmanaged device access control; **Exchange Administrator** for OWA limited access.',
        'Terms of use: tenant limit of 40 terms.',
      ],
      signals: [
        { source: 'SigninLogs with `UserType`, `HomeTenantId`, `ResourceTenantId`, `CrossTenantAccessType`', tells: 'Which external sign-ins happened, from which home tenant and whether they were B2B collaboration or direct connect.' },
        { source: 'Sign-in event → Conditional Access tab', tells: 'Which policy blocked or challenged an external user and which control was unsupported or unsatisfied.' },
        { source: 'Cross-tenant access settings (default and per organisation)', tells: 'Whether MFA and device claims from a partner are trusted.' },
        { source: 'Sign-in `AuthenticationRequirement` for guests', tells: 'Whether guests sign in single factor anywhere; should be none after rollout.' },
        { source: 'SharePoint access control and site-level `ConditionalAccessPolicy`', tells: 'Whether the service actually enforces limited access for the claim CA passes.' },
        { source: 'SharePoint sharing reports (Anyone links)', tells: 'Content that bypasses app-enforced restrictions entirely.' },
      ],
      misconceptions: [
        { myth: 'Checking Use app enforced restrictions in CA blocks downloads.', reality: 'CA only passes device information. SharePoint and Exchange must be configured to enforce limited access.' },
        { myth: 'A guest MFA policy with terms of use and a 12 hour sign-in frequency is fine for Teams shared channel partners.', reality: 'B2B direct connect does not support terms of use or sign-in frequency, and MFA only works with inbound MFA trust.' },
        { myth: 'You can protect guest access with app protection policies.', reality: 'Approved client app and app protection require device registration in your tenant, which external users cannot do.' },
        { myth: 'Risk policies protect you from risky guests.', reality: 'Guest user risk is evaluated in the home tenant and cannot be remediated in yours. Requiring password change just blocks them.' },
        { myth: 'Limited web-only access stops all external downloads.', reality: 'Anyone links are not affected. Disable Anyone links on sites where you rely on the restriction.' },
      ],
      references: [LEARN.externalCa, LEARN.spoUnmanaged, LEARN.authStrengths, LEARN.cae, LEARN.policies, LEARN.troubleshoot],
    },
    enterpriseScenarios: [
      {
        title: 'External access baseline for a 5,000 person consultancy with 3,000 guests and two partner tenants',
        situation:
          'A 5,000 person consultancy has about 3,000 B2B guests (clients and subcontractors, many with email one-time passcode), runs Teams shared channels with two strategic partner tenants (Contoso and Fabrikam), and has a sister company synced in as B2B collaboration members. A client audit found guests signing in single factor and downloading full project libraries to personal devices.',
        objective:
          'Every external sign-in uses MFA, B2B direct connect works for the two partners, guests on unmanaged devices get browser-only access to SharePoint and Outlook on the web, and the policies match the external support matrix exactly.',
        planning: {
          scope: 'In scope: all six external user types, all resources for MFA; SharePoint and Exchange for app-enforced restrictions. Inbound MFA trust for Contoso, Fabrikam and the sister company only (per-organisation settings), device trust for the sister company only. Out of scope: email one-time passcode guests for authentication strength (not supported; they get the classic MFA control); risk policies (external users group excluded).',
          stakeholders: [
            'Identity team: owns CA policies and cross-tenant settings.',
            'Collaboration team: owns SharePoint access control, sharing settings and Teams shared channels.',
            'Partner managers for Contoso and Fabrikam: confirm partner MFA enforcement before trust is enabled.',
            'Client engagement leads: communicate the change to clients and subcontractors.',
            'Legal: owns the terms of use text for guests.',
          ],
          prerequisites: [
            'Per-organisation cross-tenant settings for the two partners and the sister company with inbound MFA trust.',
            'Policy A: all external user types, all resources, require MFA (classic control so OTP guests are covered).',
            'Policy B: B2B collaboration guest and member types only, terms of use and sign-in frequency 12 hours (not applied to direct connect).',
            'Policy C: all users, SharePoint and Exchange, client apps Browser, filter exclude compliant or hybrid joined devices, session: app-enforced restrictions and never persistent.',
            'SharePoint Unmanaged devices set to Allow limited, web-only access; Anyone links disabled on client project sites.',
          ],
          pilot: 'Three weeks report-only for Policies A and B, plus one pilot client and one partner enforced. Evidence: single-factor guest sign-ins (should fall to zero for the pilot), direct connect sign-ins from the partner succeeding with home-tenant MFA, and a test guest on an unmanaged laptop unable to download from a pilot site.',
          rollout: [
            'Week 1: configure per-partner trust; publish terms of use; set SharePoint limited access on pilot sites.',
            'Weeks 1 to 3: Policies A and B in report-only; pilot client and partner enforced.',
            'Week 4: enforce Policy A for all external users.',
            'Week 5: enforce Policy B for B2B collaboration types.',
            'Week 6: enforce Policy C and tenant-wide SharePoint limited access; disable Anyone links on client sites.',
            'Week 8: first access review of guests; remove inactive guests.',
          ],
          rollback: 'Policies can go back to Report-only immediately. SharePoint limited access is slower: reverting to full access can take up to 24 hours, so roll SharePoint out site by site first.',
          monitoring: [
            '`SigninLogs | where UserType == "Guest" | summarize count() by AuthenticationRequirement, AppDisplayName` weekly; single-factor count must be zero.',
            'Direct connect failures with `53003` from partner tenants; any rise after a partner changes its own settings.',
            'Monthly: Anyone links created on sites that rely on limited access.',
          ],
          risks: [
            { risk: 'Shared channel partners blocked because MFA trust is off or terms of use applies to them.', mitigation: 'Per-partner MFA trust before enforcement; Policy B excludes direct connect by user type.' },
            { risk: 'Trusting a partner whose MFA is weak.', mitigation: 'Partner manager confirms partner policy; review yearly.' },
            { risk: 'Downloads still possible through Anyone links.', mitigation: 'Disable Anyone links on client project sites.' },
            { risk: 'Guests register MFA in the resource tenant under an attacker\'s control.', mitigation: 'Prefer MFA trust for known Entra partners; access reviews for guests.' },
          ],
        },
        successCriteria: [
          'Zero single-factor external sign-ins 30 days after enforcement.',
          'Shared channels with both partners working with home-tenant MFA.',
          'Test guest on an unmanaged device cannot download, print or sync from client sites.',
          'No terms of use or session control applies to B2B direct connect users.',
        ],
      },
      {
        title: 'Partner engineer blocked from a Teams shared channel with AADSTS53003',
        situation:
          'Two weeks after the external baseline went live, an engineer from a partner tenant cannot open files in a Teams shared channel and sees `AADSTS53003`. Another partner user, who also has a guest account in the tenant from an older project, can open the same files. The project lead escalates because a delivery deadline is close.',
        objective:
          'Find which policy and which unsupported or unsatisfied control blocks the engineer, and fix it without excluding the partner from MFA.',
        planning: {
          scope: 'The blocked engineer\'s sign-ins, the external policies, and the cross-tenant settings for that partner.',
          stakeholders: [
            'Identity engineer: owns the investigation.',
            'Collaboration team: owns the shared channel.',
            'Partner\'s IT contact: confirms their outbound settings and MFA policy.',
            'Project lead: informed of the fix and timing.',
          ],
          prerequisites: [
            'Reports Reader for sign-in logs (direct connect sign-ins appear in the resource tenant logs).',
            'Security Administrator to view and change cross-tenant settings.',
          ],
          pilot: 'Not applicable. Add a direct connect test account from each partner to the post-change test plan.',
          rollout: [
            'Pull the blocked sign-in by correlation ID.',
            'Work the investigation walk and identify the policy and control.',
            'Agree the fix with the security lead if it changes a trust setting.',
            'Fix the policy scope or the per-partner trust setting.',
            'Retest with the engineer and with the colleague who has a guest object.',
          ],
          rollback: 'If a fix to a policy causes wider impact, revert that single change; do not disable the external MFA policy.',
          monitoring: [
            'For one week: `53003` sign-ins where `CrossTenantAccessType` is B2B direct connect, grouped by home tenant and policy.',
            'Audit log alert on any change to cross-tenant access settings.',
          ],
          risks: [
            { risk: 'Fixing by excluding the partner from the external MFA policy.', mitigation: 'Trust the partner\'s MFA instead; exclusion only with security approval.' },
            { risk: 'Changing default cross-tenant settings for every tenant to fix one partner.', mitigation: 'Use per-organisation settings.' },
            { risk: 'Rescoping the terms of use policy accidentally drops B2B collaboration guests from it.', mitigation: 'What If tests for one guest and one direct connect user before saving the change.' },
          ],
        },
        investigation: [
          {
            question: 'Is this a B2B direct connect or a B2B collaboration sign-in?',
            check: 'Sign-in event → Basic info: cross-tenant access type, home tenant, user type.',
            interpretation: 'Direct connect for the blocked engineer and B2B collaboration for the colleague with a guest object explains why one works: different controls apply.',
          },
          {
            question: 'Which policy blocked the sign-in, and on which control?',
            check: 'Sign-in event → Conditional Access tab → failed policy → grant and session controls.',
            interpretation: 'A policy requiring terms of use, sign-in frequency or app-enforced restrictions on direct connect users fails because those controls are not supported for direct connect.',
          },
          {
            question: 'Is inbound MFA trust enabled for this partner?',
            check: 'Cross-tenant access settings → the partner organisation (or default) → Inbound → Trust settings.',
            interpretation: 'If MFA is required and trust is off, direct connect users are blocked by design; enable MFA trust for this partner.',
          },
          {
            question: 'Does the partner allow outbound direct connect for this user?',
            check: 'Ask the partner to confirm their outbound B2B direct connect settings include this user or group.',
            interpretation: 'Partner outbound settings can block the connection regardless of your policies; the fix is on their side.',
          },
          {
            question: 'Is a device control involved?',
            check: 'Conditional Access tab: any compliant or hybrid joined device requirement applying to direct connect users.',
            interpretation: 'Without inbound device trust, device state cannot be evaluated and access is blocked for both B2B collaboration and direct connect.',
          },
          {
            question: 'After the fix, does the engineer get in with home-tenant MFA?',
            check: 'New sign-in: `AuthenticationRequirement` multifactor, MFA satisfied by claim from home tenant.',
            interpretation: 'Confirms trust works; no MFA registration in your tenant is needed.',
          },
        ],
        decision: {
          title: 'External User Block Matrix',
          headers: ['Evidence', 'Cause', 'Fix'],
          rows: [
            ['Direct connect user, policy requires terms of use or sign-in frequency', 'Unsupported control for direct connect', 'Scope that policy to B2B collaboration types only.'],
            ['Direct connect user, MFA required, inbound MFA trust off', 'No trust, direct connect cannot do resource-tenant MFA', 'Enable inbound MFA trust for this partner organisation.'],
            ['Compliant device required, no inbound device trust', 'Device state cannot be evaluated', 'Enable device trust for the partner or remove device control for externals.'],
            ['All your settings correct, partner outbound blocks user', 'Partner configuration', 'Partner adds the user to outbound direct connect.'],
            ['B2B collaboration guest blocked on terms of use', 'Terms not accepted', 'User accepts terms; check the terms of use assignment.'],
          ],
        },
        successCriteria: [
          'Engineer working within the same business day without any exclusion from external MFA.',
          'Policies that use unsupported controls for direct connect rescoped.',
          'A direct connect test account added to the post-change test plan for each partner.',
        ],
      },
    ],
  },
};
