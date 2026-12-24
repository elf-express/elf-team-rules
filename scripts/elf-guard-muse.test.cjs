'use strict';
// elf-guard-muse.cjs 的測試：payload 用 Muse Code 1.5.5 實際送出的形狀，repo 與 HOME 都在暫存目錄，不需要 Muse。

const assert = require('node:assert');
const childProcess = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const muse = require('./elf-guard-muse.cjs');

const SCRIPT = path.join(__dirname, 'elf-guard-muse.cjs');
const APPROVALS = '~/.claude/superpowers/approvals/E-999.yaml';
const tmpRoots = [];

// 假 repo：feat/e-999-x 分支、有狀態檔、沒有核准憑證，所以 docs/superpowers/ 以外的寫入都該擋。
function mkRepo(branch = 'feat/e-999-x') {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'elf-guard-muse-'));
  tmpRoots.push(tmp);
  const repo = path.join(tmp, 'repo');
  const home = path.join(tmp, 'home');
  fs.mkdirSync(path.join(repo, '.git'), { recursive: true });
  fs.mkdirSync(path.join(repo, 'docs/superpowers/state'), { recursive: true });
  fs.mkdirSync(home);
  fs.writeFileSync(path.join(repo, '.git/HEAD'), `ref: refs/heads/${branch}\n`);
  fs.writeFileSync(path.join(repo, 'docs/superpowers/state/E-999.yaml'), 'ticket: E-998\nphase: impl\nplan: E-999\n');
  return { repo, home };
}

function payload(repo, tool_name, tool_input) {
  return {
    hook_event_name: 'PreToolUse', tool_name, tool_input, tool_use_id: 'call_1', session_id: 's', turn_id: 't',
    cwd: repo, transcript_path: null, model: 'muse-spark-1.2', permission_mode: 'default', model_provider: 'meta',
  };
}

// 跟 Muse 一樣從 stdin 餵 payload，回傳 stdout 解析後的物件（空白回 null）；exit code 一定要是 0，否則 Muse 會忽略輸出。
function hook(input, home) {
  const r = childProcess.spawnSync(process.execPath, [SCRIPT], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8',
    env: { ...process.env, HOME: home, USERPROFILE: home },
  });
  assert.strictEqual(r.status, 0, r.stderr);
  assert.strictEqual(r.stderr, '');
  return r.stdout === '' ? null : JSON.parse(r.stdout);
}

function assertDeny(out, reasonPart) {
  assert.ok(out, '應該擋下，但沒有輸出');
  assert.deepStrictEqual(Object.keys(out), ['hookSpecificOutput']);
  const { hookEventName, permissionDecision, permissionDecisionReason } = out.hookSpecificOutput;
  assert.strictEqual(hookEventName, 'PreToolUse');
  assert.strictEqual(permissionDecision, 'deny');
  assert.ok(permissionDecisionReason.includes(reasonPart), permissionDecisionReason);
}

const shellCases = [
  ['bash', 'command'], ['shell', 'command'], ['monitor', 'command'], ['bash_input', 'chars'],
].flatMap(([tool, field]) => [
  [`${tool}.${field} 碰核准目錄：擋下`, () => {
    const { repo, home } = mkRepo('main');
    assertDeny(hook(payload(repo, tool, { [field]: `cat ${APPROVALS}\n` }), home), '核准目錄');
  }],
  [`${tool}.${field} 一般指令：放行`, () => {
    const { repo, home } = mkRepo();
    assert.strictEqual(hook(payload(repo, tool, { [field]: 'git status\n' }), home), null);
  }],
]);

const fileCases = [
  ['write_file', { content: 'x' }],
  ['edit_file（find／replace）', { find: 'a', replace: 'b' }],
  ['edit_file（edits[]）', { edits: [{ find: 'a', replace: 'b' }] }],
].flatMap(([label, rest]) => {
  const tool = label.split('（')[0];
  return [
    [`${label} 計畫未核准、相對路徑：擋下`, () => {
      const { repo, home } = mkRepo();
      assertDeny(hook(payload(repo, tool, { path: 'src/a.ts', ...rest }), home), 'E-999 計畫未核准');
    }],
    [`${label} 計畫未核准、絕對路徑：擋下`, () => {
      const { repo, home } = mkRepo();
      assertDeny(hook(payload(repo, tool, { path: path.join(repo, 'src/a.ts'), ...rest }), home), 'E-999 計畫未核准');
    }],
    [`${label} 寫 docs/superpowers/：放行`, () => {
      const { repo, home } = mkRepo();
      assert.strictEqual(hook(payload(repo, tool, { path: 'docs/superpowers/n.md', ...rest }), home), null);
    }],
    [`${label} 寫核准目錄：擋下`, () => {
      const { repo, home } = mkRepo('main');
      assertDeny(hook(payload(repo, tool, { path: APPROVALS, ...rest }), home), '核准目錄');
    }],
  ];
});

