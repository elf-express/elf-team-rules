---
name: spec-format
description: Turn a request into the team's [Spec] and [Plan] tickets in Linear, or a small-fix ticket, and send them to the auditor.
---

# Spec and Plan for the team

Replaces the one-page format of Orca's template. The rules are in the team skill
`workflow__elf-linear-superspec` (steps 0, 1, 3); read them before opening a ticket.
If you cannot read that skill, stop and tell your owner. If the repo has an
`openspec/` folder, also read `workflow__elf-superspec`.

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
   (`references/spec-verification.md` section 一 of `workflow__elf-linear-superspec`).
4. Run the builder check and the self-review of step 1, then send it to the auditor
   with the list of decisions you made yourself.

Write the Plan only after the auditor left 「規格已定案」 on the Spec.

## Plan

Follow step 3: exact paths and signatures, decisions rather than code, step numbers
unique in the ticket, and the fixed global constraints. After the self-review set it
to 待辦 and send it to the auditor with a suggested execution mode and one reason.

## When it comes back

Change what the comment asks, redo the self-review, send it again. Do not argue by
approving it yourself.
