// Tests for cicd/elf-cicd-review/templates/review-gate.cjs, the step that turns the Claude
// review's structured result into the colour of the `review` check, and for the workflow lines
// around it. Run: node scripts/review-gate.test.cjs
'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const ROOT = path.join(__dirname, '..')
const GATE = path.join(ROOT, 'cicd/elf-cicd-review/templates/review-gate.cjs')
const { decide, category } = require(GATE)

const HEAD = 'a'.repeat(40)
const OTHER = 'b'.repeat(40)
const SID = '11111111-2222-3333-4444-555555555555'
// Any model-shaped text carries this marker; it must never reach stdout or stderr.
const MARK = 'MODEL-TEXT-MARKER-7f3a'

function review(over = {}) {
  return { head_sha: HEAD, verdict: 'pass', blocking: [], suggestion_count: 2, ...over }
}
function resultMsg(over = {}) {
  return {
    type: 'result',
    subtype: 'success',
    is_error: false,
    num_turns: 7,
    session_id: SID,
    result: `${MARK} final text`,
    structured_output: review(),
    ...over,
  }
}
function file(over = {}, extra = []) {
  return JSON.stringify([
    { type: 'system', subtype: 'init', session_id: SID, model: 'x' },
    { type: 'assistant', message: { content: [{ type: 'text', text: `${MARK} turn` }] } },
    ...extra,
    resultMsg(over),
  ])
}
function run(over = {}) {
  const { raw = file(), ...rest } = over
  return decide({
    outcome: 'success',
    conclusion: 'success',
    sessionId: SID,
    eventSha: HEAD,
    liveSha: HEAD,
    readFile: () => raw,
    ...rest,
  })
}

test('pass: suggestions only keeps the check green', () => {
  const r = run()
  assert.equal(r.ok, true)
  assert.equal(r.code, 'pass')
  assert.match(r.message, /建議 2 條/)
})

test('blocking: a 必須處理 finding turns the check red', () => {
  const r = run({
    raw: file({ structured_output: review({ verdict: 'changes_requested', blocking: [{ title: `${MARK} title`, path: `${MARK}.md` }] }) }),
  })
  assert.equal(r.ok, false)
  assert.equal(r.code, 'blocking')
  assert.match(r.message, /必須處理 1 條/)
})

test('skipped: success outcome, no conclusion and no file (workflow validation skip) fails', () => {
  for (const conclusion of ['', undefined, '  ']) {
    const r = run({ conclusion, raw: null })
    assert.equal(r.code, 'skipped')
    assert.match(r.message, /claude-review\.yml/)
  }
})

test('action failed or skipped: the gate fails and diagnoses with fixed fields', () => {
  for (const outcome of ['failure', 'skipped', 'cancelled', '', 'weird']) {
    assert.equal(run({ outcome }).code, 'action-failed', outcome)
  }
  const r = run({
    outcome: 'failure',
    raw: file({ subtype: 'success', is_error: true, result: `${MARK} Invalid API key · Please run /login`, structured_output: undefined }),
  })
  assert.equal(r.diagnosis.category, 'auth')
  assert.equal(r.diagnosis.is_error, true)
  assert.equal(r.diagnosis.subtype, 'success')
  assert.equal(r.diagnosis.num_turns, 7)
  assert.equal(run({ outcome: 'failure', raw: null }).diagnosis.file, 'missing')
})

test('category: auth, quota, max-turns, other', () => {
  assert.equal(category('OAuth token has expired'), 'auth')
  assert.equal(category('Credit balance is too low'), 'quota')
  assert.equal(category('API Error: 429 rate_limit_error'), 'quota')
  assert.equal(category('Reached max turns'), 'max-turns')
  assert.equal(category('something else'), 'other')
})

