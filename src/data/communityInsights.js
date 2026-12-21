// Stage 2: "What experienced admins say".
// Short, plain-English takeaways from well-known Entra practitioners, Microsoft MVPs and
// Australian government guidance. Every takeaway is written in our own words (not copied),
// credits its source with a link, and carries a check against Microsoft Learn.
// learnCheck.status: 'agrees' = Microsoft Learn says the same thing.
//                    'nuance' = Microsoft Learn agrees in part or adds a caution; read the note.

export const INSIGHT_SOURCES = {
  asd: {
    author: 'Australian Signals Directorate (ASD)',
    role: 'Australian Government, Blueprint for Secure Cloud',
    title: 'Blueprint for Secure Cloud: Conditional Access design',
    url: 'https://blueprint.asd.gov.au/design/platform/identity/conditional-access',
    date: 'Living guidance',
  },
  cybercx: {
    author: 'Chris Chambers and Alan Johnstone',
    role: 'CyberCX (Australian security firm)',
    title: 'Revisiting Conditional Access in 2025',
    url: 'https://cybercx.com.au/blog/revisiting-conditional-access-in-2025/',
    date: 'Aug 2025',
  },
  bakkerPim: {
    author: 'Jan Bakker',
    role: 'Microsoft MVP, janbakker.tech',
    title: 'Temporary exclusions for Conditional Access using PIM for Groups',
    url: 'https://janbakker.tech/temporary-exclusions-for-conditional-access-using-pim-for-groups/',
    date: 'Jul 2024',
  },
  bakkerEvilginx: {
    author: 'Jan Bakker',
    role: 'Microsoft MVP, janbakker.tech',
    title: 'Evilginx loves Temporary Access Passes too',
    url: 'https://janbakker.tech/evilginx-loves-temporary-access-passes-too/',
    date: 'Mar 2025',
  },
  bakkerTap: {
    author: 'Jan Bakker',
    role: 'Microsoft MVP, janbakker.tech',
    title: 'Least privilege for Temporary Access Pass creation',
    url: 'https://janbakker.tech/least-privilege-for-temporary-access-pass-creation/',
    date: 'Jan 2026',
  },
  baderMollema: {
    author: 'Fabian Bader and Dirk-jan Mollema',
    role: 'Microsoft MVP (Bader) and Entra security researcher (Mollema)',
    title: 'Finding Entra ID CA Bypasses, the structured way (TROOPERS 2025 talk slides)',
    url: 'https://dirkjanm.io/assets/raw/Finding%20Entra%20ID%20CA%20Bypasses%20-%20the%20structured%20way.pdf',
    date: 'Jun 2025',
  },
  attackDefense: {
    author: 'Sami Lamppu and Thomas Naunheim',
    role: 'Microsoft MVPs, Azure AD Attack and Defense Playbook',
    title: 'Password spray attack and defense',
    url: 'https://github.com/Cloud-Architekt/AzureAD-Attack-Defense/blob/main/PasswordSpray.md',
    date: 'Updated Dec 2024',
  },
  appel: {
    author: 'Jeffrey Appel',
    role: 'Microsoft MVP, jeffreyappel.nl',
    title: 'AiTM and MFA phishing attacks in combination with new Microsoft protections',
    url: 'https://jeffreyappel.nl/aitm-mfa-phishing-attacks-in-combination-with-new-microsoft-protections-2023-edt/',
    date: 'Sep 2025, updated 2026',
  },
  perTorben: {
    author: 'Per Torben, with host Merill Fernando',
    role: 'Microsoft MVP, on the Entra.Chat podcast',
    title: 'How to Design Bullet-Proof Conditional Access Policies in Microsoft Entra ID',
    url: 'https://pocketcasts.com/podcast/entrachat/851c30d0-dfda-013d-2f17-0ec230deef05/how-to-design-bullet-proof-conditional-access-policies-in-microsoft-entra-id/1797c00c-fcb6-4867-9131-d647b74cf033',
    date: 'Podcast episode',
  },
};

