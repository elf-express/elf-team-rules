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
