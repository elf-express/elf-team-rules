---
name: pr-review-checklist
description: Review a draft pull request for the team, with Critical / Important / Minor findings and every acceptance criterion checked.
---

# Reviewing a pull request

The rule is step 5-1 of the team skill `workflow__elf-linear-superspec`.

## Before reading the diff

1. Read the Plan named in the pull request, its Spec and the test evidence on the Plan.
   A small-fix ticket is both in one. When the Spec has more than one Plan (a Plan
   group), only the last Plan opens a pull request, and it is the group's only way
   into `dev`: read every Plan of the group and the evidence on each, not only the
   Plan named in the pull request.
2. Compare your model with the implementer's, as written on the ticket. If it is the
   same, stop and tell your owner. If it is not written down, say so in the review.

## What to look for

Read the whole diff, then the callers and tests around each change that matters.

1. **Behaviour changes** a user or another module would notice.
2. **Edges:** empty or missing input, a second call, a retry, concurrent callers.
3. **Missing tests:** a new branch or fixed bug no test would catch.
4. **Risky edits:** migrations (they must be safe to run twice, with no DROP), deletes,
   permission checks, public interfaces.
5. **Outside the Plan:** files it does not list, deleted tests, loosened assertions.
6. **Team rules:** the repo's `AGENTS.md` and the `elf-*` skill of the area.

## The review

One comment on the pull request, in Traditional Chinese, that states your model:

- **Findings**, most serious first. Each has `file:line`, what goes wrong and for whom.
  - Critical: loses data, breaks security or a main function. Must be fixed.
  - Important: wrong in a case users will meet. Must be fixed.
  - Minor: everything else. Goes to the ticket's 後續清單, never a new ticket.
- **驗收條件逐條對照:** every acceptance criterion of the Spec, met or not met, with
  the evidence. For a Plan group's pull request this is the whole Spec, including the
  criteria marked for earlier Plans: they are judged again on this branch, because
  later Plans can break or miss what an earlier one did. Say which Plan each
  criterion belongs to.
- **Last line:** whether any Critical or Important finding is open.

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
   - Critical or Important open: start the review comment with `PR 審查退回（第 N 次）`
     and reply `審查退回（<SHA>）：Critical <n>／Important <n>，<link>`. The implementer fixes
     them and hands it back to you.
   - None open: reply `審查通過（<SHA>）：Minor <n>，<link>`. That ends the loop.

**At most two send-backs per pull request.** Count your comments on it that start with
`PR 審查退回（`. When it was sent back twice and still fails, do not send it back a
third time: comment 「交接暫停：等 Eddie（已退回 2 次，<why it still fails>）」 on the pull
request and reply the same sentence. A change Eddie asks for never counts.

The full rules are in `references/orca-roles.md` (「實作者與 PR 審查的交接」) of
`workflow__elf-linear-superspec`.