const LEARN = {
  emergency: { title: 'Manage emergency access accounts', url: 'https://learn.microsoft.com/entra/identity/role-based-access-control/security-emergency-access' },
  plan: { title: 'Plan a Conditional Access deployment', url: 'https://learn.microsoft.com/entra/identity/conditional-access/plan-conditional-access' },
  exclusionReviews: { title: 'Use access reviews to manage users excluded from Conditional Access', url: 'https://learn.microsoft.com/entra/id-governance/conditional-access-exclusion' },
  mfaAll: { title: 'Require MFA for all users', url: 'https://learn.microsoft.com/entra/identity/conditional-access/policy-all-users-mfa-strength' },
  network: { title: 'Conditional Access: Network assignment', url: 'https://learn.microsoft.com/entra/identity/conditional-access/concept-assignment-network' },
  authFlows: { title: 'Block authentication flows with Conditional Access', url: 'https://learn.microsoft.com/entra/identity/conditional-access/policy-block-authentication-flows' },
  insights: { title: 'Conditional Access insights and reporting', url: 'https://learn.microsoft.com/entra/identity/conditional-access/howto-conditional-access-insights-reporting' },
  strengths: { title: 'Conditional Access authentication strengths', url: 'https://learn.microsoft.com/entra/identity/authentication/concept-authentication-strengths' },
  tap: { title: 'Configure Temporary Access Pass', url: 'https://learn.microsoft.com/entra/identity/authentication/howto-authentication-temporary-access-pass' },
  deviceReg: { title: 'Require MFA for device registration', url: 'https://learn.microsoft.com/entra/identity/conditional-access/policy-all-users-device-registration' },
  smartLockout: { title: 'Protect accounts with smart lockout', url: 'https://learn.microsoft.com/entra/identity/authentication/howto-password-smart-lockout' },
  legacy: { title: 'Block legacy authentication', url: 'https://learn.microsoft.com/entra/identity/conditional-access/policy-block-legacy-authentication' },
  external: { title: 'Authentication and Conditional Access for B2B users', url: 'https://learn.microsoft.com/entra/external-id/authentication-conditional-access' },
  phishAdmins: { title: 'Require phishing-resistant MFA for administrators', url: 'https://learn.microsoft.com/entra/identity/conditional-access/policy-admin-phish-resistant-mfa' },
  tokenProtection: { title: 'Token Protection in Conditional Access', url: 'https://learn.microsoft.com/entra/identity/conditional-access/concept-token-protection' },
  riskPolicies: { title: 'Configure and enable risk policies', url: 'https://learn.microsoft.com/entra/id-protection/howto-identity-protection-configure-risk-policies' },
  riskRemediation: { title: 'Risk-based access policies: Require risk remediation', url: 'https://learn.microsoft.com/entra/id-protection/concept-identity-protection-policies' },
  idpPlan: { title: 'Plan an ID Protection deployment', url: 'https://learn.microsoft.com/entra/id-protection/how-to-deploy-identity-protection' },
  sessions: { title: 'Reauthentication prompts and session lifetime', url: 'https://learn.microsoft.com/entra/identity/authentication/concepts-azure-multi-factor-authentication-prompts-session-lifetime' },
  securityInfo: { title: 'Protect security info registration', url: 'https://learn.microsoft.com/entra/identity/conditional-access/policy-all-users-security-info-registration' },
};