const cases = [
  ...shellCases,
  ...fileCases,
  ['write_file 在 Guard 不管的分支：放行', () => {
    const { repo, home } = mkRepo('main');
    assert.strictEqual(hook(payload(repo, 'write_file', { path: 'src/a.ts', content: 'x' }), home), null);
  }],
  ['沒有對照的工具（read_file）：放行', () => {
    const { repo, home } = mkRepo();
    assert.strictEqual(hook(payload(repo, 'read_file', { path: 'src/a.ts' }), home), null);
  }],
  ['工具名稱剛好是 Object 內建屬性：放行，不當成對照', () => {
    assert.strictEqual(muse.translate('constructor', {}), null);
    assert.strictEqual(muse.translate('toString', {}), null);
  }],
  ['translate 轉出 Guard 認得的工具名稱與欄位', () => {
    assert.deepStrictEqual(muse.translate('bash', { command: 'a' }), { tool_name: 'Bash', tool_input: { command: 'a' } });
    assert.deepStrictEqual(muse.translate('shell', { command: 'a' }), { tool_name: 'Bash', tool_input: { command: 'a' } });
    assert.deepStrictEqual(muse.translate('monitor', { command: 'a' }), { tool_name: 'Bash', tool_input: { command: 'a' } });
    assert.deepStrictEqual(muse.translate('bash_input', { chars: 'a' }), { tool_name: 'Bash', tool_input: { command: 'a' } });
    assert.deepStrictEqual(muse.translate('write_file', { path: 'p' }), { tool_name: 'Write', tool_input: { file_path: 'p' } });
    assert.deepStrictEqual(muse.translate('edit_file', { path: 'p' }), { tool_name: 'Edit', tool_input: { file_path: 'p' } });
  }],
  ['deny 一定帶理由：Guard 沒給理由時補上（Muse 會放行沒有理由的 deny）', () => {
    for (const reason of [undefined, '', '  ']) {
      const out = muse.respond(payload('/r', 'bash', { command: 'x' }), { decide: () => ({ decision: 'deny', reason }) });
      assertDeny(out, 'Guard');
    }
  }],
  ['SessionStart：摘要包成 JSON 的 additionalContext', () => {
    const { repo, home } = mkRepo();
    const out = hook({ hook_event_name: 'SessionStart', source: 'startup', session_id: 's', cwd: repo }, home);
    assert.strictEqual(out.hookSpecificOutput.hookEventName, 'SessionStart');
    assert.ok(out.hookSpecificOutput.additionalContext.includes('ticket=E-998 phase=impl plan=E-999 核准=未核准'));
  }],
  ['SessionStart：沒有狀態可報時不輸出', () => {
    const { repo, home } = mkRepo('main');
    assert.strictEqual(hook({ hook_event_name: 'SessionStart', source: 'startup', cwd: repo }, home), null);
  }],
  ['壞掉的輸入：不輸出、exit 0（等同放行）', () => {
    const { repo, home } = mkRepo();
    for (const input of ['', '{bad', 'null', '[]', '"x"', '{}', { ...payload(repo, 'write_file'), tool_input: null }, payload(repo, 'bash', { command: 5 })]) {
      assert.strictEqual(hook(input, home), null, JSON.stringify(input));
    }
  }],
  ['YAML：與來源同步', () => {
    const r = childProcess.spawnSync(process.execPath, [path.join(__dirname, 'make-hooks-yaml.cjs'), '--check'], { encoding: 'utf8' });
    assert.strictEqual(r.status, 0, r.stderr);
    assert.ok(r.stdout.includes('scripts/elf-guard-muse.hooks.yaml'), r.stdout);
  }],
  ['YAML：Muse 版只綁 muse，matcher 涵蓋每個有對照的工具', () => {
    const yaml = fs.readFileSync(path.join(__dirname, 'elf-guard-muse.hooks.yaml'), 'utf8');
    assert.deepStrictEqual(yaml.match(/^ {2}\w+:$/gm), ['  muse:']);
    const matcher = /- matcher: "([^"]+)"/.exec(yaml)[1].split('|');
    // Write、Edit、Bash 是 Muse 對 write_file、edit_file、bash 的別名（1.5.5 實測）；其餘用原名。
    const alias = { Write: 'write_file', Edit: 'edit_file', Bash: 'bash' };
    assert.deepStrictEqual(matcher.map((m) => alias[m] || m).sort(), Object.keys(muse.TOOLS).sort());
  }],
  ['YAML：一般的 elf-guard 只綁 claude，沒有任何 Muse 內容', () => {
    const yaml = fs.readFileSync(path.join(__dirname, 'elf-guard.hooks.yaml'), 'utf8');
    assert.deepStrictEqual(yaml.match(/^ {2}\w+:$/gm), ['  claude:']);
    assert.ok(!/muse/i.test(yaml));
  }],
];

let failed = 0;
for (const [name, fn] of cases) {
  try {
    fn();
    console.log(`PASS ${name}`);
  } catch (err) {
    failed += 1;
    console.log(`FAIL ${name}\n  ${String(err && err.message).split('\n').join('\n  ')}`);
  }
}

for (const dir of tmpRoots) {
  fs.rmSync(dir, { recursive: true, force: true });
}

console.log(`${cases.length - failed}/${cases.length} passed`);
process.exit(failed === 0 ? 0 : 1);
