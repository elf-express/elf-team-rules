'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { PagesError, requestPagesBuild } = require('./pages.cjs');

const token = 'fake-test-token';
const siteSha = 'a'.repeat(40);
const config = { build_type: 'legacy', source: { branch: 'gh-pages', path: '/' } };
const built = { status: 'built', commit: siteSha, created_at: new Date(10000).toISOString(), url: 'new' };
const old = { ...built, created_at: new Date(9000).toISOString(), url: 'old' };

function api(...responses) {
  const calls = [], logs = [], sleeps = [];
  let clock = 0;
  const run = overrides => requestPagesBuild({
    token, siteSha, repo: 'owner/repo',
    now: () => clock,
    sleep: async ms => { sleeps.push(ms); clock += ms; },
    log: line => logs.push(line),
    fetch: async (url, options) => {
      calls.push([url, options]);
      const reply = responses.shift();
      if (reply instanceof Error) throw reply;
      return Response.json(reply, {
        status: typeof reply === 'number' ? reply : 200,
        headers: { Date: new Date(10000).toUTCString() },
      });
    },
    ...overrides,
  });
  return { run, calls, logs, sleeps };
}

function rejects(promise, pattern) {
  return assert.rejects(promise, err => {
    assert.ok(err instanceof PagesError);
    assert.ok(!err.message.includes(token));
    assert.match(err.message, pattern);
    return true;
  });
}

test('pagesBuildWarnsWhenPagesDisabled', async () => {
  const { run, calls } = api(404);
  assert.deepEqual(await run(), { result: 'pages-disabled' });
  assert.deepEqual(calls.map(([, options]) => options.method), ['GET']);
});

test('pagesBuildRejectsWrongSource', async () => {
  for (const [type, branch, path] of [
    ['workflow', 'gh-pages', '/'], ['legacy', 'main', '/'], ['legacy', 'gh-pages', '/docs'],
  ]) {
    const { run, calls } = api({ build_type: type, source: { branch, path } });
    await rejects(run(), new RegExp('build_type=' + type + '、source.branch=' + branch + '、source.path=' + path));
    assert.equal(calls.length, 1);
  }
});

test('pagesBuildFailsOnConfigError', async () => {
  const { run, calls } = api(500);
  await rejects(run(), /HTTP 500/);
  assert.equal(calls.length, 1);
  await rejects(api(new Error(token)).run(), /Pages/);
});

test('pagesBuildFailsWhenRequestRejected', async () => {
  for (const status of [422, 403]) {
    const { run, logs } = api(config, 404, status);
    await rejects(run(), new RegExp('HTTP ' + status));
    assert.deepEqual(logs, ['pages build request HTTP ' + status]);
  }
});

test('pagesBuildWaitsForMatchingBuild', async () => {
  const { run, calls, logs, sleeps } = api(config, 404, 201, old, { ...built, commit: 'b'.repeat(40) },
    { ...built, status: 'building' }, built);
  assert.deepEqual(await run(), { result: 'built', buildUrl: 'new' });
  assert.deepEqual(sleeps, [10000, 10000, 10000]);
  assert.deepEqual(logs, ['pages build request HTTP 201', ...['built commit=aaaaaaa', 'built commit=bbbbbbb',
    'building commit=aaaaaaa', 'built commit=aaaaaaa'].map(s => 'pages build status=' + s)]);
  const root = 'https://api.github.com/repos/owner/repo/pages';
  assert.deepEqual(calls.map(([url, opts]) => opts.method + ' ' + url),
    ['GET ' + root, 'GET ' + root + '/builds/latest', 'POST ' + root + '/builds', ...Array(4).fill('GET ' + root + '/builds/latest')]);
  for (const [, opts] of calls) {
    const headers = new Headers(opts.headers);
    assert.equal(headers.get('Authorization'), 'Bearer ' + token);
    assert.equal(headers.get('Accept'), 'application/vnd.github+json');
    assert.equal(headers.get('X-GitHub-Api-Version'), '2026-03-10');
    assert.equal(opts.redirect, 'error');
    assert.ok(opts.signal instanceof AbortSignal);
  }
});

test('pagesBuildRequestsEvenWithoutNewCommit', async () => {
  const { run, calls, sleeps } = api(config, old, 201, old, 503, built);
  assert.equal((await run()).buildUrl, 'new');
  assert.equal(calls[2][1].method, 'POST');
  assert.equal(sleeps.length, 2);
});

test('pagesBuildFailsOnErrored', async () => {
  const error = { message: 'Page build failed. ' + token };
  await rejects(api(config, 404, 201, { ...built, status: 'errored', error }).run(), /Page build failed\./);
});

test('pagesBuildTimesOut', async () => {
  let time = 0;
  const { run } = api(config, 404, 201, old, old, old, old);
  await rejects(run({ now: () => time += 10000, timeoutMs: 30000 }), /逾時.*workflow_dispatch/);
});

test('same-second reruns ignore the previous build even with identical commit and time', async () => {
  for (const status of ['built', 'errored']) {
    const previous = { ...built, status, url: 'previous' };
    let posted = false;
    let reads = 0;
    const { run, sleeps } = api();
    const result = await run({
      fetch: async (url, { method }) => {
        if (method === 'POST') {
          posted = true;
          return new Response(null, { status: 201 });
        }
        if (url.endsWith('/pages')) {
          return Response.json(config, { headers: { Date: new Date(10000).toUTCString() } });
        }
        return Response.json(!posted || reads++ === 0 ? previous : built);
      },
    });
    assert.equal(result.buildUrl, 'new');
    assert.deepEqual(sleeps, [10000]);
  }
});

test('a failed previous-build lookup stops before requesting a build', async () => {
  const { run, calls } = api(config, 503, 201, built);
  await rejects(run(), /HTTP 503/);
  assert.deepEqual(calls.map(([, options]) => options.method), ['GET', 'GET']);
});
