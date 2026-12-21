'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { parseDomainList, parseAllowlist, scanText, scanTree, formatFindings } = require('./leak-scan.cjs');

const opts = { domains: ['corp.example'], allow: new Set() };
const ip = { line: 1, kind: 'private-ip' };
const domain = { line: 1, kind: 'internal-domain' };

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'leak-scan-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

test('parseDomainList normalizes, drops empty entries and deduplicates', () => {
  assert.deepEqual(parseDomainList(undefined), []);
  assert.deepEqual(parseDomainList(' , . , '), []);
  assert.deepEqual(parseDomainList(' .Corp.Example,corp.example\n\tX.test y.test , '),
    ['corp.example', 'x.test', 'y.test']);
});

test('parseDomainListRejectsMalformedEntries', () => {
  for (const raw of ['docs-a.invalid;docs-b.invalid', 'docs-a.invalid，docs-b.invalid',
    'docs-a.invalid；docs-b.invalid', 'https://docs-a.invalid', '*.docs-a.invalid',
    '"docs-a.invalid"', 'docs-a.invalid.']) {
    assert.throws(() => parseDomainList(raw), /DOCS_INTERNAL_DOMAINS 格式不合法/, raw);
  }
});

test('scanTextFindsPrivateRanges', () => {
  for (const value of ['10.0.0.1', '172.16.5.4', '172.31.255.255', '192.168.1.10']) {
    assert.deepEqual(scanText(value, opts), [ip]);
  }
  for (const value of ['172.15.0.1', '172.32.0.1', '8.8.8.8', '192.169.0.1',
    '256.1.1.1', '10.256.1.1', '10.0.256.1', '10.0.1.256']) {
    assert.deepEqual(scanText(value, opts), []);
  }
});

test('scanTextIgnoresVersionLikeStrings', () => {
  for (const value of ['1.10.0.1.2', 'v10.0.0.1', '10.0.0.1.5', '10.0.0.1a']) {
    assert.deepEqual(scanText(value, opts), []);
  }
  for (const value of ['見 10.0.0.1。', 'host-10.0.0.1', '(10.0.0.1)', '10.0.0.1.']) {
    assert.deepEqual(scanText(value, opts), [ip]);
  }
});

test('scanTextDomainBoundaries', () => {
  for (const value of ['a.corp.example', 'CORP.EXAMPLE', 'https://corp.example/x', 'corp.example.foo']) {
    assert.deepEqual(scanText(value, opts), [domain]);
  }
  for (const value of ['notcorp.example', 'corp.example-x', 'a-corp.example', 'corpXexample']) {
    assert.deepEqual(scanText(value, opts), []);
  }
});

test('allowlistSuppressesExactValue', () => {
  const allow = parseAllowlist('  # comment\r\n 192.168.1.10 \n Docs.Corp.Example\n\n');
  assert.deepEqual(allow, new Set(['192.168.1.10', 'docs.corp.example']));
  const scan = text => scanText(text, { ...opts, allow });
  assert.deepEqual(scan('192.168.1.10 https://DOCS.corp.example:80/'), []);
  assert.deepEqual(scan('192.168.1.11 api.corp.example'), [ip, domain]);
  assert.deepEqual(scan('192.168.1.010 192.168.1.100'), [ip, ip]);
  assert.deepEqual(scan('a.docs.corp.example docs.corp.example.net'), [domain, domain]);
});

test('scanTreeSkipsAllowlistAndNodeModules', t => {
  const root = fixture(t);
  const scan = () => scanTree(root, opts, { exclude: ['leak-allowlist.txt'] });
  for (const file of ['leak-allowlist.txt', 'node_modules/x.js', '.vitepress/cache/y.js',
    'nested/node_modules/x.js', 'nested/.vitepress/cache/y.js']) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), '10.0.0.1');
  }
  fs.writeFileSync(path.join(root, 'a.png'), '10.0.0.1\0');
  assert.deepEqual(scan(), []);
  fs.writeFileSync(path.join(root, 'guide.md'), 'a\r\n\r\n10.0.0.1');
  assert.deepEqual(scan(), [{ file: 'guide.md', line: 3, kind: 'private-ip' }]);
  fs.writeFileSync(path.join(root, 'nested/leak-allowlist.txt'), 'corp.example');
  assert.ok(scan().some(hit => hit.file === 'nested/leak-allowlist.txt'));
});

test('scanTree rejects links outside the tree', t => {
  const root = fixture(t);
  const external = fixture(t);
  fs.symlinkSync(external, path.join(root, 'link'));
  assert.throws(() => scanTree(root, opts, { exclude: [] }));
  assert.throws(() => scanTree(path.join(root, 'link'), opts, { exclude: [] }));
});

test('formatFindings reports locations and categories only', () => {
  assert.equal(formatFindings([{ file: 'guide.md', ...ip }, { file: 'sub/a.js', ...domain }]),
    'guide.md:1 私有 IP\nsub/a.js:1 內部網域');
});

test('finding paths cannot expose sensitive names or inject log lines', t => {
  const root = fixture(t);
  fs.writeFileSync(path.join(root, 'secret.CORP.example\n::warning::10.0.0.1.md'), '10.0.0.1');
  const output = formatFindings(scanTree(root, opts, { exclude: [] }));
  assert.match(output, /:1 私有 IP$/);
  assert.doesNotMatch(output, /corp\.example|10\.0\.0\.1|::warning::|[\r\n]/i);
});

test('scanTree rejects file symlinks and pipes', t => {
  const { execFileSync } = require('node:child_process');
  const root = fixture(t);
  fs.writeFileSync(path.join(root, 'guide.md'), 'docs');
  const link = path.join(root, 'link');
  fs.symlinkSync('guide.md', link);
  assert.throws(() => scanTree(root, opts, { exclude: [] }));
  fs.unlinkSync(link);

  execFileSync('mkfifo', [path.join(root, 'pipe')]);
  // Bound a blocking open in a separate process, even if scanTree regresses.
  execFileSync(process.execPath, ['-e', `
    const { scanTree } = require('./leak-scan.cjs');
    const opts = { domains: [], allow: new Set() };
    require('node:assert/strict').throws(() => scanTree(process.argv[1], opts, { exclude: [] }));
  `, root], { cwd: __dirname, timeout: 5000 });
});
