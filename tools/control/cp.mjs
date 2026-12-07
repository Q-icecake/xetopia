import path from 'node:path';
import { VERSION, TOOL, LIMITS, reader, expand, resolveCase, atomicWrite } from './lib/io.mjs';
import { realProviders, observe, sanitizer, ascii } from './lib/providers.mjs';
import { registry, ID } from './lib/registry.mjs';
import { collectRuns } from './lib/runs.mjs';
import { checkTask } from './lib/checks.mjs';
import { sourceDigest, statusText } from './lib/status.mjs';
import { checkDocs } from './lib/docs.mjs';

export const HELP = `Usage: node tools/control/cp.mjs status [--root <dir>]
       node tools/control/cp.mjs check <TASK_ID> [--root <dir>]
       node tools/control/cp.mjs docs [--root <dir>]
       node tools/control/cp.mjs --help
Read-only inspection. Writes only docs/control/out/.
check is an inspection tool, not access control. It does not block or approve execution; it only reports results.
Exit: 0 PASS, 1 WARN, 2 FAIL, 3 tool error.
`;

export async function runControl(argv, options = {}) {
  const log = s => (options.log ?? console.log)(ascii(s));
  let clean = v => v;
  try {
    const args = [...argv]; let root = path.resolve(import.meta.dirname, '../..');
    const rootIndex = args.indexOf('--root');
    if (rootIndex >= 0) {
      if (!args[rootIndex + 1] || args[rootIndex + 1].startsWith('--') || args.lastIndexOf('--root') !== rootIndex) throw new Error('usage');
      root = path.resolve(args[rootIndex + 1]); args.splice(rootIndex, 2);
    }
    if (args.length === 1 && ['--help', '-h'].includes(args[0])) { log(HELP); return { exitCode: 0 }; }
    if (!(['status', 'docs'].includes(args[0]) && args.length === 1) && !(args[0] === 'check' && args.length === 2 && ID.test(args[1]))) throw new Error('usage');
    const providers = { ...realProviders(), ...options.providers };
    const envObs = await observe(typeof providers.env === 'function' ? providers.env : () => providers.env);
    const timeObs = await observe(providers.now);
    const env = envObs.available ? envObs.value : {};
    clean = sanitizer(env);
    const now = timeObs.available ? new Date(timeObs.value) : new Date();
    if (!Number.isFinite(now.getTime())) throw new Error('invalid-time');
    const rd = reader(root), config = rd.json(path.join(root, 'docs/control/config.json'));
    if (!config || !config.repos || !config.runsLog || !config.dispatch?.skillDir || !config.dispatch?.config) throw new Error('config-unavailable');
    const resolve = (s, base = root) => {
      const expanded = expand(s, env);
      return path.isAbsolute(expanded) ? expanded : resolveCase(base, expanded);
    };
    const repos = Object.fromEntries(Object.entries(config.repos).map(([k, p]) => [k, resolve(p)]));
    const runsLog = resolve(config.runsLog), skillDir = resolve(config.dispatch.skillDir);
    const resolutions = rd.json(resolve('docs/control/run-resolutions.json'));
    const dispatchConfig = rd.json(resolve(config.dispatch.config));
    const observations = { processes: await observe(providers.processes) };
    const ctx = { root, env, providers, rd, config, repos, runsLog, skillDir, resolutions, dispatchConfig, observations, resolve, reg: registry(root, rd), started: now.getTime(), generatedAt: now.toISOString(), clean };
    ctx.runs = collectRuns(ctx);
    if (!resolutions) ctx.runs.issues.push({ reason: 'resolutions-unavailable' });
    if (!envObs.available) ctx.runs.issues.push({ reason: 'environment-unavailable' });
    if (!timeObs.available) ctx.runs.issues.push({ reason: 'clock-unavailable-used-local-clock' });
    let result, name, content;
    if (args[0] === 'check') {
      result = await checkTask(ctx, args[1]);
      result = { tool: TOOL, version: VERSION, generatedAt: ctx.generatedAt, root, ...result, sources: [...rd.sources.values()], limits: LIMITS };
      result = clean(result);
      name = `check-${args[1]}.json`; content = JSON.stringify(result, null, 2) + '\n';
      for (const c of result.checks) log(`${c.code} ${c.verdict} items=${c.items.length}`);
    } else if (args[0] === 'docs') {
      const expectedStatusDigest = sourceDigest([...rd.sources.values()]);
      const findings = checkDocs(ctx, expectedStatusDigest);
      result = clean({ tool: TOOL, version: VERSION, generatedAt: ctx.generatedAt, root, ...findings });
      name = 'docs-check.json'; content = JSON.stringify(result, null, 2) + '\n';
      for (const c of result.checks) {
        log(`${c.code} ${c.verdict} items=${c.items.length}`);
        for (const item of c.items) log(`  ${JSON.stringify(item)}`);
      }
    } else {
      const sources = [...rd.sources.values()];
      result = { verdict: ctx.runs.blocking.length ? 'FAIL' : ctx.reg.issues.length || ctx.runs.issues.length ? 'WARN' : 'PASS' };
      name = 'STATUS.md'; content = clean(statusText(ctx, sources));
    }
    const output = await atomicWrite(root, name, content, ctx.started, options.outputOps);
    log(`${output.skipped ? 'SKIP-NEWER' : result.verdict} docs/control/out/${name}`);
    return { exitCode: { PASS: 0, WARN: 1, FAIL: 2 }[result.verdict], result, skipped: output.skipped };
  } catch (error) {
    // No raw exception, subprocess stderr, input line or environment value leaves this boundary.
    const code = ['usage', 'config-unavailable', 'invalid-time', 'atomic-replace-failed', 'unsafe-output', 'invalid-output', 'status-size-limit'].includes(error.message) ? error.message : 'unavailable';
    log(`ERROR ${code}`);
    return { exitCode: 3, error: code };
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const result = await runControl(process.argv.slice(2));
  process.exitCode = result.exitCode;
}