test('not success: a failed or unknown conclusion, or a failed result, fails', () => {
  assert.equal(run({ conclusion: 'failure' }).code, 'not-success')
  assert.equal(run({ conclusion: 'cancelled' }).code, 'not-success')
  assert.equal(run({ raw: file({ subtype: 'error_max_turns' }) }).code, 'not-success')
  assert.equal(run({ raw: file({ is_error: true }) }).code, 'not-success')
})

test('no file / no output: a success without a result file or structured output fails', () => {
  assert.equal(run({ raw: null }).code, 'no-file')
  assert.equal(run({ raw: file({ structured_output: undefined }) }).code, 'no-output')
  assert.equal(run({ raw: file({ structured_output: null }) }).code, 'no-output')
})

test('session: the file must be this run’s', () => {
  assert.equal(run({ sessionId: '' }).code, 'session')
  assert.equal(run({ sessionId: 'other' }).code, 'session')
  assert.equal(run({ raw: file({ session_id: 'other' }) }).code, 'session')
  const noInit = JSON.stringify([resultMsg()])
  assert.equal(run({ raw: noInit }).code, 'session')
  const noResult = JSON.stringify([{ type: 'system', subtype: 'init', session_id: SID }])
  assert.equal(run({ raw: noResult }).code, 'session')
})

test('format: malformed files and results fail', () => {
  for (const raw of ['not json', '{}', 'null', '"x"']) assert.equal(run({ raw }).code, 'format', raw)
  const bad = [
    [],
    'pass',
    { head_sha: HEAD, verdict: 'pass', blocking: [] },
    review({ extra: 1 }),
    review({ head_sha: 'abc' }),
    review({ head_sha: HEAD.toUpperCase() }),
    review({ head_sha: 42 }),
    review({ verdict: 'approve' }),
    review({ blocking: 'none' }),
    review({ verdict: 'changes_requested', blocking: [null] }),
    review({ verdict: 'changes_requested', blocking: ['x'] }),
    review({ verdict: 'changes_requested', blocking: [{ title: '' }] }),
    review({ verdict: 'changes_requested', blocking: [{ path: 'a.md' }] }),
    review({ verdict: 'changes_requested', blocking: [{ title: 'x', path: 3 }] }),
    review({ verdict: 'changes_requested', blocking: [{ title: 'x', severity: 'high' }] }),
    review({ suggestion_count: -1 }),
    review({ suggestion_count: 1.5 }),
    review({ suggestion_count: '2' }),
    review({ verdict: 'changes_requested', blocking: [] }),
    review({ verdict: 'pass', blocking: [{ title: 'x' }] }),
  ]
  for (const structured_output of bad) {
    assert.equal(run({ raw: file({ structured_output }) }).code, 'format', JSON.stringify(structured_output))
  }
})

test('sha: a result for another commit, a moved head or a missing SHA fails', () => {
  assert.equal(run({ raw: file({ structured_output: review({ head_sha: OTHER }) }) }).code, 'sha-mismatch')
  const moved = run({ liveSha: OTHER })
  assert.equal(moved.code, 'sha-mismatch')
  assert.match(moved.message, /已過時/)
  assert.equal(run({ eventSha: '' }).code, 'sha-input')
  assert.equal(run({ liveSha: '' }).code, 'sha-input')
  assert.equal(run({ liveSha: 'null' }).code, 'sha-input')
})

