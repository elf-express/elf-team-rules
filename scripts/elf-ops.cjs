'use strict';
// elf-ops：檢查本機與遠端機器的 Docker 容器、資料卷、sbx 沙箱，刪掉已經沒人用的測試資源（「維運」機器人用）。
// 用法：
//   node scripts/elf-ops.cjs            只檢查，列出會刪什麼、要問什麼，不刪任何東西
//   node scripts/elf-ops.cjs --apply    照同一套條件真的刪
//   加 --notify                         給 Orca 排程的 precheck 用：有新的事要說才回傳 0，沒有就回傳 1（不叫醒機器人）
//   node scripts/elf-ops.cjs --last     印出上一次的報告
// 設定檔 ~/.config/elf-ops/config.json，每台電腦自己寫，格式見 extras/orca-bots/README.md「維運機器人」。
//
// 自動刪的條件（全部符合才刪）：名稱裡剛好一個單號、這張單的 PR 已合併而且沒有開著的、所有機器都沒有它的工作樹、
// 沒有在用、閒置超過 idleHours。PR 找不到時，Linear 的單要是「已完成」。
// 都由腳本自己查（gh 與 orca linear），不接受呼叫的人說「已完成」：2026-12-18 實測，小模型會把進行中的單說成已完成。
// 任何一項查不到就不刪。不用 prune，不刪映像檔與建置快取。
// 部署上去的東西不會自動刪：compose 專案、有自動重啟的容器只會列出來問；貼了標籤 elf.keep=true 的完全不管。

const { randomBytes } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const CONFIG_FILE = process.env.ELF_OPS_CONFIG || path.join(os.homedir(), '.config', 'elf-ops', 'config.json');
const STATE_DIR = process.env.ELF_OPS_STATE || path.join(os.homedir(), '.local', 'state', 'elf-ops');
const HOUR = 3600_000;
// 要比 README 的 --precheck-timeout（10 分鐘）長、比一小時短：被強制結束留下的鎖，下一次就能接手。
const LOCK_STALE = 15 * 60_000;
const GB = 1024 ** 3;
const DEFAULTS = {
  idleHours: 24,
  longRunHours: 3,
  diskPercent: 80,
  // 一個測試大約吃多少（2026-12-18 實測 nginxWebUI：容器 1.3–1.8 核、1.5–1.7 GB；沙箱 2.4 核、3.6 GB）。
  need: { container: { cpu: 2, memGb: 2 }, sandbox: { cpu: 2.5, memGb: 4 } },
  reserveMemGb: 1,
  protect: []
};

/** 文字裡看起來像單號的都列出來，寧可多認（只排除 UUID 與 e2e 這個詞）；sure 是寫法明確、可以放行刪除的。 */
const tickets = (text) =>
  [...(text || '').replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '').matchAll(/(?:^|[^0-9a-z])e(?!2e(?![0-9a-z]))(-?)(\d+)(?!\d)([0-9a-z]*)/gi)].map(([, dash, number, tail]) => {
    const hash = !dash && /^[0-9a-f]{7,}$/i.test(`e${number}${tail}`); // e500abc 可能是 Git 短雜湊
    return { number, sure: !hash && (number.length >= 3 || Boolean(dash && !tail)) };
  });
/** 可能提到這張單就算，用來擋下刪除。 */
const mentions = (text, ticket) => new RegExp(`(?:^|[^0-9a-z])e-?${ticket}(?!\\d)`, 'i').test(text || '');
/**
 * 確定屬於哪一張單，用來放行刪除；沒有、或不只一個時回傳 null。
 * 一、兩位數一定要寫成 e-94：pg-e16、node-e20 多半是版本或序號，當成早就合併的舊單號會誤刪。
 */
function ownerOf(text) {
  const found = tickets(text);
  return new Set(found.map((t) => t.number)).size === 1 && found.some((t) => t.sure) ? found[0].number : null;
}
/** 資源名稱的單號。 */
const ticketOf = (name) => (/^[0-9a-f]{64}$/.test(name) ? null : ownerOf(name));

