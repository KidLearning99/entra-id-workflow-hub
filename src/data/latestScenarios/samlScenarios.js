import { SCENARIO_SOURCES as S } from './sources.js';

// SAML single sign-on troubleshooting scenarios (researched Dec 2026).
// Plain English, step by step. Facts checked against Microsoft Learn.

const samlToolkit =
  'Your two best tools: the **Test single sign-on** page on the app (Enterprise apps > the app > Single sign-on > Test), and the **My Apps Secure Sign-in Extension** for Edge or Chrome, which captures the SAML request and response for you. A browser add-on such as SAML-tracer does the same job.';

const replyUrl = {
  isNew: true,
  level: 'simple',
  addedOn: 'Dec 2026',
  title: 'SAML error AADSTS50011 after the vendor moved the app to a new web address',
  situation:
    'Fabrikam HR, a SaaS app Contoso signs in to with SAML, moved to a new domain over the weekend. On Monday every user sees **AADSTS50011: The reply URL does not match** on the Microsoft sign-in page.',
  objective: 'Find the exact address the app now asks Microsoft to send users back to, and add it as the Reply URL, without breaking anything else.',
  simpleSteps: [
    samlToolkit,
    'Know the error: the app sends a SAML request containing an `AssertionConsumerServiceURL` (the ACS URL). Microsoft only sends the user back to an address that is in the app\'s **Reply URL** list. If they differ, you get AADSTS50011.',
    'Read the address in the error itself. The URL shown in the AADSTS50011 message is the ACS URL the app sent.',
    'Open **Entra ID > Enterprise apps > Fabrikam HR > Single sign-on > Basic SAML Configuration** and look at **Reply URL (Assertion Consumer Service URL)**.',
    'Add the new address exactly: same `https`, same capital letters, same path, and the same trailing slash or none. If the app sits behind a reverse proxy, use the outside address users see.',
    'Remove old or default reply URLs you no longer use, such as a leftover `https://127.0.0.1:444/...` address.',
    'Select **Test** and sign in as a normal user. If it still fails, paste the error into **Get resolution guidance** on the Test page.',
  ],
  investigation: [
    {
      question: 'Is it a reply URL problem or something else?',
      check: 'The error code on the Microsoft sign-in page.',
      interpretation: 'AADSTS50011 is always the reply URL. AADSTS700016 is the Identifier (Entity ID). AADSTS750054 means no SAML request arrived at all.',
    },
    {
      question: 'What address did the app send?',
      check: 'The URL in the error message, or the `AssertionConsumerServiceURL` in the captured SAML request.',
      interpretation: 'That exact string must be in the Reply URL list.',
    },
    {
      question: 'Did anything else change in the move?',
      check: 'Ask the vendor for their new SAML settings: Identifier, Reply URL, and Sign on URL.',
      interpretation: 'A domain move often changes the Identifier too, which causes AADSTS700016 next.',
    },
  ],
  decision: {
    title: 'Common Microsoft-side SAML errors',
    headers: ['Error', 'What it means', 'Where to fix'],
    rows: [
      ['AADSTS50011', 'Reply URL in the request is not in the list', 'Basic SAML Configuration > Reply URL'],
      ['AADSTS700016', 'Issuer in the request does not match any app Identifier', 'Basic SAML Configuration > Identifier (Entity ID)'],
      ['AADSTS750054', 'No SAML request was sent', 'App side: it must send an AuthnRequest with SAMLRequest'],
      ['AADSTS50105', 'User is not assigned to the app', 'Users and groups on the app'],
    ],
  },
  planning: {
    scope: 'One SAML enterprise app whose web address changed.',
    stakeholders: ['App owner', 'Vendor support', 'Identity team', 'Service desk'],
    prerequisites: ['Cloud Application Administrator or Application Administrator, or owner of the app', 'The vendor\'s new SAML values'],
    pilot: 'Add the new Reply URL and test with one normal user on the Test page.',
    rollout: ['Get new values from the vendor', 'Add the Reply URL', 'Test with a normal user', 'Tell users it is fixed', 'Remove the old URL after the vendor confirms'],
    rollback: 'Keep the old Reply URL in the list until the vendor confirms the old address is gone.',
    monitoring: ['Sign-in logs for this app with error code 50011', 'Service desk tickets for the app'],
    risks: [{ risk: 'A small difference such as a trailing slash still fails.', mitigation: 'Copy the address straight from the error or the SAML request.' }],
  },
  successCriteria: ['Users sign in to the app with no AADSTS50011 error.', 'The Reply URL list holds only addresses still in use.'],
  sources: [S.ms50011, S.msDebugSaml, S.workosSaml],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms AADSTS50011 means the ACS URL in the SAML request is not in the Reply URL list, and documents the Test page and resolution guidance.',
    title: S.ms50011.title,
    url: S.ms50011.url,
  },
};

