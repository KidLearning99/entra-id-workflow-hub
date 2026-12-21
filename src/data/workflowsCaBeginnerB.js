// Conditional Access for Beginners, part B: guests, devices and sessions (CAB-07 .. CAB-11, CAB-17).
// Settings follow the Microsoft Learn policy-* articles referenced in each runbook.
import { makeBeginnerPolicy, AUTH_STRENGTH_IDS } from './workflowsCaBeginnerFactory.js';

const ALL_GUESTS_PS = 'IncludeGuestsOrExternalUsers = @{ GuestOrExternalUserTypes = "internalGuest,b2bCollaborationGuest,b2bCollaborationMember,b2bDirectConnectUser,otherExternalUser,serviceProvider"; ExternalTenants = @{ "@odata.type" = "#microsoft.graph.conditionalAccessAllExternalTenants"; MembershipKind = "all" } }';

const CAB_07 = makeBeginnerPolicy({
  id: 'CAB-07',
  short: 'MFA for Guests',
  title: 'Require MFA for Guest Access',
  subtitle: 'People from outside your company must prove who they are too',
  oneLiner: 'Guests and external users must do MFA before they open your Teams, SharePoint or apps.',
  policyName: 'CA007-Guests-AllResources-RequireMFA',
  before: [
    '**See who your guests are:** `Entra ID → Users → All users` → filter **User type = Guest**. Guests are people from other organisations you invited, for example to a Team.',
    '**Decide on MFA trust:** In `Entra ID → External Identities → Cross-tenant access settings → Default settings → Inbound access → Trust settings`, you can tick **Trust multifactor authentication from Microsoft Entra tenants**. Then a guest who already did MFA at their own company is not asked again by you (see EXT-02).',
  ],
  assign: [
    '**Pick users:** `Users` → `Include` → `Select users and groups` → tick **Guest or external users** → choose all the guest types in the list.',
    '**Exclude your safety net:** `Exclude` → `CA-Exclude-EmergencyAccess`.',
    '**Pick apps:** `Target resources` → `Include` → `All resources`.',
  ],
  settings: [
    ['Users: Include', 'All guest and external user types', 'Outside people get the same protection'],
    ['Users: Exclude', 'Emergency access group', 'Break-glass must always work'],
    ['Target resources', '`All resources`', 'Covers Teams, SharePoint and every app guests use'],
    ['Grant', '`Require multifactor authentication`', 'Microsoft\'s template control for guests'],
  ],
  controlTitle: 'Require MFA',
  control: [
    '**Open Grant:** `Access controls` → `Grant` → `Grant access`.',
    '**Tick Require multifactor authentication** and select **Select**.',
  ],
  test: ['**Test with a guest:** Run What If and choose a guest account. The policy should apply.'],
  when: [{ label: 'Any tenant that invites guests', text: 'Guests often reach shared files and Teams. A guest with only a password is a weak point.' }],
  nuances: [
    { title: 'Where the guest does MFA', body: 'Without MFA trust, guests register MFA in *your* tenant. With MFA trust turned on, Entra accepts the MFA they did at their own company.' },
    { title: 'Teams shared channels (B2B direct connect)', body: 'Users from other companies in shared channels have no guest account in your tenant. To require MFA from them, you must trust their home tenant\'s MFA.' },
  ],
  fixes: [{ issue: 'A partner says they get MFA prompts twice', cause: 'They do MFA at home and again in your tenant.', fix: 'Turn on inbound MFA trust for their organisation (EXT-02).' }],
  psBody: `    Conditions  = @{
        Users        = @{ ${ALL_GUESTS_PS}; ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>") }
        Applications = @{ IncludeApplications = @("All") }
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("mfa") }`,
  summary: 'Guests are people from other companies you have invited in. This policy makes them use MFA too, either in your tenant or, if you trust it, at their own company.',
  problem: ['A guest\'s password could be stolen at their company, which you do not control. MFA makes that stolen password useless in your tenant.'],
  how: { body: ['Entra checks the user type. If the user is a guest or external user, the policy applies and asks for MFA, unless their home tenant\'s MFA is trusted and already satisfied.'] },
  userSees: ['A guest without trusted MFA is asked to set up MFA in your tenant the first time, then prompted as normal. With trust, they see their own company\'s MFA only.'],
  whoOut: ['Only the emergency access accounts.'],
  fits: ['If CAB-01 excludes guests, this is their MFA policy. Guest MFA plus inbound MFA trust (EXT-02) gives security without double prompts. For guest session limits, see CA-07.'],
  facts: [
    ['Users', 'Guest or external user types', 'Covers invited guests and other external users'],
    ['Grant', 'Require multifactor authentication', 'Template control'],
    ['MFA trust', 'Cross-tenant access settings', 'Avoids double prompts'],
    ['B2B direct connect', 'Needs inbound MFA trust', 'No local account to register MFA on'],
  ],
  myths: [{ myth: 'Guests are the other company\'s problem.', reality: 'They are signing in to your data. Your policy decides what they must prove.' }],
  refs: [{ title: 'Require MFA for guest access', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-old-require-mfa-guest' }, { title: 'Cross-tenant access settings', url: 'https://learn.microsoft.com/en-us/entra/external-id/cross-tenant-access-overview' }],
  rollout: {
    title: 'Securing 400 guests in project Teams',
    situation: 'A construction firm has 400 guests from subcontractors in project Teams. Some guests are from companies with Entra ID, some use personal email.',
    objective: 'All guests use MFA, without double prompts for partners who already do MFA.',
    scope: 'All guest and external users; all resources.',
    prerequisites: ['Guest list reviewed and stale guests removed (EXT-04).', 'MFA trust decided for key partners.'],
    pilot: 'Report-only for two weeks with the project managers warned.',
    phases: ['Turn on MFA trust for key partner tenants.', 'Create the policy in report-only.', 'Send guests a short note.', 'Switch on.'],
    risks: [{ risk: 'Guests with personal email struggle to register MFA.', mitigation: 'Send simple instructions and a contact.' }],
    success: ['All guest sign-ins show MFA.', 'No double prompts for trusted partners.', 'Help requests handled within a day.'],
  },
  trouble: {
    title: 'A Teams shared channel member cannot get in',
    situation: 'A partner in a shared channel gets an error after the guest policy is turned on.',
    questions: [
      { question: 'Is the user B2B direct connect?', check: 'Sign-in log → `Cross tenant access type`.', interpretation: 'Direct connect users have no guest account, so they cannot register MFA in your tenant.' },
      { question: 'Is inbound MFA trust on for their tenant?', check: 'Cross-tenant access settings → their organisation → Trust settings.', interpretation: 'If off, they can never satisfy the policy.' },
    ],
    decision: [
      ['Direct connect, no MFA trust', 'Policy cannot be met', 'Turn on inbound MFA trust for that tenant'],
      ['Normal guest, no MFA registered', 'User-side gap', 'Guest registers MFA when prompted'],
    ],
  },
});

const CAB_08 = makeBeginnerPolicy({
  id: 'CAB-08',
  short: 'Managed Device or MFA',
  title: 'Require a Compliant or Hybrid Joined Device, or MFA',
  subtitle: 'Company devices sign in smoothly; anything else must do MFA',
  oneLiner: 'Users can sign in from a company-managed device, or from any device if they complete MFA.',
  policyName: 'CA008-AllUsers-AllResources-CompliantOrHybridOrMFA',
  before: [
    '**Plain words:** A **compliant** device is one Intune (Microsoft\'s device management service) checks and approves. A **hybrid joined** device is a Windows PC joined to your on-premises Active Directory and registered in Entra.',
    '**Check your devices:** `Entra ID → Devices → All devices`, look at the `Compliant` and `Join type` columns.',
    '**Subscription activation:** If you use Windows Subscription Activation (stepping up from Windows Pro to Enterprise), Microsoft says to exclude the **Universal Store Service APIs and Web Application** app (ID `45a330b1-b1ec-4cc1-9161-9f03992aa49f`), unless all devices are Windows 11 23H2 with KB5034848 or later.',
  ],
  assign: [
    '**Pick users:** `Include` → `All users`. `Exclude` → `CA-Exclude-EmergencyAccess` and, if you sync from on-premises, the `Directory Synchronization Accounts` role.',
    '**Pick apps:** `Target resources` → `Include` → `All resources`.',
  ],
  settings: [
    ['Users', '`All users`, exclude emergency access and sync role', 'Everyone covered'],
    ['Target resources', '`All resources`', 'Every app'],
    ['Grant', 'MFA, compliant device, hybrid joined device', 'Three ways to pass'],
    ['For multiple controls', '`Require one of the selected controls`', 'Any one is enough'],
  ],
  controlTitle: 'One of Three: MFA, Compliant Device or Hybrid Joined',
  control: [
    '**Open Grant:** `Access controls` → `Grant` → `Grant access`.',
    '**Tick three boxes:** `Require multifactor authentication`, `Require device to be marked as compliant`, `Require Microsoft Entra hybrid joined device`.',
    '**Choose OR:** Under **For multiple controls**, select **Require one of the selected controls**. This is what makes it "device OR MFA".',
    '**Select** to save.',
  ],
  test: ['**Test both paths:** What If with a compliant device (set Device state) and without. Both should apply the policy; the difference is which control satisfies it.'],
  when: [{ label: 'When you want fewer MFA prompts on company devices', text: 'Company devices pass silently; personal devices still need MFA.' }],
  nuances: [
    { title: 'Browsers on Mac, iOS and Android may ask for a certificate', body: 'Microsoft notes that on these platforms Entra identifies the device by a certificate, so the user may be asked to pick it in the browser.' },
    { title: 'Intune enrolment still works', body: 'Microsoft says requiring a compliant device does not block Intune enrolment or the Company Portal website.' },
  ],
  fixes: [{ issue: 'A company laptop is still asked for MFA every time', cause: 'The device is not marked compliant (check Intune) or not hybrid joined.', fix: 'Open the device in Intune and fix the failing compliance setting.' }],
  psBody: `    Conditions  = @{
        Users        = @{ IncludeUsers = @("All"); ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>"); ExcludeRoles = @("d29b2b05-8046-44ba-8758-1e26182fcf32") } # Directory Synchronization Accounts
        Applications = @{ IncludeApplications = @("All") }
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("mfa", "compliantDevice", "domainJoinedDevice") }`,
  summary: 'This policy gives users a choice: sign in from a device the company manages, or prove who you are with MFA. It is a friendly middle step between "MFA everywhere" and "company devices only".',
  problem: ['Strict device-only rules can block people on day one, while MFA-only rules prompt constantly on company laptops. This balances both.'],
  how: { body: ['Entra checks the three controls and needs only one. A compliant or hybrid joined device passes straight away. Otherwise the user is asked for MFA.'] },
  userSees: ['On a company device: nothing extra. On a personal device: an MFA prompt.'],
  whoOut: ['Emergency access accounts and the directory sync account role (when you sync from on-premises).'],
  fits: ['A softer alternative to CAB-09. Many organisations start here and move to CAB-09 when all devices are managed.'],
  facts: [
    ['Grant controls', 'MFA, compliant device, hybrid joined device', 'Three ways to pass'],
    ['Operator', 'Require one of the selected controls', 'OR, not AND'],
    ['Intune enrolment', 'Not blocked by compliant-device control', 'New devices can still enrol'],
    ['Subscription activation', 'May need an app exclusion', 'Unless Windows 11 23H2 with KB5034848 or later'],
  ],
  myths: [{ myth: 'This forces everyone onto company devices.', reality: 'No. MFA is still an option, so personal devices work after MFA.' }],
  refs: [{ title: 'Require compliant or hybrid joined device or MFA for all users', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-alt-all-users-compliant-hybrid-or-mfa' }],
  rollout: {
    title: 'Reducing MFA prompts in a 500 person office',
    situation: 'Staff complain about MFA prompts on office PCs. All office PCs are hybrid joined; some staff also use personal phones.',
    objective: 'No prompts on office PCs, MFA on everything else.',
    scope: 'All users, all resources.',
    prerequisites: ['Office PCs confirmed hybrid joined.', 'CAB-01 in place or replaced by this policy.'],
    pilot: 'Report-only for one week, checking which control satisfied each sign-in.',
    phases: ['Create in report-only.', 'Confirm office PCs satisfy via device.', 'Switch on.', 'Retire overlapping MFA policy if planned.'],
    risks: [{ risk: 'Removing CAB-01 too early leaves a gap.', mitigation: 'Only retire it after this one is on and verified.' }],
    success: ['Office PC sign-ins pass without MFA.', 'Personal devices prompted.', 'Fewer MFA complaints.'],
  },
  trouble: {
    title: 'A hybrid joined PC is treated as unknown',
    situation: 'A user on an office PC is asked for MFA every day.',
    questions: [
      { question: 'Does the sign-in show a device ID and join type?', check: 'Sign-in → Device info.', interpretation: 'No device ID means the browser or app did not send device info (for example a non-supported browser).' },
      { question: 'Is the device really hybrid joined?', check: 'Run `dsregcmd /status` on the PC; check `AzureAdJoined` and `DomainJoined`.', interpretation: 'Both YES means hybrid joined.' },
    ],
    decision: [
      ['Unsupported browser', 'Device info not sent', 'Use Edge, or Chrome with the Microsoft SSO extension'],
      ['Device not hybrid joined', 'Registration incomplete', 'Fix device registration (DEV-01)'],
    ],
  },
});

const CAB_09 = makeBeginnerPolicy({
  id: 'CAB-09',
  short: 'Compliant Device / App Protection',
  title: 'Require a Compliant Device (and App Protection on Phones)',
  subtitle: 'Only Intune-approved computers, and protected apps on phones, can reach company data',
  oneLiner: 'Computers must be marked compliant by Intune, and phones must use apps protected by an Intune app protection policy.',
  policyName: 'CA009-AllUsers-AllResources-RequireCompliantDevice',
  before: [
    '**Plain words:** A **compliant device** passes the rules you set in Intune (for example disk encryption on, OS up to date). An **app protection policy** (often called MAM) protects company data inside apps like Outlook on a phone, even if the phone itself is personal.',
    '**Check Intune is ready:** Compliance policies exist for every platform you use, and devices show as compliant in `Intune → Devices`.',
    '**Plan for phones:** Personal phones usually are not enrolled. Use a separate policy for iOS and Android that requires **app protection policy** instead of a compliant device (step 3 explains).',
  ],
  assign: [
    '**Pick users:** `Include` → `All users`. `Exclude` → `CA-Exclude-EmergencyAccess`.',
    '**Pick apps:** `Target resources` → `Include` → `All resources`.',
    '**Pick computers only for this policy:** `Conditions` → `Device platforms` → `Configure: Yes` → `Include` → **Windows** and **macOS**.',
  ],
  settings: [
    ['Users', '`All users`, exclude emergency access', 'Everyone'],
    ['Device platforms', 'Windows, macOS', 'Computers; phones get their own policy'],
    ['Grant', '`Require device to be marked as compliant`', 'Only Intune-approved computers'],
    ['Phone policy (second policy)', 'iOS, Android → `Require app protection policy`', 'Protects data in apps on personal phones'],
  ],
  controlTitle: 'Require a Compliant Device',
  controlShots: [{ src: 'screenshots/ms-ca-blank-policy.png', caption: 'Grant → Require device to be marked as compliant' }],
  control: [
    '**Open Grant:** `Access controls` → `Grant` → `Grant access`.',
    '**Tick Require device to be marked as compliant** and select **Select**.',
    '**Create the phone policy:** Make a second policy `CA009b-AllUsers-Mobile-RequireAppProtection`: same users and apps, `Device platforms` → **iOS** and **Android**, `Grant` → **Require app protection policy**.',
    '**Report-only note for phones:** Microsoft says the app protection control can show `Report-only: Failure` in report-only even when it would work once switched on. Test with a pilot group instead of trusting report-only for this one.',
  ],
  test: ['**Test a non-compliant computer:** Use What If with Device state or a test PC. It should fail the computer policy.'],
  when: [{ label: 'When every company computer is in Intune', text: 'Only turn this on when Intune shows your computers as compliant. Otherwise people are blocked.' }],
  exclusions: [{ tag: 'ALSO DEPLOY', color: 'sky', item: 'CAB-10 Block unknown platforms', note: 'Microsoft recommends blocking unknown platforms alongside app protection policies, so nobody slips through by pretending to be another device type.' }],
  nuances: [
    { title: 'Compliance is checked by Intune, not Entra', body: 'Entra only reads the "compliant" flag that Intune sets. If a computer is wrongly non-compliant, fix it in Intune.' },
    { title: 'Approved client app control is retiring', body: 'Microsoft is retiring the older "Require approved client app" control. Use "Require app protection policy" for phones.' },
  ],
  fixes: [
    { issue: '`AADSTS53000` on a company laptop', cause: 'The device is not marked compliant.', fix: 'Open the device in Intune → Device compliance, fix the failing setting, sync the device.' },
    { issue: 'Outlook on iPhone blocked', cause: 'No app protection policy targets the user, or the app is not supported.', fix: 'Assign an Intune app protection policy to the user and use Outlook mobile.' },
  ],
  psBody: `    Conditions  = @{
        Users         = @{ IncludeUsers = @("All"); ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>") }
        Applications  = @{ IncludeApplications = @("All") }
        Platforms     = @{ IncludePlatforms = @("windows", "macOS") }
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("compliantDevice") }`,
  summary: 'This is the "company devices only" rule for computers, paired with a "protected apps" rule for phones. Company data only goes to computers Intune has checked, and to phone apps Intune is protecting.',
  problem: ['A stolen password used from an attacker\'s laptop fails, because that laptop was never approved by Intune. It also stops data landing on unmanaged home PCs.'],
  how: { body: ['Entra reads the device\'s compliance flag from Intune during sign-in. If the computer is not compliant, access is blocked with error 53000. On phones, the second policy checks the app is protected by an Intune app protection policy.'] },
  userSees: ['On a compliant computer: nothing extra. On an unmanaged computer: a message that the device must be managed, with a link to enrol. On a phone: they are asked to use a supported app like Outlook.'],
  whoOut: ['Emergency access accounts. Do not exclude people "until they get a laptop"; use CAB-08 instead for that transition.'],
  fits: ['Stronger than CAB-08. Add CAB-10 alongside it. For token theft protection on top, see CA-04.'],
  facts: [
    ['Computer grant', 'Require device to be marked as compliant', 'Intune decides compliance'],
    ['Phone grant', 'Require app protection policy', 'Works on personal phones'],
    ['Error when not compliant', '`53000`', 'Device must be compliant'],
    ['Report-only caveat', 'App protection can show Failure in report-only', 'Pilot with real users'],
    ['Pair with', 'CAB-10', 'Blocks unknown platforms'],
  ],
  myths: [{ myth: 'Personal phones must be enrolled in Intune.', reality: 'App protection policies work on personal phones without full enrolment.' }],
  refs: [{ title: 'Require compliant device', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-device-compliance' }, { title: 'Require approved client apps or app protection policy', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-approved-app-or-app-protection' }],
  rollout: {
    title: 'Company-devices-only for a finance team of 60',
    situation: 'A finance team handles payroll data. Leadership wants that data only on company laptops and protected phone apps.',
    objective: 'Finance can only use compliant laptops and protected Outlook/Teams on phones.',
    scope: 'Start with the finance group, then everyone.',
    prerequisites: ['All finance laptops compliant in Intune.', 'App protection policy for Outlook, Teams and OneDrive assigned.'],
    pilot: 'Switch on for 5 finance users for one week; check both laptop and phone access.',
    phases: ['Create both policies for the pilot group.', 'Fix any non-compliant laptops.', 'Expand to all of finance.', 'Plan company-wide rollout.'],
    risks: [{ risk: 'A user\'s laptop falls out of compliance and they are blocked mid-payroll.', mitigation: 'Service desk watches Intune compliance daily during rollout.' }],
    success: ['Finance data only on compliant devices.', 'Phones use protected apps.', 'No payroll delays.'],
  },
  trouble: {
    title: 'A user gets error 53000 on their work laptop',
    situation: 'A user\'s laptop says "You can\'t get there from here" after the policy goes live.',
    errorMeaning: '`53000` = device is not compliant or not managed.',
    questions: [
      { question: 'What does Intune say?', check: '`Intune → Devices → the laptop → Device compliance`.', interpretation: 'Shows which compliance setting failed (for example BitLocker off).' },
      { question: 'Is the sign-in from the right device?', check: 'Sign-in → Device info → Device ID matches the laptop.', interpretation: 'No device ID means the browser did not pass device info.' },
    ],
    decision: [
      ['A compliance setting failed', 'Device problem', 'Fix the setting, then sync the device in Company Portal'],
      ['No device ID in the sign-in', 'Browser problem', 'Use Edge or Chrome with the Microsoft SSO extension'],
    ],
  },
});

const CAB_10 = makeBeginnerPolicy({
  id: 'CAB-10',
  short: 'Block Unknown Platforms',
  title: 'Block Access from Unknown or Unsupported Device Platforms',
  subtitle: 'Only the operating systems you actually support can sign in',
  oneLiner: 'Blocks sign-ins from any device type you do not use, such as Linux or Chrome OS, if you do not support them.',
  policyName: 'CA010-AllUsers-AllResources-BlockUnknownPlatforms',
  before: [
    '**List the platforms you support:** Usually Windows, macOS, iOS and Android. Conditional Access knows Android, iOS, Windows, macOS and Linux.',
    '**Check the logs for others:** Sign-in logs → filter `Operating system` to see if anyone uses Linux or other systems you might break.',
  ],
  assign: [
    '**Pick users:** `Include` → `All users`. `Exclude` → `CA-Exclude-EmergencyAccess`.',
    '**Pick apps:** `Target resources` → `Include` → `All resources`.',
    '**Set the platform condition:** `Conditions` → `Device platforms` → `Configure: Yes` → `Include: Any device` → `Exclude`: tick the platforms you **do** support (for example Android, iOS, Windows, macOS).',
  ],
  settings: [
    ['Users', '`All users`, exclude emergency access', 'Everyone'],
    ['Device platforms: Include', '`Any device`', 'Start from everything'],
    ['Device platforms: Exclude', 'Platforms you support', 'Whatever is left is unknown or unsupported'],
    ['Grant', '`Block access`', 'Unknown platforms are blocked'],
  ],
  controlTitle: 'Block Access',
  controlShots: [{ src: 'screenshots/ms-ca-blank-policy.png', caption: 'Grant → Block access' }],
  control: ['**Open Grant:** `Access controls` → `Grant` → **Block access** → **Select**.'],
  test: ['**What If:** Choose `Device platform = Linux` (if you do not support it). The policy should apply and block.'],
  when: [{ label: 'With CAB-09 or any device-based policy', text: 'Stops people getting around device rules by appearing as a platform those rules do not cover.' }],
  nuances: [
    { title: 'The platform comes from the user agent', body: 'Microsoft warns the device platform is based on information the device sends (the user agent), which can be faked. Use this with a compliance or app protection policy, not on its own.' },
  ],
  fixes: [{ issue: 'A developer on Linux is blocked', cause: 'Linux is not in your excluded (supported) list.', fix: 'If Linux is approved, add it to the Exclude list; otherwise this is working as intended.' }],
  psBody: `    Conditions  = @{
        Users        = @{ IncludeUsers = @("All"); ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>") }
        Applications = @{ IncludeApplications = @("All") }
        Platforms    = @{ IncludePlatforms = @("all"); ExcludePlatforms = @("android", "iOS", "windows", "macOS") }
    }
    GrantControls = @{ Operator = "OR"; BuiltInControls = @("block") }`,
  summary: 'Your device rules are written for the systems you use. This policy blocks everything else, so nobody can get in from a device type your rules do not cover.',
  problem: ['A policy that requires compliant Windows and macOS devices does nothing for a sign-in that claims to be a different platform. This closes that gap.'],
  how: { body: ['Entra reads the platform from the sign-in. If it is not one you excluded (supported), the policy matches and blocks.'] },
  userSees: ['Users on supported devices see nothing. Others get a blocked message.'],
  whoOut: ['Emergency access accounts.'],
  fits: ['Microsoft recommends this alongside CAB-09 and the app protection policy for phones.'],
  facts: [
    ['Platforms Conditional Access knows', 'Android, iOS, Windows, macOS, Linux', 'Anything else counts as unknown'],
    ['Include', 'Any device', 'Start from everything'],
    ['Exclude', 'Your supported platforms', 'Leaves only unsupported ones'],
    ['Signal source', 'User agent (not verified)', 'Use with compliance policies'],
  ],
  myths: [{ myth: 'Platform detection is foolproof.', reality: 'It can be spoofed, which is why Microsoft pairs it with device compliance.' }],
  refs: [{ title: 'Block unknown or unsupported device platform', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-device-unknown-unsupported' }, { title: 'Conditional Access: Conditions (device platforms)', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-conditions' }],
  rollout: {
    title: 'Closing the platform gap after device compliance',
    situation: 'A company turned on CAB-09 for Windows and macOS. A tester shows that a request claiming to be Linux skips it.',
    objective: 'Only supported platforms reach company data.',
    scope: 'All users; all resources.',
    prerequisites: ['List of supported platforms agreed.', 'Linux users (if any) identified.'],
    pilot: 'Report-only for a week to catch unexpected platforms.',
    phases: ['Create in report-only.', 'Review platforms in the results.', 'Switch on.'],
    risks: [{ risk: 'A small group of Linux developers is blocked.', mitigation: 'Decide up front: support Linux (exclude it) or give them company devices.' }],
    success: ['No sign-ins from unsupported platforms.', 'Supported users unaffected.', 'Gap from CAB-09 closed.'],
  },
  trouble: {
    title: 'A user on an iPad is blocked',
    situation: 'A user on an iPad says they are blocked.',
    questions: [{ question: 'What platform did Entra see?', check: 'Sign-in → Device info → `Operating System`.', interpretation: 'iPadOS in desktop-browser mode can report as macOS; if it reports something unexpected, check the browser.' }],
    decision: [
      ['Reported as a supported platform but still blocked', 'Another policy blocked it', 'Check the Conditional Access tab'],
      ['Reported as an unsupported platform', 'Policy working', 'Use a supported app or browser'],
    ],
  },
});

const CAB_11 = makeBeginnerPolicy({
  id: 'CAB-11',
  short: 'No Persistent Browser',
  title: 'No Persistent Browser Session on Unmanaged Devices',
  subtitle: 'On personal or shared computers, sign people out when the browser closes and ask again every hour',
  oneLiner: 'On devices you do not manage, browsers do not stay signed in, and users sign in again every hour.',
  policyName: 'CA011-AllUsers-Unmanaged-NoPersistentBrowser',
  before: [
    '**Plain words:** A **persistent browser session** is "Stay signed in?": the browser keeps you signed in after it is closed. **Sign-in frequency** is how often Entra asks someone to sign in again.',
    '**Know how unmanaged is detected:** This policy uses a **filter for devices** that matches any device that is not hybrid joined (`trustType -ne "ServerAD"`) or not compliant (`isCompliant -ne True`).',
  ],
  assign: [
    '**Pick users:** `Include` → `All users`. `Exclude` → `CA-Exclude-EmergencyAccess`.',
    '**Pick apps:** `Target resources` → `Include` → `All resources`.',
    '**Target unmanaged devices:** `Conditions` → `Filter for devices` → `Configure: Yes` → `Include filtered devices in policy` → paste the rule `device.trustType -ne "ServerAD" -or device.isCompliant -ne True` → **Apply** → **Done**.',
  ],
  settings: [
    ['Users', '`All users`, exclude emergency access', 'Everyone'],
    ['Filter for devices', 'Include: not hybrid joined or not compliant', 'Only affects unmanaged devices'],
    ['Session: Sign-in frequency', 'Periodic reauthentication, 1 hour', 'Short sessions on unmanaged devices'],
    ['Session: Persistent browser', 'Never persistent', 'Closing the browser signs the user out'],
  ],
  controlTitle: 'Session Controls',
  controlWhere: 'New policy → Access controls → Session',
  controlShots: [{ src: 'screenshots/ms-ca-blank-policy.png', caption: 'Session: Sign-in frequency and Persistent browser session' }],
  control: [
    '**Open Session:** `Access controls` → `Session`.',
    '**Sign-in frequency:** Tick it, choose **Periodic reauthentication**, set **1** and **Hours**.',
    '**Persistent browser session:** Tick it, choose **Never persistent**.',
    '**Select** to save. (No Grant control is needed for this policy.)',
  ],
  test: ['**Test on a personal device:** Sign in through a browser, close it, reopen it. You should be asked to sign in again.'],
  when: [{ label: 'When staff use home PCs, kiosks or shared computers', text: 'Prevents the next person on that computer from walking into someone\'s mail.' }],
  nuances: [
    { title: 'Managed devices are not affected', body: 'The filter leaves out devices that are hybrid joined and compliant, so office PCs keep normal sessions.' },
    { title: 'One hour may feel strict', body: 'Microsoft\'s template uses 1 hour. You can pick a longer time if users find it disruptive, but keep it short on unmanaged devices.' },
  ],
  fixes: [{ issue: 'Office PC users are asked to sign in every hour', cause: 'Their PC is not compliant or not hybrid joined, so the filter matches it.', fix: 'Check the device in Intune and Entra; fix compliance or join state.' }],
  psBody: `    Conditions  = @{
        Users        = @{ IncludeUsers = @("All"); ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>") }
        Applications = @{ IncludeApplications = @("All") }
        Devices      = @{ DeviceFilter = @{ Mode = "include"; Rule = 'device.trustType -ne "ServerAD" -or device.isCompliant -ne True' } }
    }
    SessionControls = @{
        SignInFrequency          = @{ IsEnabled = $true; Type = "hours"; Value = 1; FrequencyInterval = "timeBased" }
        PersistentBrowser        = @{ IsEnabled = $true; Mode = "never" }
    }`,
  summary: 'On a home or shared computer, you do not want the browser to keep someone signed in forever. This policy makes browser sign-ins on unmanaged devices short-lived and stops "stay signed in".',
  problem: ['A shared or personal computer can be used by someone else later. A long-lived browser session gives them the previous person\'s access.'],
  how: { body: ['The device filter checks each sign-in. If the device is not both managed and compliant, the session controls apply: the browser cannot stay signed in, and Entra asks again after an hour.'] },
  userSees: ['On unmanaged devices: no "Stay signed in?" option, and a sign-in prompt again after an hour or after closing the browser.'],
  whoOut: ['Emergency access accounts.'],
  fits: ['Pairs well with CAB-17 (app enforced restrictions) to limit downloads on unmanaged devices.'],
  facts: [
    ['Device filter', '`device.trustType -ne "ServerAD" -or device.isCompliant -ne True`', 'Matches unmanaged devices'],
    ['Sign-in frequency', '1 hour (template)', 'Short sessions'],
    ['Persistent browser', 'Never persistent', 'No "Stay signed in"'],
    ['Grant control', 'Not needed', 'This is a session-only policy'],
  ],
  myths: [{ myth: 'Closing the browser always signs you out.', reality: 'Not if "Stay signed in" was chosen. This policy removes that option on unmanaged devices.' }],
  refs: [{ title: 'Require reauthentication and disable browser persistence', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-persistent-browser' }, { title: 'Conditional Access: Filter for devices', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-condition-filters-for-devices' }],
  rollout: {
    title: 'Safer sessions for staff using home PCs',
    situation: 'Staff at a 250 person charity often check mail on home PCs shared with family.',
    objective: 'Short, non-persistent sessions on home PCs; office PCs unaffected.',
    scope: 'All users; unmanaged devices only.',
    prerequisites: ['Office PCs confirmed hybrid joined and compliant.'],
    pilot: 'Report-only for a week, confirming office PCs are not matched by the filter.',
    phases: ['Create in report-only.', 'Confirm the filter matches only unmanaged devices.', 'Tell staff what changes on home PCs.', 'Switch on.'],
    risks: [{ risk: 'Office PCs wrongly treated as unmanaged.', mitigation: 'Fix compliance before go-live.' }],
    success: ['No persistent sessions on unmanaged devices.', 'Office users unaffected.', 'Few complaints.'],
  },
  trouble: {
    title: 'Users on office PCs are signed out every hour',
    situation: 'Several office users complain about hourly sign-ins after go-live.',
    questions: [{ question: 'Does the sign-in show the device as compliant and hybrid joined?', check: 'Sign-in → Device info: `Compliant`, `Join type`.', interpretation: 'If either is missing, the filter treats it as unmanaged.' }],
    decision: [
      ['Device not compliant', 'Device problem', 'Fix compliance in Intune'],
      ['Device info missing in browser', 'Browser problem', 'Use Edge or the Microsoft SSO extension for Chrome'],
    ],
  },
});

const CAB_17 = makeBeginnerPolicy({
  id: 'CAB-17',
  short: 'App Enforced Restrictions',
  title: 'Use Application Enforced Restrictions for Unmanaged Devices',
  subtitle: 'Let SharePoint and Exchange give unmanaged devices a "look but do not download" experience',
  oneLiner: 'On unmanaged devices, SharePoint, OneDrive and Outlook on the web can limit downloads instead of fully blocking access.',
  policyName: 'CA017-AllUsers-Office365-AppEnforcedRestrictions',
  before: [
    '**Plain words:** With **app enforced restrictions**, Entra tells the app whether the device is managed. The app (SharePoint or Exchange) then decides how much to allow, for example web-only access with no downloads.',
    '**This is a two-part setting:** The Conditional Access policy passes the device information. You then configure the app side: in the SharePoint admin center, `Policies → Access control → Unmanaged devices → Allow limited, web-only access`. For Outlook on the web, an Exchange OWA mailbox policy setting does the same (see the Microsoft Learn link).',
  ],
  assign: [
    '**Pick users:** `Include` → `All users`. `Exclude` → `CA-Exclude-EmergencyAccess`.',
    '**Pick apps:** `Target resources` → `Include` → `Select resources` → **Office 365**.',
  ],
  settings: [
    ['Users', '`All users`, exclude emergency access', 'Everyone'],
    ['Target resources', '`Office 365`', 'App enforced restrictions only work with Exchange Online and SharePoint Online'],
    ['Session', '`Use app enforced restrictions`', 'Passes device info to the app'],
    ['SharePoint side', 'Allow limited, web-only access', 'Files can be viewed but not downloaded'],
  ],
  controlTitle: 'Use App Enforced Restrictions (Session)',
  controlWhere: 'New policy → Access controls → Session',
  controlShots: [{ src: 'screenshots/ms-ca-blank-policy.png', caption: 'Session → Use app enforced restrictions' }],
  control: [
    '**Open Session:** `Access controls` → `Session`.',
    '**Tick Use app enforced restrictions** and select **Select**.',
    '**Set the SharePoint side:** SharePoint admin center → `Policies → Access control → Unmanaged devices` → **Allow limited, web-only access** → **Save**. Microsoft notes changes can take up to 24 hours.',
  ],
  test: ['**Test on a personal device:** Open a SharePoint file in the browser. You should be able to view it but not download it.'],
  when: [{ label: 'When you want unmanaged devices to have read-only web access', text: 'A softer option than blocking: people can still work from home PCs, but files do not get downloaded there.' }],
  nuances: [
    { title: 'Only Exchange Online and SharePoint Online use it', body: 'Microsoft says this session control works only with those two services. Other apps ignore it.' },
    { title: 'Also block old apps in SharePoint', body: 'Microsoft recommends also blocking apps that do not use modern authentication in SharePoint access control, because they can get around device-based limits.' },
  ],
  fixes: [{ issue: 'Users can still download from personal PCs', cause: 'The SharePoint side setting was not changed, or it has not applied yet (up to 24 hours).', fix: 'Check SharePoint admin center → Access control → Unmanaged devices.' }],
  psBody: `    Conditions  = @{
        Users        = @{ IncludeUsers = @("All"); ExcludeGroups = @("<EMERGENCY-ACCESS-GROUP-ID>") }
        Applications = @{ IncludeApplications = @("Office365") }
    }
    SessionControls = @{ ApplicationEnforcedRestrictions = @{ IsEnabled = $true } }`,
  summary: 'Instead of blocking unmanaged devices, this lets SharePoint and Outlook on the web give them a limited, read-in-the-browser experience. Entra tells the app whether the device is managed; the app decides what to allow.',
  problem: ['Blocking personal devices completely can stop people working. Allowing full access lets files land on unmanaged PCs. This sits in the middle.'],
  how: { body: ['The Conditional Access session control passes the device state to Office 365 apps. SharePoint and Exchange then apply their own "unmanaged device" settings, such as web-only, no download.'] },
  userSees: ['On a personal device: files open in the browser, but download, print or sync options are missing or blocked. On a managed device: full access.'],
  whoOut: ['Emergency access accounts.'],
  fits: ['Pairs with CAB-11 (short sessions on unmanaged devices). Stronger option: require a compliant device (CAB-09).'],
  facts: [
    ['Works with', 'Exchange Online and SharePoint Online only', 'Other apps ignore it'],
    ['Target', 'Office 365 app group', 'Template setting'],
    ['SharePoint setting', 'Allow limited, web-only access', 'App side of the control'],
    ['Change delay', 'Up to 24 hours (SharePoint)', 'Do not panic if it is not instant'],
  ],
  myths: [{ myth: 'The Conditional Access policy alone limits downloads.', reality: 'It only passes the device info. The SharePoint or Exchange setting does the limiting.' }],
  refs: [{ title: 'Use application enforced restrictions for unmanaged devices', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-app-enforced-restrictions' }, { title: 'SharePoint and OneDrive unmanaged device access controls', url: 'https://learn.microsoft.com/en-us/sharepoint/control-access-from-unmanaged-devices' }],
  rollout: {
    title: 'Web-only SharePoint access from home PCs',
    situation: 'A 150 person law firm wants staff to read documents from home PCs but never download client files there.',
    objective: 'Home PCs get browser-only access; firm laptops keep full access.',
    scope: 'All users; Office 365.',
    prerequisites: ['Firm laptops compliant in Intune.', 'SharePoint admin available for the app-side setting.'],
    pilot: 'Report-only plus a test SharePoint site set to limited access for a week.',
    phases: ['Create the CA policy in report-only.', 'Set the SharePoint unmanaged device setting.', 'Switch the CA policy on.', 'Confirm downloads are blocked on home PCs.'],
    risks: [{ risk: 'Old Office apps bypass the restriction.', mitigation: 'Also block apps that do not use modern authentication in SharePoint access control.' }],
    success: ['No downloads from unmanaged devices.', 'Staff can still read documents from home.', 'Laptops unaffected.'],
  },
  trouble: {
    title: 'A firm laptop shows limited access',
    situation: 'A user on a firm laptop cannot download from SharePoint.',
    questions: [{ question: 'Is the laptop seen as managed and compliant?', check: 'Sign-in → Device info.', interpretation: 'If not compliant, SharePoint treats it as unmanaged.' }],
    decision: [
      ['Laptop not compliant', 'Device problem', 'Fix compliance in Intune'],
      ['Browser not sending device info', 'Browser problem', 'Use Edge or the Microsoft SSO extension'],
    ],
  },
});

export const CA_BEGINNER_B = [CAB_07, CAB_08, CAB_09, CAB_10, CAB_11, CAB_17];
