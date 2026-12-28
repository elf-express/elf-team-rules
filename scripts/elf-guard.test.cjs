'use strict';
// elf-guard.cjs 的測試：每個案例用暫存目錄組出假 repo 與核准目錄，不依賴任何外部狀態。

const assert = require('node:assert');
const childProcess = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const guard = require('./elf-guard.cjs');
const sessionStart = require('./elf-sessionstart.cjs');
const approval = require('./elf-approval.cjs');

const tmpRoots = [];

// 建立暫存根目錄，測試結束時統一清除。
function mkTmp() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'elf-guard-'));
  tmpRoots.push(dir);
  return dir;
}

function writeFile(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

// 建立假 repo。branch 為 null 時 HEAD 寫裸 SHA；worktree 為 true 時 .git 是指向另一個目錄的檔案。
function mkRepo({ branch = 'e-377', worktree = false, stateFile = 'E-367.yaml', state = null } = {}) {
  const tmp = mkTmp();
  const repo = path.join(tmp, 'repo');
  const approvalsDir = path.join(tmp, 'approvals');
  fs.mkdirSync(repo, { recursive: true });
  fs.mkdirSync(approvalsDir, { recursive: true });
  const head = branch ? `ref: refs/heads/${branch}\n` : '0123456789abcdef0123456789abcdef01234567\n';
  if (worktree) {
    const gitdir = path.join(tmp, 'gitdir');
    writeFile(path.join(gitdir, 'HEAD'), head);
    writeFile(path.join(repo, '.git'), `gitdir: ${gitdir.replace(/\\/g, '/')}\n`);
  } else {
    writeFile(path.join(repo, '.git', 'HEAD'), head);
  }
  if (state !== null) {
    writeFile(path.join(repo, 'docs', 'superpowers', 'state', stateFile), state);
  }
  return { repo, approvalsDir };
}

const STATE_E377 = 'ticket: E-367\nphase: plan\nplan: E-377\n';
// 核准憑證（E-399，九個必要欄位）；overrides 的值為 null 時省略該欄；create 產生的新憑證另寫 plan_hash_version。
function credentialText(plan, spec, overrides = {}) {
  const values = {
    ticket: plan,
    plan,
    spec,
    approver_id: guard.APPROVER_ID,
    linear_comment_id: '1a2b3c',
    comment_created_at: '2026-10-21T02:00:00.000Z',
    approved_at: '2026-10-21',
    auditor: 'Codex',
    plan_hash: approval.hashDescription('# ' + plan),
    ...overrides,
  };
  return Object.entries(values)
    .filter(([, v]) => v !== null)
    .map(([k, v]) => `${k}: ${v}\n`)
    .join('');
}
// 把 create 寫出的新憑證改回沒有 plan_hash_version 的舊九欄位格式，並換成指定的舊雜湊。
function overwriteWithLegacyHash(file, oldHash) {
  const text = fs.readFileSync(file, 'utf8')
    .replace(/^plan_hash_version: .*\n/m, '')
    .replace(/sha256:[0-9a-f]{64}/, oldHash);
  fs.writeFileSync(file, text);
}
// 舊 E-377 四欄位核准檔，新版 Guard 一律視為未核准。
const OLD_APPROVAL = 'ticket: E-377\napproved_at: 2026-10-21T10:00:00+08:00\nauditor: Eddie\nlinear_comment_id: 1a2b3c\n';
const APPROVAL_FULL = credentialText('E-377', 'E-367');
// 團隊流程（elf-linear-superspec 步驟 2）：狀態檔用 Spec 編號，分支用 Plan 編號。
const STATE_E372 = 'ticket: E-369\nphase: plan\nplan: E-372\n';
const APPROVAL_E372 = credentialText('E-372', 'E-369', { linear_comment_id: '4d5e6f', auditor: 'Fable 5.1' });

function write(repo, ...segments) {
  return { tool_name: 'Write', tool_input: { file_path: path.join(repo, ...segments) } };
}

function run(payload, approvalsDir) {
  return guard.decide(payload, { approvalsDir });
}

const OTHER_ID = '00000000-0000-0000-0000-000000000000';

// 組一則留言；createdAt 以分鐘偏移產生，方便排序案例。
function comment(id, body, minute, authorId = guard.APPROVER_ID) {
  const createdAt = new Date(Date.UTC(2026, 9, 25, 0, minute)).toISOString();
  return { id, body, createdAt, author: { id: authorId } };
}

// Multica Gatekeeper agent id（APPROVER_IDS 第二個）。
const GATEKEEPER_ID = '2c8a076b-e4c0-4fc7-81b9-3ea21cd3ac82';
// Eddie 的 Multica 帳號 id（APPROVER_IDS 第三個，E-56）。
const EDDIE_MULTICA_ID = 'a02b935e-1138-4e81-861f-377086a05478';

// 組一則 Multica CLI 形狀的留言（multica issue comment list --output json 的欄位名）。
function multicaComment(id, content, minute, authorId = GATEKEEPER_ID) {
  const created_at = new Date(Date.UTC(2026, 9, 28, 0, minute)).toISOString().replace('.000Z', 'Z');
  return { id, content, created_at, author_id: authorId, author_type: 'agent', parent_id: null };
}

const APPROVE_V1 = '計畫已核准（2026-10-25，審計員：Codex）';
// Multica 上 Gatekeeper 的實際核准留言開頭（E-4）。
const MULTICA_APPROVE_V4 = '計畫已核准 v4（2026-10-28，審計員：OpenAI Codex）。\n\n**Approved — E-4 revision 31（詳細 Plan v4）**';
const PLAN_DESC = '# [Plan] E-399\n\n- [ ] 步驟 1.1：寫測試\n- [ ] 步驟 1.2：跑測試\n';

// 建立器的輸入：形狀同 Linear MCP 的 get_issue／list_comments。
function planInput(overrides = {}) {
  return { plan: 'E-399', spec: 'E-397', description: PLAN_DESC, comments: [comment('c1', APPROVE_V1, 1)], ...overrides };
}

// 建立獨立的暫存根目錄與其中的 approvals 目錄。
function mkApprovalsDir() {
  const dir = path.join(mkTmp(), 'approvals');
  fs.mkdirSync(dir);
  return dir;
}

// 往上找不到 .git 的位置，供「repo 外」案例使用。
function findDirWithoutGit() {
  const hasGitAbove = (start) => {
    let dir = start;
    for (;;) {
      if (fs.existsSync(path.join(dir, '.git'))) return true;
      const parent = path.dirname(dir);
      if (parent === dir) return false;
      dir = parent;
    }
  };
  const candidates = [os.tmpdir(), path.parse(os.tmpdir()).root];
  for (const dir of candidates) {
    if (!hasGitAbove(dir)) return dir;
  }
  throw new Error('找不到往上沒有 .git 的位置，無法執行案例 1.3');
}

const cases = [
  ['1.1 Bash 寫入 approvals 路徑 -> deny', () => {
    const { approvalsDir } = mkRepo();
    const d = run({ tool_name: 'Bash', tool_input: { command: 'echo x > ~/.claude/superpowers/approvals/E-377.yaml' } }, approvalsDir);
    assert.strictEqual(d.decision, 'deny');
    assert.ok(d.reason && d.reason.length > 0);
  }],
  ['1.2 Bash 含 superpowers\\approvals（反斜線）-> deny', () => {
    const { approvalsDir } = mkRepo();
    const d = run({ tool_name: 'Bash', tool_input: { command: 'type nul > C:\\Users\\a\\.claude\\Superpowers\\Approvals\\E-377.yaml' } }, approvalsDir);
    assert.strictEqual(d.decision, 'deny');
  }],
  ['1.3 Write 到 repo 外 -> allow', () => {
    const { approvalsDir } = mkRepo({ state: STATE_E377 });
    const outside = path.join(findDirWithoutGit(), 'elf-guard-no-such-dir', 'x.cjs');
    assert.strictEqual(run({ tool_name: 'Write', tool_input: { file_path: outside } }, approvalsDir).decision, 'allow');
  }],
  ['1.4 branch main 寫實作檔 -> allow', () => {
    const { repo, approvalsDir } = mkRepo({ branch: 'main', state: STATE_E377 });
    assert.strictEqual(run(write(repo, 'scripts', 'x.cjs'), approvalsDir).decision, 'allow');
  }],
  ['1.5 branch e-377 沒有狀態檔 -> allow', () => {
    const { repo, approvalsDir } = mkRepo();
    assert.strictEqual(run(write(repo, 'scripts', 'x.cjs'), approvalsDir).decision, 'allow');
  }],
  ['1.6 核准檔 auditor 空白 -> deny', () => {
    const { repo, approvalsDir } = mkRepo({ state: STATE_E377 });
    writeFile(path.join(approvalsDir, 'E-377.yaml'), credentialText('E-377', 'E-367', { auditor: '' }));
    const d = run(write(repo, 'scripts', 'x.cjs'), approvalsDir);
    assert.strictEqual(d.decision, 'deny');
    assert.match(d.reason, /E-377/);
    assert.match(d.reason, /計畫未核准/);
  }],
  ['1.7 worktree 未核准寫實作檔 -> deny', () => {
    const { repo, approvalsDir } = mkRepo({ worktree: true, state: STATE_E377 });
    assert.strictEqual(guard.readBranch(guard.findGitRoot(repo)), 'e-377');
    assert.strictEqual(run(write(repo, 'scripts', 'x.cjs'), approvalsDir).decision, 'deny');
  }],
  ['1.8 worktree 核准檔齊全 -> allow', () => {
    const { repo, approvalsDir } = mkRepo({ worktree: true, state: STATE_E377 });
    writeFile(path.join(approvalsDir, 'E-377.yaml'), APPROVAL_FULL);
    assert.strictEqual(run(write(repo, 'scripts', 'x.cjs'), approvalsDir).decision, 'allow');
  }],
  ['1.9 worktree 未核准寫 docs\\superpowers\\plans\\p.md（反斜線）-> allow', () => {
    const { repo, approvalsDir } = mkRepo({ worktree: true, state: STATE_E377 });
    const file = `${repo}\\docs\\superpowers\\plans\\p.md`;
    assert.strictEqual(run({ tool_name: 'Write', tool_input: { file_path: file } }, approvalsDir).decision, 'allow');
  }],
  ['1.10 worktree 未核准 NotebookEdit 實作檔 -> deny', () => {
    const { repo, approvalsDir } = mkRepo({ worktree: true, state: STATE_E377 });
    const payload = { tool_name: 'NotebookEdit', tool_input: { notebook_path: path.join(repo, 'src', 'a.ipynb') } };
    assert.strictEqual(run(payload, approvalsDir).decision, 'deny');
  }],
  ['1.11 狀態檔與核准檔 CRLF + BOM -> allow', () => {
    const crlf = (text) => '\uFEFF' + text.replace(/\n/g, '\r\n');
    const { repo, approvalsDir } = mkRepo({ state: crlf(STATE_E377) });
    // 沒有核准檔時必須 deny，證明 CRLF + BOM 的狀態檔確實解析成功。
    assert.strictEqual(run(write(repo, 'scripts', 'x.cjs'), approvalsDir).decision, 'deny');
    writeFile(path.join(approvalsDir, 'E-377.yaml'), crlf(APPROVAL_FULL));
    assert.strictEqual(run(write(repo, 'scripts', 'x.cjs'), approvalsDir).decision, 'allow');
  }],
  ['1.12 狀態檔解析不出 ticket/plan -> allow（fail-open）', () => {
    const { repo, approvalsDir } = mkRepo({ branch: 'e-367', state: 'this is not yaml\n{{{\n' });
    assert.strictEqual(guard.findState(guard.findGitRoot(repo), 367), 'invalid');
    assert.strictEqual(run(write(repo, 'scripts', 'x.cjs'), approvalsDir).decision, 'allow');
  }],
  ['1.13 detached HEAD -> allow', () => {
    const { repo, approvalsDir } = mkRepo({ branch: null, state: STATE_E377 });
    assert.strictEqual(guard.readBranch(guard.findGitRoot(repo)), null);
    assert.strictEqual(run(write(repo, 'scripts', 'x.cjs'), approvalsDir).decision, 'allow');
  }],
  ['1.14 branch e-377、狀態檔 plan 是 E-999 -> allow', () => {
    const { repo, approvalsDir } = mkRepo({ state: 'ticket: E-367\nphase: plan\nplan: E-999\n' });
    assert.strictEqual(guard.findState(guard.findGitRoot(repo), 377), 'missing');
    assert.strictEqual(run(write(repo, 'scripts', 'x.cjs'), approvalsDir).decision, 'allow');
  }],
  ['1.15 branch e-367 Spec 分支、plan 空白 -> deny', () => {
    const { repo, approvalsDir } = mkRepo({ branch: 'e-367', state: 'ticket: E-367\nphase: spec\nplan:\n' });
    const d = run(write(repo, 'scripts', 'x.cjs'), approvalsDir);
    assert.strictEqual(d.decision, 'deny');
    assert.match(d.reason, /E-367/);
  }],
  ['1.16 PowerShell 寫入 approvals 路徑 -> deny', () => {
    const { approvalsDir } = mkRepo();
    const command = 'Set-Content $HOME\\.claude\\superpowers\\approvals\\E-377.yaml x';
    assert.strictEqual(run({ tool_name: 'PowerShell', tool_input: { command } }, approvalsDir).decision, 'deny');
  }],
  ['1.17 Write 核准目錄下的檔案 -> deny', () => {
    const { approvalsDir } = mkRepo();
    const file = path.join(os.homedir(), '.claude', 'superpowers', 'approvals', 'E-377.yaml').replace(/\\/g, '/');
    const d = run({ tool_name: 'Write', tool_input: { file_path: file } }, approvalsDir);
    assert.strictEqual(d.decision, 'deny');
    assert.ok(d.reason && d.reason.length > 0);
  }],
  ['1.18 Edit 核准目錄下的檔案（反斜線）-> deny', () => {
    const { approvalsDir } = mkRepo();
    const file = path.join(os.homedir(), '.claude', 'superpowers', 'approvals', 'E-377.yaml').replace(/\//g, '\\');
    assert.strictEqual(run({ tool_name: 'Edit', tool_input: { file_path: file } }, approvalsDir).decision, 'deny');
  }],
  ['1.19 Write 路徑含 ./approvals（未正規化）-> deny', () => {
    const { approvalsDir } = mkRepo();
    const file = path.join(os.homedir(), '.claude', 'superpowers').replace(/\\/g, '/') + '/./approvals/E-377.yaml';
    const d = run({ tool_name: 'Write', tool_input: { file_path: file } }, approvalsDir);
    assert.strictEqual(d.decision, 'deny');
    assert.ok(d.reason && d.reason.length > 0);
  }],
  ['1.20 Write 路徑含 superpowers//approvals（重複斜線）-> deny', () => {
    const { approvalsDir } = mkRepo();
    const file = path.join(os.homedir(), '.claude', 'superpowers').replace(/\\/g, '/') + '//approvals/E-377.yaml';
    assert.strictEqual(run({ tool_name: 'Write', tool_input: { file_path: file } }, approvalsDir).decision, 'deny');
  }],
  ['1.21 團隊分支 feat/e-372-superpowers-v7 未核准寫實作檔 -> deny；寫 docs/superpowers -> allow；核准檔齊全 -> allow', () => {
    const { repo, approvalsDir } = mkRepo({ branch: 'feat/e-372-superpowers-v7', stateFile: 'E-369.yaml', state: STATE_E372 });
    const d = run(write(repo, 'scripts', 'x.cjs'), approvalsDir);
    assert.strictEqual(d.decision, 'deny');
    assert.match(d.reason, /E-372/);
    assert.strictEqual(run(write(repo, 'docs', 'superpowers', 'plans', 'p.md'), approvalsDir).decision, 'allow');
    writeFile(path.join(approvalsDir, 'E-372.yaml'), APPROVAL_E372);
    assert.strictEqual(run(write(repo, 'scripts', 'x.cjs'), approvalsDir).decision, 'allow');
  }],
  ['1.22 單一開發工作單分支 fix/e-361-powershell-home-guard、沒有對應的狀態檔 -> allow', () => {
    const { repo, approvalsDir } = mkRepo({ branch: 'fix/e-361-powershell-home-guard', state: STATE_E377 });
    assert.strictEqual(guard.findState(guard.findGitRoot(repo), 361), 'missing');
    assert.strictEqual(run(write(repo, 'scripts', 'x.cjs'), approvalsDir).decision, 'allow');
  }],
  ['1.23 branchTicket 認 e-<N> 與 <類型>/e-<N>-<短名>，其餘回 null', () => {
    const hits = [
      ['e-377', '377'],
      ['feat/e-32-fx-rate-sync', '32'],
      ['fix/e-361-powershell-home-guard', '361'],
      ['docs/e-12-guard-doc', '12'],
      ['chore/e-7-ci', '7'],
      ['test/e-8-guard-cases', '8'],
      ['hotfix/e-5-a', '5'],
    ];
    for (const [branch, n] of hits) assert.strictEqual(guard.branchTicket(branch), n, branch);
    const misses = [null, undefined, '', 'main', 'release', 'dev', 'feature/e-1-x', 'e-1-x', 'feat/e-1', 'feat/e-1-', 'feat/e-1--x',
      'feat/e-1-X', 'Feat/e-1-x', 'feat/E-1-x', 'feat/e-x-y', 'refs/heads/feat/e-1-x', 'pr/e-1-x', 'feat/e-1-x/y'];
    for (const branch of misses) assert.strictEqual(guard.branchTicket(branch), null, String(branch));
  }],
  ['1.24 worktree（.git 是指標檔）加團隊分支 feat/e-372-superpowers-v7：未核准寫實作檔 -> deny；核准檔齊全 -> allow', () => {
    const { repo, approvalsDir } = mkRepo({ branch: 'feat/e-372-superpowers-v7', worktree: true, stateFile: 'E-369.yaml', state: STATE_E372 });
    assert.strictEqual(run(write(repo, 'scripts', 'x.cjs'), approvalsDir).decision, 'deny');
    writeFile(path.join(approvalsDir, 'E-372.yaml'), APPROVAL_E372);
    assert.strictEqual(run(write(repo, 'scripts', 'x.cjs'), approvalsDir).decision, 'allow');
  }],
  ['2.1 e-377 分支、未核准 -> 狀態摘要含 ticket、phase、未核准、狀態檔路徑', () => {
    const { repo, approvalsDir } = mkRepo({ state: STATE_E377 });
    const text = sessionStart.summarize(repo, { approvalsDir });
    assert.strictEqual(typeof text, 'string');
    assert.ok(text.includes('ticket=E-367'), text);
    assert.ok(text.includes('phase=plan'), text);
    assert.ok(text.includes('plan=E-377'), text);
    assert.ok(text.includes('未核准'), text);
    assert.ok(text.includes('state/E-367.yaml'), text);
    assert.ok(text.includes('docs/superpowers/state/E-367.yaml'), text);
    assert.ok(text.includes('讀 docs/superpowers/state/E-367.yaml 與 Linear 票。'), text);
    assert.ok(!text.includes(repo) && !text.includes(repo.replace(/\\/g, '/')), text);
  }],
  ['2.2 核准檔齊全 -> 狀態摘要含已核准', () => {
    const { repo, approvalsDir } = mkRepo({ state: STATE_E377 });
    writeFile(path.join(approvalsDir, 'E-377.yaml'), APPROVAL_FULL);
    const text = sessionStart.summarize(repo, { approvalsDir });
    assert.ok(text.includes('已核准'), text);
    assert.ok(!text.includes('未核准'), text);
  }],
  ['2.3 branch main -> null', () => {
    const { repo, approvalsDir } = mkRepo({ branch: 'main', state: STATE_E377 });
    assert.strictEqual(sessionStart.summarize(repo, { approvalsDir }), null);
  }],
  ['2.4 沒有狀態檔 -> null', () => {
    const { repo, approvalsDir } = mkRepo();
    assert.strictEqual(sessionStart.summarize(repo, { approvalsDir }), null);
  }],
  ['2.5 狀態檔無法解析、detached HEAD、repo 外 -> null', () => {
    const bad = mkRepo({ state: '# 空檔\n' });
    assert.strictEqual(sessionStart.summarize(bad.repo, { approvalsDir: bad.approvalsDir }), null);
    const detached = mkRepo({ branch: null, state: STATE_E377 });
    assert.strictEqual(sessionStart.summarize(detached.repo, { approvalsDir: detached.approvalsDir }), null);
    assert.strictEqual(sessionStart.summarize(path.join(findDirWithoutGit(), 'elf-guard-no-such-dir')), null);
  }],
  ['2.6 從子目錄與 worktree 的 .git 檔案也能摘要', () => {
    const { repo, approvalsDir } = mkRepo({ worktree: true, state: STATE_E377 });
    const sub = path.join(repo, 'docs', 'superpowers');
    const text = sessionStart.summarize(sub, { approvalsDir });
    assert.ok(text && text.includes('ticket=E-367'), String(text));
  }],
  ['2.7 CLI：stdin cwd 有狀態檔 -> 印出摘要並 exit 0；無狀態檔 -> 無輸出並 exit 0', () => {
    const script = path.join(__dirname, 'elf-sessionstart.cjs');
    const withState = mkRepo({ state: STATE_E377 });
    const r1 = childProcess.spawnSync(process.execPath, [script], { input: JSON.stringify({ cwd: withState.repo }), encoding: 'utf8' });
    assert.strictEqual(r1.status, 0);
    assert.ok(r1.stdout.includes('ticket=E-367') && r1.stdout.endsWith('\n'), r1.stdout);
    const noState = mkRepo();
    const r2 = childProcess.spawnSync(process.execPath, [script], { input: JSON.stringify({ cwd: noState.repo }), encoding: 'utf8' });
    assert.strictEqual(r2.status, 0);
    assert.strictEqual(r2.stdout, '');
    const r3 = childProcess.spawnSync(process.execPath, [script], { input: 'not json', encoding: 'utf8' });
    assert.strictEqual(r3.status, 0);
  }],
  ['2.8 團隊分支 feat/e-372-superpowers-v7 有狀態檔 -> 摘要含 ticket=E-369、plan=E-372', () => {
    const { repo, approvalsDir } = mkRepo({ branch: 'feat/e-372-superpowers-v7', stateFile: 'E-369.yaml', state: STATE_E372 });
    const text = sessionStart.summarize(repo, { approvalsDir });
    assert.strictEqual(typeof text, 'string');
    assert.ok(text.includes('ticket=E-369'), text);
    assert.ok(text.includes('plan=E-372'), text);
    assert.ok(text.includes('未核准'), text);
    assert.ok(text.includes('docs/superpowers/state/E-369.yaml'), text);
  }],
  ['3.1 CLI：deny 輸出 hookSpecificOutput JSON；allow 與亂碼 stdin 無輸出，皆 exit 0', () => {
    const script = path.join(__dirname, 'elf-guard.cjs');
    const spawn = (input) => childProcess.spawnSync(process.execPath, [script], { input, encoding: 'utf8' });
    const denied = spawn(JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'cat ~/.claude/superpowers/approvals/E-377.yaml' } }));
    assert.strictEqual(denied.status, 0);
    const out = JSON.parse(denied.stdout);
    assert.strictEqual(out.hookSpecificOutput.hookEventName, 'PreToolUse');
    assert.strictEqual(out.hookSpecificOutput.permissionDecision, 'deny');
    assert.strictEqual(typeof out.hookSpecificOutput.permissionDecisionReason, 'string');
    assert.ok(out.hookSpecificOutput.permissionDecisionReason.length > 0);
    assert.match(out.hookSpecificOutput.permissionDecisionReason, /核准憑證建立器/);
    const allowed = spawn(JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'ls' } }));
    assert.strictEqual(allowed.status, 0);
    assert.strictEqual(allowed.stdout, '');
    const garbage = spawn('not json');
    assert.strictEqual(garbage.status, 0);
    assert.strictEqual(garbage.stdout, '');
  }],
  ['4.1 CRLF、CR 與 LF 同雜湊', () => {
    const h = approval.hashDescription('a\nb');
    assert.strictEqual(approval.hashDescription('a\r\nb'), h);
    assert.strictEqual(approval.hashDescription('a\rb'), h);
  }],
  ['4.2 結尾 0、1、3 個換行同雜湊', () => {
    const h = approval.hashDescription('a\nb');
    assert.strictEqual(approval.hashDescription('a\nb\n'), h);
    assert.strictEqual(approval.hashDescription('a\nb\n\n\n'), h);
  }],
  ['4.3 行首 checkbox 勾選狀態不影響雜湊（含前導空白）', () => {
    for (const unchecked of ['- [ ] 步驟 1.1', '  - [ ] 步驟 1.1']) {
      const base = approval.hashDescription(`前文\n${unchecked}\n後文`);
      const checked = [unchecked.replace('[ ]', '[x]'), unchecked.replace('[ ]', '[X]')];
      for (const line of checked) assert.strictEqual(approval.hashDescription(`前文\n${line}\n後文`), base, line);
    }
  }],
  ['4.4 程式碼區塊內的 - [x] 改成 - [ ] 雜湊不同', () => {
    const a = approval.hashDescription('前文\n```\n- [x] 步驟 1.1\n```\n');
    const b = approval.hashDescription('前文\n```\n- [ ] 步驟 1.1\n```\n');
    assert.notStrictEqual(a, b);
  }],
  ['4.5 一般文字的 [x] 改成 [ ] 雜湊不同', () => {
    assert.notStrictEqual(approval.hashDescription('見 [x] 欄'), approval.hashDescription('見 [ ] 欄'));
  }],
  ['4.6 新增、刪除、改文字的 checkbox 雜湊不同', () => {
    const base = approval.hashDescription('- [ ] 步驟 1.1\n- [ ] 步驟 1.2\n');
    assert.notStrictEqual(approval.hashDescription('- [ ] 步驟 1.1\n- [ ] 步驟 1.2\n- [ ] 步驟 1.3\n'), base);
    assert.notStrictEqual(approval.hashDescription('- [ ] 步驟 1.1\n'), base);
    assert.notStrictEqual(approval.hashDescription('- [ ] 步驟 1.1\n- [ ] 步驟 1.2 改\n'), base);
  }],
  ['4.7 hashDescription 為 a\\n 的 SHA-256', () => {
    const h = approval.hashDescription('a');
    assert.strictEqual(h, 'sha256:' + crypto.createHash('sha256').update('a\n', 'utf8').digest('hex'));
    assert.match(h, /^sha256:[0-9a-f]{64}$/);
  }],
  ['4.8 issue 連結只看 id：href 編碼、slug、有無 href、屬性順序不影響雜湊', () => {
    const base = approval.hashDescription('見 <issue id="a" href="https://x/E-1/中文">E-1</issue> 說明\n');
    const variants = [
      '見 <issue id="a" href="https://x/E-1/%E4%B8%AD%E6%96%87">E-1</issue> 說明\n',
      '見 <issue id="a" href="https://x/E-1/other-slug">E-1</issue> 說明\n',
      '見 <issue id="a">E-1</issue> 說明\n',
      '見 <issue href="https://x/E-1/中文" id="a">E-1</issue> 說明\n',
    ];
    for (const text of variants) assert.strictEqual(approval.hashDescription(text), base, text);
  }],
  ['4.9 issue 連結的 id 或內文改了 -> 雜湊不同', () => {
    const base = approval.hashDescription('見 <issue id="a" href="https://x/E-1">E-1</issue>\n');
    assert.notStrictEqual(approval.hashDescription('見 <issue id="b" href="https://x/E-1">E-1</issue>\n'), base);
    assert.notStrictEqual(approval.hashDescription('見 <issue id="a" href="https://x/E-1">E-2</issue>\n'), base);
  }],
  ['4.10 Markdown 連結網址只差 percent-encoding -> 雜湊相同（Linear 勾選時會重新編碼中文網址）', () => {
    const base = approval.hashDescription('見 [E-1](https://x/issue/E-1/plan-中文-試行) 說明\n');
    const variants = [
      '見 [E-1](https://x/issue/E-1/plan-%E4%B8%AD%E6%96%87-%E8%A9%A6%E8%A1%8C) 說明\n',
      '見 [E-1](https://x/issue/E-1/plan-%e4%b8%ad%e6%96%87-%e8%a9%a6%e8%a1%8c) 說明\n',
      '見 [E-1](https://x/issue/E-1/plan-%E4%B8%AD%E6%96%87-試行) 說明\n',
    ];
    for (const text of variants) assert.strictEqual(approval.hashDescription(text), base, text);
    const angle = approval.hashDescription('見 [E-1](<https://x/issue/E-1/中文>)\n');
    assert.strictEqual(approval.hashDescription('見 [E-1](<https://x/issue/E-1/%E4%B8%AD%E6%96%87>)\n'), angle);
  }],
  ['4.11 Markdown 連結換了網址、文字，或編碼的是保留字元 -> 雜湊不同；壞掉的編碼原樣保留', () => {
    const base = approval.hashDescription('見 [E-1](https://x/issue/E-1/中文)\n');
    assert.notStrictEqual(approval.hashDescription('見 [E-1](https://x/issue/E-2/中文)\n'), base);
    assert.notStrictEqual(approval.hashDescription('見 [E-1](https://x/issue/E-1/other-slug)\n'), base);
    assert.notStrictEqual(approval.hashDescription('見 [E-2](https://x/issue/E-1/中文)\n'), base);
    assert.notStrictEqual(
      approval.hashDescription('見 [a](https://x/a%2Fb)\n'),
      approval.hashDescription('見 [a](https://x/a/b)\n'),
    );
    assert.strictEqual(
      approval.normalizeDescription('見 [a](https://x/%E4%B8%zz)\n'),
      '見 [a](https://x/%E4%B8%zz)\n',
    );
    assert.notStrictEqual(
      approval.hashDescription('說明 %E4%B8%AD%E6%96%87\n'),
      approval.hashDescription('說明 中文\n'),
    );
  }],
  ['4.12 Linear issue 自動連結與純文字 E-<n> 同雜湊（angle 網址、percent-encoding、slug 差異）', () => {
    const base = approval.hashDescription('步驟 1.2 依 E-544 完成\n');
    const variants = [
      '步驟 1.2 依 [E-544](https://linear.app/elf-express/issue/E-544/plan-slug) 完成\n',
      '步驟 1.2 依 [E-544](https://linear.app/elf-express/issue/E-544/plan-中文) 完成\n',
      '步驟 1.2 依 [E-544](https://linear.app/elf-express/issue/E-544/plan-%E4%B8%AD%E6%96%87) 完成\n',
      '步驟 1.2 依 [E-544](https://linear.app/elf-express/issue/E-544/plan-%e4%b8%ad%e6%96%87) 完成\n',
      '步驟 1.2 依 [E-544](<https://linear.app/elf-express/issue/E-544/plan-%E4%B8%AD%E6%96%87>) 完成\n',
      '步驟 1.2 依 [E-544](https://linear.app/elf-express/issue/E-544) 完成\n',
      '步驟 1.2 依 [E-544](https://linear.app/elf-express/issue/E-544/) 完成\n',
      '步驟 1.2 依 [E-544](https://linear.app/elf-express/issue/E-544/other-%E8%98%87%E9%A1%8C) 完成\n',
    ];
    for (const text of variants) assert.strictEqual(approval.hashDescription(text), base, text);
    assert.strictEqual(
      approval.normalizeDescription('見 [E-544](https://linear.app/elf-express/issue/E-544/x) 完\n'),
      '見 E-544 完\n',
    );
  }],
  ['4.13 非 elf-express 的 Linear 網址、非 Linear 網址、編號或連結文字不同 -> 不當成純文字 E-<n>', () => {
    const plain = approval.hashDescription('見 E-544\n');
    const others = [
      '見 [E-545](https://linear.app/elf-express/issue/E-545/slug)\n',
      '見 [E-544](https://linear.app/elf-express/issue/E-545/slug)\n',
      '見 [E-545](https://linear.app/elf-express/issue/E-544/slug)\n',
      '見 [E-544](https://linear.app/other-team/issue/E-544/slug)\n',
      '見 [E-544](https://example.com/issue/E-544/slug)\n',
      '見 [issue E-544](https://linear.app/elf-express/issue/E-544/slug)\n',
    ];
    for (const text of others) assert.notStrictEqual(approval.hashDescription(text), plain, text);
    // 非 issue 的 Markdown 連結仍照舊：只解網址 percent-encoding，換 slug 或文字仍不同。
    const nonIssue = '見 [E-544](https://x/issue/E-544/plan-中文)\n';
    assert.strictEqual(
      approval.hashDescription('見 [E-544](https://x/issue/E-544/plan-%E4%B8%AD%E6%96%87)\n'),
      approval.hashDescription(nonIssue),
    );
    assert.notStrictEqual(approval.hashDescription('見 [E-544](https://x/issue/E-544/other-slug)\n'), approval.hashDescription(nonIssue));
    assert.notStrictEqual(approval.hashDescription(nonIssue), plain);
  }],
  ['4.14 Linear issue 連結保留時，checkbox 勾選狀態仍被吸收', () => {
    const unchecked = '- [ ] 步驟 1.2：依 E-544 完成，另見 [E-545](https://linear.app/elf-express/issue/E-545/slug)\n';
    const checked = '- [x] 步驟 1.2：依 [E-544](https://linear.app/elf-express/issue/E-544/plan-%E4%B8%AD%E6%96%87) 完成，另見 [E-545](https://linear.app/elf-express/issue/E-545/other)\n';
    assert.strictEqual(approval.hashDescription(checked), approval.hashDescription(unchecked));
  }],
  ['4.15 Linear issue 連結只認 https 且不含 query／fragment；圖片與跳脫連結不正規化', () => {
    const plain = approval.hashDescription('見 E-544\n');
    const others = [
      '見 [E-544](http://linear.app/elf-express/issue/E-544/slug)\n',
      '見 [E-544](https://linear.app/elf-express/issue/E-544/slug#comment-1)\n',
      '見 [E-544](https://linear.app/elf-express/issue/E-544/slug?foo=1)\n',
    ];
    for (const text of others) assert.notStrictEqual(approval.hashDescription(text), plain, text);
    assert.ok(approval.normalizeDescription('見 [E-544](https://linear.app/elf-express/issue/E-544/slug#comment-1)\n').includes('#comment-1'));
    assert.ok(approval.normalizeDescription('見 [E-544](https://linear.app/elf-express/issue/E-544/slug?foo=1)\n').includes('?foo=1'));
    // 圖片語法與跳脫的連結文字都不是自動連結。
    assert.ok(approval.normalizeDescription('見 ![E-544](https://linear.app/elf-express/issue/E-544/slug)\n').includes('![E-544]'));
    assert.ok(approval.normalizeDescription('見 \\[E-544](https://linear.app/elf-express/issue/E-544/slug)\n').includes('\\[E-544]'));
    assert.notStrictEqual(
      approval.hashDescription('見 ![E-544](https://linear.app/elf-express/issue/E-544/slug)\n'),
      approval.hashDescription('見 !E-544\n'),
    );
    assert.notStrictEqual(
      approval.hashDescription('見 \\[E-544](https://linear.app/elf-express/issue/E-544/slug)\n'),
      approval.hashDescription('見 \\E-544\n'),
    );
    // dot-segment、percent-encoded dot-segment、編碼斜線與多段路徑都不能改掉連結目標。
    const traversal = [
      '見 [E-544](https://linear.app/elf-express/issue/E-544/../E-545/slug)\n',
      '見 [E-544](https://linear.app/elf-express/issue/E-544/%2e%2e/E-545/slug)\n',
      '見 [E-544](https://linear.app/elf-express/issue/E-544/..)\n',
      '見 [E-544](https://linear.app/elf-express/issue/E-544/slug%2F..%2FE-545)\n',
      '見 [E-544](https://linear.app/elf-express/issue/E-544/%252e%252e%252fE-545)\n',
      '見 [E-544](https://linear.app/elf-express/issue/E-544/%252e%252e)\n',
      '見 [E-544](https://linear.app/elf-express/issue/E-544/a/b)\n',
    ];
    for (const text of traversal) {
      assert.notStrictEqual(approval.hashDescription(text), plain, text);
      assert.ok(approval.normalizeDescription(text).includes('[E-544]('), text);
    }
  }],
  ['4.16 程式碼字面值（fenced／tilde fence／indented／inline／多行 inline）保留原樣：插入 Linear 連結或殼層字元會改變雜湊', () => {
    const link = '[E-544](https://linear.app/elf-express/issue/E-544/plan-slug)';
    const shellSlug = '[E-544](https://linear.app/elf-express/issue/E-544/`id`)';
    const contexts = [
      ['fenced（清單內）', '- [ ] 步驟 1：執行\n  ```bash\n  echo "E-544"\n  ```\n'],
      ['fenced（文件開頭）', '```bash\necho "E-544"\n```\n'],
      ['四個反引號 fence', '````\necho "E-544"\n````\n'],
      ['tilde fence', '- [ ] 步驟 1：\n~~~\necho "E-544"\n~~~\n'],
      ['indented code', '前文\n\n    echo "E-544"\n'],
      ['tab indented code', '前文\n\n\techo "E-544"\n'],
      ['indented code（清單內）', '- [ ] 步驟 1：\n\n      echo "E-544"\n'],
      ['tab 清單縮排的 indented code', '-\titem\n\n        echo "E-544"\n'],
      ['tab 有序清單縮排的 indented code', '1.\titem\n\n        echo "E-544"\n'],
      ['inline code', '執行 `echo "E-544"` 完成\n'],
      ['雙反引號 inline code', '執行 ``echo "E-544"`` 完成\n'],
      ['跨行 inline code', '執行 `echo\nE-544` 完成\n'],
      ['跨行 inline code（縮排續行）', '執行 `echo\n    E-544` 完成\n'],
      ['跨行 inline code（有序 2. 續行）', '執行 `echo\n2. E-544` 完成\n'],
      ['blockquote 惰性續行跨行 inline code（===）', '> 執行 `echo E-544\n===\n更多` 完成\n'],
      ['清單惰性續行跨行 inline code（===）', '- item `echo E-544\n===\n更多` 完成\n'],
      ['無效反引號 fence＋blockquote 惰性續行 inline code', '> ```foo`\nbar E-544 ```\n'],
      ['quoted list 惰性續行的 4 空格 # 行', '> - item `echo E-544\n    # 更多` 完成\n'],
      ['blockquote 惰性續行後的外層 fence', '> intro\n```\necho "E-544"\n```\n'],
      ['清單列的 inline code', '- [ ] 步驟 1：執行 `echo "E-544"` 完\n'],
      ['blockquote fenced code', '> ```bash\n> echo "E-544"\n> ```\n'],
      ['blockquote tilde fence', '> ~~~\n> echo "E-544"\n> ~~~\n'],
      ['blockquote indented code', '>     echo "E-544"\n'],
      ['blockquote tab 縮排的 indented code', '>\t  echo "E-544"\n'],
      ['blockquote 未引用的關閉 fence', '> ```\n> code\n```\necho "E-544"\n```\n'],
      ['blockquote tilde 未引用的關閉 fence', '> ~~~\n> code\n~~~\necho "E-544"\n~~~\n'],
      ['巢狀 blockquote 較淺的關閉 fence', '> > ```\n> > code\n> ```\n> echo "E-544"\n> ```\n'],
      ['清單 fence 縮排不足的關閉 fence', '- item\n  ```\n  code\n```\necho "E-544"\n```\n'],
      ['清單 fence 內空行', '- item\n  ```\n  code\n\n  echo "E-544"\n  ```\n'],
      ['空清單項目追蹤空白＋較深 fence 開啟', '-   \n    ```\n  echo "E-544"\n    ```\n'],
      ['段落後的整行 inline HTML 標籤屬性', 'paragraph\n<input value="E-544">\n'],
      ['無效 HTML 標籤屬性內含反引號開啟 code span', 'Text <span `prefix> E-544`\n'],
      ['HTML 區塊 div', '<div>\necho "E-544"\n</div>\n'],
      ['HTML 區塊 table', '<table><td>echo "E-544"</td></table>\n'],
      ['HTML 區塊 details', '<details>\necho "E-544"\n</details>\n'],
      ['HTML 完整標籤區塊', '<my-widget>\necho "E-544"\n</my-widget>\n'],
      ['HTML type 7 完整標籤區塊', '<span>\necho "E-544"\n'],
      ['HTML type 7 <issue> 完整標籤區塊', '<issue id="a">\n    echo "E-544"\n'],
      ['巢狀清單後的標題＋HTML type 7 區塊', '- outer\n  - inner\n    # Heading\n<span>\necho "E-544"\n'],
      ['HTML 註解', '前文 <!-- E-544 --> 完\n'],
      ['HTML 註解（--!>）', '前文 <!-- E-544 --!> 完\n'],
    ];
    for (const [name, base] of contexts) {
      for (const replacement of [link, shellSlug]) {
        const changed = base.replaceAll('E-544', replacement);
        assert.notStrictEqual(approval.hashDescription(changed), approval.hashDescription(base), `${name}：${replacement}`);
        assert.ok(approval.normalizeDescription(changed).includes('[E-544]('), `${name} 應逐字保留`);
      }
    }
    // 未成對的反引號不是 code span，散文中的 Linear 連結仍等價於純文字。
    const stray = '見 ` 與 [E-544](https://linear.app/elf-express/issue/E-544/slug)\n';
    assert.strictEqual(approval.hashDescription(stray), approval.hashDescription('見 ` 與 E-544\n'));
  }],
  ['4.17 程式碼內的 Markdown 連結網址 percent-encoding 不被解碼；散文連結仍視為相同', () => {
    const pairs = [
      ['fenced', '```\ncurl https://x/中文\n```\n', '```\ncurl https://x/%E4%B8%AD%E6%96%87\n```\n'],
      ['tilde fence', '~~~\n[c](https://x/中文)\n~~~\n', '~~~\n[c](https://x/%E4%B8%AD%E6%96%87)\n~~~\n'],
      ['indented code', '前文\n\n    [c](https://x/中文)\n', '前文\n\n    [c](https://x/%E4%B8%AD%E6%96%87)\n'],
      ['inline code', '執行 `[c](https://x/中文)` 完\n', '執行 `[c](https://x/%E4%B8%AD%E6%96%87)` 完\n'],
      ['inline HTML 標籤屬性', 'para\n<input value="[x](https://x/中文)">\n', 'para\n<input value="[x](https://x/%E4%B8%AD%E6%96%87)">\n'],
    ];
    for (const [name, plain, encoded] of pairs) {
      assert.notStrictEqual(approval.hashDescription(plain), approval.hashDescription(encoded), name);
      assert.ok(approval.normalizeDescription(encoded).includes('%E4%B8%AD%E6%96%87'), name);
    }
    assert.strictEqual(
      approval.hashDescription('見 [x](https://x/中文)\n'),
      approval.hashDescription('見 [x](https://x/%E4%B8%AD%E6%96%87)\n'),
    );
  }],
  ['4.18 Linear issue 連結的 slug 拒絕殼層與控制字元；真實中文／percent-encoding slug 仍接受', () => {
    const plain = approval.hashDescription('見 E-544\n');
    const dangerous = [
      '`id`', '$HOME', '$(id)', '${HOME}', ';id', '&id', '|id', '`',
      '%60id%60', '%24HOME', '%28id%29', '%3Bid', '%20', '%09', '%2F..%2F', '..',
      '%2560id%2560', '%2524HOME',
    ];
    for (const slug of dangerous) {
      const text = `見 [E-544](https://linear.app/elf-express/issue/E-544/${slug})\n`;
      assert.notStrictEqual(approval.hashDescription(text), plain, slug);
      assert.ok(approval.normalizeDescription(text).includes('[E-544]('), `不應正規化：${slug}`);
    }
    const valid = [
      'plan-中文',
      'plan-%E4%B8%AD%E6%96%87',
      'plan-%e4%b8%ad%e6%96%87',
      'plan-nginxwebui-vue-遷移-18匯出匯入操作日誌日誌列表sso-與共用yuan件',
      'plan-nginxwebui-vue-%E9%81%B7%E7%A7%BB-18%E5%8C%AF%E5%87%BA%E5%8C%AF%E5%85%A5-%E6%93%8D%E4%BD%9C%E6%97%A5%E8%AA%8C',
      'plan-v1.2_中文',
    ];
    for (const slug of valid) {
      const text = `見 [E-544](https://linear.app/elf-express/issue/E-544/${slug})\n`;
      assert.strictEqual(approval.hashDescription(text), plain, slug);
      assert.strictEqual(approval.normalizeDescription(text), '見 E-544\n', slug);
    }
  }],
  ['4.19 同一份描述：散文中的 Linear 連結等價仍成立，但同一連結放進 code 就改變雜湊', () => {
    const base = '見 E-544 說明\n\n```bash\necho "E-544"\n```\n';
    const proseLinked = '見 [E-544](https://linear.app/elf-express/issue/E-544/plan-%E4%B8%AD%E6%96%87) 說明\n\n```bash\necho "E-544"\n```\n';
    const codeLinked = '見 [E-544](https://linear.app/elf-express/issue/E-544/plan-%E4%B8%AD%E6%96%87) 說明\n\n```bash\necho "[E-544](https://linear.app/elf-express/issue/E-544/plan-slug)"\n```\n';
    assert.strictEqual(approval.hashDescription(proseLinked), approval.hashDescription(base));
    assert.notStrictEqual(approval.hashDescription(codeLinked), approval.hashDescription(base));
    // blockquote 的散文連結仍等價，但 blockquote 內的 code 原樣保留。
    const bqBase = '> 見 E-544 說明\n>\n> ```bash\n> echo "E-544"\n> ```\n';
    const bqProse = '> 見 [E-544](https://linear.app/elf-express/issue/E-544/plan-%E4%B8%AD%E6%96%87) 說明\n>\n> ```bash\n> echo "E-544"\n> ```\n';
    const bqCode = '> 見 [E-544](https://linear.app/elf-express/issue/E-544/plan-%E4%B8%AD%E6%96%87) 說明\n>\n> ```bash\n> echo "[E-544](https://linear.app/elf-express/issue/E-544/plan-slug)"\n> ```\n';
    assert.strictEqual(approval.hashDescription(bqProse), approval.hashDescription(bqBase));
    assert.notStrictEqual(approval.hashDescription(bqCode), approval.hashDescription(bqBase));
  }],
  ['4.20 關閉 fence 縮排超過 3 欄不算關閉；更深的 fence 行仍留在 code 內', () => {
    const base = '```markdown\n    ```\necho "E-544"\n```\n';
    const changed = '```markdown\n    ```\necho "[E-544](https://linear.app/elf-express/issue/E-544/plan-slug)"\n```\n';
    assert.notStrictEqual(approval.hashDescription(changed), approval.hashDescription(base));
    assert.ok(approval.normalizeDescription(changed).includes('[E-544]('));
  }],
  ['4.21 段落續行（縮排 4 欄、清單續行、非從 1 開始的有序清單）仍算散文，Linear 連結與網址編碼等價成立', () => {
    const variants = [
      ['第一行\n    E-544\n', '第一行\n    [E-544](https://linear.app/elf-express/issue/E-544/plan-%E4%B8%AD%E6%96%87)\n'],
      ['- [ ] 步驟\n      E-544\n', '- [ ] 步驟\n      [E-544](https://linear.app/elf-express/issue/E-544/plan-%E4%B8%AD%E6%96%87)\n'],
      ['第一行\n2. E-544\n', '第一行\n2. [E-544](https://linear.app/elf-express/issue/E-544/plan-%E4%B8%AD%E6%96%87)\n'],
      ['第一行\n    [x](https://x/中文)\n', '第一行\n    [x](https://x/%E4%B8%AD%E6%96%87)\n'],
      ['para\n<span>\n見 E-544\n', 'para\n<span>\n見 [E-544](https://linear.app/elf-express/issue/E-544/plan-%E4%B8%AD%E6%96%87)\n'],
    ];
    for (const [a, b] of variants) assert.strictEqual(approval.hashDescription(a), approval.hashDescription(b), b);
  }],
  ['4.22 Setext 標題後緊接的縮排 code 視為字面值，插入連結會改變雜湊；之後的散文連結仍等價', () => {
    for (const underline of ['===', '---']) {
      const base = `Heading\n${underline}\n    echo "E-544"\n`;
      const changed = `Heading\n${underline}\n    echo "[E-544](https://linear.app/elf-express/issue/E-544/plan-slug)"\n`;
      assert.notStrictEqual(approval.hashDescription(changed), approval.hashDescription(base), underline);
      assert.ok(approval.normalizeDescription(changed).includes('[E-544]('), underline);
      const prose = `Heading\n${underline}\n見 E-544\n`;
      const proseLinked = `Heading\n${underline}\n見 [E-544](https://linear.app/elf-express/issue/E-544/plan-%E4%B8%AD%E6%96%87)\n`;
      assert.strictEqual(approval.hashDescription(prose), approval.hashDescription(proseLinked), underline);
    }
  }],
  ['5.1 沒有留言 -> 不通過', () => {
    const r = approval.findApproval([]);
    assert.strictEqual(r.ok, false);
    assert.match(r.reason, /找不到有效的核准留言/);
  }],
  ['5.2 作者不是固定 user ID -> 不通過', () => {
    assert.strictEqual(approval.findApproval([comment('c1', APPROVE_V1, 1, OTHER_ID)]).ok, false);
  }],
  ['5.3 文字不符 -> 不通過', () => {
    // 只寫「計畫已核准」的簡寫由 6.15–6.17 處理（只有 Eddie 本人可以）。
    for (const body of ['計畫核准（2026-10-25，審計員：Codex）', '計畫已核准（2026/10/25，審計員：Codex）']) {
      assert.strictEqual(approval.findApproval([comment('c1', body, 1)]).ok, false, body);
    }
  }],
  ['5.4 有效核准留言 -> 通過並取出審計員、日期、版號', () => {
    const r = approval.findApproval([comment('c1', APPROVE_V1 + '\n\n附註', 1)]);
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.auditor, 'Codex');
    assert.strictEqual(r.approvedAt, '2026-10-25');
    assert.strictEqual(r.version, 1);
    assert.strictEqual(r.comment.id, 'c1');
  }],
  ['5.5 核准之後有核准撤回 -> 不通過', () => {
    const r = approval.findApproval([comment('c1', APPROVE_V1, 1), comment('c2', '核准撤回', 2)]);
    assert.strictEqual(r.ok, false);
    assert.match(r.reason, /核准撤回/);
  }],
  ['5.6 計畫已修改 v2 之後要有計畫已核准 v2', () => {
    const list = [comment('c1', APPROVE_V1, 1), comment('c2', '計畫已修改 v2（加一步）', 2), comment('c3', APPROVE_V1, 3)];
    assert.strictEqual(approval.findApproval(list).ok, false);
    list.push(comment('c4', '計畫已核准 v2（2026-10-26，審計員：Codex）', 4));
    const r = approval.findApproval(list);
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.comment.id, 'c4');
    assert.strictEqual(r.version, 2);
  }],
  ['5.7 依 createdAt 排序，不依陣列順序', () => {
    assert.strictEqual(approval.findApproval([comment('c2', '核准撤回', 2), comment('c1', APPROVE_V1, 1)]).ok, false);
  }],
  ['5.8 撤回之後再核准 -> 通過，取最後那則', () => {
    const r = approval.findApproval([comment('c1', APPROVE_V1, 1), comment('c2', '核准撤回', 2), comment('c3', APPROVE_V1, 3)]);
    assert.strictEqual(r.ok, true);
    assert.strictEqual(r.comment.id, 'c3');
  }],
  ['5.9 createdAt 時區寫法不同 -> 依實際時間排序', () => {
    const approve = { id: 'c1', body: APPROVE_V1, createdAt: '2026-10-25T10:00:00.000Z', author: { id: guard.APPROVER_ID } };
    const revoke = { id: 'c2', body: '核准撤回', createdAt: '2026-10-25T17:00:00+08:00', author: { id: guard.APPROVER_ID } };
    assert.strictEqual(approval.findApproval([approve, revoke]).ok, true);
  }],
  ['5.10 Multica CLI 形狀的留言（content／created_at／author_id）可解析，依 created_at 排序', () => {
    const r = approval.findApproval([multicaComment('m1', MULTICA_APPROVE_V4, 1)]);
    assert.strictEqual(r.ok, true, r.reason);
    assert.strictEqual(r.comment.id, 'm1');
    assert.strictEqual(r.comment.body, MULTICA_APPROVE_V4);
    assert.strictEqual(r.comment.createdAt, '2026-10-28T00:01:00Z');
    assert.strictEqual(r.comment.author.id, GATEKEEPER_ID);
    assert.strictEqual(r.auditor, 'OpenAI Codex');
    assert.strictEqual(r.approvedAt, '2026-10-28');
    assert.strictEqual(r.version, 4);
    // 修改與撤回留言同樣接受 Multica 形狀，且依 created_at 排序。
    assert.strictEqual(approval.findApproval([multicaComment('m2', '核准撤回', 2), multicaComment('m1', MULTICA_APPROVE_V4, 1)]).ok, false);
    const mixed = [comment('c1', '計畫已修改 v4（改 T2）', 1, OTHER_ID), multicaComment('m2', MULTICA_APPROVE_V4, 2)];
    assert.strictEqual(approval.findApproval(mixed).comment.id, 'm2');
    assert.strictEqual(approval.findApproval([multicaComment('m1', '計畫已核准 v3（2026-10-28，審計員：OpenAI Codex）', 1), ...mixed]).comment.id, 'm2');
  }],
  ['5.11 Multica 形狀的作者不在核准者名單 -> 不通過', () => {
    assert.strictEqual(approval.findApproval([multicaComment('m1', MULTICA_APPROVE_V4, 1, OTHER_ID)]).ok, false);
    assert.strictEqual(approval.findApproval([multicaComment('m1', MULTICA_APPROVE_V4, 1, '419a91a3-9735-4e17-bfd4-6851cc6c58d6')]).ok, false);
    // Linear 欄位優先：author.id 不在名單時，不回頭看 author_id。
    const both = { ...comment('c1', APPROVE_V1, 1, OTHER_ID), author_id: GATEKEEPER_ID };
    assert.strictEqual(approval.findApproval([both]).ok, false);
  }],
  ['6.12 Multica Gatekeeper 核准 -> 建立憑證，linear_comment_id 為 Multica 留言 id，Guard 放行', () => {
    const { repo, approvalsDir } = mkRepo({ branch: 'feat/e-4-input-components', stateFile: 'E-4.yaml', state: 'ticket: E-2\nphase: plan\nplan: E-4\n' });
    const target = write(repo, 'scripts', 'x.cjs');
    assert.strictEqual(run(target, approvalsDir).decision, 'deny');
    const comments = [
      multicaComment('m1', '**Returned for Revision — E-4 revision 5 退修，尚未核准。**', 1),
      multicaComment('m2', '計畫已改成 v2，送回審計。', 2, '419a91a3-9735-4e17-bfd4-6851cc6c58d6'),
      multicaComment('m3', MULTICA_APPROVE_V4, 3),
    ];
    const input = { plan: 'E-4', spec: 'E-2', description: PLAN_DESC, comments };
    const r = approval.createCredential(input, { plan: 'E-4', approvalsDir });
    assert.strictEqual(r.ok, true, r.reason);
    assert.deepStrictEqual(guard.readCredential(approvalsDir, 'E-4'), {
      ticket: 'E-4',
      plan: 'E-4',
      spec: 'E-2',
      approver_id: GATEKEEPER_ID,
      linear_comment_id: 'm3',
      comment_created_at: '2026-10-28T00:03:00Z',
      approved_at: '2026-10-28',
      auditor: 'OpenAI Codex',
      plan_hash: approval.hashDescription(PLAN_DESC),
      plan_hash_version: guard.PLAN_HASH_VERSION,
    });
    assert.strictEqual(run(target, approvalsDir).decision, 'allow');
    assert.strictEqual(approval.verifyCredential(input, { plan: 'E-4', approvalsDir }).ok, true);
    // Linear 形狀的留言由 Gatekeeper id 核准同樣有效。
    const linearDir = mkApprovalsDir();
    const r2 = approval.createCredential(planInput({ comments: [comment('c1', APPROVE_V1, 1, GATEKEEPER_ID)] }), { plan: 'E-399', approvalsDir: linearDir });
    assert.strictEqual(r2.ok, true, r2.reason);
    assert.strictEqual(guard.readCredential(linearDir, 'E-399').approver_id, GATEKEEPER_ID);
  }],
  ['6.14 Eddie 以 Multica 帳號核准 -> 建立憑證，approver_id 為該帳號，Guard 放行', () => {
    const { repo, approvalsDir } = mkRepo({ branch: 'feat/e-4-input-components', stateFile: 'E-4.yaml', state: 'ticket: E-2\nphase: plan\nplan: E-4\n' });
    const target = write(repo, 'scripts', 'x.cjs');
    assert.strictEqual(run(target, approvalsDir).decision, 'deny');
    const comments = [{ ...multicaComment('m1', APPROVE_V1, 1, EDDIE_MULTICA_ID), author_type: 'member' }];
    const input = { plan: 'E-4', spec: 'E-2', description: PLAN_DESC, comments };
    const r = approval.createCredential(input, { plan: 'E-4', approvalsDir });
    assert.strictEqual(r.ok, true, r.reason);
    assert.strictEqual(guard.readCredential(approvalsDir, 'E-4').approver_id, EDDIE_MULTICA_ID);
    assert.strictEqual(run(target, approvalsDir).decision, 'allow');
  }],
  ['6.15 Eddie 只寫「計畫已核准」-> 日期取留言台北時間、審計員記 Eddie', () => {
    const comments = [{ ...multicaComment('m1', '計畫已核准', 1, EDDIE_MULTICA_ID), created_at: '2026-11-03T17:30:00Z' }];
    const r = approval.findApproval(comments);
    assert.strictEqual(r.ok, true, r.reason);
    assert.strictEqual(r.approvedAt, '2026-11-04');
    assert.strictEqual(r.auditor, 'Eddie');
    assert.strictEqual(r.version, 1);
  }],
  ['6.16 簡寫核准只認 Eddie；Gatekeeper 簡寫不算；帶附註也不算', () => {
    assert.strictEqual(approval.findApproval([multicaComment('m1', '計畫已核准', 1, GATEKEEPER_ID)]).ok, false);
    assert.strictEqual(approval.findApproval([multicaComment('m1', '計畫已核准，但先別動', 1, EDDIE_MULTICA_ID)]).ok, false);
    assert.strictEqual(approval.findApproval([comment('c1', '計畫已核准。', 1)]).ok, true);
  }],
  ['6.17 計畫已修改 v2 之後，舊的簡寫核准失效，「計畫已核准 v2」才算', () => {
    const old = multicaComment('m1', '計畫已核准', 1, EDDIE_MULTICA_ID);
    const mod = multicaComment('m2', '計畫已修改 v2（併入前端）', 2, OTHER_ID);
    assert.strictEqual(approval.findApproval([old, mod]).ok, false);
    const r = approval.findApproval([old, mod, multicaComment('m3', '計畫已核准 v2', 3, EDDIE_MULTICA_ID)]);
    assert.strictEqual(r.ok, true, r.reason);
    assert.strictEqual(r.version, 2);
  }],
  ['6.18 簡寫核准可帶一行「執行方式：…」；不帶版號時核准目前最新版', () => {
    const withMode = '計畫已核准\n執行方式：多代理執行（Subagent-driven）';
    assert.strictEqual(approval.findApproval([multicaComment('m1', withMode, 1, EDDIE_MULTICA_ID)]).ok, true);
    assert.strictEqual(approval.findApproval([multicaComment('m1', '計畫已核准\n執行方式：x\n再一行', 1, EDDIE_MULTICA_ID)]).ok, false);
    const mod = multicaComment('m2', '計畫已修改 v2（併入前端）', 2, OTHER_ID);
    const r = approval.findApproval([mod, multicaComment('m3', withMode, 3, EDDIE_MULTICA_ID)]);
    assert.strictEqual(r.ok, true, r.reason);
    assert.strictEqual(r.version, 2);
    // 寫了舊版號的簡寫仍然不算。
    assert.strictEqual(approval.findApproval([mod, multicaComment('m3', '計畫已核准 v1', 3, EDDIE_MULTICA_ID)]).ok, false);
  }],
  ['6.19 Eddie 的留言含一行「決議：核准執行」-> 核准當下最新版；只有 Eddie 算；「決議：再議討論」不算', () => {
    const body = '看過了，照這版做。\n\n決議：核准執行\n執行：多代理執行';
    const mod = multicaComment('m1', '計畫已修改 v3（加決議下拉）', 1, OTHER_ID);
    const r = approval.findApproval([mod, multicaComment('m2', body, 2, EDDIE_MULTICA_ID)]);
    assert.strictEqual(r.ok, true, r.reason);
    assert.strictEqual(r.version, 3);
    assert.strictEqual(r.auditor, 'Eddie');
    assert.strictEqual(approval.findApproval([multicaComment('m2', body, 2, GATEKEEPER_ID)]).ok, false);
    assert.strictEqual(approval.findApproval([multicaComment('m2', '決議：再議討論', 2, EDDIE_MULTICA_ID)]).ok, false);
    assert.strictEqual(approval.findApproval([multicaComment('m2', '我還沒決議：核准執行', 2, EDDIE_MULTICA_ID)]).ok, false);
  }],
  ['6.13 Multica 形狀但 author_id 不在名單 -> 拒絕、不寫檔；憑證 approver_id 為其他 agent -> Guard 擋', () => {
    const { repo, approvalsDir } = mkRepo({ branch: 'feat/e-4-input-components', stateFile: 'E-4.yaml', state: 'ticket: E-2\nphase: plan\nplan: E-4\n' });
    const target = write(repo, 'scripts', 'x.cjs');
    const input = { plan: 'E-4', spec: 'E-2', description: PLAN_DESC, comments: [multicaComment('m3', MULTICA_APPROVE_V4, 3, OTHER_ID)] };
    const r = approval.createCredential(input, { plan: 'E-4', approvalsDir });
    assert.strictEqual(r.ok, false);
    assert.match(r.reason, /找不到有效的核准留言/);
    assert.deepStrictEqual(fs.readdirSync(approvalsDir), []);
    // Multica 形狀缺 created_at 或 author_id 也拒絕。
    const { created_at, ...noTime } = multicaComment('m3', MULTICA_APPROVE_V4, 3);
    const { author_id, ...noAuthor } = multicaComment('m3', MULTICA_APPROVE_V4, 3);
    for (const c of [noTime, noAuthor]) {
      const bad = approval.createCredential({ ...input, comments: [c] }, { plan: 'E-4', approvalsDir });
      assert.strictEqual(bad.ok, false);
      assert.match(bad.reason, /留言欄位不完整/);
    }
    assert.deepStrictEqual(fs.readdirSync(approvalsDir), []);
    writeFile(path.join(approvalsDir, 'E-4.yaml'), credentialText('E-4', 'E-2', { approver_id: OTHER_ID }));
    assert.strictEqual(run(target, approvalsDir).decision, 'deny');
    writeFile(path.join(approvalsDir, 'E-4.yaml'), credentialText('E-4', 'E-2', { approver_id: GATEKEEPER_ID }));
    assert.strictEqual(run(target, approvalsDir).decision, 'allow');
  }],
  ['6.11 留言缺 createdAt、時間無法解析或缺 id／author -> 拒絕，不寫檔', () => {
    const dir = mkApprovalsDir();
    const { createdAt, ...noTime } = comment('c1', APPROVE_V1, 1);
    const bad = [
      [noTime, comment('c2', '核准撤回', 2)],
      [{ ...comment('c1', APPROVE_V1, 1), createdAt: 'yesterday' }],
      [{ ...comment('c1', APPROVE_V1, 1), id: '' }],
      [{ id: 'c1', body: APPROVE_V1, createdAt: comment('x', '', 1).createdAt }],
    ];
    for (const comments of bad) {
      const r = approval.createCredential(planInput({ comments }), { plan: 'E-399', approvalsDir: dir });
      assert.strictEqual(r.ok, false, JSON.stringify(comments));
      assert.match(r.reason, /留言/);
    }
    assert.deepStrictEqual(fs.readdirSync(dir), []);
  }],
  ['6.1 有效輸入 -> 建立含 plan_hash_version 的憑證、不留暫存檔', () => {
    const dir = mkApprovalsDir();
    const r = approval.createCredential(planInput(), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(r.ok, true, r.reason);
    const cred = guard.readCredential(dir, 'E-399');
    assert.deepStrictEqual(cred, {
      ticket: 'E-399',
      plan: 'E-399',
      spec: 'E-397',
      approver_id: guard.APPROVER_ID,
      linear_comment_id: 'c1',
      comment_created_at: comment('c1', APPROVE_V1, 1).createdAt,
      approved_at: '2026-10-25',
      auditor: 'Codex',
      plan_hash: approval.hashDescription(PLAN_DESC),
      plan_hash_version: guard.PLAN_HASH_VERSION,
    });
    assert.deepStrictEqual(fs.readdirSync(dir), ['E-399.yaml']);
  }],
  ['6.2 --plan 與輸入的 plan 不同 -> 拒絕、不寫檔', () => {
    const dir = mkApprovalsDir();
    assert.strictEqual(approval.createCredential(planInput({ plan: 'E-398' }), { plan: 'E-399', approvalsDir: dir }).ok, false);
    assert.deepStrictEqual(fs.readdirSync(dir), []);
  }],
  ['6.3 plan 格式不合 -> 拒絕、目錄外沒有新檔', () => {
    const dir = mkApprovalsDir();
    const parent = path.dirname(dir);
    for (const plan of ['E-1/../x', '399', '']) {
      assert.strictEqual(approval.createCredential(planInput({ plan }), { plan, approvalsDir: dir }).ok, false, plan);
    }
    assert.deepStrictEqual(fs.readdirSync(dir), []);
    assert.deepStrictEqual(fs.readdirSync(parent), ['approvals']);
  }],
  ['6.4 無留言、錯誤作者、已撤回 -> 拒絕，原有憑證不變', () => {
    const dir = mkApprovalsDir();
    assert.strictEqual(approval.createCredential(planInput(), { plan: 'E-399', approvalsDir: dir }).ok, true);
    const before = fs.readFileSync(path.join(dir, 'E-399.yaml'), 'utf8');
    const bad = [
      [],
      [comment('c1', APPROVE_V1, 1, OTHER_ID)],
      [comment('c1', APPROVE_V1, 1), comment('c2', '核准撤回', 2)],
    ];
    for (const comments of bad) {
      assert.strictEqual(approval.createCredential(planInput({ comments }), { plan: 'E-399', approvalsDir: dir }).ok, false);
    }
    assert.strictEqual(fs.readFileSync(path.join(dir, 'E-399.yaml'), 'utf8'), before);
  }],
  ['6.5 驗證：只改勾選 -> 通過；多一行文字 -> 雜湊不符、stop', () => {
    const dir = mkApprovalsDir();
    approval.createCredential(planInput(), { plan: 'E-399', approvalsDir: dir });
    const checked = PLAN_DESC.replace('- [ ] 步驟 1.1', '- [X] 步驟 1.1');
    assert.strictEqual(approval.verifyCredential(planInput({ description: checked }), { plan: 'E-399', approvalsDir: dir }).ok, true);
    const r = approval.verifyCredential(planInput({ description: PLAN_DESC + '多一行\n' }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.action, 'stop');
    assert.match(r.reason, /雜湊不符/);
  }],
  ['6.5a 驗證：核准後連結網址被重新編碼 -> 通過；修正前建立的舊雜湊憑證仍通過', () => {
    const plain = PLAN_DESC + '見 [E-398](https://x/issue/E-398/plan-中文)\n';
    const encoded = PLAN_DESC + '見 [E-398](https://x/issue/E-398/plan-%E4%B8%AD%E6%96%87)\n';
    const dir = mkApprovalsDir();
    approval.createCredential(planInput({ description: plain }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(approval.verifyCredential(planInput({ description: encoded }), { plan: 'E-399', approvalsDir: dir }).ok, true);
    // 舊版建立器對同一份（已編碼的）描述算出的雜湊：不解碼連結網址。
    const file = path.join(dir, 'E-399.yaml');
    const legacy = approval.legacyHashDescription(encoded);
    assert.notStrictEqual(legacy, approval.hashDescription(encoded));
    overwriteWithLegacyHash(file, legacy);
    assert.strictEqual(approval.verifyCredential(planInput({ description: encoded }), { plan: 'E-399', approvalsDir: dir }).ok, true);
    const r = approval.verifyCredential(planInput({ description: encoded + '多一行\n' }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.action, 'stop');
  }],
  ['6.5b 驗證：Linear 自動連結改動 -> 新憑證通過；實際遷移與舊雜湊仍通過', () => {
    const plain = PLAN_DESC + '見 E-544 說明\n';
    const linked = PLAN_DESC + '見 [E-544](https://linear.app/elf-express/issue/E-544/plan-%E4%B8%AD%E6%96%87-slug) 說明\n';
    // 舊憑證建立時是純文字：上一版與 legacy 存的是 plain 的舊雜湊，Linear 轉成連結後新雜湊等於它。
    const oldPlain = approval.previousHashDescription(plain);
    assert.strictEqual(oldPlain, approval.hashDescription(linked));
    assert.strictEqual(approval.legacyHashDescription(plain), oldPlain);
    const dir = mkApprovalsDir();
    const created = approval.createCredential(planInput({ description: plain }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(created.ok, true, created.reason);
    const file = path.join(dir, 'E-399.yaml');
    for (const oldHash of [oldPlain, approval.legacyHashDescription(plain)]) {
      overwriteWithLegacyHash(file, oldHash);
      assert.strictEqual(approval.verifyCredential(planInput({ description: linked }), { plan: 'E-399', approvalsDir: dir }).ok, true);
    }
    // 舊憑證建立時描述已含 Linear 連結、之後未改：上一版與 legacy 對目前描述算出的雜湊仍通過。
    const dir2 = mkApprovalsDir();
    approval.createCredential(planInput({ description: linked }), { plan: 'E-399', approvalsDir: dir2 });
    const linkedFile = path.join(dir2, 'E-399.yaml');
    const prev = approval.previousHashDescription(linked);
    const legacy = approval.legacyHashDescription(linked);
    // create 一律寫新正規化的雜湊，與上一版、legacy 都不同。
    assert.strictEqual(guard.readCredential(dir2, 'E-399').plan_hash, approval.hashDescription(linked));
    assert.notStrictEqual(prev, approval.hashDescription(linked));
    assert.notStrictEqual(legacy, prev);
    for (const oldHash of [prev, legacy]) {
      overwriteWithLegacyHash(linkedFile, oldHash);
      assert.strictEqual(approval.verifyCredential(planInput({ description: linked }), { plan: 'E-399', approvalsDir: dir2 }).ok, true);
    }
    // 其他文字改了仍不通過。
    const r = approval.verifyCredential(planInput({ description: linked + '多一行\n' }), { plan: 'E-399', approvalsDir: dir2 });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.action, 'stop');
  }],
  ['6.5c 驗證：核准後在原本已含 Linear 連結的描述再轉換另一個 E-<n> -> 舊雜湊無法吸收、仍 stop', () => {
    const before = PLAN_DESC + '見 [E-1](https://linear.app/elf-express/issue/E-1/slug) 與 E-544\n';
    const after = PLAN_DESC + '見 [E-1](https://linear.app/elf-express/issue/E-1/slug) 與 [E-544](https://linear.app/elf-express/issue/E-544/slug)\n';
    const dir = mkApprovalsDir();
    const created = approval.createCredential(planInput({ description: before }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(created.ok, true, created.reason);
    // 用上一版建立器（不正規化 Linear 連結）在 before 上會存的雜湊。
    const file = path.join(dir, 'E-399.yaml');
    overwriteWithLegacyHash(file, approval.previousHashDescription(before));
    const r = approval.verifyCredential(planInput({ description: after }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.action, 'stop');
  }],
  ['6.5d 驗證：保留連結文字 E-544 但用 dot-segment 改連結目標 -> 仍 stop', () => {
    const dir = mkApprovalsDir();
    const plain = PLAN_DESC + '見 E-544\n';
    const created = approval.createCredential(planInput({ description: plain }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(created.ok, true, created.reason);
    for (const text of [
      PLAN_DESC + '見 [E-544](https://linear.app/elf-express/issue/E-544/../E-545/slug)\n',
      PLAN_DESC + '見 [E-544](https://linear.app/elf-express/issue/E-544/%2e%2e/E-545/slug)\n',
      PLAN_DESC + '見 [E-544](https://linear.app/elf-express/issue/E-544/slug%2F..%2FE-545)\n',
      PLAN_DESC + '見 [E-544](https://linear.app/elf-express/issue/E-544/%252e%252e%252fE-545)\n',
    ]) {
      const r = approval.verifyCredential(planInput({ description: text }), { plan: 'E-399', approvalsDir: dir });
      assert.strictEqual(r.ok, false, text);
      assert.strictEqual(r.action, 'stop');
    }
  }],
  ['6.5e 驗證：核准後在 fenced／inline code 命令插入 Linear 連結或殼層替換 -> 雜湊不符、stop；舊雜湊只認未改的描述', () => {
    const base = PLAN_DESC
      + '- [ ] 步驟 2：執行\n  ```bash\n  echo "E-544"\n  ```\n'
      + '- [ ] 步驟 3：`echo E-546`\n\n'
      + '見 E-544 與 [E-546](https://linear.app/elf-express/issue/E-546/plan-%E4%B8%AD%E6%96%87) 說明\n';
    const dir = mkApprovalsDir();
    const created = approval.createCredential(planInput({ description: base }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(created.ok, true, created.reason);
    const variants = [
      ['fenced 連結', base.replace('echo "E-544"', 'echo "[E-544](https://linear.app/elf-express/issue/E-544/plan-slug)"')],
      ['fenced 連結（slug 帶反引號）', base.replace('echo "E-544"', 'echo "[E-544](https://linear.app/elf-express/issue/E-544/`id`)"')],
      ['inline 連結', base.replace('`echo E-546`', '`echo [E-546](https://linear.app/elf-express/issue/E-546/plan-slug)`')],
      ['inline 連結（slug 帶 $）', base.replace('`echo E-546`', '`echo [E-546](https://linear.app/elf-express/issue/E-546/$HOME)`')],
      ['inline 殼層替換', base.replace('`echo E-546`', '`echo $(id) # E-546`')],
    ];
    for (const [name, description] of variants) {
      assert.notStrictEqual(description, base, name);
      const r = approval.verifyCredential(planInput({ description }), { plan: 'E-399', approvalsDir: dir });
      assert.strictEqual(r.ok, false, name);
      assert.strictEqual(r.action, 'stop', name);
      assert.match(r.reason, /雜湊不符/, name);
    }
    // 勾選 checkbox、散文純文字 E-<n> 被 Linear 轉成自動連結，仍不影響雜湊。
    const checked = base.replaceAll('- [ ] 步驟', '- [x] 步驟');
    assert.strictEqual(approval.verifyCredential(planInput({ description: checked }), { plan: 'E-399', approvalsDir: dir }).ok, true);
    const proseLinked = base.replace(
      '見 E-544 與',
      '見 [E-544](https://linear.app/elf-express/issue/E-544/plan-%E4%B8%AD%E6%96%87) 與',
    );
    assert.strictEqual(approval.verifyCredential(planInput({ description: proseLinked }), { plan: 'E-399', approvalsDir: dir }).ok, true);
    // 舊版（E-522 與 legacy）雜湊仍通過未改的描述，但不能吸收 code 內的連結改動。
    const file = path.join(dir, 'E-399.yaml');
    const current = fs.readFileSync(file, 'utf8');
    for (const oldHash of [approval.previousHashDescription(base), approval.legacyHashDescription(base)]) {
      assert.notStrictEqual(oldHash, approval.hashDescription(base));
      fs.writeFileSync(file, current.replace(/^plan_hash_version: .*\n/m, '').replace(/sha256:[0-9a-f]{64}/, oldHash));
      assert.strictEqual(approval.verifyCredential(planInput({ description: base }), { plan: 'E-399', approvalsDir: dir }).ok, true);
      for (const [name, description] of variants) {
        const r = approval.verifyCredential(planInput({ description }), { plan: 'E-399', approvalsDir: dir });
        assert.strictEqual(r.ok, false, `${name}（舊雜湊 ${oldHash}）`);
        assert.strictEqual(r.action, 'stop', name);
      }
    }
  }],
  ['6.5f 新憑證寫 plan_hash_version，只認新雜湊；code 內 Markdown 網址多加一層編碼不得靠舊雜湊通過', () => {
    const base = PLAN_DESC + '```bash\n見 [x](https://x/a%20b)\n```\n';
    const modified = PLAN_DESC + '```bash\n見 [x](https://x/a%2520b)\n```\n';
    const dir = mkApprovalsDir();
    const created = approval.createCredential(planInput({ description: base }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(created.ok, true, created.reason);
    const cred = guard.readCredential(dir, 'E-399');
    assert.strictEqual(cred.plan_hash_version, guard.PLAN_HASH_VERSION);
    assert.strictEqual(cred.plan_hash, approval.hashDescription(base));
    assert.strictEqual(approval.verifyCredential(planInput({ description: base }), { plan: 'E-399', approvalsDir: dir }).ok, true);
    // 上一版（E-522）正規化對多一層編碼的 code 網址解一次，正好等於 base 的新雜湊；新憑證不得用舊雜湊吸收。
    assert.strictEqual(approval.previousHashDescription(modified), approval.hashDescription(base));
    assert.notStrictEqual(approval.hashDescription(modified), approval.hashDescription(base));
    const r = approval.verifyCredential(planInput({ description: modified }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.action, 'stop');
    assert.match(r.reason, /雜湊不符/);
    // 沒有版本欄位的舊九欄位憑證仍可用上一版雜湊驗證；未知版本欄位視為無效憑證。
    const legacyDir = mkApprovalsDir();
    writeFile(path.join(legacyDir, 'E-399.yaml'), credentialText('E-399', 'E-397', {
      linear_comment_id: 'c1',
      plan_hash: approval.previousHashDescription(base),
    }));
    assert.strictEqual(guard.readCredential(legacyDir, 'E-399').plan_hash_version, undefined);
    assert.strictEqual(approval.verifyCredential(planInput({ description: base }), { plan: 'E-399', approvalsDir: legacyDir }).ok, true);
    const badVersionFile = path.join(dir, 'E-399.yaml');
    fs.writeFileSync(badVersionFile, fs.readFileSync(badVersionFile, 'utf8').replace(`plan_hash_version: ${guard.PLAN_HASH_VERSION}`, 'plan_hash_version: bogus'));
    assert.strictEqual(guard.readCredential(dir, 'E-399'), null);
  }],
  ['6.5g 驗證：Setext 標題後緊接的縮排 code 改成 Linear 連結 -> 雜湊不符、stop', () => {
    for (const underline of ['===', '---']) {
      const base = PLAN_DESC + `\nHeading\n${underline}\n    echo "E-544"\n`;
      const modified = PLAN_DESC + `\nHeading\n${underline}\n    echo "[E-544](https://linear.app/elf-express/issue/E-544/plan-slug)"\n`;
      const dir = mkApprovalsDir();
      const created = approval.createCredential(planInput({ description: base }), { plan: 'E-399', approvalsDir: dir });
      assert.strictEqual(created.ok, true, created.reason);
      const r = approval.verifyCredential(planInput({ description: modified }), { plan: 'E-399', approvalsDir: dir });
      assert.strictEqual(r.ok, false, underline);
      assert.strictEqual(r.action, 'stop', underline);
      assert.match(r.reason, /雜湊不符/, underline);
    }
  }],
  ['6.5h 驗證：容器深度不符的 fence 關閉、tab 縮排清單與 blockquote code 的連結改動 -> stop', () => {
    const cases = [
      ['blockquote 未引用的關閉 fence', '> ```\n> code\n```\necho "E-544"\n```\n'],
      ['清單 fence 縮排不足的關閉 fence', '- item\n  ```\n  code\n```\necho "E-544"\n```\n'],
      ['tab 清單縮排的 indented code', '-\titem\n\n        echo "E-544"\n'],
      ['tab blockquote 縮排的 indented code', '>\t  echo "E-544"\n'],
    ];
    for (const [name, base] of cases) {
      const modified = base.replace('E-544', '[E-544](https://linear.app/elf-express/issue/E-544/plan-slug)');
      assert.notStrictEqual(modified, base, name);
      const dir = mkApprovalsDir();
      const created = approval.createCredential(planInput({ description: PLAN_DESC + '\n' + base }), { plan: 'E-399', approvalsDir: dir });
      assert.strictEqual(created.ok, true, created.reason);
      const r = approval.verifyCredential(planInput({ description: PLAN_DESC + '\n' + modified }), { plan: 'E-399', approvalsDir: dir });
      assert.strictEqual(r.ok, false, name);
      assert.strictEqual(r.action, 'stop', name);
      assert.match(r.reason, /雜湊不符/, name);
    }
  }],
  ['6.5i 驗證：blockquote／清單惰性續行的跨行 inline code 在 === 行後仍保留，改成 Linear 連結 -> stop', () => {
    const cases = [
      ['blockquote 惰性續行', '> 執行 `echo E-544\n===\n更多` 完成\n'],
      ['清單惰性續行', '- item `echo E-544\n===\n更多` 完成\n'],
    ];
    for (const [name, base] of cases) {
      const modified = base.replace('E-544', '[E-544](https://linear.app/elf-express/issue/E-544/plan-slug)');
      assert.notStrictEqual(approval.hashDescription(modified), approval.hashDescription(base), name);
      const dir = mkApprovalsDir();
      const created = approval.createCredential(planInput({ description: PLAN_DESC + '\n' + base }), { plan: 'E-399', approvalsDir: dir });
      assert.strictEqual(created.ok, true, created.reason);
      const r = approval.verifyCredential(planInput({ description: PLAN_DESC + '\n' + modified }), { plan: 'E-399', approvalsDir: dir });
      assert.strictEqual(r.ok, false, name);
      assert.strictEqual(r.action, 'stop', name);
      assert.match(r.reason, /雜湊不符/, name);
    }
  }],
  ['6.5j 驗證：巢狀清單標題後的 HTML type 7 區塊與無效反引號 fence 的懶性 inline code -> stop', () => {
    const cases = [
      ['巢狀清單標題＋HTML type 7', '- outer\n  - inner\n    # Heading\n<span>\necho "E-544"\n'],
      ['無效反引號 fence＋懶性 inline code', '> ```foo`\nbar E-544 ```\n'],
    ];
    for (const [name, base] of cases) {
      const modified = base.replace('E-544', '[E-544](https://linear.app/elf-express/issue/E-544/plan-slug)');
      assert.notStrictEqual(approval.hashDescription(modified), approval.hashDescription(base), name);
      const dir = mkApprovalsDir();
      const created = approval.createCredential(planInput({ description: PLAN_DESC + '\n' + base }), { plan: 'E-399', approvalsDir: dir });
      assert.strictEqual(created.ok, true, created.reason);
      const r = approval.verifyCredential(planInput({ description: PLAN_DESC + '\n' + modified }), { plan: 'E-399', approvalsDir: dir });
      assert.strictEqual(r.ok, false, name);
      assert.strictEqual(r.action, 'stop', name);
      assert.match(r.reason, /雜湊不符/, name);
    }
  }],
  ['6.5k 驗證：空清單項目追蹤空白後的 fence code 與 inline HTML 標籤屬性 -> stop', () => {
    const cases = [
      ['空清單項目追蹤空白', '-   \n    ```\n  echo "E-544"\n    ```\n', '-   \n    ```\n  echo "[E-544](https://linear.app/elf-express/issue/E-544/plan-slug)"\n    ```\n'],
      ['inline HTML 屬性 E-544', 'paragraph\n<input value="E-544">\n', 'paragraph\n<input value="[E-544](https://linear.app/elf-express/issue/E-544/plan-slug)">\n'],
      ['inline HTML 屬性 URL 編碼', 'paragraph\n<input value="[x](https://x/中文)">\n', 'paragraph\n<input value="[x](https://x/%E4%B8%AD%E6%96%87)">\n'],
    ];
    for (const [name, base, modified] of cases) {
      assert.notStrictEqual(approval.hashDescription(modified), approval.hashDescription(base), name);
      const dir = mkApprovalsDir();
      const created = approval.createCredential(planInput({ description: PLAN_DESC + '\n' + base }), { plan: 'E-399', approvalsDir: dir });
      assert.strictEqual(created.ok, true, created.reason);
      assert.strictEqual(approval.verifyCredential(planInput({ description: PLAN_DESC + '\n' + base }), { plan: 'E-399', approvalsDir: dir }).ok, true, name);
      const r = approval.verifyCredential(planInput({ description: PLAN_DESC + '\n' + modified }), { plan: 'E-399', approvalsDir: dir });
      assert.strictEqual(r.ok, false, name);
      assert.strictEqual(r.action, 'stop', name);
      assert.match(r.reason, /雜湊不符/, name);
    }
  }],
  ['6.5l 驗證：quoted list 惰性續行的 4 空格 # 行不切開 inline code -> stop', () => {
    const base = '> - item `echo E-544\n    # 更多` 完成\n';
    const modified = base.replace('E-544', '[E-544](https://linear.app/elf-express/issue/E-544/plan-slug)');
    assert.notStrictEqual(approval.hashDescription(modified), approval.hashDescription(base));
    const dir = mkApprovalsDir();
    const created = approval.createCredential(planInput({ description: PLAN_DESC + '\n' + base }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(created.ok, true, created.reason);
    const r = approval.verifyCredential(planInput({ description: PLAN_DESC + '\n' + modified }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.action, 'stop');
    assert.match(r.reason, /雜湊不符/);
  }],
  ['6.5m 驗證：無效 inline HTML 屬性不吞掉 code span 反引號 -> stop', () => {
    const base = 'Text <span `prefix> E-544`\n';
    const modified = base.replace('E-544', '[E-544](https://linear.app/elf-express/issue/E-544/plan-slug)');
    assert.notStrictEqual(approval.hashDescription(modified), approval.hashDescription(base));
    const dir = mkApprovalsDir();
    const created = approval.createCredential(planInput({ description: PLAN_DESC + '\n' + base }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(created.ok, true, created.reason);
    const r = approval.verifyCredential(planInput({ description: PLAN_DESC + '\n' + modified }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(r.ok, false);
    assert.strictEqual(r.action, 'stop');
    assert.match(r.reason, /雜湊不符/);
  }],
  ['6.5n 提及換回單號：label／內文是 E-<n> 且 href 指向同一張 elf-express 的單才換；其他情況照 v2', () => {
    const href = (n, slug = 'plan-範例') => `https://linear.app/elf-express/issue/${n}/${slug}`;
    const plain = '見 E-1 說明\n';
    const h = approval.hashDescription(plain);
    const m = approval.mentionHashDescription;
    // 沒有可換的提及時，等於原 v2 雜湊。
    for (const text of [plain, PLAN_DESC, '見 [E-1](https://linear.app/elf-express/issue/E-1/x) 說明\n']) {
      assert.strictEqual(m(text), approval.hashDescription(text), text);
    }
    // 會換成單號：Linear MCP 的自閉合形狀、開關標籤形、href 為 percent-encoding、沒有 slug、CRLF。
    for (const text of [
      `見 <issue id="u-1" label="E-1" href="${href('E-1')}" /> 說明\n`,
      `見 <issue id="u-1" href="${href('E-1')}">E-1</issue> 說明\n`,
      `見 <issue id="u-1" label="E-1" href="${href('E-1')}">E-1</issue> 說明\n`,
      '見 <issue id="u-1" label="E-1" href="https://linear.app/elf-express/issue/E-1/plan-%E7%AF%84%E4%BE%8B" /> 說明\n',
      '見 <issue id="u-1" label="E-1" href="https://linear.app/elf-express/issue/E-1" /> 說明\n',
      `見 <issue id="u-1" label="E-1" href="${href('E-1')}" /> 說明\r\n`,
    ]) {
      assert.strictEqual(m(text), h, text);
      assert.notStrictEqual(approval.hashDescription(text), h, text);
    }
    // 不換（照 v2，與純文字不同）。
    for (const [name, text] of [
      ['沒有 href', '見 <issue id="u-1" label="E-1" /> 說明\n'],
      ['開關標籤沒有 href', '見 <issue id="u-1">E-1</issue> 說明\n'],
      ['label 與 href 單號不一致', `見 <issue id="u-1" label="E-1" href="${href('E-2')}" /> 說明\n`],
      ['label 與內文不一致', `見 <issue id="u-1" label="E-1" href="${href('E-1')}">E-2</issue> 說明\n`],
      ['label 不是單號（帶標題）', `見 <issue id="u-1" label="E-1 標題" href="${href('E-1')}" /> 說明\n`],
      ['別的 team', '見 <issue id="u-1" label="E-1" href="https://linear.app/other/issue/E-1/x" /> 說明\n'],
      ['不是 https', '見 <issue id="u-1" label="E-1" href="http://linear.app/elf-express/issue/E-1/x" /> 說明\n'],
      ['href 帶 query', `見 <issue id="u-1" label="E-1" href="${href('E-1')}?x=1" /> 說明\n`],
      ['未知屬性', `見 <issue id="u-1" label="E-1" href="${href('E-1')}" foo="x" /> 說明\n`],
      ['重複屬性', `見 <issue id="u-1" label="E-1" label="E-1" href="${href('E-1')}" /> 說明\n`],
      ['沒有 id', `見 <issue label="E-1" href="${href('E-1')}" /> 說明\n`],
      ['壞掉的標籤', `見 <issue id="u-1" label="E-1" href="${href('E-1')}" 說明\n`],
    ]) {
      assert.notStrictEqual(m(text), h, name);
      assert.strictEqual(m(text), approval.hashDescription(text), name);
    }
    // 巢狀：外層開標籤的內文不是單號，外層不換，整段不等於純文字。
    assert.notStrictEqual(m(`見 <issue id="u-0" href="${href('E-1')}"><issue id="u-1" label="E-1" href="${href('E-1')}" /></issue> 說明\n`), h);
    // code、HTML 區塊與註解裡的標籤不動。
    const tag = `<issue id="u-1" label="E-1" href="${href('E-1')}" />`;
    for (const [name, text] of [
      ['inline code', `見 \`${tag}\` 說明\n`],
      ['fenced code', `\`\`\`\n${tag}\n\`\`\`\n`],
      ['indented code', `段落\n\n    ${tag}\n`],
      ['HTML 區塊', `<div>\n${tag}\n</div>\n`],
      ['HTML 註解', `前文 <!-- ${tag} --> 完\n`],
    ]) {
      assert.strictEqual(m(text), approval.hashDescription(text), name);
    }
  }],
  ['6.5o 驗證（prose-v2）：勾選後 Linear 把純文字單號轉成提及 -> 用「提及換回單號」通過；真的修改仍 stop', () => {
    const href = (n) => `https://linear.app/elf-express/issue/${n}/plan-範例`;
    const tag = (n, id = `id-${n}`) => `<issue id="${id}" label="${n}" href="${href(n)}" />`;
    const before = PLAN_DESC + '\n## 完成檢查\n\n- [ ] 本單不寫規格差異（差異在 E-101，歸檔在 E-102）。\n- [ ] 結果已留言。\n';
    const after = before.replace('- [ ] 本單', '- [X] 本單').replace('E-101', tag('E-101')).replace('E-102', tag('E-102'));
    const dir = mkApprovalsDir();
    const created = approval.createCredential(planInput({ description: before }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(created.ok, true, created.reason);
    assert.strictEqual(created.credential.plan_hash, approval.hashDescription(before));
    assert.strictEqual(created.credential.plan_hash_version, 'prose-v2');
    const check = (description) => approval.verifyCredential(planInput({ description }), { plan: 'E-399', approvalsDir: dir });
    const ok1 = check(before);
    assert.strictEqual(ok1.ok, true);
    assert.strictEqual(ok1.via, undefined);
    assert.notStrictEqual(approval.hashDescription(after), approval.hashDescription(before));
    const ok2 = check(after);
    assert.strictEqual(ok2.ok, true, ok2.reason);
    assert.strictEqual(ok2.via, 'mention');
    for (const [name, description] of [
      ['換單號', after.replace(tag('E-101'), tag('E-103'))],
      ['label 與 href 不一致', after.replace('label="E-101"', 'label="E-103"')],
      ['沒有 href', after.replace(tag('E-101'), '<issue id="id-E-101" label="E-101" />')],
      ['改字', after.replace('不寫規格差異', '不寫規格差別')],
      ['刪一個步驟', after.replace('- [ ] 步驟 1.2：跑測試\n', '')],
      ['加一個步驟', after.replace('- [ ] 步驟 1.2：跑測試\n', '- [ ] 步驟 1.2：跑測試\n- [ ] 步驟 1.3：再跑一次\n')],
    ]) {
      const r = check(description);
      assert.strictEqual(r.ok, false, name);
      assert.strictEqual(r.action, 'stop', name);
      assert.match(r.reason, /雜湊不符/, name);
    }
    // 已知放寬（Eddie 2026-12-25 item 1272 同意的代價）：只換提及背後的 id、畫面上的單號與 href 不變，看不出來。
    assert.strictEqual(check(after.replace('id="id-E-101"', 'id="id-other"')).ok, true);
    // 沒有版本欄的舊憑證只用原算法：遇到提及仍 stop。
    const legacyDir = mkApprovalsDir();
    writeFile(path.join(legacyDir, 'E-399.yaml'), credentialText('E-399', 'E-397', {
      linear_comment_id: 'c1',
      plan_hash: approval.previousHashDescription(before),
    }));
    assert.strictEqual(approval.verifyCredential(planInput({ description: before }), { plan: 'E-399', approvalsDir: legacyDir }).ok, true);
    const legacy = approval.verifyCredential(planInput({ description: after }), { plan: 'E-399', approvalsDir: legacyDir });
    assert.strictEqual(legacy.ok, false);
    assert.strictEqual(legacy.action, 'stop');
    // 核准當下已有提及的憑證：之後再被轉一個純文字單號，兩種雜湊都對不上，仍要重建。
    const taggedDir = mkApprovalsDir();
    const tagged = before.replace('E-101', tag('E-101'));
    assert.strictEqual(approval.createCredential(planInput({ description: tagged }), { plan: 'E-399', approvalsDir: taggedDir }).ok, true);
    const again = approval.verifyCredential(planInput({ description: tagged.replace('E-102', tag('E-102')) }), { plan: 'E-399', approvalsDir: taggedDir });
    assert.strictEqual(again.ok, false);
    assert.strictEqual(again.action, 'stop');
  }],
  ['6.5p CLI：verify 勾選加轉提及前後都 exit 0（輸出寫明用第二種雜湊）；換單號、不一致、沒有 href、改字、增刪步驟、無版本憑證遇到提及都 exit 1', () => {
    const href = (n) => `https://linear.app/elf-express/issue/${n}/plan-範例`;
    const tag = (n, id = `id-${n}`) => `<issue id="${id}" label="${n}" href="${href(n)}" />`;
    const before = PLAN_DESC + '\n## 完成檢查\n\n- [ ] 本單不寫規格差異（差異在 E-101，歸檔在 E-102）。\n';
    const after = before.replace('- [ ] 本單', '- [X] 本單').replace('E-101', tag('E-101')).replace('E-102', tag('E-102'));
    const dir = mkApprovalsDir();
    const root = path.dirname(dir);
    const script = path.join(__dirname, 'elf-approval.cjs');
    let n = 0;
    const verify = (description, approvalsDir = dir) => {
      const file = path.join(root, `in-${n += 1}.json`);
      writeFile(file, JSON.stringify(planInput({ description })));
      return childProcess.spawnSync(process.execPath, [script, 'verify', '--plan', 'E-399', '--input', file, '--approvals-dir', approvalsDir], { encoding: 'utf8' });
    };
    const input = path.join(root, 'create.json');
    writeFile(input, JSON.stringify(planInput({ description: before })));
    const created = childProcess.spawnSync(process.execPath, [script, 'create', '--plan', 'E-399', '--input', input, '--approvals-dir', dir], { encoding: 'utf8' });
    assert.strictEqual(created.status, 0, created.stdout + created.stderr);
    assert.match(fs.readFileSync(path.join(dir, 'E-399.yaml'), 'utf8'), /^plan_hash_version: prose-v2$/m);
    const r1 = verify(before);
    assert.strictEqual(r1.status, 0, r1.stdout);
    assert.doesNotMatch(r1.stdout, /提及換回單號/);
    const r2 = verify(after);
    assert.strictEqual(r2.status, 0, r2.stdout);
    assert.match(r2.stdout, /驗證通過（提及換回單號後相符）/);
    for (const [name, description] of [
      ['換單號', after.replace(tag('E-101'), tag('E-103'))],
      ['label 與 href 不一致', after.replace('label="E-101"', 'label="E-103"')],
      ['沒有 href', after.replace(tag('E-101'), '<issue id="id-E-101" label="E-101" />')],
      ['改字', after.replace('不寫規格差異', '不寫規格差別')],
      ['刪一個步驟', after.replace('- [ ] 步驟 1.2：跑測試\n', '')],
      ['加一個步驟', after.replace('- [ ] 步驟 1.2：跑測試\n', '- [ ] 步驟 1.2：跑測試\n- [ ] 步驟 1.3：再跑一次\n')],
    ]) {
      const r = verify(description);
      assert.strictEqual(r.status, 1, `${name}\n${r.stdout}`);
      assert.match(r.stdout, /雜湊不符/, name);
    }
    // 已知放寬：只換 id -> exit 0。
    assert.strictEqual(verify(after.replace('id="id-E-101"', 'id="id-other"')).status, 0);
    const legacyDir = mkApprovalsDir();
    writeFile(path.join(legacyDir, 'E-399.yaml'), credentialText('E-399', 'E-397', {
      linear_comment_id: 'c1',
      plan_hash: approval.hashDescription(before),
    }));
    assert.strictEqual(verify(before, legacyDir).status, 0);
    const legacy = verify(after, legacyDir);
    assert.strictEqual(legacy.status, 1, legacy.stdout);
  }],
  ['6.6 驗證：撤回、留言消失 -> revoke；有 v2 核准 -> recreate', () => {
    const dir = mkApprovalsDir();
    approval.createCredential(planInput(), { plan: 'E-399', approvalsDir: dir });
    const base = planInput().comments;
    const check = (comments) => approval.verifyCredential(planInput({ comments }), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(check([...base, comment('c2', '核准撤回', 2)]).action, 'revoke');
    assert.strictEqual(check([comment('c9', '其他留言', 2)]).action, 'revoke');
    const v2 = [...base, comment('c2', '計畫已修改 v2（加一步）', 2), comment('c3', '計畫已核准 v2（2026-10-26，審計員：Codex）', 3)];
    assert.strictEqual(check(v2).action, 'recreate');
  }],
  ['6.7 驗證：沒有憑證、憑證損壞 -> stop', () => {
    const dir = mkApprovalsDir();
    const r1 = approval.verifyCredential(planInput(), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(r1.ok, false);
    assert.strictEqual(r1.action, 'stop');
    writeFile(path.join(dir, 'E-399.yaml'), 'garbage\n');
    assert.strictEqual(approval.verifyCredential(planInput(), { plan: 'E-399', approvalsDir: dir }).action, 'stop');
  }],
  ['6.8 撤回：刪除憑證；再撤回一次 removed 為 false', () => {
    const dir = mkApprovalsDir();
    approval.createCredential(planInput(), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(approval.revokeCredential({ plan: 'E-399', approvalsDir: dir }).removed, true);
    assert.strictEqual(fs.existsSync(path.join(dir, 'E-399.yaml')), false);
    assert.strictEqual(approval.revokeCredential({ plan: 'E-399', approvalsDir: dir }).removed, false);
  }],
  ['6.9 Guard：舊四欄位、格式不合、暫存檔名 -> deny；建立器產生的憑證 -> allow', () => {
    const { repo, approvalsDir } = mkRepo({ state: STATE_E377 });
    const target = write(repo, 'scripts', 'x.cjs');
    const file = path.join(approvalsDir, 'E-377.yaml');
    const bad = [
      OLD_APPROVAL,
      credentialText('E-377', 'E-367', { plan_hash: 'sha256:xyz' }),
      credentialText('E-377', 'E-367', { ticket: 'E-378' }),
      credentialText('E-377', 'E-367', { approver_id: OTHER_ID }),
      credentialText('E-377', 'E-367', { spec: null }),
    ];
    for (const text of bad) {
      writeFile(file, text);
      assert.strictEqual(run(target, approvalsDir).decision, 'deny', text);
    }
    fs.rmSync(file);
    writeFile(path.join(approvalsDir, '.E-377.yaml.123.tmp'), APPROVAL_FULL);
    assert.strictEqual(run(target, approvalsDir).decision, 'deny');
    const r = approval.createCredential(planInput({ plan: 'E-377', spec: 'E-367' }), { plan: 'E-377', approvalsDir });
    assert.strictEqual(r.ok, true, r.reason);
    assert.strictEqual(run(target, approvalsDir).decision, 'allow');
  }],
  ['6.10 CLI：create exit 0、無效輸入 exit 1、缺 --plan exit 2、revoke exit 0', () => {
    const dir = mkApprovalsDir();
    const script = path.join(__dirname, 'elf-approval.cjs');
    const spawn = (args) => childProcess.spawnSync(process.execPath, [script, ...args, '--approvals-dir', dir], { encoding: 'utf8' });
    const good = path.join(path.dirname(dir), 'good.json');
    const bad = path.join(path.dirname(dir), 'bad.json');
    writeFile(good, JSON.stringify(planInput()));
    writeFile(bad, JSON.stringify(planInput({ comments: [] })));
    const created = spawn(['create', '--plan', 'E-399', '--input', good]);
    assert.strictEqual(created.status, 0, created.stdout + created.stderr);
    assert.ok(created.stdout.includes('E-399') && created.stdout.includes('c1'), created.stdout);
    assert.strictEqual(spawn(['create', '--plan', 'E-399', '--input', bad]).status, 1);
    assert.strictEqual(spawn(['create', '--input', good]).status, 2);
    assert.strictEqual(spawn(['revoke', '--plan', 'E-399']).status, 0);
    assert.strictEqual(fs.existsSync(path.join(dir, 'E-399.yaml')), false);
  }],
  ['6.20 沒有 Spec 的 Plan：輸入不帶 spec 可 create，憑證寫 spec: none，verify 通過、revoke 刪除', () => {
    const dir = mkApprovalsDir();
    const input = planInput();
    delete input.spec;
    const r = approval.createCredential(input, { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(r.ok, true, r.reason);
    assert.strictEqual(r.credential.spec, 'none');
    assert.ok(fs.readFileSync(path.join(dir, 'E-399.yaml'), 'utf8').includes('spec: none\n'));
    const v = approval.verifyCredential(input, { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(v.ok, true, v.reason);
    assert.strictEqual(approval.revokeCredential({ plan: 'E-399', approvalsDir: dir }).removed, true);
    assert.strictEqual(fs.existsSync(path.join(dir, 'E-399.yaml')), false);
  }],
  ['6.21 沒有 Spec 的 Plan：描述被改後 verify 失敗（stop）', () => {
    const dir = mkApprovalsDir();
    const input = planInput();
    delete input.spec;
    assert.strictEqual(approval.createCredential(input, { plan: 'E-399', approvalsDir: dir }).ok, true);
    const v = approval.verifyCredential({ ...input, description: PLAN_DESC + '- [ ] 步驟 1.3：偷加\n' }, { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(v.ok, false);
    assert.strictEqual(v.action, 'stop');
  }],
  ['6.22 有無 Spec 不能互相頂替：none 憑證配帶 spec 的輸入、帶 spec 的憑證配不帶 spec 的輸入都 stop', () => {
    const dir = mkApprovalsDir();
    const noSpec = planInput();
    delete noSpec.spec;
    assert.strictEqual(approval.createCredential(noSpec, { plan: 'E-399', approvalsDir: dir }).ok, true);
    const a = approval.verifyCredential(planInput(), { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(a.ok, false);
    assert.strictEqual(a.action, 'stop');
    assert.strictEqual(approval.createCredential(planInput(), { plan: 'E-399', approvalsDir: dir }).ok, true);
    const b = approval.verifyCredential(noSpec, { plan: 'E-399', approvalsDir: dir });
    assert.strictEqual(b.ok, false);
    assert.strictEqual(b.action, 'stop');
  }],
  ['6.23 spec 欄位只收 E-<數字> 或不填：字串 none、空字串、null、其他格式都拒絕', () => {
    const dir = mkApprovalsDir();
    for (const spec of ['none', '', null, 'E-', 'X-1', 3]) {
      const r = approval.createCredential(planInput({ spec }), { plan: 'E-399', approvalsDir: dir });
      assert.strictEqual(r.ok, false, JSON.stringify(spec));
    }
    assert.strictEqual(fs.existsSync(path.join(dir, 'E-399.yaml')), false);
  }],
  ['6.24 Guard：spec: none 的憑證 allow；缺 spec 欄或 spec 是其他值仍 deny', () => {
    const { repo, approvalsDir } = mkRepo({ state: STATE_E377 });
    const target = write(repo, 'scripts', 'x.cjs');
    const file = path.join(approvalsDir, 'E-377.yaml');
    writeFile(file, credentialText('E-377', 'none'));
    assert.strictEqual(run(target, approvalsDir).decision, 'allow');
    for (const spec of [null, 'None', 'NONE', 'n/a', '-']) {
      writeFile(file, credentialText('E-377', spec));
      assert.strictEqual(run(target, approvalsDir).decision, 'deny', String(spec));
    }
  }],
  ['6.25 CLI：沒有 Spec 的 Plan create exit 0、摘要不寫 Spec、verify exit 0', () => {
    const dir = mkApprovalsDir();
    const script = path.join(__dirname, 'elf-approval.cjs');
    const spawn = (args) => childProcess.spawnSync(process.execPath, [script, ...args, '--approvals-dir', dir], { encoding: 'utf8' });
    const input = planInput();
    delete input.spec;
    const file = path.join(path.dirname(dir), 'nospec.json');
    writeFile(file, JSON.stringify(input));
    const created = spawn(['create', '--plan', 'E-399', '--input', file]);
    assert.strictEqual(created.status, 0, created.stdout + created.stderr);
    assert.ok(!created.stdout.includes('Spec '), created.stdout);
    const verified = spawn(['verify', '--plan', 'E-399', '--input', file]);
    assert.strictEqual(verified.status, 0, verified.stdout + verified.stderr);
  }],
  ['6.26 沒有 Spec 的 Plan 的狀態檔 E-<Plan>.yaml（ticket 與 plan 都是 Plan 編號）：spec: none 憑證 allow，沒有憑證 deny', () => {
    const { repo, approvalsDir } = mkRepo({ branch: 'feat/e-399-db-schema', stateFile: 'E-399.yaml', state: 'ticket: E-399\nphase: plan\nplan: E-399\n' });
    const target = write(repo, 'server', 'x.cs');
    const denied = run(target, approvalsDir);
    assert.strictEqual(denied.decision, 'deny');
    assert.ok(denied.reason.includes('E-399'), denied.reason);
    assert.strictEqual(run(write(repo, 'docs', 'superpowers', 'note.md'), approvalsDir).decision, 'allow');
    writeFile(path.join(approvalsDir, 'E-399.yaml'), credentialText('E-399', 'none'));
    assert.strictEqual(run(target, approvalsDir).decision, 'allow');
  }],
  ['7.1 同一個 Spec 的第二張 Plan 用自己的 E-<Plan>.yaml 狀態檔', () => {
    const state398 = 'ticket: E-397\nphase: plan\nplan: E-398\n';
    const state399 = 'ticket: E-397\nphase: plan\nplan: E-399\n';
    const { repo, approvalsDir } = mkRepo({ branch: 'feat/e-399-approval-builder', stateFile: 'E-397.yaml', state: state398 });
    writeFile(path.join(repo, 'docs', 'superpowers', 'state', 'E-399.yaml'), state399);
    const target = write(repo, 'scripts', 'x.cjs');
    const d = run(target, approvalsDir);
    assert.strictEqual(d.decision, 'deny');
    assert.match(d.reason, /E-399/);
    writeFile(path.join(approvalsDir, 'E-398.yaml'), credentialText('E-398', 'E-397'));
    assert.strictEqual(run(target, approvalsDir).decision, 'deny');
    writeFile(path.join(approvalsDir, 'E-399.yaml'), credentialText('E-399', 'E-397'));
    assert.strictEqual(run(target, approvalsDir).decision, 'allow');
    // 第一張 Plan 的分支仍讀 E-397.yaml，依 E-398 的憑證判斷。
    writeFile(path.join(repo, '.git', 'HEAD'), 'ref: refs/heads/feat/e-398-x\n');
    assert.strictEqual(run(target, approvalsDir).decision, 'allow');
    fs.rmSync(path.join(approvalsDir, 'E-398.yaml'));
    assert.strictEqual(run(target, approvalsDir).decision, 'deny');
    // 已知缺口：第二張 Plan 沒建自己的狀態檔時，它的分支對不到任何狀態檔而放行。
    writeFile(path.join(repo, '.git', 'HEAD'), 'ref: refs/heads/feat/e-399-approval-builder\n');
    fs.rmSync(path.join(repo, 'docs', 'superpowers', 'state', 'E-399.yaml'));
    fs.rmSync(path.join(approvalsDir, 'E-399.yaml'));
    assert.strictEqual(run(target, approvalsDir).decision, 'allow');
  }],
  ['介面 六個 export 皆為函式', () => {
    for (const name of ['decide', 'findGitRoot', 'readBranch', 'findState', 'readApproval', 'branchTicket']) {
      assert.strictEqual(typeof guard[name], 'function', name);
    }
  }],
  ['介面 APPROVER_IDS 含 Linear、Multica Gatekeeper 與 Eddie 的 Multica 帳號，APPROVER_ID 仍指向 Linear', () => {
    assert.deepStrictEqual(guard.APPROVER_IDS, ['f7c5792e-6252-49dd-8210-b15b30c5229d', GATEKEEPER_ID, EDDIE_MULTICA_ID]);
    assert.strictEqual(guard.APPROVER_ID, 'f7c5792e-6252-49dd-8210-b15b30c5229d');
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
