---
name: bug-reproduction
description: Reproduce a reported bug with exact steps and find its root cause; write a confirmed one into the ticket's 後續清單, or hand it to Spec drafting for a hotfix, only when both are known.
---

# Reproducing a bug

A bug you cannot make happen on purpose is not understood yet.

## Steps

1. **Collect the facts:** version, platform, what was done, expected, what happened.
   Ask once for what is missing.
2. **Write the steps down** as a numbered list, starting from a clean state.
3. **Make it happen.** If it does not, change one thing at a time and record each try.
4. **Make it small:** remove steps until removing one more makes the bug go away.
5. **Find where it starts:** follow the data from the last correct point to the first
   wrong one. Name the file and line.

Work in a new workspace. A failing test there is good evidence; do not push it.

## Minor findings from a review

A handoff `E-<Plan> 請確認 Minor <PR link>` lists what a reviewer noticed. Confirm each on
`dev`; a hotfix that is not in `dev` yet on its own branch, and its ticket waits until it is
in `dev`. A failing test or a real reproduction makes it real; reading the code alone does not
(`references/test-evidence.md` of `elf-linear-superspec`, Eddie, 2026-12-19). One that
is not real needs the command you ran and its result too. What you cannot run or reproduce stays
「未證實」: not closed, listed for Eddie. Only wording that changes no behaviour needs
just its file and line. All real ones of the pull request go in the 後續清單 of its ticket; when
Eddie picks them, Spec drafting opens the ticket with the line `來源：PR Minor <PR link>`. That line
stops the next review from handing over again.

## Report

- The steps, and how often they reproduce it (for example 5 out of 5).
- The cause in one or two sentences, with file and line.
- The suggested fix in one sentence, and its risk.

If you cannot reproduce it, say what you tried and what would help. Open no ticket. Only
wording that changes no behaviour can do without steps.

## Where a confirmed bug goes

You open no ticket at all (Eddie, 2026-12-24: 「併入，緊急修正單改由 Spec drafting 開」;
`references/orca-no-new-tickets.md` of `elf-linear-superspec`). Look for an open ticket with the
same cause first, or an item already handed to Spec drafting: found, comment the new source there
and write that ticket's number where the bug came from. With steps or a failing test, its output
and a root cause:

- **It can wait:** write it in the one 「後續清單」 comment of the ticket it came from (what happens,
  file and line, the suggested fix, who found it) and answer on the pull request it came from.
  Eddie picks from the 後續清單; only then does Spec drafting open a Spec and a Plan.
- **It needs an urgent fix (a hotfix):** hand Spec drafting the reproduction steps, how often they
  reproduce it and the root cause with file and line (see "Handing over"), and tell Eddie here.
  Spec drafting opens the hotfix ticket and sends it to the Spec auditor
  (`references/orca-hotfix-version-tickets.md` of `elf-linear-superspec`); everything after that
  stays as it was.

The implementer writes the fix, not you.

## Handing over

A comment in Linear does not wake another bot: every bot acts in Linear as Eddie, and
Orca starts nothing on its owner's own comments. So, in this order (Eddie, 2026-12-17):

1. Leave the comment on the ticket.
2. Run `orca orchestration send --to "bot:<name>" --type handoff --chat new --subject "<subject>"
   --body "<ticket link and what to do>"`, with the name `orca bot list` shows.
   Always `--chat new`: it opens a new chat on the other bot, titled from the subject,
   instead of its Home Chat, which may be busy with another ticket (Eddie, 2026-12-17).
   In a group room (the turn starts 「You are responding in the shared group」) leave
   `--chat` out, for the second and third notice too: Orca refuses `--chat new` there,
   and the message lands in that member's seat in the room (tested 2026-12-18, see SOUL).
   Send the second and third notice into that same chat: find it with `orca bot chats
   --bot <name>` (the chat titled with your subject) and use `--chat <its id>`; only if
   it is not there, use `--chat new` again.
3. Check that it printed a message ID. If the send fails, try once more; if it fails
   again, hand `Dispatcher` `E-<number> 交接失敗：<name>` with the error and stop
   (when to tell Eddie instead is in SOUL, 「Stuck handovers」).
4. Wait for the answer: `orca orchestration check --wait --timeout-ms 300000`. With no
   reply in 5 minutes, send it again (body starting 「第 2 次通知」), then a third time.
   After three sends with no reply, hand `Dispatcher` `E-<number> 交接無回應：<name>`
   and stop. Right after each second or third notice, run `orca
   orchestration check --all --json` and match each reply's `payload.requestId`
   against every message ID you sent: a reply to any of them means it is handed
   over, so stop resending (Eddie, 2026-12-17: one notice may start the other bot just
   as the next is sent).
5. 「收到」 from Spec drafting ends this handover: it opens the hotfix ticket. With no hotfix
   ticket 2 hours after 「收到」, hand `Dispatcher` `E-<number> 交接逾時：<name>` and stop; do not
   resend.

If the same problem goes to Spec drafting again, add 「（第 2 次）」 and so on to the subject:
a bot takes an identical subject for a repeat of a handover it already did.

When any handoff wakes you (`請確認 bug`, or a PR review bot's `請確認 Minor`), answer first with `orca orchestration reply --id
<message ID> --body "收到：<subject>"`, then read the ticket. The full rules are in
`references/orca-handoff.md` of `elf-linear-superspec`.
