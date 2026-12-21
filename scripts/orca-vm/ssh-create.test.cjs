const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

const options = { skip: process.platform === 'win32' };
const warning = /has uncommitted changes; leaving the checkout as it is/;

function fixture(t) {
  const home = fs.mkdtempSync(join(tmpdir(), 'ssh-create-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const bin = join(home, 'bin');
  const source = join(home, 'source');
  const root = join(home, 'shared checkout');
  const config = join(home, '.config/orca-vm/skillshare-source');
  fs.mkdirSync(bin);
  fs.mkdirSync(config, { recursive: true });
  const env = { HOME: home, PATH: process.env.PATH, GIT_CONFIG_NOSYSTEM: '1', GIT_ALLOW_PROTOCOL: 'file' };
  const host = 'fixture.invalid';
  const username = 'tester';
  fs.writeFileSync(join(config, 'ssh-state.json'), JSON.stringify({
    host, username, projectRoot: root, repoUrl: source,
  }));
  function stub(name, body) {
    fs.writeFileSync(join(bin, name), '#!/bin/bash\n' + body + '\n', { mode: 0o755 });
  }
  stub('ssh', 'exec bash -c "${!#}"');
  // The login shell can reset PATH in /etc/profile.
  fs.writeFileSync(join(home, '.bash_profile'), 'export PATH="$HOME/bin:$PATH"\n');

  function git(dir, ...args) {
    const result = spawnSync('git', ['-C', dir, ...args], { env, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  }
  function commit(value) {
    fs.writeFileSync(join(source, 'tracked'), value);
    git(source, 'add', 'tracked');
    git(source, 'commit', '-qm', value);
    return git(source, 'rev-parse', 'HEAD');
  }
  git(home, 'init', '-q', '-b', 'dev', source);
  git(source, 'config', 'user.name', 'Test');
  git(source, 'config', 'user.email', 'test@example.invalid');
  const first = commit('initial');

  function create(expected = 0) {
    const result = spawnSync('/bin/bash', [join(__dirname, 'ssh-create.sh')], {
      env: { ...env, PATH: bin + ':' + env.PATH }, encoding: 'utf8',
    });
    assert.equal(result.status, expected, result.stderr);
    if (expected === 0) {
      assert.deepEqual(JSON.parse(result.stdout), {
        schemaVersion: 1, connection: {
          type: 'ssh', projectRoot: root, target: { label: host, host, port: 22, username },
        },
      });
    } else {
      assert.equal(result.stdout, '');
    }
    return result.stderr;
  }
  const rev = (ref = 'HEAD') => git(root, 'rev-parse', ref);
  const read = name => fs.readFileSync(join(root, name), 'utf8');
  return { root, git, stub, first, commit, create, rev, read };
}

test('clones, then only fast-forwards, and prints one JSON object', options, t => {
  const { root, first, commit, create, rev, read } = fixture(t);
  create();
  assert.equal(rev(), first);
  const second = commit('second');
  create();
  assert.equal(rev(), second);
  assert.equal(read('tracked'), 'second');
  fs.writeFileSync(join(root, 'tracked'), 'local');
  commit('third');
  assert.match(create(), warning);
  assert.equal(rev(), second);
  assert.equal(read('tracked'), 'local');
});

test('leaves an untracked file that git status is configured to hide', options, t => {
  const { root, git, first, commit, create, rev, read } = fixture(t);
  create();
  git(root, 'config', 'status.showUntrackedFiles', 'no');
  fs.writeFileSync(join(root, 'untracked'), 'local');
  commit('second');
  const stderr = create();
  assert.equal(rev(), first);
  assert.equal(read('tracked'), 'initial');
  assert.equal(read('untracked'), 'local');
  assert.match(stderr, warning);
});

test('stops before fetching when git status fails without output', options, t => {
  const { stub, first, commit, create, rev } = fixture(t);
  create();
  commit('second');
  stub('git', 'if [ "$1" = status ]; then exit 128; fi\nPATH="${PATH#*:}" exec git "$@"');
  assert.match(create(1), /git status failed in/);
  assert.equal(rev(), first);
  assert.equal(rev('origin/dev'), first);
});

test('stops before cloning when the target directory cannot be listed', options, t => {
  const { root, stub, create } = fixture(t);
  fs.mkdirSync(root);
  stub('ls', 'exit 2');
  assert.match(create(1), /cannot read/);
  assert.deepEqual(fs.readdirSync(root), []);
});
