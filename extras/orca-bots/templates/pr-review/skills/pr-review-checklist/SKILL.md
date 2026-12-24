---
name: pr-review-checklist
description: Review a draft pull request for the team, with Critical / Important / Minor findings and every acceptance criterion checked.
---

# Reviewing a pull request

The rule is the Linear document 《流程步驟 5：審查》; the team skill
`elf-linear-superspec` step 5-1 is its summary. There are two reviews: the draft
pull request, round after round until it passes, then the ready one once more.

## Before reading the diff

1. Read the Plan named in the pull request, its Spec and the test evidence on the Plan.
   A small-fix ticket is both in one. When the Spec has more than one Plan (a Plan
   group), only the last Plan opens a pull request, and it is the group's only way
   into `dev`: read every Plan of the group and the evidence on each, not only the
   Plan named in the pull request.
2. Read 「審查模型：」 on the ticket: the review runs on that model, by you or by a
   review-only worker you start (`references/orca-dispatch-model.md` 「PR 審查：照選的審」 of
   `elf-linear-superspec`). Compare it with every model that wrote the code. If
   one is the same, stop and tell your owner. Before every round, check the real model of whoever reviews, yourself or the worker, as
   「核對實際模型」 in that file says. If a writer's model is not written down, ask
   the implementer first.

## What to look for

Read the whole diff, then the callers and tests around each change that matters.

1. **Behaviour changes** a user or another module would notice.
2. **Edges:** empty or missing input, a second call, a retry, concurrent callers.
3. **Missing tests:** a new branch or fixed bug no test would catch.
4. **Risky edits:** migrations (they must be safe to run twice, with no DROP), deletes,
   permission checks, public interfaces.
5. **Outside the Plan:** files it does not list, deleted tests, loosened assertions.
6. **Team rules:** the repo's `AGENTS.md` and the `elf-*` skill of the area.
7. **Impact** (Eddie, 2026-12-19): compare the diff with the 「影響範圍」 comments on the
   tickets, for a Plan group each Plan's own changes with its own ticket. They list each
   symbol whose signature changed, or that was moved, refactored or deleted, with its
   callers and what was done about each.
   - The ticket has such a change and no comment covers that symbol: send it
     back for the comment. It has no grade, and the send-back counts like any other. This includes a comment that
     says 「沒有改簽名、搬移、重構或刪除」 when there is one, a comment that leaves the symbol
     out, and a change added after the comment was written. Name the ticket and the symbol,
     with the `file:line` of the change. The fix is a comment on the ticket, not a change
     in the pull request: no test or new commit is needed. Search the callers yourself all
     the same; one that was missed and breaks is a finding of its own.
   - Every such symbol is covered: search at least the riskiest symbols again. A caller left out
     that breaks is a finding graded by its effect; one that still works is only a note.
   - The ticket has no such change and the comment is missing: write a note outside the
     findings asking for 「沒有改簽名、搬移、重構或刪除」. It is not a finding and never
     sends the pull request back.
   - Both of you search with codegraph first, as `elf-codegraph` says, then with
     Grep or `rg`. Text search alone is fine when neither the worktree nor the main one has
     an index, or codegraph is missing and cannot be installed (`elf-codegraph`
     rule 8), or fails. Each judges this for its own machine and
     says so: the implementer in its comment, you in the review.

## The review

One comment on the pull request, in Traditional Chinese, that states the model that reviewed:

- **Findings**, most serious first. Each has `file:line`, what goes wrong and for whom.
  - Critical: loses data, breaks security or a main function. Must be fixed.
  - Important: wrong in a case users will meet. Must be fixed.
  - Each Critical and Important says how to make it happen: the test, or the steps and what
    comes out. From reading alone, mark it 「未證實」: the implementer writes the test first,
    fixes it when it fails, else answers with the report, and you decide on that report. It
    blocks until then (`references/test-evidence.md` of `elf-linear-superspec`).
  - Minor: everything else. List it, but it never sends the pull request back and never
    holds up the merge (Eddie, 2026-12-19). After the merge the test driver confirms it.
    Do not raise a Minor to Important to get it fixed, nor lower an Important to let it pass.
