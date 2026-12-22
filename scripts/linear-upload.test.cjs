#!/usr/bin/env node
'use strict';
// Tests for workflow/elf-linear-superspec/scripts/linear-upload.cjs against a fake Linear:
// a local HTTP server answers the GraphQL calls and takes the PUT uploads. Nothing reaches
// Linear. Run: node scripts/linear-upload.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const SCRIPT = path.join(__dirname, '..', 'workflow', 'elf-linear-superspec', 'scripts', 'linear-upload.cjs');
const { contentType, commentBody } = require(SCRIPT);

function fakeLinear(opts = {}) {
  const calls = [];
  const puts = [];
  const server = http.createServer((req, res) => {
    let chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks);
      if (req.method === 'PUT') {
        puts.push({ url: req.url, headers: req.headers, size: raw.length, raw });
        res.writeHead(opts.putStatus || 200);
        return res.end();
      }
      const { query, variables } = JSON.parse(raw.toString('utf8'));
      calls.push({ auth: req.headers.authorization, query, variables });
      const send = (data) => {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(data));
      };
      if (query.includes('issue(id:')) {
        if (opts.noIssue) return send({ data: { issue: null } });
        return send({ data: { issue: { id: 'issue-uuid', identifier: variables.id, url: 'https://linear.app/x/issue/' + variables.id } } });
      }
      if (query.includes('fileUpload')) {
        const n = calls.filter((c) => c.query.includes('fileUpload')).length;
        const base = 'https://storage.example.test';
        return send({
          data: {
            fileUpload: {
              success: true,
              uploadFile: {
                uploadUrl: opts.uploadUrl || `${base}/put/${n}`,
                assetUrl: `https://uploads.linear.app/asset-${n}`,
                headers: opts.headers || [{ key: 'x-goog-meta-test', value: 'ok' }]
              }
            }
          }
        });
      }
      if (query.includes('attachmentCreate')) {
        return send({ data: { attachmentCreate: { success: true, attachment: { id: 'att-' + calls.length, url: variables.input.url, title: variables.input.title } } } });
      }
      if (query.includes('commentCreate')) {
        return send({ data: { commentCreate: { success: true, comment: { id: 'c1', url: 'https://linear.app/x/issue/E-9#comment-c1' } } } });
      }
      if (query.includes('viewer')) {
        if (opts.badKey) return send({ errors: [{ message: 'Authentication required' }] });
        return send({ data: { viewer: { name: 'Tester' } } });
      }
      send({ errors: [{ message: 'unexpected query' }] });
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, calls, puts })));
}

function run(args, env, input) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, ['--require', preload, SCRIPT, ...args], {
      env: { ...process.env, MOCK_SWAP: '', LINEAR_API_KEY: '', ELF_LINEAR_KEY_FILE: keyFile, ...env,
        MOCK_URL: env.LINEAR_API_URL || '', LINEAR_API_URL: 'https://ignored.invalid/graphql' }
    });
    let out = '';
    let err = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err += d));
    if (input !== undefined) p.stdin.end(input);
    else p.stdin.end();
    p.on('close', (code) => resolve({ code, out, err }));
  });
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'linear-upload-test-'));
const video = path.join(tmp, 'trial.webm');
const shot = path.join(tmp, 'step-1.png');
const body = path.join(tmp, 'body.md');
fs.writeFileSync(video, Buffer.alloc(1234, 1));
fs.writeFileSync(shot, Buffer.alloc(56, 2));
fs.writeFileSync(body, '1. 開首頁\n2. 按儲存\n');
const keyFile = path.join(tmp, 'key');

const preload = path.join(tmp, 'mock.cjs');
fs.writeFileSync(preload, `
// Deterministically replace a fixture pathname immediately after open, before any read.
if (['swap.png', 'swap.md', 'swap.key'].includes(process.env.MOCK_SWAP)) {
  const fs = require('node:fs');
  const open = fs.openSync;
  fs.openSync = (file, ...args) => {
    const fd = open(file, ...args);
    const path = require('node:path');
    if (file === path.join(path.dirname(process.env.ELF_LINEAR_KEY_FILE), process.env.MOCK_SWAP)) {
      fs.openSync = open;
      fs.renameSync(file, file + '.old');
      fs.writeFileSync(file, 'replacement', { flag: 'wx' });
    }
    return fd;
  };
}
const request = global.fetch;
global.fetch = (input, init) => {
  const url = new URL(input);
  const local = new URL(process.env.MOCK_URL);
  if (local.hostname !== '127.0.0.1' || init.redirect !== 'error') throw Error('unsafe request');
  if (init.method === 'POST' ? url.href !== 'https://api.linear.app/graphql'
      : url.origin !== 'https://storage.example.test') throw Error('unexpected destination');
  local.pathname = url.pathname;
  return request(local, init);
};
`);

