#!/usr/bin/env node
'use strict';
// Checks that Orca's automatic workspace cleanup can remove nothing in one repo
// (elf-team-rule rule 19, references/07-cleanup.md "Orca 的自動清理").
//
// Usage: node scripts/orca-cleanup-check.cjs [<path in the repo>]
//   (default: the current directory). Reads `orca workspace cleanup preview --json`
//   and looks at every row of the repo whose main worktree holds that path.
//
// Exit codes:
//   0  every row is kept because cleanup is off for the repo (or the row can never be removed)
//   1  a rule is on for the repo: some row may be removed now or later
//   3  could not check (no orca CLI, Orca not running, repo unknown to Orca)
//
// Orca keeps a workspace for many reasons (an agent is running, recent activity, ...).
// Those only postpone a removal, so they do not count: only `project-off`, `rules-off`
// and `not-removable` mean no rule can ever remove it.

const childProcess = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const SAFE_CAUSES = new Set(['project-off', 'rules-off', 'not-removable']);
const SETTINGS_PATH = '設定 → 專案設定 → <repo> → Hook 與清理 → 工作區清理 → 關閉';

function realpath(p) {
  try {
    return fs.realpathSync(p);
  } catch {
    return path.resolve(p);
  }
}

/** The repo's main worktree: the parent of the shared git dir. */
function mainWorktree(dir) {
  const r = childProcess.spawnSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], {
    cwd: dir,
    encoding: 'utf8'
  });
  if (r.status !== 0) return null;
  return realpath(path.dirname(r.stdout.trim()));
}

/**
 * Decides from the preview rows. `rows` is `result.rows` of the preview JSON.
 * Returns { status: 'ok' | 'unsafe' | 'unknown', repoName, bad: [{ name, evaluation }] }.
 */
function evaluate(rows, mainPath) {
  if (!Array.isArray(rows)) return { status: 'unknown', reason: 'preview has no rows' };
  const main = rows.find((row) => row && typeof row.path === 'string' && realpath(row.path) === mainPath);
  if (!main || !main.repoId) return { status: 'unknown', reason: `Orca has no workspace at ${mainPath}` };
  const own = rows.filter((row) => row && row.repoId === main.repoId);
  // The main worktree is never removable, so it says nothing about the rules: run this after
  // the new worktree exists (orca-setup.sh, or the dispatcher right after `orca worktree create`).
  if (own.every((row) => row === main)) {
    return { status: 'unknown', reason: `${main.repoName || 'the repo'} has no worktree besides the main one, so the rules cannot be seen` };
  }
  const bad = own
    .filter((row) => {
      const e = row.evaluation || {};
      return e.action !== 'keep' || !SAFE_CAUSES.has(e.cause);
    })
    .map((row) => ({ name: row.displayName || row.branch || row.path, evaluation: row.evaluation || {} }));
  return { status: bad.length ? 'unsafe' : 'ok', repoName: main.repoName || path.basename(mainPath), bad };
}

function readPreview() {
  const r = childProcess.spawnSync('orca', ['workspace', 'cleanup', 'preview', '--json'], {
    encoding: 'utf8',
    timeout: 30_000
  });
  if (r.error || r.status !== 0) {
    const why = r.error ? r.error.message : (r.stderr || '').trim() || `exit ${r.status}`;
    return { error: `orca workspace cleanup preview failed: ${why}` };
  }
  try {
    const parsed = JSON.parse(r.stdout);
    return { rows: parsed && parsed.result && parsed.result.rows };
  } catch (e) {
    return { error: `orca workspace cleanup preview printed no JSON: ${e.message}` };
  }
}

function main(argv) {
  const dir = argv[2] || process.cwd();
  const mainPath = mainWorktree(dir);
  if (!mainPath) {
    console.error(`orca-cleanup-check: ${dir} is not in a git repo; not checked`);
    return 3;
  }
  const preview = readPreview();
  if (preview.error) {
    console.error(`orca-cleanup-check: ${preview.error}; not checked`);
    return 3;
  }
  const result = evaluate(preview.rows, mainPath);
  if (result.status === 'unknown') {
    console.error(`orca-cleanup-check: ${result.reason}; not checked`);
    return 3;
  }
  if (result.status === 'ok') {
    console.log(`orca-cleanup-check: Orca cleanup is off for ${result.repoName}`);
    return 0;
  }
  console.error(
    `orca-cleanup-check: Orca's automatic cleanup is on for ${result.repoName}; it can delete worktrees and local branches before release (elf-team-rule rule 19).`
  );
  for (const row of result.bad) {
    const e = row.evaluation;
    console.error(`  ${row.name}: ${e.action}${e.cause ? ` (${e.cause})` : ''}${e.reason ? `, rule ${e.reason}` : ''}`);
  }
  console.error(`  Fix in Orca: ${SETTINGS_PATH.replace('<repo>', result.repoName)}`);
  return 1;
}

module.exports = { evaluate, SAFE_CAUSES };

if (require.main === module) {
  process.exit(main(process.argv));
}