const INSIGHTS = [
  {
    source: 'perTorben',
    appliesTo: ['CAB-00', 'PIM-03'],
    takeaway:
      'Keep two emergency ("break glass") accounts and protect them with a FIDO2 security key, not a phone. Then actually sign in with them on a schedule. An emergency account you have never tested may fail on the one day you need it.',
    tryThis: 'Put a calendar reminder every 3 months to sign in with each emergency account and check that an alert fired.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn says the same: at least two cloud-only accounts, a phishing-resistant method such as FIDO2, excluded from policies that block or restrict sign-in, and tested at least every 90 days.',
      ...LEARN.emergency,
    },
  },
  {
    source: 'asd',
    appliesTo: ['CAB-00', 'CA-09'],
    takeaway:
      'Give every policy one job and a name that says who it is for, whether it blocks or grants, and what it does. ASD uses names like "USR - B - Block legacy auth" or "ADM - S - Admin session limit". When something breaks, a clear name tells you which policy to open.',
    tryThis: 'Rename your policies to a pattern like Who - Block/Grant/Session - What before you add any new ones.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn recommends a naming standard that includes a sequence number, the apps, the response, who it applies to and when, so admins can refer to "policy CA01" on a call.',
      ...LEARN.plan,
    },
  },
  {
    source: 'asd',
    appliesTo: ['CAB-00', 'CA-09'],
    takeaway:
      'Build a couple of backup policies now, leave them turned off, and only switch them on during an outage (for example, if MFA itself is down). Writing them on a calm day is much safer than writing them in a panic.',
    tryThis: 'Create one disabled policy named "EM01 - ENABLE IN EMERGENCY - MFA outage" and write down when to use it.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn describes the same idea: disabled contingency policies whose names start with ENABLE IN EMERGENCY and a number showing the order to switch them on.',
      ...LEARN.plan,
    },
  },
  {
    source: 'bakkerPim',
    appliesTo: ['CAB-00', 'CAB-01', 'PIM-02', 'CA-09'],
    takeaway:
      'Exclusions are the most common way policies quietly stop protecting people. Jan Bakker puts excluded users in a group that people can only join for a short time through PIM for Groups, with a reason and an approval, so the exclusion removes itself.',
    tryThis: 'List every user and group excluded from your MFA policy. For each one, write down why and when it should end.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn says to use exclusions sparingly, only for trusted users, and add them back as soon as possible. It also suggests access reviews to check who is still excluded.',
      ...LEARN.exclusionReviews,
    },
  },
  {
    source: 'cybercx',
    appliesTo: ['CAB-01', 'CA-09'],
    takeaway:
      'CyberCX often finds tenants with too many overlapping policies that nobody fully understands. A simple, broad "MFA for everyone, every app" policy with very few exclusions protects more people than ten narrow ones.',
    tryThis: 'Check that your MFA policy targets All users and All resources, with only emergency accounts excluded.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn\'s "Require MFA for all users" template targets All users and All resources and excludes emergency access accounts.',
      ...LEARN.mfaAll,
    },
  },
  {
    source: 'cybercx',
    appliesTo: ['CAB-01', 'CAB-14'],
    takeaway:
      'Skipping MFA when someone is "in the office" is a common gap. An attacker on the office network, or on a guest Wi-Fi that shares the same internet address, also skips MFA. CyberCX recommends asking for MFA everywhere.',
    tryThis: 'Look for policies that exclude "All trusted locations" from MFA and ask whether that exception is still needed.',
    learnCheck: {
      status: 'nuance',
      note: 'Learn still shows "exclude trusted locations" as an option some organisations choose, so it is allowed, not banned. Learn does say the old "MFA trusted IPs" setting is not recommended. Named locations are still useful, because they help ID Protection cut false alarms.',
      ...LEARN.network,
    },
  },
  {
    source: 'cybercx',
    appliesTo: ['CAB-10', 'CA-01'],
    takeaway:
      'Attackers look for the doors nobody thought about: Linux or "unknown" device types, and device code sign-in (where a person types a code into a real Microsoft page for someone else). CyberCX recommends blocking device types you do not support and blocking device code flow.',
    tryThis: 'Filter your sign-in logs for Authentication protocol = Device code flow to see who really uses it before you block it.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn recommends getting as close as possible to blocking device code flow everywhere, starting in report-only. If devices like Teams Rooms need it, exclude only those accounts and the Device Registration Service.',
      ...LEARN.authFlows,
    },
  },
  {
    source: 'cybercx',
    appliesTo: ['CAB-00', 'CA-09'],
    takeaway:
      'Policies drift. CyberCX suggests watching two simple numbers over time: what share of sign-ins are covered by a policy, and what share actually used MFA. If either drops, something changed.',
    tryThis: 'Open the Conditional Access insights workbook once a month and note the "not applied" count.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn\'s insights and reporting workbook shows how many sign-ins each policy affected and which ones no policy applied to.',
      ...LEARN.insights,
    },
  },
  {
    source: 'baderMollema',
    appliesTo: ['CAB-00', 'CAB-01', 'CA-09'],
    takeaway:
      'In their research into Conditional Access bypasses, Bader and Mollema found that exclusions and narrow app targeting create gaps attackers can use. Target All resources, keep exclusions to a minimum, and wait a few minutes after a change before testing.',
    tryThis: 'Search sign-in logs for sign-ins where a policy reported Failure but the sign-in still succeeded, and find out why.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn\'s policy templates target All resources and tell you to test your exclusions, because other policies can still apply to excluded users.',
      ...LEARN.plan,
    },
  },
  {
    source: 'baderMollema',
    appliesTo: ['CAB-15'],
    takeaway:
      'Joining or registering a device is its own door, separate from opening apps. If nothing asks for MFA at that door, someone with only a password may be able to add a device and then look "trusted".',
    tryThis: 'Check that a policy targets the user action "Register or join devices" with MFA or an authentication strength.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn has a template for the "Register or join devices" user action. It warns you to set the device setting "Require MFA to register or join devices" to No, or the policy is not enforced properly.',
      ...LEARN.deviceReg,
    },
  },
  {
    source: 'bakkerEvilginx',
    appliesTo: ['CAB-05', 'AUTH-02'],
    takeaway:
      'A Temporary Access Pass (TAP) is a code, so it can be phished like a password. Jan Bakker showed a fake proxy login page capturing a TAP. Limit where and how people can use a TAP to register methods, keep it short-lived, and delete unused ones.',
    tryThis: 'Set TAPs to one-time use and a short lifetime, and require a trusted location or device for registering security info.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn\'s strength table counts a TAP as ordinary MFA, not phishing-resistant. Microsoft\'s Zero Trust guidance recommends one-time use TAPs, and Learn shows a registration policy limited by location and authentication strength.',
      ...LEARN.strengths,
    },
  },
  {
    source: 'bakkerTap',
    appliesTo: ['AUTH-02', 'PIM-01'],
    takeaway:
      'Whoever can create a TAP can effectively sign in as that user, so treat those roles as very powerful. Jan Bakker suggests making them PIM eligible and scoping them to an administrative unit so helpdesk staff only reach the people they support.',
    tryThis: 'List who holds Authentication Administrator and Privileged Authentication Administrator, and make those assignments eligible in PIM.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn confirms Authentication Administrators can create a TAP for members, and Privileged Authentication Administrators for admins as well. Microsoft\'s education guide shows scoping Authentication Administrator to an administrative unit.',
      ...LEARN.tap,
    },
  },
  {
    source: 'attackDefense',
    appliesTo: ['CAB-06', 'AUTH-03'],
    takeaway:
      'Password spray (trying one common password against many accounts) mostly works through old sign-in methods that cannot do MFA. Block legacy authentication, starting in report-only to find what still uses it, and let smart lockout slow the guessing down.',
    tryThis: 'Filter sign-in logs by Client app for legacy clients (like IMAP or SMTP) over the last 30 days before turning the block on.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn\'s legacy auth template starts in report-only. Smart lockout is always on: by default it locks after 10 failed tries for one minute at first, and locked sign-ins show error 50053.',
      ...LEARN.smartLockout,
    },
  },
  {
    source: 'attackDefense',
    appliesTo: ['CAB-07', 'EXT-02'],
    takeaway:
      'Your own policies protect sign-ins to your tenant. When your staff sign in to a partner\'s tenant as guests, the partner\'s policies apply, not yours. Do not assume your MFA rules follow your people everywhere.',
    tryThis: 'Decide in Cross-tenant access settings whether you trust MFA done in a partner\'s tenant, instead of leaving it at the default.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn explains that for B2B guests the resource tenant\'s Conditional Access policies are evaluated, and inbound trust settings decide whether MFA done in the home tenant is accepted.',
      ...LEARN.external,
    },
  },
  {
    source: 'appel',
    appliesTo: ['CAB-02', 'CAB-16', 'CA-03'],
    takeaway:
      'Phishing kits now relay the real MFA prompt and steal the session, so normal MFA can be beaten. Jeffrey Appel recommends phishing-resistant methods (passkeys, Windows Hello, certificates) and removing weaker fallbacks, otherwise the attacker just picks the weaker option.',
    tryThis: 'Start with admins: require the Phishing-resistant MFA strength, after each admin has registered a passkey or key.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn\'s phishing-resistant strength only allows Windows Hello or platform credentials, FIDO2 keys and multifactor certificates. Learn warns to register methods first or you can lock yourself out.',
      ...LEARN.phishAdmins,
    },
  },
  {
    source: 'appel',
    appliesTo: ['CAB-08', 'CAB-09', 'CA-04'],
    takeaway:
      'Requiring a compliant (managed) device means a stolen password, or even a relayed MFA prompt, is not enough on its own, because the attacker\'s machine is not enrolled. Be careful with "compliant OR MFA": the MFA option lets a phished user through.',
    tryThis: 'For sensitive apps, require a compliant device on its own rather than as an either-or with MFA.',
    learnCheck: {
      status: 'nuance',
      note: 'Learn supports device-based policies and says token protection is extra defence that works only on some platforms and apps, so it should be paired with blocking unknown platforms and requiring compliance. Learn does not call compliance a complete fix by itself.',
      ...LEARN.tokenProtection,
    },
  },
  {
    source: 'appel',
    appliesTo: ['CAB-12', 'IDP-06'],
    takeaway:
      '"MFA passed" does not prove the real user signed in. In a relay (AiTM) attack the victim completes MFA for the attacker. During an investigation, also check for any new MFA method that was added around the time of the risky sign-in.',
    tryThis: 'In the audit log, filter Activity for "User registered security info" for the user, around the time of the alert.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn lists token-based detections such as anomalous token, where remediation revokes the user\'s sessions instead of relying only on an MFA prompt.',
      ...LEARN.riskRemediation,
    },
  },
  {
    source: 'cybercx',
    appliesTo: ['CAB-12', 'CAB-13', 'IDP-03', 'IDP-06'],
    takeaway:
      'Many tenants pay for risk signals and never use them. CyberCX recommends switching on risk-based policies, and ID Protection works better when your office and VPN internet addresses are listed as known locations.',
    tryThis: 'Add your office and VPN public IP ranges as a named location marked trusted.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn says sign-ins from trusted or known named locations improve the accuracy of ID Protection and reduce some false positives.',
      ...LEARN.idpPlan,
    },
  },
  {
    source: 'asd',
    appliesTo: ['CAB-12', 'CAB-13'],
    takeaway:
      'ASD\'s blueprint blocks high-risk sign-ins and high-risk users outright, and asks for strong MFA at low and medium risk. That is a strict, government-grade choice.',
    tryThis: 'Decide which approach you want for High risk (block or let the user fix it) and write the reason in the policy description.',
    learnCheck: {
      status: 'nuance',
      note: 'Microsoft takes a softer default: blocking can stop real users, so it recommends MFA for medium or high sign-in risk and "Require risk remediation" for high user risk, so users can fix it themselves. Both are valid; pick one on purpose.',
      ...LEARN.riskPolicies,
    },
  },
  {
    source: 'asd',
    appliesTo: ['CAB-11', 'CA-05'],
    takeaway:
      'ASD limits how long a session lasts before people sign in again: about 4 hours for admins and 12 hours for everyone else. Shorter admin sessions limit how long a stolen admin session stays useful.',
    tryThis: 'Add a sign-in frequency session control for admin roles first, then decide on users.',
    learnCheck: {
      status: 'nuance',
      note: 'Learn gives no fixed hours. It suggests sign-in frequency for sensitive apps and unmanaged devices, and warns that too many prompts hurt productivity and teach users to approve prompts without thinking.',
      ...LEARN.sessions,
    },
  },
  {
    source: 'perTorben',
    appliesTo: ['CAB-14'],
    takeaway:
      'Treat country blocking like a firewall: allow the countries you work in and block the rest. For staff who travel, Per Torben suggests a time-limited access package that adds them to an exception group, instead of editing the policy each trip.',
    tryThis: 'Build an "Allowed countries" named location and a travel exception group that people request with an end date.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn suggests a list of allowed countries with a block for everything else, excluding emergency accounts, and an exception group for travellers that you review regularly.',
      ...LEARN.exclusionReviews,
    },
  },
  {
    source: 'asd',
    appliesTo: ['CAB-05'],
    takeaway:
      'ASD asks for strong MFA when people register their security info, and allows a TAP so brand new staff can get started. Registration is the moment an attacker most wants to add their own method.',
    tryThis: 'Target the user action "Register security information" with an authentication strength that includes TAP.',
    learnCheck: {
      status: 'agrees',
      note: 'Learn\'s template targets "Register security information" with an authentication strength and has admins issue TAPs to new users so they can meet it.',
      ...LEARN.securityInfo,
    },
  },
];

export const INSIGHTS_BY_WORKFLOW = INSIGHTS.reduce((map, insight) => {
  const src = INSIGHT_SOURCES[insight.source];
  for (const id of insight.appliesTo) {
    (map[id] ||= []).push({ ...insight, src });
  }
  return map;
}, {});

export const ALL_INSIGHTS = INSIGHTS;
