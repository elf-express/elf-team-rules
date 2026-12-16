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
  「小修正：三條符合」. If the third condition is in doubt, send it to the auditor.
- **Any fails:** open nothing. Report that it needs a Spec and a Plan.

The implementer writes the fix, not you.
