# EntraOps Runbooks

Static React + Vite reference application for Microsoft Entra ID administration. Each runbook combines step-by-step Entra Admin Center walkthroughs, portal screenshots, configuration reference tables, scope/exclusion guardrails, AADSTS troubleshooting matrices, Sentinel / Log Analytics KQL queries, and Microsoft Graph PowerShell automation.

## Local Development & Build

Requires Node.js 20+.

```powershell
npm install
npm run dev       # Vite dev server on http://localhost:5178
npm run build     # Production static bundle in ./dist
npm run preview   # Preview ./dist locally on http://localhost:3178
```

Keyboard shortcuts in the UI:
- `/` — Focus the sidebar search filter
- `←` / `→` — Navigate walkthrough steps on the Portal Walkthrough tab
- `Esc` — Close the screenshot zoom dialog or blur search

## Adding Scenarios & Screenshots

1. **Screenshots:** Place PNG or WebP captures in `public/screenshots/<filename>.png` and reference them with relative paths (`screenshots/<filename>.png`) so `base: './'` builds resolve cleanly under any subpath.
2. **Scenario Modules:** Add scenario objects to the domain data module under `src/data/` and ensure the array is included in `ALL_WORKFLOWS` inside `src/data/allWorkflows.js`.

### Scenario Object Schema

```js
{
  id: 'CA-01',                    // Unique ID (<DOMAIN>-<NN>)
  domainId: 'conditional-access', // Matches an id in DOMAIN_DEFINITIONS
  scenarioTag: '1. Device Code & QR Transfer',
  title: 'Block Device Code & Auth Transfer Flows',
  subtitle: 'Optional short summary shown in tooltips',
  oneLiner: 'Concise operational objective rendered under the header.',
  license: 'Entra ID P1 / P2',
  minRole: 'Conditional Access Administrator',
  portalUrl: 'https://entra.microsoft.com/#view/...',
  hasSignInAnalyzer: false,       // Optional: enables client-side JSON log analyzer (CA-01)
  steps: [
    {
      stepNumber: 1,
      title: 'Step heading',
      where: 'Protection → Conditional Access → Policies',
      screenshots: [
        { src: 'screenshots/example.png', caption: 'Portal blade caption' }
      ],
      clicks: [
        '**Action label:** Detailed instruction supporting inline `code` and **bold** text.'
      ],
      copyValue: '01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9', // Optional 1-click copy value
      fieldTable: {                                      // Optional reference table
        title: 'Configuration Reference',
        headers: ['Setting', 'Value', 'Notes'],
        rows: [['Grant control', '`Block`', 'Enforces hard block']]
      }
    }
  ],
  rulesAndNuances: {
    whenToApply: [{ label: 'Trigger', text: 'When to deploy this runbook.' }],
    exclusions: [
      { tag: 'MUST EXCLUDE', color: 'rose', item: 'Break-glass group', note: 'Prevent tenant lockout.' }
    ],
    nuances: [{ title: 'Implementation note', body: 'Detailed architectural edge case.' }]
  },
  troubleshootingFixes: [
    { issue: 'AADSTS53003 block', cause: 'Matched policy condition', fix: 'Remediation steps' }
  ],
  diagnosticPs: '# Microsoft Graph PowerShell audit query...',
  diagnosticKql: '// Optional Sentinel / Log Analytics KQL query...',
  deployPs: '# Microsoft Graph PowerShell deployment script...'
}
```

## Runbook Tabs

Tabs are numbered in order and only shown when the runbook has content for them:

1. **Overview**: architecture, theory and worked examples (`theory` array and `examples`).
2. **Theory & Concepts**: how the feature works, key concepts, licensing and roles, where the evidence lives, common misconceptions, Microsoft Learn references (`deepTheory`, from `src/data/theory/`). It also shows **What experienced admins say**: credited tips from Microsoft MVPs, ASD and CyberCX, each checked against Microsoft Learn (`src/data/communityInsights.js`).
3. **Portal Walkthrough**: the click-by-click steps.
4. **Enterprise Scenarios**: planned real-world scenarios with scope, stakeholders, prerequisites, pilot, rollout, rollback, monitoring, risks, investigation walks and decision matrices.
5. **Scope & Guardrails**, 6. **Troubleshooting & KQL**, 7. **Automation & Code**.

Content refers to tabs by name, not number, so adding a tab never breaks a reference.

## Community Insights

`src/data/communityInsights.js` holds short, plain-English tips from well-known Entra practitioners and Australian guidance (Microsoft MVPs, the ASD Blueprint for Secure Cloud, CyberCX). Every tip is written in our own words, links to its source, and carries a `learnCheck` (`agrees` or `nuance`) with the Microsoft Learn page it was checked against. Tips attach to runbooks through `appliesTo` ids and render at the top of the Theory & Concepts tab.

