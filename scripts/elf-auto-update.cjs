'use strict';
// elf-auto-update：讓每台電腦自動拿到最新發佈版本的團隊規範。
// 更新目標是 origin/release 上版號最大的 v* tag（例 v1.4.0）；還沒有任何 v* tag 時才跟 origin/release 的最新提交。
// 用法（在 skillshare 的來源 clone 裡執行；來源路徑看 `skillshare status` 的 Source）：
//   node scripts/elf-auto-update.cjs             檢查一次：有新版本就快轉，再跑 skillshare sync、sync agents、sync extras
//   node scripts/elf-auto-update.cjs --install   註冊系統排程（macOS launchd／Windows 工作排程器／Linux crontab），每 30 分鐘跑一次
//   node scripts/elf-auto-update.cjs --uninstall 移除排程
//   node scripts/elf-auto-update.cjs --status    顯示排程與上次結果
//   node scripts/elf-auto-update.cjs --set-token 存一個唯讀 token，repo 改成私有後排程用它抓取（從鍵盤輸入，不顯示、不進指令列）
//   node scripts/elf-auto-update.cjs --clear-token 刪掉存的 token
// 只在來源 clone 簽出 release 時動作；只快轉（--ff-only），不 reset、不 force、不 push。
// 不更新 _superpowers、_openspec、_vuejs-ai-skills、skillshare CLI、git-guard 與 hooks：這些仍由人決定後手動更新。
// .metadata.json 登記了、這台電腦卻還沒裝的追蹤倉庫，每次檢查都列為「另需手動」（快轉不會幫你裝）。

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const BRANCH = 'release';
const INTERVAL_SEC = 1800;
const LABEL = 'tw.elf.skillshare-auto-update';
const TASK_NAME = 'ElfSkillshareAutoUpdate';
const CRON_MARK = '# elf-skillshare-auto-update';
const SOURCE = path.resolve(process.env.ELF_AUTO_UPDATE_SOURCE || path.join(__dirname, '..'));
const STATE_DIR = path.resolve(process.env.ELF_AUTO_UPDATE_STATE || path.join(os.homedir(), '.cache', 'elf-skillshare-auto-update'));
const RESULT_FILE = path.join(STATE_DIR, 'last-result.json');
const LOG_FILE = path.join(STATE_DIR, 'auto-update.log');
const LOCK_DIR = path.join(STATE_DIR, 'lock');
const SELF = path.join(SOURCE, 'scripts', 'elf-auto-update.cjs');
const LAUNCHER_FILE = path.resolve(process.env.ELF_AUTO_UPDATE_LAUNCHER || path.join(os.homedir(), '.config', 'elf-skillshare-auto-update', 'launcher.cjs'));
const TOKEN_FILE = path.resolve(process.env.ELF_AUTO_UPDATE_TOKEN_FILE || path.join(os.homedir(), '.config', 'elf-skillshare-auto-update', 'token'));

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { cwd: SOURCE, encoding: 'utf8', windowsHide: true, ...opts });
  return { code: r.status === null ? 1 : r.status, out: (r.stdout || '').trim(), err: (r.stderr || '').trim() || (r.error ? r.error.message : '') };
}

function readToken() {
  try { return fs.readFileSync(TOKEN_FILE, 'utf8').trim(); } catch { return ''; }
}

