'use strict';
// elf-ops.cjs 的測試：機器與 GitHub 都用假資料，不碰真的 Docker、sbx 與 ssh。
// 用法：node scripts/elf-ops.test.cjs
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'elf-ops-'));
process.env.ELF_OPS_CONFIG = path.join(ROOT, 'config.json');
process.env.ELF_OPS_STATE = path.join(ROOT, 'state');
const ops = require('./elf-ops.cjs');
const { test } = require('node:test');

const NOW = Date.parse('2026-12-18T12:00:00Z');
const ago = (hours) => new Date(NOW - hours * 3600_000).toISOString();
const HOST = { name: 'A', roots: ['/w'] };
const CONFIG = ops.checkConfig({ org: 'elf-express', hosts: [HOST] });

const container = (name, extra = {}) => JSON.stringify({
  id: `id-${name}`, name: `/${name}`, labels: {}, restart: 'no', mounts: [],
  state: { Status: 'exited', StartedAt: ago(60), FinishedAt: ago(50) }, ...extra
});
const volume = (name, labels = {}) => JSON.stringify({ name, created: ago(200), labels });
const sandbox = (name, extra = {}) => ({ name, status: 'stopped', last_used_at: ago(50), created_at: ago(60), ...extra });
function output(parts = {}) {
  const all = {
    machine: 'Linux\n4\n/dev/x 100 50 52428800 50% /\n7340032\n1.0',
    docker: `4 ${8 * 1024 ** 3}`, containers: '', stats: '', volumes: '', usage: '', sandboxes: '[]', worktrees: '/w/repo', ...parts
  };
  return Object.entries(all).map(([name, body]) => (body === null ? `@@begin ${name}\n` : `@@begin ${name}\n${body}${body ? '\n' : ''}@@end ${name}\n`)).join('');
}
const decide = (parts, { done = () => true, state = {}, config = CONFIG } = {}) =>
  ops.decide(config, [ops.parseHost(HOST, output(parts))], state, done, NOW);
const names = (items) => items.map((item) => item.name);

test('單號：認得常見寫法，不把 UUID、雜湊、e2e 當單號', () => {
  for (const [name, want] of [
    ['nwui-e600-fe-nm', '600'], ['nwui-e613v-nm', '613'], ['elfm-e291-nuget', '291'], ['feat/e-235-x', '235'],
    ['elf-test-e556-cb87bcfa-d153-4c12-bb0d-085b65436940', '556'],
    ['elf-test-cb87bcfa-e712-4c12-bb0d-085b65436940', null], ['a-e100-e200', null], ['t-e94-e500', null], ['t-e-94-x', '94'], ['t-e94-x', null], ['pg-e16', null], ['node-e20', null], ['app_e2', null], ['pg-e16-e500', null], ['db-e-94v-e500', null], ['pg-e16-e-16gb', null], ['x-e-94v', null], ['nwui-e2e', null], ['elf-test-e556-e2e', '556'], ['e2e-e500', '500'], ['t-e500-e2e4', null], ['e2e-e500abc', null], ['t-e556-e500abc', null],
    ['nwui-m2', null], ['sad_archimedes', null], ['e123'.padEnd(64, '0'), null]
  ]) assert.equal(ops.ticketOf(name), want, name);
});

test('全部條件符合才刪', () => {
  const r = decide({ containers: container('t-e500-a'), sandboxes: JSON.stringify([sandbox('s-e500')]) });
  assert.deepEqual(names(r.remove), ['t-e500-a', 's-e500']);
});

