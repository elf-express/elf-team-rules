// Whether this computer's Orca and skillshare are set the way the team rules say.
// Everything is read with the tools' own commands (`orca project setups`, `orca repo list`,
// `skillshare status --json`, `git check-ignore`), never from their files: the files move and change, the commands do not.
import { execFile } from 'node:child_process'
import { realpathSync } from 'node:fs'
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

/** Whether the repo at `path` ignores `.orca/`; `git check-ignore` exits 0 for ignored and 1 for not. */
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

const reason = (error) => (error instanceof Error ? error.message : String(error)).split('\n')[0]

/**
 * `problems` are settings that differ from the rules; `unchecked` names a tool that could not be asked,
 * so a check that did not run is never read as a pass. `checked` counts the checks that did run.
 */
export async function checkSettings(call, status = skillshareStatus, ignores = gitIgnores) {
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
  return { checked, problems, unchecked }
}