test('comment: the result line says whether the review left a comment, the colour does not change', () => {
  const blocking = { raw: file({ structured_output: review({ verdict: 'changes_requested', blocking: [{ title: 'x' }] }) }) }
  let r = run({ ...blocking, comment: 'present' })
  assert.equal(r.code, 'blocking')
  assert.match(r.message, /內容見 PR 留言。$/)
  r = run({ ...blocking, comment: 'absent' })
  assert.equal(r.code, 'blocking')
  assert.match(r.message, /審查沒有留下留言，請重跑審查。$/)
  assert.doesNotMatch(r.message, /內容見 PR 留言/)
  for (const comment of [undefined, '', 'unknown', 'yes', 'present ', ' absent']) {
    r = run({ ...blocking, comment })
    assert.equal(r.code, 'blocking', String(comment))
    if (comment && comment.trim() === 'present') assert.match(r.message, /內容見 PR 留言/)
    else if (comment && comment.trim() === 'absent') assert.match(r.message, /請重跑審查/)
    else {
      assert.match(r.message, /無法確認審查有沒有留下留言/, String(comment))
      assert.doesNotMatch(r.message, /內容見 PR 留言/)
    }
  }
  r = run({ comment: 'present' })
  assert.equal(r.ok, true)
  assert.equal(r.warning, null)
  assert.match(r.message, /內容見 PR 留言/)
  r = run({ comment: 'absent' })
  assert.equal(r.ok, true, 'green stays green without a comment')
  assert.match(r.warning, /沒有留下留言/)
  assert.match(r.message, /請重跑審查/)
  r = run({ comment: 'nope' })
  assert.equal(r.ok, true, 'a failed lookup does not turn green red')
  assert.match(r.warning, /無法確認/)
  // A failed lookup never turns red green either, and every outcome reports the state.
  assert.equal(run({ comment: 'present', outcome: 'failure' }).code, 'action-failed')
  assert.equal(run({ comment: 'present', raw: null }).code, 'no-file')
  assert.equal(run({ comment: 'absent' }).diagnosis.comment, 'absent')
  assert.equal(run({ comment: 'x', raw: null }).diagnosis.comment, 'unknown')
})

// ---- CLI: what really reaches the log
function cli(env, contents) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'review-gate-'))
  if (contents !== null) fs.writeFileSync(path.join(tmp, 'claude-execution-output.json'), contents)
  const r = spawnSync(process.execPath, [GATE], {
    env: { PATH: process.env.PATH, RUNNER_TEMP: tmp, EVENT_HEAD_SHA: HEAD, LIVE_HEAD_SHA: HEAD, REVIEW_SESSION_ID: SID, ...env },
    encoding: 'utf8',
  })
  fs.rmSync(tmp, { recursive: true, force: true })
  return r
}

test('cli: exit 0 on pass', () => {
  const ok = cli({ ACTION_OUTCOME: 'success', REVIEW_CONCLUSION: 'success' }, file())
  assert.equal(ok.status, 0)
  assert.match(ok.stdout, /審查通過/)
  assert.doesNotMatch(ok.stdout + ok.stderr, new RegExp(MARK))
})

test('cli: a pass without a comment stays green and prints a warning', () => {
  const r = cli({ ACTION_OUTCOME: 'success', REVIEW_CONCLUSION: 'success', REVIEW_COMMENT: 'absent' }, file())
  assert.equal(r.status, 0)
  assert.match(r.stdout, /^::warning title=review no-comment::審查通過，但這次審查沒有留下留言。$/m)
  assert.match(r.stdout, /comment=absent/)
  const ok = cli({ ACTION_OUTCOME: 'success', REVIEW_CONCLUSION: 'success', REVIEW_COMMENT: 'present' }, file())
  assert.doesNotMatch(ok.stdout, /::warning/)
  const red = cli(
    { ACTION_OUTCOME: 'success', REVIEW_CONCLUSION: 'success', REVIEW_COMMENT: 'absent' },
    file({ structured_output: review({ verdict: 'changes_requested', blocking: [{ title: 'x' }] }) }),
  )
  assert.equal(red.status, 1)
  assert.match(red.stdout, /^::error title=review blocking::審查未通過：必須處理 1 條、建議 2 條（a{40}）；審查沒有留下留言，請重跑審查。$/m)
})

