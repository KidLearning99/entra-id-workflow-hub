import { SCENARIO_SOURCES as S } from './sources.js';

// Latest real-world Conditional Access scenarios (researched Dec 2026).
// Written in plain English for beginners. Facts were checked against Microsoft Learn.
// Organisation names are made up (Contoso, Fabrikam).

const baselineScopes = {
  isNew: true,
  level: 'intermediate',
  addedOn: 'Dec 2026',
  title: 'Your "All resources" policy with an exclusion suddenly prompts VS Code and Azure CLI users',
  situation:
    'Contoso has a policy that requires MFA for **All resources**, with one app excluded for a legacy integration. Since Microsoft began a rollout in June 2026, developers report new MFA prompts in VS Code and the Azure CLI, and the help desk thinks something is broken.',
  objective:
    'Understand why the prompts started, confirm the change is the expected fix and not an attack, and tidy up the exclusions so they are explicit and time-limited.',
  simpleSteps: [
    'Know the change: before, a policy for All resources that also had an exclusion skipped sign-ins that asked only for basic scopes (like `openid`, `profile`, `User.Read`). Microsoft now enforces those sign-ins too.',
    'List your policies that target **All resources** and have something on the **Exclude** tab. In Graph Explorer you can run `GET https://graph.microsoft.com/v1.0/identity/conditionalAccess/policies` and look for `includeApplications` set to `All` with a non-empty `excludeApplications`.',
    'Open the sign-in logs and filter on the users who complained. Look for sign-ins whose Conditional Access result changed from **Not applied** to **Success** or **Failure** after the rollout date.',
    'Check the app name. VS Code desktop and the Azure CLI are examples Microsoft gives of apps that now get challenged. A prompt from them is the fix working, not a breach.',
    'Look for apps still calling the old Azure AD Graph (resource ID `00000002-0000-0000-c000-000000000000`). Those may now hit controls they used to slip past, so plan their move to Microsoft Graph.',
    'Only if a business app truly breaks, use the **Baseline scopes** setting and choose **Customize behavior** to exclude that one app. Microsoft does not recommend turning the enforcement off.',
    'Write a review date next to every exclusion you keep, and remove it when the migration is done.',
  ],
  investigation: [
    {
      question: 'Is this prompt caused by the enforcement change or by an attacker?',
      check: 'Sign-in log: app name, IP address, device, and whether the user started the sign-in themselves.',
      interpretation:
        'A known developer tool, on a known device, from a usual location, that started prompting after June 2026 is the enforcement change. An unknown app or device is a separate investigation.',
    },
    {
      question: 'Which policies are affected?',
      check: 'Policies that include All resources and also exclude at least one app.',
      interpretation: 'Policies with no exclusion already covered these sign-ins, so nothing changed for them.',
    },
    {
      question: 'Does any app genuinely fail now?',
      check: 'Ask app owners, and look for repeated Failure results for one app in the sign-in logs.',
      interpretation: 'A user who just sees one extra MFA prompt is fine. Only an app that cannot complete sign-in needs an exclusion.',
    },
  ],
  decision: {
    title: 'What to do with each finding',
    headers: ['What you see', 'Meaning', 'Action'],
    rows: [
      ['VS Code or Azure CLI now asks for MFA', 'Expected after the fix', 'Tell users it is expected. No change.'],
      ['Old app on Azure AD Graph now fails', 'It relied on the gap', 'Plan the move to Microsoft Graph. Exclude it for a set time only if the business needs it.'],
      ['Unknown app suddenly matches policies', 'Could be risky', 'Investigate the app and the user before changing anything.'],
    ],
  },
  planning: {
    scope: 'All Conditional Access policies that target All resources and have at least one resource exclusion.',
    stakeholders: ['Identity team', 'Developer leads (VS Code, CLI and DevOps users)', 'Service desk', 'App owners of excluded apps'],
    prerequisites: ['Conditional Access Administrator or Security Reader to review policies', 'Reports Reader to read sign-in logs', 'A list of every current exclusion and why it exists'],
    pilot: 'Review one policy first, explain the change to its users, and watch its sign-ins for a week.',
    rollout: [
      'List affected policies and their exclusions.',
      'Send a short note to developers explaining the new prompts.',
      'Fix or migrate apps that rely on the old gap.',
      'Replace any broad exclusion with one named app and a review date.',
    ],
    rollback:
      'If a critical app breaks, use Customize behavior in the Baseline scopes setting to exclude that one app, rather than disabling enforcement.',
    monitoring: ['Sign-in logs for new Failure results per app', 'Help desk tickets that mention new MFA prompts', 'Exclusion review dates in your change calendar'],
    risks: [
      { risk: 'Help desk treats expected prompts as an incident.', mitigation: 'Brief the service desk before users notice.' },
      { risk: 'Someone disables the enforcement to stop complaints.', mitigation: 'Use Customize behavior for one app instead, as Microsoft recommends.' },
    ],
  },
  successCriteria: [
    'Every remaining exclusion names one app and has a review date.',
    'No business app fails sign-in because of the change.',
    'Developers and the service desk know the new prompts are expected.',
  ],
  sources: [S.jaakkonen, S.msBaselineScopes],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms the baseline scopes are now enforced, names VS Code and Azure CLI as examples, and offers Customize behavior to exclude an app. Disabling is not recommended.',
    title: S.msBaselineScopes.title,
    url: S.msBaselineScopes.url,
  },
};

