export const ADOBE_SCIM_WORKFLOWS = [
  {
    id: 'APP-10',
    domainId: 'apps-oauth',
    scenarioTag: '10. Adobe Acrobat Pro SSO & SCIM Offboarding',
    title: 'Adobe Acrobat Pro & Creative Cloud: SAML SSO, SCIM Sync & Automated Offboarding',
    subtitle: 'Integrate Adobe Admin Console with Entra Federated ID SSO, group-based license sync, and automated seat reclamation',
    oneLiner:
      'Connects Adobe Acrobat Pro to Entra SAML SSO and SCIM directory sync for group-based licensing and automated T+40m leaver offboarding.',
    theory: [
      {
        heading: 'Why Integrate Adobe Acrobat Pro with Entra SSO and SCIM',
        body: 'In many enterprises, Adobe Acrobat Pro and Creative Cloud licenses are still managed manually inside the Adobe Admin Console. When an employee leaves, disabling their Microsoft Entra account stops new SAML logins, but their paid Adobe seat remains assigned indefinitely (costing $20 to $90 per user per month) and existing desktop Acrobat sessions can remain signed in until the local token expires. Pairing **Entra SAML 2.0 Federated ID SSO** with **Entra SCIM Directory Sync** solves both problems: adding a user to an Entra security group automatically provisions their Adobe account and assigns an Acrobat Pro Product Profile, while disabling the user or removing them from the group automatically deprovisions the user and reclaims the license on the next 40-minute sync cycle.',
      },
      {
        heading: 'Adobe Identity Types: Federated ID vs. Enterprise ID vs. Adobe ID',
        body: 'Adobe supports three identity types. **Adobe ID** is consumer-owned (the user controls the password and cloud files, even if they registered using a corporate email address). **Enterprise ID** is company-owned but uses an Adobe-hosted password instead of Entra ID. **Federated ID** delegates authentication completely to Microsoft Entra ID via SAML 2.0, enforcing your Conditional Access MFA, device compliance, and sign-in risk policies on every Adobe web and desktop sign-in. You must claim and verify your corporate DNS domains inside the Adobe Admin Console and create a **Federated ID Directory** before binding Microsoft Entra ID.',
      },
      {
        heading: 'How Entra SCIM Sync Maps Groups to Adobe Product Profiles',
        body: 'Modern Adobe Admin Console natively integrates with the **Adobe Identity Management** gallery application in Microsoft Entra ID using the SCIM 2.0 provisioning engine (replacing the legacy on-premises Python User Sync Tool). Inside Entra, you assign flat security groups such as `SG-App-Adobe-AcrobatPro` and `SG-App-Adobe-CreativeCloud` to the Adobe Enterprise Application. Entra pushes both the user objects and those security groups over SCIM to Adobe. Inside the Adobe Admin Console, you map each synced Entra user group to an **Adobe Product Profile** (for example, `Acrobat Pro - Default Configuration`). Whenever a joiner enters the Entra group, Entra provisions them and Adobe grants the Acrobat Pro license automatically.',
      },
      {
        heading: 'Automated Offboarding Flow and Asset Reclamation',
        body: 'When HR offboards an employee and your Lifecycle Workflow disables their Entra account (`accountEnabled = false`) or strips their group memberships, Entra\'s SCIM provisioning engine evaluates `Switch([IsSoftDeleted], , "False", "True", "True", "False")` on the next 40-minute delta cycle (or immediately via **Provision on demand**). Entra sends a SCIM removal/deactivation call to Adobe, which removes the user from the synced group, immediately frees the paid Acrobat Pro license back to your corporate pool, and terminates their access. Before permanently deleting the user from the Adobe Admin Console directory, administrators can run **Adobe Asset Reclamation** to transfer any Document Cloud PDFs or Creative Cloud libraries to the departing employee\'s manager.',
      },
      {
        heading: 'Interaction with Conditional Access, MFA, and Desktop Sign-In',
        body: 'Because Adobe Acrobat Pro desktop uses an embedded modern webview (or system browser) redirected to `login.microsoftonline.com` for Federated ID authentication, all Microsoft Entra Conditional Access policies targeting the Adobe Enterprise Application (or `All resources`) apply seamlessly. You can require phishing-resistant MFA, block unmanaged devices, or enforce sign-in frequency on Acrobat Pro and Creative Cloud web portals without configuring separate MFA inside Adobe. Note that Adobe Admin Console System Administrators should also be Federated IDs governed by your Tier-0 admin Conditional Access policies rather than standalone Adobe IDs.',
      },
      {
        heading: 'Licensing, Sync Limits, and Common Misconceptions',
        body: 'Using the Entra **Adobe Identity Management** SCIM provisioning connector requires **Microsoft Entra ID P1 or P2** for provisioned users and an **Adobe Enterprise** or **Teams (with Federated ID directory)** plan. Entra SCIM does **not** flatten nested security groups: if `SG-Finance` is nested inside `SG-App-Adobe-AcrobatPro`, members of `SG-Finance` will not receive Acrobat Pro licenses. A common misconception is that removing a user from the Entra group deletes their Adobe cloud documents immediately; in practice, removing them from the group reclaims the license while leaving the user object in Adobe until removed from the directory, giving IT a clean window for asset reclamation.',
      },
    ],
    examples: [
      {
        title: 'Mid-Size Consulting Firm: Zero-Touch Acrobat Pro Provisioning & T+40m License Reclamation',
        situation: 'A 1,200-seat consulting firm was paying for 420 Acrobat Pro seats even though only 310 active employees used it, because IT forgot to remove leavers in the Adobe Admin Console.',
        configuration: '1. Claimed `contoso.com` in Adobe Admin Console and created a **Federated ID Directory**.\n2. Added **Adobe Identity Management** from the Entra Gallery and configured SAML 2.0 SSO.\n3. Enabled Automatic SCIM Provisioning (`Scope: Sync only assigned users and groups`) and assigned flat group `SG-App-Adobe-AcrobatPro`.\n4. In Adobe Admin Console, mapped synced group `SG-App-Adobe-AcrobatPro` to Product Profile `Acrobat Pro - Default Configuration`.\n5. Added `Remove user from all groups` to the Entra Leaver Lifecycle Workflow.',
        result: 'Within 24 hours of cutover, 110 orphaned ex-employee seats were reclaimed (saving ~$26,400/year). New hires added to `SG-App-Adobe-AcrobatPro` via Entitlement Management Access Package received Acrobat Pro automatically within 40 minutes, and departing staff lost access and released their seat automatically on termination day.',
      },
      {
        title: 'Global Manufacturer: Migrating Legacy Personal Adobe IDs to Entra Federated IDs',
        situation: '250 engineers had previously signed up for free Adobe IDs using their `@fabrikam.com` corporate emails before IT rolled out Entra SSO, causing login confusion and unmanaged PDF storage.',
        configuration: '1. Claimed `fabrikam.com` in Adobe Admin Console and enabled **Business ID / Profile separation**.\n2. Assigned `SG-App-Adobe-AcrobatPro` to the Entra Adobe SAML + SCIM app and ran `Provision on demand` for a 10-user pilot.\n3. Communicated that users signing in with `user@fabrikam.com` should select **Company or School Account** (which redirects to Entra MFA) rather than Personal Account.\n4. Used Adobe Admin Console **Migrate Assets** guide for engineers moving corporate PDFs from legacy Personal profiles.',
        result: 'All 250 engineers transitioned to Entra Federated ID with Conditional Access Device Compliance enforced, while keeping personal legacy Adobe purchases cleanly separated from corporate-owned Document Cloud assets.',
      },
      {
        title: 'Hostile Termination: Instant <60-Second Adobe Offboarding via Provision on Demand',
        situation: 'HR notified SecOps of an immediate hostile departure for a marketing manager holding both Creative Cloud All Apps and Acrobat Pro with access to unreleased campaign assets.',
        configuration: '1. SecOps ran the Entra Hostile Leaver workflow (`AccountEnabled = $false`, `Revoke-MgUserSignInSession`, removed from `SG-App-Adobe-CreativeCloud`).\n2. Opened Entra → Enterprise applications → **Adobe Identity Management** → **Provisioning** → **Provision on demand** → selected the departing user and clicked **Provision**.\n3. In Adobe Admin Console → **Users** → ran **Reclaim Assets** transferring Creative Cloud folders to the Marketing Director.',
        result: 'Instead of waiting up to 40 minutes for the scheduled SCIM cycle, Provision on Demand pushed the deactivation to Adobe in 12 seconds, revoking active Adobe access, reclaiming the $90/mo Creative Cloud seat, and preserving all design files for the manager.',
      },
    ],
    license: 'Entra ID P1 / P2 + Adobe Enterprise / Teams',
    minRole: 'Cloud Application Administrator + Adobe System Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/StartboardApplicationsMenuBlade/~/AppAppsPreview',
    steps: [
      {
        stepNumber: 1,
        title: 'Claim Domain & Create Federated ID Directory in Adobe Admin Console',
        where: 'Adobe Admin Console → Settings → Identity → Create directory (Federated ID) → Add domain',
        screenshots: [
          {
            src: 'screenshots/app-ent-apps-list.png',
            caption: 'Entra Enterprise applications blade where the Adobe Identity Management gallery app is added',
          },
        ],
        clicks: [
          '**Create Federated Directory:** In `adminconsole.adobe.com`, navigate to `Settings → Identity → Create directory`, choose **Federated ID**, and select **Microsoft Azure Active Directory** as the identity provider.',
          '**Verify Corporate Domain:** Add your corporate email domain (e.g., `contoso.com`), publish the Adobe DNS `TXT` verification record in public DNS, and link the verified domain to your Federated ID directory.',
          '**Add Entra Gallery App:** In Microsoft Entra admin center, open `Applications → Enterprise applications → + New application`, search for **Adobe Identity Management**, and click **Create**.',
        ],
        fieldTable: {
          title: 'Adobe Identity Types & Offboarding Behavior Comparison',
          headers: ['Identity Type', 'Authentication Source', 'Supports Entra CA & SCIM Offboarding?', 'Enterprise Recommendation'],
          rows: [
            ['Federated ID', 'Microsoft Entra ID (SAML 2.0)', 'Yes — enforces Entra MFA/CA and automated SCIM seat reclamation', 'Mandatory standard for all corporate Acrobat Pro & Creative Cloud users'],
            ['Enterprise ID', 'Adobe-hosted password', 'No Entra CA; SCIM syncs directory only without Entra SSO', 'Use only for rare non-Entra external contractors if Federated ID is unavailable'],
            ['Adobe ID', 'Personal consumer account', 'No — user owns credentials and cloud files', 'Block or separate via domain claim; never assign corporate Acrobat Pro seats here'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Configure SAML 2.0 Single Sign-On & Required Claims',
        where: 'Entra → Enterprise applications → Adobe Identity Management → Single sign-on → SAML',
        screenshots: [
          {
            src: 'screenshots/scen-saml-1.png',
            caption: 'Configuring Basic SAML Configuration, Attributes & Claims, and downloading Federation Metadata XML',
          },
        ],
        clicks: [
          '**Exchange Metadata:** Download the **SP Metadata XML** from the Adobe Admin Console Federated Directory wizard and upload it into Entra (`Single sign-on → SAML → Upload metadata file`) to auto-populate the **Identifier (Entity ID)** and **Reply URL (ACS)**.',
          '**Verify Required Adobe Claims:** Confirm Entra emits `Unique User Identifier (NameID)` = `user.userprincipalname` (matching the user\'s verified email domain in Adobe), `FirstName` = `user.givenname`, `LastName` = `user.surname`, and `Email` = `user.mail` (or `user.userprincipalname`).',
          '**Upload Entra Metadata to Adobe:** Download the **Federation Metadata XML** from Section 3 (SAML Certificates) in Entra, upload it into Adobe Admin Console, and set **Signing Option** = `Sign SAML response and assertion`.',
        ],
        fieldTable: {
          title: 'Required Entra SAML Claims for Adobe Federated ID',
          headers: ['Adobe Expected Claim', 'Entra Source Attribute', 'Why It Matters'],
          rows: [
            ['Unique User Identifier (NameID)', 'user.userprincipalname (or user.mail)', 'Must match the verified domain claimed in Adobe Admin Console; mismatch causes SAML login rejection'],
            ['Email', 'user.mail (fallback: user.userprincipalname)', 'Primary identifier used by Adobe to match synced SCIM users with SAML sign-ins'],
            ['FirstName', 'user.givenname', 'Required by Adobe Admin Console for Federated ID user profile creation'],
            ['LastName', 'user.surname', 'Required by Adobe Admin Console for Federated ID user profile creation'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Connect Automatic SCIM Directory Sync & Scope Flat License Groups',
        where: 'Entra → Enterprise applications → Adobe Identity Management → Provisioning → Automatic',
        screenshots: [
          {
            src: 'screenshots/scen-scim_cfg-1.png',
            caption: 'Connecting Entra Automatic Provisioning to Adobe SCIM endpoint with Scope = Sync only assigned users and groups',
          },
          {
            src: 'screenshots/scen-scim-3.png',
            caption: 'Verifying SCIM attribute mappings including Switch([IsSoftDeleted]) for automated offboarding',
          },
        ],
        clicks: [
          '**Authorize Adobe Sync Connector:** In Adobe Admin Console (`Settings → Identity → Directories → [Directory] → Sync`), click **Add Sync → Microsoft Azure** (or copy the Adobe SCIM Tenant URL + Secret Token) and authorize the connection inside Entra `Provisioning → Admin Credentials → Test Connection`.',
          '**Enforce Assigned-Only Scope:** Under `Provisioning → Settings`, set **Scope** = `Sync only assigned users and groups`, set **Notification Email** to your IAM operations DL, and verify `Provisioning → Mappings` includes `userType EQUALS "Member"` scoping filter so external B2B guests do not consume paid Acrobat Pro seats.',
          '**Assign Flat Security Groups:** Under `Enterprise applications → Adobe Identity Management → Users and groups`, assign flat security groups (e.g., `SG-App-Adobe-AcrobatPro` and `SG-App-Adobe-CreativeCloud`) and set `Properties → Assignment required? = Yes`.',
        ],
      },
      {
        stepNumber: 4,
        title: 'Map Synced Entra Groups to Adobe Product Profiles & Test Offboarding',
        where: 'Adobe Admin Console → Products → Acrobat Pro → Product Profiles  +  Entra → Provision on demand',
        screenshots: [
          {
            src: 'screenshots/scen-scim-4.png',
            caption: 'Using Entra Provision on demand to test joiner license assignment and immediate leaver seat reclamation',
          },
        ],
        clicks: [
          '**Map Group to Product Profile:** In Adobe Admin Console, open `Products → Acrobat Pro → [Product Profile] → User Groups → Add User Group` and select the Entra-synced group `SG-App-Adobe-AcrobatPro` (do NOT assign licenses directly to individual users).',
          '**Validate Joiner Flow:** Add a test user to `SG-App-Adobe-AcrobatPro`, run `Provision on demand` in Entra, confirm the user appears under the Acrobat Pro Product Profile in Adobe, and sign in to Acrobat Pro desktop via Entra SSO.',
          '**Validate Offboarding Flow:** Remove the test user from `SG-App-Adobe-AcrobatPro` (or disable their Entra account), run `Provision on demand`, and confirm Adobe automatically removes the user from the group and increments your available Acrobat Pro seat count by 1.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        { label: 'Any Organization with >=10 Acrobat Pro or Creative Cloud Seats', text: 'Manual Adobe licensing guarantees seat leakage on employee turnover. Entra SAML + SCIM sync pays for itself immediately by automating license reclamation on offboarding.' },
      ],
      exclusions: [
        { tag: 'FLAT GROUPS ONLY', color: 'rose', item: 'Never Nest Security Groups Inside `SG-App-Adobe-AcrobatPro`', note: 'Entra SCIM provisioning only syncs direct members of assigned groups. Nested child group members will not be provisioned or licensed in Adobe.' },
        { tag: 'EXCLUDE B2B GUESTS', color: 'emerald', item: 'Add Scoping Filter `userType EQUALS "Member"` & `mail IS NOT NULL`', note: 'Prevents external B2B guests or un-mail-enabled service accounts from failing SCIM sync or consuming paid Adobe seats.' },
      ],
      nuances: [
        {
          title: 'UPN vs. Primary Email (`mail`) Mismatch Breaks Adobe SAML + SCIM Linking',
          body: 'Adobe matches the SCIM-provisioned user to the SAML sign-in assertion using the user\'s email address. If your Entra UPN is `jdoe@corp.contoso.local` or `12345@contoso.com` while their primary email is `jane.doe@contoso.com`, you must consistently map `mail` (not `userPrincipalName`) in BOTH the Entra SAML NameID/Email claims AND the SCIM `userName`/`emails` attribute mappings.',
        },
        {
          title: 'Adobe Desktop App Token Refresh After Offboarding',
          body: 'Removing a user from `SG-App-Adobe-AcrobatPro` immediately reclaims the seat in Adobe Admin Console and blocks new SAML logins. Creative Cloud / Acrobat desktop clients check license entitlements periodically (and immediately upon next sign-in or token refresh); disabling the Entra account plus running `Revoke-MgUserSignInSession` ensures no new federated tokens can be minted.',
        },
        {
          title: 'Group Removal vs. Full Directory User Deletion (Asset Reclamation Window)',
          body: 'When an employee is removed from `SG-App-Adobe-AcrobatPro` (while still synced or soft-deleted), Adobe revokes the license immediately while keeping their Document Cloud / Creative Cloud assets intact for administrator **Asset Reclamation** (`Adobe Admin Console → Users → Reclaim Assets`). Avoid hard-deleting the Adobe directory user until assets are transferred to the manager.',
        },
        {
          title: 'Replacing Legacy Adobe User Sync Tool (UST)',
          body: 'If your organization still runs the on-premises Python Adobe User Sync Tool (UST) scheduled task on a Windows server, migrate to native Entra SCIM Directory Sync (`Adobe Identity Management`) so there is no on-prem server, client secret rotation overhead, or LDAP sync lag.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'User added to `SG-App-Adobe-AcrobatPro` in Entra still gets "Trial / Buy Now" in Acrobat Pro desktop',
        cause: 'Either the 40-minute SCIM cycle has not run yet, the user is in a nested subgroup, or `SG-App-Adobe-AcrobatPro` was not mapped to the Acrobat Pro Product Profile in Adobe Admin Console.',
        fix: 'Verify direct membership in `SG-App-Adobe-AcrobatPro`, run **Provision on demand** in Entra, and confirm the synced group is linked under `Adobe Admin Console → Products → Acrobat Pro → Product Profiles → User Groups`.',
        verify: 'Open `Adobe Admin Console → Users → [User]` and confirm **Products** lists `Acrobat Pro`, then sign out and back into Acrobat desktop.',
      },
      {
        issue: 'User enters corporate email in Acrobat and sees a chooser for "Personal Account" vs. "Company or School Account"',
        cause: 'The user previously created a consumer Adobe ID using their work email address before IT claimed the domain for Federated ID.',
        fix: 'Instruct the user to select **Company or School Account** (which redirects to Microsoft Entra SSO) so they use the corporate Acrobat Pro license.',
        verify: 'Confirm the sign-in appears in `Entra → Sign-in logs` under application **Adobe Identity Management** with `Authentication Protocol: SAML 2.0` and `Status: Success`.',
      },
      {
        issue: 'SCIM provisioning fails with `Missing required attribute: firstName / lastName / email`',
        cause: 'Adobe Federated ID requires non-null `givenName`, `surname`, and `mail` attributes; service accounts or incomplete HR records often omit `surname` or `mail`.',
        fix: 'Populate missing HR attributes in Entra/AD or add a SCIM Scoping Filter requiring `mail IS NOT NULL` and `givenName IS NOT NULL`.',
        verify: 'Re-run **Provision on demand** on the affected user and confirm all 4 stages show green checkmarks with `Action: Create` or `Update`.',
      },
      {
        issue: 'Departing employee was disabled in Entra 2 hours ago, yet still holds an Acrobat Pro license in Adobe Admin Console',
        cause: 'The Adobe SCIM provisioning job entered **Quarantine** (expired Adobe sync token) or the user was assigned the license directly inside Adobe instead of via the synced Entra group.',
        fix: 'Re-authorize the Adobe sync credentials in Entra `Provisioning → Admin Credentials`, click **Restart provisioning**, and remove any legacy direct Product Profile assignment in Adobe.',
        verify: 'Check `Entra → Enterprise applications → Adobe Identity Management → Provisioning logs` for `Action: Update/Disable` with `Status: Success` and confirm available seat count increased in Adobe Admin Console.',
      },
      {
        issue: 'SAML login fails with `AADSTS50105: The signed in user is not assigned to a role for the application`',
        cause: 'Properties → `Assignment required?` is set to `Yes` (recommended), and the user is not a direct member of any group assigned under `Users and groups`.',
        fix: 'Add the user to `SG-App-Adobe-AcrobatPro` (or your Entitlement Management Adobe Access Package).',
        verify: 'Have the user retry Acrobat sign-in and verify `Entra → Sign-in logs` shows `ResultType: 0` (Success).',
      },
      {
        issue: 'User\'s email/UPN changed after marriage or rebrand, creating a duplicate profile or breaking Adobe SSO',
        cause: 'Adobe Federated ID matches SAML assertions on email; if `userName`/`emails` mapping was set to `Apply only during object creation`, SCIM did not push the updated email.',
        fix: 'Set the SCIM `emails[type eq "work"].value` and `userName` mappings to `Apply this mapping: Always`, then run **Provision on demand** for the renamed user.',
        verify: 'Confirm the user\'s email updated inside `Adobe Admin Console → Users` without creating a second account, and test SAML login.',
      },
      {
        issue: 'Acrobat Pro desktop loops on MFA or fails with `AADSTS53000` (Device Compliance) on a compliant Windows laptop',
        cause: 'Adobe desktop embedded webview or system browser failed to pass the Windows PRT device claim (common when Chrome/Firefox is default browser without the Windows Accounts SSO extension).',
        fix: 'Set Microsoft Edge as default browser or deploy Chrome `CloudAPAuthEnabled = 1` via Intune so the browser passes the Entra Device ID claim during Adobe SAML redirection.',
        verify: 'Inspect `Entra → Sign-in logs → Device info` tab for the Adobe sign-in and confirm `Device ID` is populated and `Compliant: Yes`.',
      },
    ],
    diagnosticKql: `// Audit Adobe Acrobat Pro SAML logins, failures & SCIM offboarding/provisioning actions
union
(SigninLogs
| where TimeGenerated > ago(14d)
| where AppDisplayName has "Adobe"
| project TimeGenerated, LogType="SignIn", User=UserPrincipalName, Action=AuthenticationProtocol, Result=tostring(ResultType), Detail=ResultDescription),
(AADProvisioningLogs
| where TimeGenerated > ago(14d)
| where ServicePrincipalName has "Adobe"
| project TimeGenerated, LogType="SCIM", User=tostring(SourceIdentity.displayName), Action, Result=ResultType, Detail=Description)
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Application.Read.All", "Synchronization.Read.All", "AuditLog.Read.All" -NoWelcome
# Check Adobe Identity Management SCIM Provisioning Job Health & Recent Offboarding Events
$AdobeSp = Get-MgServicePrincipal -Filter "startswith(displayName, 'Adobe')" | Select-Object -First 1
Write-Host "Found Enterprise App: $($AdobeSp.DisplayName) ($($AdobeSp.Id))" -ForegroundColor Cyan

Get-MgServicePrincipalSynchronizationJob -ServicePrincipalId $AdobeSp.Id |
  Select-Object Id, @{N='State';E={$_.Status.Code}}, @{N='Quarantine';E={$_.Status.Quarantine.Reason}}, @{N='LastSync';E={$_.Status.LastExecution.TimeEnded}} |
  Format-Table -AutoSize

Get-MgAuditLogProvisioning -Filter "servicePrincipal/id eq '$($AdobeSp.Id)'" -Top 25 |
  Select-Object ActivityDateTime, ProvisioningAction, @{N='User';E={$_.SourceIdentity.DisplayName}}, @{N='Status';E={$_.ProvisioningStatusInfo.Status}} |
  Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Group.ReadWrite.All", "Synchronization.ReadWrite.All" -NoWelcome
# 1. Create a Flat Security Group for Adobe Acrobat Pro SCIM Licensing (Assign to Adobe Enterprise App & Map to Adobe Product Profile)
$AdobeGroup = New-MgGroup -BodyParameter @{
    DisplayName     = "SG-App-Adobe-AcrobatPro"
    Description     = "Synced via Entra SCIM to Adobe Admin Console Acrobat Pro Product Profile (Flat direct members only)"
    MailEnabled     = $false
    MailNickname    = "sg-app-adobe-acrobatpro"
    SecurityEnabled = $true
}
Write-Host "[+] Created $($AdobeGroup.DisplayName) [$($AdobeGroup.Id)]" -ForegroundColor Green

# 2. Instant Hostile Offboarding Helper: Remove departing user from Adobe group & trigger immediate SCIM Provision on Demand!
# Remove-MgGroupMemberByRef -GroupId $AdobeGroup.Id -DirectoryObjectId "<LEAVER-USER-OBJECT-ID>"
# (Then call POST /servicePrincipals/<ADOBE-SP-ID>/synchronization/jobs/<JOB-ID>/provisionOnDemand for <LEAVER-USER-OBJECT-ID>)`,
  },
];
