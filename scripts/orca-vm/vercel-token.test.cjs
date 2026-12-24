const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const { tmpdir } = require('node:os');
const { dirname, join } = require('node:path');

const options = { skip: process.platform === 'win32' };
const token = 'ghp_FAKE_TOKEN_OFFLINE_0001';
const resourceId = 'orca-vercel-sandbox-fixture';
const state = { snapshotId: 'snap_FIXTUREAUTH', authSourceSnapshotId: 'snap_FIXTUREBASE' };
const pairingCode = 'fixture-pairing-code-0001';

function fixture(t) {
  const home = fs.mkdtempSync(join(tmpdir(), 'vercel-token-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const stateFile = join(home, 'state.json');
  fs.writeFileSync(join(home, 'gh'), '#!/bin/sh\nexit 1\n', { mode: 0o755 });
  // Records the argv of every node process, then runs the real node.
  fs.writeFileSync(join(home, 'node'), '#!/bin/sh\nprintf \'%s\\n\' CALL "$@" >> "$HOME/node-calls.log"\nexec '
    + JSON.stringify(process.execPath) + ' "$@"\n', { mode: 0o755 });
  fs.writeFileSync(join(home, 'vercel'), String.raw`#!/bin/bash
set -eu
printf '%s\n' CALL "$@" >> "$HOME/vercel-calls.log"
sub="$2"
case "$sub" in
  write) cat >/dev/null ;;
  list|create|snapshots|stop|remove) exit 0 ;;
  domain) echo https://fixture.invalid ;;
  snapshot) echo snap_FIXTUREBASE1 ;;
  exec)
    if [ "$FAKE_EXEC_RUN_REMOTE" = 1 ]; then
      cat > "$HOME/exec-stdin.capture"
      { echo EXEC_STDIN; cat "$HOME/exec-stdin.capture"; echo EXEC_END; } >> "$HOME/vercel-exec-stdin.log"
      while [ "$#" -gt 0 ] && [ "$1" != "--" ]; do shift; done
      if [ "$#" -ne 6 ] || [ "$2" != bash ] || [ "$3" != -c ] || [ "$5" != _ ]; then
        echo "unexpected remote command" >&2
        exit 90
      fi
      shift
      input="$HOME/exec-stdin.capture"
      if [ "$FAKE_EXEC_EMPTY_STDIN" = 1 ]; then input=/dev/null; fi
      exec /bin/bash "$2" "$3" "$4" "$HOME/remote-probe.sh" < "$input"
    fi
    { echo EXEC_STDIN; cat; echo EXEC_END; } >> "$HOME/vercel-exec-stdin.log"
    case " $* " in
      *"ORCA_BASE_READY;"*) echo ORCA_BASE_READY ;;
      *"/tmp/orca-vm-start-serve.sh"*)
        case "$FAKE_SERVE" in
          nocode) echo '{"projectRoot":"/vercel/sandbox/skillshare-source"}' ;;
          notjson) echo 'not json' ;;
          fail) exit 23 ;;
          *) echo 'serve noise'; echo '{"pairingCode":"${pairingCode}","projectRoot":"/vercel/sandbox/skillshare-source","userData":{"kept":"yes"}}' ;;
        esac ;;
      *) if [ "$FAKE_EXEC_FAIL" = 1 ]; then exit 17; fi ;;
    esac ;;
  *) echo "unexpected command: $sub" >&2; exit 91 ;;
esac
`, { mode: 0o755 });

  function read(name) {
    const path = join(home, name);
    return fs.existsSync(path) ? fs.readFileSync(path, 'utf8') : '';
  }

  function run(script, { missing = false, fail = false, input = '', serve = 'ok' } = {}) {
    if (script !== 'base-snapshot') fs.writeFileSync(stateFile, JSON.stringify(state));
    const result = spawnSync('/bin/bash', [join(__dirname, 'vercel-' + script + '.sh')], {
      encoding: 'utf8', input,
      env: {
        HOME: home,
        PATH: [home, dirname(process.execPath), '/usr/bin', '/bin', '/usr/sbin', '/sbin'].join(':'),
        GIT_CONFIG_NOSYSTEM: '1',
        ORCA_VERCEL_STATE_FILE: stateFile,
        ORCA_VERCEL_SCOPE: 'team-fixture',
        ORCA_VERCEL_PROJECT: 'project-fixture',
        ORCA_VM_INSTANCE_ID: 'fixture',
        ORCA_RECIPE_ID: 'vercel-sandbox',
        FAKE_EXEC_RUN_REMOTE: '0',
        FAKE_EXEC_EMPTY_STDIN: '0',
        FAKE_EXEC_FAIL: fail ? '1' : '0',
        FAKE_SERVE: serve,
        ...(!missing && { GH_TOKEN: token }),
      },
    });
    assert.ifError(result.error);
    return { ...result, calls: read('vercel-calls.log'), stdinLog: read('vercel-exec-stdin.log'),
      saved: read('state.json'), stateExists: fs.existsSync(stateFile), nodeCalls: read('node-calls.log') };
  }
  run.home = home;
  run.read = read;
  return run;
}

function checkTransfer({ calls, stdout, stderr, saved, stdinLog }, count) {
  for (const [field, value] of Object.entries({ argv: calls, stdout, stderr, state: saved })) {
    assert.ok(!value.includes(token), field + ' contains the fixture token');
  }
  const execs = calls.split('CALL\n').filter(call => call.startsWith('sandbox\nexec\n'));
  const inputs = stdinLog.split('EXEC_STDIN\n').slice(1);
  assert.equal(inputs.length, execs.length);
  let transfers = 0;
  execs.forEach((call, i) => {
    const remote = call.includes('/tmp/orca-vm-');
    assert.equal(call.includes('\n--stdin\n'), remote);
    assert.equal(inputs[i], (remote ? token + '\n' : '') + 'EXEC_END\n');
    if (remote) transfers++;
  });
  assert.equal(transfers, count);
}

test('base snapshot passes the token via stdin, never argv/output/state', options, t => {
  const result = fixture(t)('base-snapshot');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).snapshotId, 'snap_FIXTUREBASE1');
  assert.deepEqual(JSON.parse(result.saved), JSON.parse(result.stdout));
  checkTransfer(result, 1);
});