test('少一個條件就不刪', () => {
  const one = { containers: container('t-e500-a') };
  for (const [why, r] of [
    ['工作樹資料夾還在', decide({ ...one, worktrees: '/w/repo/e-500-x' })],
    ['分支還在', decide({ ...one, worktrees: '/w/other\nrefs/heads/feat/e-500-x' })],
    ['工作樹查不到', decide({ ...one, worktrees: null })],
    ['PR 沒合併', decide(one, { done: () => false })],
    ['PR 查不到', decide(one, { done: () => null })],
    ['剛停', decide({ containers: container('t-e500-a', { state: { Status: 'exited', FinishedAt: ago(1) } }) })],
    ['執行中', decide({ containers: container('t-e500-a', { state: { Status: 'running', StartedAt: ago(1) } }) })],
    ['暫停中', decide({ containers: container('t-e500-a', { state: { Status: 'paused', StartedAt: ago(90) } }) })],
    ['compose 服務', decide({ containers: container('t-e500-a', { labels: { 'com.docker.compose.project': 'p' } }) })],
    ['自動重啟', decide({ containers: container('t-e500-a', { restart: 'always' }) })],
    ['保留標籤', decide({ containers: container('t-e500-a', { labels: { 'elf.keep': 'true' } }) })],
    ['沒有單號', decide({ containers: container('sad_archimedes') })],
    ['保護名單', decide(one, { config: { ...CONFIG, protect: ['t-e500-a'] } })],
    ['沙箱執行中', decide({ sandboxes: JSON.stringify([sandbox('s-e500', { status: 'running' })]) })]
  ]) assert.deepEqual(r.remove, [], why);
  assert.deepEqual(names(decide({ ...one, worktrees: '/w/repo/e-5001-x' }).remove), ['t-e500-a'], 'E-5001 不是 E-500');
  for (const last_used_at of [undefined, 'x']) assert.deepEqual(decide({ sandboxes: JSON.stringify([sandbox('s-e500', { last_used_at })]) }).remove, [], '不知道最後使用時間');
  const noCreated = decide({ sandboxes: JSON.stringify([sandbox('s-e500', { created_at: undefined })]) });
  assert.deepEqual([noCreated.remove, noCreated.keep[0].reason], [[], '查不到建立時間']);
});

test('另一台機器的工作樹也算；任何一台查不到就全部不刪', () => {
  const b = { name: 'B', roots: ['/w'] };
  const a = ops.parseHost(HOST, output({ containers: container('t-e500-a') }));
  const run = (parts) => ops.decide(CONFIG, [a, ops.parseHost(b, output(parts))], {}, () => true, NOW).remove;
  assert.equal(run({}).length, 1);
  assert.equal(run({ worktrees: '/w/r/e-500-x' }).length, 0);
  assert.equal(run({ worktrees: null }).length, 0);
});

test('資料卷：從第一次看到沒人用開始算；有人用就重來；部署用的不刪', () => {
  const first = decide({ volumes: volume('v-e500') });
  assert.deepEqual(first.remove, []);
  assert.equal(first.firstIdle['A|volume|v-e500'], NOW);
  const state = { firstIdle: { 'A|volume|v-e500': NOW - 25 * 3600_000 } };
  assert.deepEqual(names(decide({ volumes: volume('v-e500') }, { state }).remove), ['v-e500']);
  for (const created of [undefined, 'x']) {
    const r = decide({ volumes: JSON.stringify({ name: 'v-e500', created, labels: {} }) }, { state });
    assert.deepEqual([r.remove, r.keep[0].reason], [[], '查不到建立時間']);
  }
  const mounts = [{ Type: 'volume', Name: 'v-e500' }];
  const busy = decide({ volumes: volume('v-e500'), containers: container('x', { mounts }) }, { state });
  assert.equal(busy.firstIdle['A|volume|v-e500'], undefined);
  assert.ok(!names(busy.remove).includes('v-e500'));
  const lost = decide({ volumes: volume('v-e500'), containers: null }, { state });
  assert.deepEqual([lost.remove, lost.firstIdle], [[], {}], '失聯後重新計時');
  assert.deepEqual(decide({ volumes: volume('v-e500', { 'com.docker.compose.project': 'p' }) }, { state }).remove, []);
  assert.deepEqual(decide({ volumes: volume('v-e500', { 'elf.keep': 'true' }) }, { state }).remove, []);
});

