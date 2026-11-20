import { spawnSync } from 'node:child_process';

function run(command, args, input) {
  const r = spawnSync(command, args, { input, encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 32 * 1024 * 1024, env: { ...process.env, GIT_OPTIONAL_LOCKS: '0' } });
  if (r.error || r.status !== 0) throw new Error('unavailable');
  return r.stdout.replace(/^\uFEFF/, '');
}
function ps(script, input) {
  const pre = "$ErrorActionPreference='Stop'; [Console]::OutputEncoding=[System.Text.UTF8Encoding]::new($false); ";
  return JSON.parse(run('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(pre + script, 'utf16le').toString('base64')], input));
}
function fileFacts(files, kind) {
  if (!files.length) return [];
  // JSON data on stdin avoids command-line length limits and repeated shell startup.
  // Data is decoded as JSON only, never evaluated as PowerShell source.
    const source = '$paths=([Text.Encoding]::UTF8.GetString([Convert]::FromBase64String([Console]::In.ReadToEnd())) | ConvertFrom-Json); ';
    const body = kind === 'acl'
      ? "$a=Get-Acl -LiteralPath $p; [pscustomobject]@{path=$p; sandbox=@($a.Access | Where-Object { $_.IdentityReference.Value -like '*CodexSandbox*' }).Count -gt 0; inherited=-not $a.AreAccessRulesProtected; available=$true}"
      : '[pscustomobject]@{path=$p; bits=[int](Get-Item -LiteralPath $p -Force).Attributes; available=$true}';
    const values = ps(source + `@($paths | ForEach-Object { $p=$_; try { ${body} } catch { [pscustomobject]@{path=$p; available=$false} } }) | ConvertTo-Json -Compress`, Buffer.from(JSON.stringify(files), 'utf8').toString('base64'));
    return Array.isArray(values) ? values : [values];
}
export function realProviders() {
  return {
    env: () => ({ ...process.env }),
    now: () => new Date(),
    processes: () => ps('@(Get-CimInstance Win32_Process | ForEach-Object { $created=$null; if ($_.CreationDate) { $created=$_.CreationDate.ToUniversalTime().ToString("o") }; [pscustomobject]@{pid=$_.ProcessId; name=$_.Name; created=$created} }) | ConvertTo-Json -Compress'),
    acl: files => fileFacts(files, 'acl'),
    attributes: files => fileFacts(files, 'attributes'),
    git: repo => {
      const head = run('git', ['-C', repo, 'rev-parse', 'HEAD']).trim();
      const entries = run('git', ['-C', repo, 'status', '--porcelain=v1', '-z', '--untracked-files=all']).split('\0');
      let staged = 0; const changed = [];
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i]; if (!entry) continue;
        if (![' ', '?', '!'].includes(entry[0])) staged++;
        changed.push(entry.slice(3));
        if (/[RC]/.test(entry.slice(0, 2))) i++;
      }
      return { head, staged, changed };
    },
  };
}
export async function observe(provider, ...args) {
  try {
    const value = await provider(...args);
    if (value == null || value.available === false) return { available: false };
    return { available: true, value };
  } catch { return { available: false }; }
}

// Only kind and line number leave the scanner; never retain matched values.
const PATTERNS = [
  ['openai-token', /\bsk-[A-Za-z0-9_-]{20,}/g],
  ['github-token', /\bgh[pousr]_[A-Za-z0-9_]{16,}/g],
  ['slack-token', /\bxox[abprs]-[A-Za-z0-9-]{16,}/g],
  ['aws-key', /\bAKIA[A-Z0-9]{16,}/g],
  ['private-key', /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/g],
  ['bearer', /\bBearer\s+[^\s"'<>]{20,}/gi],
  ['credential-assignment', /\b(?:api_key|token|secret|password|authorization)\s*["']?\s*[:=]\s*["']?[^\s"',;<>]{16,}/gi],
];
export function secretFindings(text) {
  const findings = [];
  text.split(/\r?\n/).forEach((line, i) => {
    for (const [kind, pattern] of PATTERNS) {
      pattern.lastIndex = 0;
      if (pattern.test(line)) findings.push({ line: i + 1, kind });
    }
  });
  return findings;
}
export function sanitizer(env) {
  const machine = typeof env.COMPUTERNAME === 'string' ? env.COMPUTERNAME : null;
  function string(s) {
    s = s.replace(/-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----[\s\S]*?-----END (?:[A-Z0-9]+ )*PRIVATE KEY-----/g, '[REDACTED]');
    for (const [, pattern] of PATTERNS) { pattern.lastIndex = 0; s = s.replace(pattern, '[REDACTED]'); }
    if (machine) s = s.replace(new RegExp(machine.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '[EXECUTOR]');
    return s;
  }
  function clean(v) {
    if (typeof v === 'string') return string(v);
    if (Array.isArray(v)) return v.map(clean);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [string(k), clean(x)]));
    return v;
  }
  return clean;
}
export const ascii = s => s.replace(/[^\x20-\x7e\r\n\t]/g, c => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