const mandatoryMfa = {
  isNew: true,
  level: 'simple',
  addedOn: 'Dec 2026',
  title: 'Mandatory Azure MFA stops a nightly script that signs in as a user account',
  situation:
    'Contoso runs a nightly PowerShell script that signs in to Azure as `svc-reports@contoso.com` with a password. Since Microsoft started enforcing MFA for Azure CLI, PowerShell and other create, update and delete operations against Azure Resource Manager, the script fails.',
  objective: 'Move the automation to a proper workload identity so it no longer depends on a user password, and check emergency access accounts can still sign in.',
  simpleSteps: [
    'Know the change: Microsoft requires MFA for user sign-ins to the Azure portal, Entra and Intune admin centers (phase 1), and for Azure CLI, PowerShell, IaC tools and REST or SDK create, update and delete calls to Azure Resource Manager (phase 2, from October 1, 2025). Tenants that postponed phase 2 had until July 1, 2026.',
    'Find scripts and tools that sign in as a normal user account. Ask each team, and search sign-in logs for the Azure Resource Manager or Azure CLI apps used by service-style accounts.',
    'For each one, switch to a **managed identity** (if it runs in Azure) or a **service principal** with a certificate or federated credential. Workload identities are not affected by this enforcement.',
    'Update tooling: Microsoft lists Azure CLI 2.76 and Azure PowerShell 14.3 as minimum versions for the new behaviour.',
    'Check that your break-glass accounts can do MFA. They are included in the enforcement, so give them a FIDO2 security key or certificate-based authentication.',
    'Retire the old user account once the new identity runs cleanly for a week.',
  ],
  investigation: [
    {
      question: 'Is this account a person or a script?',
      check: 'Sign-in logs: interactive or non-interactive, which app, what time of day.',
      interpretation: 'Sign-ins at the same time every night from a server are a script. Those should move to a workload identity.',
    },
    {
      question: 'Can the script use a managed identity?',
      check: 'Where does it run: Azure Automation, a Function, a VM in Azure, or on-premises?',
      interpretation: 'Anything running in Azure can usually use a managed identity. On-premises jobs can use a service principal with a certificate.',
    },
    {
      question: 'Will our emergency access accounts still work?',
      check: 'Which methods are registered on each break-glass account.',
      interpretation: 'A password alone is no longer enough for Azure portal access. Add FIDO2 or certificate-based authentication now.',
    },
  ],
  decision: {
    title: 'Pick the right identity for automation',
    headers: ['Where the job runs', 'Use', 'Why'],
    rows: [
      ['Inside Azure', 'Managed identity', 'No secret to store or rotate'],
      ['On-premises or another cloud', 'Service principal with certificate or federated credential', 'Not affected by user MFA enforcement'],
      ['A person running commands', 'Their own account with MFA', 'This is what the enforcement is for'],
    ],
  },
  planning: {
    scope: 'Every script, pipeline and tool that signs in to Azure management as a user account.',
    stakeholders: ['Cloud platform team', 'Script and pipeline owners', 'Identity team', 'Security'],
    prerequisites: ['An inventory of service-style user accounts', 'Rights to create managed identities or service principals', 'FIDO2 keys for break-glass accounts'],
    pilot: 'Move one low-risk script to a managed identity and run it for a week.',
    rollout: ['Inventory accounts', 'Migrate scripts one by one', 'Update CLI and PowerShell versions', 'Disable the old user accounts'],
    rollback: 'Keep the old account disabled, not deleted, for 30 days in case a forgotten job needs it.',
    monitoring: ['Failed sign-ins for retired accounts', 'Job success reports', 'Break-glass sign-in alerts'],
    risks: [
      { risk: 'A forgotten job fails silently.', mitigation: 'Watch failed sign-ins for the old account before deleting it.' },
      { risk: 'Break-glass account cannot pass MFA in an emergency.', mitigation: 'Register FIDO2 or CBA and test it each quarter.' },
    ],
  },
  successCriteria: ['No automation signs in to Azure management with a user password.', 'Every break-glass account can complete MFA.', 'CLI and PowerShell are at or above the minimum versions.'],
  sources: [S.msMandatoryMfa],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms the two phases, that workload identities are not affected, that break-glass accounts are included, and the CLI 2.76 and PowerShell 14.3 minimums.',
    title: S.msMandatoryMfa.title,
    url: S.msMandatoryMfa.url,
  },
};