test('PR：要有合併的、不能有開著的，別張單的不算', () => {
  const pr = (state, headRefName, title = '') => ({ state, headRefName, title });
  const ask = (nodes, ticket = '500') => ops.prsDone(nodes, ticket);
  assert.equal(ask([pr('MERGED', 'feat/e-500-a')]), true);
  assert.equal(ask([pr('MERGED', 'feat/e-500-a'), pr('OPEN', 'x', 'fix(E-500): y')]), false);
  assert.equal(ask([pr('CLOSED', 'feat/e-500-a')]), false);
  assert.equal(ask([pr('MERGED', 'feat/e-5001-a')]), 'none');
  assert.equal(ask([pr('MERGED', 'fix/e-600-b', 'fix(E-600): follow-up to E-500')]), 'none', '別張單的後續 PR');
  assert.equal(ask([pr('MERGED', 'fix/e613v', 'follow-up E-500')]), 'none', '分支 e613v 也有單號');
  assert.equal(ask([pr('MERGED', 'feat/e-500-a'), pr('OPEN', 'fix/e-600-b', 'follow-up to E-500')]), false, '開著的寧可算');
  assert.equal(ask([pr('MERGED', 'my-branch', 'feat(E-500): x')]), true, '分支沒單號才看標題');
  assert.equal(ask([pr('MERGED', 'chore/pg-e16'), pr('MERGED', 'x', 'bump pg e16')], '16'), false, 'e16 不能確定是 E-16');
  assert.equal(ask([pr('CLOSED', 'fix/e16', 'fix(E-16): x')], '16'), false, '分不出來不能當成沒有 PR');
  assert.equal(ask([pr('MERGED', 'fix/e-94v', 'follow up E-500')]), false, '分支像別張單就不看標題');
  const uuid = pr('MERGED', 'fix/cb87bcfa-e500-4c12-bb0d-085b65436940', 'fix(E-600): follow-up to E-500');
  assert.deepEqual([ask([uuid]), ask([uuid], '600')], [false, false], 'UUID 裡的不是單號，標題又有兩張單');
  for (const ticket of ['500', '600']) assert.equal(ask([pr('MERGED', 'feat/e-600-follow-e-500')], ticket), false, '一個 PR 不能證明兩張單');
  assert.equal(ask([pr('MERGED', 'feat/e-500-add-e2e')]), true, 'e2e 不是單號');
  assert.equal(ask([pr('MERGED', 'test/e2e-login', 'test(E-500): login')]), true, '分支只有 e2e 就看標題');
  assert.equal(ask([pr('MERGED', 'feat/e-16-a')], '16'), true);
  assert.equal(ask([pr('MERGED', 'feat/e-16-a'), pr('OPEN', 'fix/e16')], '16'), false, '開著的寧可算');
});

test('能跑幾個測試是照實際 CPU 與記憶體算', () => {
  const cap = (docker, machine) => ops.capacity(CONFIG, { ...ops.parseHost({ ...HOST, unit: 'sandbox' }, output({ docker, machine })) });
  const small = cap(`4 ${7.2 * 1024 ** 3}`, 'Linux\n4\n/dev/x 1 1 1 50% /\n6291456\n0.1');
  assert.deepEqual([small.max, small.now], [1, 1]);
  const big = cap(`8 ${24 * 1024 ** 3}`, 'Linux\n8\n/dev/x 1 1 1 50% /\n20971520\n6');
  assert.deepEqual([big.max, big.now], [3, 0]);
});

test('刪之前重查：同一個、沒人用過、不用保留才刪；docker 不用強制', () => {
  const attempt = (item, replies) => {
    const calls = [];
    const reason = ops.removeOne(HOST, item, (host, script) => {
      calls.push(script);
      return { code: 0, err: '', out: '', ...replies.find(([start]) => script.startsWith(start))?.[1] };
    });
    return [reason, calls.filter((script) => /^(docker (volume )?rm|sbx --no-input rm) /.test(script))];
  };
  const kept = (item, replies, why) => {
    const [reason, removed] = attempt(item, replies);
    assert.match(reason, why);
    assert.deepEqual(removed, []);
  };

  const s = { kind: 'sandbox', name: 's-e500', created: Date.parse(ago(60)), idleSince: Date.parse(ago(50)) };
  const live = (extra) => [['sbx --no-input ls', { out: JSON.stringify([sandbox('s-e500', extra)]) }]];
  kept(s, live({ status: 'running' }), /停止/);
  kept(s, live({ last_used_at: ago(1) }), /剛有人用過/);
  kept(s, live({ last_used_at: undefined }), /剛有人用過/);
  kept(s, live({ created_at: ago(55) }), /重新建立/);
  kept(s, live({ created_at: undefined }), /查不到建立時間/);
  kept(s, [['sbx', { code: 1, out: '[]' }]], /查不到/);
  assert.deepEqual(attempt(s, live()), [null, ["sbx --no-input rm --force 's-e500'"]]);

  const c = { kind: 'container', name: 'x', id: 'id-x', idleSince: Date.parse(ago(50)) };
  const inspect = (extra) => [['docker inspect', { out: container('x', extra) }]];
  kept(c, inspect({ state: { Status: 'running' } }), /剛有人用過/);
  kept(c, inspect({ state: { Status: 'exited', FinishedAt: ago(1) } }), /剛有人用過/);
  kept(c, inspect({ labels: { 'elf.keep': 'true' } }), /要保留/);
  kept(c, [['docker inspect', { out: container('renamed').replace('id-renamed', 'id-x') }]], /改了名稱/);
  kept(c, [['docker inspect', { code: 1 }]], /查不到/);
  assert.deepEqual(attempt(c, inspect()), [null, ["docker rm 'id-x'"]]);

  const name = "a'; rm -rf /";
  const v = { kind: 'volume', name, created: Date.parse(ago(200)), idleSince: NOW };
  const look = (users, labels) => [['docker volume inspect', { out: volume(name, labels) }], ['ids=', users]];
  kept(v, look({ out: JSON.stringify([{ Type: 'volume', Name: name }]) }), /在用/);
  kept(v, look({ code: 1 }), /查不到/);
  kept(v, look({}, { 'elf.keep': 'true' }), /要保留/);
  kept({ ...v, created: 1 }, look({}), /重新建立/);
  for (const created of [undefined, 'x']) kept(v, [['docker volume inspect', { out: JSON.stringify({ name, created, labels: {} }) }]], /查不到建立時間/);
  assert.deepEqual(attempt(v, look({ out: '[]' })), [null, ["docker volume rm 'a'\\''; rm -rf /'"]]);
});