const quote = (value) => `'${String(value).replaceAll("'", `'\\''`)}'`;

function checkConfig(config) {
  if (!Array.isArray(config.hosts) || config.hosts.length === 0) throw new Error('設定檔沒有 hosts');
  if (typeof config.org !== 'string' || !/^[A-Za-z0-9-]+$/.test(config.org)) throw new Error('設定檔的 org 不是 GitHub 組織名稱');
  if (config.linear !== undefined && !/^[a-z0-9-]+$/.test(config.linear)) throw new Error('設定檔的 linear 不是 Linear 網址裡的工作區名稱');
  for (const host of config.hosts) {
    if (!host.name) throw new Error('有一台機器沒有 name');
    if (host.ssh && !/^[A-Za-z0-9][A-Za-z0-9._@-]*$/.test(host.ssh)) throw new Error(`${host.name} 的 ssh 格式不對`);
    if (!Array.isArray(host.roots) || host.roots.length === 0) throw new Error(`${host.name} 沒有 roots（放工作樹的資料夾）`);
  }
  if (new Set(config.hosts.map((host) => host.name)).size !== config.hosts.length) throw new Error('有兩台機器的 name 一樣');
  for (const key of ['idleHours', 'longRunHours', 'diskPercent', 'reserveMemGb']) {
    if (config[key] !== undefined && !(Number.isFinite(config[key]) && config[key] > 0)) throw new Error(`設定檔的 ${key} 要是大於 0 的數字`);
  }
  return { ...DEFAULTS, linear: config.org.toLowerCase(), ...config, need: { ...DEFAULTS.need, ...config.need } };
}

/** 在一台機器上跑一段 sh；遠端走 ssh，不會停下來問密碼，也不在遠端安裝任何東西。 */
function shell(host, script, timeout = 120_000) {
  const body = `PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin"; export PATH\n${script}`;
  const [cmd, args] = host.ssh
    ? ['ssh', ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=10', host.ssh, 'sh', '-s']]
    : ['sh', ['-s']];
  const r = spawnSync(cmd, args, { input: body, encoding: 'utf8', timeout, maxBuffer: 64 * 1024 * 1024 });
  return { code: r.status === null ? 1 : r.status, out: r.stdout || '', err: (r.stderr || '').trim() || (r.error ? r.error.message : '') };
}

// 子 shell 要自己一行：放進 if 或 && 的條件裡，set -e 會失效，失敗的段落就會被當成「沒有東西」。
// 每一段最後印 @@end 才算成功；指令失敗的那一段不會有 @@end，之後當成「查不到」。
// 標記帶每次不同的隨機碼：資料夾名稱可以含換行，不能讓它冒充標記、偽造容器清單。
const section = (mark, name, body) => `echo "@@begin${mark} ${name}"\n( set -e; ${body} ) </dev/null\n[ $? -eq 0 ] && echo "@@end${mark} ${name}"\n`;
function collectScript(host, mark = '') {
  const roots = host.roots.map((root) => (root === '~' ? '"$HOME"' : root.startsWith('~/') ? `"$HOME"/${quote(root.slice(2))}` : quote(root))).join(' ');
  return [
    section(mark, 'machine', `uname -s; getconf _NPROCESSORS_ONLN; df -Pk "$HOME" | tail -1; if [ -r /proc/meminfo ]; then awk '/^MemAvailable/{print $2}' /proc/meminfo; cut -d' ' -f1 /proc/loadavg; fi`),
    section(mark, 'docker', `docker info --format '{{.NCPU}} {{.MemTotal}}'`),
    section(mark, 'containers', `ids=$(docker ps -aq); if [ -n "$ids" ]; then ${CONTAINER} $ids; fi`),
    section(mark, 'stats', `docker stats --no-stream --format '{{json .}}'`),
    section(mark, 'volumes', `names=$(docker volume ls -q); if [ -n "$names" ]; then ${VOLUME} $names; fi`),
    section(mark, 'usage', `docker system df --format '{{json .}}'`),
    section(mark, 'sandboxes', `if command -v sbx >/dev/null; then sbx --no-input ls --json; else echo '[]'; fi`),
    section(mark, 'worktrees',
      `for root in ${roots}; do ls "$root" >/dev/null; for dir in "$root"/*; do if [ -d "$dir" ]; then ls "$dir" >/dev/null; fi; done; for dir in "$root"/* "$root"/*/*; do [ -d "$dir" ] || continue; echo "$dir"; ` +
        // .git 沒有 HEAD 的是刪剩的空殼，不是 repo，資料夾名稱已經列了；其他 git 失敗都算查不到。
        `git=$dir/.git; if [ -f "$git" ]; then git=$(sed -n 's/^gitdir: //p' "$git"); case $git in /*) ;; *) git=$dir/$git;; esac; fi; ` +
        `if [ -e "$git/HEAD" ]; then list=$(git -C "$dir" worktree list --porcelain); printf '%s\\n' "$list" | sed -n -e 's/^worktree //p' -e 's/^branch //p'; fi; done; done`
    )
  ].join('');
}