const deviceCodeAi = {
  isNew: true,
  level: 'intermediate',
  addedOn: 'Dec 2026',
  title: 'AI-written device code phishing hits the finance team',
  situation:
    'Several Contoso finance users received convincing emails asking them to "verify a document" by entering a code at microsoft.com/devicelogin. One user did. Microsoft Threat Intelligence described this kind of AI-assisted device code campaign in April 2026: the code is generated when the victim clicks, so it does not expire before use, and attackers then register a device and add inbox rules.',
  objective: 'Contain the affected account, then block device code flow for everyone who does not need it, while keeping Teams meeting room devices working.',
  simpleSteps: [
    'Contain first: disable the affected account, revoke its sessions (`revokeSignInSessions`), and reset its password.',
    'Look for what the attacker added: new devices registered to the user, new MFA methods, and inbox rules that forward or delete mail. Remove them.',
    'Find who really uses device code flow. In Log Analytics run `SigninLogs | where TimeGenerated > ago(90d) | where AuthenticationProtocol == "deviceCode" | summarize count() by UserPrincipalName, AppDisplayName`.',
    'Create a policy: Users = All users, exclude break-glass and a group for approved device code users. Target resources = All resources. Conditions > **Authentication flows** > Device code flow. Grant = Block. Start in **Report-only**.',
    'For Teams meeting room devices, put their resource accounts in a **persistent** exception group and also exclude the Device Registration Service, as Microsoft Learn describes. They need device code flow to sign in and to re-authenticate.',
    'Review the report-only results for a week or two, then switch the policy to **On**.',
    'Check whether the Microsoft-managed "Block device code flow" policy is already in your tenant, so you do not end up with two policies doing the same job.',
  ],
  investigation: [
    {
      question: 'Did the user actually complete a device code sign-in?',
      check: 'Sign-in logs for the user with Authentication protocol = Device code, around the time of the email.',
      interpretation: 'A successful device code sign-in from an unfamiliar IP or app right after the email means the attacker has tokens.',
    },
    {
      question: 'Did the attacker get lasting access?',
      check: 'Audit logs: device registrations, new authentication methods, and mailbox rules for the user.',
      interpretation: 'A new device registration can give the attacker a Primary Refresh Token, so remove it as well as resetting the password.',
    },
    {
      question: 'Who would a block affect?',
      check: 'The 90-day device code query above.',
      interpretation: 'Most organisations find only meeting room devices and a few admin tools. Everyone else can be blocked.',
    },
  ],
  decision: {
    title: 'Who gets an exception',
    headers: ['Account type', 'Exception?', 'How'],
    rows: [
      ['Teams Rooms and Teams devices', 'Yes, permanent', 'Persistent exception group, plus exclude Device Registration Service'],
      ['Admins using a CLI tool', 'Rarely', 'Move them to a browser or interactive sign-in instead'],
      ['Everyone else', 'No', 'Blocked by the policy'],
    ],
  },
  planning: {
    scope: 'All users and all resources, with a small, reviewed exception group.',
    stakeholders: ['Security operations', 'Identity team', 'Meeting room and AV team', 'Finance team leads'],
    prerequisites: ['Microsoft Entra ID P1', 'Sign-in logs sent to Log Analytics for the 90-day query', 'A list of Teams device resource accounts'],
    pilot: 'Run the policy in report-only for one to two weeks and check every device code sign-in it would block.',
    rollout: ['Contain the compromised account', 'Run the usage query', 'Create the exception groups', 'Create the policy in report-only', 'Turn the policy on', 'Send a short phishing warning to staff'],
    rollback: 'Set the policy back to report-only if a room device or tool that was missed stops working, add it to the exception group, then turn it on again.',
    monitoring: ['Blocked device code sign-ins per week', 'New device registrations for finance users', 'New inbox forwarding rules'],
    risks: [
      { risk: 'Meeting rooms stop signing in.', mitigation: 'Use a permanent exception group for their resource accounts, as Learn advises.' },
      { risk: 'The attacker keeps access through a registered device.', mitigation: 'Remove devices and methods they added, not just the password.' },
    ],
  },
  successCriteria: ['The compromised account has no attacker devices, methods or inbox rules.', 'Device code flow is blocked for everyone except the reviewed exception group.', 'Meeting rooms still sign in.'],
  sources: [S.msDeviceCodeAi, S.appelDeviceCode, S.msTeamsDeviceCode],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms the Authentication flows condition, the Teams device guidance (persistent exception and Device Registration Service exclusion), and the Microsoft-managed Block device code flow policy.',
    title: S.msTeamsDeviceCode.title,
    url: S.msTeamsDeviceCode.url,
  },
};