test('查 PR：全部翻頁拿齊、開著的只拿一次；沒拿齊就是查不到，而且說得出原因', () => {
  const pr = (id, state, headRefName) => ({ id, state, headRefName, title: '沒寫單號' });
  const merged = pr('m', 'MERGED', 'feat/e-500-a');
  const open = pr('o', 'OPEN', 'fix/e-500-b');
  const other = pr('x', 'OPEN', 'fix/e-9-b');
  const lookup = (openPages, ownPages = [[merged]], counts = {}) => {
    const queries = [];
    const reply = (query) => {
      queries.push(query);
      const isOpen = query.includes('query:"org:o is:open is:pr ');
      const ticket = /query:"org:o \\"E-(\d+)\\" is:pr /.exec(query)?.[1];
      assert.ok(isOpen || ticket, query);
      assert.match(query, /\{issueCount pageInfo\{hasNextPage endCursor\} nodes\{\.\.\. on PullRequest\{id title state headRefName\}\}\}/);
      const pages = isOpen ? openPages : ticket === '500' ? ownPages : [[]];
      const page = Number(/after:"(\d+)"/.exec(query)?.[1] ?? 0);
      const issueCount = (isOpen ? counts.open : counts.own) ?? pages.flat().length;
      return JSON.stringify({ data: { search: { issueCount, pageInfo: { hasNextPage: page + 1 < pages.length, endCursor: String(page + 1) }, nodes: pages[page] } } });
    };
    return { ask: ops.prLookup('o', reply), queries, reply };
  };
  const clean = lookup([[other]]);
  assert.deepEqual([clean.ask('500'), clean.ask('501')], [true, 'none']);
  assert.equal(clean.queries.filter((query) => query.includes('is:open')).length, 1, '開著的只拿一次');
  assert.equal(lookup([[other], [open]]).ask('500'), false, '第二頁才有開著的 PR');
  assert.equal(lookup([[]], [[{ ...merged, id: 'n', headRefName: 'fix/e-600' }], [merged]]).ask('500'), true, '這張單的也會翻頁');
  for (const [why, broken, problem] of [
    ['開著的少一個', lookup([[other]], undefined, { open: 2 }), /有 2 個，只拿到 1 個/],
    ['這張單的少一個', lookup([[]], [[]], { own: 1 }), /有 1 個，只拿到 0 個/],
    ['重複掩蓋漏掉的', lookup([[other], [other]]), /變動/],
    ['看不到內容的', lookup([[{}]]), /看不到/],
    ['少了分支名稱', lookup([[{ ...other, headRefName: undefined }]]), /看不到/],
    ['空的一頁', lookup([[], [other]]), /翻不下去/]
  ]) {
    assert.equal(broken.ask('500'), null, why);
    assert.match(broken.ask.problem, problem, why);
  }
  const many = (from) => Array.from({ length: 100 }, (_, i) => pr(`p${from + i}`, 'OPEN', 'x'));
  assert.equal(lookup([many(0), [other]]).ask('500'), true, '兩次一樣');
  const moving = lookup([many(0), [pr('p200', 'OPEN', 'x')]]);
  const racing = ops.prLookup('o', (query) => {
    const answer = JSON.parse(moving.reply(query));
    // 第二次從頭拿時，漏掉的那一個才出現。
    if (moving.queries.filter((q) => q.includes('is:open')).length > 2 && query.includes('after:')) answer.data.search.nodes = [open];
    return JSON.stringify(answer);
  });
  assert.equal(racing('500'), null, '總數一樣但內容變了');
  assert.match(racing.problem, /變動/);
  const silent = ops.prLookup('o', () => { throw new Error(''); });
  assert.deepEqual([silent('500'), silent.problem], [null, '原因不明']);
  const down = ops.prLookup('o', () => { throw new Error('沒登入\n細節'); });
  assert.deepEqual([down('500'), down.problem], [null, '沒登入']);
});

