import { SCENARIO_SOURCES as S } from './sources.js';

// Everyday Entra management scenarios across users, auth methods, groups,
// devices, guests, PIM and hybrid sync (researched Dec 2026).
// Plain English, step by step. Facts checked against Microsoft Learn.

const urgentLeaver = {
  isNew: true,
  level: 'simple',
  addedOn: 'Dec 2026',
  title: 'A manager says a staff member was let go today: cut their access now',
  situation:
    'Contoso HR rings at 4pm: an employee was dismissed and is still at their desk with a laptop. The account is synced from on-premises Active Directory.',
  objective: 'Stop new sign-ins straight away, end existing sessions, and protect company data on their devices.',
  simpleSteps: [
    'Synced account: disable it in on-premises AD first (`Disable-ADAccount`), because a change made only in Entra would be overwritten by the next sync.',
    'Reset the AD password twice. Microsoft suggests twice to reduce pass-the-hash risk if replication is slow.',
    'In Entra, open **Users > All users >** the user, select **Edit** under Account status, clear **Account enabled**, and save. This blocks new sign-ins without waiting for sync.',
    'On the user Overview page select **Revoke sessions**. This stops new tokens being issued.',
    'Know the gap: an app that already has an access token keeps working until that token expires. Apps that support Continuous Access Evaluation (CAE) can cut off sooner.',
    'Retire or wipe their Intune-managed devices, or do a selective wipe of company data in managed apps on personal phones. The device must be online for this to happen.',
    'Disable their registered devices in Entra too, then hand over mailbox and OneDrive access to the manager as your leaver process says.',
  ],
  investigation: [
    {
      question: 'Is the account cloud-only or synced?',
      check: 'User properties: **On-premises sync enabled**.',
      interpretation: 'If it is synced, the source of truth is AD. Change it there first, then in Entra.',
    },
    {
      question: 'Did they still get in after you acted?',
      check: 'Sign-in logs for the user after the time you disabled the account.',
      interpretation: 'A failed sign-in with "account disabled" is good. Successful app access after that is usually an existing token running out its life.',
    },
  ],
  decision: {
    title: 'Who can do each step',
    headers: ['Step', 'Least role needed'],
    rows: [
      ['Disable a normal user', 'User Administrator'],
      ['Disable an admin account', 'Privileged Authentication Administrator'],
      ['Disable devices', 'Cloud Device Administrator'],
    ],
  },
  planning: {
    scope: 'One urgent leaver, synced or cloud-only.',
    stakeholders: ['HR', 'The leaver\'s manager', 'Service desk', 'Endpoint team'],
    prerequisites: ['The right admin roles above', 'Access to on-premises AD for synced users', 'Intune access for device wipe'],
    pilot: 'Run through the checklist once with a test account so the service desk knows it.',
    rollout: ['Disable in AD', 'Reset password twice', 'Disable in Entra', 'Revoke sessions', 'Wipe or retire devices', 'Hand over data'],
    rollback: 'Re-enable the account if HR made a mistake. Revoked sessions just mean the user signs in again.',
    monitoring: ['Sign-ins by the user after the cut-off time', 'Device wipe status in Intune'],
    risks: [
      { risk: 'Sync turns the account back on.', mitigation: 'Disable it in AD first for synced users.' },
      { risk: 'Data stays on an offline laptop.', mitigation: 'Collect the device, because a wipe needs it online.' },
    ],
  },
  successCriteria: ['No new sign-ins after the cut-off time.', 'Company data removed from their devices.', 'Manager has the mailbox and files they need.'],
  sources: [S.msRevokeAccess],
  learnCheck: {
    status: 'match',
    note: 'Learn gives these steps in this order for hybrid users, explains the token gap and CAE, and lists the roles.',
    title: S.msRevokeAccess.title,
    url: S.msRevokeAccess.url,
  },
};

