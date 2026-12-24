#!/usr/bin/env node
// Turns the Claude review's structured result into the colour of the `review` check
// (elf-cicd-review rules 10, 18 and 21). The workflow MUST run this file from the PR's base
// commit, never from the PR: a PR that could edit this file could pass its own gate.
//
// The verdict is read from the action's execution file, never from a step's env or `run:` line:
// the runner prints a step's env values in the log, and a public log is readable by anyone.
// claude-code-action v1.0.252 (base-action/src/execution-file.ts, run-claude-sdk.ts) writes every
// SDK message of this run as a JSON array to $RUNNER_TEMP/claude-execution-output.json; the
// `system`/`init` message carries the session id the action also sets as output `session_id`, and
// the `result` message carries `structured_output` when --json-schema is in claude_args.
//
// Inputs (environment variables, none of them model text):
//   ACTION_OUTCOME     steps.claude.outcome ('success' / 'failure' / 'skipped' / 'cancelled')
//   REVIEW_CONCLUSION  output `conclusion` ('success' / 'failure'; empty when the action skipped itself)
//   REVIEW_SESSION_ID  output `session_id`, to prove the file is this run's
//   EVENT_HEAD_SHA     github.event.pull_request.head.sha, the commit this check run belongs to
//   LIVE_HEAD_SHA      the PR's head commit read from the API right before this step
//   REVIEW_COMMENT     whether claude[bot] added or updated a top-level PR comment during this run:
//                      'present' / 'absent'; anything else (the lookup failed) means unknown. The
//                      workflow compares the comments' ids and update times from before and after
//                      the review; no comment text reaches this step (elf-cicd-review rule 25).
//   RUNNER_TEMP        set by the runner
//
// It prints only its own fixed messages, fixed categories and counts. It never prints `result`,
// `errors`, a finding's title or path, or anything else the model or the PR could have shaped.
'use strict'

const fs = require('node:fs')
const path = require('node:path')

const FILE_NAME = 'claude-execution-output.json'
const SHA = /^[0-9a-f]{40}$/
const KEYS = ['head_sha', 'verdict', 'blocking', 'suggestion_count']
const FINDING_KEYS = ['title', 'path']
const SUBTYPES = ['success', 'error_max_turns', 'error_during_execution', 'error_max_budget_usd', 'error_max_structured_output_retries']

function fail(code, message, diagnosis) {
  return { ok: false, code, message, diagnosis }
}

// Fixed categories only: the result text and errors are matched here and never printed, so an
// auth or quota problem is still recognisable from the log (rule 10).
function category(text) {
  if (/oauth|api key|api_key|authenticat|unauthori[sz]ed|\b401\b|\b403\b|token (?:has )?expired|invalid.*token|login/i.test(text)) return 'auth'
  if (/rate.?limit|usage limit|quota|credit balance|billing|\b429\b|overloaded|\b529\b/i.test(text)) return 'quota'
  if (/max.?turns/i.test(text)) return 'max-turns'
  return 'other'
}

function diagnose(messages) {
  if (!Array.isArray(messages)) return { file: 'unreadable' }
  const results = messages.filter((m) => m && m.type === 'result')
  const r = results[results.length - 1]
  if (!r) return { file: 'present', messages: messages.length, result: 'missing' }
  const errors = Array.isArray(r.errors) ? r.errors : []
  const text = [typeof r.result === 'string' ? r.result : '', ...errors.filter((e) => typeof e === 'string')].join('\n')
  return {
    file: 'present',
    messages: messages.length,
    subtype: SUBTYPES.includes(r.subtype) ? r.subtype : 'unknown',
    is_error: r.is_error === true,
    num_turns: Number.isInteger(r.num_turns) ? r.num_turns : null,
    errors: errors.length,
    permission_denials: Array.isArray(r.permission_denials) ? r.permission_denials.length : 0,
    category: r.is_error === true || errors.length || r.subtype !== 'success' ? category(text) : 'none',
  }
}

function checkReview(r) {
  if (r === null || typeof r !== 'object' || Array.isArray(r)) return '結論必須是 JSON 物件。'
  const missing = KEYS.filter((k) => !(k in r))
  if (missing.length) return `結論缺少欄位：${missing.join(', ')}。`
  if (Object.keys(r).some((k) => !KEYS.includes(k))) return '結論有不認得的欄位。'
  if (typeof r.head_sha !== 'string' || !SHA.test(r.head_sha)) return '結論的 head_sha 不是 40 碼小寫 commit SHA。'
  if (r.verdict !== 'pass' && r.verdict !== 'changes_requested') return '結論的 verdict 只能是 pass 或 changes_requested。'
  if (!Array.isArray(r.blocking)) return '結論的 blocking 必須是陣列。'
  for (const f of r.blocking) {
    if (f === null || typeof f !== 'object' || Array.isArray(f)) return 'blocking 的每一項都必須是物件。'
    if (Object.keys(f).some((k) => !FINDING_KEYS.includes(k))) return 'blocking 的項目只能有 title 與 path。'
    if (typeof f.title !== 'string' || !f.title.trim()) return 'blocking 的每一項都要有非空的 title。'
    if ('path' in f && typeof f.path !== 'string') return 'blocking 項目的 path 必須是字串。'
  }
  if (!Number.isInteger(r.suggestion_count) || r.suggestion_count < 0) return '結論的 suggestion_count 必須是 0 以上的整數。'
  if ((r.verdict === 'changes_requested') !== r.blocking.length > 0) {
    return 'verdict 與 blocking 不一致：有必須處理的問題時 verdict 必須是 changes_requested，沒有時必須是 pass。'
  }
  return null
}