test('cli: blocking, missing result and failed action never print model text', () => {
  const cases = [
    ['blocking', { ACTION_OUTCOME: 'success', REVIEW_CONCLUSION: 'success' },
      file({ structured_output: review({ verdict: 'changes_requested', blocking: [{ title: `${MARK} ::warning::x`, path: `${MARK}.md` }] }) })],
    ['no-output', { ACTION_OUTCOME: 'success', REVIEW_CONCLUSION: 'success' }, file({ structured_output: undefined })],
    ['action-failed', { ACTION_OUTCOME: 'failure', REVIEW_CONCLUSION: 'failure' },
      file({ is_error: true, errors: [`${MARK} error`], structured_output: undefined })],
    ['format', { ACTION_OUTCOME: 'success', REVIEW_CONCLUSION: 'success' }, file({ structured_output: { [MARK]: MARK } })],
    ['skipped', { ACTION_OUTCOME: 'success' }, null],
  ]
  for (const [code, env, contents] of cases) {
    const r = cli(env, contents)
    assert.equal(r.status, 1, code)
    assert.match(r.stdout, new RegExp(`^::error title=review ${code}::`, 'm'), code)
    assert.doesNotMatch(r.stdout + r.stderr, new RegExp(MARK), code)
    assert.equal(r.stdout.trim().split('\n').length, 2, code) // one diagnosis line, one error line
  }
})

// ---- the workflows around the gate
const WORKFLOWS = [
  { file: '.github/workflows/claude-review.yml', gate: 'cicd/elf-cicd-review/templates/review-gate.cjs', draftSkip: false, forkSkip: true },
  { file: 'cicd/elf-cicd-review/templates/claude-review.yml', gate: 'scripts/review-gate.cjs', draftSkip: false, forkSkip: false },
]

