// What the panel asks of Orca itself, through the `orca` command: which bots it shows, and a card for a new one.
import { execFile } from 'node:child_process'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { botsDir, listBots } from './templates.mjs'

const run = promisify(execFile)

export async function orca(...args) {
  let out
  try {
    out = (await run('orca', [...args, '--json'], { timeout: 30_000 })).stdout
  } catch (error) {
    // The command prints its reason as JSON and exits 1.
    out = error.stdout
    if (!out) {
      throw new Error(`orca ${args[0]} ${args[1]}: ${error.code === 'ENOENT' ? 'command not found' : error.message}`)
    }
  }
  const { ok, result, error } = JSON.parse(out)
  if (!ok) {
    throw new Error(error?.message ?? `orca ${args[0]} ${args[1]} failed`)
  }
  return result
}

/** The bots in Orca's sidebar, with their folders; not the folders that removed bots left behind. */
export async function shownBots(call = orca) {
  const { bots } = await call('bot', 'list')
  const ids = new Set(bots.map((bot) => bot.id))
  return listBots().filter((bot) => ids.has(bot.id))
}

/** The official way to a new bot: a bot proposes it, and Orca's card creates it when the owner accepts. */
export function offerCommand(template) {
  // The English name is the bot's name: handovers look it up, and Orca names the folder after it
  // (a Chinese name gives bot-2, bot-3…). Eddie, 2026-12-20.
  const quote = (value) => `'${value.replaceAll("'", `'\\''`)}'`
  return [
    'orca bot create --offer',
    `--name ${quote(template.name)}`,
    `--purpose ${quote(template.line)}`,
    ...(template.basedOn ? [`--template ${template.basedOn}`] : []),
    `--watches ${quote(template.watches)}`,
    `--does ${quote(template.does)}`,
    `--reports ${quote(template.reports)}`
  ].join(' ')
}

/** Asks `bot` to show the card in a new chat. Mail needs a sender, so a terminal is opened and closed. */
export async function askForCard(template, bot, call = orca) {
  const zh = template.translations['zh-Hant']
  const { terminal } = await call(
    'terminal', 'create', '--worktree', `path:${join(botsDir(), bot.folder)}`, '--title', 'ELF bot templates'
  )
  try {
    await call(
      'orchestration', 'send', '--from', terminal.handle, '--to', `bot:${bot.name}`, '--type', 'handoff',
      '--chat', 'new', '--subject', `建立機器人：${zh.name}`,
      '--body',
      `你的主人在「ELF 機器人範本」面板按了「建立機器人」。請在這個對話執行下面這一條指令，照抄不要改，它會顯示建立「${zh.name}」的卡給主人按。\n` +
        `只出卡：不要自己建立資料夾，不要改其他東西。出卡後不用回覆這則訊息（送出它的終端機已經關閉）；失敗時在這個對話回報錯誤原文。\n\n${offerCommand(template)}`
    )
  } finally {
    await call('terminal', 'close', '--terminal', terminal.handle).catch(() => {})
  }
}

/** Shows the role's picture in the file manager, to drop into the bot's picture in Orca. */
export async function revealPicture(path) {
  if (process.platform === 'darwin') {
    await run('open', ['-R', path])
  }
}