const newPhoneTap = {
  isNew: true,
  level: 'simple',
  addedOn: 'Dec 2026',
  title: 'A user got a new phone and can no longer pass MFA',
  situation:
    'A Contoso salesperson traded in their phone. Their Authenticator app is gone, so they cannot sign in, and they are travelling tomorrow.',
  objective: 'Get them back in safely with a Temporary Access Pass (TAP), and help them set up a strong method on the new phone.',
  simpleSteps: [
    'Check who you are talking to first, for example a video call or a callback to their manager. A TAP lets the person in, so give it only to the real user.',
    'Make sure TAP is turned on: **Authentication methods > Policies > Temporary Access Pass**, with the user in scope. The defaults are a 1-hour lifetime and an 8-hour maximum.',
    'Go to **Users >** the user **> Authentication methods > Add authentication method > Temporary Access Pass**. Pick a short lifetime, ideally one-time use.',
    'Copy the pass straight away. You cannot see it again after you select OK.',
    'Give the pass to the user by a channel you trust, never by plain email.',
    'The user goes to `https://mysignins.microsoft.com/security-info`, signs in with the TAP, and adds Authenticator or a passkey on the new phone. With a one-time TAP they have 10 minutes after sign-in to register a passwordless method.',
    'Ask them to remove the old phone from their methods, or remove it yourself.',
  ],
  investigation: [
    {
      question: 'Can you create a TAP for this person?',
      check: 'Your role and theirs.',
      interpretation: 'Authentication Administrators can create a TAP for normal users. For an admin account you need Privileged Authentication Administrator.',
    },
    {
      question: 'Why does the TAP prompt not show yet?',
      check: 'How long ago you created it.',
      interpretation: 'Changes can take a few minutes to replicate, so wait a little and try again.',
    },
  ],
  decision: {
    title: 'TAP settings for common cases',
    headers: ['Case', 'Lifetime', 'One-time use?'],
    rows: [
      ['Lost or new phone', '1 hour', 'Yes'],
      ['New starter setting up a laptop and phone', 'A few hours', 'No, so it works on both'],
    ],
  },
  planning: {
    scope: 'Recovering MFA for a single user.',
    stakeholders: ['Service desk', 'The user', 'The user\'s manager for identity checks'],
    prerequisites: ['TAP enabled in the Authentication methods policy', 'Authentication Administrator role', 'An identity check process'],
    pilot: 'Test the TAP flow with your own test account.',
    rollout: ['Verify identity', 'Create TAP', 'Hand it over safely', 'User registers new method', 'Remove old method'],
    rollback: 'Delete the TAP from the user\'s methods if it was given to the wrong person.',
    monitoring: ['Audit logs for TAP creation', 'Users with only a TAP and no other method'],
    risks: [{ risk: 'Attacker pretends to be the user on the phone.', mitigation: 'Always do an identity check before issuing a TAP.' }],
  },
  successCriteria: ['User signs in with a new method on the new phone.', 'Old phone removed from their methods.'],
  sources: [S.msTap],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms the defaults, who can create a TAP, the 10-minute window for one-time passes, and that the value shows only once.',
    title: S.msTap.title,
    url: S.msTap.url,
  },
};

