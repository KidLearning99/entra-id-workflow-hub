// Theory & enterprise scenarios: Authentication methods (AUTH-01 .. AUTH-04) and hybrid sync (HYB-01 .. HYB-04).
// Grounded in Microsoft Learn: authentication methods policy and migration, SMS/voice retirement, TAP, passkeys
// and passkey profiles, SSPR and writeback, smart lockout, Windows Hello for Business trust models, Entra CBA,
// Connect Sync vs Cloud Sync, password hash sync, Seamless SSO, soft/hard match, sync errors and accidental deletes.

const LEARN = {
  amp: { title: 'Authentication methods policy overview (and legacy migration states)', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-authentication-methods-manage' },
  ampMigrate: { title: 'Migrate MFA and SSPR policy settings to the Authentication methods policy', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/how-to-authentication-methods-manage' },
  smsRetire: { title: 'Passkeys by default and retirement of Microsoft-provided SMS and voice authentication', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-sms-voice-retirement' },
  smsExperience: { title: 'What happens when Microsoft-provided SMS and voice retire', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-sms-voice-retirement-experience' },
  smsFaq: { title: 'Frequently asked questions about SMS and voice retirement', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-sms-voice-retirement-faq' },
  regCampaign: { title: 'Run a registration campaign to set up a passkey or Microsoft Authenticator', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/how-to-mfa-registration-campaign' },
  tap: { title: 'Configure Temporary Access Pass', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/howto-authentication-temporary-access-pass' },
  passkey: { title: 'How to enable passkeys (FIDO2) in Microsoft Entra ID (passkey profiles, synced vs device-bound)', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/how-to-enable-passkey-fido2' },
  authenticatorPasskey: { title: 'Enable passkeys in Microsoft Authenticator', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/how-to-enable-authenticator-passkey' },
  fido2Vendors: { title: 'Microsoft Entra ID attestation for passkey (FIDO2) vendors', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-fido2-hardware-vendor' },
  smartLockout: { title: 'Protect user accounts from attacks with Microsoft Entra smart lockout', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/howto-password-smart-lockout' },
  ssprHow: { title: 'How it works: Microsoft Entra self-service password reset', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-sspr-howitworks' },
  ssprLicensing: { title: 'Licensing requirements for Microsoft Entra self-service password reset', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-sspr-licensing' },
  writeback: { title: 'How does self-service password reset writeback work?', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-sspr-writeback' },
  whfbPlan: { title: 'Plan a Windows Hello for Business deployment (trust types and PKI requirements)', url: 'https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/deploy/' },
  whfbCkt: { title: 'Windows Hello for Business cloud Kerberos trust deployment guide', url: 'https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/deploy/hybrid-cloud-kerberos-trust' },
  whfbFaq: { title: 'Common questions about Windows Hello for Business', url: 'https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/faq' },
  entraKerberos: { title: 'Enable passwordless security key sign-in to on-premises resources (Microsoft Entra Kerberos server object)', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/howto-authentication-passwordless-security-key-on-premises' },
  kerberosRotate: { title: 'Configure Microsoft Entra Kerberos trust (key rotation)', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/configure-microsoft-entra-kerberos-trust' },
  cbaDeep: { title: 'Microsoft Entra certificate-based authentication technical concepts', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-certificate-based-authentication-technical-deep-dive' },
  cbaHowTo: { title: 'Set up Microsoft Entra certificate-based authentication', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/how-to-certificate-based-authentication' },
  cbaCrl: { title: 'Microsoft Entra CBA certificate revocation list (CRL)', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-certificate-based-authentication-certificate-revocation-list' },
  cbaUserIds: { title: 'Mapping to the certificateUserIds attribute', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-certificate-based-authentication-certificateuserids' },
  cloudSync: { title: 'What is Microsoft Entra Cloud Sync?', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/cloud-sync/what-is-cloud-sync' },
  cloudSyncDecision: { title: 'Migrate from Connect Sync to Cloud Sync: decision guide (feature comparison)', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/cloud-sync/connect-to-cloud-sync-decision-guide' },
  phs: { title: 'Implement password hash synchronization with Microsoft Entra Connect Sync', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-password-hash-synchronization' },
  sssoHow: { title: 'Microsoft Entra seamless single sign-on: technical deep dive', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-sso-how-it-works' },
  sssoFaq: { title: 'Microsoft Entra seamless single sign-on: FAQ (Kerberos key rollover)', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-sso-faq' },
  syncFeatures: { title: 'Microsoft Entra Connect Sync service features (BlockSoftMatch, duplicate attribute resiliency)', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-syncservice-features' },
  existingTenant: { title: 'Configure Microsoft Entra Connect for an existing tenant (hard match vs soft match)', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-install-existing-tenant' },
  syncErrors: { title: 'Understanding errors during Microsoft Entra synchronization', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/tshoot-connect-sync-errors' },
  accidentalDeletes: { title: 'Microsoft Entra Connect Sync: prevent accidental deletes', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-sync-feature-prevent-accidental-deletes' },
  accidentalDeletesBoth: { title: 'How to prevent accidental deletions (Connect Sync and Cloud Sync)', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/accidental-deletes' },
  staging: { title: 'Microsoft Entra Connect: staging server and disaster recovery', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-sync-staging-server' },
  connectPrereq: { title: 'Prerequisites for Microsoft Entra Connect (Tier 0 server)', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-install-prerequisites' },
  filtering: { title: 'Microsoft Entra Connect Sync: configure filtering', url: 'https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-sync-configure-filtering' },
};

export const LEARN_AUTH_HYBRID = LEARN;

export const THEORY_AUTH_HYBRID = {
  'AUTH-01': {
    theory: {
      summary:
        'Microsoft Entra ID has three places that can switch an authentication method on: the legacy **MFA service settings**, the legacy **SSPR authentication methods** page, and the modern **Authentication methods policy**. Until the tenant reaches **Migration Complete**, these policies are evaluated as a union: a user enabled for a method in *any* of them can register and use it, so disabling SMS in one place does nothing if another place still allows it. Migration is the act of making the Authentication methods policy the single source of truth, scoped by group, and then telling Entra to ignore the legacy pages. It matters more than ever because Microsoft-provided SMS and voice are being retired as sign-in methods, so every user who still depends on a phone needs a stronger method registered and usable before the retirement reaches the tenant.',
      concepts: [
        {
          heading: 'Why the three policies behave as a union',
          body: [
            'Settings are not synchronised between the policies, and Microsoft Entra ID respects all of them. When a user tries to register Microsoft Authenticator, the registration process checks the Authentication methods policy first; if the user is not enabled there, it falls back to the legacy MFA policy (any user can register Authenticator if `Notification through mobile app` or `Verification code from mobile app or hardware token` is on), and then to the legacy SSPR policy. To stop a user using a method, it must be disabled in every policy that still counts.',
            'This is the root cause of the most common migration surprise: an admin scopes **Voice calls** to a small group, and users outside the group can still receive voice calls. They are being allowed by `Mobile phone` in the legacy SSPR policy (which enables both SMS and voice) or by `Call to phone` in the legacy MFA policy. The fix is not to fight the modern policy, it is to finish removing the method from the legacy pages and move to Migration Complete.',
          ],
        },
        {
          heading: 'The three migration states and what each one evaluates',
          body: [
            '**Pre-migration**: the Authentication methods policy is used for authentication only, and legacy settings are still respected. **Migration in progress**: the Authentication methods policy is used for both authentication and SSPR, and legacy settings are still respected. **Migration complete**: only the Authentication methods policy is used for authentication and SSPR, and legacy method settings are ignored (and locked from editing, except security questions).',
            'The state is reversible in one direction only. A tenant that started in Pre-migration can move to any state. A tenant in Migration in progress can move between In progress and Complete at any time, but cannot go back to Pre-migration. That makes **Migration complete** a safe switch to flip after testing, because rolling back to In progress restores the legacy settings immediately. The automated migration wizard does the same thing in a few clicks: it reads both legacy policies, proposes an Authentication methods policy that enables every method that was enabled in either legacy policy, and sets the state to Migration Complete.',
          ],
        },
        {
          heading: 'What does not move, even after Migration Complete',
          body: [
            'Three pieces of the legacy SSPR policy stay active. **Security questions** can only be managed in the legacy SSPR policy, so if you use them they stay enabled there. **Number of methods required to reset** is still set on the legacy SSPR page. The **SSPR administrator policy** still applies: admins can register and use methods listed under the legacy administrator policy as well as methods they are enabled for in the Authentication methods policy.',
            'Per-user MFA state (`Enabled` or `Enforced`) is also a separate thing from method configuration. Migration consolidates *which methods exist*; it does not reset any user\'s per-user MFA flag. Users left on per-user MFA keep being challenged according to that flag regardless of your Conditional Access design, which is why AUTH-01 clears those states and lets Conditional Access drive every MFA prompt.',
          ],
          bullets: [
            'The migration guide migrates tenant settings only. Individual user registrations are not migrated or changed.',
            'Only the converged (combined) registration experience understands the Authentication methods policy. Users outside it will not see the correct methods to register.',
            'Group targeting is the point of migrating: you can enable Authenticator for All users and limit SMS and Voice to one small exception group.',
          ],
        },
        {
          heading: 'The SMS and voice retirement timeline (verified December 2026)',
          body: [
            'Microsoft is retiring **Microsoft-provided** SMS and voice delivery in Entra ID. From **September 1, 2026**, passkeys became the default experience and are automatically enabled and nudged for users enabled for SMS or voice. From **February 1, 2027**, the retirement rolls out for all users except Global Administrators and external users (internal guests are included in the February group). Global Administrators and external users follow on **July 1, 2027**. February 1 is the start of a rollout, not a single moment, and Microsoft does not give a tenant-specific date, so plan to be ready before February 1.',
            'When the retirement reaches a tenant, a user who already has another usable method simply uses it. A user whose *only* usable method is SMS or voice can use it once to verify identity and is then **blocked until they register a passkey**. There is no opt-out from that behaviour. A device-bound passkey on a different device does not count as an alternative for a session where it is not available. Organisations with a genuine business or regulatory need can keep SMS and voice by configuring their own telephony provider through Microsoft Security Store; users migrated to such a provider are not affected.',
            'SSPR follows a separate clock: a tenant-specific **50-day grace period** starts when the sign-in retirement reaches the tenant, after which Microsoft-provided SMS and voice no longer count as recovery methods. A user can keep sign-in and still lose the ability to reset a forgotten password, so recovery methods must be reviewed independently (see AUTH-03).',
          ],
        },
        {
          heading: 'Group targeting, policy size and the registration campaign',
          body: [
            'Scope methods to groups, not individuals: Microsoft removed the ability to target individual users, and registration can fail when a method or campaign targets many groups. The Authentication methods policy may refuse to save once it exceeds **20 KB**, so consolidate to one group per method. To keep registrations working while you consolidate, add the new group and remove the old groups in the same operation.',
            'The **registration campaign** nudges users to register a stronger method after they complete MFA. In the **Microsoft managed** state Microsoft chooses the method (passkeys when users are enabled for them) and the snooze rules; in the **Enabled** state you choose the method, 0 to 14 snooze days, and whether snoozes are limited (three snoozes, then registration is required). A campaign can target only one method at a time. Use it to move SMS-dependent users before the retirement rather than waiting for the blocking prompt.',
          ],
        },
        {
          heading: 'Interaction with Conditional Access and authentication strengths',
          body: [
            'The Authentication methods policy decides what a user *may* register and use. Conditional Access decides what a sign-in *must* use. A method being enabled does not mean it satisfies a policy: an authentication strength such as **Phishing-resistant MFA** only accepts passkeys, Windows Hello for Business and qualifying certificate-based authentication. Equally, a strength that requires a method the user is not enabled for in the Authentication methods policy can never be satisfied, which shows up as an unexplained block.',
            'Plan the two together: enable the target methods first, measure registration, then raise Conditional Access requirements group by group (see CA-series runbooks). Doing it the other way round locks people out.',
          ],
        },
      ],
      keyFacts: {
        title: 'Migration and Retirement Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Legacy MFA/SSPR method management', 'Deprecated: cannot be managed in legacy policies from September 30, 2025', 'Tenants still on legacy pages are running on settings they can no longer maintain'],
          ['Migration state rollback', 'Complete back to In progress at any time; never back to Pre-migration', 'Flipping to Complete is a reversible test, not a one-way door'],
          ['Settings that stay in legacy SSPR', 'Security questions, number of methods required, SSPR administrator policy', 'Do not assume Migration Complete covers SSPR entirely'],
          ['Authentication methods policy size', 'May fail to save above 20 KB', 'Many targeted groups break saves and registration'],
          ['Passkeys by default', 'From September 1, 2026, auto-enabled and nudged for SMS/voice users', 'Expect passkey prompts even if you did nothing'],
          ['Microsoft-provided SMS/voice retirement', 'Rollout starts February 1, 2027; Global Admins and external users July 1, 2027', 'Users with only SMS/voice are blocked until they register a passkey'],
          ['SSPR after retirement', 'Tenant-specific 50-day grace period, then SMS/voice no longer count for recovery', 'Sign-in readiness does not equal password-reset readiness'],
          ['Least-privilege role to edit the policy', 'Authentication Policy Administrator', 'Global Administrator is not needed for migration'],
        ],
      },
      licensing: [
        'The Authentication methods policy and the migration are available in all editions, including Entra ID Free. Passkeys (FIDO2) need no extra licence.',
        'Conditional Access and authentication strengths that enforce the new methods need **Entra ID P1**.',
        '**Authentication Policy Administrator**: edit the Authentication methods policy, migration state and registration campaign. **Authentication Administrator / Privileged Authentication Administrator**: manage individual users\' methods. **Global Reader / Security Reader / Reports Reader**: view registration and activity reports.',
        'A customer-managed telephony provider (to keep SMS/voice after retirement) is procured through Microsoft Security Store and is a separate commercial arrangement.',
      ],
      signals: [
        { source: 'Authentication methods activity and User registration details (`Get-MgReportAuthenticationMethodUserRegistrationDetail`)', tells: 'Which users have only SMS or voice registered, who is MFA-capable and SSPR-capable, and default methods. This is your retirement impact list.' },
        { source: '`SigninLogs` → `AuthenticationDetails`', tells: 'Which method actually satisfied MFA on each sign-in. Counting `Text message` and `Voice call` by user shows real dependency, not just registration.' },
        { source: '`AuditLogs` (authentication methods and policy changes)', tells: 'Who changed the Authentication methods policy or migration state and when, and admin registration or deletion of user methods.' },
        { source: 'Authentication methods policy (`GET /beta/policies/authenticationMethodsPolicy`)', tells: '`policyMigrationState`, per-method targets and registration campaign settings, as the engine sees them.' },
        { source: 'Legacy MFA service settings and SSPR authentication methods pages', tells: 'What is still allowed through the union until Migration Complete. Screenshot these before changing anything so you can roll back.' },
        { source: 'Service desk tickets tagged by method', tells: 'Spikes in "cannot reset password" or "no option to receive code" after a change point to an SSPR method-count gap.' },
      ],
      misconceptions: [
        { myth: 'Turning SMS off in the Authentication methods policy stops SMS.', reality: 'Not until Migration Complete. While legacy policies are respected, SMS stays usable if it is enabled in the legacy MFA or SSPR policy.' },
        { myth: 'Migration Complete moves everything about SSPR into the new policy.', reality: 'Security questions, number of methods required and the SSPR administrator policy remain on the legacy SSPR page.' },
        { myth: 'Once SMS retires, users with a phone number simply cannot sign in.', reality: 'Users with another usable method sign in normally. Users whose only method is SMS or voice verify once and must register a passkey before continuing.' },
        { myth: 'Registering a passkey during that prompt also fixes password reset.', reality: 'SSPR has its own 50-day grace period and method-count rules. A passkey does not make the user SSPR-eligible.' },
        { myth: 'The migration wizard migrates users\' registered methods.', reality: 'It migrates tenant policy settings only. Per-user registrations and per-user MFA states are untouched.' },
      ],
      references: [LEARN.amp, LEARN.ampMigrate, LEARN.smsRetire, LEARN.smsExperience, LEARN.smsFaq, LEARN.regCampaign],
    },
    enterpriseScenarios: [
      {
        title: 'Planned migration to the Authentication methods policy ahead of the SMS and voice retirement',
        situation:
          'A 4,000 person professional services firm still runs on the legacy MFA and SSPR pages, migration state `Migration in progress` by default. Sign-in logs show 1,100 users satisfied MFA with SMS or voice in the last 30 days and 260 of them have no other registered method. Partners travel heavily and the CFO wants zero sign-in disruption at the February 2027 retirement.',
        objective:
          'Reach `Migration complete` with group-scoped methods, move every SMS-only user to Authenticator or a passkey, and keep a documented, tested exception path, all before February 1, 2027.',
        planning: {
          scope: 'In scope: every member account, the legacy MFA and SSPR pages, the Authentication methods policy, the registration campaign. Out of scope: B2B guests from other tenants (they authenticate at home), service accounts that should be workload identities (track separately), and Conditional Access strength changes (sequenced afterwards so registration is not blocked).',
          stakeholders: [
            'Identity lead: owns the change and the migration state.',
            'Service desk manager: staffs for registration calls and owns the out-of-band identity check before any TAP.',
            'Communications team: sends the awareness, action and reminder messages to the SMS-dependent group.',
            'Executive assistants: coordinate partner and executive registration in person.',
            'Security operations: watches for registration of methods by attackers during the campaign window.',
            'Compliance: decides whether any population genuinely needs SMS via a customer-managed telephony provider.',
          ],
          prerequisites: [
            'Export of current legacy MFA service settings, legacy SSPR methods and the current Authentication methods policy (JSON), for rollback.',
            'One security group per method (for example `AMP-SMS-Exception`), no individual user targets, to stay well under the 20 KB policy limit.',
            'Temporary Access Pass enabled for a recovery group (AUTH-02) so users who lose their only method can bootstrap a new one.',
            'Two cloud-only break-glass accounts with phishing-resistant methods, excluded from the registration campaign.',
            'Per-user MFA states inventoried; plan to clear `Enabled` and `Enforced` so Conditional Access owns MFA.',
          ],
          pilot: 'IT department plus one practice group (about 250 users) for three weeks. Enable Authenticator (with number matching and context) and passkeys in the Authentication methods policy for the pilot, set the registration campaign to `Enabled` targeting the pilot, snooze 1 day, limited snoozes. Evidence: daily count of pilot users with only SMS/voice (target zero by week 3), service desk tickets per 100 users, and a sign-in log check that pilot MFA is no longer satisfied by SMS.',
          rollout: [
            'Phase 1 (week 1): Mirror legacy settings into the Authentication methods policy so nothing users rely on disappears. Keep state at `Migration in progress`.',
            'Phase 2 (weeks 2 to 4): Pilot registration campaign and communications; fix friction (app store access, personal phones policy).',
            'Phase 3 (weeks 5 to 10): Extend the campaign in waves of about 800 users by department. Executive and partner sessions in person.',
            'Phase 4 (week 11): Scope SMS and Voice to `AMP-SMS-Exception` only. Remove methods from the legacy MFA and SSPR pages one at a time, testing each.',
            'Phase 5 (week 12): Set `Migration complete`. Clear per-user MFA states. Then begin Conditional Access strength changes.',
            'Phase 6 (ongoing until retirement): Weekly review of the exception group; each member needs a named reason and an end date or a telephony-provider decision.',
          ],
          rollback: 'If sign-in or SSPR failures spike after Phase 5, set the migration state back to `Migration in progress` (Entra ID then respects the legacy settings that were left in place again; allow for replication before retesting). For Phase 4 removals, re-tick the specific legacy method. Keep the exported JSON to restore method targets with a single PATCH.',
          monitoring: [
            'Daily: `SigninLogs | mv-expand AuthenticationDetails | where AuthenticationDetails.authenticationMethod in ("Text message","Voice call")` summarised by user; target a falling count and zero outside the exception group after Phase 4.',
            'Daily: users with `methodsRegistered` containing only `mobilePhone` or `alternateMobilePhone` from the registration details report; alert if the number rises.',
            'Weekly: service desk "cannot reset password" tickets; more than 2 per 100 migrated users triggers a review of SSPR method counts.',
            'Continuous: SOC alert on security info registered from an IP or country never seen for that user during the campaign.',
          ],
          risks: [
            { risk: 'Users outside the exception group still receive SMS, so the team believes the migration failed.', mitigation: 'Expected until Migration Complete because of the union. Check the legacy pages before changing the modern policy.' },
            { risk: 'SSPR breaks for users whose only second method was SMS.', mitigation: 'Run the SSPR-capable report before Phase 4. Users who are MFA-capable but not SSPR-capable get a targeted message to add a second method.' },
            { risk: 'Attackers with phished passwords register their own Authenticator during the nudge window.', mitigation: 'Protect the `Register security information` user action with Conditional Access (trusted location or compliant device, or TAP) before the campaign starts (AUTH-03).' },
            { risk: 'The policy fails to save after adding many department groups.', mitigation: 'One group per method; nest department groups only if your group design allows it, or use a dynamic group.' },
          ],
        },
        successCriteria: [
          'Tenant at `Migration complete` with no individual user targets in any method.',
          'Zero users outside the documented exception group whose only registered method is SMS or voice, two weeks before February 1, 2027.',
          'Less than 5 percent of MFA satisfactions by SMS or voice, all from the exception group.',
          'Every exception group member has an owner, a reason and either an end date or a telephony provider decision.',
          'No increase above baseline in SSPR failure tickets in the four weeks after migration.',
        ],
      },
      {
        title: 'After Migration Complete: some users cannot reset passwords and others still see voice calls',
        situation:
          'Two days after a 2,500 person manufacturer moved to `Migration complete`, the service desk logs 70 tickets: about 50 users see "You haven\'t registered enough methods" at the SSPR portal, and about 20 users still receive voice calls although Voice calls is scoped to a 15 person exception group. The change manager wants to roll back.',
        objective:
          'Find the real cause of each symptom, decide whether a rollback is needed, and fix it without reopening SMS to everyone.',
        planning: {
          scope: 'The users in the tickets, the Authentication methods policy, the legacy SSPR page and per-user configuration. Conditional Access is out of scope unless the evidence points to it.',
          stakeholders: [
            'Identity engineer: runs the investigation.',
            'Change manager: owns the rollback decision.',
            'Service desk lead: groups tickets and contacts users.',
            'Security operations: confirms none of the voice calls are attack-driven MFA prompts.',
          ],
          prerequisites: [
            'Exports of the pre-migration policies (taken before the change).',
            'Reports Reader or Global Reader for registration details; Authentication Policy Administrator to change the policy.',
          ],
          pilot: 'Not applicable. Validate each fix on two affected users before applying it to the whole group.',
          rollout: [
            'Triage: split tickets into the SSPR group and the voice group.',
            'Investigate each group with the walk below.',
            'Apply the fix to two users, confirm, then to all affected users.',
            'Decide on rollback only if a fix cannot be applied within the business window.',
          ],
          rollback: 'Set the state to `Migration in progress` if, and only if, a large population cannot sign in or reset and no targeted fix is available the same day. This makes Entra ID respect the legacy settings again; record which legacy methods were still ticked.',
          monitoring: [
            'Re-run the registration details report daily for the affected users until they are SSPR-capable.',
            'Voice call satisfactions outside the exception group from `SigninLogs`, which should drop to zero.',
          ],
          risks: [
            { risk: 'Rolling back hides the real cause and the same tickets reappear later.', mitigation: 'Use the investigation to find the cause first; rollback is a last resort.' },
            { risk: 'Re-enabling SMS for everyone to clear the SSPR tickets.', mitigation: 'Fix the method count per user (add a second method with a TAP) rather than widening the policy.' },
            { risk: 'Issuing TAPs to clear tickets quickly without identity checks.', mitigation: 'Use the same out-of-band verification as AUTH-02 for every TAP, even under ticket pressure.' },
          ],
        },
        investigation: [
          {
            question: 'What methods does each SSPR-failing user have, and which of them count for SSPR?',
            check: 'User → Authentication methods (usable vs non-usable) and the registration details report (`isSsprCapable`, `methodsRegistered`). Compare with **Number of methods required to reset** on the legacy SSPR page.',
            interpretation: 'If the policy requires two methods and the user has Authenticator plus an OATH token, they still have one method for SSPR: Microsoft Authenticator, software OATH and hardware OATH count as a single method. That is a design gap, not a migration bug.',
          },
          {
            question: 'Was a method the user relied on for SSPR removed from scope?',
            check: 'Compare the pre-migration SSPR export (for example `Mobile phone` or `Office phone` enabled) with the current SMS, Voice and Email OTP targets.',
            interpretation: 'If `Office phone` was a reset method and Voice calls is now scoped to the exception group, users who only had office phone lost a method. Decide whether to add Email OTP or ask users to register a second method.',
          },
          {
            question: 'Are the voice-call users members of the exception group directly or through nesting?',
            check: 'Group membership of each user, including nested groups, for every group targeted by Voice calls.',
            interpretation: 'If they are members (often through a nested department group), the policy is working as configured and the target is wrong.',
          },
          {
            question: 'Is the tenant really at Migration Complete, and when did it change?',
            check: '`GET /beta/policies/authenticationMethodsPolicy` → `policyMigrationState`, plus `AuditLogs` for the change.',
            interpretation: 'If it still reads `migrationInProgress` (a second admin rolled it back, or the change failed), the union explains the voice calls.',
          },
          {
            question: 'Are the voice calls even sign-ins the user started?',
            check: '`SigninLogs` for those users: IP, ASN, location and app for the sign-ins where voice satisfied MFA.',
            interpretation: 'Calls the user did not initiate from an unfamiliar ASN are an attack using the user\'s password, not a policy problem. Hand over to the SOC (IDP-04) and reset the password.',
          },
          {
            question: 'Do the users have a valid alternative method for the current device?',
            check: 'Registration details: is there a passkey only on another device, or only an expired TAP?',
            interpretation: 'A device-bound passkey on a lost phone gives no alternative. Issue a TAP after out-of-band verification and register a new method.',
          },
        ],
        decision: {
          title: 'Symptom to Action Matrix',
          headers: ['Evidence', 'Cause', 'Action'],
          rows: [
            ['Two methods required; user has Authenticator plus OATH only', 'Authenticator and OATH count as one method for SSPR', 'Ask the user to add Email OTP or another eligible method; issue a TAP if they cannot sign in'],
            ['Office phone was the second reset method; Voice now scoped to the exception group', 'Migration narrowed SSPR methods', 'Enable Email OTP for SSPR or require a second registration before narrowing'],
            ['Voice-call user is in a nested group inside the exception target', 'Target is wider than intended', 'Replace the target with a flat, owned exception group'],
            ['`policyMigrationState` is `migrationInProgress`', 'State was reverted or never saved', 'Set `migrationComplete` again and find who changed it in AuditLogs'],
            ['Voice calls the user did not initiate, unfamiliar ASN', 'Password compromise driving MFA prompts', 'Security incident: IDP-02 containment, password reset, review sign-ins'],
            ['Hundreds of users affected, no targeted fix today', 'Broad design gap', 'Roll back to `Migration in progress`, fix the design, migrate again'],
          ],
        },
        successCriteria: [
          'Every ticket has a recorded cause from the matrix.',
          'Affected users are SSPR-capable within two business days without widening SMS or voice.',
          'No voice-call satisfactions outside the exception group within 24 hours of the fix.',
          'No rollback unless the matrix\'s last row applied.',
        ],
      },
    ],
  },

  'AUTH-02': {
    theory: {
      summary:
        'A **Temporary Access Pass (TAP)** is a time-limited passcode that Entra ID treats as a strong credential so a user with nothing else can sign in and register a real one. A **passkey** is a FIDO2 key pair bound to the Entra ID relying party: the private key stays in an authenticator (a security key, Microsoft Authenticator, or a synced passkey provider) and only signatures leave it, which is why it resists phishing. The onboarding pattern is simple: verify the person out of band, issue a short TAP, let them register a passkey, then the TAP expires. The hard parts are the decisions around it: who may issue a TAP, how you prove the caller is the employee, which passkey types each population may use (device-bound with attestation for admins, synced for some staff), and how to recover when the only passkey is lost.',
      concepts: [
        {
          heading: 'What a TAP really is in the authentication engine',
          body: [
            'A TAP is an authentication method in the Authentication methods policy. When a user in scope has a valid TAP, Entra ID offers it at sign-in and the sign-in completes in Entra ID; for federated domains the user is not redirected to the federated IdP. It does not replace the password, and each user can hold only one TAP: creating a new one overrides the existing pass.',
            'The policy sets **minimum, maximum and default lifetime** (each 10 minutes to 30 days; defaults 1 hour, 8 hours, 1 hour), **one-time use** (default false) and **length** (8 to 48 characters, default 8). If you force one-time use in the policy, every TAP in the tenant is single-use. With a single-use TAP, the user must complete registration of a passwordless method within 10 minutes of signing in.',
            'Tokens issued during a TAP sign-in have their lifetime capped at the TAP expiry at the moment they are issued, but expiry does not revoke sessions already established, and session lifetime is governed by Conditional Access. If you want access to stop when the TAP stops, configure sign-in frequency for the onboarding flow.',
          ],
        },
        {
          heading: 'Who can issue a TAP, and why that is your real attack surface',
          body: [
            '**Authentication Administrators** can create, view and delete a TAP for non-admin members (not themselves). **Privileged Authentication Administrators** can do so for admins and members. **Authentication Policy Administrators** enable TAP and change its scope. **Global Readers** can see that a TAP exists, never its value. The value is shown once at creation.',
            'Because a TAP is a strong credential, the person issuing it is effectively performing identity proofing. Help-desk social engineering (a caller claiming to be a locked-out employee) is the main way TAPs are abused, so the control that matters is the out-of-band verification before issue: a video call against the HR photo, a manager callback to a number from HR records, or automated delivery to the manager from a joiner workflow. For high-assurance onboarding, Microsoft now documents identity-verified onboarding with Lifecycle Workflows; issuing a TAP alone does not provide that.',
          ],
        },
        {
          heading: 'Passkeys: device-bound vs synced, and what attestation proves',
          body: [
            '**Device-bound** passkeys keep the private key on one device: FIDO2 security keys and passkeys in Microsoft Authenticator (Secure Enclave on iOS, Secure Element or TEE on Android). **Synced** passkeys (Apple iCloud Keychain, Google Password Manager, third-party providers) are encrypted and synchronised through the provider\'s cloud so the user\'s other devices can use them. Synced passkeys do not support attestation. Microsoft\'s guidance is to treat them as phishing-resistant but with the same security posture as other unattested authenticators.',
            '**Attestation** lets Entra ID verify the make and model of the authenticator against trusted metadata at registration. Without enforced attestation, Entra ID cannot guarantee anything about the passkey, including whether it is synced or device-bound, so AAGUID allow lists become guidance rather than a security control. Attestation is checked only at registration: a passkey registered without attestation keeps working if you turn enforcement on later.',
          ],
        },
        {
          heading: 'Passkey profiles: different rules for different populations',
          body: [
            'Passkey profiles let you set enforce attestation, allowed passkey types (device-bound, synced) and AAGUID allow or block lists per targeted group. Opting in to profiles moves your existing global settings into a **Default passkey profile**, cannot be undone, and currently supports up to three profiles including the default. **Allow self-service set up** remains a global setting.',
            'When a user is in several profiles, a passkey is allowed if it fully satisfies at least one of them; there is no evaluation order. An exclusion on the Passkey (FIDO2) method blocks registration and sign-in entirely and wins over any include. A typical design is: admins and executives on a device-bound, attestation-enforced profile; general staff on a profile that also allows synced passkeys. Removing an AAGUID from an allow list stops existing passkeys of that model from signing in, so treat AAGUID changes like a production change.',
          ],
          bullets: [
            'Microsoft Authenticator AAGUIDs: iOS `90a3ccdf-635c-4729-a248-9b709135078f`, Android `de1e552d-db1d-4423-a619-566b625cdc84`.',
            'If a profile allows both device-bound and synced passkeys and targets Authenticator, users need Authenticator iOS 6.8.37 or Android 6.2507.4749 or later.',
            'The FIDO2 policy also has a 20 KB size limit; each profile and AAGUID list consumes part of it.',
          ],
        },
        {
          heading: 'Registration requirements and how the pieces chain',
          body: [
            'A user must have completed MFA within the past **five minutes** to register a passkey. A TAP sign-in satisfies that, which is exactly why TAP is the bootstrap for passwordless onboarding. On Windows, during Entra join setup a TAP can be used to join the device and provision Windows Hello for Business. On already-joined or hybrid-joined devices the user must first authenticate another way before using TAP to set up Windows Hello for Business.',
            'If device enrolment takes longer than 10 minutes, a single-use TAP may expire before the Windows Hello step; Microsoft documents two supported patterns: two single-use TAPs, or one multi-use TAP for a short window with usage monitoring. Users in scope of an SSPR registration interrupt or the ID Protection MFA registration policy are redirected to the combined registration interrupt after a browser TAP sign-in, and that interrupt does not support FIDO2 registration, so check those policies for onboarding users.',
          ],
        },
        {
          heading: 'Limits and edge cases that cause onboarding failures',
          body: [
            'A TAP cannot be used with the NPS extension or the AD FS adapter. A TAP can be issued to internal guests (UserType Guest with credentials in your tenant) but not to external guests. Changes replicate in a few minutes, so a new TAP may not be offered immediately and an expired one may still be prompted for briefly. If the policy requires one-time use and a user holds a multi-use TAP, sign-in fails with a User Credential Policy error.',
            'If a user\'s UPN changes, existing passkeys cannot be updated to match; the user deletes and re-registers them. A TAP does not satisfy the **Phishing-resistant MFA** authentication strength, so a Conditional Access policy requiring that strength on all apps must leave a path (usually the `Register security information` user action) for TAP-based registration to complete.',
          ],
        },
      ],
      keyFacts: {
        title: 'TAP and Passkey Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['TAP lifetime range', '10 minutes to 43,200 minutes (30 days)', 'Short default lifetimes limit the value of a stolen pass'],
          ['TAP policy defaults', 'Min 1 h, max 8 h, default 1 h, one-time use False, length 8', 'One-time use is off unless you turn it on'],
          ['TAPs per user', 'One; a new TAP overrides the current one', 'Re-issuing silently invalidates the previous pass'],
          ['Single-use TAP registration window', '10 minutes after sign-in', 'Slow Autopilot flows need two TAPs or a short multi-use TAP'],
          ['MFA freshness to register a passkey', 'Within the past 5 minutes', 'TAP sign-in provides it; an old session does not'],
          ['Passkey profiles', 'Up to 3 including Default; opt-in cannot be reversed', 'Plan the admin vs staff split before opting in'],
          ['Synced passkeys', 'No attestation support', 'An attestation-enforced profile cannot accept them'],
          ['Passkey licence', 'All editions including Entra ID Free', 'Cost is not a blocker for passwordless'],
        ],
      },
      licensing: [
        'TAP and passkeys (FIDO2) are available in all Entra ID editions. Conditional Access authentication strengths to require passkeys need **Entra ID P1**.',
        'Lifecycle Workflows (used to orchestrate identity-verified onboarding) require **Microsoft Entra ID Governance**; identity verification itself has separate configuration and licensing.',
        '**Authentication Policy Administrator**: TAP and passkey policy, passkey profiles. **Authentication Administrator**: issue TAPs to non-admins. **Privileged Authentication Administrator**: issue TAPs to admins. **Global Reader**: see TAP details without the code.',
        'Use PIM so TAP-issuing roles are eligible, time-bound and logged rather than permanent.',
      ],
      signals: [
        { source: '`AuditLogs` (authentication methods: admin registered security info, TAP created or deleted)', tells: 'Who issued each TAP, for whom and when. The issuing admin and the target together reveal social engineering patterns.' },
        { source: '`SigninLogs` → `AuthenticationDetails` method `Temporary Access Pass`', tells: 'When and from where the TAP was used. A TAP used from an IP or country the employee has never used is a red flag.' },
        { source: '`AuditLogs` (user registered security info)', tells: 'Which method was registered right after the TAP sign-in, including passkey AAGUID in the method details.' },
        { source: 'User → Authentication methods (portal)', tells: 'Usable vs non-usable methods with the reason, passkey type (device-bound or synced) and AAGUID, TAP expiry.' },
        { source: 'Service desk ticket and call records', tells: 'Whether the out-of-band verification was performed and recorded before the TAP was issued.' },
        { source: 'Passkey (FIDO2) policy JSON', tells: 'Profiles, attestation and AAGUID lists actually applied to each group, to explain "your organisation doesn\'t allow this security key".' },
      ],
      misconceptions: [
        { myth: 'TAP replaces the user\'s password.', reality: 'It is an extra method. The password still works unless you remove it from use with other controls.' },
        { myth: 'A TAP that has expired ends the user\'s access.', reality: 'Tokens are capped at the TAP expiry when issued, but existing sessions are not revoked. Use sign-in frequency if access must end.' },
        { myth: 'Enforce attestation blocks passkeys already registered without it.', reality: 'Attestation is evaluated at registration only. Existing unattested passkeys keep signing in.' },
        { myth: 'An AAGUID allow list guarantees only approved hardware is used.', reality: 'Only with attestation enforced. Without attestation, Entra ID cannot verify the authenticator, so the list is guidance.' },
        { myth: 'A TAP satisfies the phishing-resistant authentication strength.', reality: 'It does not. Plan a registration path that a TAP can satisfy.' },
      ],
      references: [LEARN.tap, LEARN.passkey, LEARN.authenticatorPasskey, LEARN.fido2Vendors, LEARN.regCampaign],
    },
    enterpriseScenarios: [
      {
        title: 'Passwordless day-one onboarding with TAP and passkey profiles for a 6,000 person retailer',
        situation:
          'A retailer hires about 1,500 people a year across head office, stores and distribution centres. New starters receive a temporary password by SMS, and two account takeovers last year started with an intercepted temporary password. Store staff use shared devices; head office uses Entra-joined Autopilot laptops; IT admins need hardware keys.',
        objective:
          'Every new starter signs in for the first time with a TAP that was delivered after identity verification, registers a passkey of the type their role allows, and never receives a password.',
        planning: {
          scope: 'In scope: new hires and rehires, Autopilot laptops, Authenticator passkeys for head office, FIDO2 security keys for IT admins and store staff on shared devices. Out of scope for this phase: existing staff migration (handled by the AUTH-01 campaign), contractors from partner tenants (they use B2B and authenticate at home), and kiosk devices without a named user.',
          stakeholders: [
            'HR and people operations: provide hire date, manager and photo, and confirm start dates.',
            'Hiring managers: receive the TAP for delivery on day one and confirm the person.',
            'Service desk: issues TAPs for exceptions and recovery, following the verification script.',
            'Endpoint team: Autopilot profile timing and Windows Hello for Business settings.',
            'Security architecture: owns the passkey profile design and AAGUID lists.',
            'Store operations: distributes security keys and runs in-store setup.',
          ],
          prerequisites: [
            'TAP enabled for an onboarding group and a recovery group, default lifetime 1 hour, maximum 8 hours; one-time use decided based on Autopilot timing tests.',
            'Passkey profiles opted in: `Admins` (device-bound, attestation enforced, security key AAGUIDs allowed), `Head office` (device-bound Authenticator AAGUIDs plus approved keys), and the Default profile for everyone else.',
            'Conditional Access for `Register security information` allows TAP-based registration from any location for the onboarding group only.',
            'A written verification script for the service desk (video against HR photo or manager callback to an HR-held number).',
            'Lifecycle Workflows pre-hire task (GOV-01) or an equivalent process to generate the TAP and send it to the manager, if licensed.',
          ],
          pilot: 'Two weeks with 60 head office hires and one distribution centre (40 hires). Evidence: percentage completing passkey registration on day one, Autopilot ESP duration against the single-use 10 minute window, TAP sign-ins from unexpected locations (target zero), and service desk calls per hire.',
          rollout: [
            'Phase 1: Enable TAP and passkey profiles; test both TAP models (two single-use vs one short multi-use) on Autopilot.',
            'Phase 2: Pilot head office and one distribution centre; tune lifetimes and the manager delivery email.',
            'Phase 3: Extend to all head office hires and IT admins (security keys shipped with laptops).',
            'Phase 4: Stores: security keys handed out in person by the store manager after an ID check, TAP valid for the first shift only.',
            'Phase 5: Stop issuing temporary passwords to new starters; remove the SMS temporary password process.',
          ],
          rollback: 'If onboarding fails at scale (for example an Autopilot change pushes ESP beyond the TAP window), temporarily raise the default lifetime or allow multi-use TAPs for the onboarding group only. The old temporary password process stays documented, but not active, for four weeks after Phase 5 and can be restarted by the service desk lead with security approval.',
          monitoring: [
            'Daily: `AuditLogs` TAP creations by issuer; more than 10 per issuer per day, or any TAP for a user with an admin role issued by an Authentication Administrator, is reviewed.',
            'Daily: `SigninLogs` where the authentication method is Temporary Access Pass and the country differs from the hire\'s work location.',
            'Weekly: share of new hires with a registered passkey within 24 hours of start (target 95 percent).',
            'Weekly: TAPs created but never used (indicates delivery problems or abandoned issues).',
          ],
          risks: [
            { risk: 'Help-desk social engineering: an attacker poses as a new starter who "lost" the TAP.', mitigation: 'Recovery TAPs need the verification script and a second person approval for privileged users; TAP issuance alerts go to the SOC.' },
            { risk: 'Single-use TAP expires mid-Autopilot and the hire is stuck.', mitigation: 'Pilot measures ESP time; choose two single-use TAPs or a short multi-use TAP based on evidence.' },
            { risk: 'Removing an AAGUID later stops existing keys from working.', mitigation: 'AAGUID list changes go through change control with a list of affected users.' },
            { risk: 'Staff register synced passkeys on personal devices against policy.', mitigation: 'Only the Default profile allows synced; head office profile is device-bound. Enforce attestation where the type must be guaranteed.' },
          ],
        },
        successCriteria: [
          'No new starter receives a password after Phase 5.',
          '95 percent of hires have a usable passkey within 24 hours of their first sign-in.',
          'Every TAP in AuditLogs maps to a ticket or workflow run with recorded verification.',
          'Zero account takeovers originating from onboarding credentials in the following year.',
        ],
      },
      {
        title: 'Investigating a suspicious TAP issued after a "locked out executive" call',
        situation:
          'Friday 18:10. The SOC sees a TAP created for a regional sales director by an Authentication Administrator on the outsourced service desk, followed 6 minutes later by a TAP sign-in from a hosting provider IP and registration of a new passkey. The director is on leave. The service desk agent says the caller "knew everything about the account".',
        objective:
          'Decide quickly whether this was a legitimate recovery or a social-engineering takeover, contain if needed, and fix the process gap either way.',
        planning: {
          scope: 'The director\'s account, the issuing agent\'s recent TAP activity, and any other TAPs issued by the same agent in the last 30 days.',
          stakeholders: [
            'SOC analyst: leads the investigation and containment.',
            'Service desk manager: provides the call record and agent interview.',
            'The director (contacted on a number from HR records): confirms or denies the request.',
            'Identity lead: approves containment and policy changes.',
            'HR and legal: involved if the agent acted improperly.',
          ],
          prerequisites: [
            'Security Operator or Security Administrator for risk actions, Authentication Administrator for method removal, User Administrator for session revocation.',
            'Sign-in and audit logs in Log Analytics (AUD-01) so evidence is preserved.',
          ],
          pilot: 'Not applicable. Rehearse this as a quarterly tabletop with a test account.',
          rollout: [
            'Triage (0 to 10 minutes): confirm the TAP creation, use and following registration in logs.',
            'Verification (parallel): call the director on the HR-held number.',
            'Decision (by 30 minutes): apply the matrix.',
            'Containment or closure, then process review.',
          ],
          rollback: 'If containment was applied and the request proves legitimate, restore access with a new TAP issued after proper verification and let the director register their own passkey again. Record why in the ticket.',
          monitoring: [
            'All TAPs issued by the same agent in the last 30 days, with where each was used.',
            'Sign-ins and registrations for the director for 7 days after the event.',
          ],
          risks: [
            { risk: 'Resetting the password only, leaving the attacker\'s passkey registered.', mitigation: 'Containment removes the new passkey and any other method added after the TAP, then revokes sessions.' },
            { risk: 'Contacting the director through Teams or email, which the attacker may control.', mitigation: 'Out-of-band phone call to a number from HR records.' },
            { risk: 'Blaming the agent before the evidence is complete.', mitigation: 'Treat process failure and insider action as separate findings; HR is involved only when the evidence supports it.' },
          ],
        },
        investigation: [
          {
            question: 'Was there a ticket and a recorded verification before the TAP was created?',
            check: 'Service desk ticket for the call, verification fields, call recording; `AuditLogs` TAP creation time.',
            interpretation: 'No verification recorded, or verification by "security questions" from public information, means the issue itself was a control failure regardless of outcome.',
          },
          {
            question: 'Where was the TAP used, and does it fit the user?',
            check: '`SigninLogs` filtered to the user: IP, ASN, location, device ID, user agent for the TAP sign-in.',
            interpretation: 'A hosting provider ASN and no device ID for a user on leave does not fit. A known home ISP and the user\'s compliant laptop would fit a genuine recovery.',
          },
          {
            question: 'What was registered after the TAP sign-in?',
            check: '`AuditLogs` user registered security info; User → Authentication methods (passkey type, AAGUID, creation time).',
            interpretation: 'A synced passkey or an unapproved AAGUID registered minutes after the TAP from the same suspicious IP is persistence by an attacker.',
          },
          {
            question: 'Does the director confirm the request?',
            check: 'Phone call to the HR-held number; ask about the call, the device and the location.',
            interpretation: 'A clear "I did not call" is a confirmed takeover. A confirmation with matching device and location supports legitimate recovery even if the process was weak.',
          },
          {
            question: 'Did the attacker do anything with the access?',
            check: 'Mailbox rules and forwarding (`Get-InboxRule -IncludeHidden`), consent grants, file access, other MFA methods, device registrations.',
            interpretation: 'Any of these from the suspicious IP raises severity and widens the scope to data exposure.',
          },
          {
            question: 'Is this agent or caller part of a pattern?',
            check: 'All TAPs created by the same agent in 30 days, and TAP sign-ins from the same ASN for other users.',
            interpretation: 'Several TAPs used from hosting ASNs points to a campaign targeting the service desk, or an insider.',
          },
        ],
        decision: {
          title: 'TAP Issuance Verdict Matrix',
          headers: ['Evidence', 'Verdict', 'Action'],
          rows: [
            ['User denies the request; TAP used from a hosting ASN; new passkey registered', 'Account takeover via social engineering', 'Revoke sessions, delete the new passkey and TAP, reset password, confirm user compromised (IDP-02), review the agent\'s other TAPs'],
            ['User confirms; TAP used from the user\'s known ISP and device; nothing else changed', 'Legitimate recovery, weak process', 'Close as benign; retrain the agent; enforce the verification script'],
            ['User unreachable; suspicious location; nothing registered yet', 'Unresolved, high risk', 'Delete the TAP, revoke sessions, block sign-in until the user is reached'],
            ['Same agent issued several TAPs used from hosting ASNs', 'Campaign or insider', 'Suspend the agent\'s role through PIM, escalate to HR and legal, review all affected users'],
          ],
        },
        successCriteria: [
          'Verdict recorded with supporting evidence within 30 minutes.',
          'If takeover: attacker methods and sessions removed before the password reset.',
          'TAP issuance for users with admin roles or VIP tags requires second-person approval after this incident.',
          'An alert exists for TAP use from an ASN never seen for that user.',
        ],
      },
    ],
  },

  'AUTH-03': {
    theory: {
      summary:
        'Self-service password reset is an **identity proofing decision made by a machine**: if the user can prove control of enough registered methods, Entra ID lets them set a new password (and, with writeback, writes it to Active Directory). Its security is therefore only as strong as the weakest combination of methods it accepts, which is why the hardening work is about method count, method quality and who can register methods in the first place. **Smart lockout** is the other half: it throttles password guessing in the cloud while trying to keep the genuine user working, by keeping separate counters for familiar and unfamiliar locations. In a hybrid tenant both features also protect on-premises AD, provided the cloud thresholds are tuned to trip before AD lockout does.',
      concepts: [
        {
          heading: 'How SSPR decides whether a user may reset',
          body: [
            'When a user reaches the SSPR portal, Entra ID checks, in order: that the user is enabled for SSPR; that the user has data registered for at least the **number of methods required** (one or two) among the methods the administrator allowed; whether the user holds an admin role (then the separate, stronger two-gate administrator policy applies); and where the password is managed. If the password is managed on-premises (federated, PTA or PHS) and writeback is not deployed, the user is told to contact an administrator.',
            'Method counting has a subtle rule: for SSPR, **Microsoft Authenticator, software OATH and hardware OATH tokens count as one method**. A user with Authenticator and an OATH token has one method for a two-method policy. Authenticator also cannot be the only selected method when one is required, and when two are required at least two other methods must be selected alongside it. Changing the required number or removing a method from the allowed list instantly makes users without enough remaining data unable to reset.',
          ],
        },
        {
          heading: 'Registration is the real attack surface',
          body: [
            'Requiring two methods only helps if an attacker cannot register the second method. If a user has one method and an attacker has the password, an unprotected registration page lets the attacker add their own method and then pass a two-method reset. That is why AUTH-03 pairs the method count with Conditional Access on the `Register security information` user action (trusted location or compliant device, or a Temporary Access Pass for bootstrap, see AUTH-02).',
            '**Require users to register when signing in** interrupts browser and modern-auth sign-ins until the user registers; **reconfirmation** asks users to confirm their information every 0 to 730 days (0 means never). Notifications can email the user on every reset of their password and notify Global Administrators when another admin resets their own password; these are cheap detective controls that catch unauthorised resets early.',
          ],
        },
        {
          heading: 'SSPR and the SMS and voice retirement',
          body: [
            'SSPR has its own transition. When the sign-in retirement reaches a tenant, SSPR stops prompting users to register or refresh SMS and voice, and a tenant-specific **50-day grace period** starts. When it ends, Microsoft-provided SMS and voice no longer count as recovery methods. A user on a two-method policy who relied on phone plus Authenticator then has one eligible method and sees the insufficient-methods error.',
            'Registering a passkey during the sign-in retirement prompt does not make a user SSPR-eligible. Plan recovery coverage separately: Email OTP, Authenticator, and for passwordless users the **Allow password change after secure sign-in** option, which lets users who signed in with CBA, a passkey, Authenticator passwordless or a TAP change their password from Security info without the current password. It is tenant-wide, requires P1 or P2, and is separate from SSPR.',
          ],
        },
        {
          heading: 'Writeback: the cloud reset that lands in Active Directory',
          body: [
            'With writeback, a reset is encrypted, sent outbound over the Azure Service Bus relay (port 443, no inbound rules), picked up by Connect Sync or the Cloud Sync agent and applied with the AD `SetPassword` API. That means the **on-premises policy wins**: history, complexity, age, password filters and any other AD restriction are checked before the password is committed, and the result is returned synchronously so the user sees immediately if it was rejected. SSPR performs the equivalent of an admin reset in AD, so third-party password filters must be configured to apply to admin resets.',
            'Writeback cannot reset passwords for members of AD **protected groups** (the adminCount and AdminSDHolder model). That is by design and another reason on-premises admins should not use cloud SSPR. If Connect Sync and Cloud Sync both serve the same domain, writeback for that domain is processed by the Cloud Sync agent.',
          ],
        },
        {
          heading: 'How smart lockout separates the attacker from the user',
          body: [
            'By default an account locks after **10 failed attempts** in Azure Public (3 in Azure US Government). The first lockout lasts **60 seconds** and each further lockout lasts longer; Microsoft does not disclose the rate. Smart lockout tracks the **last three bad password hashes**, so retrying the same wrong password does not increment the counter (this hash tracking is not available with pass-through authentication, because the password is validated on-premises).',
            '**Familiar and unfamiliar locations have separate counters.** A spray from attacker infrastructure locks the unfamiliar counter while the user continues from their usual location. Lockout state is synchronised across Entra data centres, so the exact number of attempts before lockout can vary slightly. Choosing **I forgot my password** in SSPR resets the lockout duration to zero; **I know my password** does not. An administrator can also unlock the cloud account without waiting.',
            'Separately, Entra ID blocks sign-ins it identifies as malicious from IP traffic analysis and returns **AADSTS50053 (IdsLocked)** regardless of password validity. So a 50053 does not prove the counter threshold was reached by that user.',
          ],
        },
        {
          heading: 'Tuning smart lockout against on-premises AD lockout',
          body: [
            'For pass-through authentication, the Entra lockout threshold must be **less** than the AD lockout threshold (Microsoft suggests AD at least two or three times higher) and the Entra lockout duration must be **longer** than the AD duration (Entra is set in seconds, AD in minutes). For example, Entra 10 attempts and 120 seconds with AD 20 attempts and 1 minute. That way a spray is stopped in the cloud before it can lock AD accounts and take users out of on-premises resources.',
            'Customising the threshold and duration requires Entra ID P1. Lower is not automatically better: a very low threshold turns stale credentials on old phones into constant lockouts and generates support load that hides real attacks.',
          ],
        },
      ],
      keyFacts: {
        title: 'SSPR and Smart Lockout Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Methods required to reset', '1 or 2', 'Two methods only helps if registration is protected'],
          ['Authenticator and OATH tokens', 'Count as a single SSPR method', 'Users with only these two fail a two-method policy'],
          ['Reconfirmation interval', '0 to 730 days (0 = never)', 'Keeps stale phone numbers from becoming reset paths'],
          ['Smart lockout default threshold', '10 attempts (Azure Public), 3 (US Government)', 'Default is already on for every tenant'],
          ['First lockout duration', '60 seconds, longer on repeat', 'Retrying during lockout keeps users locked longer'],
          ['Repeated identical bad password', 'Last three bad hashes not counted (not with PTA)', 'A stale saved password locks slower than a spray'],
          ['PTA tuning rule', 'AD threshold 2 to 3 times Entra; Entra duration longer than AD', 'Stops cloud sprays locking AD accounts'],
          ['SSPR after SMS/voice retirement', '50-day grace period, then SMS/voice no longer count', 'Recovery needs a non-phone method'],
        ],
      },
      licensing: [
        'Cloud-only password **change**: Entra ID Free. Cloud-only password **reset**: Microsoft 365 Business Standard or higher, or Entra ID P1/P2. Hybrid reset or change **with writeback**: Entra ID P1/P2 or Microsoft 365 Business Premium.',
        'Custom smart lockout values require Entra ID P1. Allow password change after secure sign-in requires P1 or P2.',
        'Conditional Access on the `Register security information` user action requires Entra ID P1.',
        '**Authentication Policy Administrator**: SSPR, registration campaign and smart lockout settings. **Hybrid Identity Administrator**: writeback configuration. **Helpdesk Administrator / Authentication Administrator**: reset passwords and unlock users within their scope.',
      ],
      signals: [
        { source: '`SigninLogs` with `ResultType == 50053`', tells: 'Cloud lockouts and malicious-IP blocks: IP, ASN, location, app and client per attempt. Distinct IP counts separate a spray from one stale device.' },
        { source: '`SigninLogs` with `ResultType == 50126`', tells: 'Invalid username or password. The pattern before a 50053 shows whether the same IP was guessing or a client was replaying a stale password.' },
        { source: '`AuditLogs` category `UserManagement` (reset and change password) and self-service password management activity', tells: 'Who reset whose password, self-service vs admin, success or failure and the reason (for example on-premises policy rejection).' },
        { source: 'SSPR usage and insights report and User registration details', tells: 'Who is registered and capable for SSPR, which methods they use and where resets fail.' },
        { source: 'Domain controller security log (lockout events) and AD `lockoutTime`', tells: 'Whether accounts are also locked on-premises, which means the cloud did not stop the attack or the source is internal.' },
        { source: 'Connect Sync or Cloud Sync writeback events', tells: 'Service Bus connectivity and writeback failures when users see "your password can\'t be reset right now".' },
      ],
      misconceptions: [
        { myth: 'Two-method SSPR is safe on its own.', reality: 'If an attacker with the password can register the second method, two methods add nothing. Protect registration.' },
        { myth: 'Every AADSTS50053 is a smart lockout threshold event.', reality: 'Entra ID also returns 50053 when it blocks sign-ins from IPs it identifies as malicious, regardless of the password.' },
        { myth: 'Smart lockout locks the user everywhere, so the user is also locked out.', reality: 'Familiar and unfamiliar locations have separate counters; a spray from unfamiliar infrastructure usually leaves the user able to sign in from familiar locations.' },
        { myth: 'Writeback bypasses on-premises password policy.', reality: 'It uses the AD SetPassword API, so history, complexity, age and filters are enforced, and the result is returned to the user immediately.' },
        { myth: 'A user with a passkey can always fix a forgotten password through SSPR.', reality: 'Passkeys are not SSPR methods. Use Allow password change after secure sign-in or make sure other SSPR methods exist.' },
      ],
      references: [LEARN.ssprHow, LEARN.smartLockout, LEARN.writeback, LEARN.ssprLicensing, LEARN.smsExperience, LEARN.regCampaign],
    },
    enterpriseScenarios: [
      {
        title: 'Hardening SSPR to two strong methods in a hybrid logistics company before phone methods stop counting',
        situation:
          'A 3,500 person logistics company with Connect Sync, PHS and password writeback allows SSPR with one method. 40 percent of users have only a mobile phone registered. An attacker recently intercepted a reset SMS via a SIM swap and reset a dispatcher\'s password. The SMS and voice retirement will remove phone methods from SSPR after the grace period.',
        objective:
          'Every user has two eligible non-phone methods, SSPR requires two, registration is protected, and resets are visible to the user and the SOC.',
        planning: {
          scope: 'In scope: all members enabled for SSPR, writeback, registration protection, notifications and the registration campaign. Out of scope: privileged admins (they are on the admin policy and should use cloud-only accounts with passkeys), shared depot kiosks (no personal methods; handled with security keys), and smart lockout values (addressed in the second scenario).',
          stakeholders: [
            'Identity lead: owns SSPR policy and the change schedule.',
            'Depot managers: help shift workers without corporate phones register Email OTP and security keys.',
            'Service desk: verification and TAP issuance for users who cannot register.',
            'Security operations: monitors registration and reset anomalies.',
            'Works council or employee representatives: consulted on using personal phones for Authenticator.',
          ],
          prerequisites: [
            'Authentication methods policy at Migration Complete (AUTH-01) with Authenticator, Email OTP and passkeys enabled.',
            'Conditional Access on `Register security information` requiring a compliant device or trusted network, with a TAP path for new or recovering users.',
            'SSPR registration details report baseline: count of users with fewer than two eligible non-phone methods.',
            'Writeback health confirmed (no Service Bus errors) and on-premises password policy documented, including minimum password age.',
          ],
          pilot: 'One region (about 400 users including two depots) for three weeks. Turn on the registration interrupt and a campaign targeting Authenticator, communicate why, and measure: percentage SSPR-capable with two non-phone methods, reset success rate, and tickets per 100 users. Only when the pilot reaches 90 percent is the required count raised to two for that region.',
          rollout: [
            'Phase 1: Protect registration with Conditional Access and enable reset notifications for users and admins.',
            'Phase 2: Enable the registration interrupt and reconfirmation (180 days) tenant-wide while still at one method.',
            'Phase 3: Region-by-region registration drive until each region reaches 90 percent with two non-phone methods.',
            'Phase 4: Raise **Number of methods required** to two once the tenant-wide figure exceeds 95 percent.',
            'Phase 5: Remove Mobile phone and Office phone from the SSPR method list before the SMS grace period ends; enable Allow password change after secure sign-in for passkey users.',
          ],
          rollback: 'Setting the required number back to one restores reset ability immediately for users with one method. Phone methods can be re-allowed while the grace period lasts. Neither change affects registered data, so rollback is low risk and can be done by an Authentication Policy Administrator in minutes.',
          monitoring: [
            'Daily: users not SSPR-capable from the registration details report, by region.',
            'Daily: `AuditLogs` self-service resets where the reset was followed within 1 hour by a new method registration or mailbox rule (possible takeover pattern).',
            'Weekly: reset failures by reason; on-premises policy rejections above 5 percent suggest the minimum password age or history settings need user guidance.',
            'Alert: any security info registration from a country the user has never signed in from.',
          ],
          risks: [
            { risk: 'Raising to two methods locks out users who only have Authenticator and OATH.', mitigation: 'Count eligible methods with the single-method rule before raising; target those users with an Email OTP drive.' },
            { risk: 'Minimum password age in AD rejects a second reset on the same day.', mitigation: 'Writeback enforces AD age rules; communicate it and let the service desk perform admin resets where justified.' },
            { risk: 'Depot workers without corporate phones cannot register Authenticator.', mitigation: 'Email OTP plus a FIDO2 security key issued at the depot; no dependency on personal phones.' },
          ],
        },
        successCriteria: [
          '95 percent of SSPR-enabled users have two eligible non-phone methods before the required count changes.',
          'SSPR requires two methods and phone methods are removed before the grace period ends.',
          'Every self-service reset sends a user notification; zero unauthorised resets in the following quarter.',
          'Reset success rate stays at or above the pre-change baseline.',
        ],
      },
      {
        title: 'Lockout storm: 60 users hit AADSTS50053 on Monday morning. Attack, stale clients or misconfiguration?',
        situation:
          'At 08:30 the service desk reports dozens of users "locked out of Outlook". Sign-in logs show 60 users with `50053` since 06:00. Some are also locked in on-premises AD and cannot log on to their PCs. The tenant uses pass-through authentication with Entra lockout threshold 10 and AD threshold 5.',
        objective:
          'Within one hour, decide whether this is a password spray, stale credentials from devices or a configuration problem, stop the business impact, and fix the root cause so it does not recur.',
        planning: {
          scope: 'The 60 affected users, their sign-in and audit logs, AD lockout events, and the smart lockout and AD lockout policies.',
          stakeholders: [
            'SOC analyst: owns the attack-or-not verdict.',
            'Identity engineer: smart lockout and AD policy changes.',
            'Service desk lead: unlocks users and communicates.',
            'Messaging team: mobile mail profiles and legacy protocol usage.',
            'AD team: DC lockout event review.',
          ],
          prerequisites: [
            'Sign-in logs in Log Analytics for KQL (AUD-01).',
            'Access to DC security logs or the AD lockout tooling.',
            'Authentication Policy Administrator to change smart lockout; Helpdesk Administrator to unlock.',
          ],
          pilot: 'Not applicable. After the incident, test new lockout values on a test account before applying them.',
          rollout: [
            'Triage (0 to 15 minutes): characterise the 50053 traffic by IP, ASN, app and client.',
            'Verdict (15 to 40 minutes): use the walk and the matrix.',
            'Contain and restore (parallel): unlock genuine users; block attacker infrastructure if confirmed.',
            'Fix (same week): align Entra and AD thresholds and remove stale clients.',
          ],
          rollback: 'Any change to smart lockout values can be reverted on the Password protection page immediately. Named-location blocks added during the incident should be time-limited and reviewed after 7 days.',
          monitoring: [
            '`SigninLogs | where ResultType in ("50053","50126") | summarize Attempts=count(), Users=dcount(UserPrincipalName) by IPAddress, AutonomousSystemNumber, bin(TimeGenerated, 15m)` to watch the source pattern.',
            'Per-user: distinct IPs and client apps among failures; one IP and one client app suggests a stale device.',
            'AD lockout events per hour; target zero after the fix.',
          ],
          risks: [
            { risk: 'Treating a spray as a nuisance and unlocking everyone.', mitigation: 'Get the verdict first. If any user had a successful sign-in from the spraying IP, that user is compromised.' },
            { risk: 'Raising the Entra threshold above AD, making AD lockouts worse.', mitigation: 'Follow the PTA rule: AD threshold at least two to three times the Entra threshold, Entra duration longer than AD.' },
            { risk: 'Blocking a whole ASN that also carries genuine users (for example a mobile carrier).', mitigation: 'Block only hosting or anonymiser ranges, time-limit the block, and check for successful legitimate sign-ins from the range first.' },
          ],
        },
        investigation: [
          {
            question: 'How many source IPs and ASNs are generating the failures, and are they familiar?',
            check: '`SigninLogs` for 50126 and 50053 grouped by IP and ASN across all affected users.',
            interpretation: 'A handful of hosting or anonymiser ASNs trying many users with few attempts each is a spray. Each user failing from their own home ISP or the corporate egress points to stale credentials, not an attack.',
          },
          {
            question: 'Which client and protocol is failing?',
            check: '`ClientAppUsed`, `AppDisplayName` and `UserAgent` for the failures.',
            interpretation: 'Exchange ActiveSync or IMAP from one device per user, failing every few minutes, is a saved old password after a password change. Browser and unknown clients from many IPs is an attack.',
          },
          {
            question: 'Are the failed attempts using the same bad password repeatedly?',
            check: 'Attempt cadence per user. (Hash tracking means identical bad passwords do not increment the counter, except under PTA.)',
            interpretation: 'Under PTA, hash tracking is not available, so a stale device replaying one wrong password does count. That explains lockouts from a single device in a PTA tenant.',
          },
          {
            question: 'Did any sprayed user sign in successfully from the attacker IPs?',
            check: '`SigninLogs | where IPAddress in (<spray IPs>) and ResultType == 0`.',
            interpretation: 'Any success is a compromised account. Move it straight to IDP-02 containment and reset the password.',
          },
          {
            question: 'Why are users also locked in AD?',
            check: 'Compare the Entra threshold (10) with AD (5) and the durations; check DC lockout events for the source workstation or the PTA agent servers.',
            interpretation: 'With PTA and AD threshold lower than Entra, cloud attempts reach AD and lock accounts before smart lockout trips. That is a configuration cause, whatever the source.',
          },
          {
            question: 'Are some 50053 events malicious-IP blocks rather than counter lockouts?',
            check: 'Look for 50053 on the very first attempts from an IP with no preceding 50126 for that user.',
            interpretation: 'That is Entra ID default protection blocking an IP it identified as malicious, which is good news: the attacker was stopped regardless of the password.',
          },
        ],
        decision: {
          title: 'Lockout Verdict Matrix',
          headers: ['Evidence', 'Verdict', 'Action'],
          rows: [
            ['Few hosting/anonymiser ASNs, many users, low attempts each, no successes', 'Password spray, contained', 'Unlock users, consider a CA block for the ASNs for 7 days, report to SOC, keep monitoring'],
            ['Spray pattern plus any successful sign-in from those IPs', 'Spray with compromise', 'IDP-02 containment for affected users, password reset, sign-in review'],
            ['One device per user, ActiveSync or IMAP, after a recent password change', 'Stale credentials (false positive for attack)', 'Remove or update the mobile profile, block legacy protocols, unlock'],
            ['AD locked as well, PTA, AD threshold lower than Entra', 'Configuration cause', 'Set AD threshold to at least 2 to 3 times Entra and Entra duration longer than AD'],
            ['50053 on first attempts from flagged IPs', 'Default protection working', 'No user action; record the IPs for threat hunting'],
          ],
        },
        successCriteria: [
          'Verdict recorded with IP, ASN and client evidence within one hour.',
          'All genuine users unlocked the same morning; any compromised user contained before password reset.',
          'AD threshold and Entra smart lockout aligned to the PTA rule within one week.',
          'No repeat of AD lockouts from cloud sign-in attempts in the following month.',
        ],
      },
    ],
  },

  'AUTH-04': {
    theory: {
      summary:
        '**Windows Hello for Business** replaces the password at Windows sign-in with a key pair protected by the TPM and unlocked by a PIN or biometric. Signing in to Entra ID with it is straightforward; the design choice is how the same credential reaches **on-premises Active Directory**, and that is what the trust model decides. **Cloud Kerberos trust** lets Entra ID issue a partial Kerberos TGT through a virtual Microsoft Entra Kerberos server object, so no PKI is needed and there is no sync delay; **key trust** and **certificate trust** use certificate-based Kerberos and need a PKI. **Certificate-based authentication (CBA)** is the related problem for smart cards: Entra ID validates an X.509 certificate directly against CAs you upload, checks revocation through a CRL you publish, and maps the certificate to a user through username bindings whose **affinity** decides how hard that mapping is to spoof.',
      concepts: [
        {
          heading: 'The three WHfB trust models and what each needs',
          body: [
            '**Cloud Kerberos trust**: users request a TGT from Entra ID through Microsoft Entra Kerberos; on-premises DCs still issue service tickets and make authorisation decisions. It uses the same infrastructure as FIDO2 security key sign-in to on-premises resources and is the only hybrid option that needs **no certificates at all**. Microsoft recommends it over key trust and as the preferred model unless you need certificate authentication scenarios.',
            '**Key trust**: the device-bound key authenticates directly to AD; DCs need certificates as the root of trust, and Connect Sync writes the public key to the user\'s `msDS-KeyCredentialLink` attribute, so there is a delay between provisioning and being able to use it on-premises. **Certificate trust**: users are issued a sign-in certificate; this needs an enterprise PKI and a certificate registration authority (AD FS), plus DC certificates.',
          ],
        },
        {
          heading: 'How cloud Kerberos trust works under the hood',
          body: [
            'Enabling Microsoft Entra Kerberos in a domain creates an `AzureADKerberos` computer object that looks like a **read-only domain controller** but has no server behind it, plus a disabled `krbtgt_AzureAD` user that holds the TGT encryption key. Entra ID uses that key to issue partial TGTs for the domain. The client presents the partial TGT to a writable DC, which exchanges it for a full TGT, and from then on normal Kerberos applies.',
            'RODC rules apply to the object. Its default **Password Replication Policy** denies high-privilege accounts, so members of privileged built-in groups cannot use cloud Kerberos trust or FIDO2 keys for on-premises sign-in. Microsoft explicitly advises against relaxing that policy because it opens an attack path from Entra ID to AD; on-premises Tier 0 admins should use separate accounts and smart cards or equivalent.',
            'You need enough **read-write DCs** in each site where users authenticate with WHfB; not every DC must be patched to the prerequisite level, only enough to carry the load. If a client hits an RODC that can cache the user\'s credentials, cloud Kerberos trust can fail, so Microsoft suggests KDC certificates on those RODCs so authentication can fall back to key trust.',
          ],
        },
        {
          heading: 'Client behaviour, line of sight and unsupported cases',
          body: [
            'Policy: `Use Windows Hello for Business` and `Use cloud trust for on-premises authentication` (Intune Settings catalog or the PassportForWork CSP `UseCloudTrustForOnPremAuth`), with `Require security device` recommended so keys are TPM-backed. If `Use certificate for on-premises authentication` is enabled, certificate trust takes precedence, so it must be not configured. When both Group Policy and Intune configure WHfB, Group Policy wins and Intune settings are ignored.',
            'On hybrid-joined devices, cloud Kerberos trust adds a provisioning prerequisite check that the user received a partial TGT; on Entra-joined devices the check is not done, so a missing Kerberos server object shows up later as no SSO to on-premises resources rather than a provisioning error. The first sign-in or unlock with WHfB after provisioning on a hybrid-joined device needs line of sight to a DC; afterwards cached sign-in works. Not supported: RDP or VDI with supplied credentials (use Remote Credential Guard or a certificate in the Hello container), `Run as`, and first sign-in on a hybrid-joined device without DC connectivity.',
          ],
          bullets: [
            'Key trust to cloud Kerberos trust: enable cloud trust, then users sign out and in (hybrid: first sign-in with DC line of sight).',
            'Certificate trust to cloud Kerberos trust: no direct path; disable certificate trust, enable cloud trust, delete the container with `certutil.exe -deletehellocontainer`, then reprovision.',
          ],
        },
        {
          heading: 'Rotating the Microsoft Entra Kerberos key',
          body: [
            'The `krbtgt_AzureAD` key is a shared secret between AD and Entra ID. Rotate it with `Set-AzureADKerberosServer ... -RotateServerKey`, which updates both sides; other krbtgt tools must not be used for this object. Microsoft does not mandate an interval: rotate on the **same schedule as your other krbtgt keys**, in maintenance windows, and immediately after a suspected compromise.',
            'Entra Kerberos uses a primary and secondary key so rotation does not interrupt users. Propagation takes several hours, so you can rotate once per 24 hours unless you add `-Force`. To fully retire old keys, rotate twice after the original keys and their tickets have expired. Check that `KeyVersion` on-premises matches `CloudKeyVersion` after rotation.',
          ],
        },
        {
          heading: 'CBA: trust, protection level and affinity',
          body: [
            'Entra CBA trusts the CAs you upload to the PKI-based trust store. Two policy layers then decide what a certificate sign-in is worth. The **authentication binding** sets the protection level: by default every certificate is **single-factor**, and you can change the tenant default to multifactor or add rules by issuer, policy OID or both. Only certificates mapped to multifactor can satisfy MFA or the phishing-resistant authentication strength. The tenant default **affinity binding is low**; it can be set to high tenant-wide or by rule.',
            'The **username binding** maps a certificate field to a user attribute. Low-affinity mappings are `PrincipalName`, `RFC822Name`, `IssuerAndSubject` and `Subject`; high-affinity mappings are `SKI`, `SHA1PublicKey` and `IssuerAndSerialNumber`. By default the SAN principal name maps to `userPrincipalName`. Bindings are evaluated by priority; when the tenant or a matching rule requires high affinity, all low-affinity bindings are removed from the list before evaluation. With multiple bindings, CBA is only as secure as the lowest-affinity binding that is still allowed.',
          ],
          bullets: [
            '`SHA1PublicKey` in Entra is the certificate **thumbprint** (SHA1 of the whole certificate), so it changes when the certificate is reissued.',
            '`IssuerAndSerialNumber` stores the serial in reversed byte order: take the value that `certutil -dump -v` prints and use it as shown in Learn\'s example.',
            'Cloud-only accounts can hold up to five certificate mappings in `certificateUserIds`; synced accounts get them from AD `altSecurityIdentities` through sync rules.',
            'If bindings use synced attributes, anyone with write rights on those AD objects (or admin on the Connect server) can change who a certificate maps to.',
          ],
        },
        {
          heading: 'CRL checking fails closed',
          body: [
            'Each trusted CA supports **one** CRL distribution point, HTTP or HTTPS (Microsoft recommends HTTP to avoid circular dependencies and latency); OCSP and LDAP are not supported. If you configure a CRL for a CA and Entra ID cannot download it because of availability, size or latency, **certificate sign-ins for that CA fail**. If you configure no CRL, no revocation check happens at all, which is acceptable for troubleshooting only.',
            'The interactive download limit is **20 MB** in public Entra ID (45 MB in US Government) and the download must complete within **10 seconds**; larger CRLs are fetched in the background with a higher service limit (65 MB public). Base and delta CRLs, if both configured, must both be valid. CRL numbers must increase. The CRL endpoint is therefore a production dependency of every smart card sign-in and needs high availability and monitoring.',
          ],
        },
      ],
      keyFacts: {
        title: 'WHfB and CBA Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['PKI needed for cloud Kerberos trust', 'None (the only hybrid option without certificates)', 'Removes DC certificate and user certificate dependencies'],
          ['Privileged AD groups and cloud Kerberos trust', 'Blocked by the AzureADKerberos password replication policy', 'Tier 0 admins need another method; do not relax the policy'],
          ['Entra Kerberos key rotation', 'Same schedule as krbtgt; once per 24 h without -Force', 'Rotating too often without -Force fails; rotate twice to retire old keys'],
          ['WHfB GPO vs Intune', 'Group Policy wins if both configure WHfB', 'Explains Intune settings that never apply on hybrid devices'],
          ['CBA defaults', 'Single-factor protection, low affinity, SAN principal name to UPN', 'A default setup does not satisfy MFA and is spoofable by a rogue template'],
          ['CRL distribution points', 'One per CA; HTTP or HTTPS; no OCSP or LDAP', 'Internal-only or LDAP CDPs cannot work'],
          ['CRL interactive limits', '20 MB and 10 seconds (public cloud)', 'Large or slow CRLs break sign-in'],
          ['certificateUserIds (cloud-only)', 'Up to 5 certificate mappings', 'Plan renewals and secondary smart cards'],
        ],
      },
      licensing: [
        'Conditional Access policies and authentication strengths that require WHfB or CBA need **Entra ID P1**. Configuring WHfB through Intune needs Intune licensing.',
        '**Authentication Policy Administrator**: CBA method policy, authentication and username bindings. **Hybrid Identity Administrator** plus on-premises Domain Admin: create and rotate the Microsoft Entra Kerberos server object. **Intune Administrator**: WHfB policies. Writing `certificateUserIds` for cloud-only users needs an admin role that can update user authorization info (see the certificateUserIds article for the current role list).',
        'CA certificates you upload become trust anchors for sign-in to your tenant, so treat the ability to manage the trust store as a Tier 0 permission.',
      ],
      signals: [
        { source: '`SigninLogs` → `AuthenticationDetails` and `AuthenticationProcessingDetails`', tells: 'Whether WHfB or a certificate satisfied the sign-in; for CBA the binding used and certificate details, and the AADSTS code on failure.' },
        { source: '`dsregcmd /status` on the client', tells: 'PRT state and, on hybrid devices, the cloud Kerberos trust prerequisite (Yes, No, Not tested) and whether a cloud TGT is present.' },
        { source: '`klist` and `klist cloud_debug`', tells: 'Whether the client holds a cloud (partial) TGT and full Kerberos tickets for file servers.' },
        { source: 'User Device Registration admin log (Event Viewer)', tells: 'WHfB provisioning prerequisite checks and why provisioning did not start.' },
        { source: '`Get-AzureADKerberosServer` output', tells: '`KeyVersion` vs `CloudKeyVersion`, `KeyUpdatedOn`; mismatches mean rotation or setup did not complete.' },
        { source: 'External HTTP check of each CRL URL', tells: 'Reachability, size, NextUpdate and CRL number; the first thing to check when all CBA for one CA fails.' },
      ],
      misconceptions: [
        { myth: 'Cloud Kerberos trust still needs Kerberos Authentication certificates on DCs.', reality: 'Cloud Kerberos trust needs no PKI. DC certificates are a key trust and certificate trust requirement (and optional for RODC fallback).' },
        { myth: 'Domain Admins can use WHfB cloud Kerberos trust if you add them to the allowed list.', reality: 'Microsoft advises against relaxing the AzureADKerberos password replication policy. Privileged groups are blocked by design.' },
        { myth: 'Uploading a CA and enabling CBA gives phishing-resistant MFA.', reality: 'The default protection level is single-factor. Map the right issuer or policy OID to multifactor first.' },
        { myth: 'SHA1PublicKey survives certificate renewal because the key is reused.', reality: 'Entra uses the certificate thumbprint for SHA1PublicKey, so a new certificate means a new value. SKI is tied to the key.' },
        { myth: 'If the CRL is unreachable, Entra ID skips the revocation check.', reality: 'If a CRL is configured and cannot be downloaded, sign-ins with certificates from that CA fail.' },
      ],
      references: [LEARN.whfbPlan, LEARN.whfbCkt, LEARN.kerberosRotate, LEARN.cbaDeep, LEARN.cbaHowTo, LEARN.cbaCrl, LEARN.cbaUserIds],
    },
    enterpriseScenarios: [
      {
        title: 'Moving 7,000 Windows devices from WHfB key trust to cloud Kerberos trust',
        situation:
          'An engineering firm runs WHfB key trust on 5,000 hybrid-joined PCs and is adding 2,000 Entra-joined Autopilot laptops. New users wait for Connect Sync before their PIN works on file shares, DC certificate renewals have caused two outages, and the new Entra-joined laptops have no SSO to on-premises file servers.',
        objective:
          'Every device uses cloud Kerberos trust for on-premises SSO, DC certificate dependency for WHfB is removed, and privileged AD accounts are unaffected.',
        planning: {
          scope: 'In scope: hybrid-joined and Entra-joined Windows 10/11 devices, the three AD domains with users, file and print servers. Out of scope: Tier 0 admin accounts (blocked by design; they keep smart cards on PAWs), RDP and VDI hosts that rely on supplied credentials (cloud Kerberos trust does not support them; Remote Credential Guard is a separate project), and servers.',
          stakeholders: [
            'Identity architect: Microsoft Entra Kerberos design and key rotation schedule.',
            'AD team: domain controller capacity per site, PRP review.',
            'Endpoint team: Intune and GPO policy, conflict clean-up.',
            'Site IT leads: line-of-sight testing for remote offices and VPN.',
            'Service desk: first sign-in guidance for hybrid users.',
          ],
          prerequisites: [
            'Microsoft Entra Kerberos server object created in each user domain with `Set-AzureADKerberosServer`; `KeyVersion` equals `CloudKeyVersion`.',
            'Enough read-write DCs at the required patch level in each site carrying WHfB authentication.',
            'Inventory of where WHfB is configured by GPO vs Intune (GPO wins if both exist).',
            '`Use certificate for on-premises authentication` confirmed not configured on target devices.',
            'RODCs that may cache user credentials identified, with KDC certificates kept for fallback.',
          ],
          pilot: 'IT department (150 devices, mixed hybrid and Entra-joined) plus one remote office reached over VPN, for two weeks. Evidence: `dsregcmd` cloud TGT present, `klist` shows full tickets for file servers, time from PIN setup to file share access (target immediate), helpdesk tickets, and any authentication against RODCs.',
          rollout: [
            'Phase 1: Create Entra Kerberos objects in all domains; schedule key rotation alongside krbtgt rotation.',
            'Phase 2: Pilot the Intune or GPO setting `Use cloud trust for on-premises authentication`.',
            'Phase 3: Entra-joined Autopilot laptops (new SSO capability, no existing credential to migrate).',
            'Phase 4: Hybrid-joined PCs in site waves; users sign out and in, first sign-in with DC line of sight.',
            'Phase 5: After 30 days with no key trust dependency, plan removal of DC certificates used only for WHfB (keep any needed for LDAPS, RODC fallback or smart cards).',
          ],
          rollback: 'Remove the cloud trust setting from the device policy; devices fall back to key trust while its prerequisites (DC certificates, key sync) remain in place. That is why Phase 5 waits 30 days. Rollback per wave takes one policy assignment change and a sign-out.',
          monitoring: [
            'Intune report or script collecting `dsregcmd /status` cloud Kerberos fields from pilot devices daily.',
            'Help desk tickets tagged "file share prompts for password", by site; more than 1 per 100 devices in a wave pauses the next wave.',
            'DC event logs for Kerberos errors from WHfB clients, per site.',
            'Monthly: `Get-AzureADKerberosServer` key versions match on every domain.',
          ],
          risks: [
            { risk: 'Remote sites without enough writable DCs fail authentication.', mitigation: 'DC capacity check per site in prerequisites; pilot a remote office.' },
            { risk: 'An old GPO silently overrides the Intune setting.', mitigation: 'Inventory and remove WHfB GPOs for target OUs before the wave.' },
            { risk: 'Someone relaxes the password replication policy so admins can use WHfB.', mitigation: 'Document the decision not to relax it and alert on changes to the AzureADKerberos object.' },
            { risk: 'Users who work only remotely never reach a DC for first sign-in.', mitigation: 'Require VPN before first sign-in on hybrid devices, or move those users to Entra-joined devices.' },
          ],
        },
        successCriteria: [
          'All target devices show a cloud TGT and access file shares with WHfB without a password prompt.',
          'New starters can use file shares immediately after PIN setup, with no sync wait.',
          'No WHfB outage caused by DC certificate expiry after Phase 5.',
          'Entra Kerberos key rotated on the krbtgt schedule with matching key versions.',
        ],
      },
      {
        title: 'All smart card sign-ins fail on Monday morning after an ADFS-to-CBA migration',
        situation:
          'A government agency moved 1,800 PIV card users from ADFS to Entra CBA last month, with high-affinity `IssuerAndSerialNumber` bindings and multifactor protection for the PIV issuing CA. On Monday from 07:00 every PIV sign-in fails; other methods work. The weekend change log shows a firewall migration at the PKI web server.',
        objective:
          'Restore smart card sign-in quickly without disabling revocation checking for longer than strictly necessary, and remove the single point of failure.',
        planning: {
          scope: 'CBA configuration, the PIV issuing CA and its CRL endpoint, and the firewall and DNS path to it. User mappings are in scope only if the evidence points to them.',
          stakeholders: [
            'Identity engineer: CBA policy and sign-in log analysis.',
            'PKI team: CRL publishing, NextUpdate, CRL number.',
            'Network team: firewall and DNS for the CRL host.',
            'CISO delegate: approves any temporary CRL exemption.',
            'Service desk: communicates the workaround (TAP or another approved method) for urgent users.',
          ],
          prerequisites: [
            'Sign-in logs access and Authentication Policy Administrator rights.',
            'A pre-approved emergency procedure for CRL exemption with a maximum duration.',
          ],
          pilot: 'Not applicable. Validate the fix with three test cards before declaring recovery.',
          rollout: [
            'Triage (0 to 15 minutes): read the AADSTS codes on failing sign-ins.',
            'Isolate (15 to 45 minutes): test the CRL URL from outside the network.',
            'Fix: restore CRL reachability or republish the CRL.',
            'Only if the fix will take hours: time-boxed CRL exemption for the CA with CISO approval.',
            'Post-incident: move the CRL to a highly available endpoint with monitoring.',
          ],
          rollback: 'A CRL exemption, if used, is removed the moment the CRL downloads successfully again; track it as an open security exception until then.',
          monitoring: [
            'Synthetic check from the internet every 5 minutes: HTTP 200, file size, NextUpdate in the future, CRL number increasing.',
            'Alert when NextUpdate is less than 48 hours away and no newer CRL has been published.',
            '`SigninLogs` with AADSTS CRL error codes (500173, 500174, 500179, 2205012, 2205014) per hour; any non-zero count pages the on-call engineer.',
          ],
          risks: [
            { risk: 'Leaving a CRL exemption in place after recovery, so revoked cards keep working.', mitigation: 'Exemption has an expiry in the change record and a daily review until removed.' },
            { risk: 'Assuming the mapping is broken and bulk-editing certificateUserIds.', mitigation: 'Read the error code first; mapping errors and CRL errors are different codes.' },
            { risk: 'Users fall back to weaker methods during the outage and the fallback stays.', mitigation: 'Any temporary method (for example a TAP) is time-limited and removed when smart card sign-in is restored.' },
          ],
        },
        investigation: [
          {
            question: 'What error do failing sign-ins return?',
            check: '`SigninLogs` for a few PIV users: `ResultType`, `ResultDescription` and authentication details.',
            interpretation: 'AADSTS500173 (cannot download CRL, invalid status code), 500179 (CRL validation timed out) or 2205012 (download timed out) point to the CRL path. 500176 means the issuing CA is not in the trust store. A binding error points to mappings.',
          },
          {
            question: 'Can the CRL be downloaded from the internet right now?',
            check: 'From a network outside the company, request the exact CRL URL configured on the CA in the trust store.',
            interpretation: 'A 403, timeout or DNS failure after the firewall migration explains every failure. Entra ID can only use an internet-reachable endpoint.',
          },
          {
            question: 'Is the CRL itself valid?',
            check: 'Inspect the downloaded CRL: NextUpdate, CRL number, size, signature, and that its Authority Key Identifier matches the CA\'s Subject Key Identifier.',
            interpretation: 'An expired NextUpdate or a CRL number that did not increase fails validation even when the URL is reachable. Size above 20 MB breaks interactive sign-in.',
          },
          {
            question: 'Is only one CA affected?',
            check: 'Group failures by certificate issuer.',
            interpretation: 'Failures limited to one issuer confirm a CA-specific CRL problem; failures across issuers suggest a policy change (for example protection level or binding rules edited).',
          },
          {
            question: 'Did anyone change the CBA policy recently?',
            check: '`AuditLogs` for authentication methods policy updates in the last 7 days.',
            interpretation: 'A changed binding priority, affinity or protection level explains failures that are not CRL errors.',
          },
        ],
        decision: {
          title: 'CBA Outage Decision Matrix',
          headers: ['Evidence', 'Cause', 'Action'],
          rows: [
            ['AADSTS500173 or timeouts; URL unreachable from the internet', 'CRL endpoint blocked or down', 'Restore firewall/DNS path; if it will take hours, time-boxed CRL exemption with approval'],
            ['URL reachable; NextUpdate in the past', 'CRL not republished', 'PKI team republishes the CRL; add expiry monitoring'],
            ['CRL larger than 20 MB (2205014)', 'CRL size', 'Clean up expired revocations, shorten validity, use delta CRLs'],
            ['500176 for one issuer', 'CA missing or changed in the trust store', 'Re-upload the correct CA and intermediate'],
            ['Binding or user-mapping errors, CRL fine', 'Mapping or policy change', 'Review AuditLogs; correct certificateUserIds format or restore the binding policy'],
          ],
        },
        successCriteria: [
          'Smart card sign-in restored with revocation checking active.',
          'Any CRL exemption removed within the approved window.',
          'CRL hosted on a highly available endpoint with synthetic monitoring and NextUpdate alerts.',
          'Runbook updated so the AADSTS code decides the first check.',
        ],
      },
    ],
  },

  'HYB-01': {
    theory: {
      summary:
        'In a hybrid tenant, Active Directory and Entra ID are joined by a **sync plane**: the Connect Sync server (or Cloud Sync agents), its service accounts, and the matching rules that decide which AD object owns which cloud object. Whoever controls that plane can change cloud identities, so a compromise of AD should never automatically become a compromise of Entra ID, and the reverse. The hardening model is plane separation: treat the sync server as Tier 0, keep Entra admins cloud-only and on-premises admins unsynced, give the connector accounts only the rights they need, and close the matching paths (soft match and hard match) that let a new AD object take over an existing cloud account. Cloud Kerberos trust then gives cloud-native devices access to on-premises resources without reintroducing that coupling.',
      concepts: [
        {
          heading: 'Why the sync server is a Tier 0 asset',
          body: [
            'The Connect Sync server holds the configuration and credentials that write to both directories: the AD DS connector account (`MSOL_` style) that reads, and with writeback writes, AD, and the Entra connector account that writes to the tenant. With password hash sync, that AD connector holds **Replicate Directory Changes** and **Replicate Directory Changes All**, the same rights an attacker uses for DCSync. Microsoft states the Connect server must be treated as a **Tier 0** component and hardened as a control plane asset.',
            'Practically: only Tier 0 admins log on to it, it is patched and monitored like a DC, it is not used as a jump box or general management server, and its configuration is exported and backed up so it can be rebuilt. Cloud Sync agents carry less configuration (it lives in the cloud) but still hold a gMSA with read access to every domain they serve, so their hosts deserve the same care.',
          ],
        },
        {
          heading: 'Soft match: how an AD object can claim a cloud account',
          body: [
            'When a **new** object arrives from AD, Entra ID first tries a **hard match** on sourceAnchor = `ImmutableId`. If none is found, it tries a **soft match** on the primary SMTP address (always) and on `userPrincipalName` when `SoftMatchOnUpn` is enabled (on by default for new tenants). A soft match converts the cloud-managed account into an on-premises managed account and overwrites every attribute that has a value in AD, including the password hash when PHS is on. Matching only happens for new incoming objects; changing an existing object to collide produces an error instead.',
            'That is the takeover path: someone with rights to create AD users creates one whose UPN or primary SMTP equals a cloud-only account, and the cloud account becomes AD-mastered with a password they set. Entra ID refuses to soft match a cloud user that holds an **admin role** (the Existing Admin Role Conflict error), but non-admin cloud accounts with sensitive access are still exposed. `BlockSoftMatchEnabled` closes the path for the whole tenant; Microsoft encourages keeping it enabled except while a planned matching exercise is running.',
          ],
          bullets: [
            'Side effect: with BlockSoftMatch on, new hybrid-joined devices can hit InvalidSoftMatch when the synced computer object should merge with the device registered in the cloud. Plan device onboarding windows or temporary disablement.',
            'Microsoft strongly recommends against syncing on-premises accounts onto pre-existing administrative accounts in Entra ID.',
          ],
        },
        {
          heading: 'Hard match and the July 2026 protections',
          body: [
            'A hard match links an incoming object whose sourceAnchor equals an existing cloud user\'s `onPremisesImmutableId`. Because an admin can stamp `onPremisesImmutableId` on a cloud user, hard match can also be used to take over a cloud-only account. `BlockCloudObjectTakeoverThroughHardMatchEnabled` blocks all hard-match takeovers for the tenant; Microsoft advises enabling it unless you need to take over cloud-only accounts.',
            'Since **July 1, 2026** Entra ID also blocks a hard match in the cloud, for both Connect Sync and Cloud Sync and regardless of client version, when the target already has `onPremisesObjectIdentifier` set, is **assigned** a privileged role, or is **eligible** for one. The errors are `InvalidHardMatch` (103: the cloud user with privileged roles is not allowed to be taken over) and `AttributeUpdateNotAllowed` (96: OnPremisesObjectIdentifier cannot be changed unless its current value is null). Recovery is deliberate: remove the role or eligibility, complete the match, restore it; or clear `onPremisesObjectIdentifier` to null. A tenant flag `allowOnPremUpdateOfOnPremisesObjectIdentifierEnabled` exists as a temporary bypass and should be switched off again after remediation.',
          ],
        },
        {
          heading: 'Plane separation: which accounts live where',
          body: [
            'The cleanest rule: **Entra privileged roles are held by cloud-only accounts**, and **AD Tier 0 accounts are not synced**. If an AD admin account syncs and holds an Entra role, an AD compromise yields a cloud admin; if a cloud admin is AD-mastered, the AD admins can reset its password through PHS. Emergency access accounts are always cloud-only.',
            'Scope sync with OU filtering so Tier 0 OUs are never in scope, and audit monthly for any directory role assignment (active or eligible) whose principal has `onPremisesSyncEnabled = true`. With the hard-match protections, a privileged cloud account is also protected from accidental takeover, but that is a safety net, not the design.',
          ],
        },
        {
          heading: 'Seamless SSO and cloud Kerberos trust are also trust links',
          body: [
            'Seamless SSO creates an `AZUREADSSOACC` computer account per forest whose Kerberos decryption key is shared with Entra ID. If that key leaks, an attacker can forge tickets that Entra ID accepts for any synced user. Microsoft says only Domain Admins should manage that account, Kerberos delegation on it must be disabled, and the key should be rolled over at least every **30 days** (HYB-03).',
            'Cloud Kerberos trust creates the `AzureADKerberos` RODC-like object and the `krbtgt_AzureAD` key so Entra ID can issue partial TGTs (AUTH-04). Its password replication policy blocks privileged groups by design, which keeps cloud-issued tickets away from Tier 0 accounts. Rotate its key on the same schedule as your other krbtgt keys. Both objects belong in the Tier 0 inventory.',
          ],
        },
        {
          heading: 'Keeping PHS on even when you federate or use PTA',
          body: [
            'Password hash sync stores a PBKDF2 derivation of the AD hash, not the hash itself, so it cannot be replayed against AD. Keeping it enabled alongside federation or PTA gives you a fallback if the federation service fails, and lets ID Protection compare credentials found in leaks with your users (leaked credentials detection). The trade-off to document is that the sync server must hold DCSync-equivalent rights, which reinforces the Tier 0 requirement.',
          ],
        },
      ],
      keyFacts: {
        title: 'Sync Plane Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['PHS rights for the AD connector account', 'Replicate Directory Changes and Replicate Directory Changes All', 'DCSync-equivalent: the sync server is Tier 0'],
          ['Soft match attributes', 'Primary SMTP always; UPN when SoftMatchOnUpn is enabled', 'A new AD user with a matching address can claim a cloud account'],
          ['Soft match against admin-role holders', 'Refused (Existing Admin Role Conflict)', 'Admins are protected; non-admin sensitive accounts are not'],
          ['BlockSoftMatch / BlockCloudObjectTakeoverThroughHardMatch', 'Off unless you enable them', 'Turn on, and only switch off during a planned matching window'],
          ['Hard match protections', 'From July 1, 2026: blocked for privileged (assigned or eligible) targets and mapped objects', 'InvalidHardMatch 103 / AttributeUpdateNotAllowed 96 are expected, not bugs'],
          ['Seamless SSO key rollover', 'At least every 30 days', 'A leaked AZUREADSSOACC key forges cloud sign-ins'],
          ['Entra Kerberos key rotation', 'Same schedule as krbtgt; no fixed Microsoft interval', 'Keep krbtgt_AzureAD in the Tier 0 rotation calendar'],
        ],
      },
      licensing: [
        'Connect Sync, Cloud Sync, PHS and the matching protections are available in Entra ID Free. Password writeback needs Entra ID P1. Leaked credentials detection detail needs Entra ID P2.',
        '**Hybrid Identity Administrator**: sync configuration and the `onPremisesSynchronization` features. **Privileged Role Administrator**: role assignment audits and temporary role removal during a planned match. On-premises **Domain Admin**: Seamless SSO and Entra Kerberos objects.',
        'Clearing `onPremisesObjectIdentifier` with Graph needs `User-OnPremisesSyncBehavior.ReadWrite.All` plus Global Administrator or Hybrid Identity Administrator.',
      ],
      signals: [
        { source: '`Get-MgDirectoryOnPremiseSynchronization` → Features', tells: '`BlockSoftMatchEnabled`, `BlockCloudObjectTakeoverThroughHardMatchEnabled`, `SoftMatchOnUpnEnabled`, `PasswordSyncEnabled` and the hard-match bypass flag.' },
        { source: 'Directory role assignments and PIM eligibility joined to `onPremisesSyncEnabled`', tells: 'Any synced account holding or eligible for a privileged role, which breaks plane separation.' },
        { source: '`AuditLogs` where `LoggedByService == "Directory Synchronization"` (or Core Directory changes to sync features)', tells: 'Objects created or updated by sync, conversions from cloud to synced, and changes to sync feature flags.' },
        { source: 'Connect Health sync errors (InvalidHardMatch, Existing Admin Role Conflict, InvalidSoftMatch)', tells: 'Attempts, intended or not, to match onto protected or already mapped accounts.' },
        { source: 'Windows Security log on the Connect server', tells: 'Interactive logons; anything other than named Tier 0 admins is an incident.' },
        { source: 'AD object audit for `AZUREADSSOACC` and `AzureADKerberos`', tells: 'Password last set (key age), delegation settings and ACL or PRP changes on the two trust objects.' },
      ],
      misconceptions: [
        { myth: 'Soft match is harmless because it only links accounts that already belong together.', reality: 'Anyone who can create an AD user with a matching UPN or SMTP can take over a non-admin cloud account and set its password.' },
        { myth: 'A synced admin account is fine if MFA is enforced in the cloud.', reality: 'AD admins can reset its password and change its attributes through sync; MFA methods can be re-registered after a reset in many flows. Keep cloud admins cloud-only.' },
        { myth: 'Hard match errors after July 2026 mean sync is broken.', reality: 'They mean Entra ID blocked a takeover of a privileged or already-mapped account. Fix the mapping deliberately.' },
        { myth: 'The AD connector account needs Domain Admin.', reality: 'PHS needs the two replication rights; writeback needs scoped password and lockout rights on the user OUs. Domain Admin is never required for normal operation.' },
      ],
      references: [LEARN.connectPrereq, LEARN.existingTenant, LEARN.syncFeatures, LEARN.syncErrors, LEARN.phs, LEARN.sssoHow, LEARN.whfbCkt],
    },
    enterpriseScenarios: [
      {
        title: 'Closing the sync-plane findings from a penetration test',
        situation:
          'A 2,200 person insurer\'s penetration test reached Global Administrator in four steps: phished a help desk technician, used their AD rights to add a user to a group that could log on to the Connect server, extracted the connector credentials, and soft matched an AD account onto a cloud-only finance user who had been given Exchange Administrator the week before through PIM eligibility. The board wants the path closed in 60 days.',
        objective:
          'No single AD compromise can produce an Entra privileged role, and the sync server and trust objects are managed as Tier 0.',
        planning: {
          scope: 'In scope: the active and staging Connect servers, connector account rights, sync scope, matching feature flags, privileged role holders, AZUREADSSOACC and AzureADKerberos objects. Out of scope: a Cloud Sync migration (HYB-02, later) and general AD tiering beyond the objects listed.',
          stakeholders: [
            'Identity lead: owns the plan and the Entra changes.',
            'AD and Tier 0 team: server hardening, logon rights, ACL review.',
            'PIM role owners: confirm every privileged role holder can move to a cloud-only admin account.',
            'Security operations: new detections for the attack path.',
            'Internal audit: verifies closure against the test report.',
          ],
          prerequisites: [
            'Inventory of directory role assignments and eligibilities with `onPremisesSyncEnabled` per principal.',
            'Two cloud-only emergency access accounts tested.',
            'Exported Connect configuration and current feature flag values (for rollback).',
            'Agreement on a naming standard for cloud-only admin accounts.',
          ],
          pilot: 'Apply the logon restrictions and feature flags in a test tenant with a copy of the Connect configuration, then on the staging server first. Evidence: sync and PHS run normally, no new export errors, and an attempted soft match of a test AD user onto a cloud-only test account fails.',
          rollout: [
            'Week 1: Restrict interactive logon on both Connect servers to named Tier 0 admins; remove the server from general management groups; enable logon alerting.',
            'Week 2: Review connector account rights (two replication rights for PHS, scoped writeback rights only); remove any Domain Admin or extra ACLs.',
            'Week 3: Enable `BlockSoftMatchEnabled` and `BlockCloudObjectTakeoverThroughHardMatchEnabled`; record a procedure for temporary disablement during planned matches and device onboarding.',
            'Weeks 4 to 6: Move every privileged role (assigned and eligible) to cloud-only admin accounts; remove roles from synced accounts.',
            'Week 7: Roll the AZUREADSSOACC key, confirm delegation is disabled, add both trust objects to the Tier 0 rotation calendar.',
            'Week 8: Re-test with the penetration testers.',
          ],
          rollback: 'Feature flags can be set back to false in one Graph call if a legitimate matching job is blocked; record who did it and switch back the same day. Logon restrictions are GPO-based and revert with the GPO link. Role moves are reversed through PIM if a cloud-only admin account cannot work.',
          monitoring: [
            'Daily query: privileged role assignments or eligibilities where the principal is synced; alert on any result.',
            'Alert: change to any `onPremisesSynchronization` feature flag (AuditLogs).',
            'Alert: interactive logon to a Connect server by a non-Tier 0 account.',
            'Monthly: AZUREADSSOACC password age under 30 days; Entra Kerberos key versions match.',
          ],
          risks: [
            { risk: 'BlockSoftMatch breaks onboarding of new hybrid-joined devices.', mitigation: 'Device onboarding windows with documented temporary disablement, or move new devices to Entra join.' },
            { risk: 'Admins resist separate cloud-only accounts.', mitigation: 'PIM activation from the cloud-only account with passkeys; leadership sponsorship from the board finding.' },
            { risk: 'Rolling the Seamless SSO key twice in a row breaks SSO.', mitigation: 'Run `Update-AzureADSSOForest` once per forest per rollover, as Microsoft warns.' },
          ],
        },
        successCriteria: [
          'Zero synced accounts hold or are eligible for a privileged Entra role.',
          'Both blocking feature flags enabled, with every temporary disablement recorded and reverted the same day.',
          'Only named Tier 0 admins can log on to sync servers; alerts tested.',
          'The penetration test path fails at the soft match and server access steps on re-test.',
        ],
      },
      {
        title: 'Alert: a cloud-only finance account became AD-synced overnight',
        situation:
          'At 06:45 a detection fires: the cloud-only account of the head of treasury (payment approval rights in the banking app, no directory role) now has `onPremisesSyncEnabled = true` and its password was overwritten at 02:12. AD shows a user with the same UPN created at 01:58 by a service account used by the HR provisioning tool. `BlockSoftMatchEnabled` is off.',
        objective:
          'Decide whether this was a legitimate onboarding mistake or a deliberate takeover, restore the account to its owner, and close the path.',
        planning: {
          scope: 'The treasury account, the new AD user and its creator, other soft matches in the same window, and the HR provisioning service account.',
          stakeholders: [
            'SOC: investigation lead and incident severity.',
            'Identity engineer: sync and matching analysis.',
            'HR systems owner: what the provisioning tool did and why.',
            'Treasury head (contacted by phone): confirms recent activity.',
            'Finance controls: pauses payment approvals for the account during the investigation.',
          ],
          prerequisites: [
            'AuditLogs and sign-in logs in Log Analytics.',
            'Hybrid Identity Administrator and User Administrator rights; AD rights to inspect the creator account.',
          ],
          pilot: 'Not applicable.',
          rollout: [
            'Contain first: block sign-in, revoke sessions and pause the account\'s payment approvals.',
            'Investigate with the walk below.',
            'Decide with the matrix.',
            'Restore and harden.',
          ],
          rollback: 'If the match was legitimate and intended (for example HR had planned to move the user to AD management), unblock the account, have the owner set a password through SSPR, and document the change. If not, remove the AD object from sync scope; the cloud object is then soft-deleted with DirSyncEnabled false, so plan restoration and conversion back to cloud-managed with Microsoft guidance before deleting anything permanently.',
          monitoring: [
            'All objects converted from cloud-managed to synced in the last 30 days (AuditLogs).',
            'Sign-ins to the treasury account after 02:12 and to the banking app.',
            'AD user creations by the HR service account outside its normal schedule.',
          ],
          risks: [
            { risk: 'Deleting the AD user immediately, which soft-deletes the cloud account and disrupts its mailbox.', mitigation: 'Block and contain first; plan the de-link and restore with the sync team.' },
            { risk: 'Missing other accounts matched by the same tool.', mitigation: 'Query all conversions in the window, not only the one alert.' },
            { risk: 'Enabling BlockSoftMatch during the incident blocks a planned onboarding the same week.', mitigation: 'Enable it anyway and use the documented temporary-disable procedure for the planned window.' },
          ],
        },
        investigation: [
          {
            question: 'Was the AD user created by the expected process for a known joiner?',
            check: 'AD creation event (creator, source host), HR system record for a joiner with this name, provisioning tool logs.',
            interpretation: 'A matching HR record and normal tool behaviour suggest a duplicate-identity mistake (the person already had a cloud account). No HR record, or creation from an unusual host, points to misuse of the service account.',
          },
          {
            question: 'Did anyone sign in to the account after the password was overwritten?',
            check: '`SigninLogs` for the account after 02:12: IP, ASN, device, app.',
            interpretation: 'Any sign-in not from the owner\'s known device and network after the overwrite is a takeover in progress.',
          },
          {
            question: 'Were MFA methods or mailbox rules changed?',
            check: 'AuditLogs security info changes; `Get-InboxRule -IncludeHidden`; app consents.',
            interpretation: 'New methods or rules after 02:12 confirm attacker activity and raise severity.',
          },
          {
            question: 'Is this an isolated match?',
            check: 'AuditLogs for other cloud-to-synced conversions in the last 24 hours and objects created by the same AD account.',
            interpretation: 'Several high-value targets in one night means a deliberate campaign through the service account.',
          },
          {
            question: 'Does the owner recognise any of it?',
            check: 'Phone call to the number in HR records.',
            interpretation: 'The owner unaware of any change plus no HR joiner record is a confirmed malicious takeover.',
          },
        ],
        decision: {
          title: 'Soft Match Event Verdict Matrix',
          headers: ['Evidence', 'Verdict', 'Action'],
          rows: [
            ['HR joiner record exists, tool ran on schedule, no sign-ins after overwrite', 'Process mistake (duplicate identity)', 'Restore owner access, fix the HR tool to check for existing cloud accounts, enable BlockSoftMatch'],
            ['No HR record, unusual creator host, sign-in after overwrite', 'Malicious takeover through AD', 'Incident: disable the service account, contain the treasury account, review all conversions, enable BlockSoftMatch'],
            ['Several sensitive accounts matched by the same account overnight', 'Campaign', 'Major incident; treat AD as compromised for that service account\'s scope'],
            ['Planned migration ticket for this user exists', 'Expected change', 'Close; confirm the owner set a new password and MFA is intact'],
          ],
        },
        successCriteria: [
          'Owner has exclusive control of the account again with verified methods.',
          'Every conversion in the window explained and recorded.',
          '`BlockSoftMatchEnabled` on, with the temporary-disable procedure documented.',
          'Detection for cloud-to-synced conversions of sensitive accounts kept as a permanent rule.',
        ],
      },
    ],
  },

  'HYB-02': {
    theory: {
      summary:
        '**Connect Sync** is an on-premises sync engine: a server with its own SQL database (metaverse and connector spaces), a rule engine, and a scheduler that runs every 30 minutes, with one active server and optional staging servers. **Cloud Sync** moves the engine into Entra ID: lightweight provisioning agents on-premises keep an outbound connection and answer SCIM-style requests, the provisioning service in the cloud holds the configuration and runs every two minutes, and several agents can be active for failover. Choosing between them, or running both, is a capability and scale decision: Cloud Sync handles disconnected forests and removes the single server, but it has object and group-size limits and no advanced sync rule engine. Coexistence works only when scopes are disjoint and cutovers follow the right order, because removing an object from one engine\'s scope before the other owns it is a delete.',
      concepts: [
        {
          heading: 'Two architectures, two failure models',
          body: [
            'Connect Sync keeps state on-premises. If the server is lost, sync stops until a staging server is promoted or the server is rebuilt (the database can be rebuilt from AD and Entra ID because sourceAnchor rejoins objects, but custom rules must be reapplied). Only **one active** Connect server per tenant is supported; staging servers import and synchronise but do not export, and do not run PHS or writeback until made active.',
            'Cloud Sync keeps configuration in the cloud and treats agents as stateless workers. Multiple active agents give automatic failover; agents update themselves and can be installed on member servers or domain controllers. Because the agent only makes outbound connections (through Azure Service Bus), a forest that cannot reach a central server, such as a newly acquired company, can be synchronised by installing an agent inside it.',
          ],
        },
        {
          heading: 'Capability differences that decide the migration',
          body: [
            'Both support users, groups, contacts, PHS, password writeback, Exchange hybrid attributes, directory extensions, OU filtering, Seamless SSO and, with device sync enabled separately in Cloud Sync, computer objects for **hybrid join**. Cloud Sync adds disconnected forests, multiple active agents, provision on demand, cloud-to-AD group provisioning and cloud-managed configuration.',
            'Connect Sync still has: unlimited objects per domain (Cloud Sync supports up to **150,000 objects per domain**), groups up to **250,000 members** (Cloud Sync **50,000**), the advanced sync rule engine, full attribute-based filtering, cross-forest references, merging attributes from multiple domains, reconciliation, and PTA and AD FS configuration from the wizard. Device writeback is not available in Cloud Sync (discontinued in favour of cloud Kerberos trust). If any of those is a hard requirement, keep Connect Sync for that scope.',
          ],
        },
        {
          heading: 'Source anchor and matching during a cutover',
          body: [
            'Both engines identify an AD object in the cloud by sourceAnchor, stored as `onPremisesImmutableId`: by default the Base64 of `mS-DS-ConsistencyGuid` (or `objectGUID` depending on configuration). For a clean handover between engines the anchor must be calculated the same way, so the cloud object is matched (hard match) rather than recreated. Microsoft recommends `ms-DS-ConsistencyGuid`, which also survives cross-forest moves.',
            'Hard match protections apply to both engines because they are enforced in the cloud: matching onto a cloud user that is privileged (assigned or eligible) or already mapped to a different on-premises object is blocked (HYB-01). Duplicate UPN or proxyAddresses in the cutover scope produce the usual errors (HYB-04).',
          ],
        },
        {
          heading: 'Coexistence rules and the order of operations',
          body: [
            'Connect Sync and Cloud Sync can run side by side against **different** scopes (different domains, or disjoint OUs). Overlapping scopes for long periods are not a design: two engines writing the same objects produce conflicting updates. When both serve the same domain, password writeback for that domain is processed by the Cloud Sync agent.',
            'The dangerous moment is removing an OU from Connect Sync. If the objects are not yet owned by Cloud Sync, Connect exports **deletes**: users are soft-deleted in Entra ID, losing access and group memberships until restored. The accidental delete threshold (500 by default) only stops a large batch; a pilot OU of 200 users goes straight through. So the safe order is: scope Cloud Sync to the pilot OU, provision on demand for test users, enable the configuration and confirm it matched the existing objects, and only then remove the OU from Connect Sync. Scope changes in Connect Sync take effect only after a full synchronisation run.',
          ],
        },
        {
          heading: 'Scale, timing and the guided migration tool',
          body: [
            'Cloud Sync runs on a two-minute scheduler; Connect Sync\'s delta cycle is 30 minutes (PHS runs every two minutes in both). That changes how quickly HR changes and disables arrive, which is a benefit for leavers but also means scoping mistakes propagate faster.',
            'Microsoft provides a guided migration tool from Connect Sync to Cloud Sync for installations that meet its prerequisites; device synchronisation is currently listed as a blocker for the tool, and when the tool does not support a scenario Microsoft directs you to documented manual procedures or to keep Connect Sync. Use the decision guide first, then the tool, then manual pilot steps.',
          ],
        },
        {
          heading: 'Protecting a cutover with staging and export analysis',
          body: [
            'On Connect Sync, a staging server lets you change configuration, run full import and full synchronisation, and inspect what would be exported with `csexport` before anything reaches the cloud. Before switching servers, Microsoft recommends an initial sync cycle and verification of pending exports, and confirming that accidental delete prevention is enabled. Switching a staging server to active while password writeback runs on another active server disrupts writeback, because only one active server can use it.',
          ],
        },
      ],
      keyFacts: {
        title: 'Connect Sync vs Cloud Sync Facts',
        headers: ['Fact', 'Connect Sync', 'Cloud Sync'],
        rows: [
          ['Scheduler', 'Delta every 30 minutes', 'Every 2 minutes'],
          ['Active instances', 'One active, optional staging servers', 'Multiple active agents with automatic failover'],
          ['Objects per AD domain', 'Unlimited', 'Up to 150,000'],
          ['Largest group', '250,000 members', '50,000 members'],
          ['Disconnected forests', 'Not supported', 'Supported (agent per forest)'],
          ['Hybrid join device sync', 'Supported', 'Supported when device sync is enabled (guided tool lists it as a blocker)'],
          ['Advanced sync rules, cross-forest references, reconciliation', 'Supported', 'Not supported'],
          ['Accidental delete prevention default', '500 deletes per export', '500 deletes (configurable per configuration)'],
        ],
      },
      licensing: [
        'Connect Sync and Cloud Sync are included with Entra ID Free. Password writeback through either requires Entra ID P1 (or Microsoft 365 Business Premium).',
        '**Hybrid Identity Administrator**: configure Cloud Sync and run the Connect wizard against the tenant. On-premises: the Cloud Sync agent uses a gMSA; Connect Sync uses an AD DS connector account. Local administrator on the sync hosts is a Tier 0 privilege.',
      ],
      signals: [
        { source: '`AADProvisioningLogs` (Cloud Sync)', tells: 'Per-object actions (create, update, match, delete), status and error codes for each sync cycle and provision-on-demand test.' },
        { source: 'Cloud Sync configuration health and agent status', tells: 'Agent availability, quarantine reasons and when the configuration last succeeded.' },
        { source: 'Synchronization Service Manager (`miisclient.exe`) and `Get-ADSyncScheduler`', tells: 'Connect run history, pending exports, staging mode state and next cycle type.' },
        { source: 'Connect Health for sync errors report', tells: 'Export errors by type, refreshed every 30 minutes.' },
        { source: '`AuditLogs` (Directory Synchronization)', tells: 'Objects created, updated or deleted by each engine, which shows double-ownership or unexpected deletes during cutover.' },
        { source: 'Deleted users in Entra ID', tells: 'Pilot users soft-deleted by a cutover in the wrong order, ready to restore.' },
      ],
      misconceptions: [
        { myth: 'Cloud Sync cannot sync devices for hybrid join.', reality: 'Current Learn documents device sync for hybrid join in Cloud Sync, enabled separately. The guided migration tool still treats device sync as a blocker.' },
        { myth: 'Cloud Sync handles bigger groups than Connect Sync.', reality: 'Connect Sync supports groups up to 250,000 members; Cloud Sync up to 50,000.' },
        { myth: 'The accidental delete threshold protects a pilot cutover.', reality: 'It only stops exports with more deletes than the threshold. A small pilot OU removed in the wrong order is deleted.' },
        { myth: 'Two active Connect servers give high availability.', reality: 'Only one active Connect Sync server per tenant is supported. Staging servers provide standby, not active-active.' },
      ],
      references: [LEARN.cloudSync, LEARN.cloudSyncDecision, LEARN.staging, LEARN.accidentalDeletesBoth, LEARN.writeback, LEARN.existingTenant],
    },
    enterpriseScenarios: [
      {
        title: 'Moving a 9,000 user tenant from Connect Sync to Cloud Sync and absorbing an acquired forest',
        situation:
          'A healthcare group runs one Connect Sync server (no staging server) for two domains with 9,000 users, and has acquired a 1,200 user clinic network with its own forest and no network trust. Leadership wants the acquired staff in the tenant in eight weeks, and the infrastructure team wants to remove the single Connect server.',
        objective:
          'Acquired forest synchronised with Cloud Sync within eight weeks; main domains migrated to Cloud Sync where capability allows, with no unplanned deletes or duplicate accounts.',
        planning: {
          scope: 'In scope: users, groups and contacts in both main domains and the acquired forest; PHS; password writeback. Out of scope until assessed: the 4,000 hybrid-joined workstations (device sync is a guided-tool blocker, so they stay on Connect or move to Entra join), and a 120,000 member distribution group that exceeds Cloud Sync\'s 50,000 limit (stays on Connect Sync scope or is redesigned).',
          stakeholders: [
            'Identity architect: capability assessment and cutover design.',
            'AD teams of both organisations: OU structure, gMSA, agent hosts.',
            'Messaging team: Exchange hybrid attributes and address uniqueness.',
            'Clinical application owners: test sign-in after each wave.',
            'Service desk: restores and duplicate account handling during waves.',
            'Change advisory board: approves each wave and its rollback.',
          ],
          prerequisites: [
            'Decision guide review recorded: objects per domain under 150,000, groups over 50,000 identified, no advanced sync rules that Cloud Sync cannot express.',
            'Source anchor confirmed as `ms-DS-ConsistencyGuid` on Connect Sync so Cloud Sync matches existing objects.',
            'Duplicate UPN and proxyAddresses report across both organisations (IdFix or equivalent) cleaned up before the acquired forest is scoped.',
            'Three Cloud Sync agents per forest on hardened Tier 0 hosts; accidental delete prevention configured with a notification mailbox.',
            'A staging Connect server built first, so the existing engine is no longer a single point of failure during the project.',
          ],
          pilot: 'Acquired forest: one clinic OU (80 users) for one week with provision on demand for five users first, then the configuration enabled. Main domains: one IT OU (150 users) moved from Connect to Cloud Sync. Evidence: provisioning logs show Match or Update (not Create) for existing users, zero objects in Deleted users, sign-in and mailbox access verified by the users, writeback tested.',
          rollout: [
            'Weeks 1 to 2: Build the staging Connect server, clean duplicates, install agents.',
            'Weeks 3 to 4: Acquired forest in OU waves of about 300 users (new objects, no Connect overlap).',
            'Week 5: Main domain pilot OU cutover in the safe order (Cloud Sync scoped and enabled, matches confirmed, then OU removed from Connect and a full sync run).',
            'Weeks 6 to 8: Remaining main domain user and group OUs in waves; workstations and the oversize group stay on Connect Sync.',
            'After week 8: decide on the remaining Connect scope (keep for devices and large group, or redesign).',
          ],
          rollback: 'Per wave: re-add the OU to Connect Sync scope and run a full sync before disabling the Cloud Sync configuration scope, so objects are never out of both scopes. If users were soft-deleted, restore them from Deleted users first, then re-run provisioning. Rollback for one wave takes under an hour if done in that order.',
          monitoring: [
            'During each wave: `AADProvisioningLogs` summarised by action and status; any `Delete` action or Create for an existing UPN stops the wave.',
            'Deleted users count every 15 minutes during cutover windows; any increase pages the change owner.',
            'Connect Health sync errors by type before and after each wave.',
            'Daily: writeback success for users in migrated OUs.',
          ],
          risks: [
            { risk: 'OU removed from Connect before Cloud Sync owns the objects.', mitigation: 'Checklist enforces the order; change cannot proceed without provisioning log evidence of matches.' },
            { risk: 'Duplicate addresses between the two organisations cause soft match onto the wrong person.', mitigation: 'Clean duplicates before scoping, and keep BlockSoftMatch on unless a planned match requires it.' },
            { risk: 'A group above 50,000 members is scoped into Cloud Sync.', mitigation: 'Pre-wave check of group sizes; that group stays in Connect scope.' },
            { risk: 'Agents installed on general-purpose servers.', mitigation: 'Dedicated Tier 0 hosts, gMSA restricted, logon limited to Tier 0 admins.' },
          ],
        },
        successCriteria: [
          'Acquired staff can sign in with their own credentials within eight weeks.',
          'Zero unplanned soft-deletes and zero duplicate accounts created during cutovers.',
          'Sync survives the loss of any single agent or server.',
          'Remaining Connect Sync scope documented with the capability that requires it.',
        ],
      },
      {
        title: 'Pilot OU cutover went wrong: users in Deleted users and duplicate accounts',
        situation:
          'During a lunchtime change, an engineer removed the `Finance` OU (210 users) from Connect Sync and enabled a Cloud Sync configuration for the same OU. Within 20 minutes, 210 users appear in Deleted users, Teams shows "user not found", and some finance users now have a second account with a `+1234` style UPN.',
        objective:
          'Restore the affected users with their mailboxes and memberships, understand exactly what each engine did, and complete the cutover correctly.',
        planning: {
          scope: 'The 210 Finance users, both sync engines, and Deleted users. Other OUs are frozen (no sync changes) until resolved.',
          stakeholders: [
            'Identity engineer: recovery and analysis.',
            'Change manager: incident ownership and communications.',
            'Messaging team: mailbox state after restore.',
            'Finance department lead: business impact and verification.',
          ],
          prerequisites: [
            'Hybrid Identity Administrator and User Administrator rights.',
            'Connect run history and Cloud Sync provisioning logs for the window.',
          ],
          pilot: 'Not applicable. Restore five users first and confirm mailbox and Teams before restoring the rest.',
          rollout: [
            'Freeze: pause the Cloud Sync configuration and stop the Connect scheduler.',
            'Investigate with the walk below.',
            'Recover in the order the matrix gives.',
            'Re-run the cutover in the safe order once the cause is clear.',
          ],
          rollback: 'Re-adding the OU to Connect Sync scope and running a full sync rejoins objects by sourceAnchor if they were restored first; do not leave both engines active on the OU afterwards.',
          monitoring: [
            'Deleted users count and duplicate UPNs (`+` pattern) until both are zero.',
            'Provisioning logs for the Finance OU after re-enabling.',
          ],
          risks: [
            { risk: 'Permanently deleting the duplicates first and losing the wrong object.', mitigation: 'Identify which object holds the mailbox and history before removing anything.' },
            { risk: 'Restoring users while Connect still exports deletes.', mitigation: 'Freeze both engines before restoring.' },
            { risk: 'Users keep working in the duplicate account and create data there.', mitigation: 'Communicate immediately that the duplicate will be removed; restore originals before users start work.' },
          ],
        },
        investigation: [
          {
            question: 'What did Connect Sync export?',
            check: 'Synchronization Service Manager run history for the export after the OU was removed: number of deletes.',
            interpretation: '210 deletes below the 500 threshold went through: Connect deleted the users because they left its scope before Cloud Sync owned them.',
          },
          {
            question: 'What did Cloud Sync do for these users?',
            check: '`AADProvisioningLogs` for the Finance OU: action per user (Create, Match, Update) and status.',
            interpretation: '`Create` means Cloud Sync did not match the existing (now deleted) objects and built new ones. That explains the duplicates.',
          },
          {
            question: 'Why did Cloud Sync not match?',
            check: 'Compare `onPremisesImmutableId` on a deleted user with the anchor Cloud Sync calculated (from the provisioning log).',
            interpretation: 'Different values mean the engines used different source anchors (for example Connect used objectGUID and Cloud Sync used ms-DS-ConsistencyGuid that was empty or different).',
          },
          {
            question: 'Why do duplicates have a `+digits` UPN?',
            check: 'Duplicate attribute resiliency: the new object\'s UPN collided with the deleted object still holding it.',
            interpretation: 'Entra ID quarantined the duplicate value and assigned a temporary UPN. It clears itself when the conflict is removed.',
          },
          {
            question: 'Which object holds the mailbox and Teams history?',
            check: 'The original (deleted) object\'s object ID vs the new object\'s; mailbox association.',
            interpretation: 'The original object owns the data; the new duplicate is the one to remove.',
          },
        ],
        decision: {
          title: 'Cutover Recovery Matrix',
          headers: ['Evidence', 'Cause', 'Action'],
          rows: [
            ['Connect exported deletes; Cloud Sync created new objects', 'Wrong order plus anchor mismatch', 'Freeze, delete the new duplicates, restore originals, fix the anchor, redo the cutover in order'],
            ['Connect exported deletes; Cloud Sync matched (Update) after restore', 'Wrong order only', 'Restore originals; Cloud Sync rejoins them; remove the OU from Connect only after matches'],
            ['No deletes from Connect; duplicates exist', 'Both engines active on the OU with different anchors', 'Remove one engine\'s scope, delete duplicates, align anchors'],
            ['Users restored but hard match blocked for some', 'Privileged or already-mapped targets (InvalidHardMatch)', 'Follow the HYB-01 recovery path for those users'],
          ],
        },
        successCriteria: [
          'All 210 users restored with mailboxes, Teams and memberships, verified by Finance.',
          'Zero duplicate accounts remaining.',
          'Cutover redone with provisioning logs showing Match or Update for every user.',
          'Cutover checklist updated: anchor comparison and order of operations are mandatory gates.',
        ],
      },
    ],
  },

  'HYB-03': {
    theory: {
      summary:
        '**Password hash sync** does not send passwords or the AD hash to the cloud. Every two minutes the sync agent pulls the NT (MD4) hash from a DC over the replication protocol, salts it, runs it through PBKDF2 with HMAC-SHA256 (1,000 iterations) and sends the result, so Entra ID can verify a typed password without being able to replay it against AD. **Password writeback** carries the other direction: a cloud reset or change is encrypted and relayed outbound to the on-premises agent, which applies it through the AD API so on-premises policy is enforced. **Seamless SSO** is a separate Kerberos trust: a computer account per forest whose key Entra ID shares, letting domain-joined machines on the corporate network sign in silently. Each mechanism has its own timing, failure modes and security exposure, and most hybrid incidents come from not knowing which one is involved.',
      concepts: [
        {
          heading: 'The PHS pipeline step by step',
          body: [
            'Every two minutes the agent requests `unicodePwd` through **MS-DRSR** (the same protocol DCs use to replicate), using the connector account\'s Replicate Directory Changes and Replicate Directory Changes All rights. The DC encrypts the MD4 hash with a key derived from the RPC session key and a salt; the agent decrypts it to the MD4 hash in memory (MD5 is used only for compatibility with the DC protocol). The agent expands the 16-byte hash to 64 bytes, adds a **10-byte per-user salt**, runs **PBKDF2 with 1,000 iterations of HMAC-SHA256**, and sends the 32-byte result with the salt and iteration count over TLS.',
            'At sign-in Entra ID runs the typed password through the same process and compares. The original MD4 hash is never transmitted and hashes are never stored in the sync database. The frequency cannot be changed, passwords sync per user in chronological order, and failed attempts are retried and logged in the event viewer.',
          ],
        },
        {
          heading: 'Password policy and account state with PHS',
          body: [
            'For synced users the **on-premises complexity policy** applies; cloud complexity does not. By default Connect sets `DisablePasswordExpiration` on synced users at each hash sync, so cloud expiry is ignored and an AD-expired password keeps working in the cloud until changed on-premises. The `CloudPasswordPolicyForPasswordSyncedUsersEnabled` feature makes Entra enforce its own expiry; enable it before turning on PHS if you need it. Users with an active session (cookie, refresh token or PRT) or passwordless sign-in are not prompted to change an expired password.',
            '`accountExpires` is **not** synchronised, so an AD account past its expiry date stays active in Entra ID; disable expired accounts with a scheduled task. Temporary passwords with "must change at next logon" sync only when `UserForcePasswordChangeOnLogonEnabled` is enabled, which Microsoft says to use only with SSPR and writeback. For smart-card-required users (SCRIL), Connect 2.4.18.0 and later sync the randomised password so the old one stops working.',
          ],
        },
        {
          heading: 'PHS during server failover: the catch-up backlog',
          body: [
            'A Connect server in staging mode does not run PHS or writeback. When it is made active, password sync resumes from its last watermark, and if it was staged for a long time it can need **many hours** to work through the backlog. During catch-up, newly changed passwords do not work in Entra ID until the backlog is processed. Microsoft advises monitoring application events (654 and 656 for batches, 657 for per-user results) and **not restarting** the sync services during catch-up, because a restart can resume from an earlier watermark.',
            'This is why a DR failover can look like "PHS is broken" for hours. Periodically promoting the staging server (off-peak) keeps its backlog short so a real failover is quick.',
          ],
        },
        {
          heading: 'How writeback works and what it cannot do',
          body: [
            'When a user with an on-premises managed password resets or changes it in the cloud, the new password is encrypted with a 2048-bit RSA key, packaged with AES-GCM 256, and sent over TLS to a **tenant-specific Service Bus relay**; the on-premises agent (Connect Sync or the Cloud Sync agent) collects it outbound over 443 and calls the AD `SetPassword` API. The operation is synchronous, so the user sees AD policy rejections (history, complexity, age, filters) immediately. Messages that cannot be delivered expire after several minutes; keys roll over every six months.',
            'Supported: self-service resets and changes, forced changes at expiry, admin resets from the Entra admin center and Graph. Not supported: resets from the Microsoft 365 admin center, legacy PowerShell modules, and resets for members of AD **protected groups**. With Connect Sync the user lookup depends on the connector space and metaverse links being intact, so objects in a broken join cannot be written back. Password writeback through Connect Sync is not supported for users in PHS staged rollout; Cloud Sync supports it.',
          ],
        },
        {
          heading: 'Seamless SSO: a shared Kerberos key per forest',
          body: [
            'Enabling Seamless SSO creates an `AZUREADSSOACC` computer account in each synced forest, registers Kerberos SPNs, and shares that account\'s Kerberos decryption key with Entra ID. A browser on a domain-joined machine on the corporate network receives a 401 challenge, gets a Kerberos ticket for the account from AD, and forwards it; Entra ID decrypts it with the shared key and signs the user in. If the key leaks, an attacker can create tickets for any synced user, so Microsoft says to protect the account (Domain Admin management only, no Kerberos delegation), store it in a protected OU and **roll over the key at least every 30 days** with `Update-AzureADSSOForest`, once per forest per rollover.',
            'Encryption type matters now: Seamless SSO supports AES256, AES128 and RC4. Microsoft documents that the July 2026 Windows Server update changes the AD default Kerberos encryption type from RC4 to AES-256, and recommends moving `AZUREADSSOACC` to AES; roll over the key **before** changing the encryption type or SSO stops working. Devices that are Entra-joined or hybrid-joined get SSO from their Primary Refresh Token instead, so where every device has a PRT, Seamless SSO adds exposure without adding much value.',
          ],
        },
        {
          heading: 'PHS as the safety net for federation and PTA',
          body: [
            'PHS can run alongside AD FS or pass-through authentication without being the sign-in method. If the federation farm or the PTA agents fail, switching the domain to managed authentication uses hashes that are already in the cloud, and leaked credentials detection works throughout. Staged rollout lets you move groups of users to cloud authentication (PHS) before changing whole domains, which is the normal path for retiring AD FS.',
          ],
        },
      ],
      keyFacts: {
        title: 'PHS, Writeback and Seamless SSO Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['PHS interval', 'Every 2 minutes, not configurable', 'Password changes normally reach the cloud within minutes'],
          ['PHS derivation', '10-byte salt, PBKDF2 with 1,000 iterations of HMAC-SHA256, 32-byte result', 'The cloud value cannot be used for pass-the-hash on-premises'],
          ['Cloud expiry for synced users', 'Ignored by default (DisablePasswordExpiration)', 'Enable CloudPasswordPolicyForPasswordSyncedUsersEnabled if needed'],
          ['accountExpires', 'Not synchronised', 'Expired AD accounts stay usable in the cloud unless disabled'],
          ['Staging server', 'No PHS or writeback until active; catch-up can take hours', 'Plan DR failover and do not restart services mid catch-up'],
          ['Writeback transport', 'Outbound 443 to a tenant Service Bus relay; keys roll every six months', 'No inbound ports; TLS inspection must not break it'],
          ['Writeback and protected groups', 'Not supported', 'On-premises admins cannot reset through cloud SSPR'],
          ['Seamless SSO key rollover', 'At least every 30 days, once per forest per rollover', 'Running it twice in a row breaks SSO until tickets expire'],
        ],
      },
      licensing: [
        'Password hash sync and Seamless SSO: Entra ID Free. Password writeback: Entra ID P1/P2 or Microsoft 365 Business Premium. Leaked credentials detail: Entra ID P2.',
        '**Hybrid Identity Administrator**: sync features, staged rollout, Seamless SSO cmdlets (with on-premises **Domain Admin** for the `AZUREADSSOACC` rollover; the domain admin must not be in Protected Users).',
        'Defender for Identity (if deployed on Connect servers) raises an assessment when the `AZUREADSSOACC` password is older than 90 days.',
      ],
      signals: [
        { source: 'Connect server Application event log (Directory Synchronization source)', tells: 'PHS batches and per-user results (654, 656, 657) and PHS errors; the first place to look when hashes stop updating.' },
        { source: '`Get-MgOrganization` → `OnPremisesLastPasswordSyncDateTime`', tells: 'When the tenant last received any password hash; hours old means PHS is not running anywhere.' },
        { source: '`AuditLogs` reset and change password entries', tells: 'Writeback outcome per user, including on-premises policy rejections.' },
        { source: 'Writeback status in the Password reset on-premises integration page', tells: 'Whether Entra ID can reach the on-premises writeback agent.' },
        { source: '`Get-ADComputer AZUREADSSOACC -Properties PasswordLastSet, msDS-SupportedEncryptionTypes`', tells: 'Seamless SSO key age and encryption types.' },
        { source: '`SigninLogs` authentication details and protocol', tells: 'Whether a sign-in used Seamless SSO (`seamlessSso`) or a PRT, so you know which devices still depend on Seamless SSO.' },
      ],
      misconceptions: [
        { myth: 'PHS uploads the AD password hash.', reality: 'It uploads a salted PBKDF2-HMAC-SHA256 derivation of the hash. The MD4 hash never leaves the sync server.' },
        { myth: 'An expired AD password stops cloud sign-in.', reality: 'Not by default: synced users get DisablePasswordExpiration, and accountExpires is not synced either.' },
        { myth: 'After failing over to the staging server, PHS is instant.', reality: 'PHS resumes from the staging server\'s watermark and can take hours to catch up.' },
        { myth: 'Writeback can reset any synced user\'s password.', reality: 'Members of AD protected groups are excluded, and resets from the Microsoft 365 admin center are not written back.' },
        { myth: 'Rolling the Seamless SSO key twice makes it extra secure.', reality: 'Running Update-AzureADSSOForest more than once per forest breaks SSO until users\' Kerberos tickets expire.' },
      ],
      references: [LEARN.phs, LEARN.writeback, LEARN.staging, LEARN.sssoHow, LEARN.sssoFaq, LEARN.ssprLicensing],
    },
    enterpriseScenarios: [
      {
        title: 'Retiring AD FS: staged move to PHS and clean-up of Seamless SSO',
        situation:
          'A 5,000 person university federates two domains with an ageing AD FS farm. PHS is not enabled. Staff use hybrid-joined PCs; students use personal devices. AD FS outages have caused two exam-day incidents, and the `AZUREADSSOACC` account from an abandoned pilot is still in AD with a three-year-old key and RC4 only.',
        objective:
          'All users on managed authentication with PHS, AD FS decommissioned, and the Seamless SSO exposure either removed or properly managed.',
        planning: {
          scope: 'In scope: both domains, PHS, staged rollout, writeback, the AD FS relying party for Microsoft 365 and Entra ID, and `AZUREADSSOACC`. Out of scope: third-party applications still federated directly to AD FS (migrated separately to Entra enterprise apps before the farm is shut down).',
          stakeholders: [
            'Identity architect: authentication design and staged rollout groups.',
            'AD FS owner: inventory of relying parties and claim rules.',
            'Student services and HR: communication of any sign-in changes.',
            'Endpoint team: PRT state of hybrid-joined PCs.',
            'Security operations: monitors leaked credentials detections once PHS is on.',
          ],
          prerequisites: [
            'Connect Sync connector account has the two replication rights; PHS enabled and confirmed by `OnPremisesLastPasswordSyncDateTime` and 657 events.',
            'Decision on cloud password expiry (`CloudPasswordPolicyForPasswordSyncedUsersEnabled`) made before PHS initial sync.',
            'Scheduled task to disable AD accounts past `accountExpires` (not synced).',
            'Writeback planning: Connect Sync writeback is not supported for users in staged rollout, so either use Cloud Sync writeback for the pilot or accept no writeback for pilot users during that phase.',
            'Inventory of devices without a PRT that still depend on Seamless SSO.',
          ],
          pilot: 'Staged rollout for IT staff and one faculty (about 400 users) for three weeks: their sign-ins use PHS while the domain stays federated. Evidence: sign-in success rate, MFA prompts unchanged, password changes visible in the cloud within minutes, and help desk contacts.',
          rollout: [
            'Phase 1: Enable PHS for all users (no sign-in change while federated); verify every user has a hash.',
            'Phase 2: Staged rollout waves by faculty and student cohorts.',
            'Phase 3: Convert each domain to managed authentication outside exam periods; keep AD FS running for 30 days for rollback.',
            'Phase 4: Seamless SSO: if PRT coverage shows no remaining dependency, disable it and remove `AZUREADSSOACC`; otherwise roll the key, switch to AES, and add 30-day rotation.',
            'Phase 5: Decommission AD FS after remaining relying parties are migrated.',
          ],
          rollback: 'During staged rollout, removing a group from the feature returns those users to federation immediately. After domain conversion, the domain can be converted back to federated while AD FS remains operational (30-day window). Seamless SSO changes are reversed by re-enabling the feature in the Connect wizard.',
          monitoring: [
            'Daily: sign-in failures with password errors for staged users vs baseline.',
            'Hourly during waves: `OnPremisesLastPasswordSyncDateTime` and PHS error events.',
            'Weekly: sign-ins using `seamlessSso` by device, to drive Phase 4.',
            'After Phase 3: leaked credentials detections triaged under IDP-04.',
          ],
          risks: [
            { risk: 'Users with "must change at next logon" cannot sign in after conversion.', mitigation: 'Decide on UserForcePasswordChangeOnLogonEnabled with SSPR and writeback; test with new accounts.' },
            { risk: 'Expired AD accounts (graduated students) remain usable in the cloud.', mitigation: 'Disable accounts past accountExpires before domain conversion.' },
            { risk: 'Changing AZUREADSSOACC to AES without rolling the key breaks SSO.', mitigation: 'Roll the key first, then change the encryption type, as Microsoft documents.' },
          ],
        },
        successCriteria: [
          'Both domains managed with PHS; AD FS powered off with no remaining dependencies.',
          'No increase in password-related sign-in failures after conversion.',
          '`AZUREADSSOACC` either removed or AES-only with a key younger than 30 days and a rotation schedule.',
          'Expired AD accounts disabled before they can sign in to cloud services.',
        ],
      },
      {
        title: 'After a Connect server failover, users say their new passwords do not work in Microsoft 365',
        situation:
          'The active Connect server failed on Tuesday night and the team promoted the staging server, which had been in staging mode for eight months. Wednesday morning, about 300 users who changed passwords in the last day report that only their old password works in Outlook and Teams. The service desk suspects PHS is broken and wants to restart the sync service.',
        objective:
          'Explain the behaviour, restore password currency without making it worse, and prevent a long backlog at the next failover.',
        planning: {
          scope: 'The newly active Connect server, PHS processing, and affected users. Sync rules and scope are out of scope unless evidence points to them.',
          stakeholders: [
            'Identity engineer: PHS analysis.',
            'Service desk lead: user communication and interim guidance.',
            'Infrastructure team: status of the failed server (must not come back as active).',
            'Communications: tells affected users to keep using their previous password until their change is processed.',
          ],
          prerequisites: [
            'Logon to the active Connect server as a Tier 0 admin; Event Viewer access.',
            'Confirmation that the failed server is powered off or isolated, so only one server is active.',
          ],
          pilot: 'Not applicable.',
          rollout: [
            'Confirm only one active server.',
            'Investigate with the walk below.',
            'Communicate expected timing to users and the service desk.',
            'After recovery: schedule periodic promotion of the staging server.',
          ],
          rollback: 'Not applicable; the main risk is acting, not failing to act. Do not restart services during catch-up.',
          monitoring: [
            'Event IDs 654/656 (batches) and 657 (per-user) on the active server, every 30 minutes until the backlog clears.',
            'Spot-check five affected users: does the new password work after their 657 event appears?',
          ],
          risks: [
            { risk: 'Restarting the sync service resets catch-up to an earlier watermark.', mitigation: 'Microsoft warns against restarting during catch-up; communicate this to the service desk.' },
            { risk: 'The old server comes back online as active.', mitigation: 'Keep it isolated until it is rebuilt as a staging server.' },
            { risk: 'Admins reset cloud passwords directly to help users, which are overwritten at the next sync.', mitigation: 'Do not reset in the cloud for synced users; tell users to keep using the old password until their change is processed.' },
          ],
        },
        investigation: [
          {
            question: 'Is PHS running at all on the new active server?',
            check: 'Application log: recent 654/656 batch events; `Get-MgOrganization` → `OnPremisesLastPasswordSyncDateTime`.',
            interpretation: 'Steady batch events mean PHS is working through a backlog, not broken. No events at all, plus PHS errors (for example 611), means a real failure such as missing replication rights.',
          },
          {
            question: 'How long was the server in staging mode, and where is the watermark?',
            check: 'Change records for when it was put in staging mode; the dates of the password changes being processed now.',
            interpretation: 'Eight months of staging explains a catch-up of many hours. Users whose changes are newer than what is being processed simply have not been reached yet.',
          },
          {
            question: 'Is anything else delaying specific users?',
            check: 'For a user still failing after their 657 event: object in scope, joined in the metaverse, not iNetOrgPerson.',
            interpretation: 'PHS supports the user object type only and needs the object joined. An unjoined or out-of-scope object is a separate problem.',
          },
          {
            question: 'Is writeback also affected?',
            check: 'Password reset on-premises integration status; test a self-service change.',
            interpretation: 'Writeback becomes active on the newly active server; if the failed server still holds the relay, writeback can be disrupted, which points back to having two active servers.',
          },
          {
            question: 'Was the staging server configuration identical to the failed active server?',
            check: 'Compare connectors, OU filtering and sync rules (Configuration Documenter or exported configuration) and check for new export errors since promotion.',
            interpretation: 'A configuration drift (for example a missing OU selection) causes missing or deleted objects rather than slow passwords; handle it as a scope problem (HYB-04).',
          },
        ],
        decision: {
          title: 'PHS After Failover Matrix',
          headers: ['Evidence', 'Cause', 'Action'],
          rows: [
            ['Batch events flowing, older password changes being processed', 'Normal catch-up after long staging', 'Do not restart; tell users to keep the old password until processed; monitor 657 events'],
            ['No PHS events, PHS errors logged', 'PHS failure (permissions or connectivity)', 'Restore Replicate Directory Changes rights, fix connectivity, then check events'],
            ['Specific users still failing after their 657 event', 'Object-level issue', 'Check scope, join state and object type for those users'],
            ['Writeback errors and the old server reachable', 'Two active servers', 'Isolate the old server; rebuild it in staging mode'],
          ],
        },
        successCriteria: [
          'Backlog cleared without a service restart; every affected user\'s new password works.',
          'Old server rebuilt in staging mode; only one active server.',
          'Staging server promoted periodically so a future backlog is hours of changes, not months.',
        ],
      },
    ],
  },

  'HYB-04': {
    theory: {
      summary:
        'Most hybrid sync incidents fall into three families: **matching** (which cloud object an AD object belongs to: hard match on sourceAnchor, soft match on UPN or primary SMTP), **uniqueness** (attributes such as UPN and proxyAddresses that must be unique in Entra ID), and **scope** (an object leaving the sync scope is a delete). The sync engine is literal: it does exactly what the scope and the data say, so an OU rename or a filter change can delete thousands of cloud users in one export. The **accidental delete threshold** (500 by default) is the brake on that, and the skill is reading what is pending before releasing the brake, because the threshold cannot tell an intended clean-up from a mistake.',
      concepts: [
        {
          heading: 'Why scope changes become deletes',
          body: [
            'Connect Sync exports to Entra ID whatever the metaverse says. When an object leaves scope (an OU is unticked, a domain is removed from filtering, an OU is renamed so its children no longer match the selection, objects are moved to an unsynced OU, or an attribute filter changes), the engine exports a delete. The cloud object is soft-deleted and its `DirSyncEnabled` becomes false; it is not converted to cloud-managed, it is waiting to be matched again.',
            'Domain or OU scoping filter and sync rule changes only take effect after a **full synchronisation** (`Start-ADSyncSyncCycle -PolicyType Initial`). A delta cycle is right for attribute fixes in AD, but re-selecting a renamed OU in the wizard or editing filters needs a full sync to bring objects back into scope. Before changing filters, Microsoft recommends disabling the scheduler or switching to staging mode so nothing unverified is exported.',
          ],
        },
        {
          heading: 'The accidental delete threshold',
          body: [
            'Prevent accidental deletes is on by default in both Connect Sync and Cloud Sync with a threshold of **500** deletes. In Connect Sync the export stops with `stopped-deletion-threshold-exceeded` and nothing in that export is applied. Because the scheduler runs every 30 minutes, the value is effectively the number of deletes seen in one cycle. Cloud Sync sends a notification to the configured email and stops synchronisation for that configuration.',
            'To see what is pending in Connect Sync: Synchronization Service Manager → Connectors → the Entra connector → Search Connector Space → Scope **Pending Export** with **Delete** ticked. If the deletes are unexpected, fix the scope (the most common causes are OU structure and filter changes) and run a full sync. If they are wanted, `Disable-ADSyncExportDeletionThreshold`, run **Export** once, and re-enable with `Enable-ADSyncExportDeletionThreshold -DeletionThreshold <n>`. If large deletes are routine, Microsoft advises raising the threshold rather than disabling it.',
          ],
        },
        {
          heading: 'Hard match, soft match and the errors they produce',
          body: [
            'For a new incoming object Entra ID tries hard match (`ImmutableId`), then soft match (primary SMTP, and UPN when enabled). **InvalidSoftMatch** occurs when soft match finds an object that already has a different `ImmutableId`: it was synced from another AD object. Typical causes are duplicate proxyAddresses or UPNs in AD, a re-created AD user for the same person, a forest move with `objectGUID` as anchor, or a reinstall that picked a different anchor. With duplicate attribute resiliency enabled, InvalidSoftMatch is not shown for new objects; the duplicate value is quarantined instead.',
            '**InvalidHardMatch** (and AttributeUpdateNotAllowed) since July 2026 blocks hard matches onto privileged or already-mapped cloud users, or when `BlockCloudObjectTakeoverThroughHardMatchEnabled` is on (HYB-01). **Existing Admin Role Conflict** is the soft-match equivalent: Entra ID will not soft match onto a cloud user with an admin role. **ObjectTypeMismatch** is a soft match across object types, for example a new AD user whose proxyAddresses equal a cloud-only Microsoft 365 group\'s address.',
          ],
        },
        {
          heading: 'Uniqueness and duplicate attribute resiliency',
          body: [
            'Entra ID requires unique `mail`, `proxyAddresses`, `signInName` and `userPrincipalName`. **AttributeValueMustBeUnique** is raised when sync adds or updates an object with a value another object already holds. Duplicate attribute resiliency (on by default) quarantines a duplicate UPN or proxyAddress and assigns a temporary value instead of failing the whole object, and puts the real value back automatically once the conflict is fixed. It does not fix the data: you still remove the duplicate at the source of the object that should not have it.',
            'When AD shows no duplicates but the error persists, the colliding value usually belongs to a cloud-only object (a Microsoft 365 group, shared mailbox created in the cloud, or a soft-deleted user in Deleted users). Connect Health sync error reports, refreshed every 30 minutes, name both objects in the conflict.',
          ],
        },
        {
          heading: 'Size limits: LargeObject and ExceededAllowedLength',
          body: [
            'Entra ID limits the whole object size rather than most individual attributes, with two exceptions: a hard limit of **15 certificates** in `userCertificate` (and `userSMIMECertificate`), and directory extensions (up to 100 attributes of up to 250 characters). Weight multipliers mean the number of proxyAddresses that fit depends on everything else on the object; Microsoft\'s rule of thumb is to assume about **300 SMTP addresses** as the safe limit. Expired certificates and legacy X.400 or X.500 addresses are the usual clean-up targets.',
          ],
        },
        {
          heading: 'Choosing delta vs full sync, and when to touch the brake',
          body: [
            'A **delta** cycle processes changes since the last run and is the right tool after fixing an attribute in AD. A **full** (`Initial`) cycle re-evaluates every object and is required after scoping filter or sync rule changes; it takes longer on large directories, so schedule it, and run it with the scheduler paused or in staging if you need to inspect the result first. When the threshold trips, the question is never "how do I get sync going again" but "what exactly is pending, and did someone intend it".',
          ],
        },
      ],
      keyFacts: {
        title: 'Sync Error and Deletion Facts',
        headers: ['Fact', 'Value', 'Why it matters'],
        rows: [
          ['Accidental delete threshold default', '500 (Connect Sync and Cloud Sync)', 'Smaller batches go straight through'],
          ['Connect scheduler', 'Every 30 minutes', 'The threshold counts deletes per cycle'],
          ['Threshold exceeded status', '`stopped-deletion-threshold-exceeded`', 'Nothing in that export is applied'],
          ['Scope and rule changes', 'Need a full sync (`-PolicyType Initial`)', 'A delta after re-selecting an OU does not bring objects back'],
          ['Unique attributes', 'mail, proxyAddresses, signInName, userPrincipalName', 'Source of AttributeValueMustBeUnique'],
          ['userCertificate limit', '15 certificates', 'LargeObject errors on users with renewal history'],
          ['proxyAddresses rule of thumb', 'About 300 addresses', 'Object size limit, not a per-attribute limit'],
          ['Connect Health sync errors report', 'Refreshed every 30 minutes', 'Fixes may take a cycle to show as resolved'],
        ],
      },
      licensing: [
        'Connect Sync, Cloud Sync and accidental delete prevention are available with Entra ID Free. Connect Health for sync (which hosts the sync errors report) has its own licensing requirement; check the Connect Health documentation for your tenant.',
        '**Hybrid Identity Administrator**: disable or change the deletion threshold (the cmdlets take an Entra user name), Connect wizard changes, Cloud Sync configuration. **User Administrator**: restore or permanently delete users. On-premises: ADSyncAdmins membership on the Connect server.',
      ],
      signals: [
        { source: 'Synchronization Service Manager run history and Search Connector Space (Pending Export, Delete)', tells: 'Exactly which objects are queued for deletion and from which run.' },
        { source: 'Threshold notification email and Connect Health alert', tells: 'That an export stopped, with the count.' },
        { source: 'Connect Health sync errors report', tells: 'Error type (InvalidSoftMatch, AttributeValueMustBeUnique, ObjectTypeMismatch, LargeObject, Existing Admin Role Conflict) and the conflicting objects.' },
        { source: 'AD change history (OU renames and moves, bulk disables, filter attribute changes)', tells: 'The business action behind a wave of pending deletes.' },
        { source: '`Get-MgUser -Filter "onPremisesSyncEnabled eq true"` with `onPremisesProvisioningErrors`', tells: 'Per-object provisioning errors and quarantined UPNs from the cloud side.' },
        { source: 'Deleted users', tells: 'Objects already soft-deleted by sync, including stale objects that still hold addresses or anchors.' },
      ],
      misconceptions: [
        { myth: 'When the threshold trips, disable it and let the export run.', reality: 'First look at the pending deletes. Unintended deletes are fixed by correcting scope and running a full sync, not by releasing the brake.' },
        { myth: 'A delta sync after re-ticking the OU restores everything.', reality: 'Scoping filter changes need a full sync cycle to take effect.' },
        { myth: 'Duplicate attribute resiliency fixes duplicates.', reality: 'It quarantines the duplicate value so provisioning continues. The duplicate must still be removed at the source.' },
        { myth: 'If IdFix shows no duplicates, the duplicate error is a bug.', reality: 'The other object is often cloud-only (a Microsoft 365 group or cloud mailbox) or in Deleted users.' },
      ],
      references: [LEARN.accidentalDeletes, LEARN.accidentalDeletesBoth, LEARN.syncErrors, LEARN.existingTenant, LEARN.filtering, LEARN.syncFeatures],
    },
    enterpriseScenarios: [
      {
        title: 'Restructuring the AD OU tree for 6,000 users without a mass delete',
        situation:
          'A manufacturing group is replacing its site-based OU tree with a function-based one: about 6,000 users and 900 groups will move, and 14 OUs will be renamed. Connect Sync uses OU filtering. A previous small OU rename deleted 140 cloud users for half a day.',
        objective:
          'Move every object to the new OU structure with zero unintended cloud deletes and no loss of mailboxes, Teams or memberships.',
        planning: {
          scope: 'In scope: user and group OUs, the Connect Sync OU filter, the staging server. Out of scope: computer objects (moved later with the device team) and any change to sync rules or source anchor.',
          stakeholders: [
            'AD team: performs the moves and renames in agreed batches.',
            'Identity engineer: updates the OU filter and verifies pending exports.',
            'Messaging team: verifies mailboxes and address lists after each batch.',
            'Change advisory board: approves batches.',
            'Service desk: aware of the change window and the restore procedure.',
          ],
          prerequisites: [
            'Staging Connect server current with the active server\'s configuration (Configuration Documenter or export).',
            'Deletion threshold confirmed enabled (`Get-ADSyncExportDeletionThreshold`) and lowered temporarily to 100 for the project.',
            'New target OUs created and **selected in the Connect filter before any object moves**, followed by a full sync, so objects never leave scope.',
            'AD Recycle Bin enabled.',
          ],
          pilot: 'One department (120 users, 30 groups) moved in a test window. On the staging server: full import and full sync, then `csexport` of the Entra connector and analysis of pending exports. Evidence: zero deletes, only `onPremisesDistinguishedName` changes, users unaffected the next morning.',
          rollout: [
            'Step 1: Add new OUs to the filter on staging, full sync, verify zero deletes; then on the active server.',
            'Step 2: Move objects in batches of about 500 with the scheduler paused; run a full sync and check pending exports for deletes before exporting.',
            'Step 3: Renames: rename an OU only after confirming its objects are covered by a parent selection or re-selecting it in the wizard, then full sync and verify.',
            'Step 4: After all moves, remove old empty OUs from the filter; verify zero pending deletes.',
            'Step 5: Restore the deletion threshold to the agreed production value.',
          ],
          rollback: 'For a batch: move objects back in AD (or re-select the OU) and run a full sync before re-enabling the scheduler. If deletes were exported, restore users from Deleted users; their anchor is unchanged, so the next sync rejoins them.',
          monitoring: [
            'Before each export: Pending Export deletes must be zero; any delete stops the batch.',
            'After each batch: Deleted users count unchanged; Connect Health errors unchanged.',
            'Next morning: sample sign-in and mailbox checks in moved departments.',
          ],
          risks: [
            { risk: 'An OU rename takes children out of scope.', mitigation: 'Renames happen only after scope coverage is confirmed; full sync and pending-export check after each.' },
            { risk: 'A delta sync is used after filter changes, so objects stay out of scope.', mitigation: 'Runbook mandates full sync after any filter change.' },
            { risk: 'The scheduler exports mid-batch.', mitigation: 'Scheduler paused for each batch and re-enabled only after verification.' },
          ],
        },
        successCriteria: [
          'Zero unintended cloud deletes across the project.',
          'Every moved object keeps its object ID, mailbox, Teams and group memberships.',
          'Deletion threshold back at the production value and verified.',
          'OU filter documented and matching the new structure.',
        ],
      },
      {
        title: 'Threshold tripped at 02:00 with 1,850 pending deletes: accident or intended?',
        situation:
          'The on-call engineer gets the threshold email at 02:10: the export stopped with 1,850 pending deletes. The HR team ran a leaver clean-up script last night, and the AD team also renamed the `Sales` OU yesterday afternoon. The morning shift starts at 07:00 and the sales director needs CRM access for a customer visit.',
        objective:
          'Determine which pending deletes are intended and which are not before anything is exported, then let only the intended ones through.',
        planning: {
          scope: 'Pending deletes in the Entra connector space, yesterday\'s AD changes, the HR script output and the Connect filter.',
          stakeholders: [
            'On-call identity engineer: analysis and export decision.',
            'HR systems owner: list of intended leavers from the script.',
            'AD team: details of the Sales OU rename.',
            'Identity lead: approves releasing any deletes.',
          ],
          prerequisites: [
            'Logon to the Connect server; Hybrid Identity Administrator for the threshold cmdlets.',
            'The HR script\'s list of accounts it disabled or moved.',
          ],
          pilot: 'Not applicable.',
          rollout: [
            'Keep the export stopped (do not disable the threshold).',
            'Investigate with the walk below.',
            'Fix unintended deletes in AD or scope, run a full sync, re-check pending deletes.',
            'Release only the remaining intended deletes, then re-enable the threshold.',
          ],
          rollback: 'If deletes were released in error, restore users from Deleted users and put the AD objects back in scope; the next sync rejoins them by anchor.',
          monitoring: [
            'Pending export delete count after each corrective step.',
            'Deleted users count after release equals the HR leaver count.',
            '`Get-ADSyncExportDeletionThreshold` shows enabled at the end.',
          ],
          risks: [
            { risk: 'Disabling the threshold to unblock the morning and deleting 1,000 active sales users.', mitigation: 'No release before the pending list is reconciled with the HR list.' },
            { risk: 'Fixing the OU but running only a delta sync, so deletes remain pending.', mitigation: 'Full sync after scope corrections.' },
            { risk: 'Forgetting to re-enable the threshold after releasing the intended deletes.', mitigation: 'Re-enable in the same session and verify with Get-ADSyncExportDeletionThreshold before closing the ticket.' },
          ],
        },
        investigation: [
          {
            question: 'Which objects are pending deletion, and where are they in AD?',
            check: 'Search Connector Space → Pending Export → Delete; add the `onPremisesDistinguishedName` column and export the list.',
            interpretation: 'Group the list by OU. A large block from one OU points to a scope cause; scattered users across OUs point to the leaver script.',
          },
          {
            question: 'Do the scattered deletes match the HR leaver list?',
            check: 'Compare UPNs with the HR script output.',
            interpretation: 'Matches are intended deletes. Pending deletes not on the HR list need explaining before release.',
          },
          {
            question: 'Did the Sales OU rename take its users out of scope?',
            check: 'Connect wizard OU selection vs the new OU name; whether the parent is selected.',
            interpretation: 'If the renamed OU is no longer selected, its users are leaving scope. Re-select it and run a full sync; those deletes disappear from pending.',
          },
          {
            question: 'After the fix and full sync, what is still pending?',
            check: 'Re-run the Pending Export delete search.',
            interpretation: 'If what remains equals the HR leaver list, those are the only deletes to release.',
          },
          {
            question: 'Are any intended leavers privileged, or holding shared resources?',
            check: 'Role assignments, mailbox delegations and owned groups for the remaining list.',
            interpretation: 'Owned groups and shared mailboxes need handover before the delete (GOV-01 leaver process).',
          },
        ],
        decision: {
          title: 'Pending Delete Decision Matrix',
          headers: ['Evidence', 'Verdict', 'Action'],
          rows: [
            ['Large block from one renamed or unticked OU', 'Unintended scope change', 'Re-select the OU or undo the move, run a full sync, confirm deletes gone'],
            ['Users on the HR leaver list, scattered across OUs', 'Intended', 'Release: disable threshold, run one Export, re-enable immediately'],
            ['Users not on the HR list and not in the renamed OU', 'Unexplained', 'Hold; investigate the script logic and AD change history before release'],
            ['Intended leavers owning groups or shared mailboxes', 'Intended but premature', 'Hand over ownership first, then release'],
          ],
        },
        successCriteria: [
          'Sales users never deleted; CRM access unaffected at 07:00.',
          'Only HR-confirmed leavers deleted, matching the HR list count.',
          'Threshold re-enabled at the production value before the next scheduler cycle.',
          'Change process updated: OU renames require a Connect scope check and a full sync before the next export.',
        ],
      },
    ],
  },
};