test('查 Linear：真的跑假的 orca；只有這張單「已完成」而且指令成功才放行', () => {
  const bin = path.join(ROOT, 'orca-bin');
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, 'orca'), `#!/bin/sh
issue() { echo '{"ok":true,"result":{"issue":{"identifier":"'$1'","url":"https://linear.app/'\${3:-ws}'/issue/'$1'/x","title":"@@begin t9","state":{"name":"x","type":"'$2'"}}}}'; }
case "$*" in
  "linear issue E-500 --json") issue E-500 completed;;
  "linear issue E-501 --json") issue E-501 started;;
  "linear issue E-502 --json") issue E-502 canceled;;
  "linear issue E-503 --json") echo '{"ok":false,"error":{"message":"Entity not found: Issue"}}'; exit 1;;
  "linear issue E-504 --json") issue E-999 completed;;
  "linear issue E-505 --json") echo 'Orca is not running'; exit 1;;
  "linear issue E-506 --json") echo '{"ok":false,"error":{"message":"timeout"}}'; exit 1;;
  "linear issue E-510 --json") issue E-510 completed other;;
  "linear issue E-508 --json") issue E-508 completed; exit 1;;
  "linear issue E-509 --json") issue E-509 completed; sleep 30 & echo $! >"$PIDS"; wait;;
esac
`, { mode: 0o755 });
  const pids = path.join(ROOT, 'pids');
  const env = { PATH: `${bin}:${process.env.PATH}`, PIDS: pids };
  const workspace = 'ws';
  const all = ops.linearDone(['500', '501', '502', '503', '504', '505', '506', '507', '508'], { env, workspace });
  assert.deepEqual([...all.answers], [['500', true], ['501', false], ['502', false], ['503', false], ['504', null], ['505', null], ['506', null], ['507', null], ['508', null]]);
  assert.match(all.problem, /不是這張單/);
  assert.equal(ops.linearDone(['505'], { env, workspace }).problem, 'Orca is not running');
  assert.equal(ops.linearDone(['500', '503'], { env, workspace }).problem, undefined);
  const stuck = ops.linearDone(['509', '500'], { env, workspace, each: 1500 });
  assert.deepEqual([...stuck.answers], [['509', null], ['500', true]], '卡住的不影響別張');
  assert.match(stuck.problem, /逾時/);
  assert.equal(ops.linearDone(['510'], { env, workspace }).answers.get('510'), null, '別的工作區的同號單不算');
  // 剛被結束的程序可能還沒被系統回收，等一下再看；一直沒回收的（Z）也算已結束。
  const { spawnSync } = require('node:child_process');
  const pid = Number(fs.readFileSync(pids, 'utf8'));
  const alive = () => {
    try { process.kill(pid, 0); } catch (error) { if (error.code === 'ESRCH') return false; throw error; }
    const ps = spawnSync('ps', ['-o', 'stat=', '-p', String(pid)], { encoding: 'utf8' });
    return ps.status !== 0 || !/^Z/.test(ps.stdout.trim()); // ps 不能用時當作還活著，測試會失敗
  };
  for (let i = 0; i < 20 && alive(); i += 1) spawnSync('sleep', ['0.1']);
  assert.equal(alive(), false, '逾時後沒有留下程序');
  assert.deepEqual([...ops.linearDone(['500'], { env, workspace, total: 0 }).answers], [['500', null]], '沒輪到的就是查不到');
  assert.deepEqual(ops.linearDone([]).answers.size, 0);
});

