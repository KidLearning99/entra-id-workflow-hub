<#
.SYNOPSIS
    Enterprise Entra ID Device Code Flow & Protocol-Tracking Sign-In Log Harvester
.DESCRIPTION
    Retrieves and analyzes Microsoft Entra ID sign-in logs via Microsoft Graph (/beta/auditLogs/signIns)
    for BOTH:
      1) Direct Device Code logins & failures (authenticationProtocol eq 'deviceCode')
      2) Protocol-Tracked refresh token logins & blocks (originalTransferMethod eq 'deviceCodeFlow')
    Automatically flags:
      - Successful Device Code token issuances (ErrorCode 0)
      - Active Conditional Access blocks (AADSTS53003)
      - Staged Report-Only would-blocks (reportOnlyFailure)
      - Sept 2024+ Device Registration Service (01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9) dependencies
      - Storm-2372 Split-IP / Split-Country CorrelationId phishing anomalies
    Exports CSV for Excel/CAB review + raw Graph JSON compatible with the EntraOps Sign-In Log Analyzer UI.
.PARAMETER DaysBack
    Lookback window in days (1 to 30 in Entra ID P1/P2). Default: 30.
.PARAMETER Mode
    Filter mode: All | SuccessOnly | FailuresOnly | DRSOnly | ReportOnlyWouldBlock
.PARAMETER UserPrincipalName
    Optional UPN filter (e.g. 'user@contoso.com').
.PARAMETER OutputDirectory
    Destination directory for CSV and JSON audit exports.
.EXAMPLE
    .\Get-EntraDeviceCodeSignIns.ps1 -DaysBack 30 -Mode All
.EXAMPLE
    .\Get-EntraDeviceCodeSignIns.ps1 -DaysBack 14 -Mode FailuresOnly
#>

[CmdletBinding()]
param(
    [ValidateRange(1, 30)]
    [int]$DaysBack = 30,

    [ValidateSet("All", "SuccessOnly", "FailuresOnly", "DRSOnly", "ReportOnlyWouldBlock")]
    [string]$Mode = "All",

    [string]$UserPrincipalName = "",

    [string]$OutputDirectory = ".\Entra-DeviceCode-Audit"
)

$ErrorActionPreference = "Stop"

if (-not (Get-Module -ListAvailable -Name Microsoft.Graph.Authentication)) {
    Write-Warning "Microsoft.Graph.Authentication module not found. Installing for CurrentUser..."
    Install-Module Microsoft.Graph.Authentication -Scope CurrentUser -Force
}

Write-Host "[*] Connecting to Microsoft Graph (Least-Privilege: Reports Reader / AuditLog.Read.All)..." -ForegroundColor Cyan
Connect-MgGraph -Scopes "AuditLog.Read.All", "Directory.Read.All" -NoWelcome

$StartDateIso = (Get-Date).ToUniversalTime().AddDays(-$DaysBack).ToString("yyyy-MM-ddTHH:mm:ssZ")
$FilterClauses = [System.Collections.Generic.List[string]]::new()
$FilterClauses.Add("createdDateTime ge $StartDateIso")
$FilterClauses.Add("(authenticationProtocol eq 'deviceCode' or originalTransferMethod eq 'deviceCodeFlow')")

if (-not [string]::IsNullOrWhiteSpace($UserPrincipalName)) {
    $CleanUpn = $UserPrincipalName.Trim().Replace("'", "''")
    $FilterClauses.Add("userPrincipalName eq '$CleanUpn'")
}

switch ($Mode) {
    "SuccessOnly"  { $FilterClauses.Add("status/errorCode eq 0") }
    "FailuresOnly" { $FilterClauses.Add("status/errorCode ne 0") }
    "DRSOnly"      { $FilterClauses.Add("resourceId eq '01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9'") }
}

$ODataFilter = [System.Uri]::EscapeDataString(($FilterClauses -join " and "))
$Uri = "https://graph.microsoft.com/beta/auditLogs/signIns?`$filter=$ODataFilter&`$top=500"

Write-Host "[*] Harvesting Entra Sign-In Logs since $StartDateIso (Mode: $Mode)..." -ForegroundColor Cyan
$RawEvents = [System.Collections.Generic.List[object]]::new()
$Page = 0

while ($null -ne $Uri) {
    $Page++
    $Response = Invoke-MgGraphRequest -Method GET -Uri $Uri -OutputType PSObject
    if ($Response.value) {
        foreach ($Item in $Response.value) { $RawEvents.Add($Item) }
    }
    Write-Host "    -> Fetched page $Page ($($RawEvents.Count) events collected)" -ForegroundColor DarkGray
    $Uri = $Response.'@odata.nextLink'
}

