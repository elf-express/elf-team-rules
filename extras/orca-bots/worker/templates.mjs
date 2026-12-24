// Reads the templates and installs one into a bot folder. Shared by the plugin's worker (main.mjs)
// and the command line (../cli.mjs), so both write the same files in the same way.
//
// Why files are copied, not linked: Orca ignores a SKILL.md that is itself a symlink.
import { createHash, randomBytes } from 'node:crypto'
import { chmodSync, closeSync, cpSync, existsSync, fsyncSync, lstatSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync, writeSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const TEMPLATES_DIR = join(ROOT, 'templates')
/**
 * A skill's name as it syncs: targets use skillshare's standard naming, so it is the skill's own name
 * (`elf-team-rule`, `using-superpowers`), lowercase with single hyphens. AGENTS.md "Targets use standard naming".
 */
const TEAM_SKILL = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
/** The upstream checkouts whose skills a template may name; gitignored, so CI and a fresh worktree lack them. */
const UPSTREAM = ['_superpowers', '_openspec', '_vuejs-ai-skills']

/** The folder names of every skill in the repo at `top`, the upstream checkouts included when present. */
function skillNames(top) {
  const names = new Set()
  // A checkout may be a link to another clone; the depth limit stops a link that loops. Skills sit 2-4 deep.
  const walk = (dir, depth) => {
    let entries
    try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return }
    if (entries.some((entry) => entry.isFile() && entry.name === 'SKILL.md')) names.add(basename(dir))
    if (depth === 0) return
    for (const entry of entries) {
      if (['.git', 'node_modules', '.orca', 'extras', 'evals'].includes(entry.name)) continue
      const path = join(dir, entry.name)
      if (entry.isDirectory() || (entry.isSymbolicLink() && isFolder(path))) walk(path, depth - 1)
    }
  }
  walk(top, 6)
  return names
}

function isFolder(path) {
  try { return statSync(path).isDirectory() } catch { return false }
}
/** The role's picture, 512 px square: the size Orca crops a bot's picture to. */
export const picturePath = (id) => join(ROOT, 'assets', 'bots', `${id}.jpg`)
/**
 * A copy of the role's picture outside the plugin. Finder leaves a .DS_Store in a folder it shows, and Orca
 * refuses to load an installed plugin once anything in its folder has changed.
 */
export function copyPicture(id) {
  const dir = process.env.ORCA_BOT_PICTURE_DIR || join(homedir(), '.orca', 'elf-bot-pictures')
  mkdirSync(dir, { recursive: true })
  const path = join(dir, `${id}.jpg`)
  cpSync(picturePath(id), path)
  return path
}
export const pluginVersion = () => JSON.parse(readFileSync(join(ROOT, 'orca-plugin.json'), 'utf8')).version
export const botsDir = () => process.env.ORCA_BOTS_DIR || join(homedir(), '.orca', 'bots')
// Outside the bots folder, so Orca never takes a backup for a bot.
const backupDir = () => process.env.ORCA_BOT_BACKUP_DIR || join(homedir(), '.orca', 'elf-bot-backups')
/**
 * What this plugin last wrote into each bot, one JSON file per bot folder: `{ "<path>": "<sha256>" }`.
 * Outside the bots folder too, for the same reason. A file whose hash differs from it, or that it has no
 * hash for, was changed by the bot or cannot be told apart from one that was.
 */
const recordDir = () => process.env.ORCA_BOT_RECORD_DIR || join(homedir(), '.orca', 'elf-bot-installed')
const SOUL = 'SOUL.md'
const hash = (text) => createHash('sha256').update(text).digest('hex')
const recordPath = (folder) => join(recordDir(), `${folder}.json`)
function readRecord(folder) {
  try {
    const record = JSON.parse(readFileSync(recordPath(folder), 'utf8'))
    return record && typeof record === 'object' ? record : {}
  } catch {
    return {}
  }
}
/** Adds the hashes of what is now in the bot and equal to the template; written whole, then renamed into place. */
function writeRecord(folder, files) {
  const record = { ...readRecord(folder) }
  for (const { path, next } of files) record[path] = hash(next)
  mkdirSync(recordDir(), { recursive: true })
  const temporary = `${recordPath(folder)}.${process.pid}.tmp`
  writeFileSync(temporary, `${JSON.stringify(record, null, 2)}\n`)
  renameSync(temporary, recordPath(folder))
}