test('整個流程：只檢查不刪、--apply 才刪、--notify 同一件事只說一次、沒有 PR 就看 Linear', () => {
  fs.writeFileSync(process.env.ELF_OPS_CONFIG, JSON.stringify({ org: 'elf-express', hosts: [HOST] }));
  const log = console.log;
  console.log = () => {};
  try {
    let answer = true;
    let removed = [];
    let linear = true;
    const asked2 = [];
    const deps = {
      askPrs: () => answer,
      linearDone: (tickets, { workspace }) => (assert.equal(workspace, 'elf-express'), asked2.push(tickets), { answers: new Map(tickets.map((t) => [t, linear])), problem: linear === null ? '斷線' : undefined }),
      shell: (host, script) => {
        if (script.startsWith('docker inspect')) return { code: 0, out: container('t-e500-a'), err: '' };
        if (script.startsWith('docker rm')) return removed.push(script), { code: 0, out: '', err: '' };
        const mark = /@@begin([0-9a-f]{32}) machine/.exec(script)[1];
        return { code: 0, err: '', out: output({ containers: [container('t-e500-a'), container('lonely')].join('\n') }).replace(/^@@(begin|end) /gm, `@@$1${mark} `) };
      }
    };
    assert.equal(ops.main([], deps), 0);
    assert.deepEqual(removed, []);
    assert.equal(ops.main(['--notify'], deps), 0, '第一次要說');
    assert.equal(ops.main(['--notify'], deps), 1, '同一件事不再說');
    assert.equal(ops.main(['--apply', '--notify'], deps), 0, '有刪東西要說');
    assert.equal(removed.length, 1);
    assert.equal(fs.readFileSync(path.join(process.env.ELF_OPS_STATE, 'removed.jsonl'), 'utf8').trim().split('\n').length, 1);

    assert.deepEqual(asked2, [], '有合併的 PR 就不用問 Linear');
    const last = () => fs.readFileSync(path.join(process.env.ELF_OPS_STATE, 'last-report.txt'), 'utf8');
    answer = 'none';
    for (const [state, why] of [[false, /Linear 不是「已完成」/], [null, /Linear 沒查完.*斷線/]]) {
      removed = [];
      linear = state;
      ops.main(['--apply'], deps);
      assert.deepEqual(removed, []);
      assert.match(last(), why);
    }
    linear = true;
    ops.main(['--apply'], deps);
    assert.equal(removed.length, 1);
    assert.deepEqual(asked2.at(-1), ['500']);
    assert.match(fs.readFileSync(path.join(process.env.ELF_OPS_STATE, 'removed.jsonl'), 'utf8').trim().split('\n').at(-1), /Linear 已完成/);
    for (const blocked of [false, null]) {
      removed = [];
      answer = blocked;
      ops.main(['--apply'], deps);
      assert.deepEqual(removed, [], `Linear 已完成蓋不過 PR ${blocked}`);
    }
    answer = true;
    let asked = 0;
    removed = [];
    ops.main(['--apply'], { ...deps, askPrs: () => ++asked === 1 });
    assert.deepEqual([asked, removed], [2, []], '盤點之後才開的 PR 也擋得住');
    asked = 0;
    const two = [container('t-e500-a'), container('t-e500-b')].join('\n');
    ops.main(['--apply'], {
      askPrs: () => ++asked <= 2,
      shell: (host, script) => {
        if (script.startsWith('docker inspect')) return { code: 0, out: container(script.includes('id-t-e500-b') ? 't-e500-b' : 't-e500-a'), err: '' };
        const r = deps.shell(host, script);
        return script.startsWith('docker rm') ? r : { ...r, out: r.out.replace(container('t-e500-a'), () => two) };
      }
    });
    assert.deepEqual([asked, removed], [3, ["docker rm 'id-t-e500-a'"]], '刪到一半才開的 PR 也擋得住');
    removed = [];
    ops.main(['--apply'], { ...deps, askPrs: Object.assign(() => null, { problem: '沒登入' }) });
    assert.deepEqual(removed, []);
    assert.match(fs.readFileSync(path.join(process.env.ELF_OPS_STATE, 'last-report.txt'), 'utf8'), /PR 沒查完.*沒登入/);
    ops.main(['--apply'], { ...deps, askPrs: Object.assign(() => true, { problem: '限流' }) });
    assert.equal(fs.readFileSync(path.join(process.env.ELF_OPS_STATE, 'last-report.txt'), 'utf8').match(/PR 沒查完/g).length, 1, '同一個原因只寫一次');
    assert.throws(() => ops.main(['--aply'], deps), /不認得/);
    assert.throws(() => ops.main(['--apply', '--done', 'E-500'], deps), /不認得/, '不接受別人說已完成');
  } finally {
    console.log = log;
  }
});

test('蒐集指令是正確的 sh，而且設定檔寫錯會拒絕', () => {
  const { spawnSync } = require('node:child_process');
  const script = ops.collectScript({ name: 'x', roots: ['~', '~/a b', "/it's"] });
  assert.equal(spawnSync('sh', ['-n'], { input: script }).status, 0);
  for (const bad of [{ hosts: [] }, { org: 'x', hosts: [{ name: 'a' }] }, { org: 'x y', hosts: [HOST] }, { org: 'x', hosts: [{ ...HOST, ssh: '-oProxyCommand=x' }] }, { org: 'x', hosts: [HOST], idleHours: 0 }, { org: 'x', hosts: [HOST, { ...HOST, ssh: 'b' }] }]) {
    assert.throws(() => ops.checkConfig(bad));
  }
  assert.throws(() => ops.checkConfig({ org: 'x', hosts: [{ roots: ['/w'] }, { roots: ['/w'] }] }), /沒有 name/);
});

