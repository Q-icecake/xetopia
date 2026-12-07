import fs from 'node:fs';
import path from 'node:path';
import { normalize } from './io.mjs';

export const ID = /^[GVAIED]-\d{2}[a-z]?$/;
const STATES = new Set(['draft', 'ready', 'awaiting_approval', 'approved', 'running', 'reviewed', 'accepted', 'done', 'rework', 'blocked', 'cancelled', 'unknown']);
const REQUIRED = ['schema', 'id', 'title', 'area', 'owner', 'state', 'approval', 'acceptance', 'next', 'rev', 'updated', 'log'];
export const hasSupersession = task => Object.hasOwn(task, 'supersededBy');
const nonblank = value => typeof value === 'string' && value.trim() !== '';

function invalidSupersession(task, byId) {
  const value = task.supersededBy;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return true;
  const { id, at, by, note, quote } = value;
  if (![at, by, note].every(nonblank) || (quote !== undefined && typeof quote !== 'string')) return true;
  if (id === 'user-decision') return !nonblank(quote);
  if (typeof id !== 'string' || !ID.test(id) || !byId.has(id)) return true;

  const seen = new Set();
  let target = id;
  while (byId.has(target) && !seen.has(target)) {
    if (target === task.id) return true;
    seen.add(target);
    target = byId.get(target).supersededBy?.id;
  }
  return false;
}

export function registry(root, rd) {
  const dir = path.join(root, 'docs/control/tasks'), tasks = [], issues = [];
  const add = (ids, reason, file) => issues.push({ ids, reason, file });
  let names;
  try { names = fs.readdirSync(dir); } catch { add([], 'tasks-unavailable', 'docs/control/tasks'); names = []; }
  for (const name of names.sort()) {
    const stem = name.replace(/\.json$/i, ''), file = `docs/control/tasks/${name}`;
    if (!/^[GVAIED]-\d{2}[a-z]?\.json$/.test(name)) add([stem], 'unexpected-file', file);
    if (!fs.lstatSync(path.join(dir, name)).isFile()) { add([stem], 'not-regular-file', file); continue; }
    const t = rd.json(path.join(dir, name), true);
    if (!t || typeof t !== 'object' || Array.isArray(t)) { add([stem], 'invalid-json', file); continue; }
    const ids = [...new Set([stem, String(t.id)])];
    for (const key of REQUIRED) if (!(key in t) || t[key] == null) add(ids, `missing-${key}`, file);
    if (t.schema !== 1) add(ids, 'invalid-schema', file);
    if (!ID.test(t.id) || stem !== t.id) add(ids, 'id-filename-mismatch', file);
    if (!STATES.has(t.state)) add(ids, 'invalid-state', file);
    if (!['none', 'verified', 'reconfirm-needed'].includes(t.approval?.status)) add(ids, 'invalid-approval-status', file);
    if (!t.owner || typeof t.owner !== 'object' || !t.owner.role || !t.owner.session || !t.owner.machine || !t.owner.sessionId) add(ids, 'invalid-owner', file);
    if (typeof t.title !== 'string' || typeof t.area !== 'string' || typeof t.next !== 'string' || !Number.isInteger(t.rev) || t.rev < 1 || typeof t.updated !== 'string' || !Array.isArray(t.log) || typeof t.acceptance !== 'object' || typeof t.approval?.required !== 'boolean') add(ids, 'invalid-field-type', file);
    if (t.after != null && (!Array.isArray(t.after) || t.after.some(x => typeof x !== 'string'))) add(ids, 'invalid-after', file);
    if (t.paths != null && ['write', 'read', 'protect'].some(k => !Array.isArray(t.paths[k]) || t.paths[k].some(p => typeof p !== 'string'))) add(ids, 'invalid-paths', file);
    if (t.runs != null && (!Array.isArray(t.runs) || t.runs.some(r => typeof r?.name !== 'string'))) add(ids, 'invalid-runs', file);
    tasks.push({ ...t, _file: file, _stem: stem });
  }
  const groups = new Map();
  for (const t of tasks) { const k = normalize(t.id); groups.set(k, [...(groups.get(k) ?? []), t]); }
  for (const list of groups.values()) if (list.length > 1) add(list.flatMap(t => [t.id, t._stem]), 'duplicate-id', list.map(t => t._file).join(', '));
  const byId = new Map(tasks.filter(t => typeof t.id === 'string').map(t => [t.id, t]));
  for (const t of tasks) {
    if (hasSupersession(t) && invalidSupersession(t, byId)) add([t.id], 'invalid-supersededBy', t._file);
  }
  for (const t of tasks) for (const dep of Array.isArray(t.after) ? t.after : []) if (!byId.has(dep)) add([t.id], `missing-after:${dep}`, t._file);
  // A node is cyclic exactly when it can reach itself (also catches self edges).
  for (const t of tasks) {
    const seen = new Set();
    function reaches(id) {
      if (id === t.id) return true;
      if (seen.has(id)) return false;
      seen.add(id); const target = byId.get(id);
      return (Array.isArray(target?.after) ? target.after : []).some(reaches);
    }
    if ((Array.isArray(t.after) ? t.after : []).some(reaches)) add([t.id], 'dependency-cycle', t._file);
  }
  return { tasks, byId, issues };
}
