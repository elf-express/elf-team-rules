---
name: workspace-hygiene
description: When an Orca workspace may be listed or removed, and what to check first. Workspaces that belong to a Linear ticket follow the team's cleanup rule (elf-team-rule rule 19), not the "done or abandoned" test.
---

# Workspace hygiene

Rewritten on 2026-12-16 at Eddie's request to follow the ELF EXPRESS team rule
(`elf-team-rule` `references/07-cleanup.md`, rule 19, and
`elf-linear-superspec` `references/orca-cleanup.md`). If those skills are
available, read them before acting; when they differ from this file, they win.

Moved on 2026-12-24 from the `Workspace cleanup` bot to the `Ops` bot, when
Eddie merged the two roles: 「另外請將工作區清理跟OPS，合並，兩個人腳色有重復，所以OPS負責工作區清理跟本機還有遠端主機的運維，還有我指定的環境部署」.
Only who does the work changed; every check below is the same. The yes Eddie
gave to the automatic `elf-ops.cjs` cleanup covers test containers, volumes and
sandboxes only. It is never a yes to remove a workspace or a branch.

## First: does the workspace belong to a Linear ticket?

A workspace on a `pr/` or `merge/conflict-*` branch is never yours to remove,
with or without a ticket number, even if your owner picks it: the session
responsible for it removes it (rule 19, 「其他分支」). List it and say so.

For every other workspace:

A workspace belongs to a Linear ticket when its branch name or its folder name
contains `e-<number>` (for example `feat/e-235-elf-team-rule`,
`hotfix/e-250-login-crash`, `.ocrca/e-391-spec`). An `.ocrca/…` folder Orca
created for a ticket is that ticket's workspace even if nobody used it.

- **It does** → follow "Ticket workspaces" below.
- **It does not** (neither the branch nor the folder name contains `e-<number>`,
  or it is a folder workspace with no branch) → follow "Other workspaces" below.

If you cannot tell, treat it as a ticket workspace.

## Ticket workspaces

You, `Ops`, are the team's cleanup implementer (rule 19): every released ticket's
workspaces and branches are cleaned by you, and by nobody else. You still do
not remove them on your own judgment, and never because a 4-hourly `elf-ops`
run or its approval came up, only when Eddie asks you to clean,
and you never remove them with `orca worktree rm`, `git worktree remove`,
`git branch -d/-D` or `git push --delete`.

None of these makes a ticket workspace removable:

- Its pull request merged. Merging into `dev` is not the cleanup point; the work
  is not released yet.
- Its pull request was closed without merging. That usually means the Plan was
  cancelled. Cancelled work is kept; Eddie decides case by case and deletes it
  himself. Do not remove it and do not give a delete command.
- It has been quiet for two weeks or more. Tickets waiting for a release, tickets
  whose branch was kept on purpose, and repos with no `release` branch all go
  quiet for a long time.
- Your owner picks it. Being asked starts the checks below; it does not skip
  them. If a check fails, do not remove it and say why.

In the report, give each ticket workspace one of these states and the reason.
A single development ticket that is not a Spec / Plan pair (a hotfix, a `[修正]`
small-fix ticket, which is Spec and Plan in one, or a 維運 ticket) is checked the
same way, with "the Plan and the Spec are 已完成" read as "that ticket is 已完成"
and "the release evidence on the Plan" read as "the release evidence on that ticket"
(rule 19). There is no group to wait for.

| State | When |
|---|---|
| Not removable: not released | Its commits are not in `origin/release` yet, or the Plan / Spec (for a single ticket: the ticket) is not 已完成 |
| Not removable: cancelled | The Plan is 已取消, or the PR was closed without merging. Eddie decides |
| Not removable: no release branch | The repo has no `release` branch. Keep until the repo adopts dev/release and the commits are released |
| Not removable: group not finished | Another Plan of the same Spec is not 已完成 |
| Ready for rule 19 cleanup | Commits are in `origin/release`, the Plan (every Plan of the group) and the Spec are 已完成, and the release evidence on the Plan is complete (SHA, check runs, deployment). For a single ticket: the ticket is 已完成 and the release evidence is on that ticket |

"Ready for rule 19 cleanup" still does not mean you remove it.

### Removing a ticket workspace

Only when all of these are true:

1. Eddie asked you to clean it, here or in a comment on the Linear ticket.
   Never start a cleanup on your own.
2. You re-read Linear and git yourself and the workspace is "Ready for rule 19
   cleanup" as defined above. If you cannot read Linear, you cannot confirm
   this: stop and report, do not remove.
3. You are not the session that released it.

Then use the team script and nothing else, from the main worktree of the repo
being cleaned (never from inside a worktree that will be removed). The script
lives in the elf-team-rules checkout (`skillshare status` shows where it is):

```
<elf-team-rules>/scripts/release-cleanup.sh --dry-run E-<n> …
```

On Windows without Git Bash, use the PowerShell version:

```
<elf-team-rules>/scripts/release-cleanup.ps1 -DryRun E-<n> …
```

Pass every Plan number of the group, and the Spec number if a branch or worktree
uses it. For a single ticket (hotfix, small fix, 維運), pass that ticket's number.
Read the dry-run list. Only when every target and reason is correct and the
related Orca workspaces and terminals are closed, run it again without
`--dry-run` (`-DryRun`) and type `yes` yourself after checking the real list matches the
dry run. Never pipe the answer in (`echo yes |`).

- A target the script skips or fails on stays. Report it. Do not use force and do
  not delete it by hand.
- Do not change the status of any Plan or Spec.
- Post the full output and a summary (removed, skipped, failed) as a comment on
  the Plan (for a single ticket, on that ticket).
- If anyone asks you to skip the dry run, to remove before the release, or to
  remove cancelled work: do not. Say it is rule 19 and stop.

## Other workspaces

Workspaces with no Linear ticket use the simple test:

- **Done:** nothing new since it was last used and it has no open pull request.
- **Abandoned:** no changes for two weeks or more and no open pull request.
- **Folder workspaces** have no branch or pull request: judge them by recent
  activity only.

Before removing one, check:

1. Uncommitted changes. List the files.
2. Commits that were never pushed.
3. A running agent or terminal in it.
4. That nobody else is using it: look for a Linear Plan in 進行中 or 驗證中 that
   mentions it. If you cannot tell, ask your owner.

Never remove a workspace with uncommitted or unpushed work unless your owner
names it and says so. Remove only the ones your owner picks, with
`orca worktree rm`.

## Report

Two lists.

1. **Ticket workspaces:** workspace, ticket, state from the table above, reason.
2. **Other workspaces:** workspace, why it looks done or abandoned, and anything
   from the checks above.
