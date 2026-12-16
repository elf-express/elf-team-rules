#!/usr/bin/env node
// The same install as the plugin's panel, from a terminal.
//   node extras/orca-bots/cli.mjs                                   list templates and bots
//   node extras/orca-bots/cli.mjs install <template> <bot> [--dry-run]
import { install, listBots, loadTemplates, planInstall } from './worker/templates.mjs'

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const [command, template, bot, ...extra] = args.filter((arg) => arg !== '--dry-run')

try {
  if (command === undefined && !dryRun) {
    console.log('Templates:')
    for (const { id, translations } of loadTemplates()) {
      console.log(`  ${id}  ${translations['zh-Hant'].name}`)
    }
    console.log('Bots on this computer:')
    for (const { folder, name } of listBots()) {
      console.log(`  ${folder}  ${name}`)
    }
  } else if (command === 'install' && template && bot && extra.length === 0) {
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
    console.error('usage: node extras/orca-bots/cli.mjs [install <template> <bot> [--dry-run]]')
    process.exitCode = 1
  }
} catch (error) {
  console.error(`error: ${error.message}`)
  process.exitCode = 1
}
