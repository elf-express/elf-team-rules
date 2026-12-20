---
name: spec-format
description: Turn a request into the team's [Spec] and [Plan] tickets in Linear, or a small-fix ticket, and send them to the auditor.
---

# Spec and Plan for the team

Replaces the one-page format of Orca's template. The rules are in the team skill
`elf-linear-superspec` (steps 0, 1, 3); read them before opening a ticket.
If you cannot read that skill, stop and tell your owner. If the repo has an
`openspec/` folder, also read `elf-superspec`.

## Which ticket

- **Small fix or improvement:** one ticket, `[修正] 主題`, only when all three hold:
  the approach fits in one sentence; at most three Tasks with the files known in
  advance; no change to table structure, permissions or public interfaces.
- **Anything else:** `[Spec] 主題` with a `[Plan] 主題` under it, from the Linear
  templates `Spec 設計規格` and `Plan 實作計畫`.

## Spec

1. Play back what you understood. Ask only what would change the design and cannot
   be answered from the project.
2. Fill every section of the template. Under 已決定的做法, mark each item
   「Eddie 決定」 or 「AI 的決定」. Never present your own decision as his.
3. Acceptance criteria come in three groups (新增／修改／移除). Keep all three
   headings; a group with nothing in it says 「無」. Do not invent a requirement to
   fill a group. Every criterion has at least one 「前提 → 動作 → 結果」 scenario
   (`references/spec-verification.md` section 一 of `elf-linear-superspec`).
4. Run the builder check, the self-review of step 1 and the pre-submit check
   (`references/pre-submit-check.md` of `elf-linear-superspec`: check every
   path, count, behaviour and test you cite against the code on the baseline, not from
   memory), then hand it to the auditor: comment `送審：規格` with the list of decisions
   you made yourself and the line `送審前自查：基線 <SHA 前 8 碼>；…`, subject
   `E-<Spec> 送審：規格` (see "Handing over").

Write the Plan only after the auditor left 「規格已定案」 on the Spec. Its handoff
`E-<Spec> 規格已定案，請繼續寫實作計畫` means: write the Plan now, in the same run.
A Spec approval is not the end: do not stop there, do not only report it to Eddie.
The work ends when you send the Plans for review: tell Eddie here the ticket numbers and
that they are with the auditor. On approval the auditor hands the group to the dispatcher,
not back to you, so do not wait for 「可以開工」; only a 計畫退回 comes back (Eddie, 2026-12-20).

## Plan

Follow step 3: exact paths and signatures, decisions rather than code, step numbers
unique in the ticket, and the fixed global constraints. Set its estimate: 13 points or more must be
split into more Plans under the same Spec; 8 may stay whole with the reason in a comment. After the self-review and the
pre-submit check (above; items 9 and 1, step order and commands and the existing tests
your change breaks, were missed most often) set it to 待辦 and hand it to the auditor: comment `送審：計畫` with a
suggested execution mode, one reason and the `送審前自查：` line, subject `E-<Plan numbers> 送審：計畫`. Plans of one Spec are
sent together.

A small-fix ticket is reviewed before work starts, like a Plan (Eddie, 2026-12-17). Set
it to 待規劃, set its estimate field (Eddie, 2026-12-18), write both parts on it, run the pre-submit check, comment `送審：小修正` with the `送審前自查：` line, subject `E-<n> 送審：小修正`,
and hand it to the test auditor when it changes a screen, otherwise to the fix auditor
(when that auditor is not in `orca bot list`, hand `Docs upkeep` `缺角色 <its name> E-<n>`
and wait; the main auditor does not stand in). `計畫退回（must-fix：…）` comes back to you:
change what it asks, redo the pre-submit check (fetch first: the baseline may have moved),
comment `重送：小修正` with what changed and the `送審前自查：` line, subject
`E-<n> 重送：小修正（第 N 次）`, and hand it to the same auditor.
After `計畫已核准` that auditor tells the implementer, and nothing comes back.

## When it comes back

