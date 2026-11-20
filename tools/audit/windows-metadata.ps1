$ErrorActionPreference = 'Stop'
[Console]::InputEncoding = [Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$repositories = [Console]::In.ReadToEnd() | ConvertFrom-Json

# Find data includes the raw attributes and reparse tag without opening file data.
# Emit the interop declarations in memory so the scanner creates no compiler files.
$assembly = [AppDomain]::CurrentDomain.DefineDynamicAssembly(
    [Reflection.AssemblyName]::new('InventoryWindows'), [Reflection.Emit.AssemblyBuilderAccess]::Run)
$module = $assembly.DefineDynamicModule('InventoryWindows')
$native = $module.DefineType('InventoryFind', 'Public')
$import = [Runtime.InteropServices.DllImportAttribute]
$importFields = [Reflection.FieldInfo[]]@(
    $import.GetField('SetLastError'), $import.GetField('CharSet'), $import.GetField('ExactSpelling'))
$importAttribute = [Reflection.Emit.CustomAttributeBuilder]::new(
    $import.GetConstructor([type[]]@([string])), [object[]]@('kernel32.dll'),
    $importFields, [object[]]@($true, [Runtime.InteropServices.CharSet]::Unicode, $true))

function Add-FindMethod($Name, $ReturnType, [type[]]$Parameters) {
    $method = $native.DefineMethod($Name, 'Public, Static, PinvokeImpl', $ReturnType, $Parameters)
    $method.SetCustomAttribute($importAttribute)
    $method.SetImplementationFlags([Reflection.MethodImplAttributes]::PreserveSig)
}

Add-FindMethod 'FindFirstFileW' ([IntPtr]) @([string], [IntPtr])
Add-FindMethod 'FindNextFileW' ([bool]) @([IntPtr], [IntPtr])
Add-FindMethod 'FindClose' ([bool]) @([IntPtr])
$find = $native.CreateType()
$marshal = [Runtime.InteropServices.Marshal]
Add-Type -AssemblyName System.Web.Extensions
$serializer = [Web.Script.Serialization.JavaScriptSerializer]::new()
$invalidHandle = [IntPtr]::new(-1)
$cloudOnlyMask = 0x1000 -bor 0x40000 -bor 0x400000
$directoryBit = 0x10
$reparseBit = 0x400

function Write-Record([object[]]$Record) {
    [Console]::WriteLine($serializer.Serialize($Record))
}

function Get-Issue([int]$Code) {
    switch ($Code) {
        2 { 'not-found' }
        3 { 'not-found' }
        5 { 'access-denied' }
        32 { 'sharing-violation' }
        123 { 'invalid-path' }
        206 { 'path-too-long' }
        default { 'windows-error-' + $Code }
    }
}

function Get-ReparseExclusion([int]$Attributes, [IntPtr]$Data) {
    if (($Attributes -band $reparseBit) -eq 0) { return }
    # WIN32_FIND_DATAW.dwReserved0 is the reparse tag when the attribute bit is set.
    $tag = $marshal::ReadInt32($Data, 36)
    if (($tag -band 0x20000000) -ne 0) { return 'link' }
    # Windows cloud filter tags CLOUD and CLOUD_1 through CLOUD_F are not links.
    if (($tag -band 0xFFFF0FFF) -eq 0x9000001A) { return }
    if ((($Attributes -band $directoryBit) -eq 0) -and (($Attributes -band $cloudOnlyMask) -ne 0)) { return }
    return 'unsupported-reparse-point'
}

function Get-NativePath([string]$Path) {
    if ($Path.StartsWith('\\?\')) { return $Path }
    if ($Path.StartsWith('\\')) { return '\\?\UNC\' + $Path.Substring(2) }
    return '\\?\' + $Path
}

$data = $marshal::AllocHGlobal(592) # sizeof(WIN32_FIND_DATAW)
try {
    foreach ($repo in $repositories) {
        $root = Get-NativePath $repo.root
        $handle = $find::FindFirstFileW($root, $data)
        if ($handle -eq $invalidHandle) {
            $code = $marshal::GetLastWin32Error()
            Write-Record @($repo.id, 'access', '.', (Get-Issue $code))
            continue
        }

        try {
            $attributes = $marshal::ReadInt32($data, 0)
            $reason = Get-ReparseExclusion $attributes $data
            if ($reason) { Write-Record @($repo.id, 'excluded', '.', $reason); continue }
            if (($attributes -band $directoryBit) -eq 0) {
                Write-Record @($repo.id, 'access', '.', 'not-directory')
                continue
            }
            if (($attributes -band $cloudOnlyMask) -ne 0) {
                Write-Record @($repo.id, 'excluded', '.', 'cloud-only-directory')
                continue
            }
        } finally {
            [void]$find::FindClose($handle)
        }

        $pending = [Collections.Generic.Stack[string]]::new()
        $pending.Push('')
        while ($pending.Count -gt 0) {
            $parent = $pending.Pop()
            $diskPath = $root + '\' + $parent.Replace('/', '\')
            $handle = $find::FindFirstFileW($diskPath.TrimEnd('\') + '\*', $data)
            if ($handle -eq $invalidHandle) {
                $code = $marshal::GetLastWin32Error()
                if ($code -notin @(2, 18)) {
                    $display = if ($parent) { $parent } else { '.' }
                    Write-Record @($repo.id, 'access', $display, (Get-Issue $code))
                }
                continue
            }

            try {
                do {
                    # These offsets correspond to WIN32_FIND_DATAW fields.
                    $name = $marshal::PtrToStringUni([IntPtr]::Add($data, 44))
                    if ($name -in @('.', '..')) { continue }
                    $relative = if ($parent) { $parent + '/' + $name } else { $name }
                    if ($relative -eq $repo.output) {
                        Write-Record @($repo.id, 'excluded', $relative, 'audit-output')
                        continue
                    }
                    $attributes = $marshal::ReadInt32($data, 0)
                    $reason = Get-ReparseExclusion $attributes $data
                    if ($reason) { Write-Record @($repo.id, 'excluded', $relative, $reason); continue }
                    if (($attributes -band $directoryBit) -ne 0) {
                        Write-Record @($repo.id, 'directory', $relative)
                        if (($attributes -band $cloudOnlyMask) -ne 0) {
                            Write-Record @($repo.id, 'excluded', $relative, 'cloud-only-directory')
                        } else {
                            $pending.Push($relative)
                        }
                        continue
                    }
                    $sizeHigh = $marshal::ReadInt32($data, 28) -band 0xFFFFFFFFL
                    $sizeLow = $marshal::ReadInt32($data, 32) -band 0xFFFFFFFFL
                    $size = ($sizeHigh -shl 32) -bor $sizeLow
                    $mtime = [DateTime]::FromFileTimeUtc($marshal::ReadInt64($data, 20)).ToString('o')
                    Write-Record @($repo.id, 'file', $relative, $size, $mtime, $attributes)
                } while ($find::FindNextFileW($handle, $data))
                $code = $marshal::GetLastWin32Error()
                if ($code -ne 18) {
                    $display = if ($parent) { $parent } else { '.' }
                    Write-Record @($repo.id, 'access', $display, (Get-Issue $code))
                }
            } finally {
                [void]$find::FindClose($handle)
            }
        }
    }
} finally {
    $marshal::FreeHGlobal($data)
}