const notAssigned = {
  isNew: true,
  level: 'simple',
  addedOn: 'Dec 2026',
  title: 'SAML app works for the admin who set it up, but users get AADSTS50105',
  situation:
    'A Contoso admin set up SAML for a new app and tested it successfully. The next morning, staff see **AADSTS50105: The signed in user is not assigned to a role for the application**, even though they are in the "App-Users" group, which sits inside the group that is assigned.',
  objective: 'Give the right people access, and understand why the admin\'s test passed.',
  simpleSteps: [
    'Know why the test passed: the assignment check does not apply to Global Administrators, so an admin test proves nothing about normal users. Always test with an affected user.',
    'Open the app\'s **Properties** and look at **Assignment required?**. If it is Yes, only assigned users and groups can sign in.',
    'Open **Users and groups**. Access counts only if the user is assigned directly, or is a **direct** member of an assigned group. Members of a group nested inside the assigned group do not count.',
    'Assign the "App-Users" group itself (or the users directly). Pick the right app role, or **Default Access** if the app has no named roles.',
    'Group-based assignment needs a Microsoft Entra ID P1 or P2 licence.',
    'Only set **Assignment required?** to No if everyone in the tenant should have the app. Conditional Access still applies either way.',
    'Test again as one of the affected users.',
  ],
  investigation: [
    {
      question: 'Is assignment required on this app?',
      check: 'Enterprise apps > the app > Properties > Assignment required?',
      interpretation: 'If No, AADSTS50105 should not appear, so recheck you are looking at the right app.',
    },
    {
      question: 'How is the user connected to the app?',
      check: 'The user\'s group memberships compared with the groups listed in Users and groups.',
      interpretation: 'A nested group does not count. The user must be in the assigned group directly.',
    },
    {
      question: 'Was the earlier success a real test?',
      check: 'Which account ran the Test single sign-on.',
      interpretation: 'If a Global Administrator ran it, repeat the test with a normal user.',
    },
  ],
  decision: {
    title: 'Choose how to give access',
    headers: ['Situation', 'Do this'],
    rows: [
      ['Only some staff should use the app', 'Keep assignment required, assign the group they are directly in'],
      ['Everyone should use the app', 'Set Assignment required to No'],
      ['Access depends on nested groups', 'Assign the inner group, or flatten the groups'],
    ],
  },
  planning: {
    scope: 'User access to one SAML enterprise app.',
    stakeholders: ['App owner', 'Identity team', 'Service desk'],
    prerequisites: ['Cloud Application Administrator, Application Administrator, or app owner', 'Microsoft Entra ID P1 for group assignment'],
    pilot: 'Assign the group and test with two affected users.',
    rollout: ['Confirm who should have access', 'Assign the right groups', 'Test with a normal user', 'Close the tickets'],
    rollback: 'Remove the group assignment if the wrong people got access.',
    monitoring: ['Sign-in logs for the app with error code 50105'],
    risks: [{ risk: 'Turning off assignment gives the app to everyone.', mitigation: 'Only do it when that matches the access policy.' }],
  },
  successCriteria: ['Intended users sign in with no AADSTS50105.', 'Tests are run with a normal user, not a Global Administrator.'],
  sources: [S.ms50105, S.workosSaml],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms the assignment check, that nested group membership is not reliable, Default Access, the P1 requirement for group assignment, and that Global Administrators skip the check.',
    title: S.ms50105.title,
    url: S.ms50105.url,
  },
};