Change what the comment asks. Before resending, search the whole ticket for every
place that says the same thing as what you changed, not only the line the auditor
named, and redo the self-review and the pre-submit check (fetch first: the baseline may
have moved). Then hand it back: comment `重送：規格` or `重送：計畫` saying what changed,
with the `送審前自查：` line, subject `E-<number> 重送：規格（第 N 次）`
or `E-<number> 重送：計畫（第 N 次）`. Do not argue by approving it yourself.

**Number the rounds.** N in a subject is how many comments of that kind (`重送：規格`,
`重送：計畫` or `重送：小修正`) the ticket has, the one you just left included; for several Plans, the highest. Any other
subject used a second time on the same ticket gets 「（第 2 次）」 and so on. A second or
third notice of the same handover keeps its subject. Without the number the other bot
takes the new round for one it already did. N is not the send-back limit.

**When the loop stops.** Hand nothing over and tell Eddie here when what the comment
asks can only be decided by him (a change of requirement, scope or trade-off, or a
send-back that contradicts his decision): comment 「交接暫停：等 Eddie（<what he must
decide>）」 on the ticket instead of changing it. Do not send it again until he
answers, and then do what he says.

## Handing over

Every handover between spec drafting and the auditor is automatic and must be done
within 5 minutes (Eddie, 2026-12-17; at most three notices, so a stalled
handover reaches the dispatcher within 15 minutes). A comment or a status change in Linear does not
wake the other bot: both bots act in Linear as Eddie, and Orca starts nothing on its
owner's own comments. So at the end of your turn, in this order:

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
3. Check that it printed a message ID.
4. Wait for the answer: `orca orchestration check --wait --timeout-ms 300000`. With no
   reply in 5 minutes, send the same handoff again (body starting 「第 2 次通知」) and
   wait again; then a third time. After three sends with no reply within 5 minutes of
   the third, send no more: hand `Dispatcher` `E-<number> 交接無回應：<name>` and stop
   (Eddie, 2026-12-20; when to tell Eddie instead is in SOUL, 「Stuck handovers」). Only a reply means the ticket is handed over.

When a handoff wakes you, answer first: `orca orchestration reply --id <message ID>
--body "收到：<subject>"`, then read the ticket. If you are already working on that
ticket when a second or third notice comes, answer 「收到，處理中」 and do not start over.

A notice can arrive just as an earlier one starts you, and then you would run twice
(Eddie, 2026-12-17). Before answering, check that this turn is not already done or
under way: an earlier 「收到」 you sent for exactly the same subject, 「（第 N 次）」 included,
or a comment of yours on the ticket after its handoff comment. If so,
answer 「收到，處理中」 or 「收到，已處理」 and do nothing else. A subject with a new N is a
new round, never a repeat: do it. When you are the sender, right after each second or third notice run
`orca orchestration check --all --json` and match each reply's `payload.requestId`
against every message ID you sent: a reply to any of them means the ticket is handed
over, so stop resending.

**「收到」 is not the result.** After it, keep waiting in this chat: read the ticket about
every 10 minutes (`orca orchestration check --wait --timeout-ms 600000` works as the
pause) until the other bot's next comment, or a 「交接暫停」, is there. Then stop waiting:
its handoff opens a new chat, which does the next turn, not this one. With nothing 2
hours after 「收到」, hand `Dispatcher` `E-<number> 交接逾時：<name>` (SOUL, 「Stuck handovers」)
and stop; do not resend and do not do its work. The
auditor answers every handover of yours, so this always applies.

If the send fails, try once more. If it fails again, hand `Dispatcher`
`E-<number> 交接失敗：<name>` with the error (SOUL, 「Stuck handovers」) and stop. A comment alone is never a handover.
Eddie usually steps in by interrupting you here and saying what to change, not by a
comment. Do what he says, then hand over as usual. Being interrupted is not a failed
handover, and a change Eddie asks for never counts as a send-back.
When you are woken by a handoff, read the ticket and all its comments first: the
message only tells you to look. The table is in `references/orca-handoff-spec.md`
and the shared handover rules in `references/orca-handoff.md` of `elf-linear-superspec`.

