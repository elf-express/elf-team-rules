#!/usr/bin/env node
// Turns the Claude review's structured result into the colour of the `review` check
// (elf-cicd-review rule 18). The workflow MUST run this file from the PR's base commit,
// never from the PR: a PR that could edit this file could pass its own gate.
//
// Inputs (environment variables, set by the workflow step):
//   REVIEW_CONCLUSION  claude-code-action output `conclusion` ('success' / 'failure', empty when the action skipped itself)
//   REVIEW_JSON        claude-code-action output `structured_output` (set only when --json-schema is in claude_args)
//   EVENT_HEAD_SHA     github.event.pull_request.head.sha, the commit this check run belongs to
//   LIVE_HEAD_SHA      the PR's head commit read from the API right before this step
//
// It prints only its own fixed messages and counts, never a finding's text: the findings are
// model output (shaped by the PR it read), a public log is readable by anyone, and a line
// starting with `::` would be taken as a workflow command. The findings are in the PR comment.
'use strict'

const SHA = /^[0-9a-f]{40}$/
const KEYS = ['head_sha', 'verdict', 'blocking', 'suggestion_count']
const FINDING_KEYS = ['title', 'path']

function fail(code, message) {
  return { ok: false, code, message }
}

function decide({ conclusion, output, eventSha, liveSha }) {
  const c = (conclusion || '').trim()
  const o = (output || '').trim()

  if (!c && !o) {
    return fail(
      'skipped',
      '審查沒有執行：claude-code-action 沒有回報 conclusion，也沒有結論。' +
        'PR 改到 .github/workflows/claude-review.yml 時 action 會因 workflow validation 跳過自己；這種 PR 要由人審查（elf-cicd-review 規則 18）。',
    )
  }
  if (c !== 'success') {
    return fail('not-success', `審查沒有成功完成：conclusion 是「${c || '（空）'}」，不是 success。`)
  }
  if (!o) {
    return fail('no-output', '審查跑完了，但沒有產出結構化結論（structured_output 為空）。檢查 claude_args 是否帶 --json-schema。')
  }

  let r
  try {
    r = JSON.parse(o)
  } catch {
    return fail('format', '結論不是合法的 JSON。')
  }
  if (r === null || typeof r !== 'object' || Array.isArray(r)) {
    return fail('format', '結論必須是 JSON 物件。')
  }
  const extra = Object.keys(r).filter((k) => !KEYS.includes(k))
  const missing = KEYS.filter((k) => !(k in r))
  if (missing.length) return fail('format', `結論缺少欄位：${missing.join(', ')}。`)
  if (extra.length) return fail('format', `結論有不認得的欄位：${extra.length} 個。`)
  if (typeof r.head_sha !== 'string' || !SHA.test(r.head_sha)) {
    return fail('format', '結論的 head_sha 不是 40 碼小寫 commit SHA。')
  }
  if (r.verdict !== 'pass' && r.verdict !== 'changes_requested') {
    return fail('format', '結論的 verdict 只能是 pass 或 changes_requested。')
  }
  if (!Array.isArray(r.blocking)) return fail('format', '結論的 blocking 必須是陣列。')
  for (const f of r.blocking) {
    if (f === null || typeof f !== 'object' || Array.isArray(f)) {
      return fail('format', 'blocking 的每一項都必須是物件。')
    }
    if (Object.keys(f).some((k) => !FINDING_KEYS.includes(k))) {
      return fail('format', 'blocking 的項目只能有 title 與 path。')
    }
    if (typeof f.title !== 'string' || !f.title.trim()) {
      return fail('format', 'blocking 的每一項都要有非空的 title。')
    }
    if ('path' in f && typeof f.path !== 'string') {
      return fail('format', 'blocking 項目的 path 必須是字串。')
    }
  }
  if (!Number.isInteger(r.suggestion_count) || r.suggestion_count < 0) {
    return fail('format', '結論的 suggestion_count 必須是 0 以上的整數。')
  }
  if ((r.verdict === 'changes_requested') !== r.blocking.length > 0) {
    return fail('format', 'verdict 與 blocking 不一致：有必須處理的問題時 verdict 必須是 changes_requested，沒有時必須是 pass。')
  }

  const ev = (eventSha || '').trim()
  const live = (liveSha || '').trim()
  if (!SHA.test(ev)) return fail('sha-input', '沒有取得這次事件的 head SHA，無法確認結論針對哪個提交。')
  if (!SHA.test(live)) return fail('sha-input', '沒有從 API 取得 PR 目前的 head SHA，無法確認結論針對哪個提交。')
  if (r.head_sha !== ev) {
    return fail('sha-mismatch', `結論針對的是 ${r.head_sha}，不是這個 check 所屬的 ${ev}。`)
  }
  if (live !== ev) {
    return fail('sha-mismatch', `PR 的 head 已經換成 ${live}，這次結論針對的 ${ev} 已過時；新提交會另跑一次審查。`)
  }

  const counts = `必須處理 ${r.blocking.length} 條、建議 ${r.suggestion_count} 條（${ev}）；內容見 PR 留言。`
  if (r.blocking.length > 0) return fail('blocking', `審查未通過：${counts}`)
  return { ok: true, code: 'pass', message: `審查通過：${counts}` }
}

function main(env = process.env, out = console) {
  const result = decide({
    conclusion: env.REVIEW_CONCLUSION,
    output: env.REVIEW_JSON,
    eventSha: env.EVENT_HEAD_SHA,
    liveSha: env.LIVE_HEAD_SHA,
  })
  if (result.ok) {
    out.log(result.message)
    return 0
  }
  out.log(`::error title=review ${result.code}::${result.message}`)
  return 1
}

if (require.main === module) {
  process.exitCode = main()
}

module.exports = { decide, main }