const certRollover = {
  isNew: true,
  level: 'intermediate',
  addedOn: 'Dec 2026',
  title: 'The SAML signing certificate expires Friday: roll it over with no outage',
  situation:
    'Contoso received an email from Microsoft saying the SAML signing certificate for the expenses app expires in 7 days. The 60-day and 30-day emails went to an admin who has left. If nothing is done, sign-in may stop.',
  objective: 'Replace the certificate on both sides in a planned window, and make sure next time the right people get the warnings.',
  simpleSteps: [
    'Know the basics: Microsoft creates a SAML signing certificate that lasts 3 years by default, and emails warnings 60, 30 and 7 days before it expires.',
    'Open **Enterprise apps > the app > Single sign-on > SAML Certificates > Edit** and add a **New certificate**. Save it, but do **not** make it active yet.',
    'Download the new certificate or the **Federation Metadata XML** in the format the app\'s setup guide asks for.',
    'Agree a time with the app owner or vendor. At that time, upload the new certificate to the app.',
    'Back in Entra, select the **...** next to the new certificate and choose **Make certificate active**. The old one becomes inactive.',
    'Test sign-in as a normal user straight away. If it fails, make the old certificate active again while you check the app side.',
    'Fix the warnings: add up to five notification email addresses on the certificate, ideally a monitored team mailbox or distribution list. Emails come from `aadnotification@microsoft.com`.',
  ],
  investigation: [
    {
      question: 'Does the app check expiry dates?',
      check: 'Ask the vendor, or read the app\'s SAML setup guide.',
      interpretation: 'Some apps keep accepting an expired certificate. Learn warns that if an expired certificate and a valid inactive one both exist, Entra switches to the valid one by itself, which can break such an app at a time you did not choose.',
    },
    {
      question: 'Can the app pick up certificates by itself?',
      check: 'Whether the app reads the federation metadata URL on a schedule.',
      interpretation: 'If it does, it can learn the new certificate before you activate it, which makes rollover much safer.',
    },
    {
      question: 'Which other apps expire soon?',
      check: 'Learn has PowerShell samples that export apps with expiring certificates and their owners to a CSV.',
      interpretation: 'Plan rollovers for the next 90 days in one go.',
    },
  ],
  decision: {
    title: 'Rollover timing',
    headers: ['App behaviour', 'When to create the new certificate'],
    rows: [
      ['Reads federation metadata automatically', 'Any time before expiry, then activate'],
      ['Needs a manual upload', 'Create, upload and activate in one planned window'],
      ['Does not check expiry', 'Create the new certificate only in your maintenance window'],
    ],
  },
  planning: {
    scope: 'The signing certificate of one SAML app, plus notification settings.',
    stakeholders: ['App owner', 'Vendor', 'Identity team', 'Service desk'],
    prerequisites: ['Application Administrator, Cloud Application Administrator or app owner', 'Admin access to the app\'s SAML settings', 'An agreed maintenance window'],
    pilot: 'Test the new certificate with one user right after activation.',
    rollout: ['Create the new certificate as inactive', 'Download it', 'Upload it to the app', 'Activate it in Entra', 'Test', 'Update notification emails'],
    rollback: 'Make the previous certificate active again if sign-in fails, then fix the app side.',
    monitoring: ['Certificate expiry dates for all SAML apps', 'Sign-in failures for the app after the change'],
    risks: [
      { risk: 'Warning emails go to someone who has left.', mitigation: 'Use a team mailbox or distribution list for notifications.' },
      { risk: 'App breaks when Entra switches certificate on its own.', mitigation: 'Do not leave an inactive valid certificate sitting next to an expired one.' },
    ],
  },
  successCriteria: ['Users sign in after the rollover with no gap.', 'Notification emails go to a monitored team address.', 'Every SAML app has a known expiry date and owner.'],
  sources: [S.msSamlCerts, S.msSamlCertFaq, S.workosSaml],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms the 3-year default, warnings at 60, 30 and 7 days, up to five notification addresses, and the new-inactive-then-activate rollover.',
    title: S.msSamlCerts.title,
    url: S.msSamlCerts.url,
  },
};

