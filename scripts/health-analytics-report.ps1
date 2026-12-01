param(
  [ValidateRange(1, 90)]
  [int]$Days = 1
)

$ErrorActionPreference = 'Stop'
if (-not $env:CLOUDFLARE_ACCOUNT_ID -or -not $env:CLOUDFLARE_API_TOKEN) {
  throw 'Set CLOUDFLARE_ACCOUNT_ID and a Cloudflare API token with Account Analytics Read permission.'
}
if ($env:CLOUDFLARE_ACCOUNT_ID -notmatch '^[a-fA-F0-9]{32}$') {
  throw 'CLOUDFLARE_ACCOUNT_ID must be a 32-character hexadecimal account ID.'
}

$query = "SELECT blob1 AS event, blob2 AS section, SUM(_sample_interval) AS events FROM health_library_events WHERE timestamp > NOW() - INTERVAL '$Days' DAY GROUP BY event, section ORDER BY events DESC FORMAT JSON"
$response = Invoke-RestMethod -Method Post `
  -Uri "https://api.cloudflare.com/client/v4/accounts/$env:CLOUDFLARE_ACCOUNT_ID/analytics_engine/sql" `
  -Headers @{ Authorization = "Bearer $env:CLOUDFLARE_API_TOKEN" } `
  -ContentType 'text/plain' -Body $query

if ($null -eq $response.data) {
  throw 'Cloudflare returned an unexpected response without a data field.'
}
if (@($response.data).Count -eq 0) {
  Write-Output "No events found in the last $Days day(s)."
} else {
  Write-Output "Health library events in the last $Days day(s):"
  $response.data | Format-Table event, section, events -AutoSize
}
