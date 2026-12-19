'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const { replaceVersionDir, removeProject } = require('./fsops.cjs');

function fixture(t) {
  const root = fs.mkdtempSync(join(tmpdir(), 'docs-fsops-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const staging = join(root, 'staging');
  const target = join(root, 'v1.0.0');
  const trash = join(root, '.trash');
  const backup = join(trash, 'v1.0.0');
  fs.mkdirSync(staging);
  fs.mkdirSync(target);
  fs.writeFileSync(join(staging, 'new.txt'), 'new');
  fs.writeFileSync(join(target, 'old.txt'), 'old');
  return { root, staging, target, trash, backup };
}

test('replaceVersionDirSwapsAndCleans', t => {
  const { staging, target, trash, backup } = fixture(t);
  replaceVersionDir(staging, target, trash);
  assert.deepEqual(fs.readdirSync(target), ['new.txt']);
  assert.equal(fs.existsSync(staging), false);
  assert.equal(fs.existsSync(backup), false);
});

test('replaceVersionDirRollsBackOnFailure', t => {
  const { staging, target, trash, backup } = fixture(t);
  const error = new Error('rename failed');
  const rename = fs.renameSync;
  let calls = 0;
  t.mock.method(fs, 'renameSync', (from, to) => {
    if (++calls === 2) throw error;
    rename(from, to);
  });
  assert.throws(() => replaceVersionDir(staging, target, trash), thrown => thrown === error);
  assert.deepEqual(fs.readdirSync(target), ['old.txt']);
  assert.deepEqual(fs.readdirSync(staging), ['new.txt']);
  assert.equal(fs.existsSync(backup), false);
});

test('replaceVersionDirClearsStaleTrash', t => {
  const { staging, target, trash, backup } = fixture(t);
  fs.mkdirSync(backup, { recursive: true });
  fs.writeFileSync(join(backup, 'stale.txt'), 'stale');
  replaceVersionDir(staging, target, trash);
  assert.deepEqual(fs.readdirSync(target), ['new.txt']);
  assert.equal(fs.existsSync(backup), false);
});

for (const key of ['staging', 'target', 'trash', 'backup']) {
  for (const kind of ['file', 'symlink']) {
    test(`replaceVersionDir rejects ${kind} at ${key}`, t => {
      const paths = fixture(t);
      const { root, staging, target, trash } = paths;
      const bad = paths[key];
      const saved = join(root, 'saved');
      try {
        fs.renameSync(bad, saved);
      } catch (err) {
        if (err.code !== 'ENOENT') throw err;
        fs.mkdirSync(saved);
      }
      if (key === 'backup') fs.mkdirSync(trash);
      if (kind === 'file') fs.writeFileSync(bad, 'keep', { flag: 'wx' });
      else fs.symlinkSync(saved, bad, 'dir');
      assert.throws(() => replaceVersionDir(staging, target, trash));
      assert.equal(fs.lstatSync(bad).isSymbolicLink(), kind === 'symlink');
      assert.deepEqual(fs.readdirSync(key === 'target' ? saved : target), ['old.txt']);
    });
  }
}

test('replaceVersionDir rejects overlapping paths before cleanup', t => {
  const { root, staging, target, trash } = fixture(t);
  assert.throws(() => replaceVersionDir(staging, target, root));
  assert.throws(() => replaceVersionDir(target, target, trash));
  assert.throws(() => replaceVersionDir(staging, target, join(target, '.trash')));
  assert.deepEqual(fs.readdirSync(target), ['old.txt']);
  assert.deepEqual(fs.readdirSync(staging), ['new.txt']);
});

test('removeProject updates both indexes and preserves other projects', t => {
  const { root } = fixture(t);
  const file = join(root, 'projects.json');
  const projects = ['demo-1', 'keep'].map(id => {
    fs.mkdirSync(join(root, id));
    return { id, name: id, latest: 'v1.0.0', newest: 'v1.0.0', prerelease: false };
  });
  fs.writeFileSync(file, JSON.stringify({ projects }));
  removeProject(root, 'demo-1');
  assert.equal(fs.existsSync(join(root, 'demo-1')), false);
  assert.ok(fs.existsSync(join(root, 'keep')));
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), { projects: [projects[1]] });
  const html = fs.readFileSync(join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('href="/keep/v1.0.0/"'));
  assert.ok(!html.includes('demo-1'));
});

test('removeProject rejects invalid IDs and symlinks before writing', t => {
  const { root, staging } = fixture(t);
  const site = join(root, 'site');
  fs.mkdirSync(site);
  fs.symlinkSync(staging, join(site, 'linked'), 'dir');
  for (const id of ['../staging', 'a/../linked', '', '.', 'Bad', 'a--b', 'linked']) {
    assert.throws(() => removeProject(site, id));
  }
  assert.deepEqual(fs.readdirSync(staging), ['new.txt']);
  assert.deepEqual(fs.readdirSync(site), ['linked']);
});

test('removeProject rejects a linked project list before deleting', t => {
  const { root, staging } = fixture(t);
  const outside = join(root, 'outside.json');
  fs.writeFileSync(outside, '{"projects":[]}');
  fs.symlinkSync(outside, join(root, 'projects.json'));
  assert.throws(() => removeProject(root, 'staging'));
  assert.deepEqual(fs.readdirSync(staging), ['new.txt']);
});

test('removeProject keeps the display name limit separate from project IDs', t => {
  const { root } = fixture(t);
  const id = 'a'.repeat(101);
  fs.mkdirSync(join(root, id));
  removeProject(root, id);
  assert.equal(fs.existsSync(join(root, id)), false);
});

test('a failed retry preserves the only backup after an interrupted swap', t => {
  const { staging, target, trash, backup } = fixture(t);
  fs.mkdirSync(trash);
  fs.renameSync(target, backup);
  const rename = fs.renameSync;
  const error = new Error('retry failed');
  t.mock.method(fs, 'renameSync', (from, to) => {
    if (from === staging) throw error;
    rename(from, to);
  });
  assert.throws(() => replaceVersionDir(staging, target, trash), thrown => thrown === error);
  assert.equal(fs.readFileSync(join(target, 'old.txt'), 'utf8'), 'old');
  assert.equal(fs.existsSync(backup), false);
});