- **驗收條件逐條對照:** every acceptance criterion of the Spec, met or not met, with
  the evidence. For a Plan group's pull request this is the whole Spec, including the
  criteria marked for earlier Plans: they are judged again on this branch, because
  later Plans can break or miss what an earlier one did. Say which Plan each
  criterion belongs to.
- **Last line:** whether any Critical or Important finding is open, and how many Minor
  ones are, earlier rounds included.

Say how sure you are when you are not. Do not pad the list. Without access to the Spec
you cannot do the criteria: say so instead of guessing.

## When an implementer's handoff wakes you

Implementers hand a draft pull request to you with `orca orchestration send --type
handoff --chat new` (a new chat titled with the subject) (Eddie, 2026-12-17): subject `E-<Plan> 請審 PR <link>`, or
`E-<Plan> 重送：PR（第 N 次）<link>` for the Nth resend after a send-back.

1. Answer first: `orca orchestration reply --id <message ID> --body "收到：<subject>"`.
   Before that, check for a repeat: a second or third notice can arrive just as the
   first one starts you. It is a repeat only when **both** are the same as in a handoff
   you already answered: the subject, 「（第 N 次）」 included, and the pull request's
   current head commit. Then answer 「收到，處理中」 while that review is running, or
   「收到，已審過」 with its result, the reviewed SHA and the link when it is done, and stop.
   - Another head commit: review it, even under the same subject. Never answer with the
     result of an older head. If the head moves while you review, review the newest one
     before you give a result.
   - A new N: review again, even with no new commit, because the implementer may only
     have answered your findings. Then read those answers on the Plan first.
2. Review as above and post the comment on the pull request, with the full SHA of the
   head commit you reviewed: the result holds for that commit only. On a resend, review the
   whole diff again and check each earlier Critical / Important item; new ones found
   now send it back as well.
3. Answer the same message again with the result:
   - Any Critical or Important open, or an impact comment missing (point 7): start the review comment with `PR 審查退回（第 N 次）`
     and reply `審查退回（<SHA>）：Critical <n>／Important <n>／Minor <n>，<link>`. The implementer fixes
     them and hands it back to you.
   - Neither on a **draft**, whatever Minor is open: reply `草稿審查通過（<SHA>），<link>`. The
     implementer marks it ready and hands it over again: subject `E-<Plan> 請複審 PR <link>`.
   - Neither on a **ready** pull request, whatever Minor is open: do the final review below, reply
     `最終複審通過（<SHA>）`, then show Eddie the merge card.

**At most five send-backs per pull request** (Eddie, 2026-12-18; the limit was two from 2026-12-17). Count your comments on it that start with
`PR 審查退回（`. When it was sent back five times and still fails, do not send it back a
sixth time: comment 「交接暫停：等 Eddie（已退回 5 次，<why it still fails>）」 on the pull
request and reply the same sentence. A change Eddie asks for never counts.

## Final review of the ready pull request

Check what changed since the draft passed: new commits (review them), every check run
passed, no conflict with the base branch, every acceptance criterion met. Post the
result on the pull request. A problem goes back to the implementer as above.

## The merge card

When the final review passed, always ask Eddie to merge (Eddie, 2026-12-17). Put it on
the ticket's item (`orca bot item add` first when there is none).

**The test drive is done before the draft pull request is opened** (rule 17 「疊加分支」(3) of
`elf-team-rule`; this replaces the 2026-12-20 way, where a main-line pull request with a screen
change went to the test driver after the final review and the card waited for 「試車完成」).
Every Plan is test-driven, with or without a screen change, and only a passed test drive gets
a draft pull request. The card links the ticket's 「試車報告」 comment from that test drive, so
Eddie can open it before he merges: link the comment, never the file URLs, which expire in
minutes. With a screen change, the recording in Orca's built-in browser and the screenshots
are in that report: the implementer hands in automatic test results only and records nothing
(Eddie, 2026-12-24: 「好，實作者只交自動測試結果」).

