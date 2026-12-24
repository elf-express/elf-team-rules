// `orca plugin test extras/orca-bots`: the real worker on a temporary bots folder, never ~/.orca.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, assert, beforeEach, mockHost, mount, mountWorker, test } from 'orca/testing'
import * as worker from '../worker/main.mjs'
import { unlinkCommand } from '../worker/settings.mjs'
import { fileIo, templateProblems } from '../worker/templates.mjs'
import * as panel from './panel'

let root: string
let home: string
const read = (path: string): string => readFileSync(join(home, path), 'utf8')
const KEPT = ['AGENTS.md', 'CLAUDE.md', 'MEMORY.md', 'memory/a.md', 'skills/own/SKILL.md']
const CLI = fileURLToPath(new URL('../cli.mjs', import.meta.url))
const BOT = '{"id":"ops","name":"Ops"}'
const CHOICE = { template: 'ops', bot: 'ops' }
/** Bots Orca shows; a folder that is not here belongs to a removed bot. */
let shown: string[]
let calls: string[][]
let sendFails: boolean
/** What `orca project setups`, `orca repo list` and `skillshare status --json` answer in a test. */
let setups: Record<string, unknown>[]
let repos: Record<string, unknown>[]
let skillshare: () => Promise<unknown>
/** What `skillshare target list --json` answers in a test. */
let skillshareTargets: () => Promise<unknown>
/** Whether `git check-ignore .orca/` says the repo at that path ignores it. */
let ignores: (path: string) => Promise<boolean>
/** What `orca worktree list` answers, per repo path; a function to make it fail. */
let worktrees: Record<string, unknown> | ((repo: string) => unknown)
const orca = async (...args: string[]) => {
  calls.push(args)
  if (args[1] === 'send' && sendFails) throw new Error('not sent')
  if (args[0] === 'project') return { setups }
  if (args[0] === 'repo') return { repos }
  if (args[0] === 'worktree' && args[1] === 'list') {
    const repo = args[args.indexOf('--repo') + 1].replace(/^path:/, '')
    return typeof worktrees === 'function' ? worktrees(repo) : (worktrees[repo] ?? { worktrees: [], truncated: false })
  }
  if (args[0] === 'bot') return { bots: shown.map((id) => ({ id })) }
  return args[1] === 'create' ? { terminal: { handle: 'term_test' } } : {}
}
const run = {
  request: (name: string, input: unknown) =>
    (worker.handlers(orca, undefined, () => skillshare(), (path: string) => ignores(path), () => skillshareTargets()) as never)[name](input) as Promise<any>
}
/** The panel's single apply: a preview, then install with that preview's token. */
const apply = async (choice: { template: string; bot: string }) => {
  const { token } = await run.request('templates.plan', choice)
  return run.request('templates.install', { ...choice, token })
}
const addBot = (folder: string, name: string) => {
  mkdirSync(join(root, 'bots', folder), { recursive: true })
  writeFileSync(join(root, 'bots', folder, 'bot.json'), JSON.stringify({ id: folder, name }))
}
const SKILL = 'skills/workspace-hygiene/SKILL.md'

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'elf-bots-'))
  process.env.ORCA_BOTS_DIR = join(root, 'bots')
  process.env.ORCA_BOT_BACKUP_DIR = join(root, 'backups')
  process.env.ORCA_BOT_PICTURE_DIR = join(root, 'pictures')
  process.env.ORCA_BOT_RECORD_DIR = join(root, 'installed')
  home = join(root, 'bots', 'ops')
  mkdirSync(join(home, 'memory'), { recursive: true })
  mkdirSync(join(home, 'skills', 'own'), { recursive: true })
  for (const path of KEPT) writeFileSync(join(home, path), 'keep')
  writeFileSync(join(home, 'bot.json'), BOT)
  writeFileSync(join(home, 'SOUL.md'), 'old soul')
  shown = ['ops']
  calls = []
  sendFails = false
  setups = []
  repos = []
  skillshare = async () => ({ source: { path: root }, agents: { source: join(root, 'agents') } })
  ignores = async () => true
  skillshareTargets = async () => ({ targets: [{ name: 'claude', targetNaming: 'standard' }] })
  worktrees = {}
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

test('every template is valid and has the team roles', async () => {
  const { templates } = await run.request('templates.list', {})
  assert.deepEqual(
    templates.map((template) => template.id),
    [
      'auditor', 'db-gatekeeper', 'dispatcher', 'ops', 'pr-review', 'release-review', 'security-check',
      'spec-drafting', 'test-driver', 'uiux-designer'
    ]
  )
})

test('a share link must be one that Orca makes', () => {
  const dir = join(root, 'templates')
  cpSync(fileURLToPath(new URL('../templates/auditor', import.meta.url)), join(dir, 'auditor'), { recursive: true })
  const file = join(dir, 'auditor', 'template.json')
  const template = JSON.parse(readFileSync(file, 'utf8'))
  const problems = (shareUrl: string) => {
    writeFileSync(file, JSON.stringify({ ...template, shareUrl }))
    return templateProblems('auditor', dir)
  }
  for (const host of ['app.orca.dev', 'share.orca.dev', 'share.onorca.dev']) {
    assert.deepEqual(problems(`https://${host}/bots/share/abc123`), [], host)
  }
  for (const bad of ['https://example.com/bots/share/abc', 'https://share.orca.dev.example.com/bots/share/abc', 'http://share.orca.dev/bots/share/abc']) {
    assert.deepEqual(problems(bad), ['shareUrl is not an Orca bot link'], bad)
  }
})

test('the Team skills line and teamSkills must list the same names', () => {
  const dir = join(root, 'templates')
  cpSync(fileURLToPath(new URL('../templates/auditor', import.meta.url)), join(dir, 'auditor'), { recursive: true })
  const file = join(dir, 'auditor', 'template.json')
  const soulFile = join(dir, 'auditor', 'SOUL.md')
  const template = JSON.parse(readFileSync(file, 'utf8'))
  const soul = readFileSync(soulFile, 'utf8')
  const LINE = 'the Team skills line of SOUL.md does not list exactly teamSkills'
  assert.deepEqual(templateProblems('auditor', dir), [])
  writeFileSync(file, JSON.stringify({ ...template, teamSkills: template.teamSkills.slice(1) }))
  assert.deepEqual(templateProblems('auditor', dir), [LINE])
  writeFileSync(file, JSON.stringify(template))
  writeFileSync(soulFile, soul.replace('`elf-codegraph`', '`elf-codegraph`, `elf-unit`'))
  assert.deepEqual(templateProblems('auditor', dir), [LINE])
  writeFileSync(soulFile, soul.replace('`elf-codegraph`', '`Tools Codegraph`'))
  writeFileSync(file, JSON.stringify({ ...template, teamSkills: template.teamSkills.map((name: string) => name === 'elf-codegraph' ? 'Tools Codegraph' : name) }))
  assert.deepEqual(templateProblems('auditor', dir), ['teamSkills: Tools Codegraph is not a synced skill name'])
  // Targets use standard naming: the old flat name of the same skill is no longer a name a target has.
  writeFileSync(soulFile, soul.replace('`elf-codegraph`', '`tools__elf-codegraph`'))
  writeFileSync(file, JSON.stringify({ ...template, teamSkills: template.teamSkills.map((name: string) => name === 'elf-codegraph' ? 'tools__elf-codegraph' : name) }))
  assert.deepEqual(templateProblems('auditor', dir), ['teamSkills: tools__elf-codegraph is not a synced skill name'])
})