const managedPolicies = {
  isNew: true,
  level: 'simple',
  addedOn: 'Dec 2026',
  title: 'Microsoft-managed policies appeared in report-only and will switch on by themselves',
  situation:
    'A Contoso admin notices new policies whose names start with **Microsoft-managed:** and whose Created by column says Microsoft. A message center post says they will be turned on soon. Nobody knows whether they will clash with the existing policies.',
  objective: 'Decide for each managed policy whether to turn it on early, leave it to switch on, or turn it off because your own policy already covers it.',
  simpleSteps: [
    'Open **Entra ID > Conditional Access > Policies** and sort by **Created by**. Microsoft-managed policies show Microsoft there.',
    'Know the timing: they arrive in **Report-only**, and Microsoft turns them on no sooner than 30 days later if you leave them. You get an email and a message center post about 2 weeks before.',
    'Open each one and select the **Policy impact** tab to see who it would have affected.',
    'Exclude your break-glass accounts from each one, just as you do with your own policies. Exclusions are one of the few things you can change.',
    'Compare each managed policy with yours. If your own policy already does the same thing for the same users, you can set the managed one to **Off**.',
    'If you need more changes than state and exclusions, use **Duplicate** to make your own copy. You cannot rename or delete the managed ones.',
    'Keep an eye on future changes: audit log entries are made by **Microsoft Managed Policy Manager** in the Policy category.',
  ],
  investigation: [
    {
      question: 'Would this managed policy block or prompt anyone unexpected?',
      check: 'The Policy impact tab, and sign-in logs filtered to the report-only result.',
      interpretation: 'If only expected users show up, letting it switch on is safe.',
    },
    {
      question: 'Do we already have a policy that does the same?',
      check: 'Your own policy list for the same users, resources and control.',
      interpretation: 'Two policies with the same control both apply. That is safe but untidy, so pick one.',
    },
    {
      question: 'Which managed policies are in our tenant?',
      check: 'Learn lists them: for example block legacy authentication, block device code flow, MFA for admins, MFA for all users, MFA for risky sign-ins, block high-risk users, require remediation for high-risk users and block high-risk service principals.',
      interpretation: 'Which ones you get depends on your licences and settings, so your list may be shorter.',
    },
  ],
  decision: {
    title: 'What to do with each managed policy',
    headers: ['Situation', 'Action'],
    rows: [
      ['Impact looks right and you have nothing similar', 'Turn it on early, or let it switch on'],
      ['Your own policy already does this', 'Set the managed one to Off, and note why'],
      ['You need different users or conditions', 'Duplicate it and edit your copy'],
    ],
  },
  planning: {
    scope: 'Every Conditional Access policy created by Microsoft in the tenant.',
    stakeholders: ['Identity team', 'Security', 'Service desk'],
    prerequisites: ['Conditional Access Administrator to change state and exclusions', 'Reports Reader for sign-in logs'],
    pilot: 'Review impact for each policy during its 30 report-only days.',
    rollout: ['Exclude break-glass accounts', 'Review impact', 'Decide on, off or duplicate', 'Record the decision in your change log'],
    rollback: 'Set a managed policy to Off or back to Report-only if it causes trouble.',
    monitoring: ['Message center posts about managed policies', 'Audit logs from Microsoft Managed Policy Manager'],
    risks: [
      { risk: 'A policy switches on while nobody is watching.', mitigation: 'Put the date from the email in your change calendar.' },
      { risk: 'Break-glass account gets caught by a new policy.', mitigation: 'Exclude it from each managed policy as soon as it appears.' },
    ],
  },
  successCriteria: ['Every managed policy has a decision recorded.', 'Break-glass accounts are excluded from all of them.', 'No duplicate policies doing the same job without a reason.'],
  sources: [S.msManagedPolicies],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms report-only start, enablement no sooner than 30 days, notice about 2 weeks before, editable state and exclusions only, and the Microsoft Managed Policy Manager audit entries.',
    title: S.msManagedPolicies.title,
    url: S.msManagedPolicies.url,
  },
};

