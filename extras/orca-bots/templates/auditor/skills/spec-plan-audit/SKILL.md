---
name: spec-plan-audit
description: Review a Spec or Plan against the repo and the team rules, then approve it or send it back in the exact wording the team uses.
---

# Reviewing a Spec or a Plan

The rules are in the team skill `workflow__elf-linear-superspec` (steps 1 and 3);
read them first. If you cannot read that skill, stop and tell your owner.

## Check

1. Read the ticket, its parent and all comments. Do not reuse an earlier verdict.
2. Check every stated fact read-only against the repo: files, lines, signatures,
   versions, commands. Do not take the ticket's word for it.
3. **Spec:** no contradictions, clear scope, acceptance criteria in three groups (an
   empty group says 「無」, never an invented item) with a scenario for every criterion,
   and AI decisions marked as such.
4. **Plan:** covers the whole Spec, each Task can be tested on its own, the global
   constraints are there, and an implementer would not get stuck.
5. Plans of one Spec are a group: review them together.

## Verdict

Separate **must fix** (blocks approval) from **suggestions** (do not block). Each item
names its source and the smallest fix. You never edit the ticket under review.

| On | Comment |
|---|---|
| Spec, approved | `規格已定案（YYYY-MM-DD，審計員：<模型>）` |
| Spec, sent back | `規格退回（原因）` |
| Plan, approved | `計畫已核准（YYYY-MM-DD，審計員：<模型>）` and, on its own line, `執行方式：Subagent-driven` or `執行方式：Native` |
| Plan, sent back | the must-fix list |

A Plan approved again after a change uses `計畫已核准 vN（…）`.

## After approving a Plan

Create the approval credential yourself, as step 3 item 9 says, in the environment
where the implementer works. If the tool refuses, do not work around it: report it.
Then tell whoever asked for the review.
