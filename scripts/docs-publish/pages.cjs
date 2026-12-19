'use strict';

const { setTimeout: sleepMs } = require('node:timers/promises');

class PagesError extends Error {}

async function requestPagesBuild({
  repo, token, siteSha, apiUrl = 'https://api.github.com',
  fetch = globalThis.fetch, sleep = sleepMs, now = Date.now,
  timeoutMs = 600000, intervalMs = 10000, log = console.log,
}) {
  const base = apiUrl.replace(/\/$/, '') + '/repos/' + repo + '/pages';
  const headers = {
    Authorization: 'Bearer ' + token,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2026-03-10',
  };
  const deadline = now() + timeoutMs;
  const timeout = () => new PagesError('Pages 建置逾時（10 分鐘），原因排除後以 workflow_dispatch 重跑這個 tag');

  // Keep API fields on one log line, even when GitHub echoes part of the request.
  function safe(value) {
    return (typeof value === 'string' ? value : 'unknown')
      .replaceAll(token, '***').replace(/[\r\n]/g, ' ');
  }

  async function request(method, path) {
    const remaining = deadline - now();
    if (remaining < 0) throw timeout();
    const signal = AbortSignal.timeout(remaining);
    try {
      const response = await fetch(base + path, { method, headers, signal, redirect: 'error' });
      if (response.status !== 200 || method === 'POST') {
        await response.body?.cancel();
        return { status: response.status };
      }
      return {
        status: response.status, date: response.headers.get('Date'), data: await response.json(),
      };
    } catch {
      // Network and JSON exceptions may contain credentials or response fragments.
      if (signal.aborted) throw timeout();
      throw new PagesError('Pages API 請求或回應解析失敗');
    }
  }

  const config = await request('GET', '');
  if (config.status === 404) return { result: 'pages-disabled' };
  if (config.status !== 200) throw new PagesError('讀取 Pages 設定失敗（HTTP ' + config.status + '）');
  const { build_type: type, source } = config.data ?? {};
  if (type !== 'legacy' || source?.branch !== 'gh-pages' || source.path !== '/') {
    throw new PagesError('Pages 來源設定不符：build_type=' + safe(type)
      + '、source.branch=' + safe(source?.branch) + '、source.path=' + safe(source?.path));
  }

  // Use GitHub's clock to reject earlier builds of the same commit on a rerun.
  const serverTime = Date.parse(config.date);
  const requestedAt = Number.isFinite(serverTime) ? serverTime : now();
  // GitHub timestamps have second precision. Snapshot the previous build
  // before requesting another one, including on a no-change rerun.
  const previous = await request('GET', '/builds/latest');
  if (previous.status !== 200 && previous.status !== 404) {
    throw new PagesError('讀取上次 Pages 建置失敗（HTTP ' + previous.status + '）');
  }
  const post = await request('POST', '/builds');
  log('pages build request HTTP ' + post.status);
  if (post.status !== 201) throw new PagesError('要求 Pages 建置失敗（HTTP ' + post.status + '）');

  for (;;) {
    const { data, status } = await request('GET', '/builds/latest');
    const state = status === 200 ? safe(data?.status) : 'HTTP ' + status;
    log('pages build status=' + state + ' commit=' + safe(data?.commit).slice(0, 7));
    const created = Date.parse(data?.created_at);
    const sameBuild = previous.data?.commit === siteSha
      && Date.parse(previous.data.created_at) === created && previous.data.url === data?.url;
    if (data?.commit === siteSha && created >= requestedAt && !sameBuild) {
      if (data.status === 'built') return { result: 'built', buildUrl: safe(data.url) };
      if (data.status === 'errored') throw new PagesError('Pages 建置失敗：' + safe(data.error?.message));
    }
    const remaining = deadline - now();
    if (remaining <= 0) throw timeout();
    await sleep(Math.min(intervalMs, remaining));
  }
}

module.exports = { PagesError, requestPagesBuild };
