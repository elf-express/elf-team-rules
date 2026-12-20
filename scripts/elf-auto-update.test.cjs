'use strict';
// elf-auto-update.cjs 的測試：用暫存的 origin 與 clone 實際跑 git，skillshare 用假腳本記錄呼叫。
// 用法：node scripts/elf-auto-update.test.cjs

const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const SCRIPT = path.join(__dirname, 'elf-auto-update.cjs');
const ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'elf-auto-update-'));
let seq = 0;

function sh(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
}

function write(dir, rel, text) {
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  fs.writeFileSync(path.join(dir, rel), text);
}

// 建一組 origin（work 目錄本身，發佈就是在裡面提交）與使用者的來源 clone。
// 不用 bare repo 加 push：git-guard 會擋下對 release 的推送，測試不繞過它。
function setup() {
  const dir = path.join(ROOT, `case${++seq}`);
  const work = path.join(dir, 'work');
  const clone = path.join(dir, 'clone');
  fs.mkdirSync(dir, { recursive: true });
  sh(dir, 'init', '-q', '-b', 'release', work);
  sh(work, 'config', 'user.email', 't@example.com');
  sh(work, 'config', 'user.name', 't');
  write(work, 'stack/elf-a/SKILL.md', 'a1\n');
  write(work, 'agents/elf-x.md', 'x1\n');
  write(work, 'agents/README.md', 'readme\n');
  write(work, '.metadata.json', '{}\n');
  sh(work, 'add', '-A');
  sh(work, 'commit', '-q', '-m', 'init');
  sh(dir, 'clone', '-q', '-b', 'release', work, clone);
  const fake = path.join(dir, 'fake-skillshare.cjs');
  const calls = path.join(dir, 'calls.log');
  const statusFile = path.join(dir, 'status.json');
  const failFile = path.join(dir, 'fail.txt');
  const targetsFile = path.join(dir, 'targets.json');
  // 假的 skillshare：status --json 印出 status.json 的內容、target list --json 印出 targets.json，都不記錄（檔案不存在時回 1）；
  // 其他指令記到 calls.log，fail.txt 寫著同一行指令時回 1。
  fs.writeFileSync(fake, [
    "const fs = require('fs');",
    "const a = process.argv.slice(2).join(' ');",
    `if (a === 'status --json') { try { process.stdout.write(fs.readFileSync(${JSON.stringify(statusFile)}, 'utf8')); } catch { process.exit(1); } process.exit(0); }`,
    `if (a === 'target list --json') { try { process.stdout.write(fs.readFileSync(${JSON.stringify(targetsFile)}, 'utf8')); } catch { process.exit(1); } process.exit(0); }`,
    `fs.appendFileSync(${JSON.stringify(calls)}, a + '\\n');`,
    `let fail = ''; try { fail = fs.readFileSync(${JSON.stringify(failFile)}, 'utf8').trim(); } catch { /* 沒有要失敗的指令 */ }`,
    "if (fail === a) { process.stderr.write('boom\\n'); process.exit(1); }",
  ].join('\n') + '\n');
  return { dir, work, clone, calls, fake, statusFile, failFile, targetsFile, state: path.join(dir, 'state') };
}

function publish(c, files, message = 'change') {
  for (const [rel, text] of Object.entries(files)) {
    if (text === null) fs.rmSync(path.join(c.work, rel));
    else write(c.work, rel, text);
  }
  sh(c.work, 'add', '-A');
  sh(c.work, 'commit', '-q', '-m', message);
}

function runUpdate(c) {
  const r = spawnSync(process.execPath, [SCRIPT], {
    encoding: 'utf8',
    env: { ...process.env, ELF_AUTO_UPDATE_TOKEN_FILE: path.join(c.dir, 'no-token'), ELF_AUTO_UPDATE_SOURCE: c.clone, ELF_AUTO_UPDATE_STATE: c.state, ELF_AUTO_UPDATE_SKILLSHARE: c.fake, ELF_AUTO_UPDATE_NO_NOTIFY: '1', ELF_AUTO_UPDATE_NOTIFY_LOG: path.join(c.dir, 'notify.log') },
  });
  assert.strictEqual(r.status, 0, r.stderr);
  return JSON.parse(fs.readFileSync(path.join(c.state, 'last-result.json'), 'utf8'));
}

