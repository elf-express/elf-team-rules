#!/usr/bin/env node
// The same install as the plugin's panel, from a terminal.
//   node extras/orca-bots/cli.mjs                                   list templates and bots
//   node extras/orca-bots/cli.mjs install <template> <bot> [--dry-run] [--force]
//   --force installs even when the bot's name is not this role
import { botsForTemplate, install, listBots, loadTemplates, planInstall } from './worker/templates.mjs'

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const force = args.includes('--force')
const [command, template, bot, ...extra] = args.filter((arg) => arg !== '--dry-run' && arg !== '--force')

try {
  if (command === undefined && !dryRun && !force) {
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
    for (const { status, path } of planInstall(template, bot).files) {
      console.log(`${status.padEnd(8)} ${path}`)
    }
    if (dryRun) {
      console.log('dry run: nothing was written')
    } else {
      const { changed, backup } = install(template, bot)
      console.log(`done: ${changed.length} file(s) written${backup ? `, previous version in ${backup}` : ''}`)
    }
  } else {
    console.error('usage: node extras/orca-bots/cli.mjs [install <template> <bot> [--dry-run] [--force]]')
    process.exitCode = 1
  }
} catch (error) {
  console.error(`error: ${error.message}`)
  process.exitCode = 1
}
