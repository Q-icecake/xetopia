param([string]$Root, [string]$Label, [string]$OutDir)
# Read-only ACL measurement. Never changes permissions.
$ErrorActionPreference = 'Continue'
$users = 'S-1-5-21-920590360-2823067759-2004004447-1008'
$offline = 'S-1-5-21-920590360-2823067759-2004004447-1009'
$sidType = [System.Security.Principal.SecurityIdentifier]
$read = [System.Security.AccessControl.FileSystemRights]::ReadData
$write = [System.Security.AccessControl.FileSystemRights]::WriteData
$rootLen = $Root.TrimEnd('\').Length + 1
$problems = New-Object System.Collections.Generic.List[object]
$stats = @{}
function Add-Stat($bucket, $key) { if (-not $stats.ContainsKey($bucket)) { $stats[$bucket] = @{ total = 0; protected = 0; noSandboxRead = 0; noSandboxWrite = 0; error = 0 } }; $stats[$bucket][$key]++ }
$stack = New-Object System.Collections.Generic.Stack[string]
$stack.Push($Root)
$isRoot = $true
while ($stack.Count -gt 0) {
  $dir = $stack.Pop()
  $items = @()
  try { $items = [System.IO.Directory]::EnumerateFileSystemEntries($dir) } catch { $problems.Add([pscustomobject]@{ path = $dir.Substring([Math]::Min($rootLen, $dir.Length)); kind = 'dir'; error = $_.Exception.GetType().Name }); continue }
  foreach ($p in $items) {
    $rel = $p.Substring($rootLen).Replace('\', '/')
    $seg = $rel.Split('/')
    $bucket = $seg[0]
    if ($seg.Length -gt 2 -and ($seg[0] -eq 'video' -or $seg[0] -eq 'game' -or $seg[0] -eq 'docs')) { $bucket = $seg[0] + '/' + $seg[1] }
    if ($rel -match '(^|/)node_modules(/|$)') { $bucket = 'node_modules(any)' }
    $attr = [System.IO.File]::GetAttributes($p)
    $isDir = ($attr -band [System.IO.FileAttributes]::Directory) -ne 0
    if ($isDir) { $stack.Push($p) }
    Add-Stat $bucket 'total'
    try {
      if ($isDir) { $acl = [System.IO.Directory]::GetAccessControl($p, 'Access') } else { $acl = [System.IO.File]::GetAccessControl($p, 'Access') }
    } catch { Add-Stat $bucket 'error'; $problems.Add([pscustomobject]@{ path = $rel; kind = $(if ($isDir) { 'dir' } else { 'file' }); error = $_.Exception.GetType().Name }); continue }
    $prot = $acl.AreAccessRulesProtected
    $r = $false; $w = $false; $explicit = 0
    foreach ($rule in $acl.GetAccessRules($true, $true, $sidType)) {
      if (-not $rule.IsInherited) { $explicit++ }
      $v = $rule.IdentityReference.Value
      if (($v -eq $users -or $v -eq $offline) -and $rule.AccessControlType -eq 'Allow') {
        if (($rule.FileSystemRights -band $read) -ne 0) { $r = $true }
        if (($rule.FileSystemRights -band $write) -ne 0) { $w = $true }
      }
    }
    if ($prot) { Add-Stat $bucket 'protected' }
    if (-not $r) { Add-Stat $bucket 'noSandboxRead' }
    if (-not $w) { Add-Stat $bucket 'noSandboxWrite' }
    if ($prot -or -not $r -or -not $w) {
      $problems.Add([pscustomobject]@{ path = $rel; kind = $(if ($isDir) { 'dir' } else { 'file' }); inheritance = $(if ($prot) { 'off' } else { 'on' }); sandboxRead = $r; sandboxWrite = $w; explicitRules = $explicit; sddl = $acl.GetSecurityDescriptorSddlForm('Access') })
    }
  }
}
New-Item -ItemType Directory -Force $OutDir | Out-Null
$problems | ConvertTo-Json -Depth 3 | Out-File -Encoding utf8 (Join-Path $OutDir "$Label-problems.json")
$stats.GetEnumerator() | Sort-Object Name | ForEach-Object { [pscustomobject]@{ bucket = $_.Name; total = $_.Value.total; protected = $_.Value.protected; noSandboxRead = $_.Value.noSandboxRead; noSandboxWrite = $_.Value.noSandboxWrite; error = $_.Value.error } } | ConvertTo-Json | Out-File -Encoding utf8 (Join-Path $OutDir "$Label-stats.json")
"done $Label problems=$($problems.Count)"
