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

const internal = (id, tag) => ['publish-internal', '--root', 'root', '--project', id,
  '--name', id, '--staging', 'root/.tmp/build', '--tag', tag];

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