// 排程沒有人可以回答帳密提示，所以一律不提示；抓不到就當失敗記錄。
// token 用環境變數帶給 git（GIT_CONFIG_*），不放進指令列，也不寫進 remote 網址或 .git/config。
function gitEnv(withToken) {
  const env = { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' };
  const token = withToken ? readToken() : '';
  if (token) {
    env.GIT_CONFIG_COUNT = '1';
    env.GIT_CONFIG_KEY_0 = 'http.https://github.com/.extraheader';
    env.GIT_CONFIG_VALUE_0 = `Authorization: Basic ${Buffer.from(`x-access-token:${token}`).toString('base64')}`;
  }
  return env;
}

function git(...args) {
  return run('git', ['-c', 'core.quotepath=false', ...args], { env: gitEnv(args[0] === 'fetch') });
}

// 更新目標：origin/release 上版號最大的 v* tag；沒有任何 v* tag 時回傳 origin/release。
function resolveTarget() {
  const tags = git('tag', '--merged', `origin/${BRANCH}`, '--list', 'v*', '--sort=-v:refname').out.split('\n').filter(Boolean);
  const version = tags[0] || null;
  const ref = version ? `refs/tags/${version}^{commit}` : `origin/${BRANCH}`;
  return { version, commit: git('rev-parse', ref).out };
}

// 測試時把 ELF_AUTO_UPDATE_SKILLSHARE 指到一支 .cjs，就不會碰到真的 skillshare。
function skillshare(...args) {
  const fake = process.env.ELF_AUTO_UPDATE_SKILLSHARE;
  if (fake) return run(process.execPath, [fake, ...args]);
  return run('skillshare', args, { shell: process.platform === 'win32' });
}

function log(line) {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  let old = '';
  try { old = fs.readFileSync(LOG_FILE, 'utf8'); } catch { /* 第一次執行沒有 log */ }
  const lines = (old + `${new Date().toISOString()} ${line}\n`).split('\n');
  fs.writeFileSync(LOG_FILE, lines.slice(-400).join('\n'));
}

function readResult() {
  try { return JSON.parse(fs.readFileSync(RESULT_FILE, 'utf8')); } catch { return null; }
}

// 測試時把 ELF_AUTO_UPDATE_NOTIFY_LOG 指到一個檔，通知改成附加寫進檔案，不跳系統通知。
function notify(message) {
  const notifyLog = process.env.ELF_AUTO_UPDATE_NOTIFY_LOG;
  if (notifyLog) return fs.appendFileSync(notifyLog, message + '\n');
  if (process.platform !== 'darwin' || process.env.ELF_AUTO_UPDATE_NO_NOTIFY) return;
  spawnSync('osascript', ['-e', `display notification ${JSON.stringify(message)} with title "skillshare 團隊規範"`]);
}

function finish(result) {
  const previous = readResult();
  const full = { time: new Date().toISOString(), source: SOURCE, ...result };
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(RESULT_FILE, JSON.stringify(full, null, 2) + '\n');
  log(`${full.status}: ${full.message}`);
  // 失敗只在「剛變成失敗」時通知一次，不每 30 分鐘吵一次。
  if (full.status === 'failed' && (!previous || previous.status !== 'failed')) notify(`自動更新失敗：${full.message}`);
  if (full.status === 'updated' && full.manual && full.manual.length) notify(`已更新，另需手動：${full.manual.join('、')}`);
  // 已是最新時，手動清單和上次不同才通知，不每 30 分鐘吵一次。
  const manualText = (r) => (r && r.manual ? r.manual.join('、') : '');
  if (full.status === 'current' && manualText(full) && manualText(full) !== manualText(previous)) notify(`另需手動：${manualText(full)}`);
  return full;
}

// 追蹤倉庫（.metadata.json 裡 tracked: true，例 _superpowers）由 .gitignore 排除，每台電腦要自己裝（README 第 2-1～2-3 步）。
// 裝好的新 skill 資料夾要 skillshare sync 才會進到 AI 工具；自動更新只在下一個新版本快轉後才跑 sync，手動裝好時不會立刻跑，所以提醒裡一併寫出。
// 新版本新增一個追蹤倉庫時，快轉只帶來它的登記，不會裝它；所以列出登記了、磁碟上卻沒有的，提醒手動安裝。
function missingTrackedRepos() {
  let entries;
  try { entries = JSON.parse(fs.readFileSync(path.join(SOURCE, '.metadata.json'), 'utf8')).entries; } catch { return []; }
  if (!entries || typeof entries !== 'object') return [];
  return Object.keys(entries)
    .filter((name) => entries[name] && entries[name].tracked === true && !fs.existsSync(path.join(SOURCE, name)))
    .sort()
    .map((name) => `安裝 ${name}（README「新同事：第一次安裝」第 2-1～2-3 步裡對應那一小步的全部指令），再跑 skillshare sync`);
}

// agents 由 skillshare 同步，來源要是本 clone 的 agents/（README 第 5 步）。來源還指向別處的電腦，
// skillshare sync agents 一樣回報成功，團隊 agent 卻不會更新，所以每次檢查都比對一次，不一致就列為「另需手動」。
// 查不到來源（skillshare 沒裝、輸出不是 JSON、沒有 agents.source）時不列：無法判斷就不亂提醒。
function agentsSourceProblem() {
  const r = skillshare('status', '--json');
  if (r.code !== 0) return [];
  let source;
  try { source = JSON.parse(r.out).agents.source; } catch { return []; }
  if (typeof source !== 'string' || !source) return [];
  // skillshare status --json 的實際輸出（0.38.7，2026-12-20）：{ "agents": { "source": "<路徑>", "exists": true, "count": 10, "targets": [...] } }
  // 用 realpathSync.native：它回傳磁碟上實際的大小寫，JS 版的 realpathSync 不會。Windows 與 macOS 的檔案系統
  // 預設不分大小寫，設定檔寫 e:/work/... 而 clone 在 E:\work\... 時，不統一就會每次檢查都誤報。
  const real = (p) => { try { return fs.realpathSync.native(p); } catch { return path.resolve(p); } };
  // 路徑不存在時 native 會失敗、退回原字串，所以 Windows 另外不分大小寫比對（磁碟代號 c: 與 C:）。
  const key = (p) => (process.platform === 'win32' ? real(p).toLowerCase() : real(p));
  const want = real(path.join(SOURCE, 'agents'));
  if (key(source) === key(want)) return [];
  return [`把 skillshare 設定檔的 sources.agents 改成 ${want}，再跑 skillshare sync agents --force（README 第 5 步）`];
}

// 每個目標都要用 standard 命名（AGENTS.md「Targets use standard naming」，Eddie 2026-12-20）：規範、agent、機器人寫的是
// skill 自己的名稱（elf-team-rule），flat 命名的目標上只有 workflow__elf-team-rule，照規範載入會找不到。
// 只提醒、不替使用者改設定。查不到（skillshare 沒裝、輸出不是 JSON、沒有 targets）時不列。
// 目標沒有 targetNaming 欄位時也列（寫成「未知」），和插件「檢查設定」一致：讀不到命名不等於 standard。
function namingProblem() {
  const r = skillshare('target', 'list', '--json');
  if (r.code !== 0) return [];
  let targets;
  // skillshare target list --json 的實際輸出（0.38.7，2026-12-20）：{ "targets": [{ "name": "claude", "targetNaming": "flat", ... }] }
  try { targets = JSON.parse(r.out).targets; } catch { return []; }
  if (!Array.isArray(targets)) return [];
  const wrong = targets
    .filter((t) => t && typeof t.name === 'string' && t.targetNaming !== 'standard')
    .map((t) => (typeof t.targetNaming === 'string' ? t.name : `${t.name}（命名未知）`));
  if (!wrong.length) return [];
  return [`把這些目標改成 standard 命名：${wrong.join('、')}（每一個執行 skillshare target <名稱> --target-naming standard，再跑 skillshare sync；README 第 4 步）`];
}

function manualSteps() {
  return [...missingTrackedRepos(), ...agentsSourceProblem(), ...namingProblem()];
}

function update() {
  if (!fs.existsSync(path.join(SOURCE, '.git'))) return finish({ status: 'skipped', message: `${SOURCE} 不是 git clone` });
  const branch = git('rev-parse', '--abbrev-ref', 'HEAD').out;
  if (branch !== BRANCH) return finish({ status: 'skipped', message: `來源 clone 在 ${branch}，不是 ${BRANCH}，不自動更新` });

  const fetch = git('fetch', '--quiet', '--tags', 'origin', BRANCH);
  if (fetch.code !== 0) {
    const hint = readToken() ? '檢查 token 是否過期或權限不足' : 'repo 是私有時先執行 --set-token';
    return finish({ status: 'failed', message: `git fetch 失敗（${hint}）：${fetch.err.split('\n')[0]}` });
  }
  const before = git('rev-parse', 'HEAD').out;
  const { version, commit: target } = resolveTarget();
  const label = version || target.slice(0, 7);
  // 本機已經在目標版本，或比它新（例如剛開始打 tag 時，本機先前跟的是 release 的最新提交）。
  if (before === target || git('merge-base', '--is-ancestor', target, before).code === 0) {
    return finish({ status: 'current', message: `已是最新（${label}）`, head: before, version, manual: manualSteps() });
  }

  // 新電腦安裝 _openspec 時會改到 .metadata.json（README 第 2-2 步）；只有它被改動時照 README 還原，其他改動一律不碰。
  const dirty = git('status', '--porcelain', '--untracked-files=no').out.split('\n').filter(Boolean);
  // run() 會去掉輸出頭尾的空白，第一行的狀態欄可能少一格，所以不用固定欄位切。
  if (dirty.length === 1 && dirty[0].replace(/^\s*\S+\s+/, '') === '.metadata.json') {
    git('restore', '.metadata.json');
    log('已還原 .metadata.json（README 第 2-2 步的已知情況）');
  }
  const merge = git('merge', '--ff-only', '--quiet', target);
  if (merge.code !== 0) {
    return finish({ status: 'failed', message: `無法快轉到 ${label}：來源 clone 有本機改動或提交。在來源目錄執行 git status 檢查`, detail: merge.err });
  }

  const changes = git('diff', '--name-status', before, target).out.split('\n').filter(Boolean).map((l) => l.split('\t'));
  const paths = changes.flatMap((c) => c.slice(1));
  const steps = [];
  const warnings = [];
  const manual = [];

  // 同步一律交給 skillshare 的官方指令，有更新就三個都跑，不由本腳本判斷哪個需要（Eddie 2026-12-20：
  // skillshare 的事用官方語法）。不用 skillshare pull：它跟 release 的最新提交、不看 v* tag，本機有提交時
  // 會自動產生合併提交，也只同步 skills（2026-12-20 用暫存 repo 實測，skillshare 0.38.7）。
  // 不用 sync --all：它還會同步 MCP 與 hooks，可能改到每台電腦自己的設定。
  for (const args of [['sync'], ['sync', 'agents'], ['sync', 'extras']]) {
    const name = `skillshare ${args.join(' ')}`;
    const r = skillshare(...args);
    if (r.code === 0) steps.push(name);
    else warnings.push(`${name} 失敗：${(r.err || r.out).split('\n')[0]}`);
  }
  if (paths.some((p) => p.startsWith('scripts/git-guard/'))) manual.push('重跑 sh scripts/git-guard/install.sh');
  if (paths.some((p) => p.endsWith('.hooks.yaml'))) manual.push('重裝團隊 hook（README 第 7 步）');
  manual.push(...manualSteps());

  const status = warnings.length ? 'failed' : 'updated';
  const message = `${before.slice(0, 7)} → ${label}（${changes.length} 個檔案）` + (steps.length ? `；${steps.join('、')}` : '') + (warnings.length ? `；${warnings.join('；')}` : '');
  return finish({ status, message, head: target, version, previous: before, steps, warnings, manual });
}

function withLock(fn) {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  try {
    fs.mkdirSync(LOCK_DIR);
  } catch {
    // 超過 10 分鐘的鎖視為上一次執行異常結束留下的。
    let age = 0;
    try { age = Date.now() - fs.statSync(LOCK_DIR).mtimeMs; } catch { /* 鎖剛被釋放 */ }
    if (age < 600000) return null;
    fs.rmSync(LOCK_DIR, { recursive: true, force: true });
    fs.mkdirSync(LOCK_DIR);
  }
  try { return fn(); } finally { fs.rmSync(LOCK_DIR, { recursive: true, force: true }); }
}

// ---- 排程 ----

// 排程執行的是這支啟動器，不是 clone 裡的腳本。啟動器在 --install 時寫到 clone 外面，之後不隨簽出內容改變。
// 它先確認三件事才執行 clone 裡的 elf-auto-update.cjs；任何一項不成立就什麼都不執行：
//   ① clone 簽出的是 release；② HEAD 已經在 origin/release 裡（沒有本機提交）；③ 腳本與 HEAD 的版本相同（沒有未提交的改動）。
// 為什麼：分支檢查若只寫在 clone 裡的腳本內，簽出別人的分支來看時，排程就會執行那條分支上的程式。
function launcherSource(source) {
  return `'use strict';
// 由 elf-auto-update.cjs --install 產生，請勿手改；要更新就重跑 --install。
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const SOURCE = ${JSON.stringify(source)};
const REL = 'scripts/elf-auto-update.cjs';
const git = (...args) => spawnSync('git', ['-C', SOURCE, ...args], { encoding: 'utf8', windowsHide: true });
const branch = git('symbolic-ref', '--quiet', '--short', 'HEAD');
if (branch.status !== 0 || branch.stdout.trim() !== ${JSON.stringify(BRANCH)}) process.exit(0);
if (git('merge-base', '--is-ancestor', 'HEAD', 'origin/${BRANCH}').status !== 0) process.exit(0);
if (git('diff', '--quiet', 'HEAD', '--', REL).status !== 0) process.exit(0);
const r = spawnSync(process.execPath, [path.join(SOURCE, REL)], { stdio: 'inherit', windowsHide: true });
process.exit(r.status === null ? 1 : r.status);
`;
}

function writeLauncher() {
  fs.mkdirSync(path.dirname(LAUNCHER_FILE), { recursive: true, mode: 0o700 });
  fs.writeFileSync(LAUNCHER_FILE, launcherSource(SOURCE), { mode: 0o600 });
  return LAUNCHER_FILE;
}

function plistPath() {
  return path.join(os.homedir(), 'Library', 'LaunchAgents', `${LABEL}.plist`);
}

function xml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function install() {
  const branch = git('rev-parse', '--abbrev-ref', 'HEAD').out;
  if (branch !== BRANCH) console.log(`注意：這個 clone 目前在 ${branch}。排程會照裝，但只有簽出 ${BRANCH} 時才會自動更新。`);
  fs.mkdirSync(STATE_DIR, { recursive: true });
  const launcher = writeLauncher();
  if (process.platform === 'darwin') {
    // launchd 的 PATH 很短，找不到 git、skillshare；把安裝當下的 PATH 寫進去。
    const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key><array><string>${xml(process.execPath)}</string><string>${xml(launcher)}</string></array>
  <key>EnvironmentVariables</key><dict><key>PATH</key><string>${xml(process.env.PATH || '')}</string></dict>
  <key>StartInterval</key><integer>${INTERVAL_SEC}</integer>
  <key>RunAtLoad</key><true/>
  <key>StandardOutPath</key><string>${xml(path.join(STATE_DIR, 'launchd.out'))}</string>
  <key>StandardErrorPath</key><string>${xml(path.join(STATE_DIR, 'launchd.err'))}</string>
</dict></plist>
`;
    fs.mkdirSync(path.dirname(plistPath()), { recursive: true });
    fs.writeFileSync(plistPath(), plist);
    const domain = `gui/${os.userInfo().uid}`;
    run('launchctl', ['bootout', domain, plistPath()]);
    const r = run('launchctl', ['bootstrap', domain, plistPath()]);
    if (r.code !== 0) throw new Error(`launchctl bootstrap 失敗：${r.err}`);
    console.log(`已註冊 launchd 排程 ${LABEL}（每 ${INTERVAL_SEC / 60} 分鐘，登入時也跑一次）`);
  } else if (process.platform === 'win32') {
    // 用 wscript 隱藏視窗執行，不然每 30 分鐘會閃一個主控台視窗。
    const vbs = path.join(STATE_DIR, 'run-hidden.vbs');
    fs.writeFileSync(vbs, `CreateObject("WScript.Shell").Run """${process.execPath}"" ""${launcher}""", 0, False\r\n`);
    const r = run('schtasks', ['/Create', '/F', '/SC', 'MINUTE', '/MO', String(INTERVAL_SEC / 60), '/TN', TASK_NAME, '/TR', `wscript.exe "${vbs}"`]);
    if (r.code !== 0) throw new Error(`schtasks 失敗：${r.err || r.out}`);
    console.log(`已註冊工作排程器 ${TASK_NAME}（每 ${INTERVAL_SEC / 60} 分鐘）`);
  } else {
    const current = run('crontab', ['-l']);
    const kept = (current.code === 0 ? current.out.split('\n') : []).filter((l) => l && !l.includes(CRON_MARK));
    kept.push(`*/${INTERVAL_SEC / 60} * * * * PATH="${process.env.PATH || ''}" "${process.execPath}" "${launcher}" >/dev/null 2>&1 ${CRON_MARK}`);
    const r = run('crontab', ['-'], { input: kept.join('\n') + '\n' });
    if (r.code !== 0) throw new Error(`crontab 失敗：${r.err}`);
    console.log(`已加入 crontab（每 ${INTERVAL_SEC / 60} 分鐘）`);
  }
  console.log(`來源：${SOURCE}\n啟動器：${launcher}\n狀態與 log：${STATE_DIR}`);
}

function uninstall() {
  if (process.platform === 'darwin') {
    run('launchctl', ['bootout', `gui/${os.userInfo().uid}`, plistPath()]);
    fs.rmSync(plistPath(), { force: true });
  } else if (process.platform === 'win32') {
    run('schtasks', ['/Delete', '/F', '/TN', TASK_NAME]);
  } else {
    const current = run('crontab', ['-l']);
    if (current.code === 0) run('crontab', ['-'], { input: current.out.split('\n').filter((l) => l && !l.includes(CRON_MARK)).join('\n') + '\n' });
  }
  fs.rmSync(LAUNCHER_FILE, { force: true });
  console.log('已移除自動更新排程');
}

function scheduled() {
  if (process.platform === 'darwin') return run('launchctl', ['print', `gui/${os.userInfo().uid}/${LABEL}`]).code === 0;
  if (process.platform === 'win32') return run('schtasks', ['/Query', '/TN', TASK_NAME]).code === 0;
  const r = run('crontab', ['-l']);
  return r.code === 0 && r.out.includes(CRON_MARK);
}

function status() {
  console.log(`排程：${scheduled() ? '已註冊' : '未註冊（執行 node scripts/elf-auto-update.cjs --install）'}`);
  console.log(`來源：${SOURCE}`);
  console.log(`token：${readToken() ? '已設定' : '未設定（公開 repo 不需要）'}`);
  const r = readResult();
  if (!r) return console.log('上次結果：還沒跑過');
  console.log(`上次結果：${r.time} ${r.status}：${r.message}`);
  if (r.manual && r.manual.length) console.log(`另需手動：${r.manual.join('、')}`);
}

// 從鍵盤讀 token，輸入時不顯示；也接受管線輸入（例如從密碼管理器的指令）。
function setToken() {
  const save = (value) => {
    const token = value.trim();
    if (!token) throw new Error('沒有輸入 token');
    fs.mkdirSync(path.dirname(TOKEN_FILE), { recursive: true, mode: 0o700 });
    fs.writeFileSync(TOKEN_FILE, token + '\n', { mode: 0o600 });
    fs.chmodSync(TOKEN_FILE, 0o600);
    console.log(`\n已存到 ${TOKEN_FILE}（只有你的帳號讀得到）`);
  };
  if (!process.stdin.isTTY) return save(fs.readFileSync(0, 'utf8'));
  process.stdout.write('貼上唯讀 token 後按 Enter（輸入不會顯示）：');
  process.stdin.setRawMode(true);
  process.stdin.resume();
  let buf = '';
  process.stdin.on('data', (chunk) => {
    for (const ch of chunk.toString('utf8')) {
      if (ch === '\r' || ch === '\n') {
        process.stdin.setRawMode(false);
        process.stdin.pause();
        try { save(buf); } catch (err) { console.error(`\nERROR: ${err.message}`); process.exitCode = 1; }
        return;
      }
      if (ch === '\u0003') { process.stdin.setRawMode(false); process.exit(130); }
      if (ch === '\u007f') buf = buf.slice(0, -1);
      else buf += ch;
    }
  });
}

function main() {
  const arg = process.argv[2];
  if (arg === '--write-launcher') return console.log(writeLauncher());
  if (arg === '--set-token') return setToken();
  if (arg === '--clear-token') { fs.rmSync(TOKEN_FILE, { force: true }); return console.log('已刪除 token'); }
  if (arg === '--install') return install();
  if (arg === '--uninstall') return uninstall();
  if (arg === '--status') return status();
  if (arg) throw new Error(`不認得的參數：${arg}`);
  const result = withLock(update);
  if (result) console.log(`${result.status}: ${result.message}`);
  else console.log('另一個自動更新正在執行，這次略過');
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error(`ERROR: ${err.message}`);
    process.exit(1);
  }
}
