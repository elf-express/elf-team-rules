'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const {
  updateVersions, renderLatestRedirect, updateProjects, renderIndex, readJson, writeFileAtomic,
} = require('./site.cjs');

test('updateVersionsKeepsLatestForward', () => {
  const versions = ['v0.2.0', 'v0.1.1', 'v0.3.0-rc.1'].reduce(updateVersions, null);
  assert.deepEqual(versions, {
    latest: 'v0.2.0',
    versions: [
      { version: 'v0.3.0-rc.1', prerelease: true },
      { version: 'v0.2.0', prerelease: false },
      { version: 'v0.1.1', prerelease: false },
    ],
  });
  assert.equal(updateVersions(versions, 'v0.3.0').latest, 'v0.3.0');
  assert.throws(() => updateVersions(null, 'bad'), TypeError);
});

test('updateVersionsPrereleaseOnlyHasNullLatest', () => {
  assert.equal(updateVersions(null, 'v0.1.0-rc.1').latest, null);
});

test('updateVersionsIsIdempotent', () => {
  const current = updateVersions(null, 'v1.0.0');
  assert.deepEqual(updateVersions(current, 'v1.0.0'), structuredClone(current));
  assert.equal(current.versions.length, 1);
});

test('updateProjectsAndIndex', () => {
  const versions = updateVersions(null, 'v1.0.0');
  const first = updateProjects(null, { id: 'b', name: '<b>&', repositoryId: '100', versions });
  const second = updateProjects(first, { id: 'a', name: 'A', repositoryId: '200', versions: updateVersions(null, 'v2.0.0') });
  assert.deepEqual(second.projects.map(p => p.id), ['a', 'b']);
  assert.deepEqual(second.projects.map(p => p.repositoryId), ['200', '100']);
  const html = renderIndex(second);
  assert.ok(html.includes('<a href="/a/v2.0.0/">'));
  assert.ok(html.includes('<a href="/b/v1.0.0/">&lt;b&gt;&amp;</a>'));
  assert.ok(!html.includes('預發布'));
  const preview = updateVersions(null, 'v3.0.0-rc');
  const third = updateProjects(second, { id: 'c', name: 'C', repositoryId: '300', versions: preview });
  assert.ok(renderIndex(third).includes('<a href="/c/v3.0.0-rc/">'));
  assert.ok(renderIndex(third).includes('預發布'));
  const fourth = updateProjects(third, { id: 'c', name: 'D', repositoryId: '100', versions: updateVersions(preview, 'v2.0.0') });
  assert.equal(fourth.projects.length, 3);
  assert.deepEqual(fourth.projects[2], {
    id: 'c', name: 'D', repositoryId: '100', latest: 'v2.0.0', newest: 'v3.0.0-rc', prerelease: false,
  });
  assert.ok(renderIndex(fourth).includes('<a href="/c/v2.0.0/">'));
  assert.ok(renderIndex(updateProjects(null, { id: 'x"<&', name: 'X', repositoryId: '400', versions })).includes('x&quot;&lt;&amp;'));
});

test('renderLatestRedirectValidatesTag', () => {
  const html = renderLatestRedirect('v1.0.0');
  assert.ok(html.includes('<meta http-equiv="refresh" content="0; url=../v1.0.0/">'));
  assert.ok(html.includes('<a href="../v1.0.0/">'));
  assert.throws(() => renderLatestRedirect('../bad'), TypeError);
});

test('writeFileAtomicLeavesNoTmp', t => {
  const dir = fs.mkdtempSync(join(tmpdir(), 'docs-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'data.json');
  assert.equal(readJson(file, null), null);
  writeFileAtomic(file, '{');
  assert.throws(() => readJson(file, null), SyntaxError);
  writeFileAtomic(file, '{"ok":true}');
  assert.deepEqual(readJson(file, null), { ok: true });
  assert.deepEqual(fs.readdirSync(dir), ['data.json']);
});

test('writeFileAtomicCleansUpOnlyItsOwnTemporaryFile', t => {
  const dir = fs.mkdtempSync(join(tmpdir(), 'docs-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'data');
  const tmp = join(dir, `.data.${process.pid}.tmp`);
  fs.mkdirSync(file);
  assert.throws(() => writeFileAtomic(file, 'new'), { code: 'EISDIR' });
  assert.deepEqual(fs.readdirSync(dir), ['data']);
  fs.rmdirSync(file);
  fs.writeFileSync(file, 'original');
  fs.writeFileSync(tmp, 'existing');
  assert.throws(() => writeFileAtomic(file, 'new'), { code: 'EEXIST' });
  assert.equal(fs.readFileSync(file, 'utf8'), 'original');
  assert.equal(fs.readFileSync(tmp, 'utf8'), 'existing');
});
