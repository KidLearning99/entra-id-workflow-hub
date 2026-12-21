// Theory & enterprise scenarios: Risky Users & Identity Protection (IDP-01 .. IDP-03, IDP-06).
// Grounded in Microsoft Learn: concept-identity-protection-risks, concept-risk-detection-types,
// howto-identity-protection-investigate-risk, howto-identity-protection-risk-feedback,
// howto-identity-protection-remediate-unblock, and the token theft playbook.

export const LEARN_IDP = {
  risks: { title: 'What are risk detections?', url: 'https://learn.microsoft.com/en-us/entra/id-protection/concept-identity-protection-risks' },
  levels: { title: 'Risk detection types and levels', url: 'https://learn.microsoft.com/en-us/entra/id-protection/concept-risk-detection-types' },
  investigate: { title: 'How to investigate risk', url: 'https://learn.microsoft.com/en-us/entra/id-protection/howto-identity-protection-investigate-risk' },
  feedback: { title: 'Give risk feedback in ID Protection', url: 'https://learn.microsoft.com/en-us/entra/id-protection/howto-identity-protection-risk-feedback' },
  remediate: { title: 'Remediate risks and unblock users', url: 'https://learn.microsoft.com/en-us/entra/id-protection/howto-identity-protection-remediate-unblock' },
  tokenTheft: { title: 'Token theft playbook', url: 'https://learn.microsoft.com/en-us/security/operations/token-theft-playbook' },
  namedLocations: { title: 'Conditional Access network assignment (named locations)', url: 'https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-assignment-network' },
  exportRisk: { title: 'Export risk data to Log Analytics', url: 'https://learn.microsoft.com/en-us/entra/id-protection/howto-export-risk-data' },
};
const LEARN = LEARN_IDP;