## Interactive Views

- **Sign-in Explorer** (`#explorer`): animated, step-by-step sign-in stories (`src/data/explorerScenarios.js`).
- **Policy Simulator** (`#simulator`): pick the sign-in facts, toggle the beginner policies and see the result (`src/data/simulatorPolicies.js`).
- Light/dark theme and three text sizes, saved in the browser.

## Theory & Enterprise Scenario Schema

Theory and enterprise scenarios live in `src/data/theory/*.js`, keyed by runbook id, and are merged onto each runbook in `allWorkflows.js` (the theory object becomes `deepTheory`, so it never clashes with the Overview tab's `theory` array). Each module exports one object:

```js
export const THEORY_EXAMPLE = {
  'IDP-01': {
    theory: {
      summary: 'One or two paragraph mental model of the feature. Supports **bold** and `code`.',
      concepts: [
        {
          heading: 'How the engine decides',
          body: ['Paragraph one.', 'Paragraph two.'],   // full explanatory prose
          bullets: ['Optional supporting point.'],      // optional
        },
      ],
      keyFacts: {                                       // optional reference table
        title: 'Detections at a glance',
        headers: ['Item', 'Value', 'Why it matters'],
        rows: [['`riskyIPAddress`', 'Offline', 'Needs Defender for Cloud Apps']],
      },
      licensing: ['Entra ID P2 for full detection detail.', 'Security Operator to dismiss risk.'],
      signals: [{ source: 'SigninLogs', tells: 'Risk level during sign-in, device, IP, ASN, MFA result.' }],
      misconceptions: [{ myth: 'Dismiss trains the model.', reality: 'Confirm safe does; dismiss only clears state.' }],
      references: [{ title: 'What are risk detections?', url: 'https://learn.microsoft.com/...' }],
    },
    enterpriseScenarios: [
      {
        title: 'Scenario title',
        situation: 'The business context: org size, constraints, what triggered the work.',
        objective: 'What done looks like.',
        planning: {
          scope: 'Who and what is in and out of scope, and why.',
          stakeholders: ['Service desk: handles user prompts during the pilot.'],
          prerequisites: ['Break-glass accounts tested.'],
          pilot: 'Pilot cohort, duration, and the evidence you collect.',
          rollout: ['Phase 1 ...', 'Phase 2 ...'],
          rollback: 'Exactly how to undo it and how fast.',
          monitoring: ['KQL or workbook to watch, with the threshold that triggers action.'],
          risks: [{ risk: 'What can go wrong.', mitigation: 'How it is prevented or absorbed.' }],
        },
        investigation: [                                // optional, for triage-style scenarios
          { question: 'Is the IP a known corporate egress?', check: 'Where to look.', interpretation: 'What each answer means.' },
        ],
        decision: { title: 'Decision matrix', headers: ['Evidence', 'Verdict', 'Action'], rows: [['...', '...', '...']] },
        successCriteria: ['Measurable outcome.'],
      },
    ],
  },
};
```

## Standalone PowerShell Sign-In Log Harvester

`scripts/Get-EntraDeviceCodeSignIns.ps1` queries `/beta/auditLogs/signIns` via `Microsoft.Graph.Authentication` (`AuditLog.Read.All`, `Directory.Read.All`) for both direct Device Code authentications (`authenticationProtocol eq 'deviceCode'`) and protocol-tracked refresh token events (`originalTransferMethod eq 'deviceCodeFlow'`).

```powershell
# Export 30 days of Device Code activity (CSV + Graph JSON)
.\scripts\Get-EntraDeviceCodeSignIns.ps1 -DaysBack 30 -Mode All

# Filter to CA blocks/failures or Device Registration Service dependencies
.\scripts\Get-EntraDeviceCodeSignIns.ps1 -DaysBack 14 -Mode FailuresOnly
.\scripts\Get-EntraDeviceCodeSignIns.ps1 -DaysBack 30 -Mode DRSOnly
```

The exported JSON file in `.\Entra-DeviceCode-Audit\` can be loaded directly into the client-side **Load Sign-In JSON** analyzer on `CA-01` (Troubleshooting & KQL tab) — log files are parsed locally in the browser and are never uploaded to a server.

## Deployment (`deploy-cloudflare.ps1`)

To build and publish the static `dist/` bundle to Cloudflare Pages:

```powershell
npx wrangler login   # One-time authentication
.\deploy-cloudflare.ps1
```

To restrict access to internal administrators, protect the `entraops-hub.pages.dev` application with a Cloudflare Zero Trust Access policy gated by your organization's identity provider.