const groupLicense = {
  isNew: true,
  level: 'simple',
  addedOn: 'Dec 2026',
  title: 'A new starter is in the licence group but has no mailbox',
  situation:
    'Contoso gives Microsoft 365 E3 through a group. A new starter was added on Monday, but on Tuesday they still have no Exchange mailbox or Teams.',
  objective: 'Find why the group did not give the licence, fix it, and reprocess.',
  simpleSteps: [
    'Group licensing errors happen in the background, so nothing warns you when you add the user. You have to look.',
    'In the Microsoft 365 admin center go to **Billing > Licenses >** the product **> Errors & issues**. In Entra, the group itself also shows a notice if a member has a licensing error.',
    'Read the error. The common ones are **Not enough licenses**, **Conflicting service plans** (for example E1 assigned directly and E3 by group, which both include an Exchange plan), **Usage location** missing or not allowed, and **Duplicate proxy addresses**.',
    'Fix the cause: free or buy a licence, remove the old direct licence, set the usage location, or fix the duplicate address.',
    'Select the user (or group) in Errors & issues and choose **Reprocess**.',
    'Check the user is a direct member of the licensing group. Nested groups do not pass on licences.',
  ],
  investigation: [
    {
      question: 'Is it this product or another one in the same group?',
      check: 'Products assigned to the group.',
      interpretation: 'If one product in a group fails, other products in that group may not be assigned either.',
    },
    {
      question: 'Is the count really out?',
      check: 'Assigned compared with purchased for that exact product.',
      interpretation: 'A bundle product is counted separately from the standalone one, even if the names look alike.',
    },
  ],
  decision: {
    title: 'Error and fix',
    headers: ['Error', 'Fix'],
    rows: [
      ['Not enough licenses', 'Free one up or buy more, then reprocess'],
      ['Conflicting service plans', 'Remove the direct licence or turn off one plan'],
      ['Usage location', 'Set the user\'s usage location'],
      ['Duplicate proxy addresses', 'Fix the address on the other object, then reprocess'],
    ],
  },
  planning: {
    scope: 'Licences given by group membership.',
    stakeholders: ['Service desk', 'Licensing owner'],
    prerequisites: ['License Administrator or User Administrator'],
    pilot: 'Fix one user and reprocess before doing the rest.',
    rollout: ['Find the error', 'Fix the cause', 'Reprocess', 'Check the mailbox appears'],
    rollback: 'None needed. Reprocessing only applies the current setup again.',
    monitoring: ['Errors & issues tab each week', 'Licence counts per product'],
    risks: [{ risk: 'Removing a direct licence too early removes service.', mitigation: 'Confirm the group licence has applied first.' }],
  },
  successCriteria: ['User has the licence from the group with no error.', 'No users left in Errors & issues.'],
  sources: [S.msGroupLicensing],
  learnCheck: {
    status: 'match',
    note: 'Learn lists these error types, the Errors & issues tab and Reprocess. It notes one failing product can stop others in the same group.',
    title: S.msGroupLicensing.title,
    url: S.msGroupLicensing.url,
  },
};

const dynamicGroup = {
  isNew: true,
  level: 'intermediate',
  addedOn: 'Dec 2026',
  title: 'A dynamic group stopped adding new users, so a Conditional Access policy misses them',
  situation:
    'Contoso uses a dynamic group "All Sales staff" in a Conditional Access policy and for licences. New sales hires this week are not in the group.',
  objective: 'Find out whether processing is stuck or the rule is wrong, and get the group updating again.',
  simpleSteps: [
    'Open the group **Overview** and read **Dynamic rule processing status** and **Last membership change**.',
    'If it says **Processing error**, membership is frozen: people already in stay in, but nobody new is added. Policies using the group miss the new people.',
    'If it says **Update paused**, someone paused it. A Groups Administrator can resume it from the same page.',
    'Use **Validate rules** on the group to test the rule against one of the new users. It shows which part of the rule they fail.',
    'Check for the guest trap: if a Microsoft 365 group rule pulls in guests but guest adding is not allowed, that error can block updates in this and other groups. Add `(user.userType -eq "Member")` to the rule if guests should not be in it.',
    'Give it time. A new rule or big change can take up to 24 hours in a large tenant.',
    'To nudge processing, edit the rule and add a space, then save.',
  ],
  investigation: [
    {
      question: 'Is it the rule or the processing?',
      check: 'Processing status, then Validate rules with an affected user.',
      interpretation: 'Status Update complete plus a failed validation means the rule is wrong. A processing error means it is stuck.',
    },
    {
      question: 'Does the user have the attribute the rule checks?',
      check: 'The user\'s department or other attribute in Entra, and in AD if synced.',
      interpretation: 'A missing or misspelled value, such as "Sales " with a space, keeps them out.',
    },
  ],
  decision: {
    title: 'Status and next step',
    headers: ['Status', 'Next step'],
    rows: [
      ['Update complete', 'Validate the rule against the user'],
      ['Processing error', 'Fix the rule or the guest issue, then resume'],
      ['Update paused', 'Resume processing'],
      ['Evaluating or Processing', 'Wait, up to 24 hours'],
    ],
  },
  planning: {
    scope: 'One dynamic group used by policies and licences.',
    stakeholders: ['Identity team', 'HR data owners', 'Service desk'],
    prerequisites: ['Groups Administrator', 'Microsoft Entra ID P1 for each user in dynamic groups'],
    pilot: 'Fix the rule in a copy of the group and compare members.',
    rollout: ['Read status', 'Validate rule', 'Fix rule or attribute', 'Resume and wait'],
    rollback: 'Keep a copy of the old rule text so you can paste it back.',
    monitoring: ['Group processing status', 'New hires missing from key groups'],
    risks: [{ risk: 'Changing a rule removes people who no longer match.', mitigation: 'Validate with several users before saving.' }],
  },
  successCriteria: ['Status shows Update complete.', 'New sales hires are in the group and covered by the policy.'],
  sources: [S.msDynamicGroups, S.msDynamicStatus],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms the statuses, that a processing error freezes membership, the guest addition trap, up to 24 hours processing, and the whitespace nudge.',
    title: S.msDynamicStatus.title,
    url: S.msDynamicStatus.url,
  },
};