function sections(out, mark) {
  const found = {};
  for (const m of out.matchAll(new RegExp(`^@@begin${mark} (\\w+)\\n([\\s\\S]*?)^@@end${mark} \\1$`, 'gm'))) found[m[1]] = m[2].trim();
  return found;
}
const jsonLines = (text) => (text ? text.split('\n').filter(Boolean).map((line) => JSON.parse(line)) : []);

const bytes = (text) => {
  const m = /^([\d.]+)\s*([KMGT]?)(i?)B/i.exec(text || '');
  return m ? Number(m[1]) * (m[3] ? 1024 : 1000) ** ' KMGT'.indexOf(m[2].toUpperCase() || ' ') : 0;
};

const CONTAINER = `docker inspect --type container --format '{"id":{{json .Id}},"name":{{json .Name}},"state":{{json .State}},"labels":{{json .Config.Labels}},"restart":{{json .HostConfig.RestartPolicy.Name}},"mounts":{{json .Mounts}}}'`;
const VOLUME = `docker volume inspect --format '{"name":{{json .Name}},"created":{{json .CreatedAt}},"labels":{{json .Labels}}}'`;
const asContainer = (c) => ({
  id: c.id,
  name: c.name.replace(/^\//, ''),
  status: c.state.Status,
  started: Date.parse(c.state.StartedAt),
  finished: Date.parse(c.state.FinishedAt),
  service: Boolean(c.labels?.['com.docker.compose.project']) || !['', 'no'].includes(c.restart),
  kept: c.labels?.['elf.keep'] === 'true',
  volumes: (c.mounts || []).filter((mount) => mount.Type === 'volume').map((mount) => mount.Name)
});
const asVolume = (v) => ({
  name: v.name,
  created: Date.parse(v.created),
  service: Boolean(v.labels?.['com.docker.compose.project']),
  kept: v.labels?.['elf.keep'] === 'true'
});

/** 把一台機器的輸出整理成資料；missing 是沒查到的段落。 */
function parseHost(host, out, mark = '') {
  const raw = sections(out, mark);
  const missing = ['machine', 'docker', 'containers', 'stats', 'volumes', 'usage', 'sandboxes', 'worktrees'].filter((name) => raw[name] === undefined);
  const facts = { host, missing };
  if (raw.machine) {
    const [system, cores, disk, memKb, load] = raw.machine.split('\n');
    const percent = Number(/(\d+)%/.exec(disk)?.[1]);
    facts.machine = { system, cores: Number(cores), diskPercent: percent, diskFreeGb: Number(disk.trim().split(/\s+/)[3]) / 1024 ** 2 };
    if (memKb) Object.assign(facts.machine, { memFree: Number(memKb) * 1024, load: Number(load) });
  }
  if (raw.docker) {
    const [cpu, mem] = raw.docker.split(' ').map(Number);
    facts.docker = { cpu, mem };
  }
  if (raw.containers !== undefined) {
    facts.containers = jsonLines(raw.containers).map(asContainer);
  }
  if (raw.stats !== undefined) {
    const rows = jsonLines(raw.stats);
    facts.used = {
      cpu: rows.reduce((sum, row) => sum + (parseFloat(row.CPUPerc) || 0) / 100, 0),
      mem: rows.reduce((sum, row) => sum + bytes(row.MemUsage.split('/')[0].trim()), 0)
    };
  }
  if (raw.volumes !== undefined) facts.volumes = jsonLines(raw.volumes).map(asVolume);
  if (raw.usage !== undefined) facts.usage = jsonLines(raw.usage);
  if (raw.sandboxes !== undefined) {
    facts.sandboxes = (raw.sandboxes ? JSON.parse(raw.sandboxes) : []).map((s) => ({
      name: s.name,
      status: s.status,
      created: Date.parse(s.created_at),
      used: Date.parse(s.last_used_at),
      workspaces: s.workspaces || []
    }));
  }
  if (raw.worktrees !== undefined) facts.worktrees = raw.worktrees.split('\n').filter(Boolean);
  return facts;
}

/** 超過一頁時拿兩次：翻頁途中一個關掉、一個新開，總數不變也會漏掉，兩次一樣才算數。 */
function searchPrs(filter, run) {
  const first = readPrs(filter, run);
  if (first.length > 100 && JSON.stringify(first) !== JSON.stringify(readPrs(filter, run))) throw new Error('PR 清單翻頁時有變動');
  return first;
}
/** 把符合條件的 PR 全部翻頁拿齊；搜尋最多給 1000 筆，只要對不上就丟錯誤。 */
function readPrs(filter, run) {
  const found = new Map();
  let total;
  let after = '';
  do {
    const query = `{search(type:ISSUE,first:100${after},query:${JSON.stringify(`${filter} is:pr sort:created-asc`)}){issueCount pageInfo{hasNextPage endCursor} nodes{... on PullRequest{id title state headRefName}}}}`;
    const { search } = JSON.parse(run(query)).data;
    total ??= search.issueCount;
    for (const pr of search.nodes) {
      if (!['id', 'title', 'state', 'headRefName'].every((field) => typeof pr?.[field] === 'string')) throw new Error('PR 清單有看不到內容的');
      if (found.has(pr.id)) throw new Error('PR 清單翻頁時有變動');
      found.set(pr.id, pr);
    }
    if (search.issueCount !== total) throw new Error('PR 清單翻頁時有變動');
    if (search.pageInfo.hasNextPage && search.nodes.length === 0) throw new Error('PR 清單翻頁翻不下去');
    after = search.pageInfo.hasNextPage ? `,after:${JSON.stringify(search.pageInfo.endCursor)}` : '';
  } while (after);
  if (found.size !== total) throw new Error(`PR 有 ${total} 個，只拿到 ${found.size} 個`);
  return [...found.values()];
}

/**
 * 回傳查一張單的函式：true 已合併且沒有開著的；false 還沒合併；'none' 沒有這張單的 PR；null 查不到（原因在 problem）。
 * 開著的 PR 和單號無關，同一個函式只拿一次；要最新的就重新建立。
 */
function prLookup(org, run = github) {
  let open;
  const ask = (ticket) => {
    if (ask.problem) return null;
    try {
      // GitHub 搜尋不比對分支名稱，所以開著的全部拿來自己看。
      open ??= searchPrs(`org:${org} is:open`, run);
      return prsDone([...searchPrs(`org:${org} "E-${ticket}"`, run), ...open], ticket);
    } catch (error) {
      ask.problem = error.message.trim().split('\n')[0].slice(0, 200) || '原因不明';
      return null;
    }
  };
  return ask;
}
function github(query) {
  const r = spawnSync('gh', ['api', 'graphql', '-f', `query=${query}`], { encoding: 'utf8', timeout: 30_000, env: { ...process.env, PATH: `${process.env.PATH}:/opt/homebrew/bin:/usr/local/bin` } });
  if (r.status !== 0) throw new Error(r.stderr?.trim() || r.error?.message || `gh 結束代碼 ${r.status}`);
  return r.stdout;
}
/** 開著的只要提到就擋；合併的要確定屬於這張單才放行；提到但分不出是誰的，當成還沒合併，不當成沒有 PR。 */
function prsDone(prs, ticket) {
  const related = prs.filter((pr) => mentions(pr.headRefName, ticket) || mentions(pr.title, ticket));
  if (related.some((pr) => pr.state === 'OPEN')) return false;
  // 分支名稱有單號就只看分支；標題提到別張單的後續 PR 不能算。
  const owner = (pr) => ownerOf(tickets(pr.headRefName).length > 0 ? pr.headRefName : pr.title);
  const own = related.filter((pr) => [ticket, null].includes(owner(pr)));
  if (own.length === 0) return 'none';
  return own.some((pr) => pr.state === 'MERGED' && owner(pr) === ticket);
}

// Orca 的指令一次可能要 30 秒以上，所以同時查 4 張；每張最多 90 秒、整批最多 4 分鐘，沒查完的當成查不到。
// main 是同步的，並行要另開一個 node。每個 orca 自成一個程序群組，逾時整組結束，不留下卡住的程序。
function linearWorker(tickets, each, total) {
  const { spawn } = require('node:child_process');
  const stop = Date.now() + total;
  const replies = {};
  const next = () => {
    const ticket = tickets.shift();
    const left = Math.min(each, stop - Date.now());
    if (!ticket || left <= 0) return;
    const child = spawn('orca', ['linear', 'issue', `E-${ticket}`, '--json'], { detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    const reply = (replies[ticket] = { code: null, out: '' });
    const timer = setTimeout(() => {
      reply.out = '逾時';
      try { process.kill(-child.pid, 'SIGKILL'); } catch {}
    }, left);
    for (const stream of [child.stdout, child.stderr]) stream.setEncoding('utf8').on('data', (text) => { reply.out += text; });
    child.on('error', (error) => { reply.out = error.message; });
    child.on('close', (code) => {
      clearTimeout(timer);
      reply.code = code;
      next();
    });
  };
  for (let i = 0; i < 4; i += 1) next();
  process.once('beforeExit', () => process.stdout.write(JSON.stringify(replies)));
}

/** 沒有 PR 的單去 Linear 看：true 已完成；false 不是已完成，或沒有這張單；null 查不到（原因在 problem）。 */
function linearDone(tickets, { workspace, env = process.env, each = 90_000, total = 4 * 60_000 } = {}) {
  const answers = new Map(tickets.map((ticket) => [ticket, null]));
  if (tickets.length === 0) return { answers };
  const r = spawnSync(process.execPath, ['-e', `(${linearWorker})(${JSON.stringify(tickets)}, ${each}, ${total})`], {
    encoding: 'utf8', timeout: total + 10_000, maxBuffer: 64 * 1024 * 1024, env: { ...env, PATH: `${env.PATH}:/opt/homebrew/bin:/usr/local/bin` }
  });
  let replies = {};
  try {
    replies = JSON.parse(r.stdout);
  } catch {}
  let problem;
  for (const ticket of tickets) {
    const { code, out = '' } = replies[ticket] || {};
    try {
      const reply = JSON.parse(out);
      const issue = reply.result?.issue;
      if (code === 0 && reply.ok === true && issue?.identifier === `E-${ticket}` && String(issue.url).startsWith(`https://linear.app/${workspace}/issue/`) && typeof issue.state?.type === 'string') answers.set(ticket, issue.state.type === 'completed');
      else if (/entity not found/i.test(reply.error?.message)) answers.set(ticket, false);
      else problem ??= reply.error?.message || '回覆的不是這張單，或指令失敗';
    } catch {
      problem ??= out.trim().split('\n')[0] || '沒有回應';
    }
  }
  return { answers, problem: problem?.slice(0, 200) };
}

const key = (host, kind, name) => `${host.name}|${kind}|${name}`;

/** 只做判斷，不動任何東西：回傳要刪的、要問的、保留的原因與警告。 */
function decide(config, all, state, ticketDone, now) {
  const remove = [];
  const ask = [];
  const keep = [];
  const alerts = [];
  const firstIdle = {};
  const blind = all.filter((facts) => !facts.worktrees).map((facts) => facts.host.name);
  if (blind.length > 0) alerts.push(`${blind.join('、')} 的工作樹查不到，這次全部不刪`);
  const worktrees = all.flatMap((facts) => facts.worktrees || []);
  const idle = config.idleHours * HOUR;

  for (const facts of all) {
    const { host } = facts;
    const consider = (kind, item) => {
      if (config.protect.includes(item.name) || item.kept) return;
      const entry = { host: host.name, kind, name: item.name, id: item.id, created: item.created, idleSince: item.idleSince };
      const ticket = ticketOf(item.name);
      const hours = Math.floor((now - item.idleSince) / HOUR);
      if (!(item.idleSince > 0)) return keep.push({ ...entry, reason: '查不到閒置多久' });
      if (kind !== 'container' && !(item.created > 0)) return keep.push({ ...entry, reason: '查不到建立時間' });
      if (now - item.idleSince < idle) return keep.push({ ...entry, reason: `閒置 ${Math.max(hours, 0)} 小時，未滿 ${config.idleHours} 小時` });
      if (item.service) return ask.push({ ...entry, reason: `${hours} 小時沒有在用，但它屬於服務，不是測試` });
      if (!ticket) return ask.push({ ...entry, reason: '名稱沒有單號，或不只一個' });
      if (blind.length > 0) return keep.push({ ...entry, reason: '工作樹查不到' });
      if (worktrees.some((line) => mentions(line, ticket))) return keep.push({ ...entry, reason: `E-${ticket} 的工作樹還在` });
      const done = ticketDone(ticket); // 完成的依據，或 false／null
      if (done === null) return keep.push({ ...entry, reason: `E-${ticket} 的 PR 或 Linear 查不到` });
      if (!done) return ask.push({ ...entry, reason: `E-${ticket} 沒有工作樹，但 PR 還沒合併，或沒有 PR 而 Linear 不是「已完成」` });
      return remove.push({ ...entry, ticket, reason: `E-${ticket} ${done}、沒有工作樹、閒置 ${hours} 小時` });
    };

    for (const c of facts.containers || []) {
      if (c.status === 'exited' || c.status === 'dead') {
        consider('container', { ...c, idleSince: c.finished });
      } else if (c.status === 'running' && !c.service && now - c.started > config.longRunHours * HOUR) {
        alerts.push(`${host.name} 的容器 ${c.name} 已經跑超過 ${config.longRunHours} 小時，可能卡住了`);
      }
    }
    // 沒有容器清單就不知道資料卷有沒有人用。
    if (facts.volumes && facts.containers) {
      const used = new Set(facts.containers.flatMap((c) => c.volumes));
      for (const v of facts.volumes) {
        if (used.has(v.name)) continue;
        // Docker 不記錄資料卷最後使用時間，所以從第一次看到它沒人用開始算。
        const id = key(host, 'volume', v.name);
        firstIdle[id] = Math.max(state.firstIdle?.[id] ?? now, v.created || 0);
        consider('volume', { ...v, idleSince: firstIdle[id] });
      }
    }
    for (const s of facts.sandboxes || []) {
      if (s.status === 'stopped') consider('sandbox', { ...s, idleSince: s.used });
    }
    if (facts.missing.length > 0) alerts.push(`${host.name} 有查不到的項目：${facts.missing.join('、')}${facts.error ? `（${facts.error}）` : ''}`);
    if (facts.machine?.diskPercent >= config.diskPercent) alerts.push(`${host.name} 硬碟用了 ${facts.machine.diskPercent}%`);
    const cap = capacity(config, facts);
    if (cap && cap.memFree < config.reserveMemGb * GB) alerts.push(`${host.name} 記憶體快用完了`);
  }
  // 這次沒查到的機器不保留計時：失聯期間可能有人用過，恢復後重新算。
  return { remove, ask, keep, alerts, firstIdle };
}

/** 依實際 CPU 與記憶體算：這台最多同時跑幾個測試、現在還能再開幾個。 */
function capacity(config, facts) {
  const { docker, machine, used, host } = facts;
  if (!docker || !machine) return null;
  const unit = host.unit === 'sandbox' ? 'sandbox' : 'container';
  const need = config.need[unit];
  // Linux 直接看整台機器；macOS 的容器在 Docker 的虛擬機裡，看的是那台虛擬機的額度。
  const linux = machine.memFree !== undefined;
  if (!linux && !used) return null;
  const memFree = linux ? machine.memFree : docker.mem - used.mem;
  const cpuFree = linux ? machine.cores - machine.load : docker.cpu - used.cpu;
  const fit = (cpu, mem) => Math.max(0, Math.floor(Math.min(cpu / need.cpu, (mem - config.reserveMemGb * GB) / (need.memGb * GB))));
  return { unit, cpu: docker.cpu, mem: docker.mem, cpuFree: Math.max(0, cpuFree), memFree, max: fit(docker.cpu, docker.mem), now: fit(cpuFree, memFree) };
}

/** 刪之前再查一次：和剛才盤點的是同一個、沒有人用過、沒有被標成要保留，才回傳 null。 */
function changed(host, item, run) {
  const look = (command) => {
    const r = run(host, command);
    if (r.code !== 0) throw new Error('刪之前查不到狀態');
    return r.out.trim();
  };
  try {
    if (item.kind === 'sandbox') {
      const now = JSON.parse(look('sbx --no-input ls --json')).find((s) => s.name === item.name);
      if (now?.status !== 'stopped') return '刪之前發現它不是停止狀態';
      const created = Date.parse(now.created_at);
      if (Number.isNaN(created)) return '刪之前查不到建立時間';
      if (created !== item.created) return '刪之前發現它是重新建立的';
      return Date.parse(now.last_used_at) === item.idleSince ? null : '刪之前發現剛有人用過';
    }
    if (item.kind === 'container') {
      const now = asContainer(JSON.parse(look(`${CONTAINER} ${quote(item.id)}`)));
      if (now.service || now.kept || now.name !== item.name) return '刪之前發現它要保留或改了名稱';
      return now.id === item.id && ['exited', 'dead'].includes(now.status) && now.finished === item.idleSince ? null : '刪之前發現剛有人用過';
    }
    const now = asVolume(JSON.parse(look(`${VOLUME} ${quote(item.name)}`)));
    if (now.service || now.kept) return '刪之前發現它要保留';
    if (Number.isNaN(now.created)) return '刪之前查不到建立時間';
    if (now.created !== item.created) return '刪之前發現它是重新建立的';
    const users = look('ids=$(docker ps -aq --no-trunc) || exit 1; [ -z "$ids" ] || docker inspect --format \'{{json .Mounts}}\' $ids');
    return jsonLines(users).flat().some((mount) => mount?.Name === item.name) ? '刪之前發現有容器在用' : null;
  } catch {
    return '刪之前查不到狀態';
  }
}

/** 刪一個。docker 的兩個指令不加 -f，有人在用就會自己失敗；sbx 沒有不強制的選項，全靠上面的重查。 */
function removeOne(host, item, run = shell) {
  const reason = changed(host, item, run);
  if (reason) return reason;
  const command = { container: `docker rm ${quote(item.id)}`, volume: `docker volume rm ${quote(item.name)}`, sandbox: `sbx --no-input rm --force ${quote(item.name)}` }[item.kind];
  const r = run(host, command);
  return r.code === 0 ? null : r.err || `結束代碼 ${r.code}`;
}

const KIND = { container: '容器', volume: '資料卷', sandbox: '沙箱' };
function render(result, all, config, apply) {
  const lines = [`維運檢查 ${new Date(result.at).toLocaleString('zh-TW', { hour12: false })}${apply ? '' : '（只檢查，沒有刪除）'}`, '', '機器：'];
  for (const facts of all) {
    const m = facts.machine;
    const cap = capacity(config, facts);
    lines.push(`- ${facts.host.name}：${m ? `${m.cores} 核，硬碟用了 ${m.diskPercent}%、剩 ${m.diskFreeGb.toFixed(0)} GB` : '連不上'}`);
    if (cap) {
      lines.push(`  Docker 可用 ${cap.cpu} 核、${(cap.mem / GB).toFixed(1)} GB；現在空 ${cap.cpuFree.toFixed(1)} 核、${(cap.memFree / GB).toFixed(1)} GB`);
      lines.push(`  同時測試（${KIND[cap.unit]}）最多 ${cap.max} 個，現在還能再開 ${cap.now} 個`);
    }
    for (const row of facts.usage || []) if (['Images', 'Build Cache'].includes(row.Type)) lines.push(`  ${row.Type === 'Images' ? '映像檔' : '建置快取'} ${row.Size}，可清 ${row.Reclaimable}（不自動刪）`);
  }
  const list = (title, items) => {
    if (items.length > 0) lines.push('', `${title}（${items.length}）：`, ...items.map((i) => (typeof i === 'string' ? `- ${i}` : `- ${i.host} ${KIND[i.kind]} ${i.name}：${i.reason}`)));
  };
  list('要注意', result.alerts);
  list(apply ? '已刪除' : '符合自動刪除條件', apply ? result.removed : result.remove);
  list('刪除失敗，保留', result.failed);
  list('要問 Eddie', result.ask);
  const groups = new Map();
  for (const i of result.keep) {
    const reason = i.reason.replace(/^閒置 \d+ 小時，/, '閒置');
    groups.set(reason, (groups.get(reason) || 0) + 1);
  }
  if (groups.size > 0) lines.push('', `保留（${result.keep.length}）：`, ...[...groups].map(([reason, count]) => `- ${reason}：${count} 個`));
  return `${lines.join('\n')}\n`;
}

const readJson = (file, fallback) => {
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
};
function writeFile(file, text) {
  const temporary = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, text);
  fs.renameSync(temporary, file);
}

function lock() {
  const dir = path.join(STATE_DIR, 'lock');
  try {
    fs.mkdirSync(dir);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    if (Date.now() - fs.statSync(dir).mtimeMs < LOCK_STALE) throw Object.assign(new Error('另一次檢查還在跑'), { busy: true });
    fs.utimesSync(dir, new Date(), new Date());
  }
  return () => fs.rmSync(dir, { recursive: true, force: true });
}

function main(argv, deps = {}) {
  const args = [...argv];
  const run = deps.shell || shell;
  const unknown = args.filter((arg) => !['--apply', '--notify', '--last'].includes(arg));
  if (unknown.length > 0) throw new Error(`不認得的參數：${unknown.join(' ')}`);
  const reportFile = path.join(STATE_DIR, 'last-report.txt');
  if (args.includes('--last')) {
    console.log(fs.existsSync(reportFile) ? fs.readFileSync(reportFile, 'utf8') : '還沒有報告');
    return 0;
  }
  if (!fs.existsSync(CONFIG_FILE)) throw new Error(`還沒有設定檔 ${CONFIG_FILE}`);
  const config = checkConfig(readJson(CONFIG_FILE));
  const apply = args.includes('--apply');
  fs.mkdirSync(STATE_DIR, { recursive: true });
  const unlock = lock();
  try {
    const stateFile = path.join(STATE_DIR, 'state.json');
    const state = readJson(stateFile, {});
    const all = config.hosts.map((host) => {
      const mark = randomBytes(16).toString('hex');
      const r = run(host, collectScript(host, mark));
      const facts = parseHost(host, r.out, mark);
      return facts.missing.length > 0 ? { ...facts, error: r.err.split('\n').pop().slice(0, 200) } : facts;
    });
    let askPrs = deps.askPrs || prLookup(config.org);
    const answers = new Map();
    const askLinear = deps.linearDone || linearDone;
    let linear = { answers: new Map() };
    const noPr = new Set();
    const ticketDone = (ticket) => {
      if (!answers.has(ticket)) answers.set(ticket, askPrs(ticket));
      const answer = answers.get(ticket);
      if (answer !== 'none') return answer && 'PR 已合併'; // 還有開著的 PR 就不算完成，Linear 寫已完成也一樣
      noPr.add(ticket);
      const done = linear.answers.get(ticket) ?? null;
      return done && 'Linear 已完成';
    };
    const now = Date.now();
    // 查完就接著刪，刪之前不再查一次 Linear：每張要 30 秒以上，一次刪幾十個會超過排程的時限。PR 很快，所以每一個都重查。
    // 先判斷一次，找出哪些單沒有 PR，再一起去 Linear 查，然後用查到的結果重新判斷。
    decide(config, all, state, ticketDone, now);
    if (noPr.size > 0) linear = askLinear([...noPr], { workspace: config.linear });
    const result = { at: now, removed: [], failed: [], ...decide(config, all, state, ticketDone, now) };
    if (linear.problem) result.alerts.push(`Linear 沒查完，查不到的單都不刪：${linear.problem}`);
    const reportProblem = () => {
      const alert = `GitHub 的 PR 沒查完，查不到的單都不刪：${askPrs.problem}`;
      if (askPrs.problem && !result.alerts.includes(alert)) result.alerts.push(alert);
    };
    reportProblem();
    if (apply) {
      for (const item of result.remove) {
        const facts = all.find((entry) => entry.host.name === item.host);
        // 盤點和刪前面的都要花時間，這中間可能有人開了新的 PR，所以每一個都重新查。
        answers.clear();
        askPrs = deps.askPrs || prLookup(config.org);
        const done = ticketDone(item.ticket);
        reportProblem();
        if (!done) {
          // 資源本身沒有人用過，閒置時間不用重新算。
          result.failed.push({ ...item, reason: '刪之前發現 PR 還沒合併或查不到' });
          continue;
        }
        const reason = removeOne(facts.host, item, run);
        if (reason) {
          result.failed.push({ ...item, reason });
          // 可能剛有人用過，閒置時間重新算。
          delete result.firstIdle[`${item.host}|${item.kind}|${item.name}`];
        } else {
          result.removed.push(item);
          delete result.firstIdle[`${item.host}|${item.kind}|${item.name}`];
          fs.appendFileSync(path.join(STATE_DIR, 'removed.jsonl'), `${JSON.stringify({ at: new Date().toISOString(), ...item })}\n`);
        }
      }
    }
    // 同一件事只說一次：和上次一樣的警告與問題不再叫醒機器人。閒置時數會變，不列入比較。
    const told = JSON.stringify([result.alerts.map((a) => a.replace(/\d+%/, '')), [...result.ask, ...result.failed].map((i) => key({ name: i.host }, i.kind, i.name))].map((l) => [...l].sort()));
    const news = result.removed.length > 0 || (told !== state.told && told !== '[[],[]]');
    const notify = args.includes('--notify');
    writeFile(stateFile, JSON.stringify({ firstIdle: result.firstIdle, told: notify ? told : state.told }));
    const report = render(result, all, config, apply);
    writeFile(reportFile, report);
    console.log(report);
    return notify && !news ? 1 : 0;
  } finally {
    unlock();
  }
}

module.exports = { capacity, checkConfig, collectScript, decide, linearDone, main, parseHost, prLookup, prsDone, removeOne, ticketOf, DEFAULTS };

if (require.main === module) {
  const args = process.argv.slice(2);
  try {
    process.exitCode = main(args);
  } catch (error) {
    console.error(`elf-ops：${error.message}`);
    // 排程的 precheck 失敗時要叫醒機器人，不能安靜地一直不清。
    if (args.includes('--notify') && error.busy) {
      // 正在跑的那一次會自己寫報告，不要蓋掉它。
      process.exitCode = 1;
    } else if (args.includes('--notify')) {
      try {
        fs.mkdirSync(STATE_DIR, { recursive: true });
        fs.writeFileSync(path.join(STATE_DIR, 'last-report.txt'), `維運檢查沒有跑完：${error.message}\n`);
      } catch {}
      process.exitCode = 0;
    } else {
      process.exitCode = 2;
    }
  }
}