// 與 skillshare 0.38.7 的 `skillshare status --json` 同形狀（2026-12-20 實際輸出的 agents 一段）。
const statusJson = (source) => JSON.stringify({ source: { path: '/x', exists: true }, agents: { source, exists: true, count: 10, targets: [{ name: 'claude', path: '/y', expected: 10, linked: 10, drift: false }] }, version: '0.38.7' });
const calls = (c) => (fs.existsSync(c.calls) ? fs.readFileSync(c.calls, 'utf8').trim().split('\n') : []);
const notices = (c) => (fs.existsSync(path.join(c.dir, 'notify.log')) ? fs.readFileSync(path.join(c.dir, 'notify.log'), 'utf8').trim().split('\n') : []);
// 有更新就固定跑這三個官方同步指令，順序固定（skills、agents、extras），不由腳本判斷哪個要跑。
const ALL = ['sync', 'sync agents', 'sync extras'];
const read = (c, rel) => fs.readFileSync(path.join(c.clone, rel), 'utf8');

const tests = {
  'T01 沒有新提交：不動任何東西'() {
    const c = setup();
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'current');
    assert.deepStrictEqual(calls(c), []);
  },
  'T02 既有 skill 被修改：快轉，並跑三個官方同步指令'() {
    const c = setup();
    publish(c, { 'stack/elf-a/SKILL.md': 'a2\n' });
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'updated');
    assert.strictEqual(read(c, 'stack/elf-a/SKILL.md'), 'a2\n');
    assert.deepStrictEqual(calls(c), ALL);
    assert.deepStrictEqual(r.steps, ['skillshare sync', 'skillshare sync agents', 'skillshare sync extras']);
  },
  'T03 新增 skill 資料夾：一樣跑三個官方同步指令'() {
    const c = setup();
    publish(c, { 'stack/elf-b/SKILL.md': 'b1\n' });
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'updated');
    assert.deepStrictEqual(calls(c), ALL);
  },
  'T04 移除 skill 資料夾與 .skillignore 變動：每個指令只跑一次'() {
    const c = setup();
    publish(c, { 'stack/elf-a/SKILL.md': null, '.skillignore': 'x\n' });
    runUpdate(c);
    assert.deepStrictEqual(calls(c), ALL);
  },
  'T05 agents 變動：由 skillshare sync agents 同步，不自己複製檔案'() {
    const c = setup();
    publish(c, { 'agents/elf-x.md': 'x2\n' });
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'updated');
    assert.deepStrictEqual(calls(c), ALL);
  },
  'T21 skillshare sync agents 失敗：記為失敗並寫出原因，其他兩個照跑'() {
    const c = setup();
    fs.writeFileSync(c.failFile, 'sync agents\n');
    publish(c, { 'agents/elf-x.md': 'x2\n' });
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'failed');
    assert.deepStrictEqual(r.warnings, ['skillshare sync agents 失敗：boom']);
    assert.deepStrictEqual(calls(c), ALL);
    assert.deepStrictEqual(r.steps, ['skillshare sync', 'skillshare sync extras']);
  },
  'T22 agents 來源不是本 clone 的 agents/：列為需手動；改對後清空；查不到來源時不列'() {
    const c = setup();
    const hint = `把 skillshare 設定檔的 sources.agents 改成 ${path.join(fs.realpathSync(c.clone), 'agents')}，再跑 skillshare sync agents --force（README 第 5 步）`;
    assert.deepStrictEqual(runUpdate(c).manual, []);
    fs.writeFileSync(c.statusFile, statusJson(path.join(c.dir, 'elsewhere')));
    assert.deepStrictEqual(runUpdate(c).manual, [hint]);
    publish(c, { 'agents/elf-x.md': 'x2\n' });
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'updated');
    assert.deepStrictEqual(r.manual, [hint]);
    fs.writeFileSync(c.statusFile, statusJson(path.join(c.clone, 'agents')));
    assert.deepStrictEqual(runUpdate(c).manual, []);
  },
  'T23 agents 來源只有大小寫不同（Windows、macOS 的檔案系統不分大小寫）：不列為需手動'() {
    const c = setup();
    const agents = path.join(c.clone, 'agents');
    const other = path.join(path.dirname(agents), 'AGENTS');
    // 檔案系統分大小寫時（多數 Linux），大小寫不同就是另一個路徑，這個案例不適用。
    if (!fs.existsSync(other)) return;
    fs.writeFileSync(c.statusFile, statusJson(other));
    assert.deepStrictEqual(runUpdate(c).manual, []);
  },
  'T24 目標不是 standard 命名：列為需手動；全部改好後清空；查不到目標時不列'() {
    const c = setup();
    // 與 skillshare 0.38.7 的 `skillshare target list --json` 同形狀（2026-12-20 實際輸出，只留用到的欄位）。
    const targets = (pairs) => JSON.stringify({ targets: pairs.map(([name, targetNaming]) => ({ name, mode: 'merge', targetNaming })) });
    assert.deepStrictEqual(runUpdate(c).manual, []);
    fs.writeFileSync(c.targetsFile, targets([['claude', 'flat'], ['codex', 'standard'], ['qwen', 'prefixed']]));
    assert.deepStrictEqual(runUpdate(c).manual, ['把這些目標改成 standard 命名：claude、qwen（每一個執行 skillshare target <名稱> --target-naming standard，再跑 skillshare sync；README 第 4 步）']);
    // 沒有 targetNaming 欄位：讀不到命名，不當成 standard（與插件「檢查設定」相同）。
    fs.writeFileSync(c.targetsFile, JSON.stringify({ targets: [{ name: 'claude', mode: 'merge' }, { name: 'codex', targetNaming: 'standard' }] }));
    assert.deepStrictEqual(runUpdate(c).manual, ['把這些目標改成 standard 命名：claude（命名未知）（每一個執行 skillshare target <名稱> --target-naming standard，再跑 skillshare sync；README 第 4 步）']);
    fs.writeFileSync(c.targetsFile, targets([['claude', 'standard'], ['codex', 'standard']]));
    assert.deepStrictEqual(runUpdate(c).manual, []);
    fs.writeFileSync(c.targetsFile, 'not json');
    assert.deepStrictEqual(runUpdate(c).manual, []);
  },
  'T06 extras 變動：由 skillshare sync extras 同步'() {
    const c = setup();
    publish(c, { 'extras/agents-md/AGENTS.md': 'g\n' });
    runUpdate(c);
    assert.deepStrictEqual(calls(c), ALL);
  },
  'T07 來源 clone 不在 release：略過，不 fetch 也不改檔'() {
    const c = setup();
    sh(c.clone, 'switch', '-q', '-c', 'feat/e-1-x');
    publish(c, { 'stack/elf-a/SKILL.md': 'a2\n' });
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'skipped');
    assert.strictEqual(read(c, 'stack/elf-a/SKILL.md'), 'a1\n');
  },
  'T08 本機改了會衝突的檔：失敗並保留本機改動'() {
    const c = setup();
    write(c.clone, 'stack/elf-a/SKILL.md', 'local\n');
    publish(c, { 'stack/elf-a/SKILL.md': 'a2\n' });
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'failed');
    assert.strictEqual(read(c, 'stack/elf-a/SKILL.md'), 'local\n');
  },
  'T09 只有 .metadata.json 被改：還原後快轉'() {
    const c = setup();
    write(c.clone, '.metadata.json', '{"local":1}\n');
    publish(c, { '.metadata.json': '{"v":2}\n' });
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'updated');
    assert.strictEqual(read(c, '.metadata.json'), '{"v":2}\n');
  },
  'T10 本機有未推送的提交：失敗，不 reset'() {
    const c = setup();
    sh(c.clone, 'config', 'user.email', 't@example.com');
    sh(c.clone, 'config', 'user.name', 't');
    write(c.clone, 'local.txt', 'l\n');
    sh(c.clone, 'add', '-A');
    sh(c.clone, 'commit', '-q', '-m', 'local');
    const head = sh(c.clone, 'rev-parse', 'HEAD');
    publish(c, { 'stack/elf-a/SKILL.md': 'a2\n' });
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'failed');
    assert.strictEqual(sh(c.clone, 'rev-parse', 'HEAD'), head);
  },
  'T12 有 v* tag：只更新到版號最大的 tag，不拿之後還沒發版的提交'() {
    const c = setup();
    publish(c, { 'stack/elf-a/SKILL.md': 'a2\n' });
    sh(c.work, 'tag', 'v1.9.0');
    publish(c, { 'stack/elf-a/SKILL.md': 'a3\n' });
    sh(c.work, 'tag', 'v1.10.0');
    publish(c, { 'stack/elf-a/SKILL.md': 'unreleased\n' });
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'updated');
    assert.strictEqual(r.version, 'v1.10.0');
    assert.strictEqual(read(c, 'stack/elf-a/SKILL.md'), 'a3\n');
  },
  'T13 打了新 tag：下一次檢查更新到新版本；沒有新 tag 就不動'() {
    const c = setup();
    publish(c, { 'stack/elf-a/SKILL.md': 'a2\n' });
    sh(c.work, 'tag', 'v1.0.0');
    runUpdate(c);
    publish(c, { 'stack/elf-a/SKILL.md': 'a3\n' });
    assert.strictEqual(runUpdate(c).status, 'current');
    assert.strictEqual(read(c, 'stack/elf-a/SKILL.md'), 'a2\n');
    sh(c.work, 'tag', 'v1.0.1');
    const r = runUpdate(c);
    assert.strictEqual(r.version, 'v1.0.1');
    assert.strictEqual(read(c, 'stack/elf-a/SKILL.md'), 'a3\n');
  },
  'T14 本機已經比第一個 tag 新：視為最新，不倒退'() {
    const c = setup();
    publish(c, { 'stack/elf-a/SKILL.md': 'a2\n' });
    sh(c.work, 'tag', 'v1.0.0');
    publish(c, { 'stack/elf-a/SKILL.md': 'a3\n' });
    sh(c.clone, 'pull', '-q', '--ff-only');
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'current');
    assert.strictEqual(read(c, 'stack/elf-a/SKILL.md'), 'a3\n');
  },
  'T15 --set-token 從管線讀入：檔案權限 600，--status 不印出 token'() {
    const c = setup();
    const tokenFile = path.join(c.dir, 'cfg', 'token');
    const env = { ...process.env, ELF_AUTO_UPDATE_TOKEN_FILE: tokenFile, ELF_AUTO_UPDATE_SOURCE: c.clone, ELF_AUTO_UPDATE_STATE: c.state };
    const set = spawnSync(process.execPath, [SCRIPT, '--set-token'], { encoding: 'utf8', env, input: 'fake-token-value\n' });
    assert.strictEqual(set.status, 0, set.stderr);
    assert.strictEqual(fs.readFileSync(tokenFile, 'utf8'), 'fake-token-value\n');
    if (process.platform !== 'win32') assert.strictEqual(fs.statSync(tokenFile).mode & 0o777, 0o600);
    const st = spawnSync(process.execPath, [SCRIPT, '--status'], { encoding: 'utf8', env });
    assert.ok(st.stdout.includes('token：已設定'));
    assert.ok(!(set.stdout + st.stdout).includes('fake-token-value'));
  },
  'T16 啟動器：只在 release、沒有本機提交、腳本未改動時才執行 clone 裡的腳本'() {
    const c = setup();
    const marker = path.join(c.dir, 'marker');
    const body = (tag) => `require('fs').appendFileSync(${JSON.stringify(marker)}, '${tag}\\n');\n`;
    publish(c, { 'scripts/elf-auto-update.cjs': body('released') });
    sh(c.clone, 'pull', '-q', '--ff-only');
    const launcher = path.join(c.dir, 'cfg', 'launcher.cjs');
    const w = spawnSync(process.execPath, [SCRIPT, '--write-launcher'], { encoding: 'utf8', env: { ...process.env, ELF_AUTO_UPDATE_SOURCE: c.clone, ELF_AUTO_UPDATE_LAUNCHER: launcher } });
    assert.strictEqual(w.status, 0, w.stderr);
    const launch = () => spawnSync(process.execPath, [launcher], { encoding: 'utf8' });
    const marks = () => (fs.existsSync(marker) ? fs.readFileSync(marker, 'utf8').trim().split('\n') : []);
    launch();
    assert.deepStrictEqual(marks(), ['released']);
    // 未提交的改動
    write(c.clone, 'scripts/elf-auto-update.cjs', body('dirty'));
    launch();
    assert.deepStrictEqual(marks(), ['released']);
    sh(c.clone, 'checkout', '-q', '--', 'scripts/elf-auto-update.cjs');
    // 簽出別的分支，上面有改過的腳本
    sh(c.clone, 'config', 'user.email', 't@example.com');
    sh(c.clone, 'config', 'user.name', 't');
    sh(c.clone, 'switch', '-q', '-c', 'feat/e-2-review');
    write(c.clone, 'scripts/elf-auto-update.cjs', body('branch'));
    sh(c.clone, 'commit', '-q', '-am', 'branch change');
    launch();
    assert.deepStrictEqual(marks(), ['released']);
    // release 上有沒推送的本機提交
    sh(c.clone, 'switch', '-q', 'release');
    sh(c.clone, 'merge', '-q', '--ff-only', 'feat/e-2-review');
    launch();
    assert.deepStrictEqual(marks(), ['released']);
  },
  'T17 新版本登記了還沒裝的追蹤倉庫：快轉後列為需手動，已裝的不列'() {
    const c = setup();
    fs.mkdirSync(path.join(c.clone, '_present'));
    const meta = { entries: { _present: { tracked: true }, _missing: { tracked: true }, 'tools/copied': { source: 'x' } } };
    publish(c, { '.metadata.json': JSON.stringify(meta) + '\n' });
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'updated');
    assert.deepStrictEqual(r.manual, ['安裝 _missing（README「新同事：第一次安裝」第 2-1～2-3 步裡對應那一小步的全部指令），再跑 skillshare sync']);
  },
  'T18 已是最新但追蹤倉庫還沒裝：仍列為需手動；裝好後清單清空'() {
    const c = setup();
    publish(c, { '.metadata.json': JSON.stringify({ entries: { _missing: { tracked: true } } }) + '\n' });
    runUpdate(c);
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'current');
    assert.strictEqual(r.manual.length, 1);
    fs.mkdirSync(path.join(c.clone, '_missing'));
    assert.deepStrictEqual(runUpdate(c).manual, []);
  },
  'T19 .metadata.json 不是 JSON：不列追蹤倉庫，更新照常'() {
    const c = setup();
    publish(c, { '.metadata.json': 'not json\n' });
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'updated');
    assert.deepStrictEqual(r.manual, []);
  },
  'T20 需手動清單的通知：同一份清單只通知一次，清空不通知，改變再通知；fetch 失敗後再通知一次'() {
    const c = setup();
    publish(c, { '.metadata.json': JSON.stringify({ entries: { _missing: { tracked: true } } }) + '\n' });
    runUpdate(c); // updated：已更新，另需手動
    assert.strictEqual(notices(c).length, 1);
    assert.ok(notices(c)[0].startsWith('已更新，另需手動：安裝 _missing'));
    assert.strictEqual(runUpdate(c).status, 'current'); // 清單和上次相同：不通知
    runUpdate(c);
    assert.strictEqual(notices(c).length, 1);
    fs.mkdirSync(path.join(c.clone, '_missing'));
    assert.deepStrictEqual(runUpdate(c).manual, []); // 清單清空：不通知
    assert.strictEqual(notices(c).length, 1);
    fs.rmdirSync(path.join(c.clone, '_missing'));
    runUpdate(c); // 清單又出現：通知
    assert.strictEqual(notices(c).length, 2);
    assert.ok(notices(c)[1].startsWith('另需手動：安裝 _missing'));
    // 決定：fetch 失敗的結果沒有 manual，之後恢復成 current 時會再通知一次清單（加上失敗本身的一次通知）。
    const url = sh(c.clone, 'remote', 'get-url', 'origin');
    sh(c.clone, 'remote', 'set-url', 'origin', path.join(c.dir, 'no-such-origin'));
    assert.strictEqual(runUpdate(c).status, 'failed');
    sh(c.clone, 'remote', 'set-url', 'origin', url);
    assert.strictEqual(runUpdate(c).status, 'current');
    const n = notices(c);
    assert.strictEqual(n.length, 4);
    assert.ok(n[2].startsWith('自動更新失敗'));
    assert.ok(n[3].startsWith('另需手動：安裝 _missing'));
  },
  'T11 git-guard 與 hooks 變動：列為需手動'() {
    const c = setup();
    publish(c, { 'scripts/git-guard/pre-push': 'p\n', 'scripts/elf-guard.hooks.yaml': 'h\n' });
    const r = runUpdate(c);
    assert.strictEqual(r.status, 'updated');
    assert.strictEqual(r.manual.length, 2);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try {
    fn();
    console.log(`PASS ${name}`);
  } catch (err) {
    failed += 1;
    console.log(`FAIL ${name}\n     ${err.message.split('\n')[0]}`);
  }
}
fs.rmSync(ROOT, { recursive: true, force: true });
console.log(`${Object.keys(tests).length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
