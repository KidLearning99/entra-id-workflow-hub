export const EXTRA_DEEP_WORKFLOWS = [
  {
    id: 'HYB-02',
    domainId: 'hybrid-sync',
    scenarioTag: '2. Connect Sync vs Cloud Sync Cutover',
    title: 'Entra Connect Sync vs. Cloud Sync Side-by-Side Pilot & Cutover',
    subtitle: 'Architecture limits, Staging Mode export parity validation & zero-downtime OU pilot migration',
    oneLiner:
      'Evaluates Connect Sync against Cloud Sync limits, validates export parity in Staging Mode, and executes OU-scoped pilot cutover.',
    license: 'Entra ID Free / P1',
    minRole: 'Hybrid Identity Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_Connect_Provisioning/CloudSyncMenuBlade/~/Configurations',
    steps: [
      {
        stepNumber: 1,
        title: 'Evaluate Connect Sync vs. Cloud Sync Architectural Boundaries',
        where: 'Hybrid management → Microsoft Entra Connect → Cloud sync → Configurations',
        screenshots: [
          {
            src: 'screenshots/hyb-cloud-sync-pilot-diagram.png',
            caption: 'Coexistence topology: Running Entra Connect Sync and Cloud Sync side-by-side against disjoint OU scopes',
          },
          {
            src: 'screenshots/hyb-cloud-sync-configs.png',
            caption: 'Entra Cloud Sync configurations dashboard managing cloud-hosted provisioning profiles and agent pools',
          },
        ],
        clicks: [
          '**Inventory Connect-only dependencies:** Audit whether your forest still relies on **Hybrid Entra Joined computer objects**, **Exchange Hybrid mail-attribute writeback**, or **groups exceeding 250,000 members** before decommissioning classic Connect Sync.',
          '**Deploy 3 stateless Cloud Sync agents:** Install the lightweight `Microsoft Entra Provisioning Agent` across three Windows Server 2022/2025 member servers (never directly on Domain Controllers) for automatic active-active high availability over outbound `TCP 443`.',
          '**Align Source Anchor (`ms-DS-ConsistencyGuid`):** Confirm classic Connect Sync uses `ms-DS-ConsistencyGuid` (with `objectGUID` fallback) so Cloud Sync calculates the identical `ImmutableId` during pilot cutover.',
        ],
        fieldTable: {
          title: 'Entra Connect Sync vs. Entra Cloud Sync Architecture Decision Matrix',
          headers: ['Workload / Capability', 'Entra Connect Sync (Classic Engine)', 'Entra Cloud Sync (Cloud Engine)', 'Coexistence / Cutover Guidance'],
          rows: [
            ['Sync Orchestration & State', 'On-prem SQL LocalDB / full SQL (`ADSync`)', 'Stateless agents; engine & rules run in Entra ID', 'Eliminates heavy on-prem Metaverse SQL maintenance'],
            ['High Availability Model', '1 Active + 1 Passive Staging Server (manual swap)', '3+ Active-Active Agents per domain (auto failover)', 'Place agents in separate hypervisor clusters/subnets'],
            ['Disconnected Multi-Forest (M&A)', 'Requires direct LDAP/RPC firewall pinholes', 'Supported via outbound TCP 443 agent in isolated forest', 'Primary pattern for M&A forests without AD trusts'],
            ['Hybrid Entra Join (Devices)', 'Supported (syncs AD computer objects + `userCertificate`)', 'Not supported (users, groups, contacts only)', 'Keep Connect Sync for devices or cut over to Entra Joined'],
            ['Group Provisioning Scale', 'No 250k cap (limited by Entra group limits)', 'Up to 250,000 members per group via scoping filters', 'Validate mega-distribution/security groups prior to cutover'],
            ['Sync Cadence', 'Every 30 minutes (`Delta` scheduler)', 'Every 2 minutes (users/passwords) / 20 minutes (large groups)', 'Faster HR attribute and password propagation'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Validate Attribute Parity on a Connect Sync Staging Server',
        where: 'Entra Connect Server → Configure staging mode & Synchronization Service Manager (miisclient.exe)',
        screenshots: [
          {
            src: 'screenshots/hyb-staging-mode-config.png',
            caption: 'Enabling Staging Mode on a secondary Entra Connect server to import and synchronize without exporting to Entra ID',
          },
        ],
        clicks: [
          '**Keep Staging Mode suppressed from export:** On your secondary Connect server (or pre-cutover upgrade node), check `Enable staging mode` so the engine runs `Full Import` and `Full Synchronization` while holding all `Export` operations.',
          '**Diff pending exports with `CSExportAnalyzer`:** Export the Entra connector space XML (`csexport.exe "contoso.onmicrosoft.com - AAD" export.xml /f:x`) and pipe into `CSExportAnalyzer.exe` to verify zero unexpected attribute clears or `ImmutableId` mutations.',
          '**Backup custom Inbound/Outbound rules:** Export custom `Synchronization Rules Editor` PowerShell scripts so any HR extension attribute transforms (`extensionAttribute1..15`) are recreated cleanly inside Cloud Sync attribute mappings.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Execute Disjoint OU Pilot Cutover to Entra Cloud Sync',
        where: 'Cloud sync → [Configuration] → Scoping filters → Organizational units  |  Connect Sync → Domain/OU Filtering',
        screenshots: [
          {
            src: 'screenshots/hyb-cloud-sync-ou-scope.png',
            caption: 'Scoping Cloud Sync strictly to a pilot Organizational Unit Distinguished Name before removing it from Connect Sync',
          },
        ],
        clicks: [
          '**Step A — Scope Cloud Sync to Pilot OU first:** In `Cloud sync → Scoping filters`, select `Scoped organizational units` and add `OU=CloudSync-Pilot,OU=Users,DC=contoso,DC=com`. Save, keep configuration **Disabled**, and test 1 user with **Provision on demand**.',
          '**Step B — Enable Cloud Sync on Pilot OU before unchecking Connect:** Enable the Cloud Sync configuration first so Cloud Sync takes authority over the pilot objects\' `cloudMastered` / provisioning linkage.',
          '**Step C — Uncheck Pilot OU in Connect Sync:** Open the Entra Connect wizard → `Customize synchronization options → Domain and OU filtering`, uncheck `OU=CloudSync-Pilot,...`, and finish the wizard so it runs the full synchronization that an OU filter change needs. Because Cloud Sync already owns the objects, Entra retains them without soft-deleting mailboxes or stripping licenses.',
        ],
        copyValue: 'OU=CloudSync-Pilot,OU=Users,DC=contoso,DC=com',
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'M&A Disconnected Forests & Infrastructure Consolidation',
          text: 'Adopt Cloud Sync immediately for newly acquired AD forests where opening inbound LDAP/Kerberos/RPC firewall ports to a central Connect Sync server violates network segmentation, or when retiring single-point-of-failure SQL sync servers on cloud-only device fleets.',
        },
      ],
      exclusions: [
        {
          tag: 'DUAL-SCOPE OVERLAP',
          color: 'rose',
          item: 'Never Leave the Same OU Active in Both Connect Sync and Cloud Sync Long-Term',
          note: 'Overlapping scopes cause race conditions on attribute updates and export errors. Only overlap briefly during the controlled cutover sequence before unchecking the pilot OU in Connect Sync.',
        },
        {
          tag: 'ORDER OF OPERATIONS',
          color: 'amber',
          item: 'Never Uncheck an OU in Connect Sync Before Cloud Sync Has Provisioned Those Objects',
          note: 'Unchecking an OU in Connect Sync while Cloud Sync is still disabled sends an explicit `Delete` export to Entra ID, moving active users to `Deleted users`, revoking refresh tokens, and dropping dynamic group memberships.',
        },
      ],
      nuances: [
        {
          title: 'Provisioning Agent gMSA Hardening (`provAgentgMSA$`)',
          body: 'Install the Cloud Sync agent using a Group Managed Service Account (`gMSA`) rather than a static service user password, and restrict the gMSA server ACLs strictly to Tier-0 administrators. Compromising the host running the provisioning agent grants AD replication/read scope over every domain bound to that agent group.',
        },
        {
          title: 'Keep Hybrid Device Sync Isolated If Still Using Hybrid Entra Join',
          body: 'If your organization still joins Windows workstations via Hybrid Entra Join, you can migrate `Users`, `Groups`, and `Contacts` OUs to Cloud Sync while leaving classic Connect Sync scoped solely to `Workstations` OUs and `Device options` until Autopilot Entra Join migration finishes.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Pilot users briefly moved to Entra "Deleted users" after unchecking their OU in Connect Sync',
        cause: 'The OU was unchecked in Connect Sync and a delta export ran before Cloud Sync successfully provisioned and claimed the pilot users.',
        fix: 'Restore the users from `Users → Deleted users`, run **Provision on demand** for each user in Cloud Sync first, verify `Provisioning logs` show `Success` (`Action: Match / Update`), and only then leave the OU unchecked in Connect Sync.',
      },
      {
        issue: 'Cloud Sync `Provision on demand` fails with `DirectoryServicesComException` or `InsufficientAccessRights`',
        cause: 'The Cloud Sync `gMSA` lacks `Read` permissions on custom attributes or `Replicating Directory Changes` on the target AD domain root (required if PHS is enabled in Cloud Sync).',
        fix: 'Delegate `Replicating Directory Changes` and `Replicating Directory Changes All` on the domain naming context to `provAgentgMSA$` and restart `Microsoft Azure AD Connect Provisioning Agent`.',
      },
    ],
    diagnosticKql: `AADProvisioningLogs
| where TimeGenerated > ago(7d)
| where SourceSystem == "Active Directory" and TargetSystem == "Azure Active Directory"
| summarize Total=count(), Failures=countif(ResultType != "Success") by Action, ResultType, ResultDescription
| order by Failures desc, Total desc`,
    diagnosticPs: `# Run on Entra Connect Sync Server: Inspect scheduler state, StagingModeEnabled, and Export Deletion Threshold
Import-Module ADSync
Get-ADSyncScheduler | Select-Object SyncCycleEnabled, StagingModeEnabled, NextSyncCyclePolicyType, NextSyncCycleStartTimeInUTC, PurgeRunHistoryInterval
Get-ADSyncAutoUpgrade`,
    deployPs: `Connect-MgGraph -Scopes "OnPremisesPublishingProfiles.Read.All", "Synchronization.ReadWrite.All" -NoWelcome
# List Entra Cloud Sync Service Principals & active synchronization jobs / quarantine health
Get-MgServicePrincipal -Filter "applicationTemplateId eq '1a4721b3-e57f-4451-ae87-ef078703ec94'" -All | ForEach-Object {
    $Sp = $_
    Get-MgServicePrincipalSynchronizationJob -ServicePrincipalId $Sp.Id | ForEach-Object {
        [PSCustomObject]@{
            Configuration = $Sp.DisplayName
            JobId         = $_.Id
            Execution     = $_.Status.Code
            Quarantine    = $_.Status.Quarantine.Reason
            LastExecution = $_.Status.LastSuccessfulExecution.TimeEnded
        }
    }
} | Format-Table -AutoSize`,
  },

  {
    id: 'HYB-03',
    domainId: 'hybrid-sync',
    scenarioTag: '3. PHS, Writeback & Seamless SSO Retirement',
    title: 'Password Hash Sync Internals, Writeback & Seamless SSO Retirement',
    subtitle: 'PBKDF2-SHA256 hash pipeline, Service Bus SSPR writeback, Federation DR failover & AZUREADSSOACC decommissioning',
    oneLiner:
      'Configures PBKDF2-SHA256 Password Hash Sync and Service Bus writeback while retiring AZUREADSSOACC Seamless SSO for Cloud Kerberos Trust.',
    license: 'Entra ID Free (PHS) / Entra ID P1 (Password Writeback)',
    minRole: 'Hybrid Identity Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/ActiveDirectoryMenuBlade/~/Sync',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Password Hash Sync (PBKDF2-SHA256) as Primary Auth or Federation DR',
        where: 'Entra Connect Wizard → Customize synchronization options → Password Hash Synchronization',
        screenshots: [
          {
            src: 'screenshots/hyb-phs-architecture.png',
            caption: 'Password Hash Sync cryptographic pipeline: MS-DRSR NT hash retrieval, per-user salt + 1,000x PBKDF2-HMAC-SHA256 before cloud transmission',
          },
          {
            src: 'screenshots/hyb-phs-signin-flow.png',
            caption: 'Direct cloud password validation against PBKDF2-HMAC-SHA256 verifier with zero runtime dependency on on-premises DCs',
          },
        ],
        clicks: [
          '**Enable PHS even on Federated / PTA tenants:** Check `Password Hash Synchronization` in Entra Connect (or Cloud Sync). PHS runs every 2 minutes independent of the 30-minute directory delta cycle.',
          '**Verify least-privilege replication ACLs:** Confirm the `MSOL_` (or Cloud Sync `gMSA`) account holds `Replicating Directory Changes` and `Replicating Directory Changes All` on the AD domain root — never `Domain Admins`.',
          '**Activate Identity Protection Leaked Credentials:** With PHS active, Entra continuously compares salted hashes against Microsoft dark-web breach corpora without ever storing or recovering cleartext passwords or raw MD4/NTLM hashes.',
        ],
        fieldTable: {
          title: 'Password Hash Sync (PHS) Cryptographic Transformation & Hybrid Auth Comparison',
          headers: ['Stage / Property', 'Cryptographic / Network Detail', 'Operational & Security Impact'],
          rows: [
            ['1. DC Replication (`MS-DRSR`)', 'Sync engine requests MD4 `unicodePwd` hash over encrypted RPC', 'Cleartext password never leaves lsass or enters the sync engine'],
            ['2. Sync Server Key Derivation', '10-byte random per-user salt + `1,000 iterations` of `PBKDF2-HMAC-SHA256`', 'Computationally irreversible to raw NTLM hash; blocks Pass-the-Hash from cloud'],
            ['3. Cloud Transit & Storage', '32-byte derived output encrypted via AES + TLS 1.2+ to Entra ID', 'Even hypothetical cloud verifier exposure cannot yield an on-prem NTLM hash'],
            ['4. ADFS / PTA DR Failover', '1-command cutover from Federated to Managed auth if ADFS farm dies', 'Eliminates multi-hour business outage during on-prem WAN/ADFS incidents'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Configure Outbound Service Bus Password Writeback & Minimum Password Age',
        where: 'Entra Connect → Optional features → Password writeback  |  Entra Portal → Password reset → On-premises integration',
        screenshots: [
          {
            src: 'screenshots/auth-onprem-smart-lockout.png',
            caption: 'Enabling on-premises SSPR Password Writeback and account unlock integration in Entra Password Reset settings',
          },
        ],
        clicks: [
          '**Enable outbound Azure Service Bus relay:** Check `Password writeback` in Entra Connect, then open `Protection → Password reset → On-premises integration` and check `Write back passwords with Microsoft Entra Connect cloud sync` (or Connect Sync) plus `Allow users to unlock accounts without resetting their password`.',
          '**Verify outbound TCP 443 to Service Bus:** Confirm firewalls/TLS inspection proxies bypass SSL decryption for `*.servicebus.windows.net` (`443`) — no inbound firewall ports are ever opened.',
          '**Delegate scoped AD writeback ACLs:** Grant the `MSOL_` connector account `Reset password`, `Change password`, `Write lockoutTime`, and `Write pwdLastSet` on `Descendant User objects` across synced user OUs.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Retire Legacy Seamless SSO (AZUREADSSOACC$) in Favor of PRT & Cloud Kerberos Trust',
        where: 'Entra Connect Server → AzureADSSO.psd1 (`Get-AzureADSSOStatus` / `Disable-AzureADSSOForest`)',
        screenshots: [
          {
            src: 'screenshots/orig-cloud_sync-1.png',
            caption: 'Replacing legacy domain-joined Seamless SSO Kerberos tickets with modern Primary Refresh Tokens (PRT) and WHfB Cloud Kerberos Trust',
          },
        ],
        clicks: [
          '**Audit `AZUREADSSOACC$` password age:** Legacy Seamless SSO creates an `AZUREADSSOACC$` computer object in AD whose Kerberos decryption key is shared with Entra ID. Unrotated keys allow an on-prem attacker who dumps `AZUREADSSOACC$` to forge Kerberos tickets (`Silver Ticket`) and mint Entra cloud tokens for synced users.',
          '**Verify modern PRT coverage first:** Confirm Windows 10/11 workstations are **Entra Joined** or **Hybrid Entra Joined** (`dsregcmd /status` → `AzureAdPrt : YES`). Devices with a Primary Refresh Token (PRT) already achieve native browser/app SSO without Seamless SSO.',
          '**Decommission `AZUREADSSOACC$` cleanly:** Disable Seamless SSO in Entra Connect (`Disable-AzureADSSOForest`) and delete the `AZUREADSSOACC$` computer account from Active Directory (`Remove-ADComputer -Identity AZUREADSSOACC`). If Seamless SSO must remain temporarily for legacy Windows Server RDS/down-level hosts, rotate `Update-AzureADSSOForest` every 30 days.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Every Hybrid AD Tenant (Including ADFS & PTA Environments)',
          text: 'Enable Password Hash Sync universally so Identity Protection can flag `leakedCredentials` risk events and so IAM responders can fail over from broken ADFS/PTA farms to Managed cloud auth in minutes. Retire `AZUREADSSOACC$` Seamless SSO wherever endpoints already carry an Entra Primary Refresh Token (PRT).',
        },
      ],
      exclusions: [
        {
          tag: 'TIER-0 KERBEROS RISK',
          color: 'rose',
          item: 'Never Leave Stale AZUREADSSOACC$ Computer Objects in Active Directory',
          note: 'Simply unchecking Seamless SSO in an old wizard or migrating sync servers often leaves the orphaned `AZUREADSSOACC$` account active in `CN=Computers`. Explicitly disable the feature and delete the AD computer object.',
        },
        {
          tag: 'AD PASSWORD POLICY TRAP',
          color: 'amber',
          item: 'On-Premises "Minimum Password Age > 0" Blocks Immediate Second SSPR Reset',
          note: 'Password Writeback enforces on-premises Fine-Grained Password Policies (PSO) and Default Domain Policy. Ensure users or helpdesks understand `Minimum password age = 1 day` rejects two user-driven resets within 24 hours unless reset via admin privilege (`Reset password` ACL).',
        },
      ],
      nuances: [
        {
          title: 'Triggering a Full Password Hash Resync When Individual Hashes Drift',
          body: 'If an individual user\'s password fails in Entra after an AD DC restore or replication lag, invoke the targeted PowerShell heartbeat/full password sync script (`Invoke-ADSyncSingleObjectPasswordSync` or toggling `$adConnector` PHS sync) rather than forcing a full directory `Initial` sync across 100,000 objects.',
        },
        {
          title: 'TLS Inspection Proxies Break Password Writeback Service Bus Sockets',
          body: 'Password Writeback relies on persistent AMQP-over-WebSockets (`TCP 443`) connections to `*.servicebus.windows.net`. Deep SSL inspection appliances that terminate and re-sign certificates break mutual pinning and throw `Event ID 33006 / 31012` on the Connect server.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Cloud SSPR fails with `SSPR_0029: Your organization hasn\'t properly configured on-premises password reset`',
        cause: 'The `MSOL_` AD connector account is missing `Reset password`, `Write pwdLastSet`, or `Write lockoutTime` permissions on the user\'s OU, or `adminCount=1` blocked inheritance on a formerly privileged AD user.',
        fix: 'Run `Set-ADSyncPasswordWritebackPermissions` against the target OU, and for former admins clear `adminCount` and re-enable ACL inheritance (`Include inheritable permissions`) in ADUC Security Advanced settings.',
      },
      {
        issue: 'Password Hash Sync stopped updating (`OnPremisesLastPasswordSyncDateTime` > 3 hours stale)',
        cause: 'PHS heartbeat stalled on the Connect server or `MSOL_` lost `Replicating Directory Changes All` after an AD Tier-0 ACL hardening script.',
        fix: 'Check Windows `Application` Event Log (`Source: Directory Synchronization`, Event IDs `611`, `656`, `657`), restore `Set-ADSyncPasswordHashSyncPermissions`, and restart `ADSync`.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(14d)
| where Category == "UserManagement" and (OperationName has "Reset password" or OperationName has "Change password")
| extend ResetResult = ResultDescription, Actor = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName))
| project TimeGenerated, OperationName, Actor, TargetUser=tostring(TargetResources[0].userPrincipalName), Result, ResetResult
| order by TimeGenerated desc`,
    diagnosticPs: `# Run on Active Directory / Entra Connect Server: Audit Seamless SSO status & AZUREADSSOACC$ key age
Get-ADComputer -Filter "Name -eq 'AZUREADSSOACC'" -Properties PasswordLastSet, Enabled, DistinguishedName |
    Select-Object Name, Enabled, PasswordLastSet, @{N='KeyAgeDays';E={[math]::Round(((Get-Date) - $_.PasswordLastSet).TotalDays, 1)}}, DistinguishedName

Import-Module "C:\\Program Files\\Microsoft Azure Active Directory Connect\\AzureADSSO.psd1" -ErrorAction SilentlyContinue
if (Get-Command Get-AzureADSSOStatus -ErrorAction SilentlyContinue) { Get-AzureADSSOStatus }`,
    deployPs: `# Option A (Recommended once PRT / WHfB Cloud Kerberos Trust is active): Retire Seamless SSO & delete AZUREADSSOACC$
Import-Module "C:\\Program Files\\Microsoft Azure Active Directory Connect\\AzureADSSO.psd1"
New-AzureADSSOAuthenticationContext
$Creds = Get-Credential # On-prem Domain Admin required solely for AZUREADSSOACC$ removal
Disable-AzureADSSOForest -OnPremCredentials $Creds
Remove-ADComputer -Identity "AZUREADSSOACC" -Confirm:$false

# Option B (Interim 30-day rotation if legacy down-level hosts still depend on Seamless SSO):
# Update-AzureADSSOForest -OnPremCredentials $Creds`,
  },

  {
    id: 'HYB-04',
    domainId: 'hybrid-sync',
    scenarioTag: '4. Sync Error Triage & Mass-Delete Brake',
    title: 'Hybrid Sync Error Triage, Soft/Hard Matching & Mass-Delete Brake',
    subtitle: '500-object Export Deletion Threshold, duplicate proxyAddresses remediation, non-routable .local UPNs & ImmutableId matching',
    oneLiner:
      'Enforces the 500-object export deletion threshold, resolves duplicate proxyAddresses conflicts, and controls soft-match versus ImmutableId hard-match.',
    license: 'Entra ID Free / P1',
    minRole: 'Hybrid Identity Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_Connect_Health/ConnectHealthMenuBlade/~/SyncErrors',
    steps: [
      {
        stepNumber: 1,
        title: 'Enforce & Triage the 500-Object Export Deletion Threshold Brake',
        where: 'Entra Connect Health → Sync services → Alerts  |  Synchronization Service Manager (miisclient.exe)',
        screenshots: [
          {
            src: 'screenshots/hyb-prevent-accidental-deletes.png',
            caption: 'Entra Connect Health alert triggered when an outbound export exceeds the 500-object deletion threshold (`stopped-deletion-threshold-exceeded`)',
          },
          {
            src: 'screenshots/hyb-sync-service-manager.png',
            caption: 'Inspecting Synchronization Service Manager (`miisclient.exe`) Operations tab for halted Export runs and pending Deletes',
          },
        ],
        clicks: [
          '**Verify the mass-delete brake is active:** Confirm `Prevent accidental deletes` is enabled at `500` objects (or lower, e.g. `150` for mid-market tenants) via `Get-ADSyncExportDeletionThreshold`. If someone accidentally unchecks a root OU or moves 2,000 users into an unsynced OU, Entra Connect halts the export with `stopped-deletion-threshold-exceeded`.',
          '**Inspect pending deletes before ever overriding:** Open `Synchronization Service Manager → Connectors → contoso.onmicrosoft.com - AAD → Search Connector Space`, set `Scope = Pending Export` and check **Delete**. Review the exact users/groups queued for deletion.',
          '**Fix unintended OU moves first:** If the deletions were accidental, restore the AD OU move or OU checkbox and run `Start-ADSyncSyncCycle -PolicyType Initial` (a domain or OU filtering change only takes effect after a full sync). Only disable the threshold temporarily for an approved M&A divestiture, then immediately re-enable `Enable-ADSyncExportDeletionThreshold -DeletionThreshold 500`.',
        ],
        copyValue: 'Start-ADSyncSyncCycle -PolicyType Delta',
      },
      {
        stepNumber: 2,
        title: 'Resolve AttributeValueMustBeUnique (proxyAddresses / UPN) & .local UPN Mismatches',
        where: 'Entra Connect Health → Sync Errors → Duplicate Attribute  |  Metaverse Search & Microsoft IdFix',
        screenshots: [
          {
            src: 'screenshots/hyb-export-errors-duplicate.png',
            caption: 'Entra Connect Health Sync Errors dashboard categorizing Duplicate Attribute (`proxyAddresses` / `UserPrincipalName`) export collisions',
          },
          {
            src: 'screenshots/hyb-mv-attribute-search.png',
            caption: 'Metaverse Search in `miisclient.exe` locating conflicting on-premises connector objects before export',
          },
        ],
        clicks: [
          '**Understand Duplicate Attribute Resiliency quarantine:** When two objects share an identical `userPrincipalName` or `smtp:` address inside `proxyAddresses`, Entra quarantines the conflicting value as `user+4digit@tenant.onmicrosoft.com` (or blocks export with `AttributeValueMustBeUnique`) until one object\'s attribute is deduplicated in on-prem AD.',
          '**Remediate duplicates at the AD source (`IdFix` / PowerShell):** Run `IdFix` or query AD `proxyAddresses` / `userPrincipalName` for the colliding address, remove the stale alias from the old contact/shared mailbox in AD, and run a `Delta` sync cycle.',
          '**Eliminate `.local` / `.corp` non-routable UPN suffixes:** Any AD user with `user@contoso.local` is rewritten by Entra to `user@contoso.onmicrosoft.com`, breaking email/UPN parity. Register your verified public domain under `Active Directory Domains and Trusts → UPN Suffixes` and bulk-flip AD UPNs to `@contoso.com`.',
        ],
        fieldTable: {
          title: 'Hybrid Identity Matching & Conflict Resolution Matrix',
          headers: ['Mechanism / Error', 'Trigger Attribute(s)', 'Behavior & Administrative Remediation'],
          rows: [
            ['Hard-Match (Authoritative)', '`ImmutableId` == Base64(`ms-DS-ConsistencyGuid` or `objectGUID`)', 'Exact cryptographic link between AD object and Entra object; survives UPN/email renames'],
            ['Soft-Match (Fallback)', '`userPrincipalName` or primary `SMTP:` in `proxyAddresses`', 'Links an unsynced cloud user to a new AD user only if `BlockSoftMatch` is disabled and user holds zero admin roles'],
            ['`AttributeValueMustBeUnique`', 'Duplicate `proxyAddresses` or `userPrincipalName`', 'Deduplicate in on-prem AD (or cloud-only M365 group/shared mailbox) and run `Delta` sync'],
            ['`InvalidSoftMatch`', 'SMTP matches an existing cloud object linked to a DIFFERENT `ImmutableId`', 'Purge orphaned object from Entra `Deleted users` (`Remove-MgDirectoryDeletedItem`) or fix AD duplicate'],
            ['Non-Routable `.local` UPN', 'AD UPN ends in unverified `.local` / `.internal` domain', 'Add verified routable UPN suffix in AD Domains & Trusts and update `Set-ADUser -UserPrincipalName`'],
          ],
        },
      },
      {
        stepNumber: 3,
        title: 'Control Soft-Match vs. Controlled ImmutableId Hard-Match Safely',
        where: 'Microsoft Graph PowerShell (`OnPremisesImmutableId`) & AD `ms-DS-ConsistencyGuid`',
        screenshots: [
          {
            src: 'screenshots/orig-cloud_sync-3.png',
            caption: 'Controlling source-anchor (`ms-DS-ConsistencyGuid`) matching between scoped Active Directory OUs and cloud objects',
          },
        ],
        clicks: [
          '**Check Entra recycle bin first on `InvalidSoftMatch`:** Soft-deleted users inside `Users → Deleted users` retain their `ImmutableId` and `proxyAddresses` for 30 days, blocking re-creation from a new AD object until restored or permanently purged.',
          '**Prefer `ms-DS-ConsistencyGuid` over `objectGUID`:** Ensure `ms-DS-ConsistencyGuid` is your configured Source Anchor so cross-forest AD migrations (`ADMT`) preserve `ms-DS-ConsistencyGuid` without orphaning Entra user profiles, OneDrive URLs, or Teams chats.',
          '**Execute controlled Hard-Match only when linking a pre-existing standard cloud mailbox:** Convert the AD user\'s GUID (`[Convert]::ToBase64String($adUser.ObjectGuid.ToByteArray())`), stamp `OnPremisesImmutableId` on the unprivileged cloud user via Graph, and run `Start-ADSyncSyncCycle -PolicyType Delta`. Never hard-match privileged role holders.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Day-2 Hybrid Directory Operations & M&A Domain Consolidations',
          text: 'Keep the export deletion threshold enabled permanently across every production Connect Sync server, run `Delta` cycles (never routine `Initial` cycles during business hours), and resolve duplicate `proxyAddresses` directly in Active Directory rather than attempting cloud edits on synced objects.',
        },
      ],
      exclusions: [
        {
          tag: 'NEVER LEAVE DISABLED',
          color: 'rose',
          item: 'Re-Enable Export Deletion Threshold Immediately Within the Same Change Window',
          note: 'Admins who run `Disable-ADSyncExportDeletionThreshold` for a bulk cleanup and forget to re-enable it leave the entire tenant one misclicked OU checkbox away from wiping all synced users, Teams memberships, and Exchange mailboxes.',
        },
        {
          tag: 'DELTA VS INITIAL',
          color: 'amber',
          item: 'Use `-PolicyType Delta` for Attribute & OU Fixes — Reserve `Initial` for Custom Sync Rule Changes',
          note: '`Start-ADSyncSyncCycle -PolicyType Initial` re-imports and re-evaluates every connector space object across all forests, taking hours on large directories and delaying urgent password/group updates.',
        },
      ],
      nuances: [
        {
          title: 'Entra Permanently Blocks Soft/Hard-Match Against Privileged Role Holders',
          body: 'To prevent on-premises AD privilege escalation into the cloud control plane, Entra ID rejects any soft-match or `ImmutableId` takeover attempt targeting an existing cloud user who holds an active or PIM-eligible Entra directory role, returning a `QuarantinedAttributeValueMustBeUnique` / role takeover block error.',
        },
        {
          title: 'Hidden Conflicts Inside Cloud-Only M365 Groups & Shared Mailboxes',
          body: 'When `IdFix` shows zero duplicates inside on-premises Active Directory yet Entra Connect still throws `AttributeValueMustBeUnique`, the colliding `smtp:` address almost always belongs to a **cloud-only Microsoft 365 Group**, **Teams channel address**, or **Entra Recycle Bin (`Deleted users`)** entry.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Sync halted with `stopped-deletion-threshold-exceeded` in Synchronization Service Manager',
        cause: 'Queued outbound Entra deletions exceeded the configured threshold (default `500`), typically caused by moving an OU out of scope or an HR script disabling/moving accounts in bulk.',
        fix: 'Inspect `Search Connector Space → Pending Export → Delete` in `miisclient.exe`. If unintentional, fix the OU scope and run `Start-ADSyncSyncCycle -PolicyType Delta`. If intentional, run `Disable-ADSyncExportDeletionThreshold`, execute one `Delta` cycle, and immediately run `Enable-ADSyncExportDeletionThreshold -DeletionThreshold 500`.',
      },
      {
        issue: 'Re-hired employee recreated as a brand-new AD account fails sync with `InvalidSoftMatch`',
        cause: 'The employee\'s previous Entra object still exists (active or in `Deleted users`) stamped with the old AD account\'s `ImmutableId`, while the new AD account has a different `objectGUID`.',
        fix: 'If the old cloud mailbox/profile must be preserved, restore the cloud user, clear or update `OnPremisesImmutableId` (or stamp the old decoded GUID into the new AD user\'s `ms-DS-ConsistencyGuid`), and run a `Delta` sync. If starting fresh, permanently delete the stale object from `Deleted users` first.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(7d)
| where LoggedByService == "Directory Synchronization" and Result != "success"
| extend TargetUPN = tostring(TargetResources[0].userPrincipalName), ErrorDetail = ResultDescription
| project TimeGenerated, OperationName, TargetUPN, Result, ErrorDetail
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Directory.Read.All" -NoWelcome
# Audit synced users carrying quarantined "+..." conflict UPNs, ".onmicrosoft.com" fallback UPNs, or DirSync provisioning errors
Get-MgUser -Filter "onPremisesSyncEnabled eq true" -All -Property DisplayName,UserPrincipalName,Mail,OnPremisesImmutableId,OnPremisesProvisioningErrors |
    Where-Object {
        $_.OnPremisesProvisioningErrors.Count -gt 0 -or
        $_.UserPrincipalName -match '\+[0-9a-zA-Z]+@' -or
        $_.UserPrincipalName -like '*.onmicrosoft.com'
    } | Select-Object DisplayName, UserPrincipalName, Mail, OnPremisesImmutableId,
        @{N='SyncErrors';E={($_.OnPremisesProvisioningErrors | ForEach-Object { "$($_.Category):$($_.PropertyCausingError)=$($_.Value)" }) -join '; '}} |
    Format-Table -AutoSize`,
    deployPs: `# Run on Entra Connect Sync Server: Enforce 500-object Accidental Mass-Delete Brake & trigger clean Delta Sync
Import-Module ADSync
Enable-ADSyncExportDeletionThreshold -DeletionThreshold 500
Get-ADSyncExportDeletionThreshold

# Controlled Base64 ImmutableId calculation helper for approved standard-user Hard-Match:
# $Guid = (Get-ADUser -Identity "jdoe").ObjectGuid
# $ImmutableId = [System.Convert]::ToBase64String($Guid.ToByteArray())
# Update-MgUser -UserId "jdoe@contoso.com" -OnPremisesImmutableId $ImmutableId

Start-ADSyncSyncCycle -PolicyType Delta`,
  },

  {
    id: 'GOV-02',
    domainId: 'governance-jml',
    scenarioTag: '2. Entitlement Access Packages & SoD',
    title: 'Entitlement Management Access Packages, Catalogs & Separation of Duties',
    subtitle: 'Delegated resource catalogs, multi-stage Manager + Owner approval, time-bound expiry, Incompatible Packages & B2B My Access',
    oneLiner:
      'Delegates resource catalogs, enforces multi-stage approvals and expiration, and prevents toxic privilege combinations with Incompatible Access Packages.',
    license: 'Entra ID P2 / Entra ID Governance',
    minRole: 'Identity Governance Administrator / Catalog Owner / Access Package Manager',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ERM/DashboardBlade/~/AccessPackages',
    steps: [
      {
        stepNumber: 1,
        title: 'Delegate Business-Unit Catalogs & Bundle Multi-Resource Roles',
        where: 'Identity governance → Entitlement management → Catalogs → + New catalog  |  Access packages → + New access package',
        screenshots: [
          {
            src: 'screenshots/gov-access-packages-list.png',
            caption: 'Entitlement Management Access Packages organized inside delegated business catalogs',
          },
          {
            src: 'screenshots/gov-ap-resource-roles.png',
            caption: 'Bundling Security Groups, Enterprise Application App Roles, and SharePoint Online Sites into one atomic Access Package',
          },
        ],
        clicks: [
          '**Create delegated domain catalogs:** Create separate catalogs per business domain (e.g., `CAT-Finance-ERP`, `CAT-Engineering-Prod`, `CAT-Partner-VendorPortal`) and assign `Catalog owners` + `Access package managers` so app teams govern access without holding directory-wide Entra admin roles.',
          '**Bundle specific App Roles, Groups & Sites:** Under `Resource roles`, attach the exact Enterprise App **App Role** (e.g. `SAP-AP-Approver`), supporting **Security / M365 Groups**, and **SharePoint Sites** (`Member` vs `Visitor`) so one approved request provisions the complete job bundle.',
          '**Keep `Enabled for external users` scoped per catalog:** Set `Enabled for external users = No` on internal Tier-1/Finance catalogs so B2B partner policies can never be accidentally attached.',
        ],
        fieldTable: {
          title: 'Entitlement Management Request Policy & Governance Pattern Matrix',
          headers: ['Policy Audience', 'Approval Chain', 'Expiration & Renewal', 'Typical Enterprise Use Case'],
          rows: [
            ['Internal Workforce (`Specific groups / All members`)', '2-Stage: Stage 1 `Manager` (fallback IAM) → Stage 2 `Resource Owner`', '180 days; users may request extension (re-triggers approval)', 'Sensitive internal SaaS apps, Finance ERP roles, Engineering prod read'],
            ['External B2B Partners (`Connected organizations`)', '2-Stage: Stage 1 `External Sponsor` / Partner Lead → Stage 2 `Internal Sponsor`', '90 days max; auto-block & purge B2B guest when last package expires', 'Vendor project teams self-requesting via `myaccess.microsoft.com/<domain>`'],
            ['Automated HR / Direct Admin Assignment', 'None (Direct/Rule assignment policy)', 'Tied to HR attribute rule or explicit project end date', 'Day-1 departmental birthright bundles backed by dynamic attribute rules'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Configure Multi-Stage Approval, B2B Connected Orgs & Time-Bound Expiration',
        where: 'Access packages → [Package] → Policies → Requests & Lifecycle',
        screenshots: [
          {
            src: 'screenshots/gov-ap-multistage-approval.png',
            caption: 'Configuring multi-stage approval (Stage 1 Manager + Fallback, Stage 2 Resource Owner) with mandatory requestor justification',
          },
          {
            src: 'screenshots/gov-ap-lifecycle-expiration.png',
            caption: 'Enforcing deterministic assignment expiration (days or fixed project date) and re-approval on extension requests',
          },
        ],
        clicks: [
          '**Configure multi-stage approval with fallback:** Enable `Require approval = Yes`, `Require requestor justification = Yes`, and `How many stages = 2`. Set Stage 1 to `Manager as approver` (always populate a **Fallback approver** for users with blank `manager` attributes) and Stage 2 to the data/application owner group.',
          '**Publish external partner policy via Connected Organizations:** For vendor packages, create a separate policy selecting `For users not in your directory → Specific connected organizations`, allowing employees of `@trustedpartner.com` to request access at `https://myaccess.microsoft.com/contoso.com` without pre-existing guest accounts.',
          '**Enforce non-permanent lifecycle:** Under `Lifecycle → Expiration`, set `Access package assignments expire = Number of days` (`90` for guests, `180` for employees) and enable `Require approval to grant extension = Yes`.',
        ],
        copyValue: 'https://myaccess.microsoft.com',
      },
      {
        stepNumber: 3,
        title: 'Enforce Separation of Duties (SoD) with Incompatible Access Packages',
        where: 'Access packages → [Package] → Incompatible access packages → + Add access package',
        screenshots: [
          {
            src: 'screenshots/gov-ap-incompatible-sod.png',
            caption: 'Linking mutually exclusive Access Packages (or existing groups) to enforce SOX Separation of Duties',
          },
          {
            src: 'screenshots/gov-ap-sod-blocked.png',
            caption: 'My Access portal automatically blocking an employee request that violates Separation of Duties incompatibility rules',
          },
        ],
        clicks: [
          '**Map toxic privilege pairs (SOX / ISO 27001 SoD):** Open `AP-Finance-VendorMasterCreate → Incompatible access packages` and add `AP-Finance-PaymentApproval` (plus any legacy direct-assigned AD/Entra security groups granting equivalent rights under `Incompatible groups`).',
          '**Configure both directions:** Each incompatibility is one-way. Marking Package B as incompatible on Package A blocks users who hold B from requesting A. To also stop users who hold A from requesting B, add A as incompatible on Package B as well.',
          '**Audit pre-existing overlap before enforcement:** Incompatible package checks block **new** requests at request time; run an Access Review or Graph overlap audit to remediate users who already held both entitlements via legacy direct group membership.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Eliminating Standing Ticket-Queue Entitlements & SOX Audit Findings',
          text: 'Replace manual IT Service Desk group-addition tickets and ad-hoc B2B email invitations with catalog-governed Access Packages so every entitlement carries an immutable justification, dual approval trail, SoD check, and deterministic expiration date.',
        },
      ],
      exclusions: [
        {
          tag: 'DIRECT GROUP BYPASS',
          color: 'rose',
          item: 'Lock Underlying Target Groups Against Manual Out-of-Band Member Additions',
          note: 'If group owners keep adding users directly to `SG-SAP-PaymentApprovers` in Entra Groups rather than routing through the Access Package, those direct members bypass SoD checks and expiration timers. Remove ad-hoc group owners so Entitlement Management is the sole writer.',
        },
        {
          tag: 'MISSING MANAGER TRAP',
          color: 'amber',
          item: 'Always Define a Fallback Approver When Stage 1 Uses "Manager as Approver"',
          note: 'Contractors, executives, or newly synced AD users missing the `manager` attribute stall indefinitely or fail request routing if no fallback approver security group is configured on Stage 1.',
        },
      ],
      nuances: [
        {
          title: 'Automatic B2B Guest Cleanup When External Access Packages Expire',
          body: 'Under `Identity governance → Entitlement management → Settings → Manage external users\' lifecycle`, set `Block external user from signing in to this directory = Yes` and `Remove external user → Number of days before removing external user from this directory = 30`. When a partner\'s final Access Package expires, Entra automatically disables their B2B account and purges it 30 days later.',
        },
        {
          title: 'PIM for Groups Integration Inside Access Packages',
          body: 'Access Packages can assign users as **Eligible** (rather than Active) members of a **PIM for Groups** privileged group, combining 180-day Entitlement Management recertification with 4-hour Just-In-Time MFA/Auth-Context activation.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'External B2B partner browsing `https://myaccess.microsoft.com` sees zero packages ("No access packages available")',
        cause: 'External users not yet invited into your tenant must append your tenant domain hint (`https://myaccess.microsoft.com/contoso.com` or `?tenantId=<GUID>`), otherwise My Access opens against their own home tenant.',
        fix: 'Distribute the tenant-scoped portal URL `https://myaccess.microsoft.com/<your-verified-domain>` and confirm the catalog has `Enabled for external users = Yes` with an active external request policy.',
      },
      {
        issue: 'Access Package request approved, yet assignment stays stuck in `Delivering` or fails with `ResourceDeliveryFailed`',
        cause: 'Target SharePoint site owner deleted/changed site URL, or target group is an on-premises AD-synced group (Entitlement Management can only write to cloud-authored Security / M365 Groups).',
        fix: 'Inspect `Access package → Assignments → [User] → Request details` and convert legacy AD-synced app groups to cloud-native Entra Security Groups (or use Group Writeback v2 in Cloud Sync if AD DS still consumes the group).',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where LoggedByService == "EntitlementManagement"
| where OperationName has_any ("Fulfill access package assignment request", "Request denied", "Incompatible", "Expire access package assignment")
| extend Actor = coalesce(tostring(InitiatedBy.user.userPrincipalName), tostring(InitiatedBy.app.displayName)),
         Package = tostring(TargetResources[0].displayName)
| project TimeGenerated, OperationName, Actor, Package, Result, ResultDescription
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "EntitlementManagement.Read.All" -NoWelcome
# Audit all Access Packages, their Catalog, Incompatible SoD Package count, and whether any policy allows Never-Expiring access
Get-MgEntitlementManagementAccessPackage -All -ExpandProperty "Catalog,IncompatibleAccessPackages,AssignmentPolicies" | ForEach-Object {
    $NoExpiryPolicies = @($_.AssignmentPolicies | Where-Object { $_.Expiration.Type -eq "noExpiration" }).Count
    [PSCustomObject]@{
        AccessPackage      = $_.DisplayName
        Catalog            = $_.Catalog.DisplayName
        Hidden             = $_.IsHidden
        IncompatibleCount  = $_.IncompatibleAccessPackages.Count
        PoliciesCount      = $_.AssignmentPolicies.Count
        NeverExpireRisk    = ($NoExpiryPolicies -gt 0)
    }
} | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "EntitlementManagement.ReadWrite.All" -NoWelcome
# Link two mutually toxic Access Packages as Incompatible (Separation of Duties enforcement)
$PkgVendorCreateId  = "<ACCESS-PACKAGE-ID-VENDOR-CREATE>"
$PkgPaymentApproveId = "<ACCESS-PACKAGE-ID-PAYMENT-APPROVE>"

New-MgEntitlementManagementAccessPackageIncompatibleAccessPackageByRef -AccessPackageId $PkgVendorCreateId -BodyParameter @{
    "@odata.id" = "https://graph.microsoft.com/v1.0/identityGovernance/entitlementManagement/accessPackages/$PkgPaymentApproveId"
}`,
  },

  {
    id: 'GOV-03',
    domainId: 'governance-jml',
    scenarioTag: '3. Access Reviews for Roles, CA Groups & Guests',
    title: 'Recurring Access Reviews for PIM Roles, CA Exclusions & B2B Guests',
    subtitle: 'Fail-closed quarterly recertification, 30-day inactive sign-in helpers, Auto-Apply & 30-day guest block-then-delete',
    oneLiner:
      'Automates recurring recertification across PIM roles, Conditional Access exclusion groups, and B2B guests with fail-closed auto-removal.',
    license: 'Entra ID P2 / Entra ID Governance',
    minRole: 'Identity Governance Administrator / User Administrator / Privileged Role Administrator (for Role Reviews)',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_ERM/DashboardBlade/~/AccessReviews',
    steps: [
      {
        stepNumber: 1,
        title: 'Scope High-Value Reviews: CA Exclusion Groups, All M365 Guest Groups & PIM Roles',
        where: 'Identity governance → Access reviews → + New access review  |  PIM → Microsoft Entra roles → Access reviews',
        screenshots: [
          {
            src: 'screenshots/gov-ar-select-scope.png',
            caption: 'Scoping an automated multi-group Access Review to all Microsoft 365 Groups containing external B2B Guest users',
          },
        ],
        clicks: [
          '**Review Scope 1 — Every Conditional Access Exclusion Group:** Select `Teams + Groups → Select Teams + groups`, add every temporary CA exclusion group (e.g. `SG-CA-Exclude-MFA-Temp`, `SG-CA-Exclude-GeoTravel`), and scope to `All users`. Explicitly omit `SG-Tier0-BreakGlass` from auto-removal reviews.',
          '**Review Scope 2 — Tenant-Wide B2B Guests Across All M365 Groups:** Select `Teams + Groups → All Microsoft 365 Groups with Guest users` (automatically enrolls future Teams created later) and set User Scope to `Guest users only`.',
          '**Review Scope 3 — Privileged PIM Directory & Azure Roles:** Open `Privileged Identity Management → Microsoft Entra roles → Access reviews → + New` and target Tier-0/Tier-1 roles (`Global Administrator`, `Privileged Role Administrator`, `Conditional Access Administrator`, `Application Administrator`) across both **Eligible** and **Active** assignments.',
        ],
        fieldTable: {
          title: 'Enterprise Access Review Cadence & Fail-Closed Configuration Matrix',
          headers: ['Target Resource Scope', 'Reviewers & Fallback', 'Cadence & Duration', 'Fail-Closed Completion Action'],
          rows: [
            ['CA Exclusion Security Groups', 'Security IAM Leads (never self-review)', 'Monthly (7-day review window)', '`Auto apply = Yes` + `If no response = Remove access`'],
            ['All M365 Groups / Teams (Guests Only)', 'Group Owners → Fallback: IAM Governance Group', 'Quarterly (14-day review window)', '`Auto apply = Yes` + `Remove access` → 30-day block then tenant purge'],
            ['Tier-0 / Tier-1 PIM Directory Roles', 'CISO / IAM Architecture Leads (or Manager + Stage 2 Security)', 'Quarterly (10-day review window)', '`Auto apply = Yes` + `Take recommendations` or `Remove access` (exclude Break-Glass)'],
            ['High-Privilege Workload SPN / App Owners', 'Application Security Team', 'Semi-Annual (14-day window)', 'Manual remediation ticket + owner attestation'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Enable 30-Day Inactive Sign-In Decision Helpers & Multi-Stage Reviewers',
        where: 'Access reviews → + New access review → Reviews tab (Reviewers, Recurrence & Decision helpers)',
        screenshots: [
          {
            src: 'screenshots/gov-ar-decision-helpers.png',
            caption: 'Enabling 30-day inactive sign-in and user-to-group affiliation decision helpers to stop blind rubber-stamping',
          },
        ],
        clicks: [
          '**Eliminate rubber-stamping with Decision Helpers:** Under `Reviewer decision helpers`, enable `No sign-in within 30 days` (flags users inactive in the tenant or application for >30 days with an automatic **Deny** recommendation) and `User-to-group affiliation` (Entra ID Governance ML peer-group outlier signal).',
          '**Assign accountable reviewers + mandatory fallback:** For guest Teams reviews, choose `Group owners` and define **Fallback reviewers** (`SG-IAM-Governance-Reviewers`) so ownerless Microsoft 365 Groups never stall.',
          '**Use Multi-Stage Review for high-volume guest hygiene:** Configure Stage 1 = `Users review their own access` (3 days; dormant external vendors who ignore the email drop out automatically) and Stage 2 = `Group owners` reviewing only `Approve` responses from Stage 1.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Enforce Fail-Closed Auto-Apply & 30-Day Guest Block-Then-Delete',
        where: 'Access reviews → + New access review → Settings tab (Upon completion settings)',
        screenshots: [
          {
            src: 'screenshots/gov-ar-completion-autoapply.png',
            caption: 'Enforcing Auto-Apply results, "If reviewers don\'t respond = Remove access", and 30-day B2B guest block-before-delete',
          },
        ],
        clicks: [
          '**Turn on Auto-Apply:** Check `Auto apply results to resource = Enabled`. Without Auto-Apply, denied users retain full group/role membership after the review closes unless an admin manually clicks Apply.',
          '**Fail closed on reviewer silence:** Set `If reviewers don\'t respond` to `Remove access` (or `Take recommendations`, which denies 30-day inactive accounts). Never leave sensitive CA exclusion or guest reviews on `No change`.',
          '**Enable 30-day Guest Block-Then-Delete:** For B2B guest directory/all-group reviews, set `Action to apply on denied guest users` to `Block user from signing in for 30 days, then remove user from the tenant` — immediately revoking access while preserving a 30-day soft-recovery window before hard object deletion.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Continuous Least-Privilege Hygiene (CIS M365 / ISO 27001 A.5.18 / SOC 2 CC6.2)',
          text: 'Deploy recurring fail-closed Access Reviews on all Conditional Access exclusion groups (monthly), external B2B guests (quarterly), and PIM privileged roles (quarterly) so temporary operational exceptions and completed vendor engagements decay back to zero privilege automatically.',
        },
      ],
      exclusions: [
        {
          tag: 'BREAK-GLASS PROTECTION',
          color: 'rose',
          item: 'Never Subject Break-Glass Accounts or SG-Tier0-BreakGlass to Idle Auto-Removal',
          note: 'Emergency access accounts intentionally have >30 days of zero sign-in activity between quarterly tests. Including them in an Access Review configured with `Take recommendations` or `Remove access` strips Global Admin or removes them from CA MFA exclusion silently.',
        },
        {
          tag: 'ON-PREM SYNCED GROUPS',
          color: 'amber',
          item: 'Auto-Apply Cannot Remove Members from On-Premises AD-Synced Groups Directly',
          note: 'If you run an Access Review on an AD-synced group (`onPremisesSyncEnabled = true`), Entra logs the `Deny` decision in Audit Logs, but `Auto apply` fails because AD DS owns membership. Migrate CA exclusion and guest-access groups to cloud-native Entra groups.',
        },
      ],
      nuances: [
        {
          title: 'Licensing Nuance: Reviewers vs. Reviewed Users',
          body: 'Entra ID P2 (or Entra ID Governance) licensing is required for **reviewers** (and features like inactive sign-in helpers / dynamic guest reviews); external B2B guests being reviewed are covered under Microsoft\'s MAU / Entra External ID guest governance model when properly licensed for the internal reviewer base — verify your tenant P2/Governance seat count matches active reviewers + governed member scope.',
        },
        {
          title: 'Inactive Sign-In Helper Evaluates Tenant-Wide vs. Application-Scoped Sign-Ins',
          body: 'On a Group or Role review, the `30-day` helper evaluates the user\'s last interactive or non-interactive sign-in **anywhere in the tenant**. On an **Enterprise Application** Access Review, the helper evaluates sign-in activity **specifically to that target application**, making app-scoped reviews ideal for reclaiming unused SaaS seats (Salesforce, ServiceNow, Adobe).',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Access Review completed with `Deny` decisions, yet denied users remain inside the Security Group',
        cause: 'Either `Auto apply results to resource` was left unchecked, or the target group is synchronized from on-premises Active Directory (`Request_BadRequest: Cannot update a mail-enabled or on-premises synced group`).',
        fix: 'Check `Access reviews → [Review] → Results` for apply errors. For cloud groups without Auto-Apply, click **Apply** manually and edit the series definition to enable `Auto apply`. For AD-synced groups, recreate the exception/app group as a cloud-native Entra Security Group.',
      },
      {
        issue: 'M365 Group Guest review stalled with 0% responses because the original Team creator left the company',
        cause: 'The Microsoft 365 Group had zero active `Owners` and `Fallback reviewers` were not configured on the Access Review series.',
        fix: 'Configure `Fallback reviewers` (`SG-IAM-Governance-Reviewers`) under `Upon completion / Reviewers` on the series definition and deploy an ownerless M365 Group governance policy.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(90d)
| where LoggedByService == "AccessReviews"
| where OperationName in ("Apply access review", "Delete member from group", "Remove member from role", "Block user from signing-in")
| extend Target = tostring(TargetResources[0].userPrincipalName), Resource = tostring(TargetResources[1].displayName)
| project TimeGenerated, OperationName, Target, Resource, Result, ResultDescription
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "AccessReview.Read.All" -NoWelcome
# Audit Access Review definitions for weak settings (AutoApply disabled or DefaultDecision == 'None' / 'Approve')
Get-MgIdentityGovernanceAccessReviewDefinition -All | ForEach-Object {
    [PSCustomObject]@{
        ReviewName        = $_.DisplayName
        Status            = $_.Status
        Recurrence        = $_.Settings.Recurrence.Pattern.Type
        AutoApply         = $_.Settings.AutoApplyDecisionsEnabled
        IfNoResponse      = $_.Settings.DefaultDecision
        HelpersEnabled    = $_.Settings.RecommendationsEnabled
        LookbackWindow    = $_.Settings.RecommendationLookBackDuration
    }
} | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "AccessReview.ReadWrite.All", "Group.Read.All" -NoWelcome
# Create a Monthly Fail-Closed Access Review on a Conditional Access Exclusion Group (Auto-Apply + Remove if No Response)
$CaExcludeGroupId  = "<CA-EXCLUSION-GROUP-OBJECT-ID>"
$IamReviewerUserId = "<IAM-LEAD-USER-OBJECT-ID>"

New-MgIdentityGovernanceAccessReviewDefinition -BodyParameter @{
    displayName = "GOV03-Monthly-CA-Exclusion-Group-Recertification"
    descriptionForReviewers = "Approve ONLY active documented tickets requiring temporary CA exclusion. Silence revokes access."
    scope = @{
        "@odata.type" = "#microsoft.graph.accessReviewQueryScope"
        query         = "/groups/$CaExcludeGroupId/members"
        queryType     = "MicrosoftGraph"
    }
    reviewers = @( @{ query = "/users/$IamReviewerUserId"; queryType = "MicrosoftGraph" } )
    settings = @{
        mailNotificationsEnabled        = $true
        reminderNotificationsEnabled    = $true
        justificationRequiredOnApproval = $true
        defaultDecisionEnabled          = $true
        defaultDecision                 = "Deny"
        autoApplyDecisionsEnabled       = $true
        recommendationsEnabled          = $true
        recommendationLookBackDuration  = "P30D"
        instanceDurationInDays          = 7
        recurrence = @{
            pattern = @{ type = "absoluteMonthly"; interval = 1; dayOfMonth = 1 }
            range   = @{ type = "noEnd"; startDate = (Get-Date).ToString("yyyy-MM-dd") }
        }
    }
}`,
  },

  {
    id: 'GOV-04',
    domainId: 'governance-jml',
    scenarioTag: '4. Lifecycle Workflows Mover & Hostile Leaver',
    title: 'Lifecycle Workflows for Mover Role Transitions & Hostile Leaver Offboarding',
    subtitle: 'UTC employeeLeaveDateTime precision, <60s Run-on-Demand kill-switch, Mover privilege stripping & Logic App extensions',
    oneLiner:
      'Executes on-demand hostile offboarding, prevents UTC leave-date traps, strips prior department access on Mover changes, and invokes Logic Apps.',
    license: 'Entra ID Governance',
    minRole: 'Lifecycle Workflows Administrator / Identity Governance Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_LifecycleWorkflows/WorkflowsMenuBlade/~/Workflows',
    steps: [
      {
        stepNumber: 1,
        title: 'Harden Scheduled Leaver (employeeLeaveDateTime UTC) & Hostile "Run on Demand" Kill-Switch',
        where: 'Identity governance → Lifecycle Workflows → + Create workflow → Real-time employee termination / Offboard an employee',
        screenshots: [
          {
            src: 'screenshots/gov-lcw-templates.png',
            caption: 'Selecting built-in Joiner, Mover, and Real-Time / Scheduled Leaver templates in Entra Lifecycle Workflows',
          },
          {
            src: 'screenshots/gov-lcw-tasks-offboard.png',
            caption: 'Ordering atomic Leaver offboarding tasks: Disable account, Revoke refresh tokens, Remove groups/packages, and Remove licenses',
          },
        ],
        clicks: [
          '**Fix HR `employeeLeaveDateTime` UTC shift-end mapping:** Ensure Workday / SuccessFactors / HR inbound provisioning writes `employeeLeaveDateTime` in full ISO-8601 UTC (`YYYY-MM-DDTHH:mm:ssZ`) mapped to the employee\'s **local end-of-shift** (e.g. `23:00:00Z` for 5:00 PM US Central) — never midnight `00:00:00Z`.',
          '**Order atomic T+0 Leaver tasks sequentially:** Configure tasks in strict containment order: `(1) Disable user account` → `(2) Revoke all refresh tokens` (triggers CAE immediate session rejection across Exchange/SharePoint/Teams/Graph) → `(3) Remove user from all groups` → `(4) Remove all access package assignments` → `(5) Cancel all pending access package requests` → `(6) Remove all licenses`.',
          '**Create a dedicated Hostile Leaver workflow (`Run on demand`):** Scheduled workflows evaluate every `1–3 hours`. Maintain a dedicated `LCW-Leaver-Immediate-Hostile` workflow so HR/SOC responders can select a user, click **Run on demand**, and execute all 6 containment tasks in under 60 seconds.',
        ],
        fieldTable: {
          title: 'employeeLeaveDateTime Timezone Trap & Lifecycle Execution Timing Matrix',
          headers: ['Scenario / HR Feed Value', 'Employee Local Timezone', 'Actual Execution Window (UTC)', 'Operational Outcome'],
          rows: [
            ['Naive Date-Only (`2026-12-18T00:00:00Z`)', 'New York (`UTC-5` EST)', 'Dec 17 at 7:00 PM EST (Night BEFORE last day)', 'Premature lockout 22 hours early during final workday'],
            ['Shift-End Mapped (`2026-12-18T22:00:00Z`)', 'New York (`UTC-5` EST)', 'Dec 18 at 5:00 PM EST (+ workflow schedule interval)', 'Clean end-of-shift offboarding without morning disruption'],
            ['Shift-End Mapped (`2026-12-18T07:00:00Z`)', 'Sydney (`UTC+11` AEDT)', 'Dec 18 at 6:00 PM AEDT', 'Accurate APAC end-of-day termination'],
            ['Hostile Walk-Out (`Run on demand`)', 'Any global location', 'Immediate (<60 seconds upon click / Graph POST)', 'Bypasses 1–3h scheduler for active insider-threat containment'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Build Mover Workflows on department / jobTitle Change to Strip Privilege Creep',
        where: 'Lifecycle Workflows → + Create workflow → Mover → Trigger details (`Attribute changes`)',
        screenshots: [
          {
            src: 'screenshots/gov-lcw-scope-filter.png',
            caption: 'Configuring attribute-change trigger (`department` or `jobTitle`) and rule-based execution scope filters',
          },
        ],
        clicks: [
          '**Trigger on `department` or `jobTitle` mutation:** Choose trigger type `Attribute changes` and monitor `department` (and optionally `jobTitle` or `costCenter`). Scope rule to `userType eq \'Member\'` and `accountEnabled eq true`.',
          '**Strip accumulated non-dynamic access:** When an engineer transfers from `Payments Engineering` to `Marketing Analytics`, dynamic groups update automatically, **but static security groups and manually approved Access Packages persist forever** ("privilege creep"). Add Mover tasks to remove targeted prior-department Access Packages / static groups and send a review alert email to both old and new managers.',
          '**Pair with Custom Logic App for fine-grained diffing:** Invoke a Custom Task Extension that snapshots non-birthright static groups and opens a 7-day targeted Access Review or removes non-baseline groups.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Extend JML with Managed-Identity Azure Logic App Custom Task Extensions',
        where: 'Lifecycle Workflows → Custom extensions → + Add a custom extension (Azure Logic Apps)',
        screenshots: [
          {
            src: 'screenshots/orig-access_rev-1.png',
            caption: 'Integrating Identity Governance Lifecycle Workflows with Azure Logic Apps custom task extensions',
          },
        ],
        clicks: [
          '**Provision Logic App via Custom Extension wizard:** Select `Launch and continue` (fire-and-forget) or `Launch and wait` (blocks subsequent tasks up to callback timeout until Logic App posts completion status back to Graph).',
          '**Authenticate exclusively via System-Assigned Managed Identity:** Never store client secrets inside Logic App HTTP actions. Assign the Logic App\'s **System-Assigned Managed Identity** exact least-privilege Graph/Intune roles (e.g. `DeviceManagementManagedDevices.PrivilegedOperations.All` to issue Intune `retire` / `wipe` on hostile termination, or Exchange Online RBAC to convert user mailbox to shared mailbox and remove mobile EAS partnerships).',
          '**Close ITSM / Hardware Recovery loop:** Have the Logic App automatically create a ServiceNow laptop-retrieval & physical-badge deactivation ticket assigned to Corporate Security + Facilities.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Eliminating Orphaned Ex-Employee Sessions & Cross-Department Privilege Accumulation',
          text: 'Pair HR-driven Inbound Provisioning (Workday, SAP SuccessFactors, BambooHR/SCIM) directly with Scheduled + On-Demand Leaver and Mover Lifecycle Workflows so no departed employee retains an active refresh token and no internal transfer accumulates multi-department data access.',
        },
      ],
      exclusions: [
        {
          tag: 'TIER-0 SCOPE GUARD',
          color: 'rose',
          item: 'Exclude Break-Glass & Service Accounts via Explicit Rule Scope (`accountEnabled` / `userType` / Naming Filter)',
          note: 'Scope every Lifecycle Workflow with a strict rule filter (e.g., `employeeId ne null and not(startsWith(userPrincipalName, \'bg-\'))`) so administrative or service accounts can never match an HR attribute bulk update.',
        },
        {
          tag: 'HYBRID GROUP LIMITATION',
          color: 'amber',
          item: 'Built-In "Remove User from All Groups" Strips Cloud Groups Only — Use Logic App / Hybrid Agent for On-Prem AD Groups',
          note: 'The native `Remove user from all groups` task removes Entra cloud-authored Security and M365 Groups (and skips dynamic groups, which drop once `accountEnabled = false` or `department` changes). For on-prem AD DS groups and `accountDisabled` in AD, ensure HR Inbound Provisioning disables the AD user directly or invoke a Hybrid Runbook Worker from your Custom Task Extension.',
        },
      ],
      nuances: [
        {
          title: 'Order Matters: Disable Account BEFORE Revoking Refresh Tokens & Removing Licenses',
          body: 'If a workflow revokes refresh tokens **before** setting `AccountEnabled = false`, an active desktop Outlook/Teams client with cached credentials or WHfB can silently re-authenticate in the 2-second gap and mint a brand-new refresh token. Always place `Disable user account` as Task #1 and `Revoke all refresh tokens` as Task #2. Likewise, if converting an Exchange mailbox to a Shared Mailbox or placing Litigation Hold via Logic App, execute that task **before** `Remove all licenses` runs.',
        },
        {
          title: 'Workflow Execution Frequency (`1–3 hours`) vs. Continuous Access Evaluation (CAE)',
          body: 'Scheduled workflows poll on your tenant\'s configured `Workflow schedule` (`1` to `24` hours, default `3` hours; reduce to `1 hour` under `Lifecycle Workflows → Workflow settings`). Once the `Disable user account` + `Revoke all refresh tokens` tasks execute, CAE-capable workloads (Exchange Online, SharePoint Online, Teams, MS Graph) reject existing access tokens in near real time instead of waiting out the remaining 60-minute JWT lifetime.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Employee disabled at 7:00 PM the night BEFORE their final scheduled day in US Eastern / Pacific',
        cause: 'HR connector wrote a date-only string converted to `YYYY-MM-DDT00:00:00Z` (midnight UTC), which corresponds to 7:00 PM EST / 4:00 PM PST the preceding calendar evening.',
        fix: 'Update the Workday/SuccessFactors inbound attribute mapping expression using `FormatDateTime` / `DateAdd` to append the worker\'s location shift-end UTC offset (e.g. `T23:59:00Z` or regional office close UTC hour).',
      },
      {
        issue: '`Remove user from all groups` task reports `Partial failure` in Workflow History Runs',
        cause: 'The user belonged to **Dynamic Membership Groups** or **On-Premises AD-Synced Groups**, which cannot be modified via direct cloud group-member DELETE calls.',
        fix: 'Inspect task details in `Workflow history`: dynamic cloud groups automatically drop membership once `accountEnabled eq false` is evaluated in the rule, while on-prem AD group removal must happen in AD DS via HR-to-AD provisioning or Hybrid Runbook.',
      },
    ],
    diagnosticKql: `AuditLogs
| where TimeGenerated > ago(30d)
| where LoggedByService == "LifecycleWorkflows"
| extend TargetUser = tostring(TargetResources[0].userPrincipalName), Workflow = tostring(AdditionalDetails[0].value)
| project TimeGenerated, OperationName, Workflow, TargetUser, Result, ResultDescription
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "LifecycleWorkflows.Read.All" -NoWelcome
# Audit all Lifecycle Workflows, enabled state, trigger category, and failed user runs over recent executions
Get-MgIdentityGovernanceLifecycleWorkflow -All -ExpandProperty "Tasks" | ForEach-Object {
    [PSCustomObject]@{
        WorkflowName = $_.DisplayName
        Category     = $_.Category
        IsEnabled    = $_.IsEnabled
        Scheduled    = $_.IsSchedulingEnabled
        TaskCount    = $_.Tasks.Count
    }
} | Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "LifecycleWorkflows.ReadWrite.All" -NoWelcome
# Trigger Immediate Hostile Termination ("Run on Demand" <60s) via Microsoft Graph for a target User Object ID
$HostileLeaverWorkflowId = "<LEAVER-WORKFLOW-GUID>"
$TerminatedUserObjectId  = "<TARGET-USER-OBJECT-ID>"

$ActivateUri = "https://graph.microsoft.com/v1.0/identityGovernance/lifecycleWorkflows/workflows/$HostileLeaverWorkflowId/activate"
$Payload     = @{ subjects = @( @{ id = $TerminatedUserObjectId } ) } | ConvertTo-Json -Depth 4
Invoke-MgGraphRequest -Method POST -Uri $ActivateUri -Body $Payload`,
  },

  {
    id: 'AUTH-03',
    domainId: 'auth-passwordless',
    scenarioTag: '3. SSPR Hardening & Entra Smart Lockout',
    title: 'Self-Service Password Reset Hardening, Registration Campaigns & Smart Lockout',
    subtitle: '2-gate strong SSPR, banning security questions, Authenticator registration nudges & familiar-vs-unfamiliar IP lockout buckets',
    oneLiner:
      'Requires two strong SSPR verification methods, nudges Authenticator enrollment via Registration Campaigns, and separates attacker IPs with Smart Lockout.',
    license: 'Entra ID P1 / P2 (SSPR Writeback, Registration Campaign & Custom Smart Lockout)',
    minRole: 'Authentication Policy Administrator',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/PasswordResetMenuBlade/~/Properties',
    steps: [
      {
        stepNumber: 1,
        title: 'Enforce 2-Method SSPR Verification & Eliminate Security Questions',
        where: 'Protection → Password reset → Properties & Authentication methods',
        screenshots: [
          {
            src: 'screenshots/auth-sspr-enable-group.png',
            caption: 'Scoping Self-Service Password Reset (SSPR) in Entra Password Reset Properties',
          },
          {
            src: 'screenshots/auth-sspr-reset-portal.png',
            caption: 'Hardened SSPR portal (`passwordreset.microsoftonline.com`) requiring two independent verification gates',
          },
        ],
        clicks: [
          '**Mandate 2 independent reset gates:** Open `Protection → Password reset → Authentication methods` and set `Number of methods required to reset = 2` (CIS M365 Level 1). Requiring only `1` method allows anyone who intercepts a single SMS or alternate email code to reset the user\'s primary corporate password.',
          '**Ban `Security questions` and `Office phone`:** Uncheck `Security questions` permanently — static answers ("mother\'s maiden name", "first school") are trivially harvested from LinkedIn/OSINT or internal HR directories. Uncheck `Office phone` for remote/hybrid workers.',
          '**Verify Combined Registration (`aka.ms/mysecurityinfo`):** Because modern tenants use **Combined Security Info Registration**, methods enrolled once at `https://mysignins.microsoft.com/security-info` automatically satisfy both Conditional Access MFA and SSPR (subject to Unified Authentication Methods policy in `AUTH-01`).',
        ],
        fieldTable: {
          title: 'SSPR Method Security Rating & Hardened Enterprise Configuration',
          headers: ['Verification Method', 'SSPR Usable?', 'Attack Surface / Weakness', 'Enterprise Recommendation'],
          rows: [
            ['Microsoft Authenticator Push / OATH Code', 'Yes (Strong)', 'Resistant to telecom SIM-swap; Number Matching enforced', '**Enable** as primary Gate #1 across all users'],
            ['FIDO2 Passkey', 'MFA/Sign-In Only', 'Replaces password directly rather than resetting it', '**Enable** passwordless sign-in so users rarely need SSPR'],
            ['Email (Alternate / Personal)', 'Yes (Medium-Weak)', 'Compromised personal Gmail/Yahoo resets corporate password if 1-gate', 'Allow **only** when `Methods required = 2` (paired with Authenticator)'],
            ['Mobile Phone (SMS / Voice)', 'Yes (Weak)', 'Vulnerable to SS7 interception & carrier SIM-swapping', 'Restrict via Unified Auth Methods; never allow as sole 1-gate SSPR'],
            ['Security Questions', 'Yes (Critical Risk)', 'Guessable via OSINT/social media; stored static strings', '**Disable globally (`Unchecked`)** — zero exceptions'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Launch Authenticator Registration Campaign Nudges',
        where: 'Protection → Authentication methods → Registration campaign',
        screenshots: [
          {
            src: 'screenshots/auth-reg-campaign-nudge.png',
            caption: 'Configuring Entra Registration Campaign nudges to migrate SMS-only users onto Microsoft Authenticator / Passkeys during sign-in',
          },
        ],
        clicks: [
          '**Nudge telecom-only users onto Authenticator:** Open `Protection → Authentication methods → Registration campaign`, click `Edit`, set `State = Enabled`, `Days allowed to snooze = 1 day`, and `Limited number of snoozes = 3`.',
          '**Wave rollout by pilot groups:** Target `Included users and groups` in waves of 500–2,000 employees (excluding service accounts and `SG-Tier0-BreakGlass`) so helpdesk load stays predictable; after 3 snoozes, the user must enroll Microsoft Authenticator during interactive sign-in.',
          '**Pair with Conditional Access Registration Security:** Ensure registering security info itself (`User actions → Register security information`) requires **Trusted Corporate Network + Compliant Device** or a **Temporary Access Pass (TAP)** so an attacker with a phished password cannot silently enroll their own Authenticator app from home.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Tune Entra Smart Lockout & Familiar-vs-Unfamiliar IP Buckets',
        where: 'Protection → Authentication methods → Password protection → Custom smart lockout',
        screenshots: [
          {
            src: 'screenshots/auth-smart-lockout-policy.png',
            caption: 'Tuning Entra Smart Lockout threshold (10 attempts) and initial lockout duration (60 seconds) alongside custom banned password lists',
          },
        ],
        clicks: [
          '**Set Smart Lockout below On-Prem AD Lockout:** Under `Authentication methods → Password protection`, set `Lockout threshold = 10` (or `5–10` for high-security tenants) and `Lockout duration in seconds = 60` (durations escalate exponentially on repeated bad bursts). For PTA/ADFS hybrids, ensure on-prem AD `Account lockout threshold` is at least **2x–3x higher** (e.g., Entra = `10`, On-Prem AD = `25`) so Entra blocks sprays in the cloud before AD locks the underlying domain account.',
          '**Understand Familiar vs. Unfamiliar IP Lockout Isolation:** Entra tracks hashed **familiar locations/IPs** separately from **unfamiliar attacker IPs**. If a botnet sprays 50 wrong passwords against `ceo@contoso.com` from unfamiliar Tor/VPS IPs, Entra locks out the **unfamiliar bucket** while the CEO continues signing in uninterrupted with their valid password from their familiar corporate/home IP.',
          '**Enforce Custom Banned Password List (+ On-Prem Agent):** Enable `Enforce custom list = Yes` and populate company brand names, product codenames, local city/sports terms, and seasonal bases (`Contoso`, `ProjectTitan`) — Entra blocks permutations like `C0ntos02026` automatically across cloud SSPR and (with the DC agent) on-prem AD password changes.',
        ],
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Every Workforce Tenant Retaining Passwords for Legacy / Hybrid Workloads',
          text: 'Even in passwordless-first tenants, synced AD accounts retain an underlying password attribute until fully cloud-only or scrambled. Harden SSPR to 2 strong methods, fence security-info registration behind TAP/Compliant Device CA, and align Smart Lockout thresholds below on-premises AD DS.',
        },
      ],
      exclusions: [
        {
          tag: 'ADMIN SSPR BLOCKED BY DESIGN',
          color: 'sky',
          item: 'Privileged Entra Admins Automatically Enforce Strong 2-Gate Policy & Cannot Use Security Questions',
          note: 'Microsoft hardcodes a separate, non-editable strong two-method policy for accounts holding privileged Entra directory roles (`Global Admin`, `Privileged Role Admin`, `Exchange Admin`, etc.). Always keep admin accounts cloud-only with FIDO2 + TAP recovery rather than user-facing SSPR.',
        },
        {
          tag: 'REGISTRATION HIJACK',
          color: 'rose',
          item: 'Never Allow Security Info Registration (`aka.ms/mysecurityinfo`) from Unmanaged External Devices Without TAP',
          note: 'If an employee has only 1 method registered and an attacker steals their password, an unprotected registration endpoint lets the attacker register Gate #2 themselves and immediately execute a 2-gate SSPR takeover.',
        },
      ],
      nuances: [
        {
          title: 'Why Smart Lockout Still Rejects Valid Passwords During Active Same-Egress NAT Spray',
          body: 'If an attacker sprays credentials from a shared cloud proxy (e.g. a shared SASE/Zscaler egress IP or compromised branch NAT IP) that matches the user\'s **familiar IP hash**, the familiar bucket itself increments and locks for the exponential lockout window. Investigate `AADSTS50053` in Sign-in Logs (`Sign-in error code 50053: IdsLocked`) to distinguish cloud Smart Lockout from on-premises AD `lockoutTime`.',
        },
        {
          title: 'Enable User Notification on Password Resets (`Notify users on password resets = Yes`)',
          body: 'Under `Password reset → Notifications`, set `Notify users on password resets? = Yes` and `Notify all admins when other admins reset their password? = Yes` so unauthorized reset attempts immediately alert the target user and SOC admins.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Users receive `AADSTS50053: The account is locked, you\'ve tried to sign in too many times` despite zero failed attempts in on-premises AD',
        cause: 'Entra Smart Lockout triggered in the cloud (`IdsLocked`) due to stale saved credentials on an old mobile device/ActiveSync client sharing their familiar IP, or an external spray hitting unfamiliar IPs where the user is currently traveling on hotel Wi-Fi.',
        fix: 'Wait out the current exponential Smart Lockout duration (do not keep retrying during lockout, which extends the timer), sign in from a known compliant corporate device/network or via passwordless Authenticator/Passkey (which bypasses password lockout), and purge stale iOS/Android Mail profiles.',
      },
      {
        issue: 'User enrolled in SSPR attempts reset at `passwordreset.microsoftonline.com` and sees "You haven\'t registered for password reset"',
        cause: 'Tenant requires **2 methods** for SSPR, while the user only enrolled **1 method** (e.g. Authenticator only, with no second phone/email/OATH token), or their registered method is disabled for SSPR in Unified Authentication Methods.',
        fix: 'Check `Users → [User] → Authentication methods → Usable authentication methods` blade (which explicitly flags `Usable for MFA` vs `Usable for SSPR`) and issue a 1-hour One-Time TAP so the user can enroll a second strong method at `https://aka.ms/mysecurityinfo`.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(7d)
| where ResultType == "50053"
| summarize LockoutHits=count(), DistinctIPs=dcount(IPAddress), SampleIPs=make_set(IPAddress, 5), Apps=make_set(AppDisplayName, 5)
  by UserPrincipalName
| order by LockoutHits desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "Reports.Read.All", "Policy.Read.All" -NoWelcome
# Audit users who are NOT capable of SSPR or MFA across the directory via User Registration Details report
Get-MgReportAuthenticationMethodUserRegistrationDetail -All |
    Where-Object { -not $_.IsSsprCapable -or -not $_.IsMfaCapable } |
    Select-Object UserPrincipalName, IsAdmin, IsMfaRegistered, IsMfaCapable, IsSsprRegistered, IsSsprCapable,
        @{N='Methods';E={$_.MethodsRegistered -join ','}} |
    Format-Table -AutoSize`,
    deployPs: `Connect-MgGraph -Scopes "Policy.ReadWrite.AuthenticationMethod" -NoWelcome
# Enable Microsoft Authenticator Registration Campaign Nudge (1-day snooze, max 3 snoozes) via Graph
Invoke-MgGraphRequest -Method PATCH -Uri "https://graph.microsoft.com/v1.0/policies/authenticationMethodsPolicy" -Body (@{
    registrationEnforcement = @{
        authenticationMethodsRegistrationCampaign = @{
            state = "enabled"
            snoozeDurationInDays = 1
            includeTargets = @(
                @{
                    id = "all_users"
                    targetType = "group"
                    targetedAuthenticationMethod = "microsoftAuthenticator"
                }
            )
            excludeTargets = @(
                @{ id = "<BREAK-GLASS-GROUP-OBJECT-ID>"; targetType = "group" }
            )
        }
    }
} | ConvertTo-Json -Depth 6)`,
  },

  {
    id: 'AUTH-04',
    domainId: 'auth-passwordless',
    scenarioTag: '4. Windows Hello for Business & CBA',
    title: 'Windows Hello for Business Trust Models & Certificate-Based Authentication',
    subtitle: 'WHfB Cloud Kerberos Trust vs Key/Cert Trust, Entra Cloud PKI trust store, CRL reachability & High-Affinity X.509 bindings',
    oneLiner:
      'Deploys WHfB Cloud Kerberos Trust and enforces high-affinity X.509 Certificate-Based Authentication bindings backed by publicly reachable CRLs.',
    license: 'Entra ID Free / P1 (Phishing-Resistant Auth Strength requires P1)',
    minRole: 'Authentication Policy Administrator / Global Administrator (Tenant PKI CA Upload)',
    portalUrl: 'https://entra.microsoft.com/#view/Microsoft_AAD_IAM/AuthenticationMethodsMenuBlade/~/AdminAuthMethods',
    steps: [
      {
        stepNumber: 1,
        title: 'Select Windows Hello for Business Cloud Kerberos Trust Over Legacy Key/Cert Trust',
        where: 'Intune → Devices → Enroll devices → Windows enrollment → Windows Hello for Business  |  AD `AzureADHybridAuthenticationManagement`',
        screenshots: [
          {
            src: 'screenshots/orig-cloud_sync-2.png',
            caption: 'Hybrid Windows Hello for Business Cloud Kerberos Trust bridging Entra ID PRT issuance with on-premises AD Kerberos KDCs',
          },
        ],
        clicks: [
          '**Standardize on Cloud Kerberos Trust:** Retire legacy WHfB `Key Trust` (requires Entra Connect key sync + DC certificate sync propagation delays) and `Certificate Trust` (requires ADFS/NDES/SCEP user certificate enrollment pipelines) in favor of **Cloud Kerberos Trust**.',
          '**Provision `AzureADKerberos` virtual RODC object:** On an on-premises management host, run `Set-AzureADKerberosServer` to create the `krbtgt_AzureAD` / `AzureADKerberos` computer object. Entra issues a **partial Kerberos TGT** alongside the user\'s Primary Refresh Token (PRT), which the Windows 10/11 client exchanges against any Windows Server 2016+ DC for full on-prem SMB/SQL/IIS Kerberos service tickets.',
          '**Enforce TPM 2.0 hardware key binding in Intune:** Configure Intune Settings Catalog / WHfB policy with `Use Windows Hello for Business = Enabled`, `Use a Trusted Platform Module (TPM) = Required` (blocks software fallback keys), `Minimum PIN length = 6+`, and `Use cloud trust for on-prem auth = Enabled`.',
        ],
        fieldTable: {
          title: 'Windows Hello for Business (WHfB) On-Premises SSO Trust Model Comparison',
          headers: ['Architecture Dimension', 'Cloud Kerberos Trust (Modern Default)', 'Key Trust (Legacy)', 'Certificate Trust (Legacy PKI)'],
          rows: [
            ['Entra Joined (Cloud-Native PCs)', '**Supported** (Full on-prem SMB/Kerberos SSO)', 'Supported (Wait for Connect key sync)', 'Requires Intune SCEP/PKCS user cert infra'],
            ['Enrollment->On-Prem SSO Latency', '**Immediate** (0-minute wait after PIN setup)', 'Up to 30 minutes (waits for Entra Connect sync)', 'Immediate once SCEP user cert enrolls'],
            ['PKI / ADFS Dependency', '**Minimal** (Standard DC `Kerberos Authentication` cert only)', 'DC certs + Entra Connect key writeback', 'Full user PKI + NDES/SCEP or ADFS RA'],
            ['Tier-0 Admin Account Safety', 'Restricted by design (`krbtgt_AzureAD` denies Domain Admins)', 'Blocked / unsupported for Tier-0 AD admins', 'Requires explicit template ACL isolation'],
          ],
        },
      },
      {
        stepNumber: 2,
        title: 'Upload Root/Intermediate CAs & Validate Public HTTP CRL Reachability for Entra CBA',
        where: 'Identity → Protection → Security Center → Public key infrastructure (PKI)  |  Authentication methods → Certificate-based authentication',
        screenshots: [
          {
            src: 'screenshots/auth-cba-pki-upload.png',
            caption: 'Creating a Tenant PKI store and uploading Root + Intermediate X.509 Certificate Authorities with CRL URLs',
          },
          {
            src: 'screenshots/auth-cba-policy-rules.png',
            caption: 'Enabling Entra Certificate-Based Authentication (CBA) and mapping Issuer / Policy OIDs to Multifactor authentication strength',
          },
        ],
        clicks: [
          '**Eliminate federated ADFS smart-card farms with native Entra CBA:** Upload your trusted Root CA and all issuing Intermediate CA `.cer` files into Entra\'s native **Public Key Infrastructure (PKI)** trust store (`Protection → Security Center → Public key infrastructure`) so PIV/CAC smart cards and YubiKey PIV certificates authenticate **directly against Entra ID** with zero ADFS servers.',
          '**Publish unauthenticated HTTP CRLs on the public internet:** Entra ID\'s cloud CBA validators fetch every CA\'s **Certificate Revocation List (`CRL URL`)** and optional `Delta CRL URL` directly over **HTTP (Port 80)** from the public internet. If your CRL points to an internal-only `http://pki.corp.local/...` or `ldap:///CN=...` CDP, **100% of CBA logins fail closed** (`AADSTS50017` / `CRL download failed`).',
          '**Map hardware PIV Policy OIDs to `Multi-factor authentication`:** Under `Certificate-based authentication → Configure`, set default protection level to `Single-factor` or `Multi-factor`, and create custom **Authentication binding rules** requiring your hardware smart-card Certificate Policy OID (e.g. `2.16.840.1.101.3.2.1.3.13` FIPS PIV auth) before satisfying `Phishing-resistant MFA` Conditional Access strengths.',
        ],
      },
      {
        stepNumber: 3,
        title: 'Enforce High-Affinity (SKI / SHA1PublicKey / Issuer+Serial) Username Bindings',
        where: 'Authentication methods → Certificate-based authentication → Configure → Username binding',
        screenshots: [
          {
            src: 'screenshots/auth-cba-affinity-binding.png',
            caption: 'Setting Required Affinity Binding to High so certificates cannot spoof arbitrary UPNs via Subject Alternative Name (SAN)',
          },
          {
            src: 'screenshots/auth-cba-username-binding.png',
            caption: 'Mapping X.509 certificate fields (`SubjectKeyIdentifier`, `IssuerAndSerialNumber`, `SHA1PublicKey`) to `certificateUserIds`',
          },
        ],
        clicks: [
          '**Set `Required affinity binding = High`:** Low-affinity bindings (`PrincipalName` UPN in SAN or `RFC822Name` email in SAN) trust whatever UPN string is written inside the certificate\'s Subject Alternative Name. If any trusted sub-CA has a misconfigured template (`ESC1 / CT_FLAG_ENROLLEE_SUPPLIES_SUBJECT`), an attacker can mint a cert claiming `globaladmin@contoso.com` in SAN and take over the tenant.',
          '**Bind via `SubjectKeyIdentifier (SKI)` or `IssuerAndSerialNumber`:** Configure High-Affinity rules mapping X.509 `SubjectKeyIdentifier` (`X509:<SKI><hex>`) or `Issuer + Serial Number` (`X509:<I>...<SR>...`) to each user\'s `authorizationInfo.certificateUserIds` attribute in Entra ID (synced from AD `altSecurityIdentities` or written directly via Graph for cloud-only admins).',
          '**Require High-Affinity strictly on Privileged Admins:** Even if general smart-card workforce users transition temporarily on `PrincipalName` during PKI migration, enforce a custom CBA binding rule setting `Affinity binding = High` for your privileged admin CA issuer / Policy OID.',
        ],
        copyValue: 'X509:<SKI>a1b2c3d4e5f60718293a4b5c6d7e8f9012345678',
        fieldTable: {
          title: 'Entra CBA Username Binding Affinity & Spoofing-Resistance Matrix',
          headers: ['X.509 Certificate Binding Field', 'Affinity Level', 'Entra `certificateUserIds` Prefix', 'Spoofing / ESC1 Resistance'],
          rows: [
            ['`SubjectKeyIdentifier` (SKI)', '**High Affinity**', '`X509:<SKI><SKI-Hex>`', 'Cryptographically tied to specific public key hash; survives cert renewal if key reused; immune to SAN spoofing'],
            ['`SHA1PublicKey`', '**High Affinity**', '`X509:<SHA1-PUKEY><Hash>`', 'Pinned directly to public key SHA-1 digest; immune to rogue sub-CA SAN injection'],
            ['`IssuerAndSerialNumber`', '**High Affinity**', '`X509:<I><IssuerDN><SR><RevSerial>`', 'Pinned to exact CA + unique serial (requires updating `altSecurityIdentities` on every cert renewal)'],
            ['`PrincipalName` (NT Principal / SAN UPN)', 'Low Affinity', 'Matches `userPrincipalName` / `onPremisesUserPrincipalName`', '**Vulnerable** if any trusted CA permits requester-supplied SANs (`ESC1`)'],
            ['`RFC822Name` (SAN Email)', 'Low Affinity', 'Matches `mail` / `userPrincipalName`', '**Vulnerable** to email alias reuse and SAN spoofing — avoid in production'],
          ],
        },
      },
    ],
    rulesAndNuances: {
      whenToApply: [
        {
          label: 'Federal / Regulated PIV/CAC Smart-Card Environments & Cloud-Native Workstation Fleets',
          text: 'Use Windows Hello for Business Cloud Kerberos Trust as the default daily passwordless credential on corporate Windows 11 devices, and pair native Entra CBA (with High-Affinity `SKI` / `SHA1PublicKey` bindings) for smart-card PIV/CAC workforces, shared clinical/manufacturing kiosks, and ADFS decommissioning.',
        },
      ],
      exclusions: [
        {
          tag: 'RODC BLOCKLIST BY DESIGN',
          color: 'sky',
          item: 'WHfB Cloud Kerberos Trust Deliberately Blocks On-Premises Domain Admins / Protected Groups',
          note: 'Because `AzureADKerberos` operates as a virtual Read-Only Domain Controller (RODC), its default `msDS-NeverRevealGroup` blocks Kerberos TGT issuance for `Domain Admins`, `Enterprise Admins`, `Schema Admins`, and `Account Operators`. Never remove Tier-0 groups from `msDS-NeverRevealGroup` — on-prem Tier-0 admins must remain unsynced on dedicated PAWs using smart cards/FIDO2.',
        },
        {
          tag: 'ESC1 SAN SPOOFING',
          color: 'rose',
          item: 'Never Upload an Issuing CA to Entra CBA With Low-Affinity Binding Until AD CS Is Audited for ESC1–ESC8',
          note: 'Once a Root/Issuing CA is uploaded into Entra\'s PKI trust store, any valid client-auth certificate chained to that CA can authenticate to Entra ID. Audit AD CS with `Certify` / `Locksmith` to ensure zero templates allow `ENROLLEE_SUPPLIES_SUBJECT` without manager approval, and enforce `High Affinity` bindings.',
        },
      ],
      nuances: [
        {
          title: 'Serial Number Byte Reversal Trap in `IssuerAndSerialNumber` (`<SR>`)',
          body: 'Consistent with Active Directory `altSecurityIdentities`, Entra CBA\'s `X509:<I>...<SR>...` format requires the certificate serial number bytes in **little-endian (reversed byte-pair) order** (`01020304` → `04030201`). Using `SubjectKeyIdentifier` (`X509:<SKI><hex>`) avoids byte-reversal mistakes and uses the exact big-endian hex string displayed on the certificate\'s `Subject Key Identifier` extension.',
        },
        {
          title: 'CRL Size & Timeout Limits in Entra CBA',
          body: 'Host CRLs on a resilient external CDN or Azure Blob Storage static HTTP endpoint (with automated publishing from offline/issuing CAs) rather than exposing internal AD CS web servers directly. Keep base CRLs compact and well below Entra\'s download size/timeout thresholds.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: 'Entra CBA sign-in fails immediately with `AADSTS50017` or `Certificate revocation check failed`',
        cause: 'The `CRL URL` configured on the uploaded CA in Entra PKI is unreachable over public unauthenticated HTTP (e.g. `https://` only, internal `.local` hostname, firewall geo-block, or expired `NextUpdate` timestamp on the CRL file).',
        fix: 'Test `Invoke-WebRequest -Uri "<CRL-HTTP-URL>"` from an external non-corporate network, confirm HTTP `200 OK` returns a valid DER-encoded `.crl` whose `NextUpdate` is in the future, and update the CA\'s `crlDistributionPointUrl` in Entra PKI.',
      },
      {
        issue: 'Smart-card CBA login fails with `AADSTS50187` / `Certificate user ID binding not found` after switching to High Affinity',
        cause: 'The user\'s `authorizationInfo.certificateUserIds` attribute in Entra ID is blank, or the `<SR>` serial number was stamped in big-endian instead of reversed byte order (or `X509:<SKI>` case/whitespace mismatch).',
        fix: 'Inspect `(Get-MgUser -UserId "<UPN>" -Property AuthorizationInfo).AuthorizationInfo.CertificateUserIds`, extract the exact `SubjectKeyIdentifier` hex string from the user\'s `.cer` (`$cert.Extensions | Where-Object {$_.Oid.Value -eq "2.5.29.14"}`), and stamp `X509:<SKI><HexWithoutSpaces>`.',
      },
    ],
    diagnosticKql: `SigninLogs
| where TimeGenerated > ago(14d)
| mv-expand Auth = parse_json(AuthenticationDetails)
| where tostring(Auth.authenticationMethod) in ("Certificate", "Windows Hello for Business")
    or ResultType in ("50017", "50187")
| project TimeGenerated, UserPrincipalName, Method=tostring(Auth.authenticationMethod), Detail=tostring(Auth.authenticationStepResultDetail), ResultType, ResultDescription, IPAddress
| order by TimeGenerated desc`,
    diagnosticPs: `Connect-MgGraph -Scopes "User.Read.All", "Policy.Read.All" -NoWelcome
# 1. Inspect Entra CBA Authentication Method Policy & Affinity Binding configuration
Invoke-MgGraphRequest -Method GET -Uri "https://graph.microsoft.com/v1.0/policies/authenticationMethodsPolicy/authenticationMethodConfigurations/x509Certificate" |
    ConvertTo-Json -Depth 6

# 2. Verify a privileged user's High-Affinity certificateUserIds bindings
(Get-MgUser -UserId "<ADMIN-UPN>" -Property Id,UserPrincipalName,AuthorizationInfo).AuthorizationInfo.CertificateUserIds`,
    deployPs: `Connect-MgGraph -Scopes "User.ReadWrite.All", "Policy.ReadWrite.AuthenticationMethod" -NoWelcome
# Stamp a High-Affinity SubjectKeyIdentifier (SKI) X.509 binding onto a cloud-only Privileged Admin in Entra ID
$Cert = New-Object System.Security.Cryptography.X509Certificates.X509Certificate2("C:\\Certs\\AdminPIV.cer")
$SkiExt = $Cert.Extensions | Where-Object { $_.Oid.Value -eq "2.5.29.14" }
$SkiHex = ($SkiExt.SubjectKeyIdentifier).Replace(" ", "").ToLower()

Update-MgUser -UserId "<ADMIN-UPN>" -BodyParameter @{
    authorizationInfo = @{
        certificateUserIds = @( "X509:<SKI>$SkiHex" )
    }
}`,
  },
];
