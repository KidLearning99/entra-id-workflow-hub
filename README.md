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
- `←` / `→` — Navigate walkthrough steps on Tab 1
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

## Standalone PowerShell Sign-In Log Harvester

`scripts/Get-EntraDeviceCodeSignIns.ps1` queries `/beta/auditLogs/signIns` via `Microsoft.Graph.Authentication` (`AuditLog.Read.All`, `Directory.Read.All`) for both direct Device Code authentications (`authenticationProtocol eq 'deviceCode'`) and protocol-tracked refresh token events (`originalTransferMethod eq 'deviceCodeFlow'`).

```powershell
# Export 30 days of Device Code activity (CSV + Graph JSON)
.\scripts\Get-EntraDeviceCodeSignIns.ps1 -DaysBack 30 -Mode All

# Filter to CA blocks/failures or Device Registration Service dependencies
.\scripts\Get-EntraDeviceCodeSignIns.ps1 -DaysBack 14 -Mode FailuresOnly
.\scripts\Get-EntraDeviceCodeSignIns.ps1 -DaysBack 30 -Mode DRSOnly
```

The exported JSON file in `.\Entra-DeviceCode-Audit\` can be loaded directly into the client-side **Load Sign-In JSON** analyzer on `CA-01` (Tab 3) — log files are parsed locally in the browser and are never uploaded to a server.

## Deployment (`deploy-cloudflare.ps1`)

To build and publish the static `dist/` bundle to Cloudflare Pages:

```powershell
npx wrangler login   # One-time authentication
.\deploy-cloudflare.ps1
```

To restrict access to internal administrators, protect the `entraops-hub.pages.dev` application with a Cloudflare Zero Trust Access policy gated by your organization's identity provider.
