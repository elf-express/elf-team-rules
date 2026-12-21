'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-cli-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const file = name => path.join(cwd, name);
  const mkdir = name => fs.mkdirSync(file(name), { recursive: true });
  const write = (name, text) => fs.writeFileSync(file(name), text);
  const read = name => fs.readFileSync(file(name), 'utf8');
  function run(args, expected, domains) {
    const env = { ...process.env };
    if (domains === undefined) delete env.DOCS_INTERNAL_DOMAINS;
    else env.DOCS_INTERNAL_DOMAINS = domains;
    const result = spawnSync(process.execPath, [path.join(__dirname, 'cli.cjs'), ...args],
      { cwd, env, encoding: 'utf8' });
    assert.ifError(result.error);
    assert.doesNotMatch(result.stderr, /MODULE_NOT_FOUND/);
    assert.equal(result.status, expected, result.stderr);
    return result;
  }
  return { file, mkdir, read, write, run };
}

const src = 'src/docs';
const dist = src + '/.vitepress/dist';
const allowlist = src + '/leak-allowlist.txt';
const scan = ['leak-scan', '--src', src, '--dist', dist, '--allowlist', allowlist];

test('leakScanCliNeverPrintsContent', t => {
  const { mkdir, write, run, file } = fixture(t);
  mkdir(dist);
  write(src + '/guide.md', '192.168.1.10\nsecret.corp.example');
  write(dist + '/index.html', '192.168.1.11');
  function report(args) {
    const { stdout, stderr } = run(args, 1, '.CORP.EXAMPLE, test.invalid');
    assert.match(stdout, /^::add-mask::corp\.example$/m);
    assert.match(stdout, /^::add-mask::test\.invalid$/m);
    const log = (stdout + stderr).replace(/^::add-mask::(?:corp\.example|test\.invalid)$/gm, '');
    assert.doesNotMatch(log, /192\.168\.1\.1[01]|corp\.example|test\.invalid/i);
    return log;
  }
  const log = report(scan);
  assert.match(log, /guide\.md:1 私有 IP/);
  assert.match(log, /guide\.md:2 內部網域/);
  assert.equal(log.match(/index\.html:1 私有 IP/g)?.length, 1);

  write(allowlist, '192.168.1.10\n# 10.0.0.1');
  write(dist + '/index.html', '192.168.1.10');
  const allowed = report([...scan.slice(0, -1), file(allowlist)]);
  assert.doesNotMatch(allowed, /私有 IP|leak-allowlist|10\.0\.0\.1/);
  assert.match(allowed, /guide\.md:2 內部網域/);
  write(src + '/guide.md', '192.168.1.10');
  run(scan, 0, 'corp.example');
});

test('leakScanFailsClosedWithoutDomains', t => {
  const { mkdir, run } = fixture(t);
  mkdir(dist);
  for (const domains of [undefined, '', ' , ']) {
    const { stdout, stderr } = run(scan, 1, domains);
    assert.match(stdout + stderr, /DOCS_INTERNAL_DOMAINS 未設定，公開文件不發布/);
  }
});

test('leakScanRejectsMalformedDomainList', t => {
  const { mkdir, write, run } = fixture(t);
  mkdir(dist);
  write(src + '/guide.md', 'internal docs-a.invalid');
  for (const domains of ['docs-a.invalid;docs-b.invalid', 'docs-a.invalid，docs-b.invalid',
    'docs-a.invalid；docs-b.invalid', 'https://docs-a.invalid', '*.docs-a.invalid',
    '"docs-a.invalid"', 'docs-a.invalid.']) {
    const { stdout, stderr } = run(scan, 1, domains);
    assert.match(stderr, /DOCS_INTERNAL_DOMAINS 格式不合法，公開文件不發布/);
    assert.doesNotMatch(stdout + stderr, /docs-a\.invalid|docs-b\.invalid|internal|::add-mask::/);
  }
});

test('leakScanRejectsLinkedAllowlistAndDirectory', t => {
  const { mkdir, file, write, run } = fixture(t);
  mkdir(dist);
  write('secret.corp.example', '10.0.0.1');
  fs.symlinkSync(file('secret.corp.example'), file(allowlist));
  const { stdout, stderr } = run(scan, 1, 'corp.example');
  assert.doesNotMatch(stdout + stderr, /secret\.corp\.example|10\.0\.0\.1/);
  fs.unlinkSync(file(allowlist));
  mkdir(allowlist);
  run(scan, 1, 'corp.example');
});

