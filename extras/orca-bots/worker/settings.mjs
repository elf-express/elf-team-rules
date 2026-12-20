// Whether this computer's Orca and skillshare are set the way the team rules say.
// Everything is read with the tools' own commands (`orca project setups`, `orca repo list`, `orca worktree list`,
// `skillshare status --json`, `git check-ignore`), never from their files: the files move and change, the commands do not.
// The one thing read from disk is what a setting did, not the setting: whether a worktree's node_modules is a link.
import { execFile } from 'node:child_process'
import { lstatSync, readdirSync, realpathSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)

/** Only this organization's projects are held to the team rules; a personal fork is the owner's business. */
export const TEAM = 'elf-express'
/** Where a team project keeps its worktrees: inside the repo, relative, so no path is tied to one computer. */
export const WORKTREE_BASE = '.orca/worktrees'

async function skillshareStatus() {
  const { stdout } = await run('skillshare', ['status', '--json'], {
    timeout: 30_000,
    shell: process.platform === 'win32'
  })
  return JSON.parse(stdout)
}

/** `skillshare target list --json`: each target with its `targetNaming` (0.38.7, read 2026-12-20). */
async function skillshareTargets() {
  const { stdout } = await run('skillshare', ['target', 'list', '--json'], {
    timeout: 30_000,
    shell: process.platform === 'win32'
  })
  return JSON.parse(stdout)
}

/**
 * Whether the repo at `path` ignores `.orca/`; `git check-ignore` exits 0 for ignored and 1 for not.
 * `path` is the project's main checkout, where `.orca/worktrees` sits, so the answer comes from the branch
 * checked out there (usually `main`): a `.gitignore` line merged into `dev` only counts after the release.
 */
async function gitIgnores(path) {
  try {
    await run('git', ['-C', path, 'check-ignore', '-q', '.orca/'], { timeout: 30_000 })
    return true
  } catch (error) {
    if (error?.code === 1) return false
    throw error
  }
}

/** The same folder, whatever case or link it was written with. */
function sameFolder(one, other) {
  const real = (path) => {
    try {
      return realpathSync.native(path)
    } catch {
      return resolve(path)
    }
  }
  const key = (path) => (process.platform === 'win32' ? real(path).toLowerCase() : real(path))
  return key(one) === key(other)
}

/** How deep below a worktree's root a node_modules is looked for: `apps/web/node_modules` is two folders down. */
const DEPTH = 2

/**
 * The node_modules in `folder` and the folders below it that are links. `worktree.sharedDirectories` in orca.yaml
 * makes links to the main checkout (measured 2026-12-20); whether the project's own shared-paths list in Orca's
 * settings does the same was not measured (README: pending). No command reports either, so the result is checked.
 * Dot folders (.git, .orca) and node_modules itself are not walked: what is inside them is not the worktree's install.
 */
function linkedNodeModules(folder, depth = DEPTH) {
  let entries
  try {
    entries = readdirSync(folder, { withFileTypes: true })
  } catch (error) {
    // A worktree Orca still lists after its folder was removed holds nothing to share.
    if (error?.code === 'ENOENT' && depth === DEPTH) return []
    throw error
  }
  const found = []
  for (const entry of entries) {
    const path = join(folder, entry.name)
    if (entry.name === 'node_modules') {
      if (lstatSync(path).isSymbolicLink()) found.push(path)
    } else if (depth > 0 && entry.isDirectory() && !entry.name.startsWith('.')) {
      found.push(...linkedNodeModules(path, depth - 1))
    }
  }
  return found
}

/**
 * Removes the link only. The link points at the main checkout's node_modules, so `rm -r` or a trailing `/`
 * would delete the main checkout's packages; plain `rm` on a link removes the link.
 * The path comes from the repo, so a contributor chooses it: it is written as literal data, never as something
 * a shell expands. POSIX sh: single quotes, each ' written as '\''. Windows: a PowerShell command (the panel
 * says to run it in PowerShell), a single-quoted string where every quote character PowerShell accepts
 * (' and the curly ‘ ’ ‚ ‛) is doubled, so `$(...)` and backticks stay text; `.Delete()` without `$true`
 * removes the link or junction and not its target (not run on Windows yet).
 */