const cases = [];
const test = (name, fn) => cases.push({ name, fn });

test('U01 content types by extension', () => {
  assert.equal(contentType('a.webm'), 'video/webm');
  assert.equal(contentType('a.PNG'), 'image/png');
  assert.equal(contentType('a.jpeg'), 'image/jpeg');
  assert.equal(contentType('a.bin'), 'application/octet-stream');
});

test('U02 comment embeds images and links other files', () => {
  const b = commentBody('畫面實測', '步驟', [
    { file: 'step-1.png', contentType: 'image/png', assetUrl: 'https://u/1' },
    { file: 'trial.webm', contentType: 'video/webm', assetUrl: 'https://u/2' }
  ]);
  assert.equal(b, '畫面實測\n\n步驟\n\n![step-1.png](https://u/1)\n[trial.webm](https://u/2)');
});

test('U03 uploads every file, attaches it, comments with heading and body', async () => {
  const f = await fakeLinear();
  try {
    const r = await run([`E-9`, video, shot, '--comment', '試車報告', '--body-file', body], {
      LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql`,
      LINEAR_API_KEY: 'lin_api_test'
    });
    assert.equal(r.code, 0, r.err);
    const out = JSON.parse(r.out);
    assert.equal(out.issue, 'E-9');
    assert.equal(out.uploads.length, 2);
    assert.equal(out.comment.url, 'https://linear.app/x/issue/E-9#comment-c1');
    assert.ok(f.calls.every((c) => c.auth === 'lin_api_test'), 'key sent as Authorization');
    const kinds = f.calls.map((c) => (c.query.match(/issue\(id:|fileUpload|attachmentCreate|commentCreate/) || ['?'])[0]);
    assert.deepEqual(kinds, ['issue(id:', 'fileUpload', 'attachmentCreate', 'fileUpload', 'attachmentCreate', 'commentCreate']);
    const fu = f.calls.filter((c) => c.query.includes('fileUpload')).map((c) => c.variables);
    assert.deepEqual(fu[0], { contentType: 'video/webm', filename: 'trial.webm', size: 1234 });
    assert.deepEqual(fu[1], { contentType: 'image/png', filename: 'step-1.png', size: 56 });
    assert.equal(f.puts.length, 2);
    assert.equal(f.puts[0].headers.authorization, undefined);
    assert.equal(f.puts[0].size, 1234);
    assert.equal(f.puts[0].headers['content-type'], 'video/webm');
    assert.equal(f.puts[0].headers['x-goog-meta-test'], 'ok', 'headers from fileUpload are sent');
    const att = f.calls.filter((c) => c.query.includes('attachmentCreate')).map((c) => c.variables.input);
    assert.deepEqual(att[0], { issueId: 'issue-uuid', title: 'trial.webm', url: 'https://uploads.linear.app/asset-1' });
    const comment = f.calls.find((c) => c.query.includes('commentCreate')).variables.input;
    assert.equal(comment.issueId, 'issue-uuid');
    assert.match(comment.body, /^試車報告\n\n1\. 開首頁\n2\. 按儲存\n\n\[trial\.webm\]\(https:\/\/uploads\.linear\.app\/asset-1\)\n!\[step-1\.png\]/);
  } finally {
    f.server.close();
  }
});

test('U04 without --comment it only attaches', async () => {
  const f = await fakeLinear();
  try {
    const r = await run([`E-9`, shot], { LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql`, LINEAR_API_KEY: 'k' });
    assert.equal(r.code, 0, r.err);
    assert.equal(JSON.parse(r.out).comment, null);
    assert.ok(!f.calls.some((c) => c.query.includes('commentCreate')));
  } finally {
    f.server.close();
  }
});