const staleDevices = {
  isNew: true,
  level: 'intermediate',
  addedOn: 'Dec 2026',
  title: 'Clean up thousands of old device records without breaking Autopilot or losing BitLocker keys',
  situation:
    'Contoso has 9,000 device records in Entra for 4,000 staff. The help desk cannot tell which laptop is real, and an auditor wants old devices removed.',
  objective: 'Disable stale devices first, wait, then delete them, without touching Autopilot devices or losing recovery keys.',
  simpleSteps: [
    'Pick your stale age. Learn uses 90 days in its example. Never use less than 21 days, because the activity timestamp only updates about every 14 days.',
    'Export the list first: `Get-MgDevice -All | Where {$_.ApproximateLastSignInDateTime -le (Get-Date).AddDays(-90)}` and save it to CSV.',
    'Remove from the list: Autopilot and other system-managed devices (clean those in their own portal), and hybrid joined Windows devices (disable or delete those in on-premises AD and let sync carry it).',
    'If a device is managed by Intune, retire it in Intune first.',
    'Back up any BitLocker recovery keys you might need. Deleting a device deletes its keys, and there is no undo.',
    'Disable the remaining devices (`Update-MgDevice` with `accountEnabled = $false`).',
    'Wait your grace period, for example until 120 days, so anyone back from leave can shout. Then delete only devices that are still disabled.',
  ],
  investigation: [
    {
      question: 'Is this device really unused?',
      check: 'ApproximateLastSignInDateTime, plus whether the owner is on long leave.',
      interpretation: 'Some active devices have a blank timestamp, so treat blanks with care.',
    },
    {
      question: 'Is it an Autopilot device?',
      check: 'Compare with `Get-MgDeviceManagementWindowsAutopilotDeviceIdentity`.',
      interpretation: 'Deleting an Autopilot-linked device can break future redeployment, so leave those out.',
    },
  ],
  decision: {
    title: 'What to do by device type',
    headers: ['Device type', 'Where to clean it'],
    rows: [
      ['Cloud joined or registered', 'Entra: disable, wait, delete'],
      ['Hybrid joined Windows', 'On-premises AD, then let sync update Entra'],
      ['Intune managed', 'Retire in Intune first'],
      ['Autopilot or Universal Print', 'Their own portals, not Entra'],
    ],
  },
  planning: {
    scope: 'All device records older than the chosen stale age.',
    stakeholders: ['Endpoint team', 'Security', 'Service desk', 'Auditor'],
    prerequisites: ['Cloud Device Administrator or Intune Administrator', 'Microsoft Graph PowerShell', 'BitLocker key backup plan'],
    pilot: 'Disable 50 devices and wait two weeks for complaints.',
    rollout: ['Export', 'Filter out system and hybrid devices', 'Back up keys', 'Disable', 'Wait', 'Delete'],
    rollback: 'Re-enable a disabled device. Deleted devices cannot be recovered.',
    monitoring: ['Tickets from users whose device was disabled', 'Device count each month'],
    risks: [
      { risk: 'BitLocker keys lost.', mitigation: 'Back them up before deleting.' },
      { risk: 'Autopilot redeploy fails.', mitigation: 'Exclude Autopilot devices.' },
    ],
  },
  successCriteria: ['Device count matches real devices more closely.', 'No lost BitLocker keys.', 'No broken Autopilot devices.'],
  sources: [S.msStaleDevices],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms disable-then-delete, the 14-day timestamp update and 21-day minimum, BitLocker and Autopilot warnings, and hybrid devices being cleaned on-premises.',
    title: S.msStaleDevices.title,
    url: S.msStaleDevices.url,
  },
};