/** The file calls install writes with; a test replaces one to make a write fail partway. */
export const fileIo = { openSync, writeSync, fsyncSync, closeSync, chmodSync, renameSync, rmSync }

/**
 * Writes `content` to a temporary file in the target's folder and puts it in place by rename only once all of
 * it is written, so a write that fails partway leaves the target as it was (or absent, for a new file); the
 * temporary file is removed. A replaced file keeps its mode. The temporary name starts with a dot and ends in
 * `.elf-tmp-…`, so it is never `SKILL.md` or `SOUL.md`: the plan and the record only ever read those paths.
 * A target that is a link never gets here: planInstall refuses it before anything is written.
 */
function replaceFile(target, content) {
  const temporary = join(dirname(target), `.${basename(target)}.elf-tmp-${process.pid}-${randomBytes(4).toString('hex')}`)
  const before = present(target)
  const data = Buffer.from(content, 'utf8')
  let fd = null
  try {
    fd = fileIo.openSync(temporary, 'wx', 0o666)
    let offset = 0
    while (offset < data.length) offset += fileIo.writeSync(fd, data, offset, data.length - offset)
    fileIo.fsyncSync(fd)
    fileIo.closeSync(fd)
    fd = null
    if (before) fileIo.chmodSync(temporary, before.mode & 0o7777)
    fileIo.renameSync(temporary, target)
  } catch (failure) {
    if (fd !== null) {
      try { fileIo.closeSync(fd) } catch {}
    }
    try { fileIo.rmSync(temporary, { force: true }) } catch {}
    throw failure
  }
}

export const CATEGORIES = ['coding', 'releases', 'support', 'planning', 'ops', 'personal']
const CONNECTORS = ['github', 'slack', 'linear', 'google', 'composio']
const TEXT_FIELDS = ['name', 'line', 'firstChat', 'watches', 'does', 'reports']
const PLAIN_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
const SHARE_URL = /^https:\/\/(app\.orca\.dev|share\.orca\.dev|share\.onorca\.dev)\/bots\/share\/[^\s/]+$/

const folders = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort()
    : []

const present = (path) => lstatSync(path, { throwIfNoEntry: false })

