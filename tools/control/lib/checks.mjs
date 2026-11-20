import fs from 'node:fs';
import path from 'node:path';
import { canonical, sha256, specHash, normalize, matches, overlaps, filesFor, walk, hasGlob } from './io.mjs';
import { observe, secretFindings } from './providers.mjs';
import { links } from './runs.mjs';

const array = a => Array.isArray(a) ? a : [];
const patterns = a => array(a).filter(s => typeof s === 'string');
const equal = (a, b) => canonical(a) === canonical(b);
const setEqual = (a, b) => equal([...new Set(patterns(a).map(normalize))].sort(), [...new Set(patterns(b).map(normalize))].sort());
const covered = (p, e) => normalize(p) === normalize(e) || (normalize(e).endsWith('/**') && normalize(p).startsWith(normalize(e).slice(0, -2)));
export async function checkTask(ctx, id) {
  const { reg, repos, config, env, rd, providers, runs } = ctx;
  const task = reg.byId.get(id), t = task ?? { id }, repo = repos[t.repo ?? 'main'];
  const checks = [];
  function check(code, fn) {
    const items = [];
    const add = (verdict, reason, extra = {}) => items.push({ verdict, reason, ...extra });
    return Promise.resolve().then(() => fn(add)).catch(() => add('FAIL', 'invalid-input-or-unavailable')).then(() => {
      if (!items.length) add('PASS', 'ok');
      checks.push({ code, verdict: items.some(i => i.verdict === 'FAIL') ? 'FAIL' : items.some(i => i.verdict === 'WARN') ? 'WARN' : 'PASS', items });
    });
  }
  const specFile = t.spec ? ctx.resolve(t.spec) : null;
  const specData = specFile ? rd.read(specFile) : null;
  const specText = specData?.toString('utf8') ?? '';
  const taskPaths = t.paths ?? {};
  const write = patterns(taskPaths.write), read = patterns(taskPaths.read), protect = patterns(taskPaths.protect);
  const defaults = ctx.dispatchConfig?.agents?.codex ?? ctx.dispatchConfig ?? {};
  const explicit = v => typeof v === 'string' && v.trim() ? v : null;
  const actualExec = Object.fromEntries(['model', 'effort', 'tier', 'sandbox'].map(k => [k, ['model', 'effort'].includes(k) ? explicit(t.exec?.[k]) ?? explicit(defaults[k]) : t.exec?.[k] ?? defaults[k] ?? null]));
  await check('C01', add => {
    const executor = env[config.executorEnv ?? 'XETOPIA_EXECUTOR'];
    if (!executor || !env.COMPUTERNAME) add('WARN', 'unset');
    else add(executor.toLowerCase() === env.COMPUTERNAME.toLowerCase() ? 'PASS' : 'FAIL', executor.toLowerCase() === env.COMPUTERNAME.toLowerCase() ? 'match' : 'mismatch');
  });
  await check('C02', add => {
    if (!task) add('FAIL', 'missing-target');
    for (const issue of reg.issues) add(issue.ids.includes(id) || issue.reason === 'tasks-unavailable' ? 'FAIL' : 'WARN', issue.reason, { file: issue.file });
  });
  await check('C03', add => {
    for (const dep of array(t.after)) if (!['accepted', 'done'].includes(reg.byId.get(dep)?.state)) add('FAIL', 'after-not-complete', { task: dep });
  });
  const git = repo ? await observe(providers.git, repo) : { available: false };
  await check('C04', add => {
    for (const key of ['model', 'effort']) if (!explicit(t.exec?.[key])) add('FAIL', `implicit-${key}`);
    if (!t.approval?.required) return;
    const a = t.approval, s = a.scope;
    if (typeof a.quote !== 'string' || !a.quote.trim()) add('FAIL', 'missing-approval-quote');
    if (a.status !== 'verified') add('FAIL', 'approval-not-verified');
    if (!s || typeof s !== 'object') { add('FAIL', 'missing-scope'); return; }
    for (const key of ['write', 'protect', 'protectExceptions', 'costFlags']) if (!Array.isArray(s[key])) add('FAIL', `invalid-scope:${key}`);
    if (sha256(canonical(s)) !== a.scopeSha256) add('FAIL', 'scope-hash-mismatch');
    const field = (key, good) => { if (!good) add('FAIL', `scope-mismatch:${key}`); };
    field('taskId', s.taskId === t.id);
    field('repo', s.repo === t.repo && !!repo);
    field('baseline', equal(s.baseline, t.baseline));
    if (!git.available || typeof git.value?.head !== 'string') add('FAIL', 'baseline-unverified');
    else field('baseline.commit', s.baseline?.commit === git.value.head);
    field('specPath', normalize(s.specPath) === normalize(t.spec));
    field('specSha256', !!specData && s.specSha256 === specHash(specText, config.approvalMarker));
    field('dispatchText', s.dispatchText === t.dispatch?.text);
    field('dispatchTextSha256', typeof t.dispatch?.text === 'string' && s.dispatchTextSha256 === sha256(t.dispatch.text));
    for (const key of ['write', 'protect']) field(key, setEqual(s[key], taskPaths[key]));
    // paths.protectExceptions may be explicitly declared. Otherwise scope owns the approved exceptions.
    field('protectExceptions', setEqual(s.protectExceptions, taskPaths.protectExceptions ?? s.protectExceptions));
    for (const key of ['model', 'effort', 'tier', 'sandbox']) field(key, s[key] === actualExec[key]);
    const costFlags = new Set(array(t.exec?.costFlags));
    if (actualExec.effort === 'max') costFlags.add('max-effort');
    if (actualExec.sandbox === 'danger-full-access') costFlags.add('danger-full-access');
    if (t.exec?.network === true) costFlags.add('network');
    if (t.exec?.paidApi === true) costFlags.add('paid-api');
    for (const flag of costFlags) field(`costFlags:${flag}`, array(s.costFlags).includes(flag));
  });
  await check('C05', add => {
    for (const r of runs.blocking) add('FAIL', r.reason, { repo: r.repo, name: r.name, status: r.status, ...(r.resolutionInvalid ? { resolutionInvalid: r.resolutionInvalid } : {}) });
    for (const issue of links(t, runs.all).issues) add('WARN', issue.reason, { name: issue.name });
    for (const issue of runs.issues) add('WARN', issue.reason, { ...(issue.line ? { line: issue.line } : {}), ...(issue.repo ? { repo: issue.repo } : {}) });
  });
  await check('C06', add => {
    const exceptions = patterns(t.approval?.scope?.protectExceptions);
    for (const w of write) for (const p of [...protect, ...patterns(config.alwaysProtect)]) {
      if (overlaps(w, p) && !exceptions.some(e => covered(w, e) || covered(p, e))) add('FAIL', 'protected-path', { write: w, protect: p });
    }
    for (const other of reg.tasks) if (other.id !== t.id && (other.repo ?? 'main') === (t.repo ?? 'main') && ['ready', 'approved', 'running', 'rework'].includes(other.state)) {
      for (const w of write) for (const o of patterns(other.paths?.write)) if (overlaps(w, o)) add('FAIL', 'active-write-overlap', { task: other.id, write: w, other: o });
    }
    for (const r of read.filter(r => !hasGlob(r))) if (!repo || !fs.existsSync(ctx.resolve(r, repo))) add('WARN', 'read-missing', { path: r });
  });
  await check('C07', add => {
    if (repo && fs.existsSync(path.join(repo, '.git/index.lock'))) add('FAIL', 'index-lock');
    if (!git.available) { add('WARN', 'git-unavailable'); return; }
    if (git.value.staged) add('WARN', 'staged-changes', { count: git.value.staged });
    for (const file of array(git.value.changed)) if (write.some(w => matches(w, file))) add('WARN', 'write-uncommitted', { path: file });
  });
  const scopeErrors = [];
  const scope = new Set([specFile, ctx.resolve('AGENTS.md'), ctx.resolve('docs/roles/engineering.md')].filter(Boolean));
  for (const p of [...read, ...write]) {
    if (!repo) continue;
    for (const f of filesFor(repo, p, f => scopeErrors.push(path.relative(ctx.root, f)))) {
      scope.add(f); if (scope.size > 5000) break;
    }
    if (scope.size > 5000) break;
  }
  const scoped = [...scope].filter(f => { try { return fs.statSync(f).isFile(); } catch { scopeErrors.push(path.relative(ctx.root, f)); return false; } }).slice(0, 5000);
  // Record metadata for every observed scope file without reading binary bodies.
  for (const f of scoped) if (!rd.sources.has(path.resolve(f))) {
    try { const stat = fs.statSync(f); rd.sources.set(path.resolve(f), { path: path.relative(ctx.root, f).replaceAll('\\', '/'), mtime: stat.mtime.toISOString(), size: stat.size }); } catch {}
  }
  await check('C08', async add => {
    if (scope.size > 5000) add('WARN', 'scope-limit', { max: 5000 });
    for (const f of scopeErrors) add('WARN', 'scope-unavailable', { path: f });
    const acl = await observe(providers.acl, scoped);
    if (!acl.available) { add('WARN', 'acl-unverified'); return; }
    const values = array(Array.isArray(acl.value) ? acl.value : [acl.value]);
    for (const file of scoped) {
      const a = values.find(v => normalize(v.path) === normalize(file)), relative = path.relative(ctx.root, file).replaceAll('\\', '/');
      if (!a || a.available === false) add('WARN', 'acl-unverified', { path: relative });
      else add(a.sandbox ? 'PASS' : 'FAIL', a.sandbox ? 'sandbox-entry' : 'sandbox-entry-missing', { path: relative, inheritance: a.inherited ? 'on' : 'off' });
    }
  });
  await check('C09', async add => {
    const attrs = await observe(providers.attributes, scoped);
    if (!attrs.available) add('WARN', 'attributes-unavailable');
    else {
      const values = Array.isArray(attrs.value) ? attrs.value : [attrs.value];
      for (const file of scoped) {
        const a = values.find(v => normalize(v.path) === normalize(file));
        const relative = path.relative(ctx.root, file).replaceAll('\\', '/');
        if (!a || a.available === false || !Number.isInteger(a.bits)) add('WARN', 'attributes-unavailable', { path: relative });
        else if (a.bits & (0x1000 | 0x40000 | 0x400000)) add('FAIL', 'cloud-only-attribute', { path: relative, bits: a.bits });
      }
    }
    const examined = new Set();
    for (const file of scoped) {
      const dir = path.dirname(file); if (examined.has(dir)) continue; examined.add(dir);
      let names; try { names = fs.readdirSync(dir); } catch { continue; }
      for (const name of names) {
        const ext = path.extname(name), stem = path.basename(name, ext);
        const m = stem.match(/^(.*?)(?:-[A-Z0-9][A-Z0-9-]*| \(\d+\))$/);
        if (m && names.some(n => normalize(n) === normalize(m[1] + ext))) add('WARN', 'possible-conflict-copy', { path: path.relative(ctx.root, path.join(dir, name)).replaceAll('\\', '/') });
      }
    }
  });
  await check('C10', add => {
    const files = [specFile, ...reg.tasks.map(x => ctx.resolve(x._file)), ...reg.issues.filter(i => i.reason === 'invalid-json').map(i => ctx.resolve(i.file)), ctx.resolve('docs/roles/engineering.md')].filter(Boolean);
    for (const f of new Set(files)) {
      const b = rd.read(f), relative = path.relative(ctx.root, f).replaceAll('\\', '/');
      if (!b) { add('FAIL', 'encoding-unavailable', { path: relative }); continue; }
      try { new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { add('FAIL', 'invalid-utf8', { path: relative }); }
      if (b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf) add('WARN', 'utf8-bom', { path: relative });
    }
  });
  await check('C11', add => {
    const errors = [];
    const candidates = new Set([specFile, ...walk(ctx.resolve('docs/control'), p => errors.push(p)).filter(f => !normalize(f).startsWith(normalize(ctx.resolve('docs/control/out')) + '/')), ...reg.tasks.map(x => ctx.resolve(x._file))].filter(Boolean));
    const primary = new Set(candidates);
    if (repo) {
      for (const w of write) for (const f of filesFor(repo, w, p => errors.push(p))) candidates.add(f);
      for (const f of filesFor(repo, `.codex-runs/${id}-r*`)) if (/\.(progress\.log|md)$/.test(f)) candidates.add(f);
      for (const f of candidates) if (normalize(f).includes('/.codex-runs/')) primary.add(f);
    }
    for (const p of errors) add('WARN', 'scan-unavailable', { path: path.relative(ctx.root, p).replaceAll('\\', '/') });
    for (const f of candidates) {
      if (normalize(f).startsWith(normalize(ctx.resolve('docs/control/out')) + '/')) continue;
      const relative = path.relative(ctx.root, f).replaceAll('\\', '/');
      let stat; try { stat = fs.statSync(f); } catch { add('WARN', 'scan-unavailable', { path: relative }); continue; }
      if (!stat.isFile() || (!primary.has(f) && stat.size > 1024 * 1024)) continue;
      const b = rd.read(f); if (!b) { add('WARN', 'scan-unavailable', { path: relative }); continue; }
      if (b.includes(0)) continue;
      let text; try { text = new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { continue; }
      for (const finding of secretFindings(text)) add('FAIL', 'secret-pattern', { path: relative, ...finding });
    }
  });
  let dispatchPreview = null;
  await check('C12', add => {
    const text = t.dispatch?.text, name = t.dispatch?.name;
    if (typeof text !== 'string' || !text.trim()) add('FAIL', 'dispatch-text-missing');
    else if (!/(?:git\s+add[\s·,、]+commit[\s·,、]+push[\s\S]{0,40}(?:하지\s*않|금지)|(?:do\s+not|never)\s+(?:git\s+)?(?:add|stage)[\s\S]{0,40}commit[\s\S]{0,40}push)/i.test(text)) add('FAIL', 'commit-prohibition-missing');
    if (typeof name !== 'string' || !new RegExp(`^${id}-r\\d+$`).test(name)) add('WARN', 'dispatch-name-format');
    const args = [path.join(ctx.skillDir, 'codex-task.mjs'), text ?? '', '--role', 'engineering', '--name', name ?? ''];
    for (const key of ['model', 'effort', 'tier', 'sandbox']) if (actualExec[key] != null) args.push(`--${key}`, String(actualExec[key]));
    dispatchPreview = { executable: 'node', args, command: ['node', ...args.map(a => JSON.stringify(a))].join(' '), executed: false, note: '표시 전용. shell에 전달하지 않는다.' };
    if (runs.all.some(r => r.repo === (t.repo ?? 'main') && r.name === name)) { add('WARN', 'dispatch-name-exists'); dispatchPreview.nameCollision = 'DispatchDock will append -2 (or the next free suffix).'; }
  });
  await check('C13', add => {
    if (!['game', 'video', 'audio', 'integration'].includes(t.area) && !/^[GVAI]-/.test(id)) return;
    const prefData = rd.read(ctx.resolve('docs/design/PREFERENCES.md'));
    const known = new Set([...((prefData?.toString('utf8') ?? '').matchAll(/^\|\s*([A-Z]+\d+)\s*\|/gm))].map(m => m[1]));
    if (!array(t.design?.prefs).length) add('WARN', 'design-prefs-missing');
    for (const pref of array(t.design?.prefs)) if (!known.has(pref)) add('WARN', 'unknown-pref', { pref });
    if (!array(t.design?.keep).some(k => typeof k === 'string' && k.trim())) add('WARN', 'design-keep-missing');
    if (!/^#{1,6}\s+.*유지할 장점/m.test(specText)) add('WARN', 'keep-heading-missing');
  });
  const verdict = checks.some(c => c.verdict === 'FAIL') ? 'FAIL' : checks.some(c => c.verdict === 'WARN') ? 'WARN' : 'PASS';
  return { task: id, verdict, checks, runs: { blocking: runs.blocking, resolved: runs.resolved, processUnchecked: runs.all.filter(r => r.processUnchecked) }, dispatchPreview };
}
