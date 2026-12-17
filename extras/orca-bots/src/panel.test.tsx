// `orca plugin test extras/orca-bots`: the real worker on a temporary bots folder, never ~/.orca.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, assert, beforeEach, mockHost, mount, mountWorker, test } from 'orca/testing'
import * as worker from '../worker/main.mjs'
import * as panel from './panel'

let root: string
let home: string
const read = (path: string): string => readFileSync(join(home, path), 'utf8')
const KEPT = ['AGENTS.md', 'CLAUDE.md', 'MEMORY.md', 'memory/a.md', 'skills/own/SKILL.md']
const CLI = fileURLToPath(new URL('../cli.mjs', import.meta.url))
const CHOICE = { template: 'workspace-cleanup', bot: 'workspace-cleanup' }
const SKILL = 'skills/workspace-hygiene/SKILL.md'

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'elf-bots-'))
  process.env.ORCA_BOTS_DIR = join(root, 'bots')
  process.env.ORCA_BOT_BACKUP_DIR = join(root, 'backups')
  home = join(root, 'bots', 'workspace-cleanup')
  mkdirSync(join(home, 'memory'), { recursive: true })
  mkdirSync(join(home, 'skills', 'own'), { recursive: true })
  for (const path of KEPT) writeFileSync(join(home, path), 'keep')
  writeFileSync(join(home, 'bot.json'), '{"name":"工作區清理"}')
  writeFileSync(join(home, 'SOUL.md'), 'old soul')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

test('every template is valid and has the team roles', async () => {
  const { templates } = await (await mountWorker(worker)).request('templates.list', {})
  assert.deepEqual(
    templates.map((template) => template.id),
    [
      'auditor', 'bug-investigation', 'dispatcher', 'fix-auditor', 'fix-implementer', 'fix-pr-review',
      'implementer', 'pr-review', 'release-review', 'security-check', 'spec-drafting', 'test-auditor',
      'test-driver', 'test-implementer', 'test-pr-review', 'uiux-designer', 'workspace-cleanup'
    ]
  )
})

test('a plan writes nothing; an install writes only its own files and backs up', async () => {
  const run = await mountWorker(worker)
  const { files } = await run.request('templates.plan', CHOICE)
  assert.deepEqual(files.map((file) => [file.path, file.status]), [['SOUL.md', 'replace'], [SKILL, 'add']])
  assert.equal(read('SOUL.md'), 'old soul')
  assert.equal(existsSync(join(root, 'backups')), false)

  const { changed, backup } = await run.request('templates.install', CHOICE)
  assert.deepEqual(changed, ['SOUL.md', SKILL])
  assert.equal(read('SOUL.md'), files[0].next)
  assert.equal(read(SKILL), files[1].next)
  assert.equal(readFileSync(join(backup ?? '', 'SOUL.md'), 'utf8'), 'old soul')
  for (const path of KEPT) assert.equal(read(path), 'keep')
  assert.equal(read('bot.json'), '{"name":"工作區清理"}')

  assert.deepEqual(await run.request('templates.install', CHOICE), { changed: [], backup: null })
  assert.equal(readdirSync(join(root, 'backups', 'workspace-cleanup')).length, 1)
})

test('an unknown bot, a path and an unknown template are refused', async () => {
  const run = await mountWorker(worker)
  for (const choice of [
    { ...CHOICE, bot: 'missing' },
    { ...CHOICE, bot: '../bots/workspace-cleanup' },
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
  await assert.rejects((await mountWorker(worker)).request('templates.install', CHOICE))
  assert.equal(readFileSync(join(root, 'outside'), 'utf8'), 'outside')
  assert.equal(read('SOUL.md'), 'old soul')
})

test('the command line lists, previews without writing, installs, and fails on bad input', () => {
  const cli = (...args: string[]) =>
    spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', env: process.env })
  const list = cli()
  assert.equal(list.status, 0, list.stderr)
  assert.ok(list.stdout.includes('workspace-cleanup  工作區清理'))

  const choice = ['install', CHOICE.template, CHOICE.bot]
  assert.equal(cli(...choice, '--dry-run').status, 0)
  assert.equal(read('SOUL.md'), 'old soul')
  assert.equal(cli(...choice).status, 0)
  assert.notEqual(read('SOUL.md'), 'old soul')

  for (const bad of [['install', CHOICE.template, 'missing'], ['install', CHOICE.template], ['--dry-run']]) {
    assert.equal(cli(...bad).status, 1, bad.join(' '))
  }
})

async function mountPanel(locale: string) {
  const run = await mountWorker(worker)
  const ask = (name: string) => (input: unknown) => run.request(name as 'templates.plan', input as typeof CHOICE)
  const host = mockHost({
    requests: {
      'templates.list': ask('templates.list'),
      'templates.plan': ask('templates.plan'),
      'templates.install': ask('templates.install')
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
  await view.type({ type: 'Input', label: '搜尋範本' }, '審計')
  assert.equal(view.findAll({ type: 'ListItem' }).length, 1)
  await view.type({ type: 'Input', label: '搜尋範本' }, '', { replace: true })

  await view.press({ type: 'ListItem', label: '工作區清理' })
  assert.ok(view.find({ text: '每週五下午 4 點' }) ?? view.find({ type: 'ListItem', label: '每週五下午 4 點' }))
  assert.equal(view.valueOf({ type: 'Select', label: '要安裝到哪個機器人' }), 'workspace-cleanup')
  await view.press({ type: 'Button', text: '使用範本…' })
  assert.equal(read('SOUL.md'), 'old soul')
  await view.press({ type: 'Button', text: '安裝' })
  assert.notEqual(read('SOUL.md'), 'old soul')
  assert.ok(view.find({ type: 'Badge', text: '已安裝' }))
  assert.deepEqual(view.errors, [])
  assert.deepEqual(view.warnings, [])
})

test('the panel is in English elsewhere, and does not guess a bot for another role', async () => {
  const view = await mountPanel('en')
  await view.press({ type: 'ListItem', label: 'Auditor' })
  assert.equal(view.valueOf({ type: 'Select', label: 'Bot to install into' }) || '', '')
  assert.deepEqual(view.errors, [])
})
