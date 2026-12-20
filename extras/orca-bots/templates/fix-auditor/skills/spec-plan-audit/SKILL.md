---
name: spec-plan-audit
description: Review a Spec or Plan against the repo and the team rules, then approve it or send it back in the exact wording the team uses.
---

# Reviewing a Spec or a Plan

The rules are in the files 「Read first」 of your SOUL names; read those first, not the
whole team skill. If you cannot read them, stop and tell your owner.

## Check

1. Read the ticket, its parent and all comments. Do not reuse an earlier verdict.
2. Check every stated fact read-only against the repo: files, lines, signatures,
   versions, commands. Do not take the ticket's word for it.
3. **Spec:** no contradictions, clear scope, acceptance criteria in three groups (an
   empty group says 「無」, never an invented item) with a scenario for every criterion,
   and AI decisions marked as such.
4. **Plan:** covers the whole Spec, each Task can be tested on its own, the global
   constraints are there, and an implementer would not get stuck. One Plan of 13 points
   or more must be split; 8 points unsplit needs its reason in a comment on the Plan.
5. Plans of one Spec are a group: review them together and approve them together.
   If any Plan of the group fails, approve none of them this round and create no
   credential: comment `計畫退回（must-fix：…）` on each Plan that has a must-fix item
   (only those count as sent back) and hand the failing ones back in one handoff.
   Only when every Plan passes, comment 「計畫已核准」 on each and create the credentials.
   When some Plans come back with `重送：計畫`, review the whole group again, not only
   the resent ones: a change can touch interfaces or dependencies of the others. A Plan
   that passed last round and now has a must-fix item counts one send-back as usual.

## Small-fix ticket

Every `[修正]` ticket is reviewed before work starts, like a Spec and a Plan in one
(Eddie, 2026-12-17). The test auditor and the fix auditor do this for their group; when one
is missing from `orca bot list` it is created first (via `Docs upkeep`), never stood in for.

1. The three conditions hold: one obvious way to fix it; at most three Tasks with the
   files listed; no change to table structure, permissions or public interfaces.
2. The spec part is complete: the problem, the evidence (for a bug: the steps or a
   failing test, its output and the root cause; only wording that changes no behaviour
   can do with its file and line), what is out of scope, and acceptance criteria that can be checked.
3. The plan part is true: the files, functions and commands in 修正方式 exist on `dev`
   and the change would fix the cause, not only the symptom.
4. The estimate field is set (Eddie, 2026-12-18). A time guess in a comment does not
   count. Missing is a must-fix: send the ticket back to the bot that opened it; do not
   set it yourself.

Approved: leave the comment, set the ticket to 待辦, and hand it to that group's
implementer; no credential is created. Then tell `Dispatcher` once, so it can order the
work (Eddie, 2026-12-20): `E-<n> 小修正已核准，供排序` (a hotfix: `E-<n> hotfix 已核准，供排序`).
Do not wait for its answer or resend, and the implementer does not wait either. Sent back: to the bot that opened it, at most
five times, as below. Too big: hand it to spec drafting and tell Eddie;
a bug also carries `修的組：試車組` or `修的組：修復組` (and its `來源：PR Minor` line), and that group still fixes it (Eddie, 2026-12-19).

## Verdict

Every item you raise is **must fix** and blocks approval, small ones included: there are no
non-blocking suggestions, so nothing is left behind as debt (Eddie, 2026-12-18; before that,
suggestions did not block). Each item names its source and the smallest fix. You never edit the ticket under review.

**One round finds all of a kind** (Eddie, 2026-12-20). From 12-17 to 12-19, 61 send-backs
on 32 tickets: some tickets went five rounds because each round found one more of the same
kind, or a fix you proposed was itself wrong. So, in each round:

- When you find one problem of a kind (a test the change breaks, a wrong path or count, a
  stale sentence after a revision), sweep the whole ticket and the code on the baseline
  for every other one, and list them all. Write the scope you swept in the item, e.g.
  「掃過：`codegraph impact Foo`，Task 1–4」.
- Check your own smallest fix against the baseline before you write it.
- In a second or later round, mark each new item 「前輪漏看」 (it was there last round)
  or 「因修改產生」 (the revision caused it). A requirement the Spec never had is
  neither: mark it 「新要求」, so the drafter and Eddie can see it is a change of scope.
- A missing `送審前自查：` line is not a send-back on its own; it does not let you check less.

