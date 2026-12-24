export const EXTRA_DEEP_WORKFLOWS = [
  {
    id: 'HYB-02',
    domainId: 'hybrid-sync',
    scenarioTag: '2. Connect Sync vs Cloud Sync Cutover',
    title: 'Entra Connect Sync vs. Cloud Sync Side-by-Side Pilot & Cutover',
    subtitle: 'Architecture limits, Staging Mode export parity validation & zero-downtime OU pilot migration',
    oneLiner:
      'Evaluates Connect Sync against Cloud Sync limits, validates export parity in Staging Mode, and executes OU-scoped pilot cutover.',
    theory: [
      {
        heading: "What Hybrid Sync Engine Selection Solves",
        body: "Organizations synchronizing on-premises Active Directory (AD) to Microsoft Entra ID historically relied on **Microsoft Entra Connect Sync**, a stateful Windows service backed by a local or remote SQL Server database (`ADSync`). While capable, Connect Sync introduces single-server maintenance overhead, complex active-passive failover, and strict inbound network requirements when connecting multiple disconnected AD forests. **Microsoft Entra Cloud Sync** addresses these operational constraints by moving the synchronization engine, metaverse state, and mapping rules into Microsoft Entra ID. Lightweight, stateless provisioning agents installed on domain-joined Windows servers open outbound `TCP 443` connections to Entra ID, enabling rapid deployment across isolated M&A forests without AD trusts or SQL administration.",
      },
      {
        heading: "How Connect Sync and Cloud Sync Work Under the Hood",
        body: "Connect Sync runs a three-stage pipeline on-premises: `Import` from AD and Entra connector spaces, `Synchronization` through declarative inbound/outbound rules into a local SQL metaverse, and `Export` back to both directories on a default 30-minute delta cycle. Cloud Sync replaces the local metaverse with a cloud-hosted SCIM-based provisioning service. The on-premises **Microsoft Entra Provisioning Agent** polls an outbound Azure Service Bus relay over `TCP 443`, executes LDAP queries against local Domain Controllers using a Group Managed Service Account (`provAgentgMSA$`), and streams deltas to Entra ID every 2 minutes for users and password hashes (20 minutes for large groups). Both engines rely on a matching `sourceAnchor` (`ms-DS-ConsistencyGuid` or `objectGUID`) mapped to Entra `onPremisesImmutableId`.",
      },
      {
        heading: "Key Concepts: Staging Mode, Source Anchor, and Provision on Demand",
        body: "**Staging Mode** places a Connect Sync server into a read-only evaluation state: it runs full imports and synchronization transforms locally, computing pending exports without writing changes to Entra ID or AD. Operators inspect these pending exports using `csexport.exe` and `CSExportAnalyzer.exe` before promoting a server or cutting over to Cloud Sync. The **Source Anchor** (`ms-DS-ConsistencyGuid`) is an immutable binary identifier written to AD user objects so objects retain their Entra identity even if moved across domains. **Provision on Demand** is a Cloud Sync diagnostic and pilot action that forces immediate evaluation and synchronization of a single AD distinguished name, bypassing scheduled intervals and surfacing exact attribute mapping errors.",
      },
      {
        heading: "Interactions with Entra Features and Hybrid Workloads",
        body: "Choosing between Connect Sync and Cloud Sync directly affects adjacent identity and device workloads. **Hybrid Entra Join** works with either engine: Cloud Sync syncs AD computer objects once its **device sync** feature is turned on (it is off by default). **Exchange Hybrid** attributes are supported by both engines too. What stays Connect-only is **device writeback** (which Microsoft has dropped in favour of Cloud Kerberos Trust), advanced sync rules and complex attribute-based filtering. Conversely, **Entra ID Governance** lifecycle workflows, **Conditional Access**, and **Password Hash Synchronization (PHS)** work seamlessly with Cloud Sync, and Cloud Sync's 2-minute user cadence propagates group membership changes and disabled account flags to Conditional Access evaluations noticeably faster than Connect Sync's 30-minute cycle.",
      },
      {
        heading: "Licensing, Scale Limits, and Coexistence Boundaries",
        body: "Both Connect Sync and Cloud Sync are included with **Entra ID Free** for standard user, group, and password hash synchronization; **Entra ID P1** is required for features such as Password Writeback (which Cloud Sync supports for SSPR). Cloud Sync supports up to **50,000 members per group** and **150,000 objects per AD domain**, whereas Connect Sync supports groups of up to **250,000 members** (a hard limit that Entra itself enforces) and has no per-domain object limit. Both engines can run side-by-side in the same AD forest only if their Organizational Unit (OU) or group scoping filters are strictly disjoint.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A frequent misconception is that Cloud Sync is a drop-in replacement for every Connect Sync feature; in reality, **device writeback**, advanced sync rules, complex attribute filtering and very large groups (over 50,000 members) remain Connect Sync only. Device sync for Hybrid Join and Exchange hybrid attributes now work in Cloud Sync. Another misconception is that unchecking an OU in Connect Sync simply stops syncing those users—instead, Connect Sync treats out-of-scope objects as deletions and soft-deletes them in Entra ID unless Cloud Sync already holds authority. As design guidance, choose **Cloud Sync** for disconnected M&A forests, greenfield cloud-native device fleets (Entra Joined via Autopilot), and retiring SQL sync servers; keep **Connect Sync** (or run a split-scope hybrid) while you still need advanced sync rules or groups over 50,000 members, and plan device sync by hand because the guided migration tool treats it as a blocker.",
      },
    ],
    examples: [
      {
        title: "4,000-Seat Hospital Retiring Legacy Connect Sync After Autopilot Migration",
        situation: "A regional hospital network completed migrating 3,800 clinical workstations from Hybrid Entra Join to cloud-native Entra Joined via Windows Autopilot. Their single Entra Connect Sync server ran on an aging Windows Server 2016 VM with SQL Express approaching the 10 GB database limit.",
        configuration: "Installed 3 `Microsoft Entra Provisioning Agent` instances across separate VMware clusters using `provAgentgMSA$`.\nConfirmed `ms-DS-ConsistencyGuid` was populated on all 4,000 user accounts.\nScoped Cloud Sync to `OU=Pilot-IT,OU=Users,DC=hosp,DC=local` first, enabled Cloud Sync, then unchecked the pilot OU in Connect Sync.",
        result: "Zero user soft-deletions or Exchange Online mailbox interruptions occurred during the pilot or subsequent wave cutovers. User attribute and password hash sync latency dropped from 30 minutes to under 2 minutes, and the legacy SQL Express Connect server was decommissioned.",
      },
      {
        title: "Global Manufacturing Firm Integrating an Acquired 1,200-User Subsidiary",
        situation: "A manufacturing group acquired a European subsidiary operating an isolated AD forest (`acq.corp`) with no WAN VPN or AD trust to the parent forest. Opening inbound LDAP/RPC ports through the parent firewall was rejected by security.",
        configuration: "Deployed 2 Cloud Sync provisioning agents inside `acq.corp` communicating outbound on `TCP 443`.\nConfigured a dedicated Cloud Sync profile in the parent Entra tenant targeting `acq.corp` with PHS enabled.\nApplied an attribute scoping filter (`extensionAttribute10 EQUALS \"SyncToParent\"`) to stage onboarding by department.",
        result: "All 1,200 acquired employees were provisioned into the parent Entra tenant within 48 hours without creating AD trusts or opening inbound firewall ports, enabling immediate Microsoft 365 Teams and Exchange collaboration.",
      },
      {
        title: "2,500-User Financial Firm Running Split-Scope Coexistence",
        situation: "A financial services firm needed 2-minute PHS and disabled-account sync for users to satisfy audit requirements, but still had 1,800 Hybrid Entra Joined desktops requiring Connect Sync for computer object `userCertificate` sync.",
        configuration: "Configured Cloud Sync scoped exclusively to `OU=CorporateUsers,DC=fin,DC=com` and `OU=SecurityGroups,DC=fin,DC=com`.\nUnchecked user and group OUs in Connect Sync after Cloud Sync claimed them, leaving Connect Sync scoped solely to `OU=Workstations,DC=fin,DC=com` with `Hybrid Azure AD join` enabled.",
        result: "Disabled user accounts in AD propagated to Entra ID within 2 minutes, triggering Conditional Access session revocation immediately, while all 1,800 Hybrid Entra Joined desktops maintained uninterrupted PRT issuance.",
      },
    ],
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
          '**Inventory Connect-only dependencies:** Audit whether your forest still relies on **Hybrid Entra Joined computer objects** (turn on Cloud Sync device sync first), **advanced sync rules**, or **groups exceeding 50,000 members** before decommissioning classic Connect Sync.',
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
            ['Group Sync Scale', 'Up to 250,000 members per group', 'Up to 50,000 members per group (150,000 objects per domain)', 'Validate large distribution and security groups before cutover'],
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
          '**Step C — Uncheck Pilot OU in Connect Sync:** Open the Entra Connect wizard → `Customize synchronization options → Domain and OU filtering`, uncheck `OU=CloudSync-Pilot,...`, and run a delta sync. Because Cloud Sync already owns the objects, Entra retains them without soft-deleting mailboxes or stripping licenses.',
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
        issue: "Pilot users briefly moved to Entra \"Deleted users\" after unchecking their OU in Connect Sync",
        cause: "The OU was unchecked in Connect Sync and a delta export ran before Cloud Sync successfully provisioned and claimed the pilot users.",
        fix: "Restore the users from `Users → Deleted users`, run **Provision on demand** for each user in Cloud Sync first, verify `Provisioning logs` show `Success` (`Action: Match / Update`), and only then leave the OU unchecked in Connect Sync.",
        verify: "Check `Entra ID → Users → All users` to confirm `On-premises sync enabled` is `Yes`, and verify `Entra ID → Monitoring & health → Provisioning logs` shows `Result: Success` with `Action: Update`.",
      },
      {
        issue: "Cloud Sync `Provision on demand` fails with `DirectoryServicesComException` or `InsufficientAccessRights`",
        cause: "The Cloud Sync `gMSA` lacks `Read` permissions on custom attributes or `Replicating Directory Changes` on the target AD domain root (required if PHS is enabled in Cloud Sync).",
        fix: "Delegate `Replicating Directory Changes` and `Replicating Directory Changes All` on the domain naming context to `provAgentgMSA$` and restart `Microsoft Azure AD Connect Provisioning Agent`.",
        verify: "Re-run **Provision on demand** for the test user in the Cloud Sync blade and confirm all four steps (`Import`, `Determine if user is in scope`, `Match`, `Provision`) return green checkmarks.",
      },
      {
        issue: "Cloud Sync job enters `Quarantine` state with `IncrementalSyncError` or `ExportErrorThresholdExceeded`",
        cause: "Repeated export failures (such as UPN/proxyAddress conflicts or >500 consecutive errors) caused Entra ID to automatically quarantine the provisioning job to protect directory integrity.",
        fix: "Inspect the quarantine reason in `Cloud sync → [Configuration] → View provisioning logs`, resolve the conflicting `userPrincipalName` or `proxyAddresses` in AD, and click **Restart sync** in the Cloud Sync configuration blade.",
        verify: "Run `Get-MgServicePrincipalSynchronizationJob` and confirm `Status.Code` is `Enabled` and `Status.Quarantine` is empty.",
      },
      {
        issue: "Dual-scope race condition overwrites user attributes back and forth",
        cause: "Both Connect Sync and Cloud Sync have the same OU or user object in scope simultaneously, causing alternating attribute exports.",
        fix: "Immediately enable **Staging Mode** on Connect Sync or remove the overlapping OU from `Connect Sync → Domain and OU filtering` so only Cloud Sync exports to the pilot OU.",
        verify: "Inspect `Audit logs` in Entra ID for the affected user over 1 hour and confirm updates originate solely from `Microsoft Entra Provisioning` rather than `On-Premises Directory Synchronization Service Account`.",
      },
      {
        issue: "Cloud Sync fails to match existing Entra user (`ObjectAlreadyExists` / `AttributeValueMustBeUnique`)",
        cause: "Connect Sync used `objectGUID` instead of `ms-DS-ConsistencyGuid`, or the existing cloud user's `onPremisesImmutableId` does not match the value Cloud Sync computes.",
        fix: "Confirm `ms-DS-ConsistencyGuid` is populated on the AD user to match Entra's `onPremisesImmutableId` (Base64-encoded GUID), or align the Cloud Sync attribute mapping for `externalId`.",
        verify: "Run `Get-MgUser -UserId <upn> -Property OnPremisesImmutableId` and verify it matches the Base64-encoded `ms-DS-ConsistencyGuid` on the AD object, then re-test **Provision on demand**.",
      },
      {
        issue: "Security group with more than 50,000 members fails to sync in Cloud Sync",
        cause: "Entra Cloud Sync supports groups of up to 50,000 members, so larger distribution or security groups fail or stall.",
        fix: "Keep groups over 50,000 members (up to 250,000) scoped to classic Connect Sync, or split the group into smaller groups before migrating group OUs to Cloud Sync.",
        verify: "Check `Provisioning logs` for `Group` objects and confirm `ResultType == \"Success\"` without `GroupMemberLimitExceeded` errors.",
      },
      {
        issue: "Provisioning Agent shows `Inactive` in Entra portal after installation",
        cause: "Outbound `TCP 443` traffic to `*.servicebus.windows.net` or `*.msappproxy.net` is blocked by a firewall, or a TLS inspection proxy is breaking certificate pinning.",
        fix: "Bypass SSL/TLS inspection for Microsoft Entra Provisioning Agent endpoints (`*.servicebus.windows.net`, `*.msappproxy.net`, `login.microsoftonline.com`) and verify `Microsoft Azure AD Connect Provisioning Agent` service is running.",
        verify: "Navigate to `Cloud sync → Agents` in the Entra portal and confirm all three agents display status `Active`.",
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
    theory: [
      {
        heading: "What Password Hash Sync, Writeback, and Seamless SSO Retirement Solve",
        body: "Hybrid organizations need users to authenticate to cloud applications with their Active Directory credentials without exposing on-premises Domain Controllers directly to the internet. **Password Hash Synchronization (PHS)** synchronizes a salted, re-hashed representation of the AD password hash to Microsoft Entra ID, enabling cloud authentication, **Leaked Credentials detection** in Entra ID Protection, and instant failover if on-premises AD FS or PingFederate goes offline. **Password Writeback** closes the loop by pushing cloud-initiated Self-Service Password Reset (SSPR) and admin resets back to AD in real time. Meanwhile, retiring legacy **Seamless SSO** (`AZUREADSSOACC$`) removes a Kerberos decryption key risk on domain-joined networks once **Primary Refresh Tokens (PRT)** and **Windows Hello for Business Cloud Kerberos Trust** handle SSO.",
      },
      {
        heading: "How PHS and Service Bus Writeback Work Under the Hood",
        body: "For PHS, the Entra Connect Sync service (`ADSync`) uses the `MSOL_` account's `Replicating Directory Changes` permissions to request the user's MD4 NTLM hash via the AD replication protocol (MS-DRSR). On the Connect server, `ADSync` never stores or transmits the MD4 hash in plaintext; it appends a per-user 10-byte salt and runs **1,000 iterations of PBKDF2-SHA256** before transmitting the derived hash over TLS 1.2+ to Entra ID, where Entra performs its own internal hashing. For **Password Writeback**, the Connect server establishes persistent outbound **AMQP-over-WebSockets (`TCP 443`)** connections to Azure Service Bus (`*.servicebus.windows.net`). When a user completes SSPR in Entra ID, Service Bus delivers the encrypted reset payload to the Connect server, which validates on-premises AD password complexity and history policies synchronously before returning success.",
      },
      {
        heading: "Key Concepts: PBKDF2-SHA256 Pipeline, AZUREADSSOACC$, and Cloud Kerberos Trust",
        body: "The **PBKDF2-SHA256** transformation ensures that even if Entra ID's cloud credential store were compromised, attackers cannot reverse-engineer the original on-premises NTLM hash for Pass-the-Hash attacks. **`AZUREADSSOACC$`** is a computer account created in on-premises AD when Seamless SSO is enabled; its Kerberos decryption key is shared with Entra ID to validate Kerberos tickets sent by browsers on corporate networks. Microsoft recommends rotating its key every 30 days or retiring it altogether. **Primary Refresh Tokens (PRTs)** on Entra Joined and Hybrid Entra Joined Windows 10/11 devices provide seamless browser SSO natively, while **Cloud Kerberos Trust** enables passwordless Windows Hello for Business sign-ins to obtain on-premises Kerberos TGTs without `AZUREADSSOACC$`.",
      },
      {
        heading: "Interactions with Entra ID Protection, Federation, and Conditional Access",
        body: "Enabling PHS is a prerequisite for **Entra ID Protection's Leaked Credentials** risk detection, even when the organization authenticates through **AD FS** or **Pass-through Authentication (PTA)**. Microsoft compares the synchronized hashes against known breach dumps and flags compromised accounts in `Risky users`, allowing **Conditional Access** policies to require a password change and MFA automatically. If an organization uses AD FS for primary authentication, PHS acts as an automated disaster recovery backup: administrators can switch the domain from `Federated` to `Managed` (`Update-MgDomain`) during an AD FS outage, and users immediately sign in using their synchronized hashes. Password Writeback also integrates with **Conditional Access** and **Authentication Strengths** by enforcing MFA before an SSPR reset is written back to AD.",
      },
      {
        heading: "Licensing, Limits, and Operational Requirements",
        body: "**Password Hash Synchronization** and **Seamless SSO** are included with **Entra ID Free** at no extra cost. **Password Writeback** for SSPR requires **Entra ID P1** (or P2 / Microsoft 365 Business Premium) for every user enabled for SSPR. PHS runs on a **2-minute heartbeat** in Connect Sync and Cloud Sync, independent of the 30-minute directory sync cycle. Password Writeback requires AD functional levels supporting `pwdLastSet` and fine-grained password policy enforcement, and it checks on-premises **Minimum Password Age** unless `EnforcePasswordPolicyForAdmin` or standard SSPR reset semantics apply—note that SSPR resets bypass Minimum Password Age in AD by design, whereas user-initiated password *change* respects it.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A persistent misconception is that PHS sends Active Directory passwords or raw NTLM hashes to the cloud; in fact, only a salted, 1,000-iteration PBKDF2-SHA256 digest of the MD4 hash leaves the Connect server, and Entra ID performs additional server-side hashing. Another misconception is that Seamless SSO is needed on Windows 10/11 Hybrid Entra Joined devices; those devices use the **PRT** for SSO, and keeping `AZUREADSSOACC$` active without 30-day key rotation leaves an unnecessary Kerberos attack surface. As design guidance, always enable **PHS** (even in federated tenants for DR and Leaked Credentials), deploy **Password Writeback** with SSPR, and decommission **Seamless SSO** once legacy Windows 7/8.1 or down-level non-PRT clients are retired.",
      },
    ],
    examples: [
      {
        title: "6,000-User Healthcare System Using PHS as AD FS Disaster Recovery",
        situation: "A hospital system relied on on-premises AD FS for Epic and M365 authentication, but a datacenter storage outage took both AD FS farms offline for 4 hours.",
        configuration: "PHS was pre-enabled in Entra Connect Sync (`Password Hash Synchronization` checked alongside AD FS federation).\nDuring the outage, an Identity Admin ran `Update-MgDomain -DomainId \"health.org\" -AuthenticationType \"Managed\"`.\nConditional Access policies requiring MFA and compliant devices remained active for Managed auth.",
        result: "All 6,000 clinical staff resumed signing into Microsoft 365 and cloud apps within 5 minutes using their existing AD passwords and MFA, with zero data loss until AD FS was restored.",
      },
      {
        title: "1,500-Seat Legal Firm Retiring AZUREADSSOACC$ After Windows 11 Upgrade",
        situation: "A law firm completed upgrading all endpoints to Windows 11 Hybrid Entra Joined and deployed Windows Hello for Business with Cloud Kerberos Trust. Security flagged `AZUREADSSOACC$` because its password had not been rotated in 420 days.",
        configuration: "Verified 100% of active endpoints held valid PRTs via `dsregcmd /status` (`AzureAdPrt : YES`).\nRan `Disable-AzureADSSOForest -OnPremCredentials $Creds` from `AzureADSSO.psd1`.\nDeleted the `AZUREADSSOACC` computer object from Active Directory.",
        result: "SSO to Microsoft 365 and Edge remained uninterrupted via device PRTs, and the stale Kerberos decryption key exposure was permanently eliminated.",
      },
      {
        title: "3,200-Employee Retail Enterprise Fixing SSPR Writeback Behind TLS Inspection",
        situation: "A retail enterprise enabled SSPR with Password Writeback, but 100% of cloud password resets failed with `SSPR_0029` and Event ID `33006` on the Connect server.",
        configuration: "Added SSL inspection bypass rules on the corporate Zscaler/proxy appliance for `*.servicebus.windows.net` and `*.accesscontrol.windows.net`.\nRan `Set-ADSyncPasswordWritebackPermissions` for the `MSOL_` account on the `OU=RetailUsers` container.\nCleared `adminCount=1` and re-enabled ACL inheritance on 14 former helpdesk accounts.",
        result: "Persistent AMQP-over-WebSockets connections stabilized immediately, and SSPR writeback success rate rose from 0% to 99.8% across 3,200 employees.",
      },
    ],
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
        issue: "Cloud SSPR fails with `SSPR_0029: Your organization hasn't properly configured on-premises password reset`",
        cause: "The `MSOL_` AD connector account is missing `Reset password`, `Write pwdLastSet`, or `Write lockoutTime` permissions on the user's OU, or `adminCount=1` blocked inheritance on a formerly privileged AD user.",
        fix: "Run `Set-ADSyncPasswordWritebackPermissions` against the target OU, and for former admins clear `adminCount` and re-enable ACL inheritance (`Include inheritable permissions`) in ADUC Security Advanced settings.",
        verify: "Test an SSPR reset for an affected user at `https://passwordreset.microsoftonline.com` and confirm Entra `Audit logs` record `Reset password (self-service)` with `Result: success` and AD `pwdLastSet` updates.",
      },
      {
        issue: "Password Hash Sync stopped updating (`OnPremisesLastPasswordSyncDateTime` > 3 hours stale)",
        cause: "PHS heartbeat stalled on the Connect server or `MSOL_` lost `Replicating Directory Changes All` after an AD Tier-0 ACL hardening script.",
        fix: "Check Windows `Application` Event Log (`Source: Directory Synchronization`, Event IDs `611`, `656`, `657`), restore `Set-ADSyncPasswordHashSyncPermissions`, and restart `ADSync`.",
        verify: "Run `Get-MgUser -UserId <upn> -Property OnPremisesLastPasswordSyncDateTime` and confirm the timestamp updates within 2 minutes of a test password change, with Event ID `656` logged.",
      },
      {
        issue: "Password Writeback fails intermittently with Event ID `33006` or `31012` on the Connect server",
        cause: "An outbound TLS/SSL inspection proxy is terminating and re-signing traffic to `*.servicebus.windows.net`, breaking persistent AMQP-over-WebSockets connections.",
        fix: "Configure a TLS inspection bypass for `*.servicebus.windows.net` and `*.accesscontrol.windows.net` on the proxy/firewall, then restart the `ADSync` service.",
        verify: "Check `Application` Event Log for `Event ID 31013` (Password Writeback Service Bus connection established) and confirm no further `33006` errors appear.",
      },
      {
        issue: "SSPR succeeds in Entra ID but fails writeback with `SSPR_0019` (Password does not meet complexity/history)",
        cause: "The new password chosen by the user violates an on-premises AD Fine-Grained Password Policy (FGPP) or default domain password history/complexity rule.",
        fix: "Ensure Entra ID's custom banned password list and minimum length align with AD FGPP, and inform the user to choose a password not used in the last 24 passwords.",
        verify: "Check Entra `Audit logs` for `Change user password` and confirm `Result: success` without `OnPremisesPasswordPolicyViolation`.",
      },
      {
        issue: "Seamless SSO fails in browser with `AADSTS81010` or `AADSTS81011` (`DesktopSsoAuthenticationError`)",
        cause: "`https://autologon.microsoftazuread-sso.com` is missing from the browser's Local Intranet Zone via GPO, or the `AZUREADSSOACC$` Kerberos decryption key is out of sync.",
        fix: "Deploy `https://autologon.microsoftazuread-sso.com` to `Site to Zone Assignment List` (Zone 1 = Intranet) or retire Seamless SSO in favor of device PRT + Cloud Kerberos Trust.",
        verify: "Inspect `Sign-in logs` for the user and confirm `Authentication Details` shows successful PRT or Seamless SSO without `AADSTS81010`.",
      },
      {
        issue: "`Disable-AzureADSSOForest` fails with `Access Denied` when retiring `AZUREADSSOACC$`",
        cause: "The credentials passed to `-OnPremCredentials` lack Domain Admin or Account Operator permissions required to disable/remove the `AZUREADSSOACC$` computer object in AD.",
        fix: "Run `Disable-AzureADSSOForest -OnPremCredentials $Creds` using a Domain Admin credential, then delete `AZUREADSSOACC` via `Remove-ADComputer -Identity \"AZUREADSSOACC\"`.",
        verify: "Run `Get-AzureADSSOStatus` and confirm `False`, and verify `Get-ADComputer -Filter \"Name -eq 'AZUREADSSOACC'\"` returns no results.",
      },
      {
        issue: "Single user cannot sign in with new AD password after DC restore (`AADSTS50126: InvalidUserNameOrPassword`)",
        cause: "An AD Domain Controller restore or replication lag caused `ADSync` to miss the `uSNChanged` watermark for that user's password change.",
        fix: "Trigger a single-object password hash resync (`Invoke-ADSyncSingleObjectPasswordSync` or reset the user's password in AD to advance `uSNChanged`).",
        verify: "Confirm the user signs in to `https://myapps.microsoft.com` with the new password and `Sign-in logs` show `Status: Success`.",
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
    theory: [
      {
        heading: "What Hybrid Sync Error Triage and the Mass-Delete Brake Solve",
        body: "Synchronizing on-premises Active Directory to Microsoft Entra ID bridges two directories with different uniqueness rules and historical data hygiene. AD permits duplicate `proxyAddresses` across forest boundaries or non-routable `.local` UPNs, whereas Entra ID requires globally unique `userPrincipalName` and `proxyAddresses` within a tenant. Without automated safeguards, an accidental OU uncheck, AD recycle event, or misconfigured scoping filter can queue thousands of delete exports, wiping Exchange Online mailboxes and revoking user sessions. **Export Deletion Threshold** (the mass-delete brake) halts synchronization before bulk deletions execute, while structured **soft-match**, **hard-match**, and **IdFix** triage resolve identity collisions without data loss.",
      },
      {
        heading: "How Matching, Quarantine, and the Export Deletion Threshold Work",
        body: "During export to Entra ID, Entra Connect evaluates `onPremisesImmutableId` (**hard match**). If no object matches by `ImmutableId`, Entra attempts a **soft match** using `userPrincipalName` and primary `proxyAddresses` (`SMTP:`), provided the target cloud user is not already synced from another AD object and does not hold an Entra directory role. When a `proxyAddresses` or `userPrincipalName` collision occurs, Entra ID either rejects the export (`AttributeValueMustBeUnique`) or creates a **quarantined placeholder** with a `+` suffix or `.onmicrosoft.com` fallback UPN so the user can still sign in while admins remediate. Separately, before sending any delete batch to Entra ID, `ADSync` counts queued `Delete` operations in the Entra connector space; if the count meets or exceeds the configured threshold (default `500`), the export aborts with `stopped-deletion-threshold-exceeded`.",
      },
      {
        heading: "Key Concepts: Hard-Match, Soft-Match, and Quarantined Attributes",
        body: "**Hard-matching** binds an AD user to an existing cloud-only Entra user by stamping the Base64-encoded AD `objectGUID` (or `ms-DS-ConsistencyGuid`) onto the Entra user's `onPremisesImmutableId` via Microsoft Graph (`Update-MgUser`). **Soft-matching** links them automatically by matching `userPrincipalName` or `mail`/`proxyAddresses` when `onPremisesImmutableId` is null. **Attribute quarantine** is Entra ID's partial-write behavior: rather than dropping an entire user creation due to a duplicate `smtp:` alias, Entra strips or mangles only the conflicting value (`+1234@contoso.onmicrosoft.com`) and records the conflict in `OnPremisesProvisioningErrors` and **Entra Connect Health Sync Errors**.",
      },
      {
        heading: "Interactions with Entra Roles, Exchange Online, and Recycle Bin",
        body: "By security design, Entra ID blocks both **soft-match** and **hard-match** takeover against any cloud-only user holding an active or PIM-eligible **Entra directory role** (such as Global Administrator or User Administrator); attempting to match an AD account to a privileged cloud account fails to prevent on-premises AD compromise from escalating to cloud Global Admin. In **Exchange Online**, duplicate `proxyAddresses` often collide with **cloud-only Microsoft 365 Groups**, **Shared Mailboxes**, or **Teams channel email addresses** rather than other AD users, which is why `IdFix` alone may report zero AD conflicts. Additionally, soft-deleted users sitting in **Entra Deleted users** for 30 days still reserve their `ImmutableId` and `proxyAddresses` until permanently purged.",
      },
      {
        heading: "Limits, Defaults, and Operational Guardrails",
        body: "The **Export Deletion Threshold** defaults to **500 objects** on every Entra Connect Sync installation and is stored in the `ADSync` configuration (`Get-ADSyncExportDeletionThreshold`). Administrators can adjust this threshold to match organization size (for example, `100` for a 500-user tenant or `500` for larger enterprises) and should never leave it disabled permanently. **Entra Connect Health** requires **Entra ID P1** (or P2) for full sync error reporting and alerting in the portal, though `Get-MgUser` `OnPremisesProvisioningErrors` and `miisclient.exe` connector space inspection work under **Entra ID Free**. Soft-deleted Entra objects are retained for **30 days** before automatic permanent deletion.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A common misconception is that disabling the Export Deletion Threshold is a routine step during sync errors; in reality, disabling it should only happen after verifying every pending `Delete` in `CSExportAnalyzer.exe` is intentional, and it must be re-enabled immediately afterward. Another misconception is that `IdFix` catches all uniqueness conflicts; `IdFix` only scans on-premises AD and misses collisions with cloud-only M365 Groups or Entra `Deleted users`. As design guidance, always run `IdFix` before initial sync, keep the **500-object** (or smaller) deletion threshold active, use **hard-match** only for standard non-privileged accounts after verifying `ImmutableId`, and remediate `.local` UPNs in AD via UPN suffixes rather than relying on `.onmicrosoft.com` fallbacks.",
      },
    ],
    examples: [
      {
        title: "8,000-User University Halting an Accidental 2,400-User Mass Delete",
        situation: "During an AD OU restructuring at a university, an admin moved the `OU=Alumni` and `OU=GradStudents` containers outside the Connect Sync scoped parent OU.",
        configuration: "Entra Connect Sync had `Enable-ADSyncExportDeletionThreshold -DeletionThreshold 500` active.\nThe next delta export queued 2,412 `Delete` operations and immediately halted with `stopped-deletion-threshold-exceeded`.\nAdmins ran `csexport.exe` and `CSExportAnalyzer.exe`, identified the moved OUs, and re-checked them in `Domain and OU filtering`.",
        result: "Zero alumni or student mailboxes were soft-deleted, zero sessions were revoked, and the subsequent delta cycle cleared all pending deletes cleanly.",
      },
      {
        title: "1,800-Seat Healthcare Clinic Remediating Non-Routable .local UPNs",
        situation: "A clinic inherited an AD domain named `clinic.local` where 600 staff members were synced to Entra ID with fallback `jdoe@clinic.onmicrosoft.com` UPNs, breaking SAML SSO and Teams federation.",
        configuration: "Added `clinic.org` as an Alternative UPN Suffix in `Active Directory Domains and Trusts`.\nRan a PowerShell batch script updating `UserPrincipalName` in AD from `@clinic.local` to `@clinic.org` in waves of 100.\nVerified `SyncErrors` cleared in Entra Connect Health and `Get-MgUser`.",
        result: "All 600 staff transitioned to routable `@clinic.org` UPNs, resolving Teams external federation and SSO failures while retaining existing OneDrive and mailbox links.",
      },
      {
        title: "450-Person SaaS Company Resolving a Hidden M365 Group ProxyAddress Collision",
        situation: "A newly hired marketing director's AD account synced to Entra ID with a quarantined `smtp:` error (`AttributeValueMustBeUnique`), even though `IdFix` reported zero duplicates in AD.",
        configuration: "Queried `Get-MgUser` `OnPremisesProvisioningErrors` to identify the colliding address `smtp:events@saas.io`.\nSearched Exchange Online via `Get-EXORecipient -Filter \"EmailAddresses -eq 'smtp:events@saas.io'\"` and found a cloud-only M365 Group holding `events@saas.io`.\nRemoved the alias from the M365 Group and ran `Start-ADSyncSyncCycle -PolicyType Delta`.",
        result: "The quarantine error cleared on the next delta sync and the marketing director's primary mailbox received `events@saas.io` cleanly.",
      },
    ],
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
          '**Fix unintended OU moves first:** If the deletions were accidental, restore the AD OU move or OU checkbox and run `Start-ADSyncSyncCycle -PolicyType Delta`. Only disable the threshold temporarily for an approved M&A divestiture, then immediately re-enable `Enable-ADSyncExportDeletionThreshold -DeletionThreshold 500`.',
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
        issue: "Sync halted with `stopped-deletion-threshold-exceeded` in Synchronization Service Manager",
        cause: "Queued outbound Entra deletions exceeded the configured threshold (default `500`), typically caused by moving an OU out of scope or an HR script disabling/moving accounts in bulk.",
        fix: "Inspect `Search Connector Space → Pending Export → Delete` in `miisclient.exe`. If unintentional, fix the OU scope and run `Start-ADSyncSyncCycle -PolicyType Delta`. If intentional, run `Disable-ADSyncExportDeletionThreshold`, execute one `Delta` cycle, and immediately run `Enable-ADSyncExportDeletionThreshold -DeletionThreshold 500`.",
        verify: "Check `miisclient.exe` `Operations` tab and confirm the `Export` step on the Entra connector completes with `success` and `Get-ADSyncExportDeletionThreshold` shows `DeletionThreshold: 500`.",
      },
      {
        issue: "Re-hired employee recreated as a brand-new AD account fails sync with `InvalidSoftMatch`",
        cause: "The employee's previous Entra object still exists (active or in `Deleted users`) stamped with the old AD account's `ImmutableId`, while the new AD account has a different `objectGUID`.",
        fix: "If the old cloud mailbox/profile must be preserved, restore the cloud user, clear or update `OnPremisesImmutableId` (or stamp the old decoded GUID into the new AD user's `ms-DS-ConsistencyGuid`), and run a `Delta` sync. If starting fresh, permanently delete the stale object from `Deleted users` first.",
        verify: "Run `Start-ADSyncSyncCycle -PolicyType Delta` and verify `Get-MgUser -UserId <upn> -Property OnPremisesProvisioningErrors` returns an empty error list.",
      },
      {
        issue: "Hard-match or soft-match fails with `QuarantinedAttributeValueMustBeUnique` against a cloud admin account",
        cause: "Entra ID permanently blocks AD sync matching against any cloud-only user holding an active or PIM-eligible Entra directory role to prevent AD-to-cloud privilege escalation.",
        fix: "Do not sync privileged cloud-only admin accounts from AD; keep cloud admin accounts cloud-only (`-adm@tenant.onmicrosoft.com`) and create a separate standard AD user for daily productivity.",
        verify: "Confirm the cloud admin account has `OnPremisesSyncEnabled: False` and the standard user syncs cleanly without `InvalidSoftMatch` in `Entra Connect Health → Sync errors`.",
      },
      {
        issue: "User synced with a `+1234` quarantined UPN or `.onmicrosoft.com` fallback UPN",
        cause: "The user's AD `userPrincipalName` either uses an unverified/non-routable domain (such as `.local`) or collides with another active or soft-deleted Entra object's UPN.",
        fix: "Add and verify the custom domain in `Entra ID → Domain names`, update the AD `userPrincipalName` to the routable domain (or resolve the duplicate in AD / `Deleted users`), and run a `Delta` sync.",
        verify: "Run `Get-MgUser -UserId <upn> -Property UserPrincipalName,OnPremisesProvisioningErrors` and confirm the UPN has no `+` suffix or `.onmicrosoft.com` fallback and zero provisioning errors.",
      },
      {
        issue: "Duplicate `proxyAddresses` error (`AttributeValueMustBeUnique`) when `IdFix` shows zero AD conflicts",
        cause: "The colliding `smtp:` or `SMTP:` address is held by a cloud-only Microsoft 365 Group, Shared Mailbox, Resource Mailbox, or an object in Entra `Deleted users`.",
        fix: "Run `Get-EXORecipient -Filter \"EmailAddresses -eq 'smtp:<alias>'\"` in Exchange Online PowerShell (or check `Deleted users`) to locate the cloud-only holder and remove the duplicate alias.",
        verify: "Run `Start-ADSyncSyncCycle -PolicyType Delta` and confirm the error disappears from `Entra Connect Health → Sync errors`.",
      },
      {
        issue: "`Update-MgUser -OnPremisesImmutableId` fails when attempting a manual hard-match",
        cause: "The target `OnPremisesImmutableId` value is already assigned to another active or soft-deleted Entra user, or the caller lacks `User.ReadWrite.All` / Hybrid Identity Administrator permissions.",
        fix: "Search Entra `All users` and `Deleted users` for the conflicting `ImmutableId`, permanently remove the stale object if appropriate, and ensure the Base64 string is derived from `[System.Convert]::ToBase64String($Guid.ToByteArray())`.",
        verify: "Re-run `Update-MgUser -UserId <upn> -OnPremisesImmutableId <base64>` without error, then run `Delta` sync and confirm `miisclient.exe` shows `Updates: 1` with `success`.",
      },
      {
        issue: "Large batch of AD users stuck in `Pending Export` with `LargeObject` or `dn-attributes-failure`",
        cause: "A user or group object references a deleted/out-of-scope manager or member, or exceeds attribute size limits (e.g., excessive `userCertificate` entries).",
        fix: "Inspect the specific object's `Pending Export` error in `miisclient.exe`, clear stale `userCertificate` or out-of-scope `manager` references in AD, and trigger a `Delta` sync.",
        verify: "Confirm `miisclient.exe` `Export` statistics show `0` `Export Errors` and `Entra Connect Health` sync error count drops to `0`.",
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
    theory: [
      {
        heading: "What Entitlement Management Access Packages Solve",
        body: "Organizations commonly struggle with privilege sprawl caused by ad-hoc helpdesk tickets, manual group additions, and unmanaged external guest invitations. Once a user or vendor receives access to a SharePoint site, Teams workspace, or SaaS application, that access frequently persists long after the project ends. **Microsoft Entra Entitlement Management** replaces manual provisioning with self-service **Access Packages**—governed bundles of groups, Teams, SharePoint sites, and enterprise applications. Business owners delegate day-to-day administration via **Catalogs**, while Entra enforces multi-stage approvals, mandatory business justifications, deterministic expiration dates, and **Separation of Duties (SoD)** incompatibility rules.",
      },
      {
        heading: "How Access Packages, Policies, and Delivery Work Under the Hood",
        body: "An Access Package resides inside a **Catalog**, which acts as a delegation boundary holding specific resources (cloud security groups, M365 Groups/Teams, SharePoint Online sites, and Entra enterprise applications) and designated **Catalog Owners** or **Access Package Managers**. Each Access Package contains one or more **Assignment Policies** targeting either internal users, specific **Connected Organizations** (external B2B domains), or automated rule-based assignments. When a user submits a request at `https://myaccess.microsoft.com`, Entitlement Management evaluates **Incompatible Access Packages** and **Incompatible Groups** first. If no SoD conflict exists, it routes the request through up to three sequential approval stages; upon final approval, the provisioning engine writes the user into each bundled resource and schedules an expiration timer.",
      },
      {
        heading: "Key Concepts: Catalogs, Connected Organizations, and Incompatible Packages",
        body: "**Catalogs** isolate departmental resources so Finance or Engineering leads can manage their own Access Packages without holding tenant-wide Global Administrator or User Administrator roles. **Connected Organizations** represent trusted external partner domains (`@partner.com`), enabling their employees to self-request B2B access via a tenant-scoped My Access URL (`myaccess.microsoft.com/<domain>`) without an IT admin pre-creating guest accounts. **Incompatible Access Packages** (and **Incompatible Groups**) enforce **Separation of Duties (SoD)** bidirectionally: if Package A and Package B are marked incompatible, any user holding A is blocked from requesting B at request time, and vice versa.",
      },
      {
        heading: "Interactions with PIM for Groups, B2B Lifecycle, and Conditional Access",
        body: "Entitlement Management integrates directly with **PIM for Groups**: an Access Package policy can assign approved users as **Eligible** (rather than Active) members of a privileged security group, combining 180-day Entitlement Management recertification with Just-In-Time MFA activation. For external partners, Entitlement Management governs the full **B2B guest lifecycle**—when a guest's last Access Package assignment expires, tenant settings can automatically block sign-in and permanently delete the guest account 30 days later. Because Access Packages write to Entra security groups, they also drive **Conditional Access** app assignments and **SaaS SCIM provisioning** automatically.",
      },
      {
        heading: "Licensing, Limits, and Technical Constraints",
        body: "Entitlement Management requires **Entra ID P2** or **Microsoft Entra ID Governance** licensing for every internal user who requests, approves, or is assigned an Access Package, as well as for external B2B users (covered under Entra External ID MAU or P2 guest ratios). Entitlement Management can only add and remove members from **cloud-authored** Entra Security Groups and Microsoft 365 Groups; it cannot modify membership of **on-premises AD-synced** groups (`onPremisesSyncEnabled = true`) or dynamic groups. Each tenant supports up to **5,000 Access Packages**, **2,000 Catalogs**, and up to **3 approval stages** per policy, with configurable fallback approvers when a user's `manager` attribute is blank.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A frequent misconception is that configuring **Incompatible Access Packages** automatically strips access from users who already hold both toxic roles; in practice, SoD incompatibility blocks **new** requests at request time, so existing overlaps must be remediated separately via Access Reviews or PowerShell audits. Another misconception is leaving underlying security groups open to manual owner edits, which allows users to bypass SoD checks and expiration timers. As design guidance, remove manual group owners so Entitlement Management is the sole writer, always define a **Fallback approver** on Manager-approval stages, and configure B2B guest auto-block and 30-day purge in Entitlement Management settings.",
      },
    ],
    examples: [
      {
        title: "3,500-Employee Manufacturing Firm Enforcing SOX Separation of Duties",
        situation: "Internal audit flagged 19 employees who held both SAP Vendor Master Creation and SAP Payment Approval security groups simultaneously due to legacy helpdesk tickets.",
        configuration: "Created a `Finance-SOX` Catalog with two Access Packages: `AP-SAP-VendorCreate` and `AP-SAP-PaymentApprove`.\nMarked the two packages mutually incompatible under `Incompatible access packages` and added legacy direct groups to `Incompatible groups`.\nConfigured 2-stage approval (Stage 1: Manager + IAM Fallback; Stage 2: Finance Controller) with 180-day expiration and removed all manual group owners.",
        result: "Future conflicting requests were blocked immediately in My Access with a clear SoD policy message, and a one-time Access Review removed the 19 legacy overlaps prior to the Q4 SOX audit.",
      },
      {
        title: "1,200-Person Consulting Firm Automating External Vendor Onboarding",
        situation: "Project managers emailed IT weekly to invite external subcontractors to Teams and SharePoint, leaving 400+ stale B2B guest accounts active after contracts ended.",
        configuration: "Added 12 partner firms as `Connected organizations` and created per-client Access Packages scoped to `Specific connected organizations`.\nSet 90-day expiration with `Require approval to grant extension = Yes`.\nEnabled `Block external user from signing in = Yes` and `Remove external user after 30 days` in Entitlement Management global settings.",
        result: "IT ticket volume for guest invitations dropped by 85%, and dormant vendor guest accounts were automatically blocked and purged 30 days after project end dates.",
      },
      {
        title: "5,000-Seat Tech Enterprise Combining Access Packages with PIM for Groups",
        situation: "Engineering needed temporary 90-day access to Azure Kubernetes production read roles without standing active group memberships.",
        configuration: "Created a PIM-enabled Entra Security Group `SG-AKS-Prod-Read` requiring 4-hour MFA + justification on activation.\nBundled `SG-AKS-Prod-Read` inside an Access Package with `Member type = Eligible` and 90-day expiration.",
        result: "Approved engineers held zero standing active privileges, activated access Just-In-Time for 4-hour windows, and lost eligibility automatically at day 90 unless re-approved.",
      },
    ],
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
          '**Verify bidirectional enforcement:** Marking Package A incompatible with Package B automatically blocks users holding A from requesting B **and** users holding B from requesting A at `myaccess.microsoft.com`.',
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
        issue: "External B2B partner browsing `https://myaccess.microsoft.com` sees zero packages (\"No access packages available\")",
        cause: "External users not yet invited into your tenant must append your tenant domain hint (`https://myaccess.microsoft.com/contoso.com` or `?tenantId=<GUID>`), otherwise My Access opens against their own home tenant.",
        fix: "Distribute the tenant-scoped portal URL `https://myaccess.microsoft.com/<your-verified-domain>` and confirm the catalog has `Enabled for external users = Yes` with an active external request policy.",
        verify: "Have a test external user open `https://myaccess.microsoft.com/<your-verified-domain>` in an InPrivate window and confirm the Access Package appears in the catalog list.",
      },
      {
        issue: "Access Package request approved, yet assignment stays stuck in `Delivering` or fails with `ResourceDeliveryFailed`",
        cause: "Target SharePoint site owner deleted/changed site URL, or target group is an on-premises AD-synced group (Entitlement Management can only write to cloud-authored Security / M365 Groups).",
        fix: "Inspect `Access package → Assignments → [User] → Request details` and convert legacy AD-synced app groups to cloud-native Entra Security Groups (or use Group Writeback v2 in Cloud Sync if AD DS still consumes the group).",
        verify: "Check `Access package → Assignments` and confirm the assignment status transitions to `Delivered`, and verify the user appears in the target group's `Members` list.",
      },
      {
        issue: "Stage 1 Manager approval request stalls or fails immediately (`NoApproverFound`)",
        cause: "The requesting user's `manager` attribute is blank in Entra ID (common for contractors or new hires) and no **Fallback approver** was configured on Stage 1.",
        fix: "Edit the Access Package policy's `Requests → Approval → Stage 1` and add a dedicated `Fallback` approver group (such as `SG-IAM-Fallback-Approvers`).",
        verify: "Submit a test request from a user with a blank `manager` attribute and confirm the approval notification arrives in the fallback approver's My Access `Approvals` queue.",
      },
      {
        issue: "User receives `Access package is incompatible` error even after dropping the conflicting group",
        cause: "The user's removal from the incompatible Access Package or group is still propagating, or they still hold membership in a separate group listed under `Incompatible groups`.",
        fix: "Verify the user has no remaining `Active` or `Delivering` assignments in the conflicting Access Package and check direct/nested memberships in all listed `Incompatible groups`.",
        verify: "Re-submit the request in `https://myaccess.microsoft.com` and confirm the SoD block clears and the request enters `Pending approval`.",
      },
      {
        issue: "B2B guest user still exists in Entra `All users` after their Access Package expired",
        cause: "Global external user lifecycle settings in Entitlement Management were left at default (`Do not block/remove`), or the user still holds another active Access Package assignment.",
        fix: "Open `Identity governance → Entitlement management → Settings`, enable `Block external user from signing in = Yes`, and set `Number of days before removing external user = 30`.",
        verify: "Check `Entra ID → Users → [Guest]` after expiration; `Account enabled` should be `No` immediately and the object should move to `Deleted users` after 30 days.",
      },
      {
        issue: "Catalog Owner cannot add an enterprise application or SharePoint site to a Catalog",
        cause: "Entitlement Management requires the user adding a resource to a catalog to also be an owner of that resource (or hold Global/Identity Governance Admin) at the time of addition.",
        fix: "Assign the Catalog Owner as an Owner of the target Entra group, SharePoint site collection, or Enterprise App before adding it to the catalog's `Resources`.",
        verify: "Confirm the resource appears under `Catalog → Resources` with status `Available` without authorization errors.",
      },
      {
        issue: "Users still retain access after an Access Package assignment expires",
        cause: "The user was also added directly to the underlying security group outside Entitlement Management, so expiring the package only removes the package-tracked assignment if no manual membership remains—or manual re-addition occurred.",
        fix: "Audit the target group's `Members` against `Access package → Assignments`, remove unauthorized direct members, and restrict group ownership so only Entitlement Management manages membership.",
        verify: "Run `Get-MgEntitlementManagementAssignment` and compare with `Get-MgGroupMember`; confirm 100% parity with zero out-of-band members.",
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
    theory: [
      {
        heading: "What Recurring Access Reviews Solve",
        body: "Permissions granted for legitimate business reasons—such as temporary Conditional Access exclusions, project-based Microsoft 365 Group guest access, or Privileged Identity Management (PIM) eligibility—rarely get revoked manually when the need ends. Over time, tenants accumulate dormant external B2B guests, permanent Conditional Access bypasses, and stale privileged role assignments. **Microsoft Entra Access Reviews** automate periodic recertification by prompting resource owners, managers, or security teams to attest whether each user still requires access. When paired with **Auto-Apply** and **fail-closed** default decisions, Access Reviews systematically shrink standing privilege and guest exposure without manual ticket chasing.",
      },
      {
        heading: "How Access Reviews, Decision Helpers, and Auto-Apply Work",
        body: "An Access Review series runs on a defined recurrence (monthly, quarterly, or semi-annual) with a fixed review duration (for example, 7 or 14 days). When an instance starts, Entra ID evaluates the target scope (a security group, all M365 Groups with guests, an enterprise app, or a PIM directory/Azure role) and generates review items. If **Reviewer decision helpers** are enabled, Entra checks sign-in telemetry for the past **30 days** (tenant-wide for groups/roles, or app-specific for enterprise applications) and computes a **Deny** recommendation for inactive accounts alongside **User-to-group affiliation** peer-outlier signals. When the instance closes and `Auto apply results to resource` is enabled, Entra removes denied users—or applies `If reviewers don't respond = Remove access`—and writes the actions to `AuditLogs`.",
      },
      {
        heading: "Key Concepts: Fail-Closed Defaults, Multi-Stage Reviews, and Guest Block-Then-Delete",
        body: "**Fail-closed** configuration means setting `If reviewers don't respond` to `Remove access` (or `Take recommendations`) rather than `No change`, ensuring reviewer silence never preserves stale access. **Multi-stage reviews** split recertification into sequential steps—for example, Stage 1 where external guests self-attest their own access for 3 days, followed by Stage 2 where Group Owners review only those who responded `Approve`. For B2B guests, **30-day block-then-delete** immediately sets `accountEnabled = false` upon denial or non-response, revoking sign-in while preserving a 30-day recovery window before permanently deleting the guest object from the tenant.",
      },
      {
        heading: "Interactions with PIM, Conditional Access, and Hybrid Groups",
        body: "In **Privileged Identity Management (PIM)**, Access Reviews target both **Eligible** and **Active** assignments for Entra directory roles and Azure RBAC roles, preventing forgotten standing eligibility. For **Conditional Access**, monthly Access Reviews on temporary exclusion groups (`SG-CA-Exclude-MFA-Temp`) ensure exceptions expire automatically; however, **Break-Glass** exclusion groups (`SG-Tier0-BreakGlass`) must never be included in idle-based auto-removal reviews because emergency accounts intentionally remain unused between quarterly tests. Importantly, Access Reviews cannot auto-remove members from **on-premises AD-synced groups** (`onPremisesSyncEnabled = true`), because Active Directory is the authoritative source; those groups must be cloud-authored.",
      },
      {
        heading: "Licensing, Limits, and Scope Boundaries",
        body: "Access Reviews require **Entra ID P2** or **Microsoft Entra ID Governance** licensing for users acting as reviewers and for advanced capabilities such as **All Microsoft 365 Groups with Guest users**, **30-day inactive sign-in decision helpers**, and **Multi-stage reviews**. A single review definition can target up to 2,000 groups or all M365 Groups with guests tenant-wide, and **Auto-Apply** executes within hours of instance completion. On **Enterprise Application** reviews, the 30-day sign-in helper evaluates sign-ins specifically to that application, whereas on Group/Role reviews it evaluates any tenant sign-in.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A common misconception is that creating an Access Review automatically removes denied users; without `Auto apply results to resource = Enabled`, results remain advisory until an administrator manually clicks **Apply**. Another misconception is that self-review is acceptable for privileged roles or Conditional Access exclusions—reviewers should always be independent owners or IAM leads, with **Fallback reviewers** defined so ownerless M365 Groups do not stall. As design guidance, run **monthly** fail-closed reviews on CA exclusion groups, **quarterly** two-stage reviews on all M365 Guest groups with 30-day block-then-delete, and **quarterly** IAM-led reviews on Tier-0/Tier-1 PIM roles.",
      },
    ],
    examples: [
      {
        title: "2,200-User Financial Firm Governing Conditional Access Exclusion Groups",
        situation: "Auditors found 34 users sitting in `SG-CA-Exclude-MFA-Temp` months after hardware token replacements had finished.",
        configuration: "Created a monthly recurring Access Review scoped to `SG-CA-Exclude-MFA-Temp` with 7-day duration.\nAssigned `SG-IAM-Security-Leads` as reviewers (no self-review).\nEnabled `No sign-in within 30 days`, `Auto apply results = Enabled`, and `If reviewers don't respond = Remove access`.\nExcluded `SG-Tier0-BreakGlass` from all review scopes.",
        result: "Within two monthly cycles, 31 stale exclusions were automatically removed, reducing permanent MFA bypasses to zero while Break-Glass accounts remained untouched.",
      },
      {
        title: "7,500-Seat University Cleaning Up Dormant B2B Guest Accounts",
        situation: "Over 3,100 external guest accounts from past research collaborations remained active across hundreds of Microsoft 365 Groups, many with departed faculty owners.",
        configuration: "Created a quarterly review scoped to `Teams + Groups → All Microsoft 365 Groups with Guest users` (`Guest users only`).\nConfigured Stage 1 self-review (3 days) and Stage 2 `Group owners` with `SG-IAM-Governance-Reviewers` as Fallback reviewers.\nSet denied guest action to `Block user from signing in for 30 days, then remove user from the tenant`.",
        result: "1,420 dormant guests failed to self-attest in Stage 1 and were automatically blocked and purged 30 days later, with zero helpdesk escalations from active research partners.",
      },
      {
        title: "1,800-Employee SaaS Company Reclaiming Unused Salesforce Licenses",
        situation: "The IT team suspected dozens of employees retained Salesforce Enterprise licenses without logging in.",
        configuration: "Created a quarterly Enterprise Application Access Review targeting the `Salesforce` app assignment.\nEnabled `No sign-in within 30 days` (app-scoped telemetry) and `Take recommendations` on non-response with `Auto apply = Enabled`.",
        result: "The review flagged 68 employees with zero Salesforce sign-ins in 90 days; Auto-Apply removed their app assignments, reclaiming $10,200/month in SaaS licensing.",
      },
    ],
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
        issue: "Access Review completed with `Deny` decisions, yet denied users remain inside the Security Group",
        cause: "Either `Auto apply results to resource` was left unchecked, or the target group is synchronized from on-premises Active Directory (`Request_BadRequest: Cannot update a mail-enabled or on-premises synced group`).",
        fix: "Check `Access reviews → [Review] → Results` for apply errors. For cloud groups without Auto-Apply, click **Apply** manually and edit the series definition to enable `Auto apply`. For AD-synced groups, recreate the exception/app group as a cloud-native Entra Security Group.",
        verify: "Check `Access reviews → [Review] → Audit logs` for `Apply access review` with `Result: success` and confirm the denied user no longer appears in the group's `Members` blade.",
      },
      {
        issue: "M365 Group Guest review stalled with 0% responses because the original Team creator left the company",
        cause: "The Microsoft 365 Group had zero active `Owners` and `Fallback reviewers` were not configured on the Access Review series.",
        fix: "Configure `Fallback reviewers` (`SG-IAM-Governance-Reviewers`) under `Upon completion / Reviewers` on the series definition and deploy an ownerless M365 Group governance policy.",
        verify: "Inspect the active review instance under `Reviewers` and confirm fallback reviewers receive the review task email and can submit `Approve`/`Deny` decisions.",
      },
      {
        issue: "Break-Glass emergency account lost Global Administrator role after quarterly PIM Access Review",
        cause: "The Break-Glass account was included in a PIM role Access Review configured with `Take recommendations` or `If no response = Remove access`, and its >30-day inactivity triggered an automatic `Deny`.",
        fix: "Restore the Break-Glass account's permanent `Active` Global Administrator assignment (or dedicated Break-Glass PIM exclusion), and scope future PIM reviews or reviewer runbooks to explicitly approve Break-Glass accounts.",
        verify: "Confirm both Break-Glass accounts appear under `Roles and administrators → Global Administrator → Active assignments` and pass a quarterly sign-in test.",
      },
      {
        issue: "Access Review `No sign-in within 30 days` helper shows `Unknown` or `Recommend: Approve` for inactive users",
        cause: "The tenant lacks active **Entra ID P2 / Entra ID Governance** licensing for decision helpers, or the user signed in non-interactively (such as a background token refresh) within 30 days.",
        fix: "Verify Entra ID P2/Governance license assignment, and for SaaS license reclamation use an **Enterprise Application** Access Review so the helper evaluates app-specific sign-ins rather than tenant-wide sign-ins.",
        verify: "Open an active review instance and confirm the `Recommendation` column displays `Deny` with reason `No sign-in in the past 30 days` for truly inactive test users.",
      },
      {
        issue: "Denied B2B guest user can still sign in after Access Review Auto-Apply completed",
        cause: "The review was scoped only to a single group (`Remove user from resource` only) rather than configured with the guest tenant-level `Block user from signing in for 30 days, then remove user` action.",
        fix: "For tenant-wide guest hygiene, configure the review's `Upon completion` guest action to `Block user from signing in for 30 days, then remove user from the tenant`.",
        verify: "Check `Entra ID → Users → [Guest]` after Auto-Apply runs and confirm `Account enabled` is `No`, and `AuditLogs` records `Block user from signing-in`.",
      },
      {
        issue: "Reviewers report they never received the Access Review notification email",
        cause: "`Mail notifications` was disabled in review settings, reviewer mailboxes quarantined emails from `azure-noreply@microsoft.com`, or reviewers lack a valid `mail` attribute.",
        fix: "Enable `Mail notifications` and `Reminders` on the Access Review settings, allowlist `azure-noreply@microsoft.com`, and ensure reviewers have valid email addresses or use `https://myaccess.microsoft.com` directly.",
        verify: "Click **Send reminder** on the active review instance and confirm the reviewer receives the email or sees the pending item in `https://myaccess.microsoft.com` under `Access reviews`.",
      },
      {
        issue: "Multi-stage review skipped Stage 2 or failed to remove non-responders",
        cause: "Stage 1 was configured with `If reviewers don't respond = Approve` or Stage 2 reviewers were not set to receive only `Approve` outcomes from Stage 1.",
        fix: "Edit the multi-stage settings so Stage 1 uses `If no response = Remove access` (or `Take recommendations`) and Stage 2 is configured to review only `Approve` decisions from Stage 1.",
        verify: "Inspect `Reviewers` and `Results` on a completed test instance to confirm Stage 1 non-responders are automatically denied without advancing to Stage 2.",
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
    subtitle: 'UTC employeeLeaveDateTime precision, on-demand Run kill-switch (up to 10 users), Mover privilege stripping & Logic App extensions',
    oneLiner:
      'Executes on-demand hostile offboarding, prevents UTC leave-date traps, strips prior department access on Mover changes, and invokes Logic Apps.',
    theory: [
      {
        heading: "What Lifecycle Workflows Solve for Joiner-Mover-Leaver (JML)",
        body: "Manual Joiner-Mover-Leaver (JML) administration creates two high-severity security gaps: departed employees retaining active cloud sessions for hours or days after termination, and internal transfers accumulating static group memberships across departments (**privilege creep**). **Microsoft Entra ID Governance Lifecycle Workflows** automates identity state transitions using declarative triggers and ordered task sequences. Scheduled **Leaver** workflows act on HR-synchronized `employeeLeaveDateTime` attributes, **Run-on-demand** workflows provide an immediate kill-switch for hostile walk-out terminations (up to 10 users per run), **Mover** workflows react to `department` or `jobTitle` attribute mutations, and **Custom Task Extensions** invoke Azure Logic Apps for downstream ITSM, Intune, or Exchange actions.",
      },
      {
        heading: "How Triggers, Task Ordering, and CAE Work Under the Hood",
        body: "Lifecycle Workflows evaluates all enabled **Scheduled** workflows on a tenant-wide polling interval (configurable from 1 to 24 hours, default 3 hours). For scheduled Leaver workflows, Entra compares `employeeLeaveDateTime` (stored strictly in UTC) against the current time plus/minus configured offset days. When a user matches the workflow's **Execution conditions** (`scope` rule and `trigger`), Entra executes tasks sequentially in the defined order. Placing `Disable user account` before `Revoke all refresh tokens` ensures `accountEnabled = false` is committed first, preventing cached desktop clients from minting a new token in the gap. Once disabled and revoked, **Continuous Access Evaluation (CAE)**-capable services (Exchange Online, SharePoint Online, Teams, and Microsoft Graph) reject existing access tokens within minutes.",
      },
      {
        heading: "Key Concepts: UTC Leave-Date Mapping, Run-on-Demand, and Custom Extensions",
        body: "A critical operational concept is **UTC shift-end mapping**: if an HR feed (Workday or SAP SuccessFactors) writes a date-only string converted to `YYYY-MM-DDT00:00:00Z`, a New York (`UTC-5`) employee's leaver workflow fires at 7:00 PM EST the night *before* their final workday. Mapping `employeeLeaveDateTime` to the worker's local shift-end in UTC prevents premature lockouts. **Run on demand** bypasses the schedule entirely, starting immediately via the portal or Graph `POST /workflows/{id}/activate` for insider-threat terminations. **Custom Task Extensions** call an Azure Logic App via either `Launch and continue` (asynchronous) or `Launch and wait` (synchronous callback up to timeout).",
      },
      {
        heading: "Interactions with HR Inbound Provisioning, Dynamic Groups, Intune, and AD",
        body: "Lifecycle Workflows pairs directly with **HR-driven Inbound Provisioning** (Workday/SuccessFactors) to receive `employeeHireDate`, `employeeLeaveDateTime`, and `department`. When a Mover's `department` changes or a Leaver's `accountEnabled` becomes `false`, **Dynamic Membership Groups** update automatically; however, the built-in `Remove user from all groups` task only removes **cloud-authored** Security and M365 Groups and cannot modify **on-premises AD-synced** groups (`onPremisesSyncEnabled = true`). For hybrid AD accounts, HR Inbound Provisioning or a Logic App calling an Azure Automation Hybrid Runbook Worker must disable the AD account and clear AD group memberships. Logic Apps authenticated via **System-Assigned Managed Identity** can also trigger **Intune** `retire`/`wipe` or convert Exchange mailboxes to Shared Mailboxes before licenses are stripped.",
      },
      {
        heading: "Licensing, Limits, and Timing Constraints",
        body: "Lifecycle Workflows requires **Microsoft Entra ID Governance** licensing (available as an add-on to Entra ID P1/P2 or Microsoft 365 E3/E5) for every governed user. A tenant can create up to **100 workflows** (up to **25 tasks** per workflow) and up to **100 Custom Task Extensions**. The minimum scheduled evaluation interval is **1 hour** (default 3 hours), while **Run on demand** starts straight away, for up to 10 users at a time. When using `Remove all licenses`, ensure any Exchange Online mailbox conversion or Litigation Hold step runs *before* license removal, because removing the Exchange Online license immediately disconnects the mailbox unless Litigation Hold or an Inactive Mailbox retention policy is already applied.",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A common misconception is that `Remove user from all groups` clears on-premises AD groups; in reality, it skips AD-synced and dynamic groups and logs a partial completion unless AD is updated separately. Another misconception is relying solely on scheduled Leaver workflows for terminations; scheduled intervals (every 3 hours by default, 1 hour at the fastest) are too slow for hostile walk-outs. As design guidance, set the tenant workflow schedule to **1 hour**, map `employeeLeaveDateTime` to **local shift-end UTC**, maintain a dedicated **Run-on-demand** hostile leaver workflow, exclude break-glass/service accounts via explicit scope filters (`employeeId ne null`), and always order `Disable user account` before `Revoke all refresh tokens`.",
      },
    ],
    examples: [
      {
        title: "4,500-Employee Logistics Firm Fixing Premature New York Offboarding",
        situation: "US East Coast employees were getting locked out at 7:00 PM EST the evening before their last day because Workday inbound provisioning wrote `employeeLeaveDateTime` as `00:00:00Z`.",
        configuration: "Updated the Workday provisioning attribute expression to append `T22:00:00Z` (5:00 PM EST) for US East workers and `T07:00:00Z` for Sydney workers.\nSet `Workflow schedule` to `1 hour`.\nOrdered Leaver tasks: `Disable user account` → `Revoke all refresh tokens` → `Remove user from all groups` → `Remove all access package assignments` → `Remove all licenses`.",
        result: "Premature lockouts dropped to zero, and all scheduled departures completed cleanly within 1 hour of local shift end.",
      },
      {
        title: "2,000-Seat Fintech Executing Immediate Hostile Walk-Out Containment",
        situation: "SOC and HR needed an immediate kill-switch for involuntary terminations that could not wait for the next scheduled run (every 3 hours by default).",
        configuration: "Created `LCW-Leaver-Immediate-Hostile` with `Run on demand` trigger.\nAdded tasks: `Disable user account`, `Revoke all refresh tokens`, `Remove all access package assignments`, and a `Launch and wait` Logic App Custom Extension.\nThe Logic App used a System-Assigned Managed Identity to issue Intune `retire` on corporate mobile devices and open a ServiceNow laptop-retrieval ticket.",
        result: "During 14 involuntary terminations over 6 months, SOC started containment straight away via Graph API `POST /activate` instead of waiting for the 3-hour schedule, with CAE rejecting Exchange/Teams sessions immediately.",
      },
      {
        title: "3,000-Person Software Company Eliminating Mover Privilege Creep",
        situation: "Engineers transferring to Marketing or Sales kept static security groups and manually approved Access Packages from their prior teams for years.",
        configuration: "Created a `Mover` workflow triggered on `Attribute changes` (`department`) scoped to `userType eq 'Member' and accountEnabled eq true`.\nConfigured tasks to notify both old and new managers via email and invoke a Logic App that creates a 7-day targeted Access Review on the user's static group memberships.",
        result: "Over 92% of non-birthright static group memberships from prior departments were removed within 7 days of internal transfers.",
      },
    ],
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
          '**Create a dedicated Hostile Leaver workflow (`Run on demand`):** Scheduled workflows evaluate every `3 hours` by default (`1–24 hours` is allowed). Maintain a dedicated `LCW-Leaver-Immediate-Hostile` workflow so HR/SOC responders can select a user, click **Run on demand**, and start all 6 containment tasks straight away (up to 10 users per run; each task still takes its own time to finish).',
        ],
        fieldTable: {
          title: 'employeeLeaveDateTime Timezone Trap & Lifecycle Execution Timing Matrix',
          headers: ['Scenario / HR Feed Value', 'Employee Local Timezone', 'Actual Execution Window (UTC)', 'Operational Outcome'],
          rows: [
            ['Naive Date-Only (`2026-12-18T00:00:00Z`)', 'New York (`UTC-5` EST)', 'Dec 17 at 7:00 PM EST (Night BEFORE last day)', 'Premature lockout 22 hours early during final workday'],
            ['Shift-End Mapped (`2026-12-18T22:00:00Z`)', 'New York (`UTC-5` EST)', 'Dec 18 at 5:00 PM EST (+ workflow schedule interval)', 'Clean end-of-shift offboarding without morning disruption'],
            ['Shift-End Mapped (`2026-12-18T07:00:00Z`)', 'Sydney (`UTC+11` AEDT)', 'Dec 18 at 6:00 PM AEDT', 'Accurate APAC end-of-day termination'],
            ['Hostile Walk-Out (`Run on demand`)', 'Any global location', 'Starts straight away on click or Graph POST (up to 10 users per run)', 'Skips the 3-hour scheduler for active insider-threat containment'],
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
          title: 'Workflow Execution Frequency (`3 hours` by default, `1–24 hours` allowed) vs. Continuous Access Evaluation (CAE)',
          body: 'Scheduled workflows poll on your tenant\'s configured `Workflow schedule` (`1` to `24` hours, default `3` hours; reduce to `1 hour` under `Lifecycle Workflows → Workflow settings`). Once the `Disable user account` + `Revoke all refresh tokens` tasks execute, CAE-capable workloads (Exchange Online, SharePoint Online, Teams, MS Graph) reject existing access tokens in near real time instead of waiting out the remaining 60-minute JWT lifetime.',
        },
      ],
    },
    troubleshootingFixes: [
      {
        issue: "Employee disabled at 7:00 PM the night BEFORE their final scheduled day in US Eastern / Pacific",
        cause: "HR connector wrote a date-only string converted to `YYYY-MM-DDT00:00:00Z` (midnight UTC), which corresponds to 7:00 PM EST / 4:00 PM PST the preceding calendar evening.",
        fix: "Update the Workday/SuccessFactors inbound attribute mapping expression using `FormatDateTime` / `DateAdd` to append the worker's location shift-end UTC offset (e.g. `T23:59:00Z` or regional office close UTC hour).",
        verify: "Inspect the user's `employeeLeaveDateTime` via `Get-MgUser -Property EmployeeLeaveDateTime` and confirm the timestamp matches local shift-end UTC, then verify `Workflow history` executes after local close.",
      },
      {
        issue: "`Remove user from all groups` task reports `Partial failure` in Workflow History Runs",
        cause: "The user belonged to **Dynamic Membership Groups** or **On-Premises AD-Synced Groups**, which cannot be modified via direct cloud group-member DELETE calls.",
        fix: "Inspect task details in `Workflow history`: dynamic cloud groups automatically drop membership once `accountEnabled eq false` is evaluated in the rule, while on-prem AD group removal must happen in AD DS via HR-to-AD provisioning or Hybrid Runbook.",
        verify: "Confirm all cloud-authored static groups are removed in `Entra ID → Users → [User] → Groups`, and verify dynamic groups drop membership after `accountEnabled` updates.",
      },
      {
        issue: "User continues accessing Outlook/Teams briefly after `Revoke all refresh tokens` ran",
        cause: "`Revoke all refresh tokens` was ordered *before* `Disable user account`, allowing an active desktop client to silently re-authenticate and mint a new token before `accountEnabled = false` took effect.",
        fix: "Reorder workflow tasks so `Disable user account` is strictly Task #1 and `Revoke all refresh tokens` is Task #2.",
        verify: "Run a test on-demand execution and confirm `Workflow history → Tasks` shows `Disable user account` completed prior to `Revoke all refresh tokens`, and `Sign-in logs` show `AADSTS50057` (User account is disabled).",
      },
      {
        issue: "Custom Task Extension (`Launch and wait`) times out or fails with `401 Unauthorized`",
        cause: "The Azure Logic App failed to POST the callback URL back to Lifecycle Workflows within the timeout window, or its System-Assigned Managed Identity lacks the required Graph/Intune API permissions.",
        fix: "Verify the Logic App run history in Azure Portal, grant the Logic App Managed Identity the required Graph App Roles (e.g., `DeviceManagementManagedDevices.PrivilegedOperations.All`), and ensure the `HTTP` callback action executes on both success and handled failure.",
        verify: "Check `Lifecycle Workflows → [Workflow] → Workflow history → Tasks` and confirm the Custom Extension task reports `Completed` without `CallbackTimeout`.",
      },
      {
        issue: "Scheduled Leaver workflow did not trigger for a terminated employee",
        cause: "The user did not match the workflow's `Execution conditions` scope filter (e.g., `employeeId` was null), `employeeLeaveDateTime` was outside the trigger offset window, or `IsSchedulingEnabled` was `false`.",
        fix: "Test the user against the workflow's scope rule, verify `employeeLeaveDateTime` is populated in ISO-8601 UTC, and confirm `Schedule` is enabled on the workflow.",
        verify: "Run `Get-MgIdentityGovernanceLifecycleWorkflow` to confirm `IsEnabled: True` and `IsSchedulingEnabled: True`, and check `Workflow history → Users` for the target user.",
      },
      {
        issue: "Exchange Online mailbox disappeared immediately after Leaver workflow completed",
        cause: "`Remove all licenses` executed before a Shared Mailbox conversion or Litigation Hold was applied, and no M365 retention policy covered the mailbox.",
        fix: "Move `Remove all licenses` to the end of the workflow (after any Logic App Shared Mailbox conversion / Litigation Hold task) or apply a tenant-wide M365 Retention Policy.",
        verify: "Check `Exchange admin center → Recipients → Mailboxes` and confirm the departed user's mailbox remains accessible as a Shared or Inactive Mailbox.",
      },
      {
        issue: "Break-glass or service account accidentally matched a Mover/Leaver scope rule",
        cause: "The workflow's `Scope` filter was set too broadly (e.g., `userType eq 'Member'` without excluding admin/service naming prefixes or requiring `employeeId ne null`).",
        fix: "Update `Execution conditions → Scope` to `employeeId ne null and not(startsWith(userPrincipalName, 'bg-')) and not(startsWith(userPrincipalName, 'svc-'))`.",
        verify: "Use **Run on demand** dry-check or inspect `Workflow history` to confirm zero break-glass or service accounts appear in `Users processed`.",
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
# Trigger Immediate Hostile Termination ("Run on Demand", starts straight away) via Microsoft Graph for a target User Object ID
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
    theory: [
      {
        heading: "What SSPR Hardening, Registration Campaigns, and Smart Lockout Solve",
        body: "When organizations still rely on passwords for legacy or hybrid workloads, two vulnerabilities dominate helpdesk and account-takeover incidents: weak **Self-Service Password Reset (SSPR)** gates (such as single-factor SMS or guessable security questions) and **password spray** attacks that either breach accounts or lock out legitimate users via on-premises AD lockout policies. Hardening SSPR to require **two independent strong methods**, nudging users onto **Microsoft Authenticator** through **Registration Campaigns**, and tuning **Entra Smart Lockout** neutralizes both vectors. Attackers from unfamiliar IP addresses are throttled in the cloud before reaching on-premises Domain Controllers, while legitimate employees continue working uninterrupted.",
      },
      {
        heading: "How Combined Registration, Registration Campaigns, and Smart Lockout Work",
        body: "Modern Entra tenants use **Combined Security Info Registration** (`https://aka.ms/mysecurityinfo`), meaning methods enrolled once serve both Conditional Access MFA and SSPR (governed by the Unified Authentication Methods policy). When a **Registration Campaign** is enabled for a user who currently only holds weak methods (such as SMS or Voice), Entra prompts them immediately after interactive sign-in to enroll Microsoft Authenticator, allowing up to a configured number of snoozes before requiring enrollment. Separately, **Entra Smart Lockout** maintains two encrypted, hashed IP buckets per user: **familiar locations** (IPs from which the user has previously authenticated successfully) and **unfamiliar locations**. Failed attempts from unfamiliar IPs increment only the unfamiliar counter, isolating brute-force or spray noise from the user's normal workstations.",
      },
      {
        heading: "Key Concepts: Two-Gate SSPR, Familiar IP Buckets, and Custom Banned Passwords",
        body: "Setting `Number of methods required to reset = 2` forces an attacker to compromise two independent factors (for example, Microsoft Authenticator plus an alternate email or phone) before changing a password. **Familiar IP isolation** ensures that if a botnet sprays 50 wrong passwords from Tor or VPS egress nodes, `AADSTS50053` (`IdsLocked`) blocks the attacker's unfamiliar bucket while the user's familiar office or home IP remains unlocked. **Microsoft Entra Password Protection** pairs a global Microsoft banned-password list with a tenant-specific **Custom banned password list** (company names, product codenames, seasonal strings), normalizing character substitutions (`@` for `a`, `0` for `o`) across cloud SSPR and—with the on-premises DC agent—Active Directory password changes.",
      },
      {
        heading: "Interactions with Conditional Access, Hybrid AD Lockout, and Admin Roles",
        body: "Hardening SSPR must be paired with a **Conditional Access** policy targeting `User actions → Register security information`. Without restricting `aka.ms/mysecurityinfo` to a **Trusted Network + Compliant Device** or **Temporary Access Pass (TAP)**, an attacker with a phished password and one weak factor can register a second Authenticator method and execute a full SSPR takeover. In hybrid tenants using **Pass-through Authentication (PTA)** or **AD FS**, Entra Smart Lockout's threshold (for example, `10` attempts) must be set well below on-premises AD's `Account lockout threshold` (for example, `25`+) so Entra absorbs password sprays in the cloud rather than locking the AD account. Privileged Entra role holders are hardcoded by Microsoft to a strict two-method policy without security questions.",
      },
      {
        heading: "Licensing, Limits, and Default Thresholds",
        body: "Basic cloud SSPR for cloud-only users is available in **Entra ID Free** (for password change/reset with limited methods), while **Entra ID P1** (or P2) is required for **Password Writeback** to on-premises AD, **group-scoped SSPR**, **Custom Smart Lockout** tuning, **Custom Banned Password Lists**, and **Entra Password Protection on-premises agents**. Default Smart Lockout triggers after **10** failed attempts with an initial **60-second** lockout duration that escalates exponentially on repeated bursts. Registration Campaigns support configurable snooze intervals (default `1 day`) and up to **3 snoozes** before enforcement, and the custom banned password list accepts up to **1,000** entries (4–16 characters each).",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A frequent misconception is that setting Entra Smart Lockout to `10` guarantees users will never be locked out during an attack; if the spray originates from a shared corporate NAT or SASE egress IP that matches the user's familiar IP hash, the familiar bucket itself locks out. Another misconception is keeping `Security questions` enabled for user convenience; static answers are easily harvested via OSINT and should be disabled globally. As design guidance, mandate **2 SSPR methods**, disable **Security questions** and **Office phone**, enable **Notify users on password resets**, run **Registration Campaigns** in phased waves, and keep Smart Lockout at `10` attempts / `60` seconds with on-prem AD lockout at `25` or higher.",
      },
    ],
    examples: [
      {
        title: "2,800-Employee Healthcare Network Stopping Password-Spray AD Lockouts",
        situation: "A hospital network using Pass-through Authentication experienced weekly helpdesk floods because external password sprays locked out 40+ clinician AD accounts every Monday morning.",
        configuration: "Set Entra Smart Lockout `Lockout threshold = 8` and `Lockout duration = 60` seconds.\nRaised on-premises AD `Account lockout threshold` via Default Domain Policy from `5` to `25`.\nDeployed Entra Password Protection DC agents across all 6 Domain Controllers with a 45-term custom banned list.",
        result: "External password sprays were absorbed in Entra's unfamiliar IP bucket (`AADSTS50053`), reducing Monday morning AD account lockout tickets by 94%.",
      },
      {
        title: "1,600-Seat Financial Services Firm Migrating SMS Users via Registration Campaign",
        situation: "Over 650 employees still relied solely on SMS for MFA and SSPR, exposing the firm to SIM-swap social engineering.",
        configuration: "Enabled `Registration campaign` in waves of 400 users targeting `Microsoft Authenticator` with `Days allowed to snooze = 1` and `Limited number of snoozes = 3`.\nPaired with a Conditional Access policy requiring `Compliant Device` or `TAP` for `Register security information`.",
        result: "Within 21 days, 91% of targeted employees enrolled Microsoft Authenticator without helpdesk intervention, allowing SMS to be restricted in Authentication Methods.",
      },
      {
        title: "900-User Manufacturing Firm Hardening 1-Gate SSPR After Phishing Incident",
        situation: "An attacker who compromised an employee's personal Gmail used 1-gate SSPR (`Alternate email`) to reset the employee's corporate password.",
        configuration: "Changed `Protection → Password reset → Authentication methods` to `Number of methods required to reset = 2`.\nDisabled `Security questions` and `Office phone` globally.\nEnabled `Notify users on password resets = Yes` and `Notify all admins when other admins reset their password = Yes`.",
        result: "Single-factor SSPR resets were eliminated, and all subsequent reset events generated immediate user and SOC notifications.",
      },
    ],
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
            ['Microsoft Authenticator Push / OATH Code', 'Yes (Strong)', 'Resistant to telecom SIM-swap; Number Matching enforced. Authenticator and OATH tokens count as a single SSPR method', '**Enable** as primary Gate #1, and pair it with a second method of a different kind'],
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
        issue: "Users receive `AADSTS50053: The account is locked, you've tried to sign in too many times` despite zero failed attempts in on-premises AD",
        cause: "Entra Smart Lockout triggered in the cloud (`IdsLocked`) due to stale saved credentials on an old mobile device/ActiveSync client sharing their familiar IP, or an external spray hitting unfamiliar IPs where the user is currently traveling on hotel Wi-Fi.",
        fix: "Wait out the current exponential Smart Lockout duration (do not keep retrying during lockout, which extends the timer), sign in from a known compliant corporate device/network or via passwordless Authenticator/Passkey (which bypasses password lockout), and purge stale iOS/Android Mail profiles.",
        verify: "Query `SigninLogs` for `ResultType == \"50053\"` for the user and confirm `AADSTS50053` stops once the lockout window expires and the user signs in successfully (`ResultType == \"0\"`).",
      },
      {
        issue: "User enrolled in SSPR attempts reset at `passwordreset.microsoftonline.com` and sees \"You haven't registered for password reset\"",
        cause: "Tenant requires **2 methods** for SSPR, while the user only enrolled **1 method** (e.g. Authenticator only, with no phone or email). Microsoft Authenticator, software OATH tokens and hardware OATH tokens all count as **one** SSPR method together, so Authenticator plus an OATH token is still only one, or their registered method is disabled for SSPR in Unified Authentication Methods.",
        fix: "Check `Users → [User] → Authentication methods → Usable authentication methods` blade (which explicitly flags `Usable for MFA` vs `Usable for SSPR`) and issue a 1-hour One-Time TAP so the user can enroll a second strong method at `https://aka.ms/mysecurityinfo`.",
        verify: "Run `Get-MgReportAuthenticationMethodUserRegistrationDetail -Filter \"userPrincipalName eq '<upn>'\"` and confirm `IsSsprCapable` is `True`.",
      },
      {
        issue: "Registration Campaign nudge never appears for SMS-only users during sign-in",
        cause: "The user's account is excluded from the Registration Campaign target group, Microsoft Authenticator is not enabled for them in `Authentication methods → Policies`, or they recently snoozed within `snoozeDurationInDays`.",
        fix: "Verify `Microsoft Authenticator` is enabled for the user's group in `Authentication methods → Policies` and confirm the user is included in the Registration Campaign scope.",
        verify: "Have a test SMS-only user sign in interactively to `https://portal.office.com` and confirm the `Keep your account secure` Authenticator registration prompt appears.",
      },
      {
        issue: "Password spray locks out users in on-premises AD before Entra Smart Lockout triggers",
        cause: "The on-premises AD `Account lockout threshold` (e.g., `5`) is lower than or equal to Entra Smart Lockout's `Lockout threshold` (default `10`), or PTA/AD FS forwards bad attempts directly to AD.",
        fix: "Set Entra Smart Lockout `Lockout threshold = 8` (or `5`) and raise on-premises AD `Account lockout threshold` to at least `25`.",
        verify: "Check Domain Controller Event ID `4740` (Account Lockout) volume over 48 hours and confirm cloud sprays log `AADSTS50053` in Entra `SigninLogs` without locking AD accounts.",
      },
      {
        issue: "User's SSPR reset fails with `Your password doesn't meet the complexity requirements` despite meeting AD length",
        cause: "The chosen password matched a term in Entra Password Protection's global or custom banned password list (including character substitutions like `0` for `o` or `@` for `a`).",
        fix: "Instruct the user to choose a passphrase without company/product names or common substitutions; verify custom banned list entries do not contain overly short generic substrings.",
        verify: "Have the user submit a unique passphrase at `https://passwordreset.microsoftonline.com` and confirm `AuditLogs` records `Reset password (self-service)` with `Result: success`.",
      },
      {
        issue: "User cannot register a second SSPR method at `aka.ms/mysecurityinfo` from home (`AADSTS53003`)",
        cause: "Conditional Access `Register security information` policy requires a `Compliant Device` or `Trusted Location`, blocking an unmanaged personal device.",
        fix: "Have the user register from their corporate-managed laptop/phone, or issue a time-bound **Temporary Access Pass (TAP)** if the CA policy allows TAP-based bootstrap registration.",
        verify: "Inspect `SigninLogs` for the user targeting `Register security information` and confirm `ConditionalAccessStatus == \"success\"` after using a compliant device or TAP.",
      },
      {
        issue: "Privileged admin attempts to use `Security questions` or 1-method SSPR and is blocked",
        cause: "Microsoft enforces a hardcoded, non-editable 2-method strong SSPR policy for all Entra directory role holders regardless of tenant SSPR settings.",
        fix: "Keep admin accounts cloud-only and use FIDO2 security keys plus Temporary Access Pass (TAP) break-glass/recovery procedures rather than user-facing SSPR.",
        verify: "Confirm the admin's `Usable authentication methods` blade lists FIDO2 / Authenticator and that `Admin` role accounts are excluded from standard SSPR dependency.",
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
    theory: [
      {
        heading: "What WHfB Cloud Kerberos Trust and Entra CBA Solve",
        body: "Organizations transitioning from on-premises Active Directory to cloud-first authentication face two recurring challenges: enabling passwordless **Windows Hello for Business (WHfB)** sign-ins to access on-premises SMB file shares and Kerberos apps without complex PKI/key-sync pipelines, and supporting hardware **X.509 smart cards** (PIV/CAC or YubiKey) without maintaining on-premises AD FS farms. **WHfB Cloud Kerberos Trust** eliminates Entra Connect key writeback delays and user-certificate SCEP infrastructure by issuing partial Kerberos tickets directly from Entra ID. **Microsoft Entra Certificate-Based Authentication (CBA)** eliminates AD FS by validating client certificates natively in the cloud against an uploaded **Tenant PKI** trust store and **high-affinity** user bindings.",
      },
      {
        heading: "How Cloud Kerberos Trust and Native Entra CBA Work Under the Hood",
        body: "In **Cloud Kerberos Trust**, an administrator provisions a virtual read-only domain controller object (`AzureADKerberos` / `krbtgt_AzureAD`) in AD. When a user unlocks a Windows 10/11 device with WHfB (TPM-backed biometric or PIN), Entra ID issues a Primary Refresh Token (PRT) alongside a **partial Kerberos Ticket-Granting Ticket (TGT)** signed with the `AzureADKerberos` key. The Windows client presents that partial TGT to any Windows Server 2016+ Domain Controller, which exchanges it for a full on-premises Kerberos TGT and service tickets immediately. For **Entra CBA**, the browser presents the user's X.509 certificate over mutual TLS to Entra ID; Entra validates the chain against its **Public Key Infrastructure** store, downloads the CA's **Certificate Revocation List (CRL)** over public unauthenticated HTTP (port 80), and maps the certificate to a user via `certificateUserIds`.",
      },
      {
        heading: "Key Concepts: High-Affinity Bindings, Policy OIDs, and TPM Hardware Keys",
        body: "**Username binding affinity** determines how Entra CBA links an X.509 certificate to a user account. **Low-affinity** bindings (`PrincipalName` or `RFC822Name` in SAN) trust the UPN string inside the certificate, which is vulnerable if any trusted sub-CA allows requester-supplied SANs (`ESC1`). **High-affinity** bindings (`SubjectKeyIdentifier`, `SHA1PublicKey`, or `IssuerAndSerialNumber`) cryptographically pin the certificate's public key or exact issuer+serial to `authorizationInfo.certificateUserIds` (`X509:<SKI>...`). **Authentication binding rules** map specific **Certificate Policy OIDs** (such as hardware PIV OID `2.16.840.1.101.3.2.1.3.13`) to `Multi-factor authentication` protection levels. For WHfB, requiring **TPM 2.0** ensures private keys never leave hardware.",
      },
      {
        heading: "Interactions with Conditional Access, Intune, and Tier-0 AD Accounts",
        body: "Both WHfB and hardware-backed Entra CBA (configured as `Multi-factor authentication` via Policy OID or issuer rules) satisfy **Phishing-Resistant MFA** **Authentication Strengths** in **Conditional Access**. **Intune** Settings Catalog policies deploy WHfB Cloud Kerberos Trust (`Use cloud trust for on-prem auth = Enabled`, `Use TPM = Required`) and push smart-card/CBA root certificates to managed endpoints. By security design, `krbtgt_AzureAD` in Cloud Kerberos Trust blocks **Domain Admins** and Tier-0 AD groups from receiving cloud-issued partial Kerberos TGTs, preventing cloud compromise from pivoting into on-premises Domain Admin Kerberos sessions.",
      },
      {
        heading: "Licensing, Limits, and Operational Requirements",
        body: "**Windows Hello for Business** and **Entra CBA** are included in **Entra ID Free**, while **Phishing-Resistant MFA Authentication Strengths** in Conditional Access require **Entra ID P1** (or P2). Cloud Kerberos Trust requires **Windows Server 2016 or later** Domain Controllers (for partial TGT exchange) and **Windows 10/11** clients with line-of-sight to a DC when accessing on-premises resources. For **Entra CBA**, every uploaded Root and Intermediate CA needs one internet-reachable `CRL URL`. Entra accepts HTTP or HTTPS, but Microsoft recommends plain **HTTP** to avoid delays and circular certificate checks. The CRL must be under **20 MB** and download within **10 seconds**. Internal `.local` or LDAP CRLs can't be reached, so CBA fails (for example `AADSTS500173` unable to download, or `AADSTS2205012` timed out).",
      },
      {
        heading: "Common Misconceptions and Design Guidance",
        body: "A common misconception is that WHfB Cloud Kerberos Trust requires AD FS or an internal enterprise PKI for user certificates; in fact, it is the only hybrid Windows Hello model that needs **no certificates at all** (not even domain controller certificates), just Microsoft Entra Kerberos and the `AzureADKerberos` object, working immediately after PIN setup with zero 30-minute Connect Sync wait. Another misconception is that Entra CBA with `PrincipalName` binding is automatically safe; any misconfigured sub-CA template (`ESC1`) can spoof SAN UPNs. As design guidance, standardize on **Cloud Kerberos Trust** for all Windows 10/11 endpoints, host CBA CRLs on a resilient public HTTP endpoint (such as Azure Blob Storage or CDN), and enforce **High-Affinity** bindings (`SKI` or `SHA1PublicKey`)—especially for all privileged administrators.",
      },
    ],
    examples: [
      {
        title: "3,500-Seat Aerospace Contractor Retiring AD FS Smart-Card Farms with Entra CBA",
        situation: "A defense contractor maintained four AD FS servers solely for PIV smart-card authentication to Microsoft 365 and Azure.",
        configuration: "Uploaded Root and Issuing CA certificates to `Protection → Security Center → Public key infrastructure`.\nPublished base and delta CRLs on a public HTTP Azure Blob Storage endpoint.\nConfigured `Certificate-based authentication` with `Required affinity binding = High` (`SubjectKeyIdentifier`) and mapped PIV Policy OID `2.16.840.1.101.3.2.1.3.13` to `Multi-factor authentication`.",
        result: "All 3,500 employees authenticated with PIV cards directly against Entra ID, satisfying `Phishing-resistant MFA` Conditional Access and allowing all four AD FS servers to be decommissioned.",
      },
      {
        title: "2,400-User Engineering Firm Replacing WHfB Key Trust with Cloud Kerberos Trust",
        situation: "New hires with Entra Joined laptops waited up to 30 minutes after WHfB enrollment before accessing on-premises SMB file shares due to Entra Connect key-sync latency.",
        configuration: "Ran `Set-AzureADKerberosServer` in AD to deploy the `AzureADKerberos` virtual RODC object.\nUpdated Intune WHfB Settings Catalog profile to `Use cloud trust for on-prem auth = Enabled` and `Use TPM = Required`.",
        result: "On-premises SMB and internal IIS SSO worked immediately within seconds of WHfB PIN setup, eliminating helpdesk calls for new-hire laptops.",
      },
      {
        title: "600-Employee Healthcare Org Enforcing High-Affinity SKI for Privileged Admins",
        situation: "Security audit flagged that standard `PrincipalName` CBA binding could allow an ESC1-vulnerable sub-CA template to impersonate a Global Administrator.",
        configuration: "Extracted `SubjectKeyIdentifier` from each admin's YubiKey PIV certificate and stamped `X509:<SKI><hex>` via `Update-MgUser` `authorizationInfo.certificateUserIds`.\nSet `Required affinity binding = High` in the CBA policy.",
        result: "San-spoofed test certificates were rejected with `AADSTS50187`, while legitimate admin YubiKey PIV logins succeeded cleanly.",
      },
    ],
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
          '**Publish unauthenticated HTTP CRLs on the public internet:** Entra ID\'s cloud CBA validators fetch every CA\'s **Certificate Revocation List (`CRL URL`)** and optional `Delta CRL URL` from the public internet. Entra supports HTTP or HTTPS but recommends **HTTP**. Keep the CRL under 20 MB so it downloads within 10 seconds. If your CRL points to an internal-only `http://pki.corp.local/...` or `ldap:///CN=...` CDP, **every CBA login with that CA fails** (`AADSTS500173` unable to download the CRL).',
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
        issue: "Entra CBA sign-in fails with `AADSTS500173`, `AADSTS500174` or `AADSTS2205012` (CRL can't be downloaded, read or fetched in time)",
        cause: "The `CRL URL` configured on the uploaded CA in Entra PKI is unreachable from the internet (internal `.local` hostname, firewall or geo-block, HTTP 403), too big (over 20 MB) or too slow (over 10 seconds), or the CRL file has an expired `NextUpdate` (that shows as `AADSTS500172`).",
        fix: "Test `Invoke-WebRequest -Uri \"<CRL-HTTP-URL>\"` from an external non-corporate network, confirm HTTP `200 OK` returns a valid DER-encoded `.crl` whose `NextUpdate` is in the future, and update the CA's `crlDistributionPointUrl` in Entra PKI.",
        verify: "Check `SigninLogs` for the test user and confirm the `AADSTS5001xx` CRL error disappears and `AuthenticationDetails` records `Certificate` with `Succeeded`.",
      },
      {
        issue: "Smart-card CBA login fails with `AADSTS50187` / `Certificate user ID binding not found` after switching to High Affinity",
        cause: "The user's `authorizationInfo.certificateUserIds` attribute in Entra ID is blank, or the `<SR>` serial number was stamped in big-endian instead of reversed byte order (or `X509:<SKI>` case/whitespace mismatch).",
        fix: "Inspect `(Get-MgUser -UserId \"<UPN>\" -Property AuthorizationInfo).AuthorizationInfo.CertificateUserIds`, extract the exact `SubjectKeyIdentifier` hex string from the user's `.cer` (`$cert.Extensions | Where-Object {$_.Oid.Value -eq \"2.5.29.14\"}`), and stamp `X509:<SKI><HexWithoutSpaces>`.",
        verify: "Re-test smart-card sign-in at `https://myapps.microsoft.com` and confirm `SigninLogs` shows `ResultType == \"0\"` with `authenticationMethod: Certificate`.",
      },
      {
        issue: "WHfB Cloud Kerberos Trust user cannot access on-premises SMB shares (`Status: 0xc000006d` / `KDC_ERR_PREAUTH_FAILED`)",
        cause: "The user's Windows 10/11 client has no line-of-sight to a Windows Server 2016+ Domain Controller, or the account is a member of a Tier-0 AD group (such as `Domain Admins`) which `krbtgt_AzureAD` blocks by design.",
        fix: "Verify DC connectivity (`nltest /dsgetdc:<domain>`) and `klist` for a `krbtgt` ticket; use a non-Tier-0 standard account for daily SMB access rather than a Domain Admin account.",
        verify: "Run `klist` in Command Prompt on the client and confirm a valid `krbtgt/<DOMAIN>` ticket is cached and `\\\\fileserver\\share` opens without a password prompt.",
      },
      {
        issue: "Entra CBA login satisfies only Single-Factor auth and is blocked by Conditional Access Phishing-Resistant MFA",
        cause: "The CBA `Default protection level` is `Single-factor` and no custom **Authentication binding rule** maps the smart card's Certificate Policy OID or Issuer to `Multi-factor authentication`.",
        fix: "In `Authentication methods → Certificate-based authentication → Configure`, add a rule matching your hardware PIV Policy OID (or Issuer) and set `Authentication strength = Multi-factor authentication`.",
        verify: "Inspect `SigninLogs → Authentication Details` and confirm `Certificate` reports `Multifactor` and Conditional Access `Phishing-resistant MFA` evaluates to `Success`.",
      },
      {
        issue: "Browser does not prompt for smart-card certificate selection during Entra login",
        cause: "The user's certificate is not installed in the Windows `CurrentUser\\My` store (or smart-card middleware is not running), or the user is not in scope of the CBA Authentication Method policy.",
        fix: "Verify the user's group is targeted in `Authentication methods → Certificate-based authentication → Enable and target`, and confirm the certificate appears in `certmgr.msc → Personal → Certificates`.",
        verify: "Open an InPrivate browser session to `https://login.microsoftonline.com`, select `Use a certificate or smart card`, and confirm the OS certificate picker displays the user's PIV cert.",
      },
      {
        issue: "WHfB enrollment succeeds on Entra Joined PC, but `dsregcmd /status` shows `CloudTgt : NO`",
        cause: "Intune WHfB policy `Use cloud trust for on-prem auth` is not applied to the device, or the `AzureADKerberos` server object was not created in the user's AD domain.",
        fix: "Run `Get-AzureADKerberosServer` in AD to confirm the `AzureADKerberos` object exists, and verify the Intune Settings Catalog policy with `Use cloud trust for on-prem auth = Enabled` succeeded on the device.",
        verify: "Run `dsregcmd /status` on the workstation and confirm `AzureAdPrt : YES` and `CloudTgt : YES`.",
      },
      {
        issue: "CBA fails after renewing a smart-card certificate (`AADSTS50187`)",
        cause: "The user's `certificateUserIds` was bound using `IssuerAndSerialNumber` (`X509:<I>...<SR>...`), which changes on every certificate renewal unlike `SubjectKeyIdentifier` when the key is reused.",
        fix: "Update `authorizationInfo.certificateUserIds` with the new serial number, or switch the High-Affinity binding policy to `SubjectKeyIdentifier` (`X509:<SKI>...`) or `SHA1PublicKey`.",
        verify: "Confirm `Get-MgUser -Property AuthorizationInfo` matches the renewed certificate's SKI/Serial and test CBA sign-in (`ResultType == \"0\"`).",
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