function pages(t) {
  const { mkdir, file, write, read, run } = fixture(t);
  mkdir('site');
  function publish(tag) {
    mkdir(dist);
    write(dist + '/index.html', tag);
    run(['publish-pages', '--site', 'site', '--dist', dist, '--tag', tag], 0);
    assert.equal(read('site/' + tag + '/index.html'), tag);
  }
  return { publish, read, file };
}

test('publishPagesWritesLatestAndVersions', t => {
  const { publish, read, file } = pages(t);
  const tags = ['v0.2.0', 'v0.1.1', 'v0.3.0-rc.1'];
  for (const tag of tags) publish(tag);
  for (const tag of tags) assert.ok(fs.statSync(file('site/' + tag)).isDirectory());
  assert.equal(JSON.parse(read('site/versions.json')).latest, 'v0.2.0');
  assert.match(read('site/latest/index.html'), /\.\.\/v0\.2\.0\//);
  assert.ok(fs.statSync(file('site/.nojekyll')).isFile());
  assert.equal(fs.existsSync(file('site/.trash')), false);
});

test('publishPagesPrereleaseOnlyHasNoLatest', t => {
  const { publish, read, file } = pages(t);
  publish('v0.1.0-rc.1');
  assert.equal(fs.existsSync(file('site/latest')), false);
  assert.equal(JSON.parse(read('site/versions.json')).latest, null);
});

const internal = (id, tag, repo = '100') => ['publish-internal', '--root', 'root', '--project', id,
  '--name', id, '--staging', 'root/.tmp/build', '--tag', tag, '--repository-id', repo];

test('publishInternalUpdatesRootFiles', t => {
  const { mkdir, file, write, read, run } = fixture(t);
  function publish(id, tag, content) {
    mkdir('root/.tmp/build');
    write('root/.tmp/build/index.html', content);
    run(internal(id, tag), 0);
  }
  publish('alpha', 'v1.0.0', 'old');
  publish('beta', 'v2.0.0', 'beta');
  const projects = () => JSON.parse(read('root/projects.json')).projects.map(p => p.id);
  assert.deepEqual(projects(), ['alpha', 'beta']);
  assert.match(read('root/index.html'), /href="\/alpha\/v1\.0\.0\/"/);
  assert.match(read('root/index.html'), /href="\/beta\/v2\.0\.0\/"/);
  publish('alpha', 'v1.1.0', 'latest');
  const others = ['root/alpha/v1.1.0', 'root/beta/v2.0.0'];
  for (const dir of others) fs.utimesSync(file(dir), 100, 100);
  publish('alpha', 'v1.0.0', 'new');
  for (const dir of others) assert.equal(fs.statSync(file(dir)).mtimeMs, 100000);
  assert.equal(read('root/alpha/v1.0.0/index.html'), 'new');
  assert.match(read('root/alpha/latest/index.html'), /\.\.\/v1\.1\.0\//);
  run(['remove-project', '--root', 'root', '--project', 'alpha'], 0);
  assert.deepEqual(projects(), ['beta']);
  assert.equal(fs.existsSync(file('root/alpha')), false);
});

test('publishRejectsEscapingSymlinksBeforeSwap', t => {
  const { mkdir, file, run } = fixture(t);
  mkdir('outside');
  mkdir('root/.tmp/build');
  mkdir('site');
  for (const link of ['root/alpha', 'root/alpha/latest', 'root/.trash', 'site/latest']) {
    fs.mkdirSync(path.dirname(file(link)), { recursive: true });
    fs.symlinkSync(file('outside'), file(link), 'dir');
    run(link.startsWith('site/') ? ['publish-pages', '--site', 'site', '--dist',
      'root/.tmp/build', '--tag', 'v1.0.0'] : internal('alpha', 'v1.0.0'), 1);
    assert.deepEqual(fs.readdirSync(file('outside')), []);
    assert.ok(fs.existsSync(file('root/.tmp/build')));
    fs.unlinkSync(file(link));
  }
});

test('checkCliRejectsBadTagAndInputs', t => {
  const { run } = fixture(t);
  const check = (tag, id) => ['check', '--tag', tag, '--project', id,
    '--docs-dir', 'docs', '--name', 'Alpha'];
  run(check('main', 'alpha'), 1);
  run(check('v1.2', 'alpha'), 1);
  run(check('v1.2.0', '../x'), 1);
  assert.equal(run(check('v1.2.0', 'alpha'), 0).stdout, 'version=v1.2.0\nprerelease=false\n');
  assert.match(run(check('v1.2.0-rc.1', 'alpha'), 0).stdout, /^prerelease=true$/m);
});

test('cliUsageErrorsExitTwo', t => {
  const { run } = fixture(t);
  for (const args of [[], ['unknown'], ['check'], ['publish-pages', '--site'],
    ['remove-project', '--unknown', 'x'], ['leak-scan', 'extra']]) run(args, 2);
});

test('publishInternalRejectsLiveStagingAndInvalidMetadataBeforeSwap', t => {
  const { mkdir, file, write, read, run } = fixture(t);
  mkdir('root/beta/v1.0.0');
  mkdir('root/alpha/v1.0.0');
  mkdir('root/.tmp/build');
  write('root/alpha/v1.0.0/old', 'keep');
  const args = internal('alpha', 'v1.0.0');
  for (const staging of ['root/beta', 'root/beta/v1.0.0']) {
    run(args.map(arg => arg === 'root/.tmp/build' ? staging : arg), 1);
    assert.ok(fs.existsSync(file('root/beta/v1.0.0')));
  }
  write('root/projects.json', '{');
  run(args, 1);
  assert.equal(read('root/alpha/v1.0.0/old'), 'keep');
  assert.ok(fs.existsSync(file('root/.tmp/build')));
});

test('publishInternalRejectsLinksInStaging', t => {
  const { mkdir, file, run } = fixture(t);
  mkdir('root/.tmp/build/assets');
  mkdir('outside');
  fs.symlinkSync(file('outside'), file('root/.tmp/build/assets/linked'), 'dir');
  run(internal('alpha', 'v1.0.0'), 1);
  assert.equal(fs.existsSync(file('root/alpha/v1.0.0')), false);
});

test('same tag in another project cannot delete an interrupted backup', t => {
  const { mkdir, read, write, run } = fixture(t);
  mkdir('root/.trash/alpha/v1.0.0');
  write('root/.trash/alpha/v1.0.0/old', 'keep');
  mkdir('root/.tmp/build');
  write('root/.tmp/build/index.html', 'new');
  // An unscoped backup cannot be safely attributed to the current project.
  mkdir('root/.trash/v1.0.0');
  write('root/.trash/v1.0.0/old', 'unassigned');
  run(internal('beta', 'v1.0.0'), 0);
  assert.equal(read('root/.trash/alpha/v1.0.0/old'), 'keep');
  assert.equal(read('root/.trash/v1.0.0/old'), 'unassigned');
});

test('published assets are scanned even in source-only cache paths', t => {
  const { mkdir, write, run } = fixture(t);
  for (const dir of ['node_modules', '.vitepress/cache']) {
    mkdir(dist + '/' + dir);
    write(dist + '/' + dir + '/asset.js', '10.0.0.1');
  }
  const { stderr, stdout } = run(scan, 1, 'corp.example');
  assert.equal((stdout + stderr).match(/asset\.js:1 私有 IP/g)?.length, 2);
});

test('pagesBuildCliOutputs', async t => {
  const { createServer } = require('node:http');
  const { execFile } = require('node:child_process');
  const token = 'fake-test-secret';
  const sha = 'a'.repeat(40);
  let status = 'disabled';
  let requested = false;
  const server = createServer((req, res) => {
    if (status === 'disabled') return res.writeHead(404).end();
    if (req.method === 'POST') {
      requested = true;
      return res.writeHead(201).end();
    }
    if (req.url.endsWith('/pages')) {
      return res.end(JSON.stringify({ build_type: 'legacy', source: { branch: 'gh-pages', path: '/' } }));
    }
    if (!requested) return res.writeHead(404).end();
    res.end(JSON.stringify({
      status, commit: sha, created_at: new Date().toISOString(),
      url: 'build/' + token, error: { message: token + '\n::warning::injected' },
    }));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + server.address().port;
  async function run(expected, secret = token, repo = 'owner/repo', commit = sha) {
    const args = [path.join(__dirname, 'cli.cjs'), 'pages-build', '--repo', repo, '--site-sha', commit];
    const env = { GITHUB_API_URL: url, GH_TOKEN: secret };
    const { code, log } = await new Promise(resolve => {
      execFile(process.execPath, args, { env, timeout: 5000 }, (err, stdout, stderr) =>
        resolve({ code: err ? err.code : 0, log: stdout + stderr }));
    });
    assert.ok(!log.includes(token));
    assert.equal(code, expected, log);
    return log;
  }
  assert.match(await run(0), /::warning::GitHub Pages 尚未啟用/);
  status = 'errored';
  const error = await run(1);
  assert.match(error, /::error::Pages 建置失敗/);
  assert.doesNotMatch(error, /^::warning::injected/m);
  requested = false;
  status = 'built';
  assert.match(await run(0), /Pages 建置完成：build\//);
  await run(2, '');
  await run(2, token, '../repo');
  await run(2, token, 'owner/repo', 'abc');
});

const claim = (id, repo) => ['claim-project', '--root', 'root', '--project', id, '--repository-id', repo];

function ownershipFixture(t) {
  const f = fixture(t);
  function stage() {
    f.mkdir('root/.tmp/build');
    f.write('root/.tmp/build/index.html', 'docs');
  }
  function snapshot() {
    const files = {};
    function walk(dir) {
      for (const entry of fs.readdirSync(f.file(dir), { withFileTypes: true })) {
        const name = dir + '/' + entry.name;
        if (name === 'root/.tmp') continue;
        if (entry.isDirectory()) walk(name);
        else files[name] = fs.readFileSync(f.file(name));
      }
    }
    walk('root');
    return files;
  }
  function refuse(args, expected, message) {
    stage();
    const before = snapshot();
    const result = f.run(args, expected);
    if (message) assert.match(result.stderr, message);
    assert.deepEqual(snapshot(), before);
  }
  function publish(id, tag, repo) {
    stage();
    f.run(internal(id, tag, repo), 0);
  }
  const json = name => JSON.parse(f.read('root/' + name));
  return { ...f, stage, refuse, publish, json };
}

test('owner: only the registered repository publishes', t => {
  const f = ownershipFixture(t);
  f.publish('alpha', 'v1.0.0');
  f.refuse(internal('alpha', 'v2.0.0', '200'), 1, /其他 repo/);
  f.publish('alpha', 'v2.0.0');
  f.run(['remove-project', '--root', 'root', '--project', 'alpha'], 0);
  f.publish('alpha', 'v1.0.0', '200');
  assert.equal(f.json('projects.json').projects[0].repositoryId, '200');
});

test('owner: unclaimed legacy projects are refused until claimed', t => {
  const f = ownershipFixture(t);
  f.publish('beta', 'v1.0.0');
  const registry = f.json('projects.json');
  delete registry.projects[0].repositoryId;
  f.write('root/projects.json', JSON.stringify(registry));
  f.mkdir('root/gamma');
  for (const repo of ['100', '200']) f.refuse(internal('beta', 'v2.0.0', repo), 1, /補登/);
  f.refuse(internal('gamma', 'v2.0.0', '200'), 1, /補登/);
  f.run(claim('beta', '100'), 0);
  f.refuse(internal('beta', 'v2.0.0', '200'), 1, /其他 repo/);
  f.publish('beta', 'v2.0.0');
  assert.equal(f.read('root/beta/v1.0.0/index.html'), 'docs');
  assert.equal(f.json('beta/versions.json').versions.length, 2);
  f.refuse(claim('beta', '200'), 1, /不可覆寫/);
  f.refuse(claim('unknown', '100'), 1, /找不到專案代號/);
  f.refuse(claim('gamma', 'x'), 2);
  f.run(claim('gamma', '100'), 0);
  f.publish('gamma', 'v1.0.0');
});

test('owner: claim-project rebuilds an unregistered legacy directory with versions.json', t => {
  const f = ownershipFixture(t);
  f.mkdir('root/epsilon');
  f.write('root/epsilon/versions.json', JSON.stringify({
    latest: 'v1.0.0', versions: [{ version: 'v1.0.0', prerelease: false }],
  }));
  f.refuse(internal('epsilon', 'v2.0.0', '200'), 1, /補登/);
  f.run(claim('epsilon', '100'), 0);
  assert.deepEqual(f.json('projects.json').projects.find(p => p.id === 'epsilon'), {
    id: 'epsilon', name: 'epsilon', repositoryId: '100', latest: 'v1.0.0', newest: 'v1.0.0', prerelease: false,
  });
  f.publish('epsilon', 'v2.0.0');
});

for (const [step, label] of [[1, 'reservation'], [2, 'version swap']]) {
  test('owner: interrupted after ' + label, t => {
    const f = ownershipFixture(t);
    f.publish('alpha', 'v1.0.0');
    const index = f.read('root/index.html');
    f.stage();
    f.write('interrupt.cjs', [
      "const fs = require('node:fs');",
      'const rename = fs.renameSync;',
      'let count = 0;',
      'fs.renameSync = (...args) => {',
      '  rename(...args);',
      '  if (++count === ' + step + ') process.exit(9);',
      '};',
    ].join('\n'));
    const result = spawnSync(process.execPath, ['--require', f.file('interrupt.cjs'),
      path.join(__dirname, 'cli.cjs'), ...internal('delta', 'v1.0.0')], { cwd: f.file('.') });
    assert.ifError(result.error);
    assert.equal(result.status, 9);
    assert.equal(f.read('root/index.html'), index);
    f.refuse(internal('delta', 'v1.0.0', '200'), 1, /其他 repo/);
    f.publish('alpha', 'v2.0.0');
    assert.doesNotMatch(f.read('root/index.html'), /delta/);
    f.publish('delta', 'v1.0.0');
    assert.equal(f.json('delta/versions.json').latest, 'v1.0.0');
    assert.equal(f.json('projects.json').projects.find(p => p.id === 'delta').newest, 'v1.0.0');
    assert.match(f.read('root/index.html'), /href="\/delta\/v1\.0\.0\/"/);
  });
}

function checkRejectedArtifact(t, addEntry) {
  const { mkdir, write, file, run } = fixture(t);
  const stage = 'root/.tmp/build';
  const publicArgs = tag => ['publish-pages', '--site', 'site', '--dist', dist, '--tag', tag];
  function prepare(content) {
    for (const dir of [dist, stage]) {
      mkdir(dir);
      write(dir + '/index.html', content);
    }
  }
  function snapshot() {
    const entries = new Map();
    for (const site of ['site', 'root']) {
      for (const name of fs.readdirSync(file(site), { recursive: true })) {
        const key = site + '/' + name;
        if (key === 'root/.tmp' || key.startsWith('root/.tmp/')) continue;
        const stat = fs.lstatSync(file(key));
        if (stat.isDirectory()) entries.set(key, null);
        else {
          assert.ok(stat.isFile(), key);
          entries.set(key, fs.readFileSync(file(key)));
        }
      }
    }
    return entries;
  }

  mkdir('site');
  prepare('original');
  run(publicArgs('v1.0.0'), 0);
  run(internal('alpha', 'v1.0.0'), 0);
  const before = snapshot();
  prepare('replacement');
  for (const dir of [dist, stage]) addEntry(file(dir));
  run(publicArgs('v2.0.0'), 1);
  run(internal('alpha', 'v2.0.0'), 1);
  assert.deepEqual(snapshot(), before);
}

for (const name of ['.git', '.GIT', 'assets/.git']) {
  for (const type of ['directory', 'file']) {
    test(`artifact: ${name} ${type} is refused`, t => {
      checkRejectedArtifact(t, dir => {
        const entry = path.join(dir, name);
        fs.mkdirSync(path.dirname(entry), { recursive: true });
        if (type === 'directory') fs.mkdirSync(entry);
        else fs.writeFileSync(entry, 'plain text');
      });
    });
  }
}

test('artifact: symlink is refused by both publishers', t => {
  checkRejectedArtifact(t, dir => fs.symlinkSync('index.html', path.join(dir, 'link')));
});