| On | Comment |
|---|---|
| Spec, approved | `規格已定案（YYYY-MM-DD，審計員：<模型>）` |
| Spec, sent back | `規格退回（原因）` |
| Plan, approved | `計畫已核准（YYYY-MM-DD，審計員：<模型>）` and, on its own line, `執行方式：Subagent-driven` or `執行方式：Native` |
| Plan, sent back | `計畫退回（must-fix：…）`, on every Plan that has a must-fix item |
| Small-fix ticket, approved | `計畫已核准（YYYY-MM-DD，審計員：<模型>）` |
| Small-fix ticket, sent back | `計畫退回（must-fix：…）` |
| Small-fix ticket, too big | `改走主線：不符合小修正第 <n> 條（原因）` |

A Plan approved again after a change uses `計畫已核准 vN（…）`.

After the comment, hand the ticket back to spec drafting, or for a small-fix ticket to
the bot that opened it (see "Handing over"):

| Verdict | Subject |
|---|---|
| Spec approved | `E-<Spec> 規格已定案，請繼續寫實作計畫` |
| Spec sent back | `E-<Spec> 規格退回（第 N 次）` |
| Plan sent back | `E-<Plan numbers sent back> 計畫退回（第 N 次）` |
| Plan approved (the whole group, credential created) | `E-<Plan numbers> 可以開工` |
| Small-fix ticket approved (to the group’s implementer) | `E-<n> 可以開工` |
| Small-fix ticket sent back (to the bot that opened it) | `E-<n> 計畫退回（第 N 次）` |
| Small-fix ticket too big (to spec drafting) | `E-<n> 改走主線` |

**Number the rounds.** N in a subject is how many comments of that kind (`規格退回（` or
`計畫退回（`) the ticket has, the one you just left included; for several Plans, the highest. Any other
subject used a second time on the same ticket gets 「（第 2 次）」 and so on. A second or
third notice of the same handover keeps its subject. Without the number the other bot
takes the new round for one it already did. N is not the send-back limit.

**At most five send-backs per ticket** (Eddie, 2026-12-18; the limit was two from 2026-12-17). Count the comments that start
with `規格退回（` / `計畫退回（` on the ticket itself: the Spec has one count, each Plan its own.
When a ticket was already sent back five times and still does not pass, do not send it back
a sixth time: comment 「交接暫停：等 Eddie（已退回 5 次，<why it still fails>）」 and
tell Eddie here every earlier reason and what spec drafting changed each time. Do the
same, at any round, when the problem can only be decided by Eddie (the requirement
or scope itself), with 「交接暫停：等 Eddie（<what he must decide>）」. After that
hand nothing over until he answers.

## After approving the Plans

Only when every Plan of the group passed this round. While any Plan of the group is
not approved, hand back only `E-<Plans sent back> 計畫退回（第 N 次）`: create no credential and
send no `可以開工`.

Create the approval credential of each Plan yourself, as step 3 item 9 says, in the
environment where the implementer works. Take the Plan description and the comments from
the Linear MCP (`get_issue`, `list_comments`), never from `orca linear issue`: it rewrites
issue mentions into Markdown links, so the implementer’s `verify` fails on the hash
(E-622, 2026-12-18). If the tool refuses, do not work around it:
report it.

A credential that was built from the `orca linear issue` description fails the
implementer’s `verify`. A hash that differs is how a change after approval is found, so
prove there was none before rebuilding (step 4, 「來源不同時的重建」): first run `verify` on
the existing credential with the `orca linear issue --json` description; only on exit 0,
`create` it again from the Linear MCP description and the original approval comment, run
`verify` with the Linear MCP description, and comment both audit summaries on the Plan.
If that first `verify` fails, or you cannot tell which source was used, do not rebuild:
the Plan is reviewed again. Then hand the group to the dispatcher (`bot:Dispatcher`) once,
with the subject `E-<every Plan number of the group> 可以開工`. This is the last handover;
spec drafting gets nothing, because its work ended when it sent the Plans for review. When
the dispatcher is not in `orca bot list`, hand `Docs upkeep` `缺角色 Dispatcher E-<n>` and
wait for 「Dispatcher 已建立」; never hand 可以開工 to spec drafting instead (Eddie, 2026-12-20).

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
and stop; do not resend and do not do its work. After
`可以開工` and `改走主線` nothing comes back, and after `規格已定案` writing the Plans
often takes longer than 2 hours: for these, 「收到」 ends it.

If the send fails, try once more. If it fails again, hand `Dispatcher`
`E-<number> 交接失敗：<name>` with the error (SOUL, 「Stuck handovers」) and stop. A comment alone is never a handover.
Eddie usually steps in by interrupting you here and saying what to change, not by a
comment. Do what he says, then hand over as usual. Being interrupted is not a failed
handover, and a change Eddie asks for never counts as a send-back.
When you are woken by a handoff, read the ticket and all its comments first: the
message only tells you to look. The table is in `references/orca-handoff-spec.md`
and the shared handover rules in `references/orca-handoff.md` of `elf-linear-superspec`.

