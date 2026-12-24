// The panel and worker contract; worker/main.mjs answers these requests.
export type Category = 'coding' | 'releases' | 'support' | 'planning' | 'ops' | 'personal'

export type TemplateText = {
  name: string
  line: string
  firstChat: string
  watches: string
  does: string
  reports: string
  example: [string, string]
}

export type Template = TemplateText & {
  id: string
  /** The id of the Orca template to create the bot from; null when Orca has none for this role. */
  basedOn: string | null
  category: Category
  connectors: string[]
  schedules: { id: string; when: string; what: string; rrule: string }[]
  skills: string[]
  teamSkills: string[]
  /** Names this role had before, so a bot that still has one is found. */
  formerNames?: string[]
  /** The link Orca made when the owner shared the bot; null until then. */
  shareUrl: string | null
  translations: {
    'zh-Hant': TemplateText & { schedules?: Record<string, { when: string; what: string }> }
  }
}

export type Bot = { id: string; folder: string; name: string }
export type RoleBot = Bot & { upToDate: boolean }
export type PlannedFile = {
  path: string
  status: 'add' | 'same' | 'replace'
  /** A file to replace that the bot changed after this plugin last wrote it, or that has no record of being written. */
  edited: boolean
  current: string | null
  next: string
}

export type UpdateResult = {
  /** Bots with at least one skill file written; `files` are the paths written. */
  updated: { folder: string; name: string; backup: string | null; files: string[] }[]
  /** Left as they were, or only partly written; `reason` says why and `written` what was written before it stopped. */
  failed: { folder: string; name: string; reason: string; written: string[]; backup: string | null }[]
  /** Bots whose SOUL.md differs from the template: update-all never writes it, the panel applies it one bot at a time. */
  soulDiffers: { folder: string; name: string }[]
  /** Skill files the bot changed itself, or with no record of being written: left as they are. */
  skipped: { folder: string; name: string; files: string[] }[]
  /** Files written, but the record of them could not be saved: next time they count as the bot's own and are skipped. */
  unrecorded: { folder: string; name: string; reason: string; files: string[] }[]
}

/** What one install really did. `error` is set when a write failed halfway; `changed` is what was written before. */
export type InstallResult = {
  changed: string[]
  backup: string | null
  soulDiffers: boolean
  skipped: string[]
  error: string | null
  /** The files are written, but the record of them could not be saved. */
  recordError: string | null
}

/** A preview, bound to the bot and template it was made for; `token` covers every file's path and both contents. */
export type Plan = { template: string; bot: string; files: PlannedFile[]; token: string }

/** A setting on this computer that differs from the team rules. `project` is null for a setting of the whole computer. */
export type SettingProblem = {
  kind: 'orca-not-ignored' | 'worktree-location' | 'cleanup-on' | 'shared-node-modules' | 'agents-source' | 'target-naming'
  project: string | null
  /** For a shared node_modules: the path of the link. For a target's naming: `<target>: <naming>`. */
  found: string | null
  /** The command that puts it right; null when there is no command: it is changed in Orca's settings or in the repo's .gitignore. */
  fix: string | null
  /** Only on a worktree location with no command: the repo does not ignore .orca/ ('ignore'), or git could not read it ('unchecked'). */
  waits?: 'ignore' | 'unchecked'
  /** The shell `fix` is written for when it is not a POSIX shell: on Windows the unlink command is PowerShell. */
  shell?: 'powershell'
}
export type SettingsReport = {
  /** How many checks ran. */
  checked: number
  problems: SettingProblem[]
  /** Tools that could not be asked, with the reason: these checks did not run. */
  unchecked: string[]
}

type Choice = { template: string; bot: string }

declare module 'orca' {
  interface PluginRequests {
    'templates.list': {
      input: Record<string, never>
      output: { version: string; templates: Template[]; bots: Bot[]; roles: Record<string, RoleBot[]> }
    }
    'templates.plan': { input: Choice; output: { files: PlannedFile[]; token: string } }
    /** Asks the bot `asker` to show Orca's card for a new bot of this role. */
    'templates.create': { input: { template: string; asker: string }; output: { asked: string } }
    'templates.picture': { input: { template: string }; output: { path: string } }
    /** Updates the skill files of every bot of a role, never SOUL.md or a file the bot changed; creates none. */
    'templates.updateAll': { input: Record<string, never>; output: UpdateResult }
    /**
     * The single apply after a preview: writes every file that preview showed, SOUL.md and changed skill files
     * included. `token` is the preview's; when the bot, the template or a file no longer matches it, nothing is
     * written and `stale` is true.
     */
    'templates.install': {
      input: Choice & { token: string }
      output: InstallResult & { stale: boolean }
    }
    /** Compares Orca's and skillshare's settings on this computer with the team rules; changes nothing. */
    'settings.check': { input: Record<string, never>; output: SettingsReport }
  }
}