export const THEORY_RISKY_USERS = {
  'IDP-06': {
    theory: {
      summary:
        'Every risky sign-in is a **probability, not a verdict**. ID Protection scores how likely it is that a sign-in was not made by the account owner (sign-in risk) and how likely it is that the identity itself is compromised (user risk). The analyst\'s job is to turn that probability into one of three verdicts: **true positive** (attacker), **false positive** (it was the user and nothing was wrong), or **benign true positive** (the detection was right, but the activity was approved, such as a penetration test). You get there by comparing the suspect sign-in with the user\'s own baseline across independent pieces of evidence: network, device, authentication, session, and what happened afterwards. One odd property is noise. Several independent odd properties that line up, especially with persistence activity afterwards, is a compromise.',
      concepts: [
        {
          heading: 'Sign-in risk vs user risk',
          body: [
            '**Sign-in risk** is attached to one authentication request: "was this request made by the owner?". It can be scored in real time, while the user is signing in, so Conditional Access can demand MFA before a token is issued. **User risk** is attached to the account: "is this identity known to an attacker?". It is built up from user-level detections (leaked credentials, attacker in the middle, threat intelligence) and from sign-in risk that was never remediated.',
            'The two connect. Sign-in risk that is not remediated by the user passing MFA can roll up into user risk. That is why self-remediation through a sign-in risk policy matters: a user who completes MFA on a risky sign-in clears it before it can inflate their user risk.',
          ],
        },
        {
          heading: 'Real-time vs offline detections, and why the risk level can change later',
          body: [
            'Real-time detections are calculated during sign-in and show in the reports within about 5 to 10 minutes. Offline detections are calculated after the sign-in, using more data, and can take **up to 48 hours** to appear. Some detections can fire both ways, which increases confidence.',
            'This is why a risky sign-in has two levels. **Risk level during sign-in** is what Conditional Access saw and acted on. **Risk level (aggregate)** includes everything learned afterwards. A sign-in that was Low during sign-in and High in aggregate means the user (or attacker) already got in and an offline detection raised the alarm later. Those are the sign-ins to look at first, because no policy stopped them.',
          ],
        },
        {
          heading: 'How detections differ in fidelity',
          body: [
            'Not all detections deserve the same starting suspicion. Some are close to proof. **Leaked credentials** fires only when Microsoft validated the exact current password against your tenant\'s hashes, and is always High. **Verified threat actor IP** and **Attacker in the Middle** are high precision. **Password spray** fires only when the attacker got a correct password for this user.',
            'Others are behavioural and noisier. **Unfamiliar sign-in properties** compares IP, ASN, location, device, browser and subnet with the user\'s history. New users are in a learning mode of at least five days during which it does not fire, and users can return to learning mode after long inactivity. **Atypical travel** compares two sign-ins and the time between them, so a VPN or SASE egress in another city can trigger it. **Anomalous token** is, in Microsoft\'s own words, tuned to be noisier than other detections at Low and Medium.',
            'So start with the detection\'s baseline fidelity, then let the evidence move you. A Leaked credentials alert is a true positive for the credential even if no attacker has used it yet. An Unfamiliar sign-in properties alert at Low starts closer to neutral.',
          ],
        },
        {
          heading: 'Evidence that separates the owner from an attacker',
          body: [
            'Attackers can copy some properties of a real sign-in but rarely all of them at once. Work through independent evidence and score each as baseline or new.',
          ],
          bullets: [
            '**Network:** IP address, **ASN** (who owns the IP: a home ISP, a mobile carrier, your corporate WAN, a hosting provider), country, and whether it is a trusted named location. Hosting ASNs (cloud VPS ranges) and anonymizers are typical attacker infrastructure. A known home ISP is typical of the user.',
            '**Device:** a `Device ID` that is `Compliant` or `Hybrid Azure AD joined` and already in the user\'s history is strong evidence of the owner, because an attacker replaying a password or token from their own machine has no registered device. A newly registered device right after a suspicious sign-in is a persistence red flag.',
            '**Authentication:** which method satisfied MFA, and whether MFA was fresh or `Previously satisfied`. A stolen refresh token or AiTM session carries an MFA claim, so successful MFA alone proves nothing.',
            '**Interactive vs non-interactive:** token replay shows up as non-interactive refresh activity from an IP that never performed an interactive sign-in.',
            '**Session continuity:** the same session ID appearing from two unrelated ASNs is a strong token replay indicator.',
            '**User agent:** scripting clients, headless browsers or an OS that does not match any of the user\'s devices.',
            '**What happened next:** new MFA methods, device registrations, app consents, inbox rules, mass downloads. This is often the most decisive evidence of all.',
          ],
        },
        {
          heading: 'What each verdict does to the risk engine',
          body: [
            'The verdict buttons are not just ways to close an alert. They are feedback that changes the risk state and how similar activity is scored. **Confirm compromised** raises the user\'s risk and the sign-in\'s aggregate risk to High and adds an `Admin confirmed user compromised` detection, so a user risk policy forces remediation at next sign-in. **Confirm safe** tells Microsoft the detections were false positives, so similar sign-ins should not be considered risky. **Dismiss** is for benign true positives: the risk is cleared, but similar activity keeps being evaluated.',
            'At the user level, **Confirm user safe** removes the user\'s risk and detections and puts the user back into learning mode to relearn their properties. That is powerful and dangerous: used on a real compromise, it hides the attacker\'s properties inside the new baseline. **Dismiss user risk** does not change the password, so the identity is not brought back to a safe state. Feedback is processed offline; watch the risk processing state column rather than applying a verdict twice.',
          ],
        },
        {
          heading: 'Why MFA no longer clears token theft detections',
          body: [
            'Microsoft no longer auto-remediates sessions with an MFA claim when a token theft related detection fires: Microsoft Entra threat intelligence, Anomalous token, Attacker in the Middle, Verified threat actor IP, and Token issuer anomaly. With a user risk policy in place, the user must perform a secure password change and reauthenticate with MFA to clear the risk.',
            'For the analyst this means one rule: for these detections, "the user passed MFA" is not evidence of safety. Look at where the token was used, not whether it carries an MFA claim.',
          ],
        },
        {
          heading: 'Fixing the cause of false positives, not just the alert',
          body: [
            'Most false positives come from a handful of root causes: corporate or SASE egress ranges that are not named locations, split-tunnel VPNs, mobile carrier IP churn, consumer VPN apps and iCloud Private Relay, and genuine travel. Sign-ins from trusted named locations lower sign-in risk. When one egress IP produces many false positives across many users, the fix is to add it as a trusted named location (only if the range is dedicated to your organisation), then confirm the affected sign-ins safe. Microsoft also suggests keeping a known-traveller list that the SOC can cross-check.',
          ],
        },
      ],
      keyFacts: {
        title: 'Risk Facts an Analyst Must Know',
        headers: ['Fact', 'Value', 'Why it matters in triage'],
        rows: [
          ['Real-time detections appear in reports', 'About 5 to 10 minutes', 'A brand-new alert may still be filling in detail'],
          ['Offline detections appear in reports', 'Up to 48 hours', 'Do not close a ticket less than 2 days old without rechecking risk history'],
          ['Low risk retention', 'Ages out after 6 months', 'Low noise clears itself; Medium and High never do'],
          ['Medium and High retention', 'Until remediated or dismissed', 'Unworked High users stay High indefinitely'],
          ['Unfamiliar properties learning mode', 'Minimum 5 days for new users', 'Brand-new accounts get no unfamiliar-properties protection'],
          ['Least privilege to view risk reports', 'Global Reader (or Security Reader)', 'Investigators do not need write roles'],
          ['Least privilege to dismiss user risk', 'Security Operator', 'Separate investigate and verdict duties if needed'],
          ['Without Entra ID P2', 'Detections show as "Additional risk detected"', 'Free and P1 tenants cannot see which detection fired'],
        ],
      },
      licensing: [
        '**Entra ID P2** (or Microsoft Entra Suite) for full detection detail, risky sign-in and risky user reports, and risk conditions in Conditional Access. Free and P1 tenants see `Additional risk detected` without detail.',
        'Several detections (Impossible travel, New country, Activity from anonymous IP, Mass access to sensitive files, inbox rule detections) come from **Defender for Cloud Apps** and need Defender for Cloud Apps or Microsoft 365 E5.',
        '**Global Reader / Security Reader:** view risk reports. **Reports Reader:** view sign-in and audit logs. **Security Operator:** dismiss risk and confirm verdicts. **User Administrator:** reset passwords. **Security Administrator:** risk policies.',
        'For MSP work across customer tenants, the GDAP relationship must include a role that can apply verdicts (Security Operator or Security Administrator), not only read roles.',
      ],
      signals: [
        { source: 'Risky sign-ins report', tells: 'Detection names, real-time vs offline, risk level during sign-in vs aggregate, request and correlation IDs.' },
        { source: 'Risky users report → Risk history', tells: 'Every detection and every admin or system action on the user, including who confirmed or dismissed what.' },
        { source: 'Risk detections report (`AADUserRiskEvents`)', tells: 'Raw detections with `DetectionTimingType`, IP, location and `AdditionalInfo` (for example which property was unfamiliar).' },
        { source: 'Sign-in logs (`SigninLogs`, `AADNonInteractiveUserSignInLogs`)', tells: 'IP, ASN, device ID and compliance, join type, user agent, MFA detail, Conditional Access result, session ID.' },
        { source: 'Audit logs', tells: 'Security info registered, devices registered, app consents and role changes after the suspect sign-in.' },
        { source: 'Defender XDR incidents', tells: 'Phishing URL clicks, AiTM alerts, PRT access attempts and other alerts that tie the sign-in to an attack chain.' },
        { source: 'Exchange Online (`Get-InboxRule -IncludeHidden`)', tells: 'Inbox rules and forwarding added by an attacker to hide or exfiltrate mail.' },
      ],
      misconceptions: [
        { myth: 'The user passed MFA, so the sign-in was safe.', reality: 'AiTM phishing relays the user\'s own MFA and stolen tokens already carry the MFA claim. For token theft detections Microsoft no longer treats MFA as remediation.' },
        { myth: 'Dismiss and Confirm safe are the same thing.', reality: 'Confirm safe is a false-positive verdict that changes how similar sign-ins are scored. Dismiss is for benign true positives and keeps similar activity under evaluation.' },
        { myth: 'Confirm user safe is a quick way to clear a noisy user.', reality: 'It removes all detections and restarts learning. On a real compromise it bakes the attacker\'s properties into the new baseline.' },
        { myth: 'A sign-in from the user\'s country is low risk.', reality: 'Attackers buy VPS and residential proxy IPs in the victim\'s own country. The ASN and device evidence matter more than the country.' },
        { myth: 'Resetting the password ends a compromise.', reality: 'Existing tokens, attacker-registered MFA methods, devices and inbox rules survive a password reset. Use the IDP-02 containment steps.' },
      ],
      references: [LEARN.investigate, LEARN.risks, LEARN.levels, LEARN.feedback, LEARN.remediate, LEARN.tokenTheft, LEARN.namedLocations],
    },
    enterpriseScenarios: [
      {
        title: 'CFO flagged for Unfamiliar sign-in properties from an overseas hosting provider',
        situation:
          'Monday 07:40. A Medium risk `Unfamiliar sign-in properties` alert fires for the CFO of a 2,000 person company. The sign-in succeeded to Office 365 from an IP in another country. The CFO is known to travel, and a board meeting overseas was mentioned last week. The service desk wants to dismiss it because "she travels a lot".',
        objective:
          'Reach a defensible verdict within 30 minutes, contain fast if it is a compromise, and avoid both a missed breach and a needless lockout of an executive.',
        planning: {
          scope: 'One user, one suspect sign-in, plus any other user touched by the same IP. Containment actions are pre-approved for executives under the incident response policy.',
          stakeholders: [
            'SOC analyst: owns the investigation and the verdict.',
            'Executive assistant: confirms travel itinerary and devices out of band.',
            'Service desk: holds off on any password reset until the SOC decides, so evidence is not lost.',
            'Incident manager: informed immediately if the verdict is compromise.',
          ],
          prerequisites: [
            'Security Operator or Security Administrator role (verdict buttons are greyed out with read roles).',
            'Sign-in and risk logs streaming to Log Analytics or Sentinel for KQL pivots (see AUD-01).',
            'A phone number for the executive from HR records, not from the email signature.',
          ],
          pilot: 'Not applicable for a live incident. Practice this exact walk quarterly as a tabletop exercise using a test account and a consumer VPN to generate a real detection.',
          rollout: [
            'Triage (0 to 10 minutes): read the detection, both risk levels and the Additional info field.',
            'Evidence (10 to 25 minutes): baseline comparison, session and token checks, audit log and mailbox persistence checks, Defender XDR alerts.',
            'User verification (in parallel): assistant confirms itinerary and which devices the CFO carries.',
            'Verdict and action (25 to 30 minutes): apply the verdict, contain or tune.',
          ],
          rollback: 'If containment was applied and the verdict turns out to be a false positive, re-enable the account, confirm the sign-in safe, and issue a Temporary Access Pass if methods were removed. Record why so the next analyst sees it in risk history.',
          monitoring: [
            'Re-check the user\'s risk history 48 hours later for offline detections that arrive after the verdict.',
            'Watch for the same IP or ASN across other users for 7 days.',
          ],
          risks: [
            { risk: 'Dismissing because the user "travels a lot" when the travel story covers an attacker.', mitigation: 'Travel explains country, not ASN, device or session. Require the device and session checks before any safe verdict.' },
            { risk: 'Resetting the password early, which tips off the attacker and leaves tokens alive.', mitigation: 'Containment follows the IDP-02 order: block, revoke sessions, remove methods and devices, then reset.' },
            { risk: 'Verifying with the user by email or Teams while the mailbox is attacker controlled.', mitigation: 'Out-of-band contact only.' },
          ],
        },
        investigation: [
          {
            question: 'Which detection fired, real-time or offline, and what does Additional info say was unfamiliar?',
            check: 'Risky sign-ins → the sign-in → Risk info. Note detection, timing, level during sign-in vs aggregate.',
            interpretation: 'If only the location was unfamiliar, travel is plausible. If IP, ASN, browser and device were all unfamiliar at once, suspicion rises sharply.',
          },
          {
            question: 'Who owns the IP (ASN), and has the tenant seen it before?',
            check: 'Sign-in log `Autonomous system number`. Run the "is the IP hitting other users" query in the Troubleshooting & KQL tab.',
            interpretation: 'A hotel or mobile carrier ASN in the travel city fits the story. A cloud hosting ASN (VPS provider) does not fit a travelling executive using a laptop or phone. Many users from the same unknown IP suggests a campaign or a password spray.',
          },
          {
            question: 'Did the sign-in come from a known, compliant device?',
            check: 'Sign-in → Device info: Device ID, Compliant, Join type. Compare with the 30-day baseline.',
            interpretation: 'A known compliant laptop from the baseline is strong evidence of the owner, even abroad. No device ID when the CFO always signs in from a compliant device is a strong compromise indicator.',
          },
          {
            question: 'How was MFA satisfied, and where?',
            check: 'Sign-in → Authentication details. Fresh method vs `Previously satisfied`. For Authenticator, was number matching completed from a nearby location?',
            interpretation: '`Previously satisfied` from a new IP with no interactive sign-in from that IP means a token was reused somewhere new: treat as likely token theft.',
          },
          {
            question: 'Is the same session or token used from two places?',
            check: 'Session ID query in the Troubleshooting & KQL tab, plus non-interactive sign-ins from the suspect IP.',
            interpretation: 'Same session ID from the hotel ASN and a hosting ASN within minutes is token replay. True positive.',
          },
          {
            question: 'Did anything change after the sign-in?',
            check: 'Audit logs (security info, device registration, consent), `Get-InboxRule -IncludeHidden`, Defender XDR alerts for a phishing click before the sign-in.',
            interpretation: 'Any new MFA method, device, consent or inbox rule from the suspect IP is close to proof of compromise and moves straight to containment.',
          },
          {
            question: 'Does the user, contacted out of band, recognise the exact sign-in?',
            check: 'Call the CFO or assistant. Give time, app, city, device. Ask about new phones, VPN apps, or MFA prompts approved without signing in.',
            interpretation: 'A confident yes with matching device and itinerary supports a safe verdict. "I approved a prompt but wasn\'t signing in" is a true positive (MFA fatigue or AiTM).',
          },
        ],
        decision: {
          title: 'Verdict Matrix',
          headers: ['Evidence pattern', 'Verdict', 'Action'],
          rows: [
            ['Known compliant device, travel confirmed, hotel or carrier ASN, no changes afterwards', 'False positive', '`Confirm sign-in safe`. No password change needed.'],
            ['Corporate VPN or SASE egress not in named locations, many users affected, no changes afterwards', 'False positive (configuration cause)', '`Confirm sign-in safe`, then add the dedicated range as a trusted named location (IDP-03).'],
            ['Approved red team or pen test activity, documented in advance', 'Benign true positive', '`Dismiss sign-in risk`, reference the test ticket.'],
            ['Hosting ASN, no device ID, MFA previously satisfied, user does not recognise it', 'True positive', '`Confirm sign-in compromised`, then IDP-02 containment.'],
            ['Any new MFA method, device, consent or inbox rule from the suspect IP', 'True positive', '`Confirm user compromised`, IDP-02 containment, check other users on the same IP.'],
            ['Evidence mixed and user unreachable', 'Unresolved', 'Contain proportionately (revoke sessions, require password change via user risk policy), keep the ticket open, recheck at 48 hours.'],
          ],
        },
        successCriteria: [
          'Verdict recorded with the evidence that supports it, within 30 minutes.',
          'No safe verdict without device and session evidence.',
          'If compromised: attacker sessions, methods, devices and rules removed before the password is reset.',
          'If false positive: the root cause is fixed (named location, traveller list) so the same pattern does not alert again.',
        ],
      },
      {
        title: 'Standing up a sign-in risk triage process for a 24x7 SOC (or MSP service desk)',
        situation:
          'A mid-size organisation turned on risk-based Conditional Access (IDP-01). The SOC now gets 40 to 80 risky sign-ins a week. Analysts close them inconsistently: some bulk dismiss, some confirm safe without evidence, and two real compromises last quarter were dismissed as travel.',
        objective:
          'A consistent, evidence-based triage process with clear verdict rules, measurable false-positive reduction, and no unreviewed High risk users older than 24 hours.',
        planning: {
          scope: 'All Medium and High risky sign-ins and all High risky users that were not self-remediated. Low risk is reviewed weekly in bulk by pattern, not individually. Workload identity risk is handled separately (IDP-03).',
          stakeholders: [
            'SOC lead: owns the process, the verdict rules and weekly metrics.',
            'Network team: provides and maintains the authoritative list of corporate and dedicated SASE egress ranges.',
            'Travel or HR team: provides a known-traveller feed so analysts can cross-check trips.',
            'Service desk: knows not to reset passwords or dismiss risk on their own for risky users.',
            'CISO: signs off which containment actions analysts can take without approval.',
          ],
          prerequisites: [
            'Entra ID P2 for all users in scope.',
            'Diagnostic settings sending `SignInLogs`, `NonInteractiveUserSignInLogs`, `RiskyUsers` and `UserRiskEvents` to Log Analytics or Sentinel (AUD-01), so evidence outlives the 30-day portal retention.',
            'Security Operator role for analysts (verdicts), Security Reader for trainees (read-only).',
            'Named locations created for every dedicated egress range.',
            'Break-glass accounts excluded from risk policies and monitored.',
          ],
          pilot: 'Two weeks with two senior analysts following the investigation walk on every alert while the rest of the SOC works as before. Measure time to verdict, verdict distribution, and how many false positives trace back to a small set of IPs. Use the findings to tune named locations before the full rollout.',
          rollout: [
            'Week 1: publish the verdict rules (this runbook\'s decision matrix) and the evidence checklist as the SOC standard.',
            'Week 2: add the Troubleshooting & KQL tab KQL as saved queries or a workbook; require the baseline comparison output in every ticket.',
            'Week 3: fix the top false-positive sources found in the pilot (named locations, traveller list).',
            'Week 4: enforce the rule that Confirm user safe and bulk actions need SOC lead approval.',
            'Ongoing: weekly review of verdicts that were later contradicted by offline detections.',
          ],
          rollback: 'Process changes are low risk. If named locations added during tuning turn out to include shared infrastructure, remove the trusted flag immediately and re-review sign-ins from that range for the period it was trusted.',
          monitoring: [
            'Weekly: count of risky sign-ins by verdict, and the share of false positives coming from the top 5 IPs.',
            'Daily: High risk users still `At risk` for more than 24 hours (target zero).',
            'Monthly: sample 10 closed tickets and check the evidence supports the verdict.',
            'Alert: any user confirmed safe who becomes risky again within 14 days.',
          ],
          risks: [
            { risk: 'Analysts game the time-to-verdict metric by bulk dismissing.', mitigation: 'Measure evidence quality on a sample, not only speed. Bulk actions need approval.' },
            { risk: 'Trusting a shared SASE or cloud proxy range to cut noise.', mitigation: 'Only ranges contractually dedicated to the organisation can be trusted. Network team signs off each range.' },
            { risk: 'Evidence lost after 30 days for slow investigations.', mitigation: 'Stream logs to Log Analytics with longer retention before go-live.' },
            { risk: 'MSP analysts lack verdict rights in customer tenants.', mitigation: 'Include Security Operator in the GDAP relationship for customers in scope, or define an escalation path to the customer.' },
          ],
        },
        successCriteria: [
          'Every closed risky sign-in has a recorded verdict and supporting evidence.',
          'False positives reduced by fixing root causes (named locations, traveller list) rather than by dismissing.',
          'No High risk user left unreviewed for more than 24 hours.',
          'No Confirm user safe or bulk action without SOC lead approval.',
        ],
      },
    ],
  },
};