test('工作樹放在 repo 裡面（Orca 的 .orca/worktrees）也找得到：roots 只要寫放 repo 的資料夾', () => {
  const { spawnSync } = require('node:child_process');
  const home = path.join(ROOT, 'nested-home');
  const repo = path.join(home, 'repos', 'app');
  fs.mkdirSync(repo, { recursive: true });
  const git = (...args) => {
    const r = spawnSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
  };
  git('init', '-q', '-b', 'dev');
  git('commit', '-q', '--allow-empty', '-m', 'init');
  git('worktree', 'add', '-q', '.orca/worktrees/app/e-777-x', '-b', 'feat/e-777-x');
  const host = { name: 'x', roots: ['~/repos'] };
  const r = spawnSync('sh', ['-s'], { input: ops.collectScript(host), encoding: 'utf8', env: { HOME: home, PATH: process.env.PATH } });
  const { worktrees } = ops.parseHost(host, r.stdout);
  assert.ok(worktrees.some((line) => line.endsWith('/repos/app/.orca/worktrees/app/e-777-x')), worktrees.join('\n'));
  assert.ok(worktrees.includes('refs/heads/feat/e-777-x'), worktrees.join('\n'));
});

test('真的用 sh 跑：查不到就是查不到，~ 會展開，指令不會吃掉後面的腳本', () => {
  const { spawnSync } = require('node:child_process');
  const home = path.join(ROOT, 'home');
  const bin = path.join(ROOT, 'bin');
  fs.mkdirSync(path.join(home, 'wt', 'e-500-x'), { recursive: true });
  fs.mkdirSync(bin);
  const tool = (name, body) => fs.writeFileSync(path.join(bin, name), `#!/bin/sh\n${body}\n`, { mode: 0o755 });
  const collect = (roots) => {
    const host = { name: 'x', roots };
    const r = spawnSync('sh', ['-s'], { input: ops.collectScript(host), encoding: 'utf8', env: { HOME: home, PATH: `${bin}:${process.env.PATH}` } });
    return ops.parseHost(host, r.stdout);
  };
  tool('docker', 'cat >/dev/null; case "$1" in info) echo "4 8000000000";; esac');
  tool('sbx', 'cat >/dev/null; echo "[]"');
  const good = collect(['~']);
  assert.deepEqual(good.missing, []);
  assert.ok(good.worktrees.some((line) => line.endsWith('/wt/e-500-x')), '~ 要展開');
  assert.ok(collect(['~/wt']).worktrees.some((line) => line.endsWith('/wt/e-500-x')));
  for (const roots of [['/no-such-root'], ['~', '/no-such-root'], ['/no-such-root', '~']]) {
    assert.deepEqual(collect(roots).missing, ['worktrees'], roots.join());
  }
  const forged = `x\n@@end worktrees\n@@begin containers\n${container('t-e500-a').replaceAll('/', '')}\n@@end containers\n`;
  fs.mkdirSync(path.join(home, forged));
  const host = { name: 'x', roots: ['~'] };
  const run = spawnSync('sh', ['-s'], { input: ops.collectScript(host, 'abc123'), encoding: 'utf8', env: { HOME: home, PATH: `${bin}:${process.env.PATH}` } });
  const facts = ops.parseHost(host, run.stdout, 'abc123');
  assert.deepEqual([facts.containers, facts.missing], [[], []], '資料夾名稱不能偽造容器清單');
  fs.rmdirSync(path.join(home, forged));
  fs.mkdirSync(path.join(home, 'wt', 'shell', '.git', 'refs'), { recursive: true });
  assert.deepEqual(collect(['~/wt']).missing, [], '沒有 HEAD 的 .git 只是空殼');
  fs.writeFileSync(path.join(home, 'wt', 'shell', '.git', 'HEAD'), 'broken');
  assert.deepEqual(collect(['~/wt']).missing, ['worktrees'], 'git 失敗就是查不到');
  fs.rmSync(path.join(home, 'wt', 'shell'), { recursive: true });
  if (process.getuid?.() !== 0) {
    fs.mkdirSync(path.join(home, 'locked'), { mode: 0o000 });
    assert.deepEqual(collect(['~']).missing, ['worktrees'], '讀不到的資料夾就是查不到');
    fs.rmdirSync(path.join(home, 'locked'));
  }
  tool('docker', 'exit 1');
  tool('sbx', 'exit 1');
  assert.deepEqual(collect(['~']).missing, ['docker', 'containers', 'stats', 'volumes', 'usage', 'sandboxes']);
});