const aitm = {
  isNew: true,
  level: 'advanced',
  addedOn: 'Dec 2026',
  title: 'The user completed MFA, but an AiTM phishing kit still took over the mailbox',
  situation:
    'A Contoso manager signed in through a fake Microsoft 365 page and approved the push notification. The page was a proxy, like the Tycoon2FA kit Microsoft described in March 2026, so the attacker captured the session cookie and kept access even after the password was reset.',
  objective: 'Clean up the account, then make this kind of attack fail by requiring phishing-resistant methods for key users and apps.',
  simpleSteps: [
    'Know why MFA did not help: the fake page passed the real MFA prompt through and then stole the session. SMS codes, one-time codes and push approvals can all be relayed this way.',
    'Contain: reset the password, revoke sessions and tokens, review recently added MFA methods, and remove suspicious inbox rules.',
    'Check for business damage, such as changed payroll or bank details, and reverse it with the finance team.',
    'Create or check an **authentication strength** policy that requires **Phishing-resistant MFA** (FIDO2 keys, Windows Hello for Business, passkeys in Microsoft Authenticator, or certificate-based authentication). Apply it first to admins, then to critical apps.',
    'Help users register a phishing-resistant method before you enforce it, for example with a Temporary Access Pass.',
    'For stolen-session protection on managed devices, also consider requiring a compliant device and token protection where your apps support it.',
  ],
  investigation: [
    {
      question: 'Was this a relayed session or a stolen password only?',
      check: 'Sign-in logs: a successful sign-in with MFA from an IP the user has never used, very soon after the user signed in.',
      interpretation: 'If the attacker signs in with a satisfied MFA claim and no prompt of their own, the session was stolen.',
    },
    {
      question: 'What did the attacker change?',
      check: 'Audit logs for new methods, mailbox rules, and any sent mail from the account.',
      interpretation: 'Attackers often add an authenticator and forward rules to keep access.',
    },
    {
      question: 'Who should get phishing-resistant MFA first?',
      check: 'Admins, finance, executives, and anyone with access to payment systems.',
      interpretation: 'Start with the people whose accounts are worth the most to an attacker.',
    },
  ],
  decision: {
    title: 'Which methods stop a relay attack',
    headers: ['Method', 'Stops AiTM relay?'],
    rows: [
      ['SMS or voice code', 'No'],
      ['Authenticator push or one-time code', 'No'],
      ['FIDO2 key, passkey, Windows Hello for Business, CBA', 'Yes, they are tied to the real site'],
    ],
  },
  planning: {
    scope: 'Admins first, then high-value users and critical apps.',
    stakeholders: ['Security operations', 'Identity team', 'Finance', 'Executive assistants', 'Service desk'],
    prerequisites: ['Microsoft Entra ID P1 for Conditional Access', 'Passkey or FIDO2 methods enabled in the Authentication methods policy', 'A registration plan, such as Temporary Access Pass'],
    pilot: 'Enforce the phishing-resistant strength on a small admin group in report-only, then on.',
    rollout: ['Clean up the compromised account', 'Enable phishing-resistant methods', 'Run a registration campaign', 'Enforce for admins', 'Extend to finance and executives'],
    rollback: 'Set the authentication strength policy to report-only if a group cannot sign in, and help them register.',
    monitoring: ['Sign-ins by authentication method', 'Users in scope with no phishing-resistant method registered', 'Risky sign-in detections'],
    risks: [
      { risk: 'Users locked out before they register.', mitigation: 'Run registration before enforcement, and keep TAP available.' },
      { risk: 'Attacker keeps access through an added method.', mitigation: 'Review and remove new methods during clean-up.' },
    ],
  },
  successCriteria: ['All admins use a phishing-resistant method.', 'The compromised account has no attacker methods or rules.', 'Finance and executive users are registered and enforced.'],
  sources: [S.msTycoon, S.msAuthStrength],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms the built-in Phishing-resistant MFA authentication strength and which methods it accepts.',
    title: S.msAuthStrength.title,
    url: S.msAuthStrength.url,
  },
};