/** The skill names in this repo, read once: templateProblems runs for every template. */
let repoSkills = null
/** What is wrong with a template folder; empty when it is fine. */
export function templateProblems(id, dir = TEMPLATES_DIR) {
  const home = join(dir, id)
  const problems = []
  let template
  let soul
  try {
    template = JSON.parse(readFileSync(join(home, 'template.json'), 'utf8'))
    soul = readFileSync(join(home, 'SOUL.md'), 'utf8')
  } catch (error) {
    return [error.message]
  }
  const need = (ok, message) => ok || problems.push(message)
  const text = (value) => typeof value === 'string' && value.trim() !== ''
  need(template.id === id, 'id is not the folder name')
  need(CATEGORIES.includes(template.category), `unknown category: ${template.category}`)
  need(template.shareUrl === null || SHARE_URL.test(template.shareUrl), 'shareUrl is not an Orca bot link')
  need(template.connectors?.every((name) => CONNECTORS.includes(name)), 'unknown connector')
  need(
    JSON.stringify([...(template.skills ?? [])].sort()) === JSON.stringify(folders(join(home, 'skills'))),
    'skills does not match the folders under skills/'
  )
  for (const skill of template.skills ?? []) {
    need(existsSync(join(home, 'skills', skill, 'SKILL.md')), `skills/${skill} has no SKILL.md`)
  }
  need(Array.isArray(template.teamSkills), 'teamSkills is not a list')
  const line = soul.split('\n').find((entry) => entry.startsWith('- Team skills'))
  const named = [...(line ?? '').split('. These')[0].matchAll(/`([^`]+)`/g)].map((match) => match[1])
  need(
    JSON.stringify(named) === JSON.stringify(template.teamSkills ?? []),
    'the Team skills line of SOUL.md does not list exactly teamSkills'
  )
  for (const name of template.teamSkills ?? []) {
    need(TEAM_SKILL.test(name), `teamSkills: ${name} is not a synced skill name`)
    const top = join(ROOT, '..', '..')
    if (dir === TEMPLATES_DIR && existsSync(join(top, 'workflow'))) {
      // A team skill is always in the repo. An upstream name is checked only when all three checkouts are here:
      // with one missing, a name not found may belong to the missing one, so it cannot be called wrong.
      const upstream = UPSTREAM.every((folder) => existsSync(join(top, folder)))
      need(
        (repoSkills ??= skillNames(top)).has(name) || (!name.startsWith('elf-') && !upstream),
        `teamSkills: ${name} has no SKILL.md in this repo`
      )
    }
  }
  const zh = template.translations?.['zh-Hant'] ?? {}
  for (const field of TEXT_FIELDS) {
    need(text(template[field]), `${field} is missing`)
    need(text(zh[field]), `zh-Hant ${field} is missing`)
  }
  need(Array.isArray(template.formerNames ?? []), 'formerNames is not a list')
  if (dir === TEMPLATES_DIR) {
    need(existsSync(picturePath(id)), `assets/bots/${id}.jpg is missing`)
  }
  for (const example of [template.example, zh.example]) {
    need(example?.length === 2 && example.every(text), 'example needs two lines, in English and zh-Hant')
  }
  for (const schedule of template.schedules ?? []) {
    const shown = zh.schedules?.[schedule.id]
    need(text(schedule.when) && text(schedule.what) && text(schedule.rrule), `schedule ${schedule.id} is incomplete`)
    need(text(shown?.when) && text(shown?.what), `schedule ${schedule.id} has no zh-Hant text`)
  }
  // SOUL.md is what the bot reads, template.json what people read: they must say the same.
  for (const field of ['line', 'watches', 'does', 'reports']) {
    need(soul.includes(template[field]), `SOUL.md does not contain ${field}`)
  }
  return problems
}

export function loadTemplates(dir = TEMPLATES_DIR) {
  return folders(dir).map((id) => {
    const problems = templateProblems(id, dir)
    if (problems.length > 0) {
      throw new Error(`template ${id}: ${problems.join('; ')}`)
    }
    return JSON.parse(readFileSync(join(dir, id, 'template.json'), 'utf8'))
  })
}

/**
 * Every bot folder on this computer. Orca leaves a removed bot's folder behind, so this is more than
 * the bots it shows; the panel uses orca.mjs `shownBots` instead.
 */
export function listBots() {
  return folders(botsDir()).flatMap((folder) => {
    try {
      const { id, name } = JSON.parse(readFileSync(join(botsDir(), folder, 'bot.json'), 'utf8'))
      return [{ id: String(id), folder, name: String(name) }]
    } catch {
      return []
    }
  })
}

/** `PR 審查(code review)` and `發版審查[realease]` are the roles before the bracket. */
const roleName = (name) => name.split(/[([（［]/)[0].trim().toLowerCase()

/** The bots that hold this role, by name. A name is how bots hand work to each other, so it decides. */
export function botsForTemplate(template, bots) {
  const names = [template.name, template.translations['zh-Hant'].name, ...(template.formerNames ?? [])].map(roleName)
  return bots.filter((bot) => names.includes(roleName(bot.name)))
}

/** What an install would do, file by file. Throws before anything is written. */
export function planInstall(templateId, folder) {
  if (!folders(TEMPLATES_DIR).includes(templateId)) {
    throw new Error(`no such template: ${templateId}`)
  }
  if (!PLAIN_NAME.test(folder) || !listBots().some((bot) => bot.folder === folder)) {
    throw new Error(`no such bot: ${folder}. Create it in Orca first`)
  }
  const problems = templateProblems(templateId)
  if (problems.length > 0) {
    throw new Error(`template ${templateId}: ${problems.join('; ')}`)
  }
  const source = join(TEMPLATES_DIR, templateId)
  const home = join(botsDir(), folder)
  const paths = [['SOUL.md'], ...folders(join(source, 'skills')).map((skill) => ['skills', skill, 'SKILL.md'])]
  const record = readRecord(folder)
  const files = paths.map((parts) => {
    // A link anywhere on the way would send the write somewhere else.
    parts.forEach((part, index) => {
      const stat = present(join(home, ...parts.slice(0, index + 1)))
      const last = index === parts.length - 1
      if (stat && (last ? !stat.isFile() : !stat.isDirectory())) {
        throw new Error(`${parts.slice(0, index + 1).join('/')} is a link or not a plain ${last ? 'file' : 'folder'}`)
      }
    })
    const target = join(home, ...parts)
    const next = readFileSync(join(source, ...parts), 'utf8')
    const current = existsSync(target) ? readFileSync(target, 'utf8') : null
    const path = parts.join('/')
    const status = current === null ? 'add' : current === next ? 'same' : 'replace'
    return {
      path,
      status,
      // Changed by the bot since this plugin last wrote it, or written before there was a record.
      edited: status === 'replace' && record[path] !== hash(current),
      current,
      next
    }
  })
  return { files, token: previewToken(templateId, folder, files) }
}

/**
 * Binds a preview to what it showed: the template, the bot, and every file's path and content on both sides.
 * The panel's single apply sends it back, and install writes nothing unless it still matches.
 */
const previewToken = (templateId, folder, files) =>
  hash(JSON.stringify([templateId, folder, files.map(({ path, current, next }) => [path, current, next])]))

/** The panel's preview no longer matches the bot, the template or the files: nothing was written. */
export class StalePreview extends Error {
  constructor() {
    super('the preview is out of date: nothing was written; preview again')
    this.name = 'StalePreview'
  }
}

/**
 * What a run writes, given every file that differs. `soul: false` is update-all and the command line: they
 * write the skill files only (Eddie: only the panel, one bot at a time after its preview, replaces SOUL.md).
 * `ownEdits: false` is update-all: a skill file the bot changed itself, or one with no record, is skipped and
 * listed (Eddie, 2026-12-24: 「跳過並列出來，我逐個看」). This is the one place that decides it.
 */
function written(differs, { soul, ownEdits }) {
  return differs.filter((file) => (file.path === SOUL ? soul : ownEdits || !file.edited))
}

/**
 * Installs a template. Never touches bot.json, AGENTS.md, CLAUDE.md, MEMORY.md or memory/.
 * The panel's single apply passes `previewed`, the token of the preview Eddie saw, and writes everything that
 * preview showed; with another token it throws StalePreview before the first write. Update-all and the
 * command line pass `soul: false, ownEdits: false` and no token.
 *
 * The result always tells what really happened: `changed` is what was written, even when a write failed
 * halfway (`error` then says why, and the rest was left as it was). `recordError` says the record of what was
 * written could not be saved: the files are written, but next time update-all counts them as the bot's own,
 * skips them and lists them. `soulDiffers` and `skipped` are what still differs and was left alone on purpose.
 */
export function install(templateId, folder, { soul = true, ownEdits = true, previewed } = {}) {
  const { files, token } = planInstall(templateId, folder)
  if (previewed !== undefined && previewed !== token) {
    throw new StalePreview()
  }
  const home = join(botsDir(), folder)
  const differs = files.filter((file) => file.status !== 'same')
  const planned = written(differs, { soul, ownEdits })
  const replaced = planned.filter((file) => file.status === 'replace')
  let backup = null
  if (replaced.length > 0) {
    mkdirSync(join(backupDir(), folder), { recursive: true })
    const stamp = new Date().toISOString().slice(0, 19).replaceAll(':', '')
    backup = mkdtempSync(join(backupDir(), folder, `${stamp}-`))
    for (const { path } of replaced) {
      mkdirSync(dirname(join(backup, path)), { recursive: true })
      cpSync(join(home, path), join(backup, path))
    }
  }
  const changed = []
  let error = null
  for (const file of planned) {
    let made
    try {
      // The first folder this made, if any: removed again when the write fails, so a new file leaves nothing.
      made = mkdirSync(dirname(join(home, file.path)), { recursive: true })
      // The content the plan read, so what is written is what was compared (and previewed).
      replaceFile(join(home, file.path), file.next)
      changed.push(file)
    } catch (failure) {
      if (made) {
        try { rmSync(made, { recursive: true, force: true }) } catch {}
      }
      error = `${file.path}: ${failure instanceof Error ? failure.message : String(failure)}`
      break
    }
  }
  let recordError = null
  try {
    // A file equal to the template is known not to be the bot's own, whoever wrote it.
    writeRecord(folder, [...changed, ...files.filter((file) => file.status === 'same')])
  } catch (failure) {
    recordError = failure instanceof Error ? failure.message : String(failure)
  }
  const left = differs.filter((file) => !planned.includes(file))
  return {
    changed: changed.map((file) => file.path),
    backup,
    soulDiffers: left.some((file) => file.path === SOUL),
    skipped: left.filter((file) => file.path !== SOUL).map((file) => file.path),
    error,
    recordError
  }
}