function checkRecipe(result, snapshotId) {
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), {
    pairingCode, projectRoot: '/vercel/sandbox/skillshare-source',
    schemaVersion: 1, userData: { kept: 'yes', provider: 'vercel-sandbox', resourceId, snapshotId },
  });
  assert.deepEqual(JSON.parse(result.saved), state);
}

test('create passes the token via stdin, never argv/output/state', options, t => {
  const result = fixture(t)('create');
  checkRecipe(result, state.snapshotId);
  checkTransfer(result, 2);
});

// The payload Orca writes to suspend, resume and destroy on stdin: the create
// result, pairing code included (Orca 1.4.315, `rl` in app.asar).
function lifecyclePayload(snapshotId) {
  return JSON.stringify({ schemaVersion: 1, mode: 'resume', recipeId: 'vercel-sandbox', instanceId: 'fixture',
    recipeResult: { schemaVersion: 1, pairingCode, projectRoot: '/vercel/sandbox/skillshare-source',
      userData: { provider: 'vercel-sandbox', resourceId, snapshotId } } });
}

function checkNoPairingInArgv(result) {
  assert.match(result.nodeCalls, /^CALL$/m, 'the node wrapper recorded no call');
  assert.ok(!result.nodeCalls.includes(pairingCode), 'node argv contains the pairing code');
  assert.ok(!result.calls.includes(pairingCode), 'vercel argv contains the pairing code');
}

test('create keeps the pairing code out of every argv', options, t => {
  const result = fixture(t)('create');
  checkRecipe(result, state.snapshotId);
  checkNoPairingInArgv(result);
});

test('resume, suspend and destroy keep the pairing code in the payload out of every argv', options, t => {
  const run = fixture(t);
  const resumed = run('resume', { input: lifecyclePayload(state.authSourceSnapshotId) });
  checkRecipe(resumed, state.authSourceSnapshotId);
  checkNoPairingInArgv(resumed);
  for (const script of ['suspend', 'destroy']) {
    fs.rmSync(join(run.home, 'node-calls.log'), { force: true });
    fs.rmSync(join(run.home, 'vercel-calls.log'), { force: true });
    const result = run(script, { input: lifecyclePayload(state.authSourceSnapshotId) });
    assert.equal(result.status, 0, script + ': ' + result.stderr);
    assert.equal(result.stdout, '');
    assert.match(result.calls, new RegExp('^' + resourceId + '$', 'm'), script + ' did not use the payload resource id');
    checkNoPairingInArgv(result);
  }
});

