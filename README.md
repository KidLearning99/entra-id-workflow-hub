# EntraOps Admin Hub

Plain-English, visual step-by-step Microsoft Entra ID workflow web app with real Entra portal screenshots, Sign-In Log Analyzer, PowerShell Log Harvester, and Policy-as-Code generator.

## Quick Start

```powershell
npm install
npm start
```

Open `http://localhost:3178` (or run `npm run dev` for hot-reload on `http://localhost:5178`).

## Standalone PowerShell Sign-In Log Harvester

See `scripts/Get-EntraDeviceCodeSignIns.ps1`:

```powershell
.\scripts\Get-EntraDeviceCodeSignIns.ps1 -DaysBack 30 -Mode All
```