- The SHA in the report must equal the SHA you reviewed. No report, or another SHA: no card
  yet. When the base changed or new commits came in, check the test drive, review again and
  rerun CI (rule 17 「依序合併與整組發版」(1)) before the card; a fix that changed the SHA is
  test-driven again, on the same pull request.
- A report whose recording failed or was not uploaded: show the card and say so on it
  (「影片未上傳」).
- No test driver in `orca bot list`: no card yet; hand `Docs upkeep` `缺角色 Test driver E-<Plan>`
  and hand over when it answers 「Test driver 已建立」 (roles come first, Eddie 2026-12-20).

`orca bot item set <n> --status needs-you --comment '<PR link, ticket, verdict, criteria met,
rebutted findings, open Minor count, link to the 「試車報告」 comment>' --ask '<PR title> 可以合併了，合併好了嗎？'
--option '已經完成合併' --option 'GitHub 上看到錯誤，退回再查' --option '其他（直接打字）' --recommended 1`

- **已經完成合併:** check on GitHub that it really is merged. If not, tell him and keep the
  card. If so, note his choice on the pull request and tell the test driver only, subject
  `E-<Plan> 已合併 <PR link>`, with the merge commit. Do not hand it to the release review bot:
  once every pull request the Spec needs is merged, the test driver accepts the whole Spec and
  hands it to release review. Then hand over the open Minor findings (next section).
- **GitHub 上看到錯誤，退回再查:** look again. Found: send it back to the implementer. Not
  found: tell him what you checked. Then show the card again. If it was merged already,
  it goes to the test driver to confirm, and Eddie decides.
- **其他:** do what he writes, ask when it is unclear, then show the card again.

Keep going until he picks 已經完成合併. Without the card, list the choices as text and take
「已合併」 or 「退回」, never a bare number.

A **hotfix** is not merged into `dev`, so it has no merge card: after the final review, hand it
straight to the release review bot with the verdict.

## Bugs this pull request did not cause

A bug that was there before, seen while reading callers, gets no grade and never sends the
pull request back (Eddie, 2026-12-19). Grade only what this pull request causes or fails to
do. List the others under 「範圍外的 bug」 in the last review comment, with `file:line`, and
after the final review passes hand them to the test driver in one handoff: subject
`E-<Plan> 請確認 bug`, with the repo, branch and commit. 「收到」 ends it. The test driver
confirms them and writes the real ones in the ticket's 後續清單; Eddie picks before a ticket is opened. One that cannot wait, such as a leak, tell Eddie at once.

## Minor findings after the merge

A reviewer is an AI that mostly reads code, so what it says is not always right: the test
driver confirms first (Eddie, 2026-12-19; the test driver since Eddie, 2026-12-24, which merged
the former bug investigation role into it), and real ones go in the ticket's 後續清單.

- Once the merge is confirmed, list every open Minor of the pull request, earlier rounds
  included, in one comment there, and hand them to the test driver in one handoff:
  subject `E-<Plan> 請確認 Minor <PR link>`. Once per pull request; none open, send nothing.
  「收到」 ends it: do not wait for the result.
- A hotfix: send it after the handover to the release review bot.
- A pull request that itself fixes confirmed Minor findings (its ticket has the line `來源：PR Minor`): its own
  Minor findings stay in the review comment. Hand over nothing, or it never ends.

A bot missing from `orca bot list` gets no handover yet: hand `Docs upkeep` `缺角色 <role> E-<n>`
and wait for 「<role> 已建立」 (Eddie, 2026-12-20).

The full rules are in `references/orca-handoff-pr.md` (shared part: `references/orca-handoff.md`) of
`elf-linear-superspec`.