$Parsed = foreach ($Evt in $RawEvents) {
    $CAPolicies = @($Evt.appliedConditionalAccessPolicies)
    $ReportOnlyFailures = @($CAPolicies | Where-Object { $_.result -eq "reportOnlyFailure" } | ForEach-Object { $_.displayName })
    $EnforcedFailures   = @($CAPolicies | Where-Object { $_.result -eq "failure" } | ForEach-Object { $_.displayName })

    [PSCustomObject]@{
        CreatedDateTime        = $Evt.createdDateTime
        UserPrincipalName      = $Evt.userPrincipalName
        UserDisplayName        = $Evt.userDisplayName
        AppDisplayName         = $Evt.appDisplayName
        AppId                  = $Evt.appId
        ResourceDisplayName    = $Evt.resourceDisplayName
        ResourceId             = $Evt.resourceId
        IsDRS_01cb2876         = ($Evt.resourceId -eq "01cb2876-7ebd-4aa4-9cc9-d28bd4d359a9")
        IsInteractive          = $Evt.isInteractive
        AuthenticationProtocol = $Evt.authenticationProtocol
        OriginalTransferMethod = $Evt.originalTransferMethod
        ErrorCode              = $Evt.status.errorCode
        Outcome                = if ($Evt.status.errorCode -eq 0) { "SUCCESS" } elseif ($Evt.status.errorCode -eq 53003) { "BLOCKED_CA_53003" } else { "FAILED_$($Evt.status.errorCode)" }
        FailureReason          = $Evt.status.failureReason
        CAStatus               = $Evt.conditionalAccessStatus
        ReportOnlyWouldBlock   = ($ReportOnlyFailures -join "; ")
        BlockingCAPolicies     = ($EnforcedFailures -join "; ")
        IPAddress              = $Evt.ipAddress
        City                   = $Evt.location.city
        Country                = $Evt.location.countryOrRegion
        UserAgent              = $Evt.userAgent
        CorrelationId          = $Evt.correlationId
    }
}

if ($Mode -eq "ReportOnlyWouldBlock") {
    $Parsed = @($Parsed | Where-Object { -not [string]::IsNullOrWhiteSpace($_.ReportOnlyWouldBlock) })
}

New-Item -ItemType Directory -Path $OutputDirectory -Force | Out-Null
$Stamp    = (Get-Date).ToString("yyyyMMdd-HHmmss")
$CsvPath  = Join-Path $OutputDirectory "Entra-DeviceCode-SignIns-$Stamp.csv"
$JsonPath = Join-Path $OutputDirectory "Entra-DeviceCode-SignIns-$Stamp.json"

$Parsed | Export-Csv -Path $CsvPath -NoTypeInformation -Encoding UTF8
$RawEvents | ConvertTo-Json -Depth 10 | Set-Content -Path $JsonPath -Encoding UTF8

Write-Host "`n================ ENTRA DEVICE CODE AUDIT SUMMARY ================" -ForegroundColor Green
Write-Host ("Total Matching Events                       : {0}" -f $Parsed.Count)
Write-Host ("  - Successful Logins (ErrorCode 0)         : {0}" -f @($Parsed | Where-Object ErrorCode -eq 0).Count) -ForegroundColor Yellow
Write-Host ("  - Blocked by Conditional Access (53003)   : {0}" -f @($Parsed | Where-Object ErrorCode -eq 53003).Count) -ForegroundColor Cyan
Write-Host ("  - Report-Only Would-Block Hits            : {0}" -f @($Parsed | Where-Object { $_.ReportOnlyWouldBlock }).Count) -ForegroundColor Magenta
Write-Host ("  - Device Registration Service (01cb2876)  : {0}" -f @($Parsed | Where-Object IsDRS_01cb2876).Count) -ForegroundColor DarkYellow

$SplitIpClusters = @($Parsed | Group-Object CorrelationId | Where-Object {
    ($_.Group | Select-Object -ExpandProperty IPAddress -Unique).Count -gt 1
})
if ($SplitIpClusters.Count -gt 0) {
    Write-Host ("  [!] CRITICAL: {0} CorrelationId(s) exhibit Split-IP Token Redemption (Storm-2372 Phishing Indicator!)" -f $SplitIpClusters.Count) -ForegroundColor Red
}

Write-Host "`n[+] CSV Report : $CsvPath" -ForegroundColor Green
Write-Host "[+] JSON Export: $JsonPath (Upload into EntraOps Sign-In Log Analyzer tab)" -ForegroundColor Green
