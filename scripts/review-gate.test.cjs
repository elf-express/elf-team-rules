// Tests for cicd/elf-cicd-review/templates/review-gate.cjs, the step that turns the Claude
// review's structured result into the colour of the `review` check. Run: node scripts/review-gate.test.cjs
'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const ROOT = path.join(__dirname, '..')
const GATE = path.join(ROOT, 'cicd/elf-cicd-review/templates/review-gate.cjs')
const { decide } = require(GATE)

const HEAD = 'a'.repeat(40)
const OTHER = 'b'.repeat(40)
const SECRET_TITLE = 'TITLE-FROM-MODEL ::warning::injected'

function review(over = {}) {
  return JSON.stringify({ head_sha: HEAD, verdict: 'pass', blocking: [], suggestion_count: 2, ...over })
}
function run(over = {}) {
  return decide({ conclusion: 'success', output: review(), eventSha: HEAD, liveSha: HEAD, ...over })
}

test('pass: suggestions only keeps the check green', () => {
  const r = run()
  assert.equal(r.ok, true)
  assert.equal(r.code, 'pass')
  assert.match(r.message, /建議 2 條/)
})

test('blocking: a 必須處理 finding turns the check red', () => {
  const r = run({ output: review({ verdict: 'changes_requested', blocking: [{ title: SECRET_TITLE, path: 'a.md' }] }) })
  assert.equal(r.ok, false)
  assert.equal(r.code, 'blocking')
  assert.match(r.message, /必須處理 1 條/)
  assert.doesNotMatch(r.message, /TITLE-FROM-MODEL/)
})

test('skipped: no conclusion and no output (workflow validation skip) fails', () => {
  for (const conclusion of ['', undefined, '  ']) {
    const r = run({ conclusion, output: '' })
    assert.equal(r.ok, false)
    assert.equal(r.code, 'skipped')
    assert.match(r.message, /claude-review\.yml/)
  }
})

test('not success: a failed or unknown conclusion fails even with output', () => {
  for (const conclusion of ['failure', 'cancelled']) {
    const r = run({ conclusion })
    assert.equal(r.code, 'not-success')
  }
})

test('no output: a successful run without structured output fails', () => {
  for (const output of ['', undefined, '   ']) {
    assert.equal(run({ output }).code, 'no-output')
  }
})

test('format: malformed results fail', () => {
  const bad = [
    'not json',
    '[]',
    'null',
    '"pass"',
    JSON.stringify({ head_sha: HEAD, verdict: 'pass', blocking: [] }),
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
    // verdict and blocking disagree, both ways
    review({ verdict: 'changes_requested', blocking: [] }),
    review({ verdict: 'pass', blocking: [{ title: 'x' }] }),
  ]
  for (const output of bad) {
    assert.equal(run({ output }).code, 'format', output)
  }
})

test('sha mismatch: a result for another commit fails', () => {
  assert.equal(run({ output: review({ head_sha: OTHER }) }).code, 'sha-mismatch')
})

test('sha mismatch: the PR head moved after the event fails', () => {
  const r = run({ liveSha: OTHER })
  assert.equal(r.code, 'sha-mismatch')
  assert.match(r.message, /已過時/)
})

test('sha input: a missing event or live head SHA fails', () => {
  assert.equal(run({ eventSha: '' }).code, 'sha-input')
  assert.equal(run({ liveSha: '' }).code, 'sha-input')
  assert.equal(run({ liveSha: 'null' }).code, 'sha-input')
})

function cli(env) {
  return spawnSync(process.execPath, [GATE], { env: { PATH: process.env.PATH, ...env }, encoding: 'utf8' })
}

test('cli: exit 0 on pass, 1 with an ::error:: line otherwise, never the finding text', () => {
  const ok = cli({ REVIEW_CONCLUSION: 'success', REVIEW_JSON: review(), EVENT_HEAD_SHA: HEAD, LIVE_HEAD_SHA: HEAD })
  assert.equal(ok.status, 0)
  assert.match(ok.stdout, /審查通過/)

  const blocked = cli({
    REVIEW_CONCLUSION: 'success',
    REVIEW_JSON: review({ verdict: 'changes_requested', blocking: [{ title: SECRET_TITLE }] }),
    EVENT_HEAD_SHA: HEAD,
    LIVE_HEAD_SHA: HEAD,
  })
  assert.equal(blocked.status, 1)
  assert.match(blocked.stdout, /^::error title=review blocking::/)
  assert.doesNotMatch(blocked.stdout + blocked.stderr, /TITLE-FROM-MODEL/)
  assert.equal(blocked.stdout.trim().split('\n').length, 1)

  const skipped = cli({ EVENT_HEAD_SHA: HEAD, LIVE_HEAD_SHA: HEAD })
  assert.equal(skipped.status, 1)
  assert.match(skipped.stdout, /review skipped/)
})

// The workflows and the gate must agree: same schema keys, gate run from the base commit.
const WORKFLOWS = [
  { file: '.github/workflows/claude-review.yml', gate: 'cicd/elf-cicd-review/templates/review-gate.cjs' },
  { file: 'cicd/elf-cicd-review/templates/claude-review.yml', gate: 'scripts/review-gate.cjs' },
]
for (const { file, gate } of WORKFLOWS) {
  test(`workflow ${file} matches the gate`, () => {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8')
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
    assert.equal(checkout[1], gate)
    assert.ok(text.includes(`node .review-gate/${gate}\n`), 'gate runs from .review-gate')
    assert.match(text, /REVIEW_JSON: \$\{\{ steps\.claude\.outputs\.structured_output \}\}/)
    assert.match(text, /REVIEW_CONCLUSION: \$\{\{ steps\.claude\.outputs\.conclusion \}\}/)
    assert.match(text, /EVENT_HEAD_SHA: \$\{\{ github\.event\.pull_request\.head\.sha \}\}/)
    assert.match(text, /if: failure\(\) && steps\.claude\.outcome == 'failure'/)
    assert.match(text, /^\s+name: review$/m)
    // Permissions stay as rule 6 has them.
    assert.match(text, /permissions:\n\s+contents: read\n\s+pull-requests: write\n\s+id-token: write\n\s+steps:/)
  })
}