const nameId = {
  isNew: true,
  level: 'intermediate',
  addedOn: 'Dec 2026',
  title: 'Microsoft sign-in works, but the SAML app says "user not found" or creates a duplicate user',
  situation:
    'Users get past the Microsoft sign-in page for a project tool, then the tool shows "user not found". A few users who changed their surname now have two accounts in the tool.',
  objective: 'See exactly what Entra sends in the SAML response, then match the user identifier and claims to what the app expects.',
  simpleSteps: [
    'Know where the problem is: if Microsoft sign-in finishes and the **app** shows the error, Entra issued a token but the app did not accept it.',
    samlToolkit,
    'On the Test page, select **Download the SAML response**, or capture it with the extension. Look at the **NameID** value and format, the claims (attributes), and the signing certificate.',
    'Ask the vendor what the app expects to identify users, for example email address or employee ID, and in which NameID format.',
    'In **Single sign-on > Attributes & Claims**, set **Unique User Identifier (Name ID)** to the matching source, for example `user.mail` or `user.employeeid`, and change the NameID format if needed.',
    'Prefer an attribute that does not change when someone changes their name. A changing value is what creates duplicate users in apps that create accounts at first sign-in.',
    'Add any missing claims the app needs, such as a role, under **Add new claim**.',
    'If the app still rejects the response, check the signing options (sign the response, the assertion, or both) and only use SHA-1 if the vendor insists.',
  ],
  investigation: [
    {
      question: 'Is the error on the Microsoft page or the app page?',
      check: 'Where the error appears and whether it has an AADSTS code.',
      interpretation: 'An AADSTS code means Entra refused. An app error after sign-in means the app refused the SAML response.',
    },
    {
      question: 'What does the response contain?',
      check: 'The NameID and claims in the downloaded SAML response.',
      interpretation: 'If the NameID is a UPN and the app stores email addresses, they will not match for some users.',
    },
    {
      question: 'Was the user created in the app?',
      check: 'If the app uses SCIM provisioning, check the provisioning logs for the user.',
      interpretation: 'If the user was never provisioned, the app cannot find them, whatever the SAML response says.',
    },
  ],
  decision: {
    title: 'Common app-side causes',
    headers: ['What you see', 'Likely cause', 'Fix'],
    rows: [
      ['User not found', 'NameID value or format does not match', 'Change the Unique User Identifier'],
      ['Duplicate users after a name change', 'Identifier based on a name that changed', 'Use a stable attribute'],
      ['Missing role or permissions in the app', 'Claim not sent', 'Add the claim'],
      ['Signature not valid', 'App expects another signing option', 'Change signing option, check certificate'],
    ],
  },
  planning: {
    scope: 'Claims and user identifier for one SAML enterprise app.',
    stakeholders: ['App owner', 'Vendor', 'Identity team'],
    prerequisites: ['Cloud Application Administrator or app owner', 'The vendor\'s expected NameID and claims'],
    pilot: 'Change the identifier and test with two affected users.',
    rollout: ['Capture the SAML response', 'Agree the identifier with the vendor', 'Update claims', 'Test', 'Merge duplicate users in the app'],
    rollback: 'Set the Unique User Identifier back to its previous value.',
    monitoring: ['App error reports', 'New duplicate accounts in the app'],
    risks: [{ risk: 'Changing the identifier makes existing users look new to the app.', mitigation: 'Agree a migration with the vendor before changing it.' }],
  },
  successCriteria: ['Users reach the app with no "user not found".', 'No new duplicate accounts after name changes.'],
  sources: [S.msSamlAppError, S.msDebugSaml, S.workosSaml],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms the steps to capture the SAML response, change the User Identifier and NameID format, add attributes, and change the signing option.',
    title: S.msSamlAppError.title,
    url: S.msSamlAppError.url,
  },
};

export const SAML_LATEST_SCENARIOS = {
  'APP-03': [replyUrl, notAssigned, nameId],
  'APP-09': [certRollover],
};
