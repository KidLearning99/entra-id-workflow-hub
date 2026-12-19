# One-command deploy of the EntraOps hub to Cloudflare Pages.
# Prereq (one time): npx wrangler login   (opens browser, sign in to your Cloudflare account)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
npm install
npm run build
npx wrangler pages project create entraops-hub --production-branch main 2>$null
npx wrangler pages deploy dist --project-name entraops-hub --branch main
Write-Host "`nNEXT (one time, in the Cloudflare dashboard) to make it private:"
Write-Host "  Zero Trust > Access > Applications > Add > Self-hosted"
Write-Host "  Domain: entraops-hub.pages.dev  |  Policy: Allow > Emails ending in @yourcompany.com"
Write-Host "  Login methods: Microsoft Entra ID / Google / One-time PIN"
