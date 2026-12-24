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
  { file: '.github/workflows/claude-review.yml', gate: 'cicd/elf-cicd-review/templates/review-gate.cjs', draftSkip: true, forkSkip: true },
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
    // Drafts and forks: skipped in this repo, reviewed / left to the action in the template.
    assert.equal(runs(event({ actor: 'alice', author: 'alice', draft: true })), !w.draftSkip)
    assert.equal(runs(event({ actor: 'alice', author: 'alice', head: 'someone/x' })), !w.forkSkip)
    assert.doesNotMatch(code, /github\.actor/)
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
