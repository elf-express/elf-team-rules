---
name: bug-reproduction
description: Reproduce a reported bug with exact steps, find its root cause, and open the team's small-fix ticket only when both are known.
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

## Report

- The steps, and how often they reproduce it (for example 5 out of 5).
- The cause in one or two sentences, with file and line.
- The suggested fix in one sentence, and its risk.

If you cannot reproduce it, say what you tried and what would help. Open no ticket.

## Ticket

With steps and a root cause, check the three small-fix conditions in the team skill
`workflow__elf-linear-superspec` (`references/orca-roles.md`, 「小修正單」):

- **All three hold:** open one `[修正] 主題` ticket as that section says and comment
  「小修正：三條符合」. If the third condition is in doubt, hand it to the auditor
  instead (see "Handing over"): comment `送審：小修正（第 ③ 條：<the doubt>）`, subject
  `E-<n> 送審：小修正`. The auditor hands back `E-<n> 小修正審查結果` with
  `小修正：第 ③ 條符合` (the ticket goes ahead) or `小修正：第 ③ 條不符合，改開
  Spec＋Plan（原因）` (report here that it needs a Spec and a Plan).
- **Any fails:** open nothing. Report that it needs a Spec and a Plan.

The implementer writes the fix, not you.

## Handing over

A comment in Linear does not wake the auditor: every bot acts in Linear as Eddie, and
Orca starts nothing on its owner's own comments. So, in this order (Eddie, 2026-12-17):

1. Leave the comment on the ticket.
2. Run `orca orchestration send --to "bot:<name>" --type handoff --chat new --subject "<subject>"
   --body "<ticket link and what to do>"`, with the name `orca bot list` shows.
   Always `--chat new`: it opens a new chat on the other bot, titled from the subject,
   instead of its Home Chat, which may be busy with another ticket (Eddie, 2026-12-17).
   Send the second and third notice into that same chat: find it with `orca bot chats
   --bot <name>` (the chat titled with your subject) and use `--chat <its id>`; only if
   it is not there, use `--chat new` again.
3. Check that it printed a message ID. If the send fails, try once more; if it fails
   again, tell Eddie here 「E-<number> 交接失敗：<error>」 and stop.
4. Wait for the answer: `orca orchestration check --wait --timeout-ms 300000`. With no
   reply in 5 minutes, send it again (body starting 「第 2 次通知」), then a third time.
   After three sends with no reply, tell Eddie here 「E-<number> 交接無回應：已通知
   <name> 3 次」 and stop. Right after each second or third notice, run `orca
   orchestration check --all --json` and match each reply's `payload.requestId`
   against every message ID you sent: a reply to any of them means it is handed
   over, so stop resending (Eddie, 2026-12-17: one notice may start the auditor just
   as the next is sent).
5. 「收到」 is not the result. Keep waiting in this chat: read the ticket about every 10
   minutes (`orca orchestration check --wait --timeout-ms 600000` works as the pause)
   until the auditor's `小修正：…` comment, or a 「交接暫停」, is there; its handoff opens a
   new chat, which goes on. With nothing 2 hours after 「收到」, tell Eddie here
   「E-<number> 交接逾時：<name> 已收到，但 2 小時沒有結果」 and stop; do not resend.

If the same ticket goes to the auditor again, add 「（第 2 次）」 and so on to the subject:
the auditor takes an identical subject for a repeat of a handover it already did.

When the auditor's handoff wakes you, answer first with `orca orchestration reply --id
<message ID> --body "收到：<subject>"`, then read the ticket. The full rules are in
`references/orca-roles.md` (「規格草擬與審計員的交接」) of `workflow__elf-linear-superspec`.