const staleGuests = {
  isNew: true,
  level: 'intermediate',
  addedOn: 'Dec 2026',
  title: 'Hundreds of old guest accounts: remove the inactive ones automatically',
  situation:
    'Contoso has 1,800 guest accounts from past projects. Many have not signed in for a year, and an audit flagged them as a risk.',
  objective: 'Set up a recurring access review that disables inactive guests and removes them later, with no manual work.',
  simpleSteps: [
    'Check licensing: this feature needs Microsoft Entra ID Governance or Microsoft Entra Suite.',
    'Make a dynamic group for the guests to review, for example `(user.userType -eq "Guest") and (user.accountEnabled -eq true)`.',
    'Go to **Identity Governance > Access reviews > New access review**. Choose **Teams + Groups**, pick the group, set scope to **Guest users only**, and tick **Inactive users (on tenant level) only** with your number of days, for example 90.',
    'Choose reviewers, for example the group owners, and set how often it repeats.',
    'In settings tick **Auto apply results to resource**, set **If reviewers don\'t respond** to **Remove access**, and set **Action to apply on denied guest users** to **Block user from signing in for 30 days, then remove user from the tenant**.',
    'Know the safety nets: guests created more recently than your inactive period are skipped, and a blocked guest can be re-enabled within 30 days. After deletion you can still restore for 30 days.',
  ],
  investigation: [
    {
      question: 'Which guests are really inactive?',
      check: 'The inactive guest insights or last sign-in date.',
      interpretation: 'Guests who never accepted their invite show as Not Notified and have no sign-ins.',
    },
    {
      question: 'What if nobody reviews?',
      check: 'The If reviewers don\'t respond setting.',
      interpretation: 'With Remove access and auto-apply, unreviewed guests lose access. That is the point, but tell owners first.',
    },
  ],
  decision: {
    title: 'Which review pattern fits',
    headers: ['Goal', 'Pattern'],
    rows: [
      ['Remove guests who stopped signing in', 'Inactive-only review, auto-apply'],
      ['Guests and sponsors confirm need', 'Multi-stage review: guest self-review, then owner'],
    ],
  },
  planning: {
    scope: 'All guest accounts in the tenant, reviewed every quarter.',
    stakeholders: ['Identity team', 'Group and team owners', 'Security', 'Project leads with external partners'],
    prerequisites: ['Microsoft Entra ID Governance or Entra Suite licences', 'Identity Governance Administrator'],
    pilot: 'Run the review on one project group first, without auto-apply, and check the results by hand.',
    rollout: ['Pilot one group', 'Tell owners', 'Turn on auto-apply', 'Expand to all guests', 'Repeat each quarter'],
    rollback: 'Re-enable a blocked guest within 30 days, or restore a deleted one within 30 days of deletion.',
    monitoring: ['Review results each cycle', 'Guest count over time'],
    risks: [{ risk: 'An active partner loses access.', mitigation: 'Pick a sensible inactive period and tell owners before the first run.' }],
  },
  successCriteria: ['Inactive guests are disabled and later removed without manual work.', 'Active partners keep access.'],
  sources: [S.msStaleGuests],
  learnCheck: {
    status: 'match',
    note: 'Learn confirms the settings, the licence, that recent guests are skipped, and the 30-day block then remove behaviour.',
    title: S.msStaleGuests.title,
    url: S.msStaleGuests.url,
  },
};