// What the result line says about the PR comment. A missing comment changes the wording and adds a
// warning, never the colour: the verdict alone decides the check, and a lookup that failed is
// reported as unknown, not as either.
function commentState(value) {
  const v = (value || '').trim()
  return v === 'present' || v === 'absent' ? v : 'unknown'
}
const WHERE = {
  present: '內容見 PR 留言。',
  absent: '審查沒有留下留言，請重跑審查。',
  unknown: '無法確認審查有沒有留下留言（查詢失敗）；請到 PR 查看，沒有就重跑審查。',
}

// readFile returns the file's text, or null when it does not exist.
function decide({ outcome, conclusion, sessionId, eventSha, liveSha, comment, readFile }) {
  const out = (outcome || '').trim()
  const c = (conclusion || '').trim()
  const sid = (sessionId || '').trim()

  const raw = readFile()
  let messages
  if (raw !== null) {
    try {
      messages = JSON.parse(raw)
    } catch {
      messages = undefined
    }
  }
  const diagnosis = raw === null ? { file: 'missing' } : diagnose(messages)
  const state = commentState(comment)
  diagnosis.comment = state

  if (out !== 'success') {
    return fail('action-failed', `claude-code-action 這一步的結果是「${['failure', 'skipped', 'cancelled'].includes(out) ? out : '（未知）'}」，審查沒有完成。`, diagnosis)
  }
  if (!c && raw === null) {
    return fail(
      'skipped',
      '審查沒有執行：claude-code-action 沒有回報 conclusion，也沒有執行結果檔。' +
        'PR 改到 .github/workflows/claude-review.yml 時 action 會因 workflow validation 跳過自己；這種 PR 要由人審查（elf-cicd-review 規則 23）。',
      diagnosis,
    )
  }
  if (c !== 'success') return fail('not-success', `審查沒有成功完成：conclusion 是「${c === 'failure' ? 'failure' : c ? '（未知）' : '（空）'}」。`, diagnosis)
  if (raw === null) return fail('no-file', `找不到這次執行的結果檔 $RUNNER_TEMP/${FILE_NAME}。`, diagnosis)
  if (!Array.isArray(messages)) return fail('format', '執行結果檔不是 JSON 陣列。', diagnosis)
  if (!sid) return fail('session', 'action 沒有回報 session_id，無法確認結果檔是這次執行的。', diagnosis)
  const init = messages.find((m) => m && m.type === 'system' && m.subtype === 'init')
  const results = messages.filter((m) => m && m.type === 'result')
  const result = results[results.length - 1]
  if (!init || init.session_id !== sid || !result || result.session_id !== sid) {
    return fail('session', '執行結果檔的 session_id 與這次 action 回報的不同，或缺少 init / result 訊息；不是這次執行的結果。', diagnosis)
  }
  if (result.subtype !== 'success' || result.is_error === true) return fail('not-success', '這次執行的 result 不是成功。', diagnosis)
  if (!('structured_output' in result) || result.structured_output == null) {
    return fail('no-output', '審查跑完了，但沒有產出結構化結論。檢查 claude_args 是否帶 --json-schema。', diagnosis)
  }
  const r = result.structured_output
  const bad = checkReview(r)
  if (bad) return fail('format', bad, diagnosis)

  const ev = (eventSha || '').trim()
  const live = (liveSha || '').trim()
  if (!SHA.test(ev)) return fail('sha-input', '沒有取得這次事件的 head SHA，無法確認結論針對哪個提交。', diagnosis)
  if (!SHA.test(live)) return fail('sha-input', '沒有從 API 取得 PR 目前的 head SHA，無法確認結論針對哪個提交。', diagnosis)
  if (r.head_sha !== ev) return fail('sha-mismatch', `結論針對的是 ${r.head_sha}，不是這個 check 所屬的 ${ev}。`, diagnosis)
  if (live !== ev) return fail('sha-mismatch', `PR 的 head 已經換成 ${live}，這次結論針對的 ${ev} 已過時；新提交會另跑一次審查。`, diagnosis)

  const counts = `必須處理 ${r.blocking.length} 條、建議 ${r.suggestion_count} 條（${ev}）；${WHERE[state]}`
  if (r.blocking.length > 0) return fail('blocking', `審查未通過：${counts}`, diagnosis)
  const warning = state === 'present' ? null : state === 'absent' ? '審查通過，但這次審查沒有留下留言。' : '審查通過，但無法確認這次審查有沒有留下留言。'
  return { ok: true, code: 'pass', message: `審查通過：${counts}`, warning, diagnosis }
}

function format(d) {
  return Object.entries(d)
    .map(([k, v]) => `${k}=${v}`)
    .join(' ')
}

function main(env = process.env, out = console) {
  const file = env.RUNNER_TEMP ? path.join(env.RUNNER_TEMP, FILE_NAME) : null
  const result = decide({
    outcome: env.ACTION_OUTCOME,
    conclusion: env.REVIEW_CONCLUSION,
    sessionId: env.REVIEW_SESSION_ID,
    eventSha: env.EVENT_HEAD_SHA,
    liveSha: env.LIVE_HEAD_SHA,
    comment: env.REVIEW_COMMENT,
    readFile: () => {
      if (!file) return null
      try {
        return fs.readFileSync(file, 'utf8')
      } catch {
        return null
      }
    },
  })
  out.log(`診斷：${format(result.diagnosis)}`)
  if (result.ok) {
    if (result.warning) out.log(`::warning title=review no-comment::${result.warning}`)
    out.log(result.message)
    return 0
  }
  out.log(`::error title=review ${result.code}::${result.message}`)
  return 1
}

if (require.main === module) {
  process.exitCode = main()
}

module.exports = { decide, diagnose, category, main }
