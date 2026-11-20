param(
  [ValidateSet('DryRun', 'Apply', 'Restore')][string]$Mode = 'DryRun',
  [string]$Repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path,
  [string]$BackupFile,
  [string]$TargetsPath,
  [string]$BackupDir = (Join-Path $env:LOCALAPPDATA 'xetopia-acl-backup')
)
# E-01 minimal ACL repair. Default is DryRun (reads only).
#  Apply  : checks every target still has the measured ACL, saves the access SDDL of each target
#           outside OneDrive, then type A -> icacls /inheritance:e (explicit entries kept),
#           type B -> icacls /reset (no explicit entries exist), then re-reads and checks.
#  Restore: writes the saved access SDDL back to each file.
# File contents are never written; SHA-256 is compared before and after.
$ErrorActionPreference = 'Stop'
$users = 'S-1-5-21-920590360-2823067759-2004004447-1008'
$offline = 'S-1-5-21-920590360-2823067759-2004004447-1009'
$sidType = [System.Security.Principal.SecurityIdentifier]
if (-not $TargetsPath) { $TargetsPath = Join-Path $Repo 'docs\specs\E-01_ACL_TARGETS.json' }
$targets = (Get-Content -Encoding UTF8 -Raw -LiteralPath $TargetsPath | ConvertFrom-Json).targets
$backupDir = $BackupDir