const pimLockout = {
  isNew: true,
  level: 'advanced',
  addedOn: 'Dec 2026',
  title: 'PIM approval settings that could lock every admin out of the tenant',
  situation:
    'Contoso moved all Global Administrators and Privileged Role Administrators to eligible in PIM, and turned on **Require approval to activate** for Global Administrator without choosing approvers. Nobody has an active assignment.',
  objective: 'Spot the lockout risk before it bites, and set PIM up so someone can always approve or act.',
  simpleSteps: [
    'Know the trap: if all Privileged Role Administrators and Global Administrators are eligible but none active, approval is required, and no approvers are set, you are locked out. Learn says this directly.',
    'Make sure at least one break-glass account holds Global Administrator as an **active**, permanent assignment, excluded from Conditional Access as usual, with a FIDO2 key.',
    'Open **PIM > Microsoft Entra roles > Settings > Global Administrator > Edit**.',
    'Under **Require approval to activate**, pick at least two named approvers. They do not need an admin role.',
    'Set a sensible **Activation maximum duration**, require MFA or an authentication context, and require a justification.',
    'Test: activate the role with a normal admin account and check the approvers get the request.',
  ],
  investigation: [
    {
      question: 'Who holds the role right now, and how?',
      check: 'PIM > Global Administrator > Assignments, Eligible and Active tabs.',
      interpretation: 'If the Active tab is empty, only activation can give anyone the role.',
    },
    {
      question: 'Who would approve a request tonight?',
      check: 'The approvers list in role settings.',
      interpretation: 'If it is empty, active Privileged Role Administrators and Global Administrators are the default approvers, and you may have none.',
    },
  ],
  decision: {
    title: 'Safe PIM setup for top roles',
    headers: ['Setting', 'Safe choice'],
    rows: [
      ['Break-glass', 'One or two accounts with active permanent Global Administrator'],
      ['Approvers', 'At least two named people'],
      ['Activation', 'MFA or authentication context, justification, short duration'],
    ],
  },
  planning: {
    scope: 'PIM settings for Global Administrator and Privileged Role Administrator.',
    stakeholders: ['Identity team', 'Security', 'Named approvers'],
    prerequisites: ['Microsoft Entra ID P2 or ID Governance', 'Privileged Role Administrator', 'Working break-glass accounts'],
    pilot: 'Change settings on a lower role first, then the top roles.',
    rollout: ['Check break-glass', 'Set approvers', 'Set activation rules', 'Test activation', 'Write the emergency process down'],
    rollback: 'Use the break-glass account to change PIM settings back.',
    monitoring: ['Alerts on break-glass sign-ins', 'PIM activation requests and approvals'],
    risks: [{ risk: 'Total admin lockout.', mitigation: 'Always keep an active break-glass Global Administrator and named approvers.' }],
  },
  successCriteria: ['At least one active break-glass Global Administrator.', 'Two or more named approvers on top roles.', 'Test activation works.'],
  sources: [S.msPimSettings],
  learnCheck: {
    status: 'match',
    note: 'Learn warns about this exact lockout and recommends emergency access accounts and at least two specific approvers.',
    title: S.msPimSettings.title,
    url: S.msPimSettings.url,
  },
};