test('U05 a failed PUT stops with exit 1 and attaches nothing', async () => {
  const f = await fakeLinear({ putStatus: 403 });
  try {
    const r = await run([`E-9`, video], { LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql`, LINEAR_API_KEY: 'k' });
    assert.equal(r.code, 1);
    assert.match(r.err, /上傳失敗，HTTP 403/);
    assert.ok(!f.calls.some((c) => c.query.includes('attachmentCreate')));
  } finally {
    f.server.close();
  }
});

test('U06 unknown ticket: exit 1', async () => {
  const f = await fakeLinear({ noIssue: true });
  try {
    const r = await run([`E-404`, shot], { LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql`, LINEAR_API_KEY: 'k' });
    assert.equal(r.code, 1);
    assert.match(r.err, /找不到工作單 E-404/);
  } finally {
    f.server.close();
  }
});

test('U07 no key: exit 1 and says how to set one, nothing sent', async () => {
  const f = await fakeLinear();
  try {
    const r = await run([`E-9`, shot], {
      LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql`,
      LINEAR_API_KEY: '',
      ELF_LINEAR_KEY_FILE: path.join(tmp, 'missing')
    });
    assert.equal(r.code, 1);
    assert.match(r.err, /--set-key/);
    assert.equal(f.calls.length, 0);
  } finally {
    f.server.close();
  }
});

test('U08 usage errors: exit 2', async () => {
  assert.equal((await run(['E-9'], { LINEAR_API_KEY: 'k' })).code, 2);
  assert.equal((await run(['not-a-ticket', shot], { LINEAR_API_KEY: 'k' })).code, 2);
  assert.equal((await run(['E-9', path.join(tmp, 'nope.png')], { LINEAR_API_KEY: 'k' })).code, 2);
  assert.equal((await run(['E-9', shot, '--comment'], { LINEAR_API_KEY: 'k' })).code, 2);
  assert.equal((await run(['E-9', tmp], { LINEAR_API_KEY: 'k' })).code, 2, 'a folder is not a file');
});

test('U09 --set-key from a pipe writes a 600 file; --check uses it; --clear-key removes it', async () => {
  const f = await fakeLinear();
  try {
    const env = { ELF_LINEAR_KEY_FILE: keyFile, LINEAR_API_KEY: '', LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql` };
    const s = await run(['--set-key'], env, 'lin_api_piped\n');
    assert.equal(s.code, 0, s.err);
    assert.equal(fs.readFileSync(keyFile, 'utf8'), 'lin_api_piped\n');
    if (process.platform !== 'win32') assert.equal(fs.statSync(keyFile).mode & 0o777, 0o600);
    const c = await run(['--check'], env);
    assert.equal(c.code, 0, c.err);
    assert.match(c.out, /key 可用：Tester/);
    assert.equal(f.calls[0].auth, 'lin_api_piped');
    const d = await run(['--clear-key'], env);
    assert.equal(d.code, 0);
    assert.ok(!fs.existsSync(keyFile));
  } finally {
    f.server.close();
  }
});

test('U10 --check with a rejected key: exit 1 with Linear’s message', async () => {
  const f = await fakeLinear({ badKey: true });
  try {
    const r = await run(['--check'], { LINEAR_API_KEY: 'bad', LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql` });
    assert.equal(r.code, 1);
    assert.match(r.err, /Authentication required/);
  } finally {
    f.server.close();
  }
});

test('U11 reject unsafe upload locations and credential headers before PUT', async () => {
  for (const opts of [{ uploadUrl: 'http://storage.example.test' }, { headers: [{ key: 'Authorization', value: 'fake' }] }]) {
    const f = await fakeLinear(opts);
    try {
      const r = await run(['E-9', shot], { LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql`, LINEAR_API_KEY: 'k' });
      assert.equal(r.code, 1);
      assert.match(r.err, /不接受此上傳/);
      assert.equal(f.puts.length, 0);
    } finally { f.server.close(); }
  }
});