const maesterTests = {
  isNew: true,
  level: 'advanced',
  addedOn: 'Dec 2026',
  title: 'Test Conditional Access changes automatically before they reach users',
  situation:
    'Contoso changes Conditional Access every few weeks, and twice a change has accidentally removed MFA for a group. The team wants a repeatable test that shows what each policy should do before and after a change.',
  objective: 'Generate tests from the current policies, run them after each change, and catch unexpected results early.',
  simpleSteps: [
    'Start with the built-in **What If** tool in Conditional Access. Pick a user, an app and conditions, and it shows which policies would apply.',
    'To test many cases at once, a community tool by Jasper Baes (Conditional Access Validator) reads your policies and writes Maester tests for you. Read its code first and run it in a test tenant if you can.',
    'Install the Microsoft Graph PowerShell module, then sign in with `Connect-MgGraph` using an account with Policy.Read.All, Directory.Read.All and Application.Read.All.',
    'Run the script. Add `-IncludeReportOnly` if you want report-only policies included. It opens an HTML report with the generated tests.',
    'Copy the tests into a Maester project. Maester checks each one against the Microsoft Graph What-If endpoint.',
    'Run the tests before and after every policy change, and treat any new failure as a stop sign.',
  ],
  investigation: [
    {
      question: 'Does the test result match what the policy is meant to do?',
      check: 'Each test describes a sign-in, for example a user from an untrusted location, and the expected control.',
      interpretation: 'A test that fails after a change means the change did something you did not intend.',
    },
    {
      question: 'Are the tests reading the right policies?',
      check: 'Whether report-only policies were included, and which accounts the tests use.',
      interpretation: 'Tests built only from enabled policies will not cover report-only ones you are about to turn on.',
    },
  ],
  decision: {
    title: 'Which test tool fits',
    headers: ['Need', 'Tool'],
    rows: [
      ['Check one user and one app quickly', 'What If tool in the portal'],
      ['Check many cases after each change', 'Generated Maester tests'],
    ],
  },
  planning: {
    scope: 'All Conditional Access policies, tested before and after every change.',
    stakeholders: ['Identity team', 'Change approvers'],
    prerequisites: ['Microsoft Graph PowerShell', 'Read-only Graph permissions listed above', 'A Maester project'],
    pilot: 'Generate tests for three policies and run them on one change.',
    rollout: ['Generate tests', 'Review and keep the useful ones', 'Run on every change', 'Regenerate after big redesigns'],
    rollback: 'If a test fails after a change, set the changed policy back to its previous settings or report-only.',
    monitoring: ['Test results per change', 'Policies with no test'],
    risks: [
      { risk: 'Running community code with tenant permissions.', mitigation: 'Read the code, use read-only permissions, and prefer a test tenant.' },
      { risk: 'Tests go stale as policies change.', mitigation: 'Regenerate tests after redesigns.' },
    ],
  },
  successCriteria: ['Every policy change has a before and after test run.', 'No change goes live with an unexplained test failure.'],
  sources: [S.baesMaester, S.msWhatIf],
  learnCheck: {
    status: 'caution',
    note: 'Learn documents the What If tool. The Validator and Maester are community tools, so Microsoft does not support them. Use read-only permissions.',
    title: S.msWhatIf.title,
    url: S.msWhatIf.url,
  },
};