function jobIf(text) {
  const m = text.match(/\n {4}if: >-\n {6}\$\{\{([\s\S]*?)\}\}\n/)
  assert.ok(m, 'job-level if')
  const expr = m[1]
  // Only the tokens these conditions use; anything else means the test must be extended.
  assert.match(expr, /^[\s\w.!&|=()'[\],-]+$/)
  const js = expr.replace(/\bgithub\./g, 'ctx.').replace(/'/g, '"')
  // eslint-disable-next-line no-new-func
  const fn = new Function('ctx', 'endsWith', `return (${js});`)
  return (ctx) => fn(ctx, (a, b) => String(a ?? '').toLowerCase().endsWith(String(b).toLowerCase()))
}

function event({ actor, author, type = 'User', draft = false, head = 'elf-express/x' }) {
  return {
    actor,
    repository: 'elf-express/x',
    event: { pull_request: { user: { login: author, type }, draft, head: { repo: head === null ? null : { full_name: head } } } },
  }
}

for (const w of WORKFLOWS) {
  const text = fs.readFileSync(path.join(ROOT, w.file), 'utf8')
  const code = text.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n')

  test(`${w.file}: job condition`, () => {
    const runs = jobIf(text)
    // A human's PR runs, also when a bot or app triggered this event by pushing to it.
    assert.equal(runs(event({ actor: 'alice', author: 'alice' })), true)
    assert.equal(runs(event({ actor: 'some-app[bot]', author: 'alice' })), true)
    assert.equal(runs(event({ actor: 'dependabot[bot]', author: 'alice' })), true)
    // A bot's PR is skipped (a human reviews its diff), whoever pushed.
    assert.equal(runs(event({ actor: 'dependabot[bot]', author: 'dependabot[bot]', type: 'Bot' })), false)
    assert.equal(runs(event({ actor: 'alice', author: 'renovate[bot]', type: 'Bot' })), false)
    assert.equal(runs(event({ actor: 'alice', author: 'x[bot]' })), false)
    // Drafts run in both; forks are skipped in this repo and left to the action in the template.
    assert.equal(runs(event({ actor: 'alice', author: 'alice', draft: true })), !w.draftSkip)
    assert.equal(runs(event({ actor: 'alice', author: 'alice', head: 'someone/x' })), !w.forkSkip)
    assert.doesNotMatch(code, /github\.actor/)
    // The three default types only: no ready_for_review (elf-cicd-review rule 2).
    assert.match(text, /\n    types: \[opened, synchronize, reopened\]\n/)
  })

  test(`${w.file}: matches the gate and keeps model text out of env and run`, () => {
    const m = text.match(/--json-schema '([^']+)'/)
    assert.ok(m, 'claude_args has --json-schema')
    const schema = JSON.parse(m[1])
    assert.deepEqual(schema.required, ['head_sha', 'verdict', 'blocking', 'suggestion_count'])
    assert.equal(schema.additionalProperties, false)
    assert.deepEqual(schema.properties.verdict.enum, ['pass', 'changes_requested'])
    assert.deepEqual(Object.keys(schema.properties.blocking.items.properties), ['title', 'path'])

    // The gate is checked out from the base commit into its own folder and run from there.
    const checkout = text.match(/ref: \$\{\{ github\.event\.pull_request\.base\.sha \}\}\n\s+path: \.review-gate\n\s+sparse-checkout: (\S+)/)
    assert.ok(checkout, 'gate checkout uses base.sha and path .review-gate')
    assert.equal(checkout[1], w.gate)
    assert.ok(text.includes(`node .review-gate/${w.gate}\n`), 'gate runs from .review-gate')

    // No step may receive model output: not structured_output, not the execution file's content.
    assert.doesNotMatch(code, /outputs\.structured_output/)
    assert.doesNotMatch(code, /claude-execution-output/, 'no step names the file; only the gate reads it')
    assert.doesNotMatch(code, /(^|[\s|;])(jq|cat)\s/m)
    const gateStep = text.slice(text.indexOf('- name: Fail unless the review passed'))
    const envBlock = gateStep.slice(gateStep.indexOf('env:'), gateStep.indexOf('run:'))
    const envValues = [...envBlock.matchAll(/^\s+(\w+): (.+)$/gm)].map((e) => [e[1], e[2]])
    assert.deepEqual(envValues, [
      ['GH_TOKEN', '${{ github.token }}'],
      ['REPO', '${{ github.repository }}'],
      ['PR_NUMBER', '${{ github.event.pull_request.number }}'],
      ['ACTION_OUTCOME', '${{ steps.claude.outcome }}'],
      ['REVIEW_CONCLUSION', '${{ steps.claude.outputs.conclusion }}'],
      ['REVIEW_SESSION_ID', '${{ steps.claude.outputs.session_id }}'],
      ['EVENT_HEAD_SHA', '${{ github.event.pull_request.head.sha }}'],
      ['BASE_SHA', '${{ github.event.pull_request.base.sha }}'],
    ])
    const runAll = gateStep.slice(gateStep.indexOf('run: |'))
    const runBlock = runAll.slice(0, runAll.indexOf('\n\n') === -1 ? undefined : runAll.indexOf('\n\n'))
    assert.doesNotMatch(runBlock, /\$\{\{/, 'no expression is expanded into the run script')
    assert.match(gateStep, /^\s+if: \$\{\{ !cancelled\(\) && steps\.gate-src\.outcome == 'success' \}\}$/m)
    // The gate checks that .review-gate/ is the base commit before it starts Node.
    const gateRun = runBlock
    assert.ok(gateRun.indexOf('git -C .review-gate rev-parse HEAD') < gateRun.indexOf('node .review-gate/'))
    assert.match(gateRun, /"\$BASE_SHA" \]; then\n\s+echo '::error[^']*'\n\s+exit 1/)

    // The action's own switches that would print Claude-authored text stay off.
    assert.match(text, /show_full_output: "false"/)
    assert.match(text, /display_report: "false"/)

    // Every gh command in the prompt names this PR and repo.
    const PRN = '${{ github.event.pull_request.number }} --repo ${{ github.repository }}'
    const gh = [...code.matchAll(/`(gh pr [a-z]+[^`]*)`/g)].map((g) => g[1])
    assert.ok(gh.length >= 4)
    for (const cmd of gh) assert.ok(cmd.startsWith(`gh pr ${cmd.split(' ')[2]} ${PRN}`), cmd)
    assert.ok(gh.some((c) => c.includes('--json headRefOid')))
    // The tool allow-list stays exactly as rule 9 has it.
    assert.ok(text.includes('--allowedTools "mcp__github_inline_comment__create_inline_comment,Bash(gh pr comment:*),Bash(gh pr diff:*),Bash(gh pr view:*)"'))

    assert.match(text, /^\s+name: review$/m)
    assert.match(text, /- id: gate-src\n\s+uses: actions\/checkout@[0-9a-f]{40} # v5\.1\.0\n\s+if: \$\{\{ !cancelled\(\) \}\}\n/)
    assert.match(text, /permissions:\n\s+contents: read\n\s+pull-requests: write\n\s+id-token: write\n\s+steps:/)
  })
}

// ---- the comment check: the snippets in the workflows, run against a fake gh
function snippet(text, from, to) {
  const lines = text.split('\n')
  const a = lines.findIndex((l) => l.includes(from))
  const b = lines.findIndex((l, i) => i >= a && l.includes(to))
  assert.ok(a >= 0 && b >= a, `${from} … ${to}`)
  return lines.slice(a, b + 1).map((l) => l.replace(/^ {10}/, '')).join('\n')
}
// before / after: the lines `gh api` prints, or null when the call fails.
function commentCheck(text, { before, after }) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'review-comment-'))
  const bin = path.join(tmp, 'bin')
  fs.mkdirSync(bin)
  const state = path.join(tmp, 'calls')
  fs.writeFileSync(
    path.join(bin, 'gh'),
    `#!/bin/bash\nn=$(cat "${state}" 2>/dev/null || echo 0); echo $((n+1)) > "${state}"\n` +
      `f="${tmp}/out$n"; [ -f "$f.fail" ] && { echo 'HTTP 403' >&2; exit 1; }; cat "$f"\n`,
    { mode: 0o755 },
  )
  ;[before, after].forEach((v, i) => fs.writeFileSync(path.join(tmp, v === null ? `out${i}.fail` : `out${i}`), v === null ? '' : v))
  const pre = snippet(text, 'if ! gh api --paginate', '          fi')
  const check = snippet(text, 'REVIEW_COMMENT=unknown', 'export REVIEW_COMMENT')
  const r = spawnSync('bash', ['-e', '-c', `${pre}\n${check}\necho "RESULT=$REVIEW_COMMENT"`], {
    env: { PATH: `${bin}:${process.env.PATH}`, RUNNER_TEMP: tmp, REPO: 'o/r', PR_NUMBER: '1' },
    encoding: 'utf8',
  })
  fs.rmSync(tmp, { recursive: true, force: true })
  assert.equal(r.status, 0, r.stderr)
  return (r.stdout.match(/^RESULT=(.*)$/m) || [])[1]
}

for (const w of WORKFLOWS) {
  const text = fs.readFileSync(path.join(ROOT, w.file), 'utf8')
  test(`${w.file}: the comment check reports present / absent / unknown`, () => {
    const A = '1 2026-12-24T04:00:00Z\n'
    const B = '2 2026-12-24T05:00:00Z\n'
    assert.equal(commentCheck(text, { before: '', after: '' }), 'absent')
    assert.equal(commentCheck(text, { before: A, after: A }), 'absent')
    assert.equal(commentCheck(text, { before: '', after: B }), 'present', 'first review posted')
    assert.equal(commentCheck(text, { before: A, after: A + B }), 'present', 'new comment')
    assert.equal(commentCheck(text, { before: A, after: '1 2026-12-24T06:00:00Z\n' }), 'present', '--edit-last updated it')
    assert.equal(commentCheck(text, { before: null, after: B }), 'unknown', 'lookup before the review failed')
    assert.equal(commentCheck(text, { before: A, after: null }), 'unknown', 'lookup after the review failed')
  })

  test(`${w.file}: the comment lookup runs before the review, prints no comment text and the prompt says how to post`, () => {
    const all = steps(text)
    const pre = text.indexOf('- name: Record the review comments before the review')
    assert.ok(pre > 0 && pre < text.indexOf('- id: claude'))
    const preStep = text.slice(pre, text.indexOf('- id: claude'))
    assert.doesNotMatch(preStep, /^\s+if:/m, 'runs whenever the job runs')
    assert.doesNotMatch(preStep, /continue-on-error/)
    // Only ids and update times are selected, and they go to files, not the log.
    for (const part of [preStep, text.slice(text.indexOf('REVIEW_COMMENT=unknown'))]) {
      assert.match(part, /--jq '\.\[\] \| select\(\.user\.login == "claude\[bot\]"\) \| "\\\(\.id\) \\\(\.updated_at\)"' \\\n\s+> "\$RUNNER_TEMP\/review-comments-(before|after)\.txt"/)
    }
    assert.ok(all.findIndex((st) => st.id === 'claude') > 0)
    // The prompt: comment first, no --edit-last on a first review, no `#` line, then the result.
    assert.match(text, /Post the top-level comment before you return the structured\n\s+result\./)
    assert.match(text, /Do not add --edit-last: with no earlier comment it fails with/)
    assert.match(text, /no line starts with `#`/)
    assert.match(text, /Return the structured result only after the comment was\n\s+posted\./)
  })
}

// ---- one review per PR at a time: the comment check relies on it (rule 25)
function concurrency(text) {
  const m = text.match(/^concurrency:\n {2}group: (.+)\n {2}cancel-in-progress: (\S+)\n/m)
  assert.ok(m, 'top-level concurrency with group and cancel-in-progress')
  const group = (ctx) =>
    m[1].replace(/\$\{\{\s*([\w.]+)\s*\}\}/g, (_, expr) => {
      const v = expr.split('.').reduce((o, k) => (o == null ? undefined : o[k]), ctx)
      assert.notEqual(v, undefined, expr)
      return String(v)
    })
  return { group, cancel: m[2] === 'true' }
}
function prEvent(number, sha) {
  return { github: { event: { pull_request: { number, head: { sha } } }, sha, run_id: Math.random(), ref: `refs/pull/${number}/merge` } }
}
function checkConcurrency(text) {
  const c = concurrency(text)
  const ev = (n, sha) => prEvent(n, sha)
  // Two pushes to the same PR share a group, and the newer run cancels the older one.
  assert.equal(c.group(ev(7, 'a'.repeat(40))), c.group(ev(7, 'b'.repeat(40))), 'same PR, same group')
  assert.equal(c.cancel, true, 'cancel-in-progress: true')
  // Different PRs never share a group.
  assert.notEqual(c.group(ev(7, 'a'.repeat(40))), c.group(ev(8, 'a'.repeat(40))), 'different PRs, different groups')
}

for (const w of WORKFLOWS) {
  const text = fs.readFileSync(path.join(ROOT, w.file), 'utf8')
  test(`${w.file}: one review per PR at a time (concurrency)`, () => {
    checkConcurrency(text)
    // The checks fail on each way of breaking it.
    const broken = [
      ['removed', text.replace(/^concurrency:\n.*\n.*\n/m, '')],
      ['fixed group', text.replace(/^( {2}group: ).+$/m, '$1claude-review')],
      ['no cancel', text.replace(/^( {2}cancel-in-progress: )true$/m, '$1false')],
      ['per commit', text.replace(/^( {2}group: ).+$/m, '$1claude-review-${{ github.sha }}')],
    ]
    for (const [name, t] of broken) {
      assert.notEqual(t, text, name)
      assert.throws(() => checkConcurrency(t), assert.AssertionError, name)
    }
  })

  test(`${w.file}: the gate step reads the PR head after the comment check, right before Node`, () => {
    const gate = text.slice(text.indexOf('- name: Fail unless the review passed'))
    const at = (s) => {
      const i = gate.indexOf(s)
      assert.ok(i >= 0, s)
      return i
    }
    const order = [
      at('git -C .review-gate rev-parse HEAD'),
      at('REVIEW_COMMENT=unknown'),
      at('export REVIEW_COMMENT'),
      at('LIVE_HEAD_SHA=$(gh api'),
      at('export LIVE_HEAD_SHA'),
      at('node .review-gate/'),
    ]
    assert.deepEqual([...order].sort((a, b) => a - b), order)
  })
}

// ---- step conditions after the review: which steps run, and can the job end green?
function steps(text) {
  const body = text.slice(text.indexOf('    steps:\n'))
  return body
    .split(/\n {6}- /)
    .slice(1)
    .map((chunk) => {
      const id = (chunk.match(/^(?:\s*)id: (\S+)/m) || [])[1]
      const cond = (chunk.match(/^\s*if: \$\{\{ (.+) \}\}$/m) || [])[1]
      return { id, cond, node: chunk.includes('node .review-gate/'), fails: /\n\s+exit 1\n?$/.test(chunk.trimEnd() + '\n') && !chunk.includes('node ') }
    })
}
function evalCond(cond, outcomes) {
  if (!cond) return Object.values(outcomes).every((o) => o === 'success') // default success()
  assert.match(cond, /^[\s\w.!&|=()'-]+$/)
  const js = cond
    .replace(/!cancelled\(\)/g, 'true')
    .replace(/steps\.([\w-]+)\.outcome/g, (_, id) => JSON.stringify(outcomes[id] ?? 'skipped'))
    .replace(/'/g, '"')
  // eslint-disable-next-line no-new-func
  return new Function(`return (${js});`)()
}
// Simulates the job from the review step on: given how the review and the base checkout ended and
// what the gate would return, it reports whether Node started and the job's colour.
function simulate(text, { claude, checkout, gate }) {
  const all = steps(text)
  const start = all.findIndex((st) => st.id === 'claude')
  assert.ok(start >= 0)
  const outcomes = {}
  let failed = claude === 'failure'
  outcomes.claude = claude
  let nodeRan = false
  for (const st of all.slice(start + 1)) {
    const prior = { ...outcomes }
    const runs = st.cond ? evalCond(st.cond, prior) : !failed
    if (!runs) {
      if (st.id) outcomes[st.id] = 'skipped'
      continue
    }
    let result = 'success'
    if (st.id === 'gate-src') result = checkout
    else if (st.node) {
      nodeRan = true
      result = gate
    } else if (st.fails) result = 'failure'
    if (st.id) outcomes[st.id] = result
    if (result === 'failure') failed = true
  }
  return { nodeRan, green: !failed }
}

for (const w of WORKFLOWS) {
  const text = fs.readFileSync(path.join(ROOT, w.file), 'utf8')
  test(`${w.file}: the gate runs only from a fetched base and the job is never green without it`, () => {
    // Claude failed, checkout succeeded: the gate still diagnoses, and the job is red.
    let r = simulate(text, { claude: 'failure', checkout: 'success', gate: 'failure' })
    assert.deepEqual(r, { nodeRan: true, green: false })
    // Review fine, gate says pass: green.
    r = simulate(text, { claude: 'success', checkout: 'success', gate: 'success' })
    assert.deepEqual(r, { nodeRan: true, green: true })
    // Review fine, gate says blocking: red.
    r = simulate(text, { claude: 'success', checkout: 'success', gate: 'failure' })
    assert.deepEqual(r, { nodeRan: true, green: false })
    // Checkout failed or skipped: Node never starts, and the job is not green.
    for (const checkout of ['failure', 'skipped']) {
      for (const claude of ['success', 'failure']) {
        r = simulate(text, { claude, checkout, gate: 'success' })
        assert.deepEqual(r, { nodeRan: false, green: false }, `${claude}/${checkout}`)
      }
    }
  })
}
