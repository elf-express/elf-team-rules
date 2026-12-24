#!/usr/bin/env node
// The same templates as the plugin's panel, from a terminal. Like the panel's update-all it writes the skill
// files only: it never replaces SOUL.md and skips a skill file the bot changed itself. Only the panel, one bot
// at a time after its preview, writes those (Eddie, 2026-12-24); there is no option here to force it.
//   node extras/orca-bots/cli.mjs                                   list templates and bots
//   node extras/orca-bots/cli.mjs install <template> <bot> [--dry-run] [--force]
//   --force installs even when the bot's name is not this role
import { botsForTemplate, install, listBots, loadTemplates, planInstall } from './worker/templates.mjs'

const USAGE = [
  'usage: node extras/orca-bots/cli.mjs [install <template> <bot> [--dry-run] [--force]]',
  '  install writes the skill files only. It never replaces SOUL.md and skips a skill file the bot changed',
  '  itself (or that has no record of being written); apply those in the panel, one bot at a time, after the preview.',
  '  --dry-run  shows what install would do and writes nothing',
  "  --force    installs even when the bot's name is not this role"
].join('\n')

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const force = args.includes('--force')
const [command, template, bot, ...extra] = args.filter((arg) => arg !== '--dry-run' && arg !== '--force')

/** What install does with one file, as the panel's update-all would. */
const action = ({ path, status, edited }) =>
  status === 'same' ? 'same' : path === 'SOUL.md' ? 'kept' : edited ? 'skipped' : status

try {
  if (command === '--help' || command === '-h') {
    console.log(USAGE)
  } else if (command === undefined && !dryRun && !force) {
    console.log('Templates:')
    for (const { id, translations } of loadTemplates()) {
      console.log(`  ${id}  ${translations['zh-Hant'].name}`)
    }
    console.log('Bots on this computer:')
    for (const { folder, name } of listBots()) {
      console.log(`  ${folder}  ${name}`)
    }
  } else if (command === 'install' && template && bot && extra.length === 0) {
    const role = loadTemplates().find((entry) => entry.id === template)
    const named = listBots().find((entry) => entry.folder === bot)
    if (role && named && !force && botsForTemplate(role, [named]).length === 0) {
      throw new Error(`${bot} (${named.name}) is not a bot for ${template}; --force installs anyway`)
    }
    for (const file of planInstall(template, bot).files) {
      const shown = action(file)
      const note =
        shown === 'kept'
          ? '  (differs from the template; SOUL.md is replaced only in the panel, after its preview)'
          : shown === 'skipped'
            ? '  (the bot changed it, or there is no record of writing it; apply it in the panel after its preview)'
            : ''
      console.log(`${shown.padEnd(8)} ${file.path}${note}`)
    }
    if (dryRun) {
      console.log('dry run: nothing was written')
    } else {
      const { changed, backup, soulDiffers, skipped, error, recordError } = install(template, bot, { soul: false, ownEdits: false })
      const where = backup ? `, previous version in ${backup}` : ''
      if (error) {
        console.error(`error: ${error}`)
        console.log(`stopped: ${changed.length} file(s) written before it${changed.length ? ` (${changed.join(', ')})` : ''}${where}; the rest was left as it was`)
        process.exitCode = 1
      } else {
        console.log(`done: ${changed.length} file(s) written${where}`)
      }
      if (soulDiffers || skipped.length > 0) {
        console.log(`not written: ${[...(soulDiffers ? ['SOUL.md'] : []), ...skipped].join(', ')}; open this bot in the panel to see the preview`)
      }
      if (recordError) {
        console.error(`warning: the record of what was written could not be saved (${recordError}); next time these files count as changed by the bot and are skipped and listed`)
        process.exitCode = 1
      }
    }
  } else {
    console.error(USAGE)
    process.exitCode = 1
  }
} catch (error) {
  console.error(`error: ${error.message}`)
  process.exitCode = 1
}
