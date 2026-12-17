#!/usr/bin/env node
// Checks current.json the way the MESO app does before it takes a plan.
// Run before every commit:  node validate.mjs            (checks current.json)
//                           node validate.mjs other.json (checks another file)
// Optional:                 node validate.mjs --since <old-file>  also checks the version went up
// No dependencies. Exit code 0 = OK, 1 = the app would reject the file.
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const CONVENTIONS = ['barbell_total', 'barbell_plates', 'per_dumbbell', 'dumbbells_total', 'machine_stack', 'bodyweight', 'bodyweight_plus_load', 'assisted'];
const METRICS = ['weight_reps', 'time', 'distance_time'];
const MUSCLES = ['Chest', 'Front Delts', 'Side Delts', 'Rear Delts', 'Triceps', 'Lats', 'Upper Back', 'Traps', 'Biceps', 'Forearms', 'Quads', 'Hamstrings', 'Glutes', 'Calves', 'Tibialis', 'Abs', 'Lower Back'];
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const isObj = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const isText = (v) => v === undefined || v === null || typeof v === 'string';
const isCount = (v) => v === undefined || v === null || (Number.isInteger(v) && v > 0);

const file = process.argv.find((a, i) => i > 1 && !a.startsWith('--') && process.argv[i - 1] !== '--since') ?? 'current.json';
const problems = [];
const fail = (m) => problems.push(m);

let p;
try { p = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { console.error(`✗ ${file}: not valid JSON — ${e.message}`); process.exit(1); }

if (!isObj(p)) fail('top level is not an object');
else {
  if (p.format !== 'meso-plan') fail('"format" must be "meso-plan"');
  if (p.schemaVersion !== 1) fail('"schemaVersion" must be 1');
  if (!Number.isInteger(p.version) || p.version < 1) fail('"version" must be a whole number ≥ 1');
  if (typeof p.updatedAt !== 'string' || Number.isNaN(Date.parse(p.updatedAt))) fail('"updatedAt" must be a date like "2026-12-17"');
  const exIds = new Set(); const names = new Map();
  if (!Array.isArray(p.exercises)) fail('"exercises" must be a list');
  for (const [i, e] of (p.exercises ?? []).entries()) {
    const w = `exercises[${i}]`;
    if (!isObj(e)) { fail(`${w} is not an object`); continue; }
    if (typeof e.id !== 'string' || !ID.test(e.id)) fail(`${w}: bad id ${JSON.stringify(e.id)} (lowercase-with-hyphens)`);
    else if (exIds.has(e.id)) fail(`${w}: id "${e.id}" used twice`); else exIds.add(e.id);
    if (typeof e.name !== 'string' || !e.name.trim()) fail(`exercise "${e.id}" has no name`);
    else if (names.has(norm(e.name))) fail(`exercises "${names.get(norm(e.name))}" and "${e.id}" have the same name`); else names.set(norm(e.name), e.id);
    if (e.match !== undefined && !(Array.isArray(e.match) && e.match.every((m) => typeof m === 'string'))) fail(`exercise "${e.id}": "match" must be a list of names`);
    const d = e.define;
    if (d === undefined) continue;
    if (!isObj(d)) { fail(`exercise "${e.id}": "define" must be an object`); continue; }
    if (d.loadConvention !== undefined && !CONVENTIONS.includes(d.loadConvention)) fail(`exercise "${e.id}": unknown loadConvention "${d.loadConvention}"`);
    if (d.metric !== undefined && !METRICS.includes(d.metric)) fail(`exercise "${e.id}": unknown metric "${d.metric}"`);
    if (d.limbCount !== undefined && d.limbCount !== 1 && d.limbCount !== 2) fail(`exercise "${e.id}": limbCount must be 1 or 2`);
    for (const f of ['isUnilateral', 'tracksHeight', 'tracksIncline']) if (d[f] !== undefined && typeof d[f] !== 'boolean') fail(`exercise "${e.id}": "${f}" must be true/false`);
    if (d.muscles !== undefined) {
      if (!isObj(d.muscles)) fail(`exercise "${e.id}": "muscles" must be an object`);
      else for (const [m, v] of Object.entries(d.muscles)) {
        if (!MUSCLES.some((x) => x.toLowerCase() === m.toLowerCase())) fail(`exercise "${e.id}": no muscle called "${m}"`);
        if (typeof v !== 'number' || v <= 0 || v > 1) fail(`exercise "${e.id}": share for "${m}" must be between 0 and 1`);
      }
    }
    if (d.group !== undefined && !isText(d.group)) fail(`exercise "${e.id}": "group" must be text`);
  }
  const rIds = new Set(); const used = new Set();
  if (!Array.isArray(p.routines) || p.routines.length === 0) fail('"routines" must be a non-empty list');
  for (const [i, r] of (p.routines ?? []).entries()) {
    const w = `routines[${i}]`;
    if (!isObj(r)) { fail(`${w} is not an object`); continue; }
    if (typeof r.id !== 'string' || !ID.test(r.id)) fail(`${w}: bad id ${JSON.stringify(r.id)}`);
    else if (rIds.has(r.id)) fail(`${w}: id "${r.id}" used twice`); else rIds.add(r.id);
    if (typeof r.name !== 'string' || !r.name.trim()) fail(`routine "${r.id}" has no name`);
    for (const f of ['warmup', 'note', 'cooldown']) if (!isText(r[f])) fail(`routine "${r.id}": "${f}" must be text or null`);
    if (!Array.isArray(r.exercises) || r.exercises.length === 0) { fail(`routine "${r.id}" has no exercises`); continue; }
    for (const [j, x] of r.exercises.entries()) {
      const at = `routine "${r.id}", exercises[${j}]`;
      if (!isObj(x)) { fail(`${at} is not an object`); continue; }
      if (!exIds.has(x.exercise)) fail(`${at}: "exercise" ${JSON.stringify(x.exercise)} is not an id in "exercises"`); else used.add(x.exercise);
      if (!isCount(x.sets) || !isCount(x.repMin) || !isCount(x.repMax)) fail(`${at}: sets/repMin/repMax must be whole numbers > 0`);
      if (typeof x.repMin === 'number' && typeof x.repMax === 'number' && x.repMin > x.repMax) fail(`${at}: repMin is above repMax`);
      if (!isText(x.superset) || !isText(x.note)) fail(`${at}: "superset" and "note" must be text`);
    }
  }
  for (const id of exIds) if (!used.has(id)) console.warn(`! exercise "${id}" is in no routine (allowed, but probably left over)`);
}

// The version must go up, compared with the last committed file.
if (problems.length === 0 && file === 'current.json') {
  try {
    const before = JSON.parse(execSync('git show HEAD:current.json', { stdio: ['ignore', 'pipe', 'ignore'] }).toString());
    const changed = JSON.stringify({ ...before, version: 0, updatedAt: '' }) !== JSON.stringify({ ...p, version: 0, updatedAt: '' });
    if (changed && p.version <= before.version) fail(`the plan changed but "version" is still ${p.version} — raise it to ${before.version + 1}`);
    if (changed && p.updatedAt === before.updatedAt) console.warn('! "updatedAt" is unchanged — set it to today');
  } catch { /* no committed version yet */ }
}

if (problems.length) { for (const m of problems) console.error(`✗ ${m}`); process.exit(1); }
console.log(`✓ ${file}: version ${p.version}, ${p.exercises.length} exercises, ${p.routines.length} routines — the app will accept it.`);