test('U12 reject key aliases as attachments and comment bodies', async () => {
  fs.writeFileSync(keyFile, 'dummy', { mode: 0o600 });
  const alias = path.join(tmp, 'alias.txt');
  fs.linkSync(keyFile, alias);
  for (const args of [[alias], [shot, '--comment', 'test', '--body-file', alias]]) {
    const r = await run(['E-9', ...args], { LINEAR_API_KEY: 'k' });
    assert.match(r.err, /禁止上傳 key/);
  }
});

test('U13 reject a replaced pathname before any API call', async () => {
  const f = await fakeLinear();
  const file = path.join(tmp, 'swap.png');
  fs.writeFileSync(file, 'original');
  try {
    const r = await run(['E-9', file], {
      LINEAR_API_KEY: 'k', MOCK_SWAP: 'swap.png', LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql`
    });
    assert.equal(fs.readFileSync(file, 'utf8'), 'replacement');
    assert.equal(r.code, 2);
    assert.match(r.err, /檔案已變更/);
    assert.equal(f.calls.length, 0);
  } finally { f.server.close(); }
});

test('U14 reject symlinks for attachments, comment bodies and stored keys', async () => {
  const link = path.join(tmp, 'link.png');
  fs.symlinkSync(shot, link);
  const f = await fakeLinear();
  try {
    const env = { LINEAR_API_KEY: 'k', LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql` };
    for (const args of [[link], [shot, '--comment', 'test', '--body-file', link]]) {
      const r = await run(['E-9', ...args], env);
      assert.match(r.err, /符號連結/);
    }
    const r = await run(['--check'], { ...env, LINEAR_API_KEY: '', ELF_LINEAR_KEY_FILE: link });
    assert.match(r.err, /符號連結/);
    assert.equal(f.calls.length, 0);
  } finally { f.server.close(); }
});

test('U15 malformed keys cannot replace a saved key or reach GraphQL', async () => {
  const f = await fakeLinear();
  const file = path.join(tmp, 'saved-key');
  const env = { ELF_LINEAR_KEY_FILE: file, LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql` };
  const invalid = 'first-line\nsecond-line';
  try {
    fs.writeFileSync(file, 'original', { mode: 0o600 });
    const saved = await run(['--set-key'], env, invalid);
    assert.equal(saved.code, 1);
    assert.equal(fs.readFileSync(file, 'utf8'), 'original');
    fs.writeFileSync(file, invalid);
    for (const source of ['', invalid]) {
      const r = await run(['--check'], { ...env, LINEAR_API_KEY: source });
      assert.equal(r.code, 1);
      assert.match(r.err, /key 格式/);
      assert.ok(!r.err.includes('first-line'));
    }
    assert.equal(f.calls.length, 0);
  } finally { f.server.close(); }
});

test('U16 reject copies of the active key before sending any file or comment', async () => {
  const f = await fakeLinear();
  const copy = path.join(tmp, 'copy.txt');
  const env = { LINEAR_API_KEY: 'fixture-token', LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql` };
  try {
    for (const ending of ['', '\n', '\r\n']) {
      fs.writeFileSync(copy, env.LINEAR_API_KEY + ending);
      for (const args of [[shot, copy], [shot, '--comment', env.LINEAR_API_KEY], [shot, '--comment', 'test', '--body-file', copy]]) {
        const r = await run(['E-9', ...args], env);
        assert.notEqual(r.code, 0);
        assert.match(r.err, /禁止上傳 key/);
        assert.ok(!r.err.includes(env.LINEAR_API_KEY));
      }
    }
    assert.equal(f.calls.length, 0);
    assert.equal(f.puts.length, 0);
  } finally { f.server.close(); }
});

test('U17 stored key authorizes GraphQL only and retains file permissions', async () => {
  const f = await fakeLinear();
  const file = path.join(tmp, 'upload-key');
  const env = { ELF_LINEAR_KEY_FILE: file, LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql` };
  try {
    fs.writeFileSync(file, 'fixture-stored\n', { mode: 0o600 });
    if (process.platform !== 'win32') {
      fs.chmodSync(file, 0o644);
      const denied = await run(['--check'], env);
      assert.equal(denied.code, 1);
      assert.match(denied.err, /本人/);
      assert.equal(f.calls.length, 0);
      fs.chmodSync(file, 0o600);
    }
    const r = await run(['E-9', video, '--comment', 'test', '--body-file', body], env);
    assert.equal(r.code, 0, r.err);
    assert.equal(f.calls.length, 4);
    assert.ok(f.calls.every(c => c.auth === 'fixture-stored'));
    assert.equal(f.puts.length, 1);
    assert.equal(f.puts[0].headers.authorization, undefined);
    assert.equal(f.puts[0].size, 1234);
    assert.ok(!r.out.includes('fixture-stored'));
  } finally { f.server.close(); }
});

for (const source of ['environment', 'file']) {
  test(`U${source === 'environment' ? 18 : 19} refuse padded whole-key copies from ${source} before any request`, async () => {
    const f = await fakeLinear();
    const key = 'fixture-padded-token';
    const copy = path.join(tmp, 'padded.txt');
    const env = {
      LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql`,
      ELF_LINEAR_KEY_FILE: path.join(tmp, 'stored-' + source),
      LINEAR_API_KEY: source === 'environment' ? key : ''
    };
    if (source === 'file') fs.writeFileSync(env.ELF_LINEAR_KEY_FILE, key + '\n', { mode: 0o600 });
    try {
      for (const value of [
        ` \t${key}\r\n\n \t`, `\uFEFF\u00a0${key}\u3000`,
        ' '.repeat(65535) + '\u3000' + key + '\n\n', ' '.repeat(65534) + key + '\n'
      ]) {
        fs.writeFileSync(copy, value);
        for (const args of [[shot, '--comment', 'test', '--body-file', copy], [shot, copy]]) {
          const r = await run(['E-9', ...args], env);
          assert.ok(!(r.out + r.err).includes(key), 'key disclosed');
          assert.equal(r.code, 1);
          assert.match(r.err, /禁止上傳 key/);
        }
      }
      assert.equal(f.calls.length, 0);
      assert.equal(f.puts.length, 0);
    } finally { f.server.close(); }
  });
}