test('every teamSkills name of the shipped templates is a skill in this repo', () => {
  // The shipped folder is checked against the repo; a copy elsewhere is not.
  for (const id of readdirSync(fileURLToPath(new URL('../templates', import.meta.url)))) {
    assert.deepEqual(templateProblems(id).filter((problem) => problem.startsWith('teamSkills')), [], id)
  }
})

test('a bot not called by its English name is asked to be renamed', async () => {
  addBot('dispatcher', '統籌')
  shown = ['ops', 'dispatcher']
  const view = await mountPanel('zh-Hant')
  assert.ok(view.find({ type: 'Badge', text: '名稱不對' }))
  await view.press({ type: 'ListItem', testId: 'dispatcher' })
  assert.ok(view.find({ type: 'Text', text: '交棒照英文名稱找人，一個字都不能差。到 Orca 把這個機器人的名稱改成「Dispatcher」，大小寫與空格照抄；資料夾不會變。' }))
  assert.deepEqual(view.errors, [])
})

test('every bot a SOUL names in Who is who is a template, by its English name', () => {
  const dir = fileURLToPath(new URL('../templates', import.meta.url))
  const templates = readdirSync(dir).map((id) => JSON.parse(readFileSync(join(dir, id, 'template.json'), 'utf8')))
  // Docs upkeep comes from Orca's own template, not from this plugin.
  const known = new Set([...templates.map((template) => template.name), 'Docs upkeep'])
  // The two main-line implementers (Eddie, 2026-12-24: API work merged into Backend implementer) get their templates
  // in the template batch.
  const MAIN = ['Frontend implementer', 'Backend implementer']
  // Deactivated 2026-12-23, templates removed 2026-12-24 (「另外不需要的角色請一並移除掉」): a SOUL still names them,
  // to say they are no longer roles to hand work to.
  const STOPPED = ['Implementer', 'Test auditor', 'Test implementer', 'Test PR review', 'Fix auditor', 'Fix implementer', 'Fix PR review']
  for (const template of templates) {
    const soul = readFileSync(join(dir, template.id, 'SOUL.md'), 'utf8')
    const line = soul.split('\n').find((entry) => entry.startsWith('- Who is who in Orca'))
    if (!line) continue
    const named = [...line.split('. A handover')[0].matchAll(/`([^`]+)`/g)].map((match) => match[1]).slice(1)
    assert.deepEqual(new Set(named), new Set([...known, ...MAIN, ...STOPPED]), template.id)
  }
})

test('a plan writes nothing; an install writes only its own files and backs up', async () => {
  const { files } = await run.request('templates.plan', CHOICE)
  assert.deepEqual(files.map((file) => [file.path, file.status]), [['SOUL.md', 'replace'], [SKILL, 'add']])
  assert.equal(read('SOUL.md'), 'old soul')
  assert.equal(existsSync(join(root, 'backups')), false)

  const { changed, backup } = await apply(CHOICE)
  assert.deepEqual(changed, ['SOUL.md', SKILL])
  assert.equal(read('SOUL.md'), files[0].next)
  assert.equal(read(SKILL), files[1].next)
  assert.equal(readFileSync(join(backup ?? '', 'SOUL.md'), 'utf8'), 'old soul')
  for (const path of KEPT) assert.equal(read(path), 'keep')
  assert.equal(read('bot.json'), BOT)

  assert.deepEqual(await apply(CHOICE), { stale: false, changed: [], backup: null, soulDiffers: false, skipped: [], error: null, recordError: null })
  assert.equal(readdirSync(join(root, 'backups', 'ops')).length, 1)
})

test('an unknown bot, a path and an unknown template are refused', async () => {
  for (const choice of [
    { ...CHOICE, bot: 'missing' },
    { ...CHOICE, bot: '../bots/ops' },
    { ...CHOICE, template: '../templates/auditor' }
  ]) {
    await assert.rejects(run.request('templates.install', choice))
  }
  assert.equal(existsSync(join(root, 'bots', 'missing')), false)
})

test('a link in the way is refused before anything is written', async () => {
  mkdirSync(join(home, 'skills', 'workspace-hygiene'))
  writeFileSync(join(root, 'outside'), 'outside')
  try {
    symlinkSync(join(root, 'outside'), join(home, SKILL))
  } catch {
    return // Windows without the right to make links.
  }
  await assert.rejects(run.request('templates.install', CHOICE))
  assert.equal(readFileSync(join(root, 'outside'), 'utf8'), 'outside')
  assert.equal(read('SOUL.md'), 'old soul')
})

test('the command line lists, previews without writing, installs, and fails on bad input', () => {
  const cli = (...args: string[]) =>
    spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', env: process.env })
  const list = cli()
  assert.equal(list.status, 0, list.stderr)
  assert.ok(list.stdout.includes('ops  Ops'))

  const choice = ['install', CHOICE.template, CHOICE.bot]
  const dry = cli(...choice, '--dry-run')
  assert.equal(dry.status, 0)
  assert.match(dry.stdout, /^kept +SOUL\.md/m)
  assert.match(dry.stdout, new RegExp(`^add +${SKILL}`, 'm'))
  assert.equal(read('SOUL.md'), 'old soul')
  assert.equal(existsSync(join(home, SKILL)), false)
  const done = cli(...choice)
  assert.equal(done.status, 0)
  assert.match(done.stdout, /not written: SOUL\.md/)
  assert.equal(read('SOUL.md'), 'old soul')
  assert.ok(existsSync(join(home, SKILL)))
  const help = cli('--help')
  assert.equal(help.status, 0)
  assert.match(help.stdout, /never replaces SOUL\.md/)

  for (const bad of [['install', CHOICE.template, 'missing'], ['install', CHOICE.template], ['--dry-run']]) {
    assert.equal(cli(...bad).status, 1, bad.join(' '))
  }
})

async function mountPanel(locale: string) {
  const ask = (name: string) => (input: unknown) => run.request(name, input)
  const host = mockHost({
    requests: {
      'templates.list': ask('templates.list'),
      'templates.plan': ask('templates.plan'),
      'templates.install': ask('templates.install'),
      'templates.create': ask('templates.create'),
      'templates.updateAll': ask('templates.updateAll'),
      'settings.check': ask('settings.check')
    } as never
  })
  return mount(panel, { host, locale })
}

test('the panel shows sections, filters, and installs after a preview', async () => {
  const view = await mountPanel('zh-Hant')
  for (const label of ['程式設計', '規劃與文件', '維運']) assert.ok(view.find({ type: 'List', label }), label)
  await view.press({ type: 'Button', text: '維運' })
  assert.equal(view.find({ type: 'List', label: '程式設計' }), null)
  await view.press({ type: 'Button', text: '全部' })
  await view.type({ type: 'Input', label: '搜尋範本' }, '規格審計')
  assert.equal(view.findAll({ type: 'ListItem' }).length, 1)
  await view.type({ type: 'Input', label: '搜尋範本' }, '', { replace: true })

  await view.press({ type: 'ListItem', testId: 'ops' })
  assert.equal(view.find({ type: 'Select' }), null)
  await view.press({ type: 'Button', text: '套用範本…' })
  assert.equal(read('SOUL.md'), 'old soul')
  await view.press({ type: 'Button', text: '安裝' })
  assert.notEqual(read('SOUL.md'), 'old soul')
  assert.ok(view.find({ type: 'Badge', text: '已安裝' }))
  assert.deepEqual(view.errors, [])
  assert.deepEqual(view.warnings, [])
})

test('one press updates only created bots that differ, and says when there is nothing to do', async () => {
  addBot('dispatcher', '統籌')
  addBot('other', '別的機器人')
  addBot('removed', '審計員')
  writeFileSync(join(root, 'bots', 'other', 'SOUL.md'), 'mine')
  shown = ['ops', 'dispatcher', 'other']
  await apply({ template: 'dispatcher', bot: 'dispatcher' })

  const view = await mountPanel('zh-Hant')
  await view.press({ type: 'Button', text: '一鍵更新' })
  assert.ok(view.find({ type: 'Callout', label: '1 個機器人的技能檔已更新' }))
  assert.ok(view.find({ type: 'Text', text: `Ops: ${SKILL}` }))
  // Its SOUL.md still differs: update-all never writes it, so the bot is listed and still shows as updatable.
  assert.equal(read('SOUL.md'), 'old soul')
  assert.ok(view.find({ type: 'Callout', label: '1 個機器人的 SOUL.md 和範本不同' }))
  assert.ok(view.find({ type: 'Badge', text: '可更新' }))
  assert.equal(existsSync(join(root, 'backups', 'ops')), false)
  for (const path of KEPT) assert.equal(read(path), 'keep')
  assert.equal(readFileSync(join(root, 'bots', 'other', 'SOUL.md'), 'utf8'), 'mine')
  assert.equal(existsSync(join(root, 'bots', 'removed', 'SOUL.md')), false)

  await view.press({ type: 'Button', text: '一鍵更新' })
  assert.equal(view.find({ type: 'Callout', label: '1 個機器人的技能檔已更新' }), null)
  assert.ok(view.find({ type: 'Callout', label: '1 個機器人的 SOUL.md 和範本不同' }))
  assert.equal(view.find({ type: 'Text', text: '已建立的機器人都和範本一致，不用更新。' }), null)

  await apply(CHOICE)
  await view.press({ type: 'Button', text: '一鍵更新' })
  assert.ok(view.find({ type: 'Text', text: '已建立的機器人都和範本一致，不用更新。' }))
  assert.deepEqual(view.errors, [])
  assert.deepEqual(view.warnings, [])
})

const sha = (text: string) => createHash('sha256').update(text).digest('hex')
const record = (folder: string) => join(root, 'installed', `${folder}.json`)
const template = (path: string) => readFileSync(fileURLToPath(new URL(`../templates/ops/${path}`, import.meta.url)), 'utf8')

test('update-all never writes SOUL.md: a bot that differs only there is listed, not updated', async () => {
  await apply(CHOICE)
  writeFileSync(join(home, 'SOUL.md'), 'decisions only this bot has')
  const before = readdirSync(join(root, 'backups', 'ops')).length
  const { updated, soulDiffers, skipped, failed } = await run.request('templates.updateAll', {})
  assert.deepEqual(updated, [])
  assert.deepEqual(soulDiffers, [{ folder: 'ops', name: 'Ops' }])
  assert.deepEqual(skipped, [])
  assert.deepEqual(failed, [])
  assert.equal(read('SOUL.md'), 'decisions only this bot has')
  assert.equal(readdirSync(join(root, 'backups', 'ops')).length, before)
})

test('update-all updates a skill file the bot left alone and skips one it changed, or one with no record', async () => {
  // ops: installed by this plugin from an older template, never touched since.
  writeFileSync(join(home, 'SOUL.md'), template('SOUL.md'))
  mkdirSync(join(home, 'skills', 'workspace-hygiene'), { recursive: true })
  writeFileSync(join(home, SKILL), 'older template text')
  mkdirSync(join(root, 'installed'), { recursive: true })
  writeFileSync(record('ops'), JSON.stringify({ [SKILL]: sha('older template text') }))
  // pr: installed, then the bot changed its skill file and its SOUL.md.
  addBot('pr', 'PR review')
  shown = ['ops', 'pr', 'auditor']
  await apply({ template: 'pr-review', bot: 'pr' })
  const prSkill = join(root, 'bots', 'pr', 'skills', 'pr-review-checklist', 'SKILL.md')
  writeFileSync(prSkill, 'the bot wrote this')
  writeFileSync(join(root, 'bots', 'pr', 'SOUL.md'), 'pr soul')
  // auditor: files from before there was a record, so whether the bot changed them cannot be known.
  addBot('auditor', 'Spec auditor')
  const [auditorFolder] = readdirSync(fileURLToPath(new URL('../templates/auditor/skills', import.meta.url)))
  const unknownSkill = join(root, 'bots', 'auditor', 'skills', auditorFolder, 'SKILL.md')
  mkdirSync(dirname(unknownSkill), { recursive: true })
  writeFileSync(unknownSkill, 'no record of this one')

  const { updated, soulDiffers, skipped, failed } = await run.request('templates.updateAll', {})
  assert.deepEqual(failed, [])
  assert.deepEqual(updated.map((bot: { folder: string; files: string[] }) => [bot.folder, bot.files]), [['ops', [SKILL]]])
  assert.equal(read(SKILL), template(SKILL))
  assert.equal(readFileSync(join(updated[0].backup, SKILL), 'utf8'), 'older template text')
  assert.deepEqual(
    skipped.map((bot: { folder: string; files: string[] }) => [bot.folder, bot.files]).sort(),
    [['auditor', [`skills/${auditorFolder}/SKILL.md`]], ['pr', ['skills/pr-review-checklist/SKILL.md']]]
  )
  assert.equal(readFileSync(prSkill, 'utf8'), 'the bot wrote this')
  assert.equal(readFileSync(unknownSkill, 'utf8'), 'no record of this one')
  assert.deepEqual(soulDiffers.map((bot: { folder: string }) => bot.folder).sort(), ['auditor', 'pr'])
  assert.equal(existsSync(join(root, 'backups', 'pr')), false)

  // The command line skips the same file, and offers no way to force it.
  const cli = spawnSync(process.execPath, [CLI, 'install', 'pr-review', 'pr'], { encoding: 'utf8', env: process.env })
  assert.equal(cli.status, 0, cli.stderr)
  assert.match(cli.stdout, /^skipped +skills\/pr-review-checklist\/SKILL\.md/m)
  assert.equal(readFileSync(prSkill, 'utf8'), 'the bot wrote this')
  assert.equal(readFileSync(join(root, 'bots', 'pr', 'SOUL.md'), 'utf8'), 'pr soul')
})

test('the single apply shows each changed skill file in the preview and replaces it with a backup', async () => {
  await apply(CHOICE)
  writeFileSync(join(home, SKILL), 'the bot wrote this')
  writeFileSync(join(home, 'SOUL.md'), 'the bot changed its soul')
  const earlier = readdirSync(join(root, 'backups', 'ops'))
  const { files } = await run.request('templates.plan', CHOICE)
  assert.deepEqual(files.map((file: { path: string; edited: boolean }) => [file.path, file.edited]), [['SOUL.md', true], [SKILL, true]])

  const view = await mountPanel('zh-Hant')
  await view.press({ type: 'ListItem', testId: 'ops' })
  await view.press({ type: 'Button', text: '套用範本…' })
  assert.ok(view.find({ type: 'Collapsible', label: `目前的 ${SKILL}` }))
  assert.ok(view.find({ type: 'Collapsible', label: `安裝後的 ${SKILL}` }))
  assert.ok(view.find({ type: 'Collapsible', label: '目前的 SOUL.md' }))
  await view.press({ type: 'Button', text: '安裝' })
  assert.equal(read(SKILL), template(SKILL))
  assert.equal(read('SOUL.md'), template('SOUL.md'))
  const [made] = readdirSync(join(root, 'backups', 'ops')).filter((name) => !earlier.includes(name))
  const last = join(root, 'backups', 'ops', made)
  assert.equal(readFileSync(join(last, SKILL), 'utf8'), 'the bot wrote this')
  assert.equal(readFileSync(join(last, 'SOUL.md'), 'utf8'), 'the bot changed its soul')
  // Recorded now: the next update-all knows the file as the plugin's own.
  assert.equal(JSON.parse(readFileSync(record('ops'), 'utf8'))[SKILL], sha(template(SKILL)))
  assert.deepEqual(view.errors, [])
})

test('the panel lists the skipped files and the bots whose SOUL.md differs, in English too', async () => {
  mkdirSync(join(home, 'skills', 'workspace-hygiene'), { recursive: true })
  writeFileSync(join(home, SKILL), 'no record of this one')
  const view = await mountPanel('en')
  await view.press({ type: 'Button', text: 'Update all' })
  assert.ok(view.find({ type: 'Callout', label: 'Skipped 1 skill file(s) the bot changed itself' }))
  assert.ok(view.find({ type: 'Text', text: `Ops: ${SKILL}` }))
  assert.ok(view.find({ type: 'Callout', label: 'SOUL.md differs from the template in 1 bot(s)' }))
  assert.equal(view.find({ type: 'Callout', label: 'Skill files updated in 1 bot(s)' }), null)
  assert.equal(read(SKILL), 'no record of this one')
  assert.equal(read('SOUL.md'), 'old soul')
  assert.deepEqual(view.errors, [])
})

test('the single apply writes nothing without the preview it showed, or when a file changed after it', async () => {
  const { token } = await run.request('templates.plan', CHOICE)
  for (const input of [CHOICE, { ...CHOICE, token: 'not this preview' }]) {
    const done = await run.request('templates.install', input)
    assert.equal(done.stale, true)
    assert.deepEqual(done.changed, [])
  }
  // A preview of another bot of the same role does not open this one.
  addBot('ops-2', 'Ops')
  shown = ['ops', 'ops-2']
  assert.equal((await run.request('templates.install', { template: 'ops', bot: 'ops-2', token })).stale, true)
  mkdirSync(join(home, 'skills', 'workspace-hygiene'), { recursive: true })
  writeFileSync(join(home, SKILL), 'written by the bot after the preview')
  assert.equal((await run.request('templates.install', { ...CHOICE, token })).stale, true)
  assert.equal(read('SOUL.md'), 'old soul')
  assert.equal(read(SKILL), 'written by the bot after the preview')
  assert.equal(existsSync(join(root, 'backups')), false)
})

test('in the panel, a file the bot changes after the preview is not written, and a new preview is asked for', async () => {
  const view = await mountPanel('zh-Hant')
  await view.press({ type: 'ListItem', testId: 'ops' })
  await view.press({ type: 'Button', text: '套用範本…' })
  assert.ok(view.find({ type: 'Collapsible', label: `安裝後的 ${SKILL}` }))
  mkdirSync(join(home, 'skills', 'workspace-hygiene'), { recursive: true })
  writeFileSync(join(home, SKILL), 'written by the bot after the preview')
  await view.press({ type: 'Button', text: '安裝' })
  assert.equal(read('SOUL.md'), 'old soul')
  assert.equal(read(SKILL), 'written by the bot after the preview')
  assert.ok(view.find({ type: 'Text', text: '什麼都沒寫：預覽之後機器人、範本或檔案變了，或這份預覽是別的機器人的。請再按一次「套用範本…」，看過新的預覽再安裝。' }))
  assert.equal(view.find({ type: 'Badge', text: '已安裝' }), null)
  assert.ok(view.find({ type: 'Button', text: '套用範本…' }))
})

test('a preview that arrives after another bot was chosen is not shown for it', async () => {
  addBot('ops-2', 'Ops')
  shown = ['ops', 'ops-2']
  let release = () => {}
  const held = new Promise<void>((resolve) => { release = resolve })
  const ask = (name: string) => (input: unknown) => run.request(name, input)
  const host = mockHost({
    requests: {
      'templates.list': ask('templates.list'),
      'templates.plan': async (input: unknown) => { await held; return run.request('templates.plan', input) },
      'templates.install': ask('templates.install')
    } as never
  })
  const view = await mount(panel, { host, locale: 'en' })
  await view.press({ type: 'ListItem', testId: 'ops' })
  const several = { type: 'Select', label: 'Several bots have this role. Pick one:' } as const
  await view.select(several, 'ops')
  // The preview of ops is held until ops-2 has been chosen; it then arrives for a bot no longer chosen.
  const pressing = view.press({ type: 'Button', text: 'Update from template…' })
  const selecting = view.select(several, 'ops-2')
  await new Promise((resolve) => setTimeout(resolve, 50))
  release()
  await Promise.all([pressing, selecting])
  assert.equal(view.find({ type: 'Button', text: 'Install' }), null)
  assert.equal(read('SOUL.md'), 'old soul')
  assert.deepEqual(view.errors, [])
})

test('when the record cannot be saved the files still count as written, and each caller says so', async () => {
  writeFileSync(join(root, 'installed'), 'a file where the record folder should be')
  const done = await apply(CHOICE)
  assert.deepEqual(done.changed, ['SOUL.md', SKILL])
  assert.equal(done.error, null)
  assert.ok(done.recordError)
  assert.equal(read(SKILL), template(SKILL))
  assert.equal(readFileSync(join(done.backup, 'SOUL.md'), 'utf8'), 'old soul')

  rmSync(join(home, 'skills', 'workspace-hygiene'), { recursive: true })
  const all = await run.request('templates.updateAll', {})
  assert.deepEqual(all.updated.map((bot: { files: string[] }) => bot.files), [[SKILL]])
  assert.deepEqual(all.failed, [])
  assert.deepEqual(all.unrecorded.map((bot: { folder: string; files: string[] }) => [bot.folder, bot.files]), [['ops', [SKILL]]])

  rmSync(join(home, 'skills', 'workspace-hygiene'), { recursive: true })
  const view = await mountPanel('en')
  await view.press({ type: 'Button', text: 'Update all' })
  assert.ok(view.find({ type: 'Callout', label: 'Skill files updated in 1 bot(s)' }))
  assert.ok(view.find({ type: 'Callout', label: 'Record not saved for 1 bot(s)' }))

  rmSync(join(home, 'skills', 'workspace-hygiene'), { recursive: true })
  const cli = spawnSync(process.execPath, [CLI, 'install', 'ops', 'ops'], { encoding: 'utf8', env: process.env })
  assert.equal(cli.status, 1)
  assert.match(cli.stdout, /done: 1 file\(s\) written/)
  assert.match(cli.stderr, /could not be saved/)
  assert.equal(read(SKILL), template(SKILL))
})

test('a file whose write fails partway is left as it was, and the files finished before it are reported', async () => {
  // SOUL.md is written first and finishes; the skill file then fails after half of its content is on disk.
  mkdirSync(join(home, 'skills', 'workspace-hygiene'), { recursive: true })
  writeFileSync(join(home, SKILL), 'the original skill file')
  chmodSync(join(home, SKILL), 0o640)
  const write = fileIo.writeSync
  const skill = Buffer.from(template(SKILL), 'utf8')
  fileIo.writeSync = ((fd: number, data: Buffer, offset: number, length: number) => {
    if (Buffer.isBuffer(data) && data.equals(skill)) {
      write(fd, data, offset, Math.floor(length / 2))
      throw Object.assign(new Error('ENOSPC: no space left on device, write'), { code: 'ENOSPC' })
    }
    return write(fd, data, offset, length)
  }) as typeof fileIo.writeSync
  try {
    const done = await apply(CHOICE)
    assert.deepEqual(done.changed, ['SOUL.md'])
    assert.match(done.error, /workspace-hygiene.*ENOSPC/)
    assert.equal(read('SOUL.md'), template('SOUL.md'))
    assert.equal(readFileSync(join(done.backup, 'SOUL.md'), 'utf8'), 'old soul')
    assert.equal(readFileSync(join(done.backup, SKILL), 'utf8'), 'the original skill file')
    assert.deepEqual(readFileSync(join(home, SKILL)), Buffer.from('the original skill file'))
    assert.deepEqual(readdirSync(join(home, 'skills', 'workspace-hygiene')), ['SKILL.md'])
    assert.deepEqual(readdirSync(home).filter((name) => name.includes('elf-tmp')), [])
    if (process.platform !== 'win32') assert.equal(statSync(join(home, SKILL)).mode & 0o777, 0o640)
    // Nothing left over counts as a skill file: the next plan and the record name only the template's paths.
    const { files } = await run.request('templates.plan', CHOICE)
    assert.deepEqual(files.map((file: { path: string }) => file.path), ['SOUL.md', SKILL])
    assert.deepEqual(Object.keys(JSON.parse(readFileSync(record('ops'), 'utf8'))), ['SOUL.md'])

    // A new file that fails leaves nothing behind, not even its folder.
    rmSync(join(home, 'skills', 'workspace-hygiene'), { recursive: true })
    writeFileSync(join(home, 'SOUL.md'), 'old soul')
    const added = await apply(CHOICE)
    assert.deepEqual(added.changed, ['SOUL.md'])
    assert.equal(existsSync(join(home, 'skills', 'workspace-hygiene')), false)
  } finally {
    fileIo.writeSync = write
  }
  // With the write working again, a replaced file keeps its mode.
  mkdirSync(join(home, 'skills', 'workspace-hygiene'), { recursive: true })
  writeFileSync(join(home, SKILL), 'the original skill file')
  chmodSync(join(home, SKILL), 0o640)
  await apply(CHOICE)
  assert.equal(read(SKILL), template(SKILL))
  if (process.platform !== 'win32') assert.equal(statSync(join(home, SKILL)).mode & 0o777, 0o640)
})

test('a write that fails halfway reports what was already written', async () => {
  const folder = join(home, 'skills', 'workspace-hygiene')
  mkdirSync(folder, { recursive: true })
  chmodSync(folder, 0o555)
  try {
    writeFileSync(join(folder, 'probe'), '')
    chmodSync(folder, 0o755)
    return // Windows or root: a read-only folder can still be written.
  } catch {}
  try {
    const done = await apply(CHOICE)
    assert.deepEqual(done.changed, ['SOUL.md'])
    assert.match(done.error, /workspace-hygiene/)
    assert.equal(read('SOUL.md'), template('SOUL.md'))
    assert.equal(readFileSync(join(done.backup, 'SOUL.md'), 'utf8'), 'old soul')
    assert.equal(existsSync(join(home, SKILL)), false)

    writeFileSync(join(home, 'SOUL.md'), 'old soul')
    const all = await run.request('templates.updateAll', {})
    assert.deepEqual(all.updated, [])
    assert.deepEqual(all.failed.map((bot: { folder: string; written: string[] }) => [bot.folder, bot.written]), [['ops', []]])
    assert.match(all.failed[0].reason, /workspace-hygiene/)
    assert.equal(read('SOUL.md'), 'old soul')

    const cli = spawnSync(process.execPath, [CLI, 'install', 'ops', 'ops'], { encoding: 'utf8', env: process.env })
    assert.equal(cli.status, 1)
    assert.match(cli.stdout, /stopped: 0 file\(s\) written/)

    const view = await mountPanel('zh-Hant')
    await view.press({ type: 'ListItem', testId: 'ops' })
    await view.press({ type: 'Button', text: '套用範本…' })
    await view.press({ type: 'Button', text: '安裝' })
    assert.ok(view.find({ type: 'Callout', label: '只寫了一部分' }))
    assert.ok(view.find({ type: 'Text', text: '已寫入：SOUL.md。其他檔案沒有動。' }))
    assert.equal(view.find({ type: 'Badge', text: '已安裝' }), null)
  } finally {
    chmodSync(folder, 0o755)
  }
})

test('a bot that cannot be updated is named and the others are still updated', async () => {
  addBot('dispatcher', '統籌')
  shown = ['ops', 'dispatcher']
  mkdirSync(join(root, 'bots', 'dispatcher', 'SOUL.md'))
  const { updated, failed } = await run.request('templates.updateAll', {})
  assert.deepEqual(updated.map((bot: { folder: string }) => bot.folder), ['ops'])
  assert.deepEqual(failed.map((bot: { name: string }) => bot.name), ['統籌'])
  assert.match(failed[0].reason, /SOUL\.md/)
})

test('a bot whose template was removed is left alone', async () => {
  // Workspace cleanup was merged into Ops (Eddie, 2026-12-24); its bot stays as it is on a computer.
  addBot('workspace-cleanup', 'Workspace cleanup')
  writeFileSync(join(root, 'bots', 'workspace-cleanup', 'SOUL.md'), 'cleanup soul')
  shown = ['ops', 'workspace-cleanup']
  const { roles } = await run.request('templates.list', {})
  assert.equal(Object.values(roles).flat().some((bot) => (bot as { folder: string }).folder === 'workspace-cleanup'), false)
  const { updated, failed } = await run.request('templates.updateAll', {})
  assert.deepEqual(updated.map((bot: { folder: string }) => bot.folder), ['ops'])
  assert.deepEqual(failed, [])
  await assert.rejects(run.request('templates.install', { template: 'ops', bot: 'workspace-cleanup' }))
  await assert.rejects(run.request('templates.install', { template: 'workspace-cleanup', bot: 'workspace-cleanup' }))
  const cli = (...args: string[]) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', env: process.env })
  assert.equal(cli('install', 'ops', 'workspace-cleanup').status, 1)
  assert.equal(cli('install', 'workspace-cleanup', 'workspace-cleanup').status, 1)
  assert.equal(readFileSync(join(root, 'bots', 'workspace-cleanup', 'SOUL.md'), 'utf8'), 'cleanup soul')
  assert.equal(existsSync(join(root, 'backups', 'workspace-cleanup')), false)
})

test('a role without a bot offers to create one, never to overwrite another', async () => {
  const view = await mountPanel('zh-Hant')
  await view.press({ type: 'ListItem', testId: 'dispatcher' })
  assert.equal(view.find({ type: 'Button', text: '套用範本…' }), null)
  await view.press({ type: 'Button', text: '建立機器人' })
  const sent = calls.find((args) => args[1] === 'send') ?? []
  assert.ok(sent.includes('bot:Ops'))
  assert.ok(sent.at(-1)?.includes("orca bot create --offer --name 'Dispatcher'"))
  assert.deepEqual(calls.at(-1), ['terminal', 'close', '--terminal', 'term_test'])
  assert.equal(read('SOUL.md'), 'old soul')
  assert.deepEqual(view.errors, [])
})

test('the panel is in English elsewhere', async () => {
  const view = await mountPanel('en')
  await view.press({ type: 'ListItem', testId: 'dispatcher' })
  assert.ok(view.find({ type: 'Button', text: 'Create bot' }))
  assert.deepEqual(view.errors, [])
})

test('only bots Orca shows count, matched by name with or without a suffix or an old name', async () => {
  addBot('removed', '審計員')
  addBot('bot-3', '審計員')
  addBot('pull-request-review', 'PR 審查(code review)')
  addBot('release-notes', '發版審查[realease]')
  shown = ['ops', 'bot-3', 'pull-request-review', 'release-notes']
  const { version, bots, roles } = await run.request('templates.list', {})
  const folders = (id: string) => roles[id].map((bot: { folder: string }) => bot.folder)
  assert.match(version, /^\d+\.\d+\.\d+$/)
  assert.equal(bots.length, 4)
  assert.deepEqual(folders('auditor'), ['bot-3'])
  assert.deepEqual(folders('pr-review'), ['pull-request-review'])
  assert.deepEqual(folders('release-review'), ['release-notes'])
  assert.equal(roles['fix-pr-review'], undefined)
})

test('a bot of a removed role is left alone by the list, the panel, update-all and the command line', async () => {
  // The seven deactivated roles' templates were removed (Eddie, 2026-12-24: 「另外不需要的角色請一並移除掉」).
  const old = [['implementer', 'Implementer'], ['test-pr-review', 'Test PR review'], ['fix-auditor', 'Fix auditor']]
  for (const [folder, name] of old) {
    addBot(folder, name)
    mkdirSync(join(root, 'bots', folder, 'skills', 'kept'), { recursive: true })
    writeFileSync(join(root, 'bots', folder, 'SOUL.md'), `${name} soul`)
    writeFileSync(join(root, 'bots', folder, 'skills', 'kept', 'SKILL.md'), `${name} skill`)
  }
  shown = ['ops', ...old.map(([folder]) => folder)]
  const { templates, roles } = await run.request('templates.list', {})
  assert.equal(templates.length, 10)
  const held = Object.values(roles).flat().map((bot) => (bot as { folder: string }).folder)
  for (const [folder] of old) assert.equal(held.includes(folder), false, folder)
  const { updated, failed, soulDiffers, skipped } = await run.request('templates.updateAll', {})
  assert.deepEqual(failed, [])
  for (const list of [updated, soulDiffers, skipped]) {
    assert.deepEqual(list.map((bot: { folder: string }) => bot.folder), list.length ? ['ops'] : [])
  }
  const view = await mountPanel('en')
  await view.press({ type: 'Button', text: 'Update all' })
  assert.deepEqual(view.errors, [])
  const cli = (...args: string[]) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', env: process.env })
  assert.equal(cli().status, 0)
  for (const [folder] of old) {
    const refused = cli('install', folder, folder)
    assert.equal(refused.status, 1)
    assert.match(refused.stderr, /no such template/)
  }
  for (const [folder, name] of old) {
    assert.equal(readFileSync(join(root, 'bots', folder, 'SOUL.md'), 'utf8'), `${name} soul`)
    assert.equal(readFileSync(join(root, 'bots', folder, 'skills', 'kept', 'SKILL.md'), 'utf8'), `${name} skill`)
    assert.equal(existsSync(join(root, 'backups', folder)), false)
    assert.equal(existsSync(record(folder)), false)
  }
})

test("one role's template never goes into another role's bot", async () => {
  await assert.rejects(run.request('templates.install', { ...CHOICE, template: 'dispatcher' }))
  await assert.rejects(run.request('templates.create', { template: CHOICE.template, asker: CHOICE.bot }))
  assert.equal(read('SOUL.md'), 'old soul')
})

test('the worker answers every request the panel makes', async () => {
  const mounted = await mountWorker(worker)
  // An unknown template is refused by our handler before it runs anything; a missing handler says unknown_method.
  for (const name of Object.keys(worker.handlers(orca)).filter((entry) => !['templates.list', 'templates.updateAll', 'settings.check'].includes(entry))) {
    await assert.rejects(mounted.request(name as never, { template: 'none', bot: 'none' } as never), (error: Error) => {
      assert.ok(!`${(error as { code?: string }).code} ${error.message}`.includes('unknown_method'), name)
      return true
    })
  }
})

test('the picture is shown from a copy outside the plugin', async () => {
  const revealed: string[] = []
  const { path } = await worker.handlers(orca as never, async (file: string) => void revealed.push(file))['templates.picture']({
    template: 'auditor'
  })
  assert.equal(path, join(root, 'pictures', 'auditor.jpg'))
  assert.deepEqual(revealed, [path])
  assert.deepEqual(readFileSync(path), readFileSync(fileURLToPath(new URL('../assets/bots/auditor.jpg', import.meta.url))))
})

test('one bot that cannot be checked does not hide the others', async () => {
  try {
    rmSync(join(home, 'SOUL.md'))
    symlinkSync(join(root, 'outside'), join(home, 'SOUL.md'))
  } catch {
    return // Windows without the right to make links.
  }
  const { templates, roles } = await run.request('templates.list', {})
  assert.equal(templates.length, 10)
  assert.equal(roles['ops'][0].upToDate, false)
})

test('the sending terminal is closed even when the mail fails', async () => {
  sendFails = true
  await assert.rejects(run.request('templates.create', { template: 'dispatcher', asker: CHOICE.bot }), /not sent/)
  assert.deepEqual(calls.at(-1), ['terminal', 'close', '--terminal', 'term_test'])
})

test('the command line refuses another role unless forced', () => {
  const cli = (...args: string[]) =>
    spawnSync(process.execPath, [CLI, 'install', 'dispatcher', CHOICE.bot, ...args], { encoding: 'utf8', env: process.env })
  assert.equal(cli().status, 1)
  assert.equal(read('SOUL.md'), 'old soul')
  assert.equal(cli('--force').status, 0)
})

const teamSetup = (name: string, more: Record<string, unknown> = {}) => ({
  id: `id-${name}`, repoId: `id-${name}`, path: `/repos/${name}`, hostId: 'local', projectId: `github:elf-express/${name}`, displayName: name, ...more
})

test('a setting that differs from the team rules is listed with the command that fixes it', async () => {
  setups = [
    teamSetup('right', { worktreeBasePath: '.orca/worktrees' }),
    teamSetup('unset'),
    teamSetup('elsewhere', { worktreeBasePath: '/Users/x/orca/workspaces' }),
    // Not a team repo, and a team repo on another host whose cleanup this machine cannot read: neither is checked.
    { ...teamSetup('fork'), projectId: 'github:someone/fork' },
    teamSetup('remote', { hostId: 'ssh-1' })
  ]
  repos = [
    { id: 'id-right', workspaceCleanupPolicy: { mode: 'off' } },
    { id: 'id-unset', workspaceCleanupPolicy: { mode: 'off' } },
    { id: 'id-elsewhere' }
  ]
  skillshare = async () => ({ source: { path: root }, agents: { source: join(root, 'old-agents') } })
  const found = await run.request('settings.check', {})
  assert.deepEqual(found.problems, [
    { kind: 'worktree-location', project: 'unset', found: null, fix: 'orca project setup-update --setup id-unset --worktree-base-path .orca/worktrees' },
    { kind: 'worktree-location', project: 'elsewhere', found: '/Users/x/orca/workspaces', fix: 'orca project setup-update --setup id-elsewhere --worktree-base-path .orca/worktrees' },
    { kind: 'cleanup-on', project: 'elsewhere', found: null, fix: null },
    { kind: 'agents-source', project: null, found: join(root, 'old-agents'), fix: 'skillshare sync agents --force' }
  ])
  assert.equal(found.checked, 14)
  assert.deepEqual(found.unchecked, [])
})

test('a skillshare target without standard naming is listed with the command that sets it', async () => {
  skillshareTargets = async () => ({
    targets: [
      { name: 'claude', targetNaming: 'flat' },
      { name: 'codex', targetNaming: 'standard' },
      { name: "it's", targetNaming: 'prefixed' }
    ]
  })
  const found = await run.request('settings.check', {})
  assert.deepEqual(found.problems, [
    { kind: 'target-naming', project: null, found: 'claude: flat', fix: 'skillshare target \'claude\' --target-naming standard' },
    { kind: 'target-naming', project: null, found: "it's: prefixed", fix: "skillshare target 'it'\\''s' --target-naming standard" }
  ])
  // No targetNaming field: the naming cannot be read, so it is not taken as standard (the auto-update does the same).
  skillshareTargets = async () => ({ targets: [{ name: 'claude' }] })
  assert.deepEqual((await run.request('settings.check', {})).problems, [
    { kind: 'target-naming', project: null, found: 'claude: unknown', fix: "skillshare target 'claude' --target-naming standard" }
  ])
  skillshareTargets = async () => { throw new Error('command not found') }
  const unread = await run.request('settings.check', {})
  assert.deepEqual(unread.problems, [])
  assert.deepEqual(unread.unchecked, ['orca: no elf-express project on this computer', 'skillshare: command not found'])
})

test('right settings report nothing, and a tool that cannot be read is named instead of passing', async () => {
  setups = [teamSetup('right', { worktreeBasePath: '.orca/worktrees' })]
  repos = [{ id: 'id-right', workspaceCleanupPolicy: { mode: 'off' } }]
  assert.deepEqual(await run.request('settings.check', {}), { checked: 6, problems: [], unchecked: [] })
  skillshare = async () => { throw new Error('command not found') }
  const found = await run.request('settings.check', {})
  assert.deepEqual(found.problems, [])
  assert.deepEqual(found.unchecked, ['skillshare: command not found'])
  assert.equal(found.checked, 5)
})

test('a repo that does not ignore .orca/ is listed, and one git cannot read is named instead of passing', async () => {
  setups = [teamSetup('open', { worktreeBasePath: '.orca/worktrees' }), teamSetup('gone', { worktreeBasePath: '.orca/worktrees' })]
  repos = [{ id: 'id-open', workspaceCleanupPolicy: { mode: 'off' } }, { id: 'id-gone', workspaceCleanupPolicy: { mode: 'off' } }]
  ignores = async (path) => {
    if (path === '/repos/gone') throw new Error('not a git repository')
    return false
  }
  const found = await run.request('settings.check', {})
  assert.deepEqual(found.problems, [{ kind: 'orca-not-ignored', project: 'open', found: null, fix: null }])
  // Until the repo ignores .orca/ (or git can say so), the location is reported without a command to copy.
  setups = [teamSetup('open'), teamSetup('gone')]
  const unset = await run.request('settings.check', {})
  assert.deepEqual(unset.problems.filter((entry: any) => entry.kind === 'worktree-location').map((entry: any) => [entry.fix, entry.waits]), [[null, 'ignore'], [null, 'unchecked']])
  assert.deepEqual(found.unchecked, ['git: gone: not a git repository'])
  assert.equal(found.checked, 9)
})

test('a computer with no team project says the project checks did not run', async () => {
  setups = [{ ...teamSetup('fork'), projectId: 'github:someone/fork' }, teamSetup('remote', { hostId: 'ssh-1' })]
  const found = await run.request('settings.check', {})
  assert.deepEqual(found, { checked: 2, problems: [], unchecked: ['orca: no elf-express project on this computer'] })
})

test('a worktree whose node_modules is a link into another checkout is listed, wherever it sits', async () => {
  // Measured 2026-12-20: with node_modules shared through Orca, one worktree's pnpm install removed or swapped
  // the packages of the main checkout and of every other worktree, without an error.
  const main = join(root, 'repo')
  const linked = join(root, 'wt-linked')
  const nested = join(root, 'wt-nested')
  const own = join(root, 'wt-own')
  for (const path of [join(main, 'node_modules'), linked, join(nested, 'apps', 'web'), join(own, 'node_modules'), join(own, '.git')]) {
    mkdirSync(path, { recursive: true })
  }
  try {
    symlinkSync(join(main, 'node_modules'), join(linked, 'node_modules'))
    symlinkSync(join(main, 'node_modules'), join(nested, 'apps', 'web', 'node_modules'))
    // A link under a dot folder or inside node_modules is not the worktree's own install.
    symlinkSync(join(main, 'node_modules'), join(own, '.git', 'node_modules'))
    symlinkSync(join(main, 'node_modules'), join(own, 'node_modules', 'node_modules'))
  } catch {
    return // Windows without the right to make links.
  }
  setups = [teamSetup('web', { path: main, worktreeBasePath: '.orca/worktrees' })]
  repos = [{ id: 'id-web', workspaceCleanupPolicy: { mode: 'off' } }]
  worktrees = {
    [main]: {
      truncated: false,
      worktrees: [
        { path: main, isMainWorktree: true, hostId: 'local' },
        { path: linked, isMainWorktree: false, hostId: 'local' },
        { path: nested, isMainWorktree: false, hostId: 'local' },
        { path: own, isMainWorktree: false, hostId: 'local' },
        // Orca can still list a worktree whose folder was removed: there is nothing in it to share.
        { path: join(root, 'wt-gone'), isMainWorktree: false, hostId: 'local' }
      ]
    }
  }
  const found = await run.request('settings.check', {})
  const links = [join(linked, 'node_modules'), join(nested, 'apps', 'web', 'node_modules')]
  assert.deepEqual(found.problems, links.map((path) => ({ kind: 'shared-node-modules', project: 'web', found: path, fix: unlinkCommand(path) })))
  assert.deepEqual(found.unchecked, [])
  assert.equal(found.checked, 6)
  assert.ok(calls.some((args) => args.join(' ') === `worktree list --repo path:${main} --limit 100000`))
  // The command removes the link and nothing it points at: the main checkout keeps its packages.
  writeFileSync(join(main, 'node_modules', 'kept.txt'), 'kept')
  // The Windows command is for PowerShell, which these tests do not run (not tested on Windows yet).
  if (process.platform === 'win32') return
  for (const problem of found.problems) {
    assert.equal(spawnSync('sh', ['-c', problem.fix]).status, 0)
    assert.ok(!existsSync(problem.found))
  }
  assert.equal(readFileSync(join(main, 'node_modules', 'kept.txt'), 'utf8'), 'kept')
})

test('the unlink command never recurses and keeps the path as text, whatever the repo named its folders', () => {
  // A contributor chooses folder names: shell expansion, backticks and every quote character must stay text.
  const path = "/w/$(touch pwned)/`id`/it's/node_modules"
  assert.equal(unlinkCommand(path, 'darwin'), `rm '/w/$(touch pwned)/\`id\`/it'\\''s/node_modules'`)
  assert.equal(
    unlinkCommand("C:\\w\\$(calc)\\`$x\\it's\\a\u2018b\u2019c\u201Ad\u201Be\\node_modules", 'win32'),
    "(Get-Item -LiteralPath 'C:\\w\\$(calc)\\`$x\\it''s\\a\u2018\u2018b\u2019\u2019c\u201A\u201Ad\u201B\u201Be\\node_modules' -Force).Delete()"
  )
  for (const platform of ['darwin', 'linux', 'win32']) {
    assert.ok(!/ -r| -rf|\/s|\$true|\/'?$/.test(unlinkCommand('/w/node_modules', platform)))
  }
  if (process.platform === 'win32') return
  // Run through sh: the $(...) and backticks in the name are not executed, and only the link goes.
  const folder = join(root, '$(touch pwned)', "it's")
  mkdirSync(join(root, 'target'), { recursive: true })
  mkdirSync(folder, { recursive: true })
  symlinkSync(join(root, 'target'), join(folder, 'node_modules'))
  assert.equal(spawnSync('sh', ['-c', unlinkCommand(join(folder, 'node_modules'))], { cwd: root }).status, 0)
  assert.ok(!existsSync(join(folder, 'node_modules')))
  assert.ok(existsSync(join(root, 'target')))
  assert.ok(!existsSync(join(root, 'pwned')))
})

test('a folder that cannot be read names the project instead of passing, and keeps the links found before it', async () => {
  if (process.platform === 'win32' || process.getuid?.() === 0) return // No unreadable folders here.
  const main = join(root, 'repo')
  const linked = join(root, 'wt-linked')
  const locked = join(root, 'wt-locked', 'apps')
  mkdirSync(join(main, 'node_modules'), { recursive: true })
  mkdirSync(linked, { recursive: true })
  mkdirSync(locked, { recursive: true })
  symlinkSync(join(main, 'node_modules'), join(linked, 'node_modules'))
  chmodSync(locked, 0o000)
  try {
    setups = [teamSetup('web', { path: main, worktreeBasePath: '.orca/worktrees' })]
    repos = [{ id: 'id-web', workspaceCleanupPolicy: { mode: 'off' } }]
    worktrees = {
      [main]: {
        truncated: false,
        worktrees: [
          { path: linked, isMainWorktree: false, hostId: 'local' },
          { path: join(root, 'wt-locked'), isMainWorktree: false, hostId: 'local' }
        ]
      }
    }
    const found = await run.request('settings.check', {})
    assert.deepEqual(found.problems.map((entry: any) => entry.found), [join(linked, 'node_modules')])
    assert.equal(found.unchecked.length, 1)
    assert.match(found.unchecked[0], /^orca: web: EACCES/)
    assert.equal(found.checked, 5)
  } finally {
    chmodSync(locked, 0o755)
  }
})

test('a worktree list that is cut short or cannot be read is named instead of passing', async () => {
  setups = [teamSetup('cut', { worktreeBasePath: '.orca/worktrees' }), teamSetup('broken', { worktreeBasePath: '.orca/worktrees' })]
  repos = [{ id: 'id-cut', workspaceCleanupPolicy: { mode: 'off' } }, { id: 'id-broken', workspaceCleanupPolicy: { mode: 'off' } }]
  worktrees = (repo: string) => {
    if (repo === '/repos/broken') throw new Error('runtime_unavailable')
    return { truncated: true, worktrees: [] }
  }
  const found = await run.request('settings.check', {})
  assert.deepEqual(found.problems, [])
  assert.deepEqual(found.unchecked, ['orca: cut: worktree list was cut short', 'orca: broken: runtime_unavailable'])
  assert.equal(found.checked, 8)
})

test('worktrees of a repo that is not the team\'s, or on another host, are not read', async () => {
  setups = [{ ...teamSetup('fork'), projectId: 'github:someone/fork' }, teamSetup('remote', { hostId: 'ssh-1' })]
  await run.request('settings.check', {})
  assert.ok(!calls.some((args) => args[0] === 'worktree'))
})

test('the panel checks the settings on request and shows what to fix', async () => {
  setups = [teamSetup('nginxWebUI')]
  repos = [{ id: 'id-nginxWebUI', workspaceCleanupPolicy: { mode: 'off' } }]
  ignores = async () => false
  const view = await mountPanel('zh-Hant')
  await view.press({ type: 'Button', text: '檢查設定' })
  assert.ok(view.find({ type: 'Callout', label: '設定與團隊規範不同 (2)' }))
  assert.ok(view.find({ type: 'Text', text: 'nginxWebUI：這個 repo 的主工作樹沒有忽略 .orca/。在它的 .gitignore 加一行 .orca/ 並合併，發版後把主工作樹更新到那一版（只合進 dev 還不算），再改工作樹位置' }))
  // Without .orca/ ignored there is no command to copy, and the text says to fix the item above first.
  assert.ok(view.find({ type: 'Text', text: 'nginxWebUI：工作樹位置沒有設成 .orca/worktrees（目前：沒設，沿用全域）。先處理上一項（.gitignore 加 .orca/），才會給出修正指令' }))
  assert.ok(!view.find({ type: 'CodeView' }))
  // When git could not read the repo there is no item above to point at: the text sends the reader to 'Could not check'.
  ignores = async () => { throw new Error('not a git repository') }
  await view.press({ type: 'Button', text: '檢查設定' })
  assert.ok(view.find({ type: 'Text', text: 'nginxWebUI：工作樹位置沒有設成 .orca/worktrees（目前：沒設，沿用全域）。git 讀不到這個 repo（見「沒檢查到」），確認它主工作樹的 .gitignore 有 .orca/ 後再檢查一次，才會給出修正指令' }))
  assert.ok(!view.find({ type: 'CodeView' }))
  setups = [teamSetup('nginxWebUI', { worktreeBasePath: '.orca/worktrees' })]
  ignores = async () => true
  await view.press({ type: 'Button', text: '檢查設定' })
  assert.ok(view.find({ type: 'Text', text: '6 項設定都符合團隊規範。' }))
  assert.deepEqual(view.errors, [])
})

test('the panel shows each shared node_modules on its own line', async () => {
  const main = join(root, 'repo')
  mkdirSync(join(main, 'node_modules'), { recursive: true })
  mkdirSync(join(root, 'wt-a'), { recursive: true })
  mkdirSync(join(root, 'wt-b'), { recursive: true })
  try {
    symlinkSync(join(main, 'node_modules'), join(root, 'wt-a', 'node_modules'))
    symlinkSync(join(main, 'node_modules'), join(root, 'wt-b', 'node_modules'))
  } catch {
    return // Windows without the right to make links.
  }
  setups = [teamSetup('nginxWebUI', { path: main, worktreeBasePath: '.orca/worktrees' })]
  repos = [{ id: 'id-nginxWebUI', workspaceCleanupPolicy: { mode: 'off' } }]
  worktrees = {
    [main]: {
      truncated: false,
      worktrees: [
        { path: join(root, 'wt-a'), isMainWorktree: false, hostId: 'local' },
        { path: join(root, 'wt-b'), isMainWorktree: false, hostId: 'local' }
      ]
    }
  }
  const view = await mountPanel('zh-Hant')
  await view.press({ type: 'Button', text: '檢查設定' })
  assert.ok(view.find({ type: 'Callout', label: '設定與團隊規範不同 (2)' }))
  for (const folder of ['wt-a', 'wt-b']) {
    const path = join(root, folder, 'node_modules')
    assert.ok(view.find({
      type: 'Text',
      text: `nginxWebUI：這個工作樹的 node_modules 連到別的地方（${path}），一個工作樹安裝套件，會改到主目錄和其他工作樹的套件。到 Orca 的專案設定，把 node_modules 從「工作樹共用路徑」拿掉；repo 的 orca.yaml 的 worktree.sharedDirectories 有列它的話，也要開單拿掉。設定拿掉後，用下面的指令刪掉這個連結（Windows 請在 PowerShell 執行）：它只刪連結，不會動到主目錄的套件。不要用 rm -r、不要在路徑後面加 /，Windows 也不要用 Remove-Item -Recurse，那樣會刪掉主目錄的套件。刪掉後在這個工作樹重新安裝套件`
    }))
    assert.ok(view.find({ type: 'CodeView', code: unlinkCommand(path), language: process.platform === 'win32' ? 'powershell' : 'bash' }))
  }
  assert.deepEqual(view.errors, [])
})