function Get-Full($rel) { Join-Path $Repo ($rel -replace '/', '\') }
function Get-AccessSddl($full) { [System.IO.File]::GetAccessControl($full, 'Access').GetSecurityDescriptorSddlForm('Access') }
function Test-Sandbox($full) {
  $acl = [System.IO.File]::GetAccessControl($full, 'Access'); $r = $false; $w = $false; $explicit = @()
  foreach ($rule in $acl.GetAccessRules($true, $true, $sidType)) {
    if (-not $rule.IsInherited) { $explicit += "$($rule.IdentityReference.Value)|$($rule.FileSystemRights)|$($rule.AccessControlType)" }
    $v = $rule.IdentityReference.Value
    if (($v -eq $users -or $v -eq $offline) -and $rule.AccessControlType -eq 'Allow') {
      if (($rule.FileSystemRights -band [System.Security.AccessControl.FileSystemRights]::ReadData) -ne 0) { $r = $true }
      if (($rule.FileSystemRights -band [System.Security.AccessControl.FileSystemRights]::WriteData) -ne 0) { $w = $true }
    }
  }
  [pscustomobject]@{ read = $r; write = $w; protected = $acl.AreAccessRulesProtected; explicit = $explicit }
}

# ACE set without order and without the inherited (ID) flag: Windows re-sorts ACEs canonically.
function Get-AceSet($sddl) { ([regex]::Matches($sddl, '\(([^)]*)\)') | ForEach-Object { $f = $_.Groups[1].Value.Split(';'); $f[1] = ($f[1] -replace 'ID', ''); $f -join ';' } | Sort-Object -Unique) -join '' }

if ($Mode -eq 'Restore') {
  # Type A (protected) gets its saved DACL back. Type B had stale inherited entries; Windows always
  # recomputes inherited entries from the parent, so they are written back as protected explicit
  # entries with the same access (same accounts and rights, inheritance flag differs).
  if (-not $BackupFile) { throw 'Restore needs -BackupFile' }
  $saved = Get-Content -Encoding UTF8 -Raw -LiteralPath $BackupFile | ConvertFrom-Json
  $bad = 0
  foreach ($s in $saved.entries) {
    $full = Get-Full $s.path
    $sddl = $s.sddl
    if ($sddl -notmatch '^D:P') { $sddl = ($sddl -replace '^D:(A[IR]*)?', 'D:PAI') -replace ';ID;', ';;' }
    $acl = [System.IO.File]::GetAccessControl($full, 'Access'); $acl.SetSecurityDescriptorSddlForm($sddl, 'Access')
    [System.IO.File]::SetAccessControl($full, $acl)
    if ((Get-AceSet (Get-AccessSddl $full)) -ne (Get-AceSet $s.sddl)) { $bad++; "NOT RESTORED $($s.path)" }
  }
  "restore entries=$($saved.entries.Count) mismatched=$bad"; if ($bad) { exit 1 } else { exit 0 }
}

# Precheck: every target exists and still has the measured ACL
$drift = @()
foreach ($t in $targets) {
  $full = Get-Full $t.path
  if (-not (Test-Path -LiteralPath $full)) { $drift += "missing $($t.path)"; continue }
  if ((Get-AccessSddl $full) -ne $t.expectedSddl) { $drift += "changed $($t.path)" }
}
$a = @($targets | Where-Object type -eq 'A').Count; $b = @($targets | Where-Object type -eq 'B').Count
"targets=$($targets.Count) typeA=$a typeB=$b drift=$($drift.Count)"
if ($drift.Count) { $drift | Select-Object -First 30; 'STOP: ACL differs from the measurement. Re-measure before changing anything.'; exit 3 }

if ($Mode -eq 'DryRun') {
  $targets | Select-Object -First 3 | ForEach-Object { "would run: icacls `"$($_.path)`" $($_.action)" }
  'DryRun only. Nothing was changed.'; exit 0
}

# Apply
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
New-Item -ItemType Directory -Force $backupDir | Out-Null
$bk = Join-Path $backupDir "E-01-$stamp.json"
$entries = foreach ($t in $targets) { $full = Get-Full $t.path; [pscustomobject]@{ path = $t.path; type = $t.type; sddl = (Get-AccessSddl $full); sha256 = (Get-FileHash -Algorithm SHA256 -LiteralPath $full).Hash } }
$json = [pscustomobject]@{ task = 'E-01'; repo = $Repo; savedAt = (Get-Date).ToString('o'); entries = @($entries) } | ConvertTo-Json -Depth 4
$fs = [System.IO.File]::Open($bk, 'CreateNew'); $bytes = [System.Text.Encoding]::UTF8.GetBytes($json); $fs.Write($bytes, 0, $bytes.Length); $fs.Close()
"backup $bk"

$results = foreach ($e in $entries) {
  $full = Get-Full $e.path
  $action = if ($e.type -eq 'A') { '/inheritance:e' } else { '/reset' }
  $null = & icacls.exe $full $action 2>&1; $code = $LASTEXITCODE
  $after = Test-Sandbox $full
  $kept = $true
  if ($e.type -eq 'A') { $before = ([System.Security.AccessControl.FileSecurity]::new()); $before.SetSecurityDescriptorSddlForm($e.sddl, 'Access'); foreach ($r in $before.GetAccessRules($true, $false, $sidType)) { if ($after.explicit -notcontains "$($r.IdentityReference.Value)|$($r.FileSystemRights)|$($r.AccessControlType)") { $kept = $false } } }
  $same = ((Get-FileHash -Algorithm SHA256 -LiteralPath $full).Hash -eq $e.sha256)
  [pscustomobject]@{ path = $e.path; type = $e.type; icaclsExit = $code; sandboxRead = $after.read; sandboxWrite = $after.write; inheritanceOn = (-not $after.protected); explicitKept = $kept; contentSame = $same }
}
$fail = @($results | Where-Object { $_.icaclsExit -ne 0 -or -not $_.sandboxRead -or -not $_.sandboxWrite -or -not $_.inheritanceOn -or -not $_.explicitKept -or -not $_.contentSame })
$rf = Join-Path $backupDir "E-01-$stamp.result.json"
[pscustomobject]@{ backup = $bk; checked = $results.Count; failed = $fail.Count; results = @($results) } | ConvertTo-Json -Depth 4 | Out-File -Encoding utf8 $rf
"applied=$($results.Count) failed=$($fail.Count) result=$rf"
if ($fail.Count) { $fail | Format-Table -AutoSize | Out-String -Width 220; "Restore with: -Mode Restore -BackupFile `"$bk`""; exit 1 }
exit 0