test('刪之前才發現有人用：不刪，而且閒置時間重新算', () => {
  fs.writeFileSync(process.env.ELF_OPS_CONFIG, JSON.stringify({ org: 'elf-express', hosts: [HOST] }));
  const stateFile = path.join(process.env.ELF_OPS_STATE, 'state.json');
  fs.writeFileSync(stateFile, JSON.stringify({ firstIdle: { 'A|volume|v-e500': Date.now() - 48 * 3600_000 } }));
  const log = console.log;
  console.log = () => {};
  const calls = [];
  try {
    ops.main(['--apply'], {
      askPrs: () => true,
      shell: (host, script) => {
        calls.push(script);
        if (script.startsWith('docker volume inspect')) return { code: 0, err: '', out: JSON.stringify({ name: 'v-e500', created: '2026-12-01T00:00:00Z', labels: {} }) };
        if (script.startsWith('ids=')) return { code: 0, err: '', out: JSON.stringify([{ Type: 'volume', Name: 'v-e500' }]) };
        const mark = /@@begin([0-9a-f]{32}) machine/.exec(script)[1];
        return { code: 0, err: '', out: output({ volumes: JSON.stringify({ name: 'v-e500', created: '2026-12-01T00:00:00Z', labels: {} }) }).replace(/^@@(begin|end) /gm, `@@$1${mark} `) };
      }
    });
  } finally {
    console.log = log;
  }
  assert.ok(calls.some((script) => script.startsWith('ids=')), '有重查');
  assert.ok(!calls.some((script) => script.startsWith('docker volume rm')));
  assert.deepEqual(JSON.parse(fs.readFileSync(stateFile, 'utf8')).firstIdle, {});
});

test('刪之前重查 PR 失敗：不刪、報告說得出原因、閒置時間不重新算', () => {
  fs.mkdirSync(process.env.ELF_OPS_STATE, { recursive: true });
  fs.writeFileSync(process.env.ELF_OPS_CONFIG, JSON.stringify({ org: 'elf-express', hosts: [HOST] }));
  const stateFile = path.join(process.env.ELF_OPS_STATE, 'state.json');
  const since = Date.now() - 48 * 3600_000;
  fs.writeFileSync(stateFile, JSON.stringify({ firstIdle: { 'A|volume|v-e500': since } }));
  const v = JSON.stringify({ name: 'v-e500', created: '2026-12-01T00:00:00Z', labels: {} });
  const calls = [];
  let asked = 0;
  const askPrs = () => {
    asked += 1;
    if (asked === 1) return true;
    askPrs.problem = '限流';
    return null;
  };
  const log = console.log;
  console.log = () => {};
  try {
    ops.main(['--apply'], {
      askPrs,
      shell: (host, script) => {
        calls.push(script);
        const mark = /@@begin([0-9a-f]{32}) machine/.exec(script)?.[1];
        return { code: 0, err: '', out: mark ? output({ volumes: v }).replace(/^@@(begin|end) /gm, `@@$1${mark} `) : v };
      }
    });
  } finally {
    console.log = log;
  }
  assert.equal(asked, 2);
  assert.ok(!calls.some((script) => script.startsWith('docker volume rm')));
  assert.equal(JSON.parse(fs.readFileSync(stateFile, 'utf8')).firstIdle['A|volume|v-e500'], since);
  assert.match(fs.readFileSync(path.join(process.env.ELF_OPS_STATE, 'last-report.txt'), 'utf8'), /PR 沒查完.*限流/);
});

test('撞到另一次檢查時不叫醒機器人，也不蓋掉報告', () => {
  const { spawnSync } = require('node:child_process');
  const state = process.env.ELF_OPS_STATE;
  fs.mkdirSync(path.join(state, 'lock'), { recursive: true });
  fs.writeFileSync(path.join(state, 'last-report.txt'), '上一份');
  const r = spawnSync(process.execPath, [path.join(__dirname, 'elf-ops.cjs'), '--notify'], { encoding: 'utf8', env: process.env });
  assert.equal(r.status, 1, r.stderr);
  assert.equal(fs.readFileSync(path.join(state, 'last-report.txt'), 'utf8'), '上一份');
  const old = new Date(Date.now() - 20 * 60_000);
  fs.utimesSync(path.join(state, 'lock'), old, old);
  const log = console.log;
  console.log = () => {};
  try {
    ops.main([], { askPrs: () => null, shell: () => ({ code: 1, out: '', err: 'x' }) });
  } finally {
    console.log = log;
  }
  assert.equal(fs.existsSync(path.join(state, 'lock')), false, '上次被強制結束留下的鎖可以接手');
});
