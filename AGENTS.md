# AGENTS.md

This file guides AI agents (Claude Code, Codex, OpenCode, …) working **in this repository**.
`CLAUDE.md` only imports this file — edit here, never there.

## What this repo is

The **single source of truth for Elf Express team conventions** — skills (rules an AI follows)
and agents (AI helpers that apply those rules) — fanned out by the
[`skillshare`](https://github.com/runkids/skillshare) CLI into every AI tool on each teammate's machine.

- **Team conventions only.** Nothing personal goes in here.
- It is not an application: no build/test pipeline. The "product" is the skill folders and agent files.
- The rules exist to stop AI output from drifting and from **quietly getting simpler** with each pass.
  That is why every 禁止簡化 rule matters more than it looks.
- Human-facing overview, directory tree and install steps: [README.md](README.md). Agents: [agents/README.md](agents/README.md).

## How changes are made here

**This repo does not follow the team workflow it defines** (Eddie, 2026-12-16, "for now"). It is where
the rules are written; changing the rules under the rules being changed makes the process block itself.
Every other repo follows what this repo publishes, except `elf-team-tools`, where the team's rule tooling
lives: since 2026-12-24 (Eddie) the Linear flow documents, this repo and `elf-team-tools` are maintained by
Eddie, Docs upkeep and the Dispatcher, and both repos take the exception below (Linear 《開發流程規範》
「修改本規範」).

- Any session may help Eddie discuss or draft a change, but the formal change is agreed between Eddie and
  Docs upkeep, which makes it (a worker it starts may do the editing) and hands it to the Dispatcher (see
  the next bullet). No Linear `[Spec]` / `[Plan]`, no auditor approval, no approval credential,
  and no required RED / GREEN run or acceptance-criteria comment. Do them only when Eddie asks.
- Who does what (Eddie, 2026-12-24; Linear 《開發流程規範》「修改本規範」, 《隊友規範》 Dispatcher row,
  《分支規範》「發版由誰執行」): Docs upkeep talks the change through with Eddie, hands it to the Dispatcher
  for review, and once the review passes the Dispatcher merges the PR into `dev` and releases it without
  going back to Eddie, then tells him the version, commit and result. The change is not sent to the other
  groups' reviewers (Spec auditor, Test driver, PR review or any other bot). Agreeing the change with Docs
  upkeep is Eddie's authorization: no merge card, no release card, no 「允許發版」. The Dispatcher picks the
  version from the previous one. Change Linear first, then the skills to match it. For this repo the
  Dispatcher stands in for the release auditor (Release review) of elf-team-rule rule 39; this is the only
  exception (this repo and `elf-team-tools` only, the Dispatcher only), and every other repo keeps Release
  review. Neither repo gets a Linear ticket for such a change.
- Do not load [SuperSpec](workflow/elf-superspec/SKILL.md) or
  [elf-linear-superspec](workflow/elf-linear-superspec/SKILL.md) as the process for work in this repo.
  They are the product here: read them as files to edit.
- What still holds, because it protects the content and the branches rather than the process:
  [Tracked content](#tracked-content--do-not-hand-edit), the authoring rules in
  [Writing or editing a team skill](#writing-or-editing-a-team-skill) (never guess, do not simplify existing
  rules, run `validate.sh`), and the fast-forward-only branch chain in [Branch workflow](#branch-workflow).
- Ask Eddie in the same session before each of these, whatever was agreed earlier: force push; deleting a
  remote branch. For any session other than the Dispatcher, also ask before pushing to `dev`, `release` or
  `main`, the release fast-forward and `skillshare sync` to real targets; such sessions work on a branch,
  push that and never merge. The Dispatcher, after its review passes, merges the PR and runs the
  fast-forward of `release` and `main`, the tag, the pushes and `skillshare sync` without asking
  (Eddie, 2026-12-24). The git rules do not loosen: merge into `dev` with a merge commit, fast-forward
  only after every check run passed, use `--ff-only` only, and when a step fails, conflicts or is blocked
  by git-guard or a ruleset, stop and tell Eddie; never bypass a hook or ruleset.
- Other repos only see what is on `release` after `skillshare sync`, so a change merged into `dev` is not
  in effect for them yet.

## Layout (short)

```
<category>/elf-<name>/SKILL.md     team skills (stack, frontend, frontend/design, api, backend,
                                   desktop, cicd, testing, mcp, workflow)
<category>/<name>/                 third-party skills (not elf-*)
tools/                             third-party tooling skills, plus the team skills tools/elf-file-search and tools/elf-codegraph
agents/*.md                        team agents (synced to ~/.claude/agents by `skillshare sync agents`)
skillshare/                        skillshare's built-in skill — tracked (see below)
frontend/design/ui-ux-pro-max/     tracked third-party skill, installed from an upstream subdir
_superpowers/                      tracked repo obra/superpowers (own .git, gitignored)
_openspec/                         tracked repo Fission-AI/OpenSpec (own .git, gitignored)
_vuejs-ai-skills/                  tracked repo vuejs-ai/skills (own .git, gitignored)
scripts/elf-search-guard.*         Claude Code hook: block recursive searches of / or a whole drive (see docs/search-guard.md); frozen copy, the original is in elf-team-tools (see Tools moved to elf-team-tools)
cicd/elf-cicd-docs/                documentation onboarding skill, caller and VitePress template
scripts/docs-publish/              versioned documentation publishing and leak checks
scripts/validate-pins.*            workflow reference validator and tests
scripts/validate-docs-publish.*    docs publishing isolation validator and tests
scripts/validate.sh                run before every commit
scripts/elf-auto-update.cjs        per-machine auto-update: a scheduled job fast-forwards the source clone to the highest v* tag on origin/release (see README 自動更新)
scripts/elf-ops.cjs                checks the machines and removes test containers, volumes and sandboxes of finished tickets, run by the 維運 bot (see extras/orca-bots/README.md); frozen copy, the original is in elf-team-tools (see Tools moved to elf-team-tools)
scripts/release-ff.{sh,ps1}        release: fast-forward dev → release → main (release auditor); frozen copy, the original is in elf-team-tools (see Tools moved to elf-team-tools)
scripts/release-cleanup.{sh,ps1}   post-release cleanup by issue number, run by the cleanup implementer; frozen copy, the original is in elf-team-tools (see Tools moved to elf-team-tools)
scripts/elf-guard.*, elf-approval.cjs, make-hooks-yaml.cjs   superpowers phase Guard hooks and approval-credential builder (see docs/superpowers/guard.md); the elf-search-guard half of make-hooks-yaml.cjs is frozen with that copy
scripts/elf-sessionstart.cjs       Guard SessionStart hook (see docs/superpowers/guard.md)
scripts/elf-guard-muse.*           adapter that runs the same Guard on Muse Code, with its own hooks YAML; installed only where Muse is (see docs/superpowers/guard.md)
scripts/git-guard/                 git hook that blocks pushes to release / main / dev (see its README.md); frozen copy, the original is in elf-team-tools (see Tools moved to elf-team-tools)
orca.yaml                          Orca project defaults: worktree setup script and the per-workspace environment recipes (Vercel Sandbox, SSH host)
scripts/orca-setup.sh              Orca worktree setup: checks tools, writes a per-worktree skillshare config in the git dir, fails when Orca's workspace cleanup is on for the repo, and builds the worktree's CodeGraph index
scripts/orca-cleanup-check.cjs     checks that Orca's automatic workspace cleanup can remove nothing in a repo (elf-team-rule rule 19); frozen copy, the original is in elf-team-tools (see Tools moved to elf-team-tools)
scripts/orca-vm-run.sh             runs one orca-vm lifecycle script for orca.yaml: the elf-team-tools install clone's copy when it is new enough, else the frozen one
scripts/orca-vm/                   lifecycle scripts for those recipes, run by Orca on the user's machine (see its README.md); frozen copy, the original is in elf-team-tools (see Tools moved to elf-team-tools)
docs/                              screenshots and docs/superpowers/ (Guard doc, state files) — not a skill
evals/<flattened-skill-name>/      pressure scenarios and their RED / GREEN records per skill — not a skill (see Evals)
extras/agents-md/AGENTS.md         global rules summary, synced by skillshare extras — not a skill
extras/orca-bots/                  old copy of the Orca plugin with the team's bot templates; the original is in elf-team-tools, do not install from here — not team skills
orca-catalog.json                  Orca plugin catalog for that old copy; do not install from it (each release pins a commit, see 發布新版 in the plugin's README)
```

A folder is a skill only if it contains `SKILL.md`; that is why `docs/`, `scripts/`, `agents/` and `evals/`
need no entry in `.skillignore`. The shared exclusions are `_openspec/test`, which contains upstream OpenSpec test fixtures, `/extras`, because an Orca
bot template holds the bot's own `SKILL.md` files, which must not sync as team skills, and `/_addyosmani-agent-skills`,
which was removed but is still on disk on some machines, and `.orca/`, where Orca puts this repo's worktrees once
the project's worktree location is `.orca/worktrees`: each is a full copy of the tree. Measured 2026-12-20 on
skillshare 0.38.7 with one worktree inside the repo: without the line 126 skills are listed and 113 would sync, and
`skillshare audit` reports findings in the copy; with it the 63 copies are ignored, 50 sync as before, and the audit
no longer names the copy.
Four third-party skills are also excluded, by Eddie's decision on 2026-12-18, to shorten the skill list every conversation
loads: `frontend/react/shadcn` and `frontend/react/vercel-composition-patterns` (React; the team uses Vue),
`tools/find-skills` (it installs skills found online; the team's skills come from this repo) and
`tools/project-planner` (planning goes through the team workflow). Their files stay in the repo;
to bring one back, delete its line in `.skillignore` and sync. Do not do that without Eddie's decision.

### Targets use standard naming

Every target syncs with skillshare's `standard` naming (Eddie, 2026-12-20; set per target with
`skillshare target <name> --target-naming standard`, or 命名 → standard in the skillshare UI): a skill keeps its own
name, whatever folder it sits in. `frontend/elf-vue/` → `~/.claude/skills/elf-vue/`,
`frontend/design/ui-ux-pro-max/` → `ui-ux-pro-max`, `_superpowers/skills/brainstorming/` → `brainstorming`.
Rules, agents and bot templates name skills this way. Under the default `flat` naming the same skills were
`frontend__elf-vue` and `_superpowers__skills__brainstorming`; those names no longer exist on a target, so do not
write them.

What `standard` asks of the source (skillshare 0.38.7 `sync` reference): a skill's `name:` equals its folder
name and uses lowercase letters, digits and single hyphens, no underscores; a skill that breaks this is warned
about and skipped. Two skills with the same name both sync under their full path names (`_team-a__ui`) instead,
so a second skill named like an existing one changes the first one's name too: give every new skill a name no
other synced skill has. Measured 2026-12-20 with a throwaway config: all 89 skills synced, none renamed by a
clash, none skipped. Still **never** put `__` in a folder name: it is the separator of those full path names.

## Tracked content — do not hand-edit

Eight paths are **not ours**: skillshare pulls them from upstream and records their commit plus
per-file hashes in `.metadata.json` (`entries`). Local edits there are silently undone on the next
update and make `skillshare status` report drift.

| Path | Upstream | Update with |
|---|---|---|
| `_superpowers/` | `obra/superpowers` | `skillshare update _superpowers` |
| `_openspec/` | `Fission-AI/OpenSpec` | `skillshare update _openspec` |
| `_vuejs-ai-skills/` | `vuejs-ai/skills` | `skillshare update _vuejs-ai-skills` |
| `tools/code-review-skill/` | `awesome-skills/code-review-skill` (repo root) | `skillshare update tools/code-review-skill` |
| `frontend/design/ui-ux-pro-max/` | `nextlevelbuilder/ui-ux-pro-max-skill`, subdir `.claude/skills/ui-ux-pro-max` | `skillshare update frontend/design/ui-ux-pro-max` |
| `frontend/vue/shadcn-vue/` | `noartem/skills`, subdir `skills/shadcn-vue` | `skillshare update frontend/vue/shadcn-vue` |
| `testing/unit-test-vue-pinia/` | `github/awesome-copilot`, subdir `skills/unit-test-vue-pinia` | `skillshare update testing/unit-test-vue-pinia` |
| `skillshare/` | `runkids/skillshare`, subdir `skills/skillshare` | `skillshare update skillshare` |

Use `skillshare update skillshare` for the built-in skill, not `skillshare upgrade --skill`: the latter only compares
the version number and answers "already up to date" when upstream changed the skill without a new release (tested
2026-12-16 on v0.38.6, `bb27ffd` → `0e6ea0e`).

`_superpowers` tracks `main` and upgrades with upstream on purpose: superpowers is tuned to current
models, and skills and models move together, so we do not pin a tag (E-369, decided 2026-10-21;
`skillshare install --branch <tag>` exists but is not used). Whenever `_superpowers` is updated,
read upstream `RELEASE-NOTES.md`; if a behavior changed, bring
`workflow/elf-linear-superspec` and the Linear templates in line through [How changes are made here](#how-changes-are-made-here)
(no Linear ticket).

`_openspec` follows the same rule and also tracks `main` (E-94, decided 2026-11-06). Read upstream
`CHANGELOG.md` before updating it. In the same PR, check the OpenSpec CLI pin in
[elf-stack](stack/elf-stack/SKILL.md#31-runtime--sdk--基礎設施) against upstream's `package.json`
and verify the [README install command](README.md#新同事第一次安裝) matches the pin.
Only `skills/` reaches the targets: 13 skills, comprising 12 `openspec-*`
skills and the general entry point `openspec`.
skillshare does not discover upstream's own `.agents/skills/`.

The install-time audit scans the whole repo and reports CRITICAL findings, none under `skills/`. All of them
were read and are false positives (`root:` / `override:` fields, lockfile `ignore:` lines, strings in upstream's
injection and version-check tests). Their hashes are committed under `audit_accepted._openspec`, so a fresh
install shows the reviewed findings as accepted earlier and succeeds without `--force`. Only a CRITICAL
finding that is not in that accepted list (new upstream, or an existing finding whose content changed so its
hash differs) blocks the install; read that finding first and add `--force` only if it is another false
positive. When `skillshare update _openspec` is blocked, read the new finding first and add `--force` only
if it is another false positive; `update --force` also discards local changes in `_openspec/`.

This replaces the per-repo `openspec init` install in Linear E-373. Rules for using these skills next to
superpowers: `workflow/elf-superspec/`.

`frontend/vue/vue-best-practices/`, `frontend/vue/vue-debug-guides/` and `testing/unit-test-vue-pinia/` were installed
on 2026-12-16 at Eddie's request (upstream commits `198f0cd`, `198f0cd` and `09282f2`); the install-time audit reported
no findings. The first two were replaced the same day by the whole `_vuejs-ai-skills` checkout (see below). They are general Vue references: where one disagrees with an `elf-*` skill, the `elf-*` skill wins.
`unit-test-vue-pinia` uses `createTestingPinia` from `@pinia/testing`, which is not in `stack/elf-stack`; adding that
package to a project is a stack decision, not something this skill authorizes. Neither sentence reaches other repos
from this file, so both are rules in the synced skills: `frontend/elf-vue` 2.11 and `testing/elf-unit` 2.7. `eva813/vue3-skills`' `vue-vite-testing`
was asked for at the same time and not installed: upstream names its file `skill.md`, so skillshare discovers no skill
in it (it offers the four Markdown files as agents instead).

`_vuejs-ai-skills` was added on 2026-12-16 at Eddie's request, for the whole team.
It tracks `main` (upstream commit `198f0cd` at install).

- `_vuejs-ai-skills` is `hyf0/vue-skills` renamed (GitHub redirects the old name). Its 8 skills sync under
  their own names (`vue-best-practices` and so on). It replaced the two subdir installs `frontend/vue/vue-best-practices` and
  `frontend/vue/vue-debug-guides`, whose files were identical to the checkout's. The audit reports no HIGH or
  CRITICAL finding. `frontend/elf-vue` 2.11 and `testing/elf-unit` 2.7 say that the `elf-*` rules win over these
  skills and that `@pinia/testing` needs a stack decision; `vue-testing-best-practices` uses `createTestingPinia` too.
- `_addyosmani-agent-skills` (26 skills) was removed on 2026-12-18 by Eddie. Several of its skills covered the same
  ground as the team workflow (`test-driven-development`, `code-review-and-quality`, `git-workflow-and-versioning`,
  `spec-driven-development`) with no rule on which one wins, and its descriptions used about 2,700 of the tokens that
  every conversation spends on the skill list, which is over the limit of Claude Code and Codex. Machines that
  installed it earlier still have the folder: `.skillignore` stops it from syncing and `.gitignore` keeps it out of
  git, so keep both lines. Delete the folder by hand if you want the disk space. Do not add it back without Eddie's decision.

`frontend/vue/shadcn-vue/` was a hand copy of `noartem/skills@249519a` from 2026-05 until E-253 reinstalled
it as a tracked subdir. Other third-party folders may still be hand copies — check `.metadata.json`
before assuming a folder updates itself.

`_elf-dev/` (the old `elf-express/org-skills` checkout) was removed on 2026-10-04 with
`skillshare uninstall _elf-dev`: all 11 of its skills were disabled and superseded by the `elf-*` ones
(e.g. its 29-line `backend/dotnet` became the 361-line `backend/elf-dotnet`). Re-add it only if you need
the history: `skillshare install https://github.com/elf-express/org-skills.git`.

### Tools moved to elf-team-tools

Two tools are now maintained in the private repo `elf-express/elf-team-tools` (Eddie, 2026-12-24, 「依照你建議執行」: move the
application layer there step by step, switch once the new copy is proven the same, keep the old copy one more version as
the way back; for the copies here that time was changed, see the batch 2 list below). In elf-team-tools v0.2.0 both scripts are byte-identical to the copies here, a real upload worked from it, and the
4-hourly Ops run uses it.

| Tool | Use | Frozen copy here (the way back) |
|---|---|---|
| elf-ops | `node ~/.local/share/elf-team-tools/scripts/elf-ops.cjs` | `scripts/elf-ops.cjs` |
| linear-upload | `node ~/.local/share/elf-team-tools/workflow/elf-linear-superspec/scripts/linear-upload.cjs` | `workflow/elf-linear-superspec/scripts/linear-upload.cjs` |

- `~/.local/share/elf-team-tools` is each computer's install clone (elf-team-tools README 「安裝、更新與退回」). If that clone is
  not on this computer, use the copy here for now.
- Change these two tools only in elf-team-tools. The copies here and their tests (`scripts/elf-ops.test.cjs`,
  `scripts/linear-upload.test.cjs`) are frozen: do not edit them, not even a comment. Both scripts and
  `linear-upload.test.cjs` are byte-identical to the elf-team-tools copies; `elf-ops.test.cjs` differs on purpose, in the
  test setup only: the elf-team-tools copy adds mock `docker`, `sbx`, `ssh`, `gh` and `orca` commands and
  `GIT_CEILING_DIRECTORIES`, so its tests stay off real hosts. They stay until the Windows computer has been switched and checked (Eddie's
  decision is quoted in the batch 2 list below), and are removed after that.
- No script, test or CI here may depend on elf-team-tools: it is private and this repo is public.
- Not tested: the `~/` in these commands needs a shell that expands it; on Windows and in PowerShell the path is untested.
- To check the scripts are still the same on a computer with the clone:
  `cmp scripts/elf-ops.cjs ~/.local/share/elf-team-tools/scripts/elf-ops.cjs` and
  `cmp workflow/elf-linear-superspec/scripts/linear-upload.cjs ~/.local/share/elf-team-tools/workflow/elf-linear-superspec/scripts/linear-upload.cjs`
  (both print nothing and exit 0 when identical; elf-team-tools is private, so this cannot be checked from here).

Batch 2 followed (Eddie, 2026-12-24, item 833: 「照建議切換」 for git-guard with release-ff, release-cleanup,
orca-cleanup-check and elf-search-guard; 「一起搬」 for the search guard's YAML generator). They need elf-team-tools v0.4.0 or newer
in the install clone. `scripts/orca-vm/` followed after the Vercel trial (item 833 again; item 870 done), see below.

| Tool | Use | Frozen copy here (the way back) |
|---|---|---|
| git-guard | `sh ~/.local/share/elf-team-tools/scripts/git-guard/install.sh` (`--check <repo>`, `--repo <repo>`) | `scripts/git-guard/` |
| release-ff | `bash ~/.local/share/elf-team-tools/scripts/release-ff.sh` / `scripts/release-ff.ps1` in that clone | `scripts/release-ff.{sh,ps1}` |
| release-cleanup | `bash ~/.local/share/elf-team-tools/scripts/release-cleanup.sh` / `scripts/release-cleanup.ps1` in that clone | `scripts/release-cleanup.{sh,ps1}`, `scripts/release-cleanup.test.sh` |
| orca-cleanup-check | `node ~/.local/share/elf-team-tools/scripts/orca-cleanup-check.cjs <repo>`; `scripts/orca-setup.sh` runs that copy only when the clone is v0.4.0 or newer and has it, else the frozen one, else it warns that cleanup was not checked | `scripts/orca-cleanup-check.cjs`, `scripts/orca-cleanup-check.test.cjs` |
| elf-search-guard | `skillshare hooks add\|edit elf-search-guard --file ~/.local/share/elf-team-tools/scripts/elf-search-guard.hooks.yaml --sync -g` | `scripts/elf-search-guard.{cjs,hooks.yaml}`, `scripts/elf-search-guard.test.cjs` |
| search guard YAML generator | `node scripts/make-hooks-yaml.cjs [--check]` in an elf-team-tools development clone: writes only `elf-search-guard.hooks.yaml`, byte-identical to the one here | the elf-search-guard half of `scripts/make-hooks-yaml.cjs` |

- Same rules as batch 1: change these only in elf-team-tools, do not edit the frozen copies (not even a comment), use the
  copy here when the install clone cannot be used (below), and no script, test or CI here may depend on elf-team-tools.
- Every frozen copy in this section stays until the Windows computer has been switched to elf-team-tools and checked
  (Eddie, 2026-12-24, item 833: 「下次用到 Windows 時再做，舊副本先留著」). After that, the batch 2 copies are
  deleted, except `scripts/git-guard/`. The elf-search-guard half of
  `scripts/make-hooks-yaml.cjs` (`SEARCH_*`, `generateSearchGuard` and its entry in `outputs`) goes with them; the
  `elf-guard.hooks.yaml` half stays, because elf-guard, elf-sessionstart and elf-approval stay here.
- `scripts/git-guard/` stays as long as the frozen `scripts/orca-vm/` does: the frozen base image script installs
  git-guard from this repo's clone (`scripts/orca-vm/remote/base-install.sh`, `sh scripts/git-guard/install.sh`), and
  the SSH host steps in `scripts/orca-vm/README.md` do the same. After the other copies are deleted,
  `scripts/orca-setup.sh` on a computer without the install clone only warns that cleanup was not checked.
- The elf-team-tools copies differ from the frozen ones only in a message that names the elf-team-tools install clone
  instead of elf-team-rules: one line each in `git-guard/chain`, `git-guard/install.sh`, `git-guard/README.md`,
  `release-ff.sh` and `release-ff.ps1` (its `rules-compat.test.sh` checks that). Its `release-ff.sh` also writes `${name}`
  where a name comes right before non-ASCII text: macOS `/bin/bash` 3.2 under a UTF-8 locale stops the frozen copy with
  `unbound variable`, so on a Mac use the one in the install clone. Every other file is byte-identical.
  git-guard stays at `VERSION` 4, so an installed copy from either repo passes the other's `--check`.
- The install clone is used only when it stands exactly on one release tag of v0.4.0 or newer and has the file:
  `git -C ~/.local/share/elf-team-tools tag --points-at HEAD` must print exactly one line, a complete vX.Y.Z (digits
  only, nothing after it), compared part by part as numbers (v0.10.0 is newer than v0.4.0). Use the frozen copy here,
  and update the clone as its README says, for anything else: no clone, a version below v0.4.0 (v0.3.x has these files
  as review copies), HEAD on a commit after a tag (`git describe --tags` would print v0.4.0-6-g…), a tag with a suffix
  (v0.4.0-rc.1, v0.5.0-beta), more than one tag on HEAD (`git describe --tags --exact-match` then picks one by its own
  order, so the answer would depend on the other tag's name), or the file missing. The git-guard `--check` command in
  elf-team-rule section 3 and `scripts/orca-setup.sh` make this choice the same way (`git tag --points-at HEAD` piped
  into one `awk` line, no `sort -V`), and neither skips the check.
- To check a computer with the clone: `cmp scripts/orca-cleanup-check.cjs ~/.local/share/elf-team-tools/scripts/orca-cleanup-check.cjs`,
  the same for `release-cleanup.sh`, `release-cleanup.ps1`, `elf-search-guard.cjs` and `elf-search-guard.hooks.yaml`
  (each prints nothing and exits 0), and `diff -r scripts/git-guard ~/.local/share/elf-team-tools/scripts/git-guard`
  plus `diff scripts/release-ff.sh ~/.local/share/elf-team-tools/scripts/release-ff.sh` and the same for `release-ff.ps1`,
  which show only the message lines above and, in `release-ff.sh`, those braces.
- `scripts/elf-auto-update.cjs` still lists 「重跑 sh scripts/git-guard/install.sh」 when `scripts/git-guard/` changes on
  `release` here. The frozen copy does not change any more, so that reminder no longer fires; a git-guard update now
  comes with an update of the elf-team-tools install clone, and that clone's README says to rerun its `install.sh`.

`scripts/orca-vm/` (the Vercel Sandbox and SSH host recipes) needs elf-team-tools v0.4.11 (the orca-vm switch,
elf-team-tools PR #25, commit 5e9e882) or newer in the install clone.

| Entry | Use | Frozen copy here (the way back) |
|---|---|---|
| recipes in `orca.yaml` | `./scripts/orca-vm-run.sh <script>` runs `~/.local/share/elf-team-tools/scripts/orca-vm/<script>` when the clone stands on exactly one tag vX.Y.Z of at least `tools_min` in that file (the test above) and has the script, else `scripts/orca-vm/<script>` | `scripts/orca-vm/` |
| base and login images, by hand | `~/.local/share/elf-team-tools/scripts/orca-vm/vercel-base-snapshot.sh`, then `vercel-base-auth.sh` in the same folder | `scripts/orca-vm/vercel-base-{snapshot,auth}.sh` |

- Orca keeps the recipe of each environment as it was at `create` and runs that command for `suspend`, `resume` and
  `destroy` (Orca `src/main/ipc/ephemeral-vm-recipe-context.ts`: `runtime.recipe ??` the current `orca.yaml`). An
  environment made before this switch therefore still runs `./scripts/orca-vm/vercel-*.sh`, and one made after it runs
  `./scripts/orca-vm-run.sh`. Both copies read the same per-user state file, and `vercel-suspend.sh`,
  `vercel-resume.sh`, `vercel-destroy.sh`, `ssh-create.sh` and `vercel-lib.sh` are byte-identical in both, so either
  copy suspends, resumes and destroys any environment (`scripts/orca-vm-run.test.sh` R14-R16). From elf-team-tools
  v0.4.12, `vercel-create.sh` differs (the source is cited below); create only makes a new environment.
- A recipe command must stay a repo-relative path: `orca vm recipe doctor` warns on an absolute or `~` path
  (Orca `src/shared/ephemeral-vm-recipe-doctor.ts`). That is why `orca.yaml` calls `scripts/orca-vm-run.sh` and not
  the clone directly. `scripts/orca-vm-run.sh` is not a frozen copy and stays when `scripts/orca-vm/` is deleted.
- Do not delete `scripts/orca-vm/vercel-{suspend,resume,destroy}.sh` while an environment made before this switch may
  still exist: Orca would run the recorded path and fail. Check Orca's environment list on each computer first.
- From v0.4.11 (PR #25, commit 5e9e882), the elf-team-tools copy differs in `vercel-base-snapshot.sh` (the skillshare
  pin, the tag passed on, and a snapshot only with this run's completion marker) and `remote/base-install.sh`: the
  base image fetches elf-team-tools at `refs/tags/<tag>` with the same Git token, installs and checks git-guard from
  there, and writes the marker as its last step. From elf-team-tools v0.4.12 (PR #29, commit 9f2e50a,
  9f2e50af033f8f96c9b93a93da4ceefd215a696b), `vercel-create.sh` and `remote/sync-repo.sh` also differ: create starts
  the Orca server only with the marker that sync-repo writes as its last step for this run.
  `remote/ubuntu-test-host.sh` is the same in both (blob faff9fab from v0.4.0, commit d264ac6, to v0.4.12);
  `workflow/elf-orca-remote` runs the remote host's clone copy when that clone passes the same test (v0.4.0 or newer),
  else the frozen copy here.

### No application code lives here

`elf-express/mcp-library` used to sit here as a git submodule. It was removed: this repo holds the
**ruler**, not the workpiece. The three `mcp/elf-mcp-*` skills reference it by repo name only
(`> 參考實作：elf-express/mcp-library …`) and never by path, so nothing depended on the checkout —
even their `references/simplification-evidence.md` was produced from a separate clone. Meanwhile the
submodule made `skillshare audit` walk a whole application as a skill group and fail `validate.sh`.

So: work on mcp-library in its own clone and its own PR. The same reasoning applies to any future repo
the skills describe — reference it by name, put the evidence in `references/`, do not vendor it.

`mcp-library/` is in `.gitignore`, so a clone parked here is never committed. It is **not** hidden from
`skillshare audit`, which has no ignore mechanism and walks whatever sits in the source tree
(`.skillignore` does not apply to it). A copy left on disk here keeps `validate.sh` red — keep the
working clone outside this repo.

Only `_superpowers`, `_openspec`, `_vuejs-ai-skills` and `tools/code-review-skill` track a whole repo. Everything else is installed from the skill's own subdirectory
(`entries.<path>.subdir`), so an update can never pull more than that one folder. `validate.sh` fails
on an entry with no `subdir` that is not in its `WHOLE_REPO_ALLOWED` list. `ui-ux-pro-max` was recorded
as the whole `Yeachan-Heo/oh-my-claudecode` repo from the start; the 2026-10-01 update then replaced it
with 1,925 files and 43 unrelated skills (E-249).

`tools/code-review-skill` has no subdirectory to install from, because upstream's repo root is the skill. Unlike
the two `_` checkouts it is committed here, and all 50 of its files sync to every target, including the unrelated
`.hive/`, `index*.html` and `README.md`. Do not delete them: the next update restores them. It was excluded from
sync in `.skillignore` from 2026-11-17 (PR #67, over the `allowed-tools` and `.hive/` concerns below) until the
owner decided on 2026-11-25 that it must sync; do not add that line back without the owner's decision. Its audit reports 2
HIGH and 2 MEDIUM, none blocking (E-99): a sample password in a security guide and three statistical `tier-*`
findings. Review through the existing steps; this skill is only a per-language reference, read directly from
`reference/<language>.md` without loading the skill (`workflow/elf-linear-superspec`). Two things in the folder
are not ours to follow. Its `allowed-tools` declares `Bash` and `WebFetch`, which skip permission prompts once the
skill is loaded. `.hive/` is the agent protocol of upstream's own Hive workbench and tells agents not to use their
own subagents. `.hive/memory.md` also reports misclassification bugs in `scripts/pr-analyzer.py`, so do not treat
its output as evidence.

`.metadata.json` can also hold `audit_accepted` — hashes of `skillshare audit` findings already reviewed
and accepted. It currently holds four paths, so a finding in any other path is genuinely new:

- `_openspec` (54): see above.
- `frontend/vue/shadcn-vue` (57): one from E-253, plus 56 added on 2026-12-16. skillshare 0.38.6 reports 56 HIGH
  `reference-escapes-root`, a rule 0.25.x did not have: Markdown links to upstream's docs site such as
  `/docs/components/button` in `components/*.md` and `references/mcp.md`. They are links, not file reads.
- `frontend/design/ui-ux-pro-max` (14, added 2026-12-16): 14 HIGH `shell-execution-0`, all `subprocess.run` /
  `check_output` / `Popen` calls in `scripts/tests/test_*.py` that run the skill's own CLI.
- `tools/code-review-skill` (2, added 2026-12-16): the 2 HIGH described above (E-99).

The 2026-12-16 hashes were written by the skillshare UI when Eddie updated from it, not by a reviewed
`--force`. The findings were read afterwards (`skillshare audit ./<path> --format json`, PR #120) and are false
positives. That each group's hashes are exactly its HIGH findings is inferred from the matching counts: the
stored hashes are not the `fingerprint` values the JSON output prints.

## Writing or editing a team skill

1. Path `<category>/elf-<name>/SKILL.md`; folder name == frontmatter `name:`.
2. Frontmatter: `name`, `description` (繁中, one sentence + explicit 觸發條件), `metadata.version`, `metadata.owner: Elf Express`.
3. Body in 繁體中文（台灣）, code in English. Sections: 何時使用 · 固定規則 (numbered MUST / MUST NOT, each with WHY) ·
   標準範本 (copy-pasteable) · 禁止簡化 · 檢查清單 · 常見錯誤 · 待確認.
4. **Never guess.** Anything not verified against a real project goes under 待確認.
5. Version numbers live only in `stack/elf-stack`; other skills reference it.
6. Keep SKILL.md ≲ 400 lines; long templates go in `references/` or `templates/`.
7. **Do not simplify existing rules** — removing a rule, template step, check or 禁止簡化 item needs an explicit reason in the PR.
8. Back a 禁止簡化 rule with evidence where you can: the `mcp/elf-mcp-*` skills keep a
   `references/simplification-evidence.md` — a table whose every row cites a real commit or file plus a
   command that reproduces it. A row without evidence does not belong in the table; it belongs in 待確認.
9. A Markdown link in a team skill MUST NOT point outside the skill's own folder (`../elf-other/SKILL.md`,
   `../../scripts/…`). Name the target in plain text instead: the skill's name plus the file path
   (`elf-superspec` 的 `references/openspec-spec-layer.md`), or a repo-root path in backticks for a
   file that is not in any skill. Why: a target holds each skill as its own top-level folder, without the source's
   category folders, so `../elf-other/` does not exist next to the synced skill and the link never resolved there; and skillshare 0.38.6 reports it as HIGH
   `reference-escapes-root`, which is at the default block threshold (17 such links were removed on 2026-12-16).
   Links inside the skill's own folder (`references/…`, `../SKILL.md` from `references/`) are fine.
10. Run `bash scripts/validate.sh`, then `skillshare sync --dry-run` to confirm names.

Edits to existing files are live immediately (targets are symlinks). `skillshare sync` is only needed when adding,
removing or renaming a skill folder, or changing `.skillignore`.

## Validation

`bash scripts/validate.sh` is the closest thing this repo has to a test suite. It needs
`python3`/`python` and bash 4 or newer (it uses `mapfile`). macOS ships bash 3.2 as `/bin/bash`, where the
script stops at `mapfile: command not found` without checking anything; run it there with a newer bash,
e.g. `/opt/homebrew/bin/bash scripts/validate.sh` (tested 2026-12-09). `release-cleanup.sh` uses
`declare -A`, which needs bash 4 as well. validate checks **every** `SKILL.md` — the tracked third-party ones
included:

- frontmatter exists and has `name` + `description`
- no folder name contains `__`
- `.metadata.json` parses as JSON
- every `.metadata.json` entry has a `subdir` or is in `WHOLE_REPO_ALLOWED`
- `_superpowers/`, `_openspec/` and `_vuejs-ai-skills/` (and the removed `_addyosmani-agent-skills/`) have no tracked files (a gitignored repo must never get committed)
- no `bin/` or `obj/` directory exists anywhere in the tree, except `_openspec/bin` (upstream's CLI entry
  point, outside any skill folder). `.gitignore` keeps them out of commits,
  but `skillshare sync` copies a skill folder whole, so a `dotnet restore` run inside a `templates/`
  folder would ship `obj/` to every target
- every external `uses:` line in an `elf-*` skill (`.md`, `.yml`, `.yaml`) or a shared workflow
  (`.github/workflows/` YAML files containing `workflow_call` outside comments) pins a 40-character
  commit SHA with a trailing `# <version>` comment matching the pin table in `stack/elf-stack/SKILL.md`.
  The only exception is a call to `elf-express/elf-team-rules/.github/workflows/<filename>@release`
  (a direct child ending in `.yml` or `.yaml`). The caller needs no table row or version comment for
  that reference. External actions inside the shared workflow still require pins. An `owner/name@v1`-style
  tag reference anywhere in those files fails too. An unused table row is only a warning.
- in `docs-publish.yml`, only `build` may execute project code
- `skillshare sync --dry-run` and `skillshare audit --yes --no-tui --quiet` both succeed
  (skipped with a warning when the CLI is absent — a pass there is not proof)

CI (`.github/workflows/validate.yml`) runs the same script on every push to `dev`, `release` and
`hotfix/**` and on every PR, so the commit a release fast-forwards to has a check run (elf-team-rule
rule 28). It installs skillshare at `SKILLSHARE_VERSION` (keep it at the team's version; the checksum is
read from that release's `checksums.txt`) and points it at the checkout, so the sync/audit checks really
run there. CI has none of the three gitignored `_` checkouts and checks 60 folders (validate's count, run locally without the checkouts on 2026-12-24, after the seven stopped-role templates were removed).
That 60 includes the five bot skills in `extras/orca-bots/`, which are checked but never synced, and is validate's count as well. CI has no `.skillignore.local`, so the per-machine exclusions in the
caveats below never apply there.

`.github/workflows/claude-review.yml` (job `review`) is the team's Claude review from
`cicd/elf-cicd-review` (`anthropics/claude-code-action`, pinned as in `stack/elf-stack` 3.5) with the
organization secret `CLAUDE_CODE_OAUTH_TOKEN`. Keep the workflow filename and job name stable. Run
`actionlint .github/workflows/claude-review.yml` after workflow edits, and update the prompt in that
file when changing what the reviewer should check. What this repo adds to the template:

- Drafts wait until ready; bot PRs and PRs from forks are skipped and need manual review. One review
  per PR at a time (`concurrency` by PR number, `cancel-in-progress`) and a re-review that edits the
  earlier summary comment are in the template too since elf-cicd-review 1.4.0: the comment check of
  rule 25 relies on the first.
- The job checks out the PR's base commit, not the PR, so the AGENTS.md the reviewer follows comes from
  merged history; the action restores `.claude/`, `CLAUDE.md` and `.mcp.json` from the base by itself,
  but not `AGENTS.md`, which `CLAUDE.md` imports. The PR's changes reach the reviewer only through
  `gh pr diff`. The team template checks out the PR instead (Vercel Security Review flagged that here
  as prompt injection on PR #228, 2026-12-24).
- The prompt lists this repo's directories and pitfalls, taken from this file. Keep it in step when a
  rule here changes.
- The action skips itself when the workflow file differs from the one on the default branch
  (`dev`), so a PR that edits this workflow is not reviewed by it; check it by hand. Its `review`
  check is red (elf-cicd-review rule 23). Such a PR is let through as Eddie decided on 2026-12-24
  (「每次先問我，我同意後由統籌暫時關掉這一關、合併，再立刻打開」): the Dispatcher reviews it by hand, asks
  Eddie for that PR at its current head commit (a new commit needs a new yes), then disables the `dev`
  required check (only the repo ruleset `dev-require-review` that carries `review`, never another
  ruleset such as the organization's `elf-protect-branches`), merges that one PR, re-enables the check at
  once, reads the setting back to confirm,
  and records Eddie's yes and both times in a PR comment; if the merge fails it re-enables first. No
  bypass list, no disabling without Eddie's yes, and no other red PR goes through this way.

The check's colour is the review's verdict, as in the template (elf-cicd-review rules 18 and 20–22),
not a difference: `review` is red when the reviewer lists a 必須處理 finding, and also when the review
was skipped, returned no or a malformed structured result, or is not for the PR's current head commit;
suggestions alone keep it green (Eddie, 2026-12-24: 「沒有審查通過就不能合併，這是最後一關」). The
gate script is `cicd/elf-cicd-review/templates/review-gate.cjs`, which the job checks out again from the
PR's base commit into `.review-gate/`, so a PR cannot change its own gate; it runs only when that
checkout succeeded and its HEAD is the base commit, and the job fails when it did not. It reads the verdict from
the action's execution file for this run (matched by `session_id`), never from a step's env, because
the runner prints a step's env in the log; test it with
`node scripts/review-gate.test.cjs` after touching it or the workflow (CI does not run it). The result line says
whether the review left a top-level comment: the job lists `claude[bot]`'s comments (ids and update
times only, into `$RUNNER_TEMP`) before the review and again before the gate, and passes only
`present` / `absent` / `unknown` to it; a missing comment changes the wording and adds a warning,
never the colour (elf-cicd-review rule 25). The prompt has the reviewer post that comment before it
returns the verdict, with no line starting with `#`: Claude Code 2.1.302 refuses such a multi-line
`--body` even though `gh pr comment` is allowed. That is the likely reason PR #242's red run ended
without a comment, inferred from the denial count and a local rerun: the CI log shows how many
commands were refused, not which (rule 15). `dev` requires `review` to pass before a merge: the repo
ruleset `dev-require-review` (ID 30397160, enabled 2026-12-24) applies to `dev` only, makes `review` a
required check, accepts it only from GitHub Actions and has no bypass list, so a red `review` blocks the
merge. A PR that edits `claude-review.yml` goes through elf-cicd-review rule 23 as described above, and
this ruleset is the only one that may be disabled for it. PR #242 showed the block on 2026-12-24:
`mergeStateStatus` was `BLOCKED` while the review ran and after it turned red (run 51515823842), and
`CLEAN` once it was green again (run 51516066866).

Failure diagnosis is the template's own (elf-cicd-review rule 10), not a difference: the gate step also
runs after a failed action step and prints one line of fixed fields from
`$RUNNER_TEMP/claude-execution-output.json` (subtype, is_error, turn count, error and denial counts, and an
`auth` / `quota` / `max-turns` / `other` category), never `result`, `errors` or any message text; the old
jq summary step that printed `result` and `errors` is gone. This repo is public, so anyone can read its
Actions logs, and the action's `docs/security.md` warns that the full output holds every tool result and
file read. What the repo cannot switch off: a re-run with debug logging may make the action print every message
(it does when `ACTIONS_STEP_DEBUG` is `true` in its environment) and the runner print expression and output
values (how much was not verified), and a failed action prints its `errors` itself (elf-cicd-review rule 21);
do not re-run the review job with debug logging.

### Script tests (not run by CI)

The scripts in the table below have their own test suites (`release-ff.{sh,ps1}` has none). `validate.sh`
and CI run none of them, so run the matching one yourself after touching one of these scripts:

| Changed | Run |
|---|---|
| `scripts/docs-publish/` | `node --test scripts/docs-publish/*.test.cjs` |
| `scripts/validate-pins.py` | `bash scripts/validate-pins.test.sh` |
| `scripts/validate-docs-publish.py` | `bash scripts/validate-docs-publish.test.sh` |
| `elf-guard.cjs`, `elf-sessionstart.cjs`, `elf-approval.cjs` | `node scripts/elf-guard.test.cjs`; for the first two also `node scripts/elf-guard-muse.test.cjs` |
| `elf-guard-muse.cjs`, `make-hooks-yaml.cjs` | `node scripts/elf-guard-muse.test.cjs` (payloads in the shape Muse Code 1.5.5 sends; Muse itself is not run) |
| `elf-search-guard.cjs` | `node scripts/elf-search-guard.test.cjs`. Frozen copy: change the tool in elf-team-tools, see [Tools moved to elf-team-tools](#tools-moved-to-elf-team-tools) |
| `orca-cleanup-check.cjs` | `node scripts/orca-cleanup-check.test.cjs` (covers the decision only; reading the live preview needs Orca running). Frozen copy: change the tool in elf-team-tools, see [Tools moved to elf-team-tools](#tools-moved-to-elf-team-tools) |
| `scripts/orca-setup.sh` | `bash scripts/orca-setup.test.sh` (which orca-cleanup-check copy setup runs: the install clone's only at v0.4.0 or newer with the file, else the frozen one, else none; clones on v0.3.4, v0.4.0, v0.10.0, v1.0.0, untagged, one commit after v0.4.0, v0.4.0-rc.1, v0.5.0-beta, two tags on HEAD, not a Git repo, without the file; fake checks, temporary HOME) |
| `scripts/orca-vm-run.sh` | `bash scripts/orca-vm-run.test.sh` (which orca-vm copy a recipe runs, for the same clone cases as orca-setup.test.sh; stdin, stdout and exit code pass through; suspend and destroy of the real scripts with a fake vercel give the same calls from the frozen copy, as recorded before the switch, and from the clone). `scripts/orca-vm/` itself is a frozen copy: change it in elf-team-tools |
| `elf-auto-update.cjs` | `node scripts/elf-auto-update.test.cjs` (covers the update run only; the scheduler registration in `--install` and fetching a private repo with the token are not tested) |
| `elf-ops.cjs` | `node scripts/elf-ops.test.cjs` (fake machines; Docker, sbx and ssh are not touched). Frozen copy, and this test differs from the elf-team-tools one in its setup only: change the tool in elf-team-tools, see [Tools moved to elf-team-tools](#tools-moved-to-elf-team-tools) |
| `workflow/elf-linear-superspec/scripts/linear-upload.cjs` | `node scripts/linear-upload.test.cjs` (a fake Linear server; nothing reaches Linear, so a real upload is tested only by hand with a key stored by `--set-key`). Frozen copy: change the tool in elf-team-tools, see [Tools moved to elf-team-tools](#tools-moved-to-elf-team-tools) |
| `release-cleanup.{sh,ps1}` | `bash scripts/release-cleanup.test.sh` (`IMPL=sh` / `IMPL=ps1`, or case IDs such as `C01`, to narrow). Frozen copy: change the tool in elf-team-tools, see [Tools moved to elf-team-tools](#tools-moved-to-elf-team-tools) |
| `extras/orca-bots/` | In `extras/orca-bots`, the order of Orca's own plugin guide: `orca plugin types .`, the `tsc` line in the README there (it pins the TypeScript of `stack/elf-stack`, because another `tsc` on the machine may be a different version; the version is written only there; loading never type-checks), `orca plugin test .`, `orca plugin check .`, `orca plugin validate .`, and `orca plugin inspect .` to read the access it asks for. All six pass on Orca 1.4.315 (tested 2026-12-20); other versions were not run, except that `test` and `check` fail on 1.4.311 (see the README there for the command to use instead). The plugin itself declares Orca 1.4.248 or newer (`minimumOrca` in its catalog entry) |
| `scripts/git-guard/` | `sh scripts/git-guard/tests/run.sh`. Frozen copy: change the tool in elf-team-tools, see [Tools moved to elf-team-tools](#tools-moved-to-elf-team-tools) |

`elf-guard.hooks.yaml`, `elf-guard-muse.hooks.yaml` and `elf-search-guard.hooks.yaml` embed the `.cjs` sources verbatim and are
generated — never hand-edit them. After changing any embedded `.cjs`, run `node scripts/make-hooks-yaml.cjs`
and commit whichever YAML it changed (`elf-search-guard.cjs` feeds only `elf-search-guard.hooks.yaml`;
`elf-guard.cjs` and `elf-sessionstart.cjs` feed both `elf-guard.hooks.yaml` and `elf-guard-muse.hooks.yaml`, `elf-approval.cjs`
only the first and `elf-guard-muse.cjs` only the second). `node scripts/make-hooks-yaml.cjs --check` exits 1 when they are out of sync.
`elf-search-guard.cjs` and its YAML are frozen here (see [Tools moved to elf-team-tools](#tools-moved-to-elf-team-tools)), so in
practice only the two `elf-guard*.hooks.yaml` files are regenerated.

### Evals (run by hand, no runner)

`evals/<flattened-skill-name>/<case>/` holds the pressure scenarios that `workflow/elf-linear-superspec`
step S4 requires for a ticket that adds or changes a skill: run the scenario before the change (RED) and
again after it (GREEN). 44 cases cover 11 skills. `<flattened-skill-name>` is the name the skill synced under before
targets moved to standard naming (`workflow__elf-linear-superspec` for `elf-linear-superspec`); the folders keep it
because evidence files and `stack/elf-stack/references/simplification-evidence.md` cite these paths, and evidence
files keep the names that were in use when they were recorded. A new case folder uses the same form. A case is:

- `case.yaml` — `name`, the `skills` under test (source paths) and `expected_outcome`; `context.scaffold_script`
  names `place-files.sh` when the case has a `files/` fixture to copy into the working directory
- `prompt.md` — the scenario prompt
- `graders/NN-<name>.md` — one criterion each, with `type` / `focus` / `weight` frontmatter
- `evidence/red.md`, `green.md` (and `red-v2.md` after a rerun) — date, model, the commit the skill tree was
  taken from, and a pass/fail reason per grader

Nothing in the repo executes these files, and neither `validate.sh` nor CI reads them. The evidence files
record how each run was done: a fresh subagent per case against a `git archive` of the stated commit, and
another fresh subagent to judge the graders.
For `resume-with-spec-layer`, use a fresh top-level session to measure Skill selection during real resumption, following the [dispatch instructions](evals/workflow__elf-linear-superspec/resume-with-spec-layer/dispatch.md) and [grading instructions](evals/workflow__elf-linear-superspec/resume-with-spec-layer/grading.md). `description-check.md` at the skill level lists the phrasings
that should and should not load the skill. `stack/elf-stack/references/simplification-evidence.md` cites
evidence files by commit and path, so keep those paths stable. Fixture copies under `files/` (for example
`files/tools/elf-approval.cjs`) are deliberately not the real scripts; do not sync them with `scripts/`.

A `package.json` under a case's `files/` is stored as `package.json.fixture`, and the case's `place-files.sh`
renames it back after copying. The fixtures pin old versions on purpose (the scenario is "this project is behind"),
and Dependabot raises alerts on any file named `package.json`: 18 were open on three fixtures on 2026-12-16.
Do not bump those versions to clear an alert, and name any new manifest fixture the same way.

### What validation does not cover

`validate.sh` does **not** check the 繁中 body sections, `metadata.version` / `owner`, the ≲400-line limit, the
no-guessing rule, or anything under `agents/`. Those are on the author and on PR review. There is no
per-skill runner: to check one skill, read it against the section list above, then run
`skillshare sync --dry-run` to confirm it syncs under its own name.

Three caveats before you treat a red result as your own doing:

- Its `find` excludes `.git/`, `node_modules/`, `_openspec/bin` and, since 2026-12-20, every worktree of this repo
  that sits inside it (asked from `git worktree list`, so `.orca/worktrees/`, `.claude/worktrees/` and the like
  are skipped whatever they are called). A copy of the tree that is not a registered worktree is still validated.
  Tested on macOS only: in Git Bash the repo root is asked from git as well so both paths have the `C:/…` form,
  but that was not run on Windows. With no such copy present and
  `_superpowers/` and `_openspec/` checked out it reports more: 101 on 2026-12-16, before the nine bot skills in `extras/orca-bots/` and `tools/elf-codegraph` were added, and 79 on 2026-11-25. That is validate's count (both included,
  with the 4 `_openspec/.agents/skills/` folders that never sync),
  not the number that syncs: with `.skillignore.local` exclusions in effect on the maintainer's machine
  (E-303, 2026-10-17: `/frontend/design/ui-ux-pro-max` and `/tools/agent-browser`), 73 actually sync.
  That 73 also counts `skillshare/`, which the same file re-includes with `!/skillshare`; without that line 72 sync.
  The 73 and 72 were measured on 2026-11-25 with `_openspec` at its 2026-11-07 upstream commit, before the three skills
  added on 2026-12-16, and have not been re-measured; all of these counts move whenever a tracked checkout is updated.
  CI does not read `.skillignore.local`, so its count is unaffected.
- Its `skillshare sync --dry-run` and `skillshare audit` read your global skillshare config, so they check
  your configured **source** clone, not necessarily the tree you are validating. In a feature worktree,
  run it as `XDG_CONFIG_HOME=<worktree config> bash scripts/validate.sh` (see Gotchas).
- `skillshare audit` can exit non-zero on a clean tree. Run `skillshare audit` and compare before
  blaming a change.

## Agents

Agents are synced with skillshare's own `skillshare sync agents` (Eddie, 2026-12-20: sync uses the official
tool, no script of ours; `scripts/sync-agents.sh` was deleted). Each machine points `sources.agents` in its
skillshare config at the `agents/` folder of its source clone (README step 5). In the default merge mode every
agent is a per-file symlink, so an edit is live; adding or removing an agent needs `skillshare sync agents`.
Plain `skillshare sync` syncs skills only: use `skillshare sync agents` or `skillshare sync --all`.
Changes need a new Claude Code session to show up.

Tested 2026-12-20 on macOS with skillshare 0.38.7 and Claude Code 2.1.352, against a throwaway config:

- Claude Code lists an agent whose file is a symlink (tested with a project-level `.claude/agents`).
- Merge and copy mode both leave a file skillshare does not manage in the target folder; copy mode prunes
  only an agent that was removed from the source.
- `agents/README.md` is not synced as an agent (10 of the 11 files are linked).
- Real files left by the old script count as local and are kept; `skillshare sync agents --force` replaces
  them with links once, after a backup.

Not retested on Windows: the 2026-09-27 result there was that symlinked agent files were not listed, so
Windows machines use `skillshare target claude --agent-mode copy`, where an edit needs another
`skillshare sync agents`. The copy-mode test used one plain file as the unmanaged agent, not a real
plugin's agents, so Windows machines run `--dry-run` first. `elf-auto-update.cjs` compares
`agents.source` from `skillshare status --json` with the clone's `agents/` on every check and lists a
machine that was not switched under 「另需手動」.

Frontmatter contract (full table and rationale: [agents/README.md](agents/README.md)):

- `tools:` — only what the role needs. Read-only roles (`elf-reviewer`, `168-devils-advocate`,
  `168-format-checker`) get no `Edit` / `Write` / `Bash`.
- `model: inherit` on every `elf-*` agent.
- `skills:` — skill names as they sync (`elf-vue`), 3–6 that are needed every time. Everything else
  goes in the README's 需要時再載入 column, so the agent loads it through the Skill tool instead of
  spending context up front.
- `skills:` applies to **subagents** only. Agent-team teammates
  (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS`) ignore it and must call the Skill tool themselves.

`agents/` also holds four `168-*` agents (OPNsense doc translation review). They are unrelated to the
`elf-*` conventions and preload no skills — do not reshape them to match the `elf-*` pattern.

## Branch workflow

動手前先讀 BRANCHING.md，依 elf-team-rule 規範操作分支。

This repo is type 3 (own project) in `workflow/elf-team-rule`. Branches move one way, by fast-forward only:
feature branch → PR → `dev` → `release` → `main`.

| Branch | Role |
|---|---|
| `dev`     | integration — feature branches (`<type>/<short-name>`, e.g. `docs/align-linear-rules`; no Linear ticket, so no ticket number) merge here via PR; GitHub default branch |
| `release` | the only stable version — teammates' skillshare sources sit on it; fast-forwarded from `origin/dev` |
| `main`    | 主庫 — the protected main line and the external baseline; only fast-forwarded from `origin/release`, never committed to, never used as the stable version or install source (renamed from `master` on 2026-10-11) |

The release steps (run by the release auditor, see below):

```bash
git fetch origin
git log --oneline origin/release..origin/dev     # show what is about to ship
git switch release && git merge --ff-only origin/release && git merge --ff-only origin/dev     && git push origin release
git log --oneline origin/main..origin/release
git switch main    && git merge --ff-only origin/main    && git merge --ff-only origin/release && git push origin main
git tag -a vX.Y.Z -m "vX.Y.Z" origin/release && git push origin vX.Y.Z     # the Dispatcher picks the version from the previous one and tells Eddie
```

`scripts/release-ff.sh` (Git Bash) and `scripts/release-ff.ps1` (Windows PowerShell 5.1 / PowerShell 7), run from the
elf-team-tools install clone `~/.local/share/elf-team-tools` (the copies here are frozen, see
[Tools moved to elf-team-tools](#tools-moved-to-elf-team-tools)), run the
fast-forward steps (not the tag, which is still made by hand after them) with the rule 24 and 28 checks (commit list, check runs on `origin/dev`) and ask for the first 8 characters
of the SHA before each push; `--dry-run` / `-DryRun` only checks. The release auditor runs them, and only after
Eddie picks 「發版」 on the release review bot's release card (typing 「允許發版」 in its chat does not count, Eddie 2026-12-24), and that bot records it as the 「允許發版」 comment on the ticket
(rule 39 since 2026-12-17; before that only Eddie's own Linear comment counted; no other AI may record or relay it). Transition, for the E-392/E-425 group only:
in the release that ships these rules, Eddie runs the fast-forward and `skillshare sync`, and the auditor only checks and
records evidence (elf-team-rule rule 39 transition clause). From the next release the release auditor runs the fast-forward
and `skillshare sync`. Since 2026-12-24 (Eddie) the release auditor of this repo is the Dispatcher: it runs these
steps once its review passes, with no release card and no 「允許發版」, and tells Eddie afterwards.

The three roles below are the team rule as it applies to other repos and as it was applied here until
2026-12-16. While [How changes are made here](#how-changes-are-made-here) is in effect, a release of this repo is
reviewed, merged and run by the Dispatcher with no release card (Eddie, 2026-12-24), and a cleanup is run by the Ops bot, when Eddie asks it to clean.

Do **not** commit on `main` or `release` — it breaks the FF chain. Three roles touch branches (elf-team-rule rules 19 and 39):

- No AI role pushes `dev` (rule 18's upstream sync does, but it applies only to type 1/2 forks, not to this type 3 repo). Implementers open a feature branch and a PR. They MUST NOT push to `dev`, `release` or `main`, and MUST NOT delete the ticket's development branch or its worktree at any point: cleanup belongs to the cleanup implementer below, after rule 19's conditions are met (release complete, every Plan in the group and the Spec 已完成, release evidence posted on the Plan) (rule 19's `pr/`, `merge/conflict-*` and `merge/release-*` cleanup by the owning session is separate).
- The release auditor (Orca's 發版審查 (release review) bot since 2026-12-17; a new chat per release, a different model from every implementer) fast-forwards `release` and `main` and runs `skillshare sync` after Eddie's 「允許發版」. It never pushes `dev`: rule 26's hotfix merge-back goes through a PR from a `merge/release-<YYYYMMDD>` branch cut from `origin/release` (Eddie, 2026-12-24: 「改用 PR 合回」), which the Dispatcher merges in this repo. "Every implementer" means each session or subagent that wrote code, committed, or controlled or dispatched work for the Plan group, including a subagent-driven controller.
- The cleanup implementer is Orca's 維運 (`Ops`) bot, for every ticket, when Eddie asks it to clean (Eddie, 2026-12-24, merging the 工作區清理 (`Workspace cleanup`) bot into Ops: 「另外請將工作區清理跟OPS，合並，兩個人腳色有重復，所以OPS負責工作區清理跟本機還有遠端主機的運維，還有我指定的環境部署」; from 2026-12-16 it was the 工作區清理 bot, before that a fresh session on a different model from the release auditor, then for part of that day the ticket's own implementer). Only who does it changed. Eddie's yes to the automatic `elf-ops.cjs` cleanup covers test containers, volumes and sandboxes only, never branches or worktrees. Run from the main worktree, it deletes released branches and worktrees with `release-cleanup`, only after every Plan in the group is 已完成. The release auditor does not clean up.

When `--ff-only` refuses, the target carries commits the source never saw — report that instead of forcing anything.

A clone made before the rename still has a local `master`: `git branch -m master main && git fetch origin && git branch -u origin/main main`.

## Common operations

| Task | Command |
|---|---|
| State of source / targets / tracked repos | `skillshare status` |
| Preview sync | `skillshare sync --dry-run` |
| Sync skills | `skillshare sync` |
| Sync agents into Claude Code | `skillshare sync agents` |
| Update superpowers | `skillshare update _superpowers` |
| Update OpenSpec skills | `skillshare update _openspec` |
| Update code-review-skill | `skillshare update tools/code-review-skill` |
| Update ui-ux-pro-max | `skillshare update frontend/design/ui-ux-pro-max` |
| Update the built-in skillshare skill | `skillshare update skillshare` |
| Update the Vue skills | `skillshare update _vuejs-ai-skills` and `skillshare update testing/unit-test-vue-pinia` |
| Security audit | `skillshare audit` |
| Pull + resync | `skillshare pull` |

`skillshare sync` backs up each target first: `%AppData%\skillshare\backups\<timestamp>\<target>\`; roll back with `skillshare restore <target>`.

## Gotchas

- `.metadata.json` is skillshare-managed — do not hand-edit. It holds per-file hashes (about 86 KB on 2026-12-16,
  42 KB before the three Vue skills were added: 165 more file hashes, plus about 16 KB for the list of
  `github/awesome-copilot`'s 491 skills that the install records under `source_baselines`; it was
  ~900 KB while the oh-my-claudecode bundle was tracked); seeing it in a diff after any
  `skillshare update` / `upgrade` is normal.
- `.skillignore.local` (not in git) holds per-machine overrides; `!/skillshare` must stay anchored with `/`, otherwise copies of `skillshare/` inside tool worktrees (e.g. `.kilo/worktrees/*`) get synced as skills.
- In `.skillignore` / `.skillignore.local`, a rule with a trailing `/` (e.g. `frontend/design/ui-ux-pro-max/`)
  does not exclude the skill folder itself under skillshare v0.25.13; write it as
  `/frontend/design/ui-ux-pro-max`. A trailing `/` only works for a parent directory such as `.ocrca/`
  (E-303, tested 2026-10-17).
- Git commands that print paths (`git ls-files`, `git status`, `git diff --name-only`, `git grep -l`, …)
  escape Chinese paths as octal by default (`"\346\..."`), so a `grep` piped after them silently misses
  those files. Run such commands as `git -c core.quotepath=false …` (or use `-z`). Plain `grep` / `rg` are
  not affected, and counting lines only (`| wc -l`) is not affected either (E-308).
- VS Code's Kilo Code extension creates `.kilo/worktrees/` full repo copies; they are ignored. Remove them with `git worktree remove`, never by editing.
- Windows: Git `core.symlinks=false` turns symlinks in upstream repos into small text files (e.g. `ui-ux-pro-max/scripts`). Replace them with the real directories when a skill depends on them.
- Your skillshare **source** may not be the clone you are working in. On a teammate's machine
  `sources.skills` in `~/.config/skillshare/config.yaml` points at the clone on `release`, so a bare
  `skillshare install` / `uninstall` / `update` changes `release`. To change tracked content, run every
  skillshare command from a feature worktree with a throwaway config (`targets: {}` syncs nowhere):
  ```bash
  WT_CFG=$(mktemp -d); mkdir -p $WT_CFG/skillshare
  # Run one of the two printf lines.
  # Git Bash (Windows): Windows skillshare rejects /e/… paths ("source path does not exist", E-311 step 2)
  printf 'sources:\n  skills: %s\nmode: merge\ntargets: {}\n' "$(pwd -W)" > $WT_CFG/skillshare/config.yaml
  # Other environments (Linux, macOS):
  printf 'sources:\n  skills: %s\nmode: merge\ntargets: {}\n' "$PWD" > $WT_CFG/skillshare/config.yaml
  XDG_CONFIG_HOME=$WT_CFG skillshare uninstall <path> --dry-run
  ```
  Check out `_superpowers/`, `_openspec/` and `_vuejs-ai-skills/` in that worktree first (they are gitignored, so a fresh worktree
  lacks them): without them skillshare silently drops their entries from `.metadata.json`.
- A new machine's `skillshare install ... --name _openspec --force` rewrites `audit_accepted._openspec` in
  `.metadata.json` whenever upstream's findings differ from the committed list, leaving the `release` clone dirty.
  `skillshare pull` then refuses and suggests `skillshare push`; do not push from the source clone. Run
  `git restore .metadata.json` instead: pull, sync and update all still work (tested 2026-11-07, E-94).
- After updating anything tracked, read `git diff --stat` before committing. A jump in file count means
  the entry pulled more than its skill — stop. `validate.sh` also fails on an entry without a `subdir`.
- Uninstall a tracked path with `skillshare uninstall <path>`, not `--group <path>`: `--group` removes
  only the `SKILL.md` folders and leaves the rest of the bundle behind.
- Line endings: LF everywhere (`.gitattributes` has `* text=auto eol=lf`, E-354). A clone checked out
  before that still has CRLF files on disk (`git ls-files --eol | grep w/crlf`); with a clean tree,
  delete them and `git checkout --` them again to get LF.
- On Windows, Git for Windows defaults to `core.autocrlf=true`. A committed install then records `file_hashes` for
  CRLF files, which no longer match the LF content that gets committed: 49 of 50 files in `tools/code-review-skill`
  (tested 2026-11-07, E-99). Prefix the install with
  `GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.autocrlf GIT_CONFIG_VALUE_0=false`. Use the same prefix for
  `skillshare update` on a committed entry (it clones the same way; not tested).
- CodeQL runs here as code scanning default setup, with no workflow or config file. A template file that keeps a
  `<PLACEHOLDER>` in code position is not valid code, so CodeQL reports a parse error for it on the tool
  status page (seen 2026-12-16 on two `mcp/elf-mcp-*` templates). Put the placeholder inside a string so the file
  parses and stays scanned: `process.env["<ENV_DATA_DIR>"]`, or `Number("<DOC_COUNT>")` for a number (left
  unreplaced it is `NaN`, so the test fails instead of passing by accident).
- VS Code's C# Dev Kit would otherwise build a solution from `cicd/elf-cicd-backend/templates/*.csproj`
  and restore it: the restore fails (the template has no `TargetFramework` on purpose) and leaves an
  `obj/` that fails `validate.sh`. `.vscode/settings.json` turns that off; keep it.