const protectCa = {
  isNew: true,
  level: 'intermediate',
  addedOn: 'Dec 2026',
  title: 'Stop anyone quietly weakening Conditional Access: protected actions and clear names',
  situation:
    'At Contoso, several admins can edit Conditional Access. A policy was switched off at night and nobody could say who owned it or why. Attackers who get an admin account often try the same thing.',
  objective: 'Require extra verification before anyone changes Conditional Access, and make every policy easy to identify and own.',
  simpleSteps: [
    'Go to **Conditional Access > Authentication context** and create one (for example "Protected admin changes"). Tick **Publish to apps**, or you cannot pick it later.',
    'Create a Conditional Access policy that targets that authentication context and requires the **Phishing-resistant MFA** strength. Exclude a break-glass account. Set it to **On**: protected actions do not work with a report-only or off policy.',
    'Go to **Roles & admins > Protected actions**, select **Add protected actions**, pick your authentication context, and select the Conditional Access permissions to protect (for example create, update and delete policies).',
    'Test it: open a policy as an admin. Editing stays greyed out until you select **Click here to reauthenticate** and pass the stronger sign-in.',
    'If you ever get stuck in a loop of reauthentication prompts, Learn gives a recovery link: `https://aka.ms/MSALProtectedActions`.',
    'Rename policies with a clear standard, for example a number, the apps, the response, who it applies to and when. "CA01 - All apps: Require MFA for all users" is easy to talk about on the phone.',
    'Encode the owner in the name or keep a separate list, because policies have no owner field.',
    'Keep a few disabled emergency policies with names starting **ENABLE IN EMERGENCY**, so you can switch them on during an outage.',
  ],
  investigation: [
    {
      question: 'Who changed a policy, and when?',
      check: 'Audit logs with Service = Conditional Access.',
      interpretation: 'The Target column shows the policy name, and Initiated by shows who did it.',
    },
    {
      question: 'Was the stronger check applied?',
      check: 'The admin sign-in for that change in the sign-in logs, and the authentication context it used.',
      interpretation: 'If the admin passed the protected action check, they used the stronger method.',
    },
  ],
  decision: {
    title: 'Controls that protect Conditional Access',
    headers: ['Control', 'What it stops'],
    rows: [
      ['Protected actions', 'Changes by someone with a stolen admin session but no strong method'],
      ['Naming standard', 'Confusion about what a policy does'],
      ['Owner list', 'Nobody knowing who to ask'],
    ],
  },
  planning: {
    scope: 'All admins who can change Conditional Access.',
    stakeholders: ['Identity team', 'Security', 'Change approvers'],
    prerequisites: ['Microsoft Entra ID P1', 'Phishing-resistant methods registered for admins', 'Conditional Access Administrator or Security Administrator to add protected actions'],
    pilot: 'Apply protected actions with one test admin first.',
    rollout: ['Create the authentication context', 'Create its policy', 'Link protected actions', 'Rename policies', 'Create emergency policies'],
    rollback: 'Remove the authentication context from protected actions if admins cannot pass it, then fix registration.',
    monitoring: ['Audit log alerts for Conditional Access changes', 'Monthly review of policy names and owners'],
    risks: [
      { risk: 'Admins locked out of editing policies.', mitigation: 'Make sure they register a phishing-resistant method first, and keep break-glass excluded.' },
    ],
  },
  successCriteria: ['Changing a policy requires phishing-resistant MFA.', 'Every policy follows the naming standard and has an owner.'],
  sources: [S.msPlanCa, S.msProtectedActions],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms the steps: a published authentication context, a policy set to On, then Roles & admins > Protected actions. It also recommends a naming standard with an owner and ENABLE IN EMERGENCY policies.',
    title: S.msProtectedActions.title,
    url: S.msProtectedActions.url,
  },
};