test('U20 preserve binary, empty and text bytes including partial matches', async () => {
  const f = await fakeLinear();
  const key = 'fixture-partial';
  const samples = [
    Buffer.alloc(0), Buffer.from(' \t普通文字\r\n\n'), Buffer.from('prefix ' + key),
    Buffer.from(key + ' '.repeat(131072) + 'suffix'),
    Buffer.concat([Buffer.from(key), Buffer.from([0xff, 0, 0x80]), Buffer.alloc(1048576)])
  ];
  const names = samples.map((sample, i) => {
    const file = path.join(tmp, 'sample-' + i + '.bin');
    fs.writeFileSync(file, sample);
    return file;
  });
  try {
    const r = await run(['E-9', ...names], {
      LINEAR_API_KEY: key, LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql`
    });
    assert.equal(r.code, 0);
    assert.equal(f.puts.length, samples.length);
    samples.forEach((sample, i) => assert.ok(sample.equals(f.puts[i].raw), 'changed bytes'));
  } finally { f.server.close(); }
});

test('U21 reject replaced comment and key paths before GraphQL or PUT', async () => {
  const f = await fakeLinear();
  try {
    for (const name of ['swap.md', 'swap.key']) {
      const file = path.join(tmp, name);
      fs.writeFileSync(file, 'fixture-original', { mode: 0o600 });
      const isKey = name === 'swap.key';
      const r = await run(isKey ? ['--check'] : ['E-9', shot, '--comment', 'test', '--body-file', file], {
        MOCK_SWAP: name, ELF_LINEAR_KEY_FILE: isKey ? file : keyFile,
        LINEAR_API_KEY: isKey ? '' : 'k', LINEAR_API_URL: `http://127.0.0.1:${f.server.address().port}/graphql`
      });
      assert.equal(fs.readFileSync(file, 'utf8'), 'replacement');
      assert.equal(r.code, 1);
      assert.match(r.err, /檔案已變更/);
    }
    assert.equal(f.calls.length, 0);
    assert.equal(f.puts.length, 0);
  } finally { f.server.close(); }
});

(async () => {
  let failed = 0;
  for (const c of cases) {
    try {
      await c.fn();
      console.log(`ok   ${c.name}`);
    } catch (e) {
      failed += 1;
      console.log(`FAIL ${c.name}\n     ${e.message}`);
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`\n${cases.length - failed}/${cases.length} passed`);
  process.exit(failed ? 1 : 0);
})();
