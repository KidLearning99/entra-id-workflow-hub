// Conditional Access for Beginners, part C: risk, location, device registration and admin strength (CAB-12 .. CAB-16).
import { makeBeginnerPolicy, AUTH_STRENGTH_IDS } from './workflowsCaBeginnerFactory.js';

const CAB_12 = makeBeginnerPolicy({
  id: 'CAB-12',
  short: 'MFA for Risky Sign-Ins',
  title: 'Require MFA for Risky Sign-Ins',
  subtitle: 'When a sign-in looks suspicious, make the person prove it is really them',
  oneLiner: 'If Entra thinks a sign-in might not be the real user (Medium or High sign-in risk), it asks for MFA every time.',
  policyName: 'CA012-AllUsers-AllResources-MedHighSignInRisk-RequireMFA',
  license: 'Entra ID P2 (Microsoft 365 E5 or Entra ID P2 add-on)',
  licenseNote: '**Entra ID P2** is needed for the sign-in risk condition.',
  before: [
    '**Plain words:** **Sign-in risk** is Entra\'s guess (Low, Medium, High) that a sign-in was not made by the real owner, based on things like an unfamiliar location, device or an IP known for attacks. To learn how to tell a real attack from a false alarm, see IDP-06.',
    '**Check everyone has MFA:** People must already have an MFA method, or they cannot pass the check.',
    '**Retire the old risk policy:** If you still use the legacy sign-in risk policy under `ID Protection`, plan to move to this Conditional Access version. Microsoft is retiring the legacy policies.',
  ],
  assign: [
    '**Pick users:** `Include` → `All users`. `Exclude` → `CA-Exclude-EmergencyAccess`.',
    '**Pick apps:** `Target resources` → `Include` → `All resources`.',
    '**Set the risk condition:** `Conditions` → `Sign-in risk` → `Configure: Yes` → tick **High** and **Medium** → **Done**.',
  ],
  settings: [
    ['Users', '`All users`, exclude emergency access', 'Anyone can be targeted'],
    ['Sign-in risk', 'High and Medium', 'Microsoft\'s recommended levels'],
    ['Grant', '`Require authentication strength` → MFA', 'The real user can prove it'],
    ['Session', 'Sign-in frequency: `Every time`', 'A stolen session cannot skip the check'],
  ],
  controlTitle: 'Require MFA Every Time',
  controlShots: [{ src: 'screenshots/idp-signin-risk-cond.png', caption: 'Sign-in risk condition with MFA and Sign-in frequency Every time' }],
  control: [
    '**Open Grant:** `Access controls` → `Grant` → `Grant access` → tick `Require authentication strength` → **Multifactor authentication** → **Select**.',
    '**Open Session:** `Access controls` → `Session` → tick `Sign-in frequency` → choose **Every time** → **Select**.',
  ],
  test: ['**What If with risk:** In What If, set `Sign-in risk = High`. The policy should apply.'],
  when: [{ label: 'Any tenant with Entra ID P2', text: 'It lets real users fix a false alarm themselves by completing MFA, while attackers are stopped.' }],
  nuances: [
    { title: 'Passing MFA clears the risk', body: 'When the real user completes MFA on a risky sign-in, Entra marks that sign-in risk as remediated. No admin work needed.' },
    { title: 'Some token theft detections are not cleared by MFA', body: 'For detections like Anomalous token or Attacker in the Middle, Microsoft no longer treats MFA as remediation. Those need investigation (IDP-06).' },
  ],
  fixes: [{ issue: 'A user gets MFA every time they sign in from a new laptop', cause: 'Unfamiliar device or location raised sign-in risk to Medium.', fix: 'Expected. Once the device becomes familiar, the prompts stop. Add trusted office IPs as named locations to reduce noise (IDP-03).' }],
  psBody: `    Conditions  = @{
        Users            = @{ IncludeUsers = @("All"); ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>") }
        Applications     = @{ IncludeApplications = @("All") }
        SignInRiskLevels = @("high", "medium")
    }
    GrantControls   = @{ Operator = "OR"; AuthenticationStrength = @{ Id = "${AUTH_STRENGTH_IDS.mfa}" } }
    SessionControls = @{ SignInFrequency = @{ IsEnabled = $true; FrequencyInterval = "everyTime" } }`,
  summary: 'Entra watches every sign-in for signs that it might not be the real user. When the risk is Medium or High, this policy asks for MFA. The real person passes easily; an attacker with only a password does not.',
  problem: ['Passwords leak. A sign-in from an attacker often looks different: new country, new device, a bad IP. This policy reacts to that in real time.'],
  how: { body: ['During sign-in, Entra scores the sign-in risk. If it is Medium or High, the policy applies and asks for MFA. "Every time" means an existing session cannot be reused to skip it.'] },
  userSees: ['Usually nothing. On a risky sign-in, an MFA prompt even if they did MFA recently.'],
  whoOut: ['Emergency access accounts.'],
  fits: ['Pairs with CAB-13 (user risk). For investigation, see IDP-06. For the advanced design, see IDP-01.'],
  facts: [
    ['Licence', 'Entra ID P2', 'Needed for the risk condition'],
    ['Risk levels', 'High and Medium', 'Microsoft recommendation'],
    ['Session', 'Sign-in frequency Every time', 'Forces a fresh check'],
    ['Self-remediation', 'Completing MFA clears sign-in risk', 'Fewer tickets'],
  ],
  myths: [{ myth: 'Risky sign-in means the account is hacked.', reality: 'It means Entra is not sure. Many are false alarms (travel, new device). IDP-06 shows how to tell.' }],
  refs: [{ title: 'Require MFA for elevated sign-in risk', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-risk-based-sign-in' }, { title: 'Configure and enable risk policies', url: 'https://learn.microsoft.com/en-us/entra/id-protection/howto-identity-protection-configure-risk-policies' }],
  rollout: {
    title: 'Turning on sign-in risk for 1,000 users with E5',
    situation: 'A company bought Microsoft 365 E5 and wants to use the risk features.',
    objective: 'Risky sign-ins self-remediate with MFA; real attacks are stopped.',
    scope: 'All users.',
    prerequisites: ['All users registered for MFA.', 'Office IPs as trusted named locations.'],
    pilot: 'Report-only for two weeks; count how many users would be prompted.',
    phases: ['Create in report-only.', 'Review risky sign-ins report.', 'Add any missing office IPs as trusted.', 'Switch on.'],
    risks: [{ risk: 'Many false alarms from an unmapped VPN.', mitigation: 'Add dedicated VPN ranges as trusted locations first (IDP-03).' }],
    success: ['Risky sign-ins mostly self-remediated.', 'No users stuck without MFA.', 'Fewer manual risk tickets.'],
  },
  trouble: {
    title: 'A travelling manager is blocked abroad',
    situation: 'A manager overseas says they are blocked, not prompted.',
    questions: [
      { question: 'Was it a prompt or a block?', check: 'Sign-in → Conditional Access tab.', interpretation: 'If another policy (for example a location block) failed, this policy is not the cause.' },
      { question: 'Does the manager have a working MFA method?', check: 'User → Authentication methods.', interpretation: 'No working method abroad (for example SMS not arriving) means they cannot pass.' },
    ],
    decision: [
      ['Location block policy failed', 'CAB-14 blocked it', 'Use the travel exception process'],
      ['No usable MFA method', 'User-side gap', 'Help them use the Authenticator app'],
    ],
  },
});

const CAB_13 = makeBeginnerPolicy({
  id: 'CAB-13',
  short: 'Risk Remediation for Risky Users',
  title: 'Require Risk Remediation for High-Risk Users',
  subtitle: 'When Entra thinks an account is compromised, make the user secure it before going further',
  oneLiner: 'If a user\'s risk is High, they must fix it (secure password change, or re-sign-in for passwordless users) before getting in.',
  policyName: 'CA013-AllUsers-AllResources-HighUserRisk-RequireRemediation',
  license: 'Entra ID P2 (Microsoft 365 E5 or Entra ID P2 add-on)',
  licenseNote: '**Entra ID P2** is needed for the user risk condition.',
  before: [
    '**Plain words:** **User risk** is Entra\'s confidence that the *account itself* is compromised, for example because the password appeared in a leak. Sign-in risk is about one sign-in; user risk is about the whole account.',
    '**Know the newer control:** **Require risk remediation** is Microsoft\'s current recommendation. It handles password users (secure password change) and passwordless users (sessions revoked, sign in again). The older **Require password change** only works for people with passwords.',
    '**Hybrid users:** If you sync from on-premises, password writeback must be on so a cloud password change reaches Active Directory (HYB-03).',
  ],
  assign: [
    '**Pick users:** `Include` → `All users`. `Exclude` → `CA-Exclude-EmergencyAccess`. Guests are not supported by this control.',
    '**Pick apps:** `Target resources` → `Include` → `All resources`.',
    '**Set the risk condition:** `Conditions` → `User risk` → `Configure: Yes` → tick **High** → **Done**.',
  ],
  settings: [
    ['Users', '`All users`, exclude emergency access', 'Guests are not supported by this control'],
    ['User risk', 'High', 'Microsoft recommendation'],
    ['Grant', '`Require risk remediation`', 'Works for password and passwordless users'],
    ['Added automatically', 'Authentication strength + Sign-in frequency Every time', 'Makes sure the user really reauthenticates'],
  ],
  controlTitle: 'Require Risk Remediation',
  controlShots: [{ src: 'screenshots/idp-signin-risk-cond.png', caption: 'User risk = High with Require risk remediation' }],
  control: [
    '**Open Grant:** `Access controls` → `Grant` → `Grant access` → tick **Require risk remediation**.',
    '**Pick the strength:** `Require authentication strength` is ticked for you. Choose the strength that fits your users (for example Multifactor authentication).',
    '**Session is set for you:** `Sign-in frequency - Every time` is added automatically and cannot be removed.',
    '**Select** to save.',
  ],
  test: ['**What If with risk:** Set `User risk = High`. The policy should apply.'],
  when: [{ label: 'Any tenant with Entra ID P2', text: 'Lets users fix a compromised account themselves, fast, without waiting for the service desk.' }],
  nuances: [
    { title: 'Which wins if several risk policies apply', body: 'Microsoft says Block beats Require risk remediation, which beats Require password change. Keep each user in only one of these policies.' },
    { title: 'Users must already have MFA', body: 'Remediation starts with MFA. Users with no method are blocked and need admin help.' },
  ],
  fixes: [{ issue: 'User stuck in a password change loop', cause: 'Hybrid user without password writeback, so the new password never reaches AD.', fix: 'Turn on password writeback (HYB-03), or reset from on-premises with "Allow on-premises password change to reset user risk" enabled.' }],
  psBody: `    Conditions  = @{
        Users          = @{ IncludeUsers = @("All"); ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>") }
        Applications   = @{ IncludeApplications = @("All") }
        UserRiskLevels = @("high")
    }
    # Require risk remediation: create this grant in the portal (Grant → Require risk remediation),
    # which also adds the authentication strength and Sign-in frequency Every time for you.
    # The older control below works for password users only:
    GrantControls   = @{ Operator = "AND"; BuiltInControls = @("mfa", "passwordChange") }
    SessionControls = @{ SignInFrequency = @{ IsEnabled = $true; FrequencyInterval = "everyTime" } }`,
  summary: 'When Entra is confident an account is compromised, for example because its password was found in a leak, this policy makes the user secure the account the next time they sign in, before they can do anything else.',
  problem: ['A compromised account keeps being a risk until its password is changed and old sessions are ended. Waiting for an admin takes time; this makes the fix automatic.'],
  how: { body: ['When the user\'s risk is High, the policy applies. Password users complete MFA and then change their password; passwordless users have their sessions revoked and sign in again. Then the risk is marked remediated.'] },
  userSees: ['A message that their account needs attention, an MFA prompt, then either a password change screen or a fresh sign-in.'],
  whoOut: ['Emergency access accounts. Guests are not supported by Require risk remediation.'],
  fits: ['Pairs with CAB-12. If you need to investigate before letting the user fix it themselves, use the triage steps in IDP-06 and the containment steps in IDP-02.'],
  facts: [
    ['Licence', 'Entra ID P2', 'Needed for user risk'],
    ['Risk level', 'High', 'Microsoft recommendation'],
    ['Grant', 'Require risk remediation', 'Password and passwordless users'],
    ['Precedence', 'Block > Require risk remediation > Require password change', 'Keep users in one policy'],
    ['Guests', 'Not supported', 'Handle guest risk separately'],
  ],
  myths: [{ myth: 'An admin resetting the password is always needed.', reality: 'With this policy, the user remediates themselves. Admins still investigate serious cases.' }],
  refs: [{ title: 'Require remediation for risky users', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-risk-based-user' }, { title: 'Risk-based access policies (Require risk remediation)', url: 'https://learn.microsoft.com/en-us/entra/id-protection/concept-identity-protection-policies' }],
  rollout: {
    title: 'Self-service fixes for leaked passwords',
    situation: 'A company gets a few Leaked credentials alerts a month, and each one waits a day for the service desk.',
    objective: 'Users fix high user risk themselves within minutes.',
    scope: 'All members; guests excluded.',
    prerequisites: ['All users have MFA.', 'Password writeback on for hybrid users.'],
    pilot: 'Report-only for two weeks, then a pilot group.',
    phases: ['Turn on password writeback (if hybrid).', 'Create in report-only.', 'Pilot group.', 'All users.'],
    risks: [{ risk: 'Users without MFA get stuck.', mitigation: 'Check registration first; have TAP ready.' }],
    success: ['High risk users remediated within a day.', 'No password change loops.', 'Fewer manual tickets.'],
  },
  trouble: {
    title: 'A user says "it keeps asking me to change my password"',
    situation: 'A hybrid user changes their password but is asked again.',
    questions: [
      { question: 'Is password writeback healthy?', check: 'Entra Connect or Cloud Sync health; audit logs for writeback errors.', interpretation: 'If writeback failed, the change never reached AD.' },
      { question: 'Is the user risk now remediated?', check: 'ID Protection → Risky users → the user → Risk state.', interpretation: 'Remediated means it worked; still At risk means it did not.' },
    ],
    decision: [
      ['Writeback failing', 'Hybrid problem', 'Fix writeback, then have the user change password again'],
      ['Risk remediated, still prompted', 'Another policy', 'Check the Conditional Access tab'],
    ],
  },
});

const CAB_14 = makeBeginnerPolicy({
  id: 'CAB-14',
  short: 'Block by Location',
  title: 'Block Access by Location (Countries You Do Not Work From)',
  subtitle: 'Block sign-ins from countries where you have no staff',
  oneLiner: 'Sign-ins from countries you choose are blocked, which cuts out a lot of attack traffic.',
  policyName: 'CA014-AllUsers-AllResources-BlockedCountries',
  beforeWhere: 'Entra ID → Conditional Access → Named locations',
  before: [
    '**Plain words:** A **named location** is a list of countries or IP ranges you give a name to. Entra works out a sign-in\'s country from its IP address.',
    '**Create the country list:** `Named locations` → **+ Countries location** → name it `Blocked countries` → tick the countries to block → **Create**.',
    '**Know the weakness:** Attackers can use a VPN in your own country, so a location block is a filter, not a guarantee. Keep MFA policies on.',
    '**Plan for travel:** Decide how staff ask for an exception before a trip.',
  ],
  assign: [
    '**Pick users:** `Include` → `All users`. `Exclude` → `CA-Exclude-EmergencyAccess` (and a `CA-Exclude-Travel` group if you use one).',
    '**Pick apps:** `Target resources` → `Include` → `All resources`.',
    '**Set the location condition:** `Conditions` → `Network` (Locations) → `Configure: Yes` → `Include` → `Selected networks and locations` → choose `Blocked countries`.',
  ],
  settings: [
    ['Users', '`All users`, exclude emergency access and travel group', 'Travel exceptions need a group with an owner'],
    ['Locations: Include', 'Your `Blocked countries` named location', 'Only those countries match'],
    ['Grant', '`Block access`', 'Sign-ins from those countries are blocked'],
  ],
  controlTitle: 'Block Access',
  controlShots: [{ src: 'screenshots/ca-cae-strict-location.png', caption: 'Named locations: create a Countries location first' }],
  control: ['**Open Grant:** `Access controls` → `Grant` → **Block access** → **Select**.'],
  test: ['**What If with a country:** In What If, set an IP address from a blocked country (or choose the country). The policy should apply.'],
  when: [{ label: 'When your staff work from a known set of countries', text: 'Cuts a lot of password spray traffic from regions where you have no users.' }],
  exclusions: [{ tag: 'REVIEW', color: 'sky', item: 'Travel exception group', note: 'Add people only for the dates of a trip, and remove them after. Review the group regularly (GOV-03).' }],
  nuances: [
    { title: 'Country comes from the IP address', body: 'A VPN or cloud proxy changes the apparent country. A user on a corporate VPN may appear to be in the VPN\'s country.' },
    { title: 'Block "allowed list" style is stricter', body: 'Some organisations block everything except their own countries (Include Any location, Exclude Allowed countries). It is stronger but needs more travel management.' },
  ],
  fixes: [{ issue: 'User at home is blocked as "overseas"', cause: 'Their ISP or VPN exits in another country.', fix: 'Check the sign-in IP and location; adjust the VPN or add a dedicated range as a named location.' }],
  psBody: `    Conditions  = @{
        Users        = @{ IncludeUsers = @("All"); ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>") }
        Applications = @{ IncludeApplications = @("All") }
        Locations    = @{ IncludeLocations = @("<BLOCKED-COUNTRIES-NAMED-LOCATION-ID>") }
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("block") }`,
  summary: 'If you have no staff in a country, there is little reason to let sign-ins from there through. This policy blocks the countries you list. It is a useful filter, but VPNs can get around it, so it works alongside MFA, not instead of it.',
  problem: ['A lot of password guessing comes from countries where you have no users. Blocking them reduces noise and risk.'],
  how: { body: ['Entra maps the sign-in\'s IP address to a country. If that country is in your named location, the policy matches and blocks the sign-in.'] },
  userSees: ['Normal users see nothing. Someone in a blocked country sees a blocked message.'],
  whoOut: ['Emergency access accounts and a reviewed travel exception group.'],
  fits: ['A helpful extra layer. MFA (CAB-01) and risk policies (CAB-12) do the heavy lifting.'],
  facts: [
    ['How country is found', 'IP address lookup', 'VPNs change the apparent country'],
    ['Named location type', 'Countries location', 'Created before the policy'],
    ['Grant', 'Block access', 'Template action'],
    ['Travel', 'Exception group', 'Needs an owner and review'],
  ],
  myths: [{ myth: 'Blocking foreign countries stops attackers.', reality: 'Attackers can use VPNs in your country. It reduces noise; it does not replace MFA.' }],
  refs: [{ title: 'Block access by location', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-block-by-location' }, { title: 'Conditional Access: Network assignment', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-assignment-network' }],
  rollout: {
    title: 'Blocking high-noise countries for a single-country business',
    situation: 'A 90 person business operates in one country. Sign-in logs show thousands of failed attempts a week from abroad.',
    objective: 'Block countries with no staff; handle travel cleanly.',
    scope: 'All users.',
    prerequisites: ['Blocked countries named location.', 'Travel exception group with an owner.'],
    pilot: 'Report-only for two weeks to catch staff who appear overseas (VPNs, roaming).',
    phases: ['Create the named location.', 'Create the policy in report-only.', 'Fix false matches.', 'Switch on and publish the travel process.'],
    risks: [{ risk: 'A travelling executive is blocked.', mitigation: 'Travel process: add to exception group before the trip, remove after.' }],
    success: ['Failed sign-ins from blocked countries drop.', 'No staff blocked at home.', 'Travel handled through the group.'],
  },
  trouble: {
    title: 'A staff member is blocked while on holiday',
    situation: 'A user on holiday abroad cannot open Outlook.',
    questions: [{ question: 'Which country and IP did Entra see?', check: 'Sign-in → Location and IP.', interpretation: 'Confirms if it is a blocked country.' }],
    decision: [
      ['Blocked country, approved travel', 'Working as intended', 'Add to the travel group for the trip dates'],
      ['Unexpected country, user did not travel', 'Possible compromise', 'Investigate with IDP-06'],
    ],
  },
});

const CAB_15 = makeBeginnerPolicy({
  id: 'CAB-15',
  short: 'MFA for Device Registration',
  title: 'Require MFA to Register or Join Devices',
  subtitle: 'Only people who prove who they are can add a device to your organisation',
  oneLiner: 'Users must complete MFA before they can register or join a device to Entra ID.',
  policyName: 'CA015-AllUsers-RegisterOrJoinDevices-RequireMFA',
  beforeWhere: 'Entra ID → Devices → Overview → Device settings',
  before: [
    '**Plain words:** **Registering** a device (for example adding a work account to a personal phone) or **joining** one (setting up a company PC with Entra) creates a device record that can get long-lived sign-in tokens.',
    '**Change one device setting first:** Microsoft says that when you use this policy you must set `Entra ID → Devices → Overview → Device settings → Require Multifactor Authentication to register or join devices with Microsoft Entra` to **No**. Otherwise the policy is not enforced properly.',
  ],
  assign: [
    '**Pick users:** `Include` → `All users`. `Exclude` → `CA-Exclude-EmergencyAccess`.',
    '**Pick the action:** Under `Target resources`, switch to **User actions** and tick **Register or join devices**.',
  ],
  settings: [
    ['Users', '`All users`, exclude emergency access', 'Anyone could add a device'],
    ['Target', 'User action: `Register or join devices`', 'Only runs when a device is added'],
    ['Grant', '`Require authentication strength` → MFA', 'Only MFA or authentication strength are allowed with this action'],
    ['Device setting', 'Require MFA to register or join = **No**', 'Required by Microsoft when using this policy'],
  ],
  controlTitle: 'Require MFA (Authentication Strength)',
  control: [
    '**Open Grant:** `Access controls` → `Grant` → `Grant access` → tick `Require authentication strength` → **Multifactor authentication** → **Select**.',
    '**Note:** With this user action, only `Require multifactor authentication` and `Require authentication strength` are available. Windows Hello for Business and device-bound passkeys cannot satisfy it, because the device is not registered yet.',
  ],
  test: ['**Test with a spare device:** Add a work account on a test phone; you should be asked for MFA.'],
  when: [{ label: 'Every tenant', text: 'A device added by an attacker gives them long-lived access. This makes adding a device require MFA.' }],
  nuances: [
    { title: 'Conditions are limited for this action', body: 'Microsoft says Client apps, Filters for devices and Device state are not available with this user action.' },
    { title: 'Monitor for registrations without MFA', body: 'Microsoft suggests alerting on sign-ins to the Device Registration Service that did not use MFA (query in the Troubleshooting & KQL tab).' },
  ],
  fixes: [{ issue: 'Device joins happen without MFA even with the policy on', cause: 'The tenant-wide device setting "Require MFA to register or join" is still Yes.', fix: 'Set it to No as Microsoft requires, and let this policy do the job.' }],
  kql: `// Devices registered or joined WITHOUT MFA (from Microsoft's security operations guide)
SigninLogs
| where TimeGenerated > ago(30d)
| where ResourceDisplayName == "Device Registration Service"
| where ConditionalAccessStatus == "success"
| where AuthenticationRequirement <> "multiFactorAuthentication"
| project TimeGenerated, UserPrincipalName, IPAddress, AppDisplayName, AuthenticationRequirement`,
  psBody: `    Conditions  = @{
        Users        = @{ IncludeUsers = @("All"); ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>") }
        Applications = @{ IncludeUserActions = @("urn:user:registerdevice") }
    }
    GrantControls = @{ Operator = "OR"; AuthenticationStrength = @{ Id = "${AUTH_STRENGTH_IDS.mfa}" } }`,
  summary: 'Adding a device to your organisation gives that device ongoing sign-in tokens. This policy makes sure only someone who passes MFA can add one, so a stolen password alone cannot plant an attacker\'s device.',
  problem: ['Attackers who steal a password sometimes register their own device to keep access. MFA at registration stops that.'],
  how: { body: ['This policy targets the **Register or join devices** user action. When a user adds a work account to a device or joins a PC, Entra asks for MFA first.'] },
  userSees: ['An MFA prompt while adding a work account to a phone or setting up a PC.'],
  whoOut: ['Emergency access accounts.'],
  fits: ['Works with CAB-05 (secure MFA registration). Together they stop a password alone from creating lasting access.'],
  facts: [
    ['Target', 'User action: Register or join devices', 'Graph value `urn:user:registerdevice`'],
    ['Allowed controls', 'Require MFA or authentication strength only', 'Others are disabled'],
    ['Required device setting', 'Require MFA to register or join = No', 'Otherwise not enforced properly'],
    ['Not supported', 'Windows Hello for Business, device-bound passkeys', 'Device is not registered yet'],
  ],
  myths: [{ myth: 'The device setting "Require MFA to register" is enough.', reality: 'Microsoft recommends this Conditional Access policy instead, and says to set that setting to No when you use it.' }],
  refs: [{ title: 'Require MFA for device registration', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-device-registration' }, { title: 'Conditional Access: Target resources (user actions)', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-cloud-apps' }],
  rollout: {
    title: 'Stopping attacker devices after a phishing incident',
    situation: 'After a phishing incident, an attacker had registered a phone to a user\'s account. Leadership wants to prevent a repeat.',
    objective: 'All device registration and joins require MFA.',
    scope: 'All users.',
    prerequisites: ['Device setting changed to No.', 'Autopilot and enrolment flows tested.'],
    pilot: 'Report-only for a week; test one Autopilot device and one phone.',
    phases: ['Create in report-only.', 'Change the device setting.', 'Test enrolment flows.', 'Switch on.'],
    risks: [{ risk: 'Device enrolment flows break.', mitigation: 'Test Autopilot and phone enrolment before go-live.' }],
    success: ['No registrations without MFA (query in the Troubleshooting & KQL tab).', 'Enrolment still works.', 'No repeat incident.'],
  },
  trouble: {
    title: 'An Autopilot PC fails during setup',
    situation: 'A new PC fails at the account step during Autopilot.',
    questions: [{ question: 'Did the user get an MFA prompt and complete it?', check: 'Sign-in logs for Device Registration Service at that time.', interpretation: 'If MFA failed or was not possible, setup stops.' }],
    decision: [
      ['User could not do MFA', 'User-side gap', 'Issue a Temporary Access Pass for setup'],
      ['MFA succeeded but still failed', 'Different cause', 'Check Autopilot and enrolment logs'],
    ],
  },
});

const CAB_16 = makeBeginnerPolicy({
  id: 'CAB-16',
  short: 'Phishing-Resistant MFA for Admins',
  title: 'Require Phishing-Resistant MFA for Administrators',
  subtitle: 'Admins must use MFA that a fake login page cannot steal',
  oneLiner: 'Admins must sign in with a passkey, Windows Hello for Business or a certificate, which phishing sites cannot capture.',
  policyName: 'CA016-Admins-AllResources-PhishingResistantMFA',
  before: [
    '**Plain words:** Normal MFA (an app approval or code) can still be tricked by a fake login page that passes your answer to the real site. **Phishing-resistant** methods (passkeys / FIDO2 security keys, Windows Hello for Business, certificate-based authentication) are tied to the real website, so a fake page cannot use them.',
    '**Register first:** Every admin must register a phishing-resistant method **before** you switch this on, or they will be locked out. A Temporary Access Pass helps them register (AUTH-02).',
    '**Check the methods are enabled:** `Entra ID → Authentication methods → Policies` → make sure Passkey (FIDO2) and the methods you plan to use are enabled for admins.',
  ],
  assign: [
    '**Pick admin roles:** `Include` → `Directory roles` → at least the same 14 roles as CAB-02.',
    '**Exclude your safety net:** `Exclude` → `CA-Exclude-EmergencyAccess`.',
    '**Pick apps:** `Target resources` → `Include` → `All resources`.',
  ],
  settings: [
    ['Users', 'Admin directory roles', 'Highest-value accounts'],
    ['Users: Exclude', 'Emergency access group', 'Break-glass must always work'],
    ['Target resources', '`All resources`', 'Every app'],
    ['Grant', '`Require authentication strength` → `Phishing-resistant MFA`', 'Only passkeys, Windows Hello for Business, certificates'],
  ],
  controlTitle: 'Require Phishing-Resistant MFA',
  controlShots: [{ src: 'screenshots/ca-auth-strength-defs.png', caption: 'Built-in strengths: pick Phishing-resistant MFA' }],
  control: [
    '**Open Grant:** `Access controls` → `Grant` → `Grant access` → tick `Require authentication strength` → **Phishing-resistant MFA** → **Select**.',
  ],
  test: ['**Check admin registration:** `Authentication methods → User registration details` filtered to admins: everyone should show a passkey, Windows Hello for Business or certificate.'],
  when: [{ label: 'After admins have registered a phishing-resistant method', text: 'The strongest protection against modern phishing for the accounts that matter most.' }],
  nuances: [
    { title: 'External MFA providers do not work with authentication strength', body: 'Microsoft says external authentication methods are not compatible with authentication strength. Use Require MFA if you rely on one.' },
    { title: 'Custom and scoped roles are not covered', body: 'Same as CAB-02: Conditional Access is not enforced for custom or administrative-unit-scoped roles.' },
  ],
  fixes: [{ issue: 'Admin blocked: "You need a different method"', cause: 'They only have Authenticator push or SMS, which are not phishing-resistant.', fix: 'Issue a Temporary Access Pass and help them register a passkey or Windows Hello for Business.' }],
  psBody: `    Conditions  = @{
        Users        = @{ IncludeRoles = @("62e90394-69f5-4237-9190-012177145e10", "e8611ab8-c189-46e8-94e1-60213ab1f814", "194ae4cb-b126-40b2-bd5b-6091b380977d" <# add the rest of the 14 roles from CAB-02 #>); ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>") }
        Applications = @{ IncludeApplications = @("All") }
    }
    GrantControls = @{ Operator = "OR"; AuthenticationStrength = @{ Id = "${AUTH_STRENGTH_IDS.phishingResistant}" } }`,
  summary: 'Even with MFA, admins can be tricked by fake login pages that relay their answers. Phishing-resistant methods cannot be relayed, because they only work with the real Microsoft sign-in site. This policy requires those methods for admins.',
  problem: ['Modern phishing kits (attacker-in-the-middle) capture both the password and the MFA approval. Phishing-resistant MFA defeats them.'],
  how: { body: ['Entra checks the admin\'s role, then checks the method they used against the Phishing-resistant MFA strength. Only passkeys, Windows Hello for Business and certificate-based authentication pass.'] },
  userSees: ['Admins sign in with their passkey, security key or Windows Hello. If they try Authenticator push, they are told to use a different method.'],
  whoOut: ['Emergency access accounts (protect them with their own strong method, for example a FIDO2 key).'],
  fits: ['The upgrade path from CAB-02. For all admin hardening, see CA-03 and CA-06.'],
  facts: [
    ['Strength', 'Phishing-resistant MFA', 'Built-in authentication strength'],
    ['Methods that pass', 'Passkeys (FIDO2), Windows Hello for Business, certificate-based authentication', 'Bound to the real site'],
    ['External MFA', 'Not compatible with authentication strength', 'Use Require MFA instead'],
    ['Register before enforcing', 'Required', 'Or admins are locked out'],
  ],
  myths: [{ myth: 'Authenticator number matching is phishing-resistant.', reality: 'It reduces fatigue attacks, but a relay page can still pass it on. Passkeys cannot be relayed.' }],
  refs: [{ title: 'Require phishing-resistant MFA for administrators', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-admin-phish-resistant-mfa' }, { title: 'Authentication strengths', url: 'https://learn.microsoft.com/en-us/entra/identity/authentication/concept-authentication-strengths' }],
  rollout: {
    title: 'Moving 10 admins to passkeys',
    situation: 'A company\'s 10 admins use Authenticator push. A phishing test showed two would have been caught by a relay page.',
    objective: 'All admins sign in with passkeys or Windows Hello.',
    scope: 'Admin roles.',
    prerequisites: ['Passkeys enabled in the authentication methods policy.', 'Each admin has a security key or a phone that supports passkeys.'],
    pilot: 'Two admins register and use passkeys for a week with the policy in report-only.',
    phases: ['Enable passkeys.', 'Admins register with a Temporary Access Pass.', 'Confirm every admin has a method.', 'Switch on.'],
    risks: [{ risk: 'An admin loses their key and is locked out.', mitigation: 'Each admin registers two methods (for example a key and Windows Hello).' }],
    success: ['All admin sign-ins use phishing-resistant methods.', 'No admin lockouts.', 'Next phishing test fails to capture admins.'],
  },
  trouble: {
    title: 'An admin is blocked on a new laptop',
    situation: 'An admin with a passkey on their old laptop is blocked on a new one.',
    questions: [{ question: 'Which methods does the admin have?', check: 'User → Authentication methods.', interpretation: 'Windows Hello is per device; on a new laptop it must be set up again.' }],
    decision: [
      ['Only Windows Hello on the old device', 'Needs a new method', 'Use a security key or TAP to set up Windows Hello on the new laptop'],
      ['Has a security key', 'Should work', 'Check the key is plugged in and the browser supports it'],
    ],
  },
});

export const CA_BEGINNER_C = [CAB_12, CAB_13, CAB_14, CAB_15, CAB_16];