const riskyServicePrincipals = {
  isNew: true,
  level: 'advanced',
  addedOn: 'Dec 2026',
  title: 'The managed "Block high-risk service principals" policy would block a payroll integration',
  situation:
    'The Microsoft-managed policy that blocks high-risk service principals is in report-only at Contoso. Its report-only results show it would have blocked the service principal that sends data to the payroll provider.',
  objective: 'Find out whether the payroll app is really compromised, fix it, and only then let the policy switch on.',
  simpleSteps: [
    'Know the scope: this policy covers single-tenant service principals for apps registered in your tenant. It does not cover multitenant apps, managed identities or Microsoft apps.',
    'Open the **service principal sign-in logs** and check the **Report-only** tab for the payroll service principal to see what would be blocked.',
    'Open **ID Protection > Risky workload identities** and read the detections, for example leaked credentials or suspicious sign-ins.',
    'Talk to the app owner. If the risk is real, rotate or remove the credential and check what the app accessed.',
    'Once the risk is dealt with, dismiss it or confirm it as compromised in ID Protection.',
    'Only if the business cannot wait, exclude that one service principal for a short time while it is fixed.',
  ],
  investigation: [
    {
      question: 'Is the risk real?',
      check: 'The risk detection type and the IPs the service principal signed in from.',
      interpretation: 'Sign-ins from IPs that are not your payroll provider or your servers point to a leaked secret.',
    },
    {
      question: 'What would break if the policy turned on today?',
      check: 'Report-only results for each service principal.',
      interpretation: 'Each one listed would lose access, so contact its owner first.',
    },
  ],
  decision: {
    title: 'What to do with a flagged service principal',
    headers: ['Finding', 'Action'],
    rows: [
      ['Leaked secret, unknown IPs', 'Rotate credential, review access, then confirm compromised'],
      ['Known IPs, false alarm', 'Dismiss the risk after checking with the owner'],
      ['Cannot fix in time', 'Short exclusion for that one service principal'],
    ],
  },
  planning: {
    scope: 'Single-tenant service principals registered in the tenant.',
    stakeholders: ['App owners', 'Security operations', 'Identity team'],
    prerequisites: ['Access to service principal sign-in logs', 'Security Reader or Security Operator for risky workload identities'],
    pilot: 'Review every service principal in the report-only results before the switch-on date.',
    rollout: ['Review report-only results', 'Contact owners', 'Fix risky ones', 'Let the policy switch on'],
    rollback: 'Exclude a single service principal or set the policy to report-only while you fix it.',
    monitoring: ['New risky workload identity detections', 'Blocked service principal sign-ins'],
    risks: [{ risk: 'A business integration stops overnight.', mitigation: 'Work with owners before the switch-on date.' }],
  },
  successCriteria: ['No service principal is blocked without its owner knowing.', 'Every risky service principal is fixed or dismissed with a reason.'],
  sources: [S.msManagedPolicies],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms single-tenant scope, report-only review in service principal sign-in logs, and exclusions by service principal or custom security attribute.',
    title: S.msManagedPolicies.title,
    url: S.msManagedPolicies.url,
  },
};

export const CA_LATEST_SCENARIOS = {
  'CA-09': [baselineScopes, managedPolicies, maesterTests, protectCa],
  'CAB-04': [mandatoryMfa],
  'CA-01': [deviceCodeAi],
  'CA-03': [aitm],
  'IDP-04': [riskyServicePrincipals],
};