const syncDuplicate = {
  isNew: true,
  level: 'advanced',
  addedOn: 'Dec 2026',
  title: 'A rehired employee will not sync: duplicate proxy address and InvalidSoftMatch',
  situation:
    'Contoso rehired a former employee. HR created a new AD account, but Entra Connect reports a sync error and the person has no mailbox. The old cloud object still has their email address.',
  objective: 'Find the two objects fighting over the same value, decide which keeps it, and fix it in the right directory.',
  simpleSteps: [
    'Know how matching works: Entra first tries a **hard match** on the source anchor (immutableId). If that fails it tries a **soft match** on proxyAddresses or userPrincipalName. If the soft match finds an object that already has a different immutableId, you get **InvalidSoftMatch**.',
    'Open **Microsoft Entra Connect Health > Sync errors** and pick the **Duplicate Attribute** or **Data Mismatch** category. Find the user and expand the row.',
    'Use **Fix this error** (for supported duplicate-attribute errors) to compare the existing and new objects side by side.',
    'Decide which object should keep the address: usually the new AD account for a rehire, after you have moved any data you need from the old one.',
    'Remove the duplicate value from the object that should not have it, in the directory it comes from. For a synced object that is on-premises AD. In some cases you delete the old object.',
    'Let the next sync run and check the error clears.',
  ],
  investigation: [
    {
      question: 'Which two objects clash?',
      check: 'Connect Health side-by-side view, or search both directories for the address.',
      interpretation: 'Common causes are a rehire, a restored account, or a cloud-only user created before sync.',
    },
    {
      question: 'Is the old object cloud-only or synced?',
      check: 'On-premises sync enabled on the old object.',
      interpretation: 'If it is synced from another AD object, fix it in AD. If it is cloud-only, fix it in Entra.',
    },
  ],
  decision: {
    title: 'Error and meaning',
    headers: ['Error', 'Meaning'],
    rows: [
      ['AttributeValueMustBeUnique or Quarantined', 'Two objects share a UPN or proxy address'],
      ['InvalidSoftMatch', 'Soft match found an object already linked to another AD object'],
      ['DataValidationFailed', 'Invalid characters or format, often in the UPN'],
    ],
  },
  planning: {
    scope: 'One sync conflict for a rehired user.',
    stakeholders: ['Identity team', 'Exchange admins', 'HR', 'The user\'s manager'],
    prerequisites: ['Hybrid Identity Administrator', 'Access to on-premises AD', 'Contributor (Azure RBAC) for the Connect Health diagnose feature'],
    pilot: 'Not needed. Fix this object, then look for others with the same pattern.',
    rollout: ['Find both objects', 'Decide the keeper', 'Remove duplicate in source', 'Wait for sync', 'Check mailbox'],
    rollback: 'Put the address back on the original object if you chose wrong, before the next sync.',
    monitoring: ['Connect Health sync errors', 'Sync error emails'],
    risks: [{ risk: 'Deleting the wrong object loses mail or files.', mitigation: 'Check which object has the data before deleting.' }],
  },
  successCriteria: ['Sync error cleared.', 'The person has one account with the right mailbox.'],
  sources: [S.msSyncErrors, S.msSyncHealth],
  learnCheck: {
    status: 'match',
    note: 'Learn explains hard and soft match, InvalidSoftMatch, the Connect Health Fix this error view and fixing the value in the source directory.',
    title: S.msSyncErrors.title,
    url: S.msSyncErrors.url,
  },
};

export const ENTRA_LATEST_SCENARIOS = {
  'GOV-04': [urgentLeaver],
  'AUTH-02': [newPhoneTap],
  'GRP-02': [groupLicense],
  'GRP-01': [dynamicGroup],
  'DEV-03': [staleDevices],
  'EXT-04': [staleGuests],
  'PIM-01': [pimLockout],
  'HYB-04': [syncDuplicate],
};