export function unlinkCommand(path, platform = process.platform) {
  if (platform === 'win32') {
    return `(Get-Item -LiteralPath '${path.replace(/['\u2018\u2019\u201A\u201B]/g, (quote) => quote + quote)}' -Force).Delete()`
  }
  return `rm '${path.replaceAll("'", `'\\''`)}'`
}

const reason = (error) => (error instanceof Error ? error.message : String(error)).split('\n')[0]

/**
 * `problems` are settings that differ from the rules; `unchecked` names a tool that could not be asked,
 * so a check that did not run is never read as a pass. `checked` counts the checks that did run.
 */
export async function checkSettings(call, status = skillshareStatus, ignores = gitIgnores, targets = skillshareTargets) {
  const problems = []
  const unchecked = []
  let checked = 0
  try {
    const { setups } = await call('project', 'setups')
    const { repos } = await call('repo', 'list')
    const cleanup = new Map(repos.map((repo) => [repo.id, repo.workspaceCleanupPolicy?.mode ?? null]))
    // Another host's cleanup setting is not in this computer's repo list, so only local setups are checked.
    const team = setups.filter(
      (setup) => setup.hostId === 'local' && String(setup.projectId).toLowerCase().startsWith(`github:${TEAM}/`)
    )
    // No team project here means the two project checks did not run; that is not a pass.
    if (team.length === 0) unchecked.push(`orca: no ${TEAM} project on this computer`)
    for (const setup of team) {
      // Worktrees inside the repo show up as untracked `.orca/` unless the repo ignores it, so this comes
      // before the location: the command below is only safe to run once this one is right.
      // Why the location command is held back: the repo does not ignore .orca/, or git could not say.
      let waits = 'unchecked'
      try {
        const ignored = await ignores(setup.path)
        checked += 1
        waits = ignored ? null : 'ignore'
        if (!ignored) problems.push({ kind: 'orca-not-ignored', project: setup.displayName, found: null, fix: null })
      } catch (error) {
        unchecked.push(`git: ${setup.displayName}: ${reason(error)}`)
      }
      checked += 2
      const found = setup.worktreeBasePath ?? null
      if (found !== WORKTREE_BASE) {
        problems.push(
          waits
            ? { kind: 'worktree-location', project: setup.displayName, found, fix: null, waits }
            : {
                kind: 'worktree-location',
                project: setup.displayName,
                found,
                fix: `orca project setup-update --setup ${setup.id} --worktree-base-path ${WORKTREE_BASE}`
              }
        )
      }
      // elf-team-rule rule 19: the project's own setting must be off; unset means it follows the global rules.
      const mode = cleanup.get(setup.repoId) ?? null
      if (mode !== 'off') {
        problems.push({ kind: 'cleanup-on', project: setup.displayName, found: mode, fix: null })
      }
      // node_modules is not shared between worktrees (Eddie, 2026-12-20): measured that day, one worktree's
      // pnpm install removed or swapped the packages of the main checkout and of every other worktree, silently.
      // A folder that cannot be read (EACCES, say) stops the walk for the whole project on purpose: the project
      // is named under 'Could not check' and not counted, so a partial look never passes. Links already found
      // before that folder are real and stay listed.
      try {
        const list = await call('worktree', 'list', '--repo', `path:${setup.path}`, '--limit', '100000')
        if (list.truncated) throw new Error('worktree list was cut short')
        for (const worktree of list.worktrees ?? []) {
          if (worktree.isMainWorktree || (worktree.hostId ?? 'local') !== 'local') continue
          for (const path of linkedNodeModules(worktree.path)) {
            problems.push({
              kind: 'shared-node-modules',
              project: setup.displayName,
              found: path,
              fix: unlinkCommand(path),
              // So the panel highlights it as what it is, and the reader knows where to paste it.
              ...(process.platform === 'win32' ? { shell: 'powershell' } : {})
            })
          }
        }
        checked += 1
      } catch (error) {
        unchecked.push(`orca: ${setup.displayName}: ${reason(error)}`)
      }
    }
  } catch (error) {
    unchecked.push(`orca: ${reason(error)}`)
  }
  try {
    const { source, agents } = await status()
    if (typeof source?.path !== 'string' || typeof agents?.source !== 'string') {
      throw new Error('status has no source.path or agents.source')
    }
    checked += 1
    if (!sameFolder(agents.source, join(source.path, 'agents'))) {
      problems.push({ kind: 'agents-source', project: null, found: agents.source, fix: 'skillshare sync agents --force' })
    }
  } catch (error) {
    unchecked.push(`skillshare: ${reason(error)}`)
  }
  // Every target uses standard naming (AGENTS.md "Targets use standard naming", Eddie 2026-12-20): rules, agents and
  // these templates name a skill by its own name, and a flat target only has workflow__elf-team-rule and the like.
  try {
    const list = (await targets())?.targets
    if (!Array.isArray(list)) throw new Error('target list has no targets')
    checked += 1
    for (const target of list) {
      if (typeof target?.name !== 'string' || target.targetNaming === 'standard') continue
      problems.push({
        kind: 'target-naming',
        project: null,
        found: `${target.name}: ${target.targetNaming ?? 'unknown'}`,
        fix: `skillshare target '${target.name.replaceAll("'", `'\\''`)}' --target-naming standard`
      })
    }
  } catch (error) {
    unchecked.push(`skillshare: ${reason(error)}`)
  }
  return { checked, problems, unchecked }
}