test('lifecycle payload without a result falls back to the instance id', options, t => {
  const result = fixture(t)('suspend', { input: JSON.stringify({ instanceId: 'other' }) });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.calls, /^orca-vercel-sandbox-other$/m);
});

// Existing behavior, kept as it is: the parse error is printed, and the name
// comes from ORCA_VM_INSTANCE_ID.
test('lifecycle payload that is not JSON falls back to ORCA_VM_INSTANCE_ID', options, t => {
  const result = fixture(t)('suspend', { input: 'not json' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /SyntaxError/);
  assert.match(result.calls, /^stop\n(?:.*\n)*orca-vercel-sandbox-fixture$/m);
});

test('a bad orca serve result keeps its error and exit code', options, t => {
  const run = fixture(t);
  for (const [serve, status, message] of [
    ['nocode', 1, /orca serve returned no pairingCode\/projectRoot/],
    ['notjson', 1, /SyntaxError/],
    ['fail', 23, null],
  ]) {
    const result = run('create', { serve });
    assert.equal(result.status, status, serve + ': ' + result.stderr);
    assert.equal(result.stdout, '', serve);
    if (message) assert.match(result.stderr, message, serve);
    assert.match(result.stderr, /create failed; removing sandbox/, serve);
  }
});

test('resume passes the token via stdin, never argv/output/state', options, t => {
  const snapshotId = state.authSourceSnapshotId;
  const input = lifecyclePayload(snapshotId);
  const result = fixture(t)('resume', { input });
  checkRecipe(result, snapshotId);
  checkTransfer(result, 1);
});

test('missing token stops before any sandbox call', options, t => {
  const run = fixture(t);
  for (const script of ['base-snapshot', 'create']) {
    const result = run(script, { missing: true });
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /no Git token/);
    assert.equal(result.calls, '');
  }
});

test('failed install removes the build sandbox without leaking the token', options, t => {
  const result = fixture(t)('base-snapshot', { fail: true });
  assert.equal(result.status, 17);
  assert.equal(result.stdout, '');
  assert.equal(result.stateExists, false);
  assert.match(result.calls, /^remove$/m);
  checkTransfer(result, 1);
});

function runRemoteWrapper(t, { emptyStdin = false } = {}) {
  const run = fixture(t);
  const read = run.read;
  const remoteDir = join(run.home, 'remote');
  fs.mkdirSync(remoteDir);
  const probeName = 'wrapper-probe.sh';
  fs.writeFileSync(join(remoteDir, probeName), '#!/bin/bash\nexit 99\n', { mode: 0o755 });
  fs.writeFileSync(join(run.home, 'remote-probe.sh'),
    '#!/bin/bash\nprintf "%s" "${GH_TOKEN:-}" > "$HOME/remote-seen-token"\n', { mode: 0o755 });
  const harness = '. "$1"; remote_dir="$2"; gh_token="$3"; vercel_args=(); remote_run fixture "$4" 30s';
  const result = spawnSync('/bin/bash', ['-c', harness, '_',
    join(__dirname, 'vercel-lib.sh'), remoteDir, token, probeName], {
    encoding: 'utf8',
    env: {
      HOME: run.home,
      PATH: [run.home, dirname(process.execPath), '/usr/bin', '/bin', '/usr/sbin', '/sbin'].join(':'),
      GIT_CONFIG_NOSYSTEM: '1',
      FAKE_EXEC_RUN_REMOTE: '1',
      FAKE_EXEC_EMPTY_STDIN: emptyStdin ? '1' : '0',
      FAKE_EXEC_FAIL: '0',
    },
  });
  assert.ifError(result.error);
  return { ...result, read };
}

test('remote wrapper passes the token from stdin to the remote script', options, t => {
  const result = runRemoteWrapper(t);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.read('remote-seen-token'), token);
  assert.ok(!result.stdout.includes(token));
  assert.ok(!result.stderr.includes(token));
  assert.ok(!result.read('vercel-calls.log').includes(token));
  assert.match(result.read('vercel-calls.log'), /^sandbox\nexec\n/m);
});

test('remote wrapper rejects empty stdin', options, t => {
  const result = runRemoteWrapper(t, { emptyStdin: true });
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /no Git token on stdin/);
  assert.equal(result.read('remote-seen-token'), '');
  assert.ok(!result.read('vercel-calls.log').includes(token));
});
