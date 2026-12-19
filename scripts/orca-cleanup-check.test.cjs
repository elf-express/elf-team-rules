'use strict';
// orca-cleanup-check.cjs 的測試：只測 evaluate()，不呼叫 orca。
// 列的形狀取自 2026-12-20 `orca workspace cleanup preview --json` 的實際輸出。

const assert = require('node:assert');
const { evaluate } = require('./orca-cleanup-check.cjs');

const MAIN = '/repos/app';
const row = (name, p, evaluation, repoId = 'r1') => ({
  repoId,
  repoName: 'app',
  displayName: name,
  path: p,
  evaluation
});

const cases = [
  [
    'C01 專案關閉：全部 project-off，主工作樹 not-removable',
    [
      row('dev', MAIN, { action: 'keep', cause: 'not-removable' }),
      row('e-1', '/ws/app/e-1', { action: 'keep', cause: 'project-off' })
    ],
    'ok'
  ],
  [
    'C02 自訂全關：rules-off',
    [row('dev', MAIN, { action: 'keep', cause: 'not-removable' }), row('e-1', '/ws/app/e-1', { action: 'keep', cause: 'rules-off' })],
    'ok'
  ],
  [
    'C03 規則會刪：delete bot-workspace',
    [row('dev', MAIN, { action: 'keep', cause: 'not-removable' }), row('t', '/ws/app/t', { action: 'delete', reason: 'bot-workspace' })],
    'unsafe'
  ],
  [
    'C04 只是暫時保留：bot-work-active 也算規則開著',
    [
      row('dev', MAIN, { action: 'keep', cause: 'not-removable' }),
      row('e-2', '/ws/app/e-2', { action: 'keep', cause: 'bot-work-active', reason: 'merged' })
    ],
    'unsafe'
  ],
  [
    'C05 沒有規則符合也算開著：no-rule-matched',
    [row('dev', MAIN, { action: 'keep', cause: 'not-removable' }), row('e-3', '/ws/app/e-3', { action: 'keep', cause: 'no-rule-matched' })],
    'unsafe'
  ],
  [
    'C06 別的 repo 的列不影響本 repo',
    [
      row('dev', MAIN, { action: 'keep', cause: 'not-removable' }),
      row('e-1', '/ws/app/e-1', { action: 'keep', cause: 'project-off' }),
      row('x', '/ws/other/x', { action: 'delete', reason: 'merged' }, 'r2')
    ],
    'ok'
  ],
  ['C07 Orca 不認得這個 repo', [row('dev', '/repos/other', { action: 'keep', cause: 'not-removable' }, 'r2')], 'unknown'],
  ['C08 預覽沒有 rows', undefined, 'unknown'],
  ['C10 只有主工作樹：看不出規則，不能當成已關閉', [row('dev', MAIN, { action: 'keep', cause: 'not-removable' })], 'unknown']
];

let failed = 0;
for (const [name, rows, expected] of cases) {
  try {
    assert.strictEqual(evaluate(rows, MAIN).status, expected);
    console.log(`ok   ${name}`);
  } catch (e) {
    failed += 1;
    console.log(`FAIL ${name}: ${e.message}`);
  }
}

const bad = evaluate(
  [row('dev', MAIN, { action: 'keep', cause: 'not-removable' }), row('t', '/ws/app/t', { action: 'delete', reason: 'bot-workspace' })],
  MAIN
).bad;
try {
  assert.deepStrictEqual(bad, [{ name: 't', evaluation: { action: 'delete', reason: 'bot-workspace' } }]);
  console.log('ok   C09 列出會被刪的 worktree 與規則');
} catch (e) {
  failed += 1;
  console.log(`FAIL C09: ${e.message}`);
}

console.log(failed ? `${failed} failed` : `all ${cases.length + 1} passed`);
process.exit(failed ? 1 : 0);
