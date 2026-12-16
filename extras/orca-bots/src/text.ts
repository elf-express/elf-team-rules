// Panel words in Orca's UI language. Templates are written in English and carry their own zh-Hant.
import { env } from 'orca'
import type { Category, Template, TemplateText } from './protocol'

const EN = {
  title: 'ELF bot templates',
  search: 'Search templates',
  all: 'All',
  noMatch: 'No template matches',
  loading: 'Loading templates',
  back: 'All templates',
  team: 'ELF EXPRESS team',
  inItsChat: 'In its chat',
  firstChat: 'What it does first',
  watches: 'Watches',
  does: 'Does',
  reports: 'Reports',
  comesWith: 'Comes with',
  off: 'Set up in Orca, starts off',
  connect: 'Connect in Orca',
  ability: 'Ability',
  openLink: 'Open the share link',
  create: '1. Create the bot in Orca',
  createHelp:
    'Skip this when you already have one. Ask any of your bots to run this command, then accept the card it shows. Running it yourself outside a bot chat does not work.',
  use: '2. Use the template',
  bot: 'Bot to install into',
  noBot: 'No bot on this computer yet. Create one first.',
  refresh: 'Refresh',
  preview: 'Use template…',
  install: 'Install',
  cancel: 'Cancel',
  confirm: 'This is what changes. Memory, name and picture stay.',
  add: 'New',
  same: 'No change',
  replace: 'Replaced, old one is backed up',
  currentSoul: 'SOUL.md now',
  nextSoul: 'SOUL.md after',
  upToDate: 'This bot already matches the template.',
  installed: 'Installed',
  backup: 'Previous version:',
  failed: 'That did not work'
}

const ZH: typeof EN = {
  title: 'ELF 機器人範本',
  search: '搜尋範本',
  all: '全部',
  noMatch: '沒有符合的範本',
  loading: '正在載入範本',
  back: '所有範本',
  team: '由 ELF EXPRESS 團隊提供',
  inItsChat: '在其聊天中',
  firstChat: '一開始會做的事',
  watches: '看什麼',
  does: '做什麼',
  reports: '在哪裡回報',
  comesWith: '內含',
  off: '在 Orca 設定，預設關閉',
  connect: '在 Orca 連線',
  ability: '能力',
  openLink: '開啟分享連結',
  create: '1. 在 Orca 建立機器人',
  createHelp:
    '已經有了就跳過。請任一個機器人執行這行指令，再按它顯示的卡片建立。自己在機器人聊天以外執行沒有作用。',
  use: '2. 使用範本',
  bot: '要安裝到哪個機器人',
  noBot: '這台電腦還沒有機器人，請先建立。',
  refresh: '重新整理',
  preview: '使用範本…',
  install: '安裝',
  cancel: '取消',
  confirm: '以下是會變更的檔案。記憶、名稱與圖片不會動。',
  add: '新增',
  same: '沒有變更',
  replace: '取代，舊檔會備份',
  currentSoul: '目前的 SOUL.md',
  nextSoul: '安裝後的 SOUL.md',
  upToDate: '這個機器人已經和範本一致。',
  installed: '已安裝',
  backup: '先前的版本：',
  failed: '沒有成功'
}

const CATEGORY_EN: Record<Category, string> = {
  coding: 'Coding',
  releases: 'Releases & CI',
  support: 'Support & triage',
  planning: 'Planning & docs',
  ops: 'Ops',
  personal: 'Personal assistant'
}
const CATEGORY_ZH: Record<Category, string> = {
  coding: '程式設計',
  releases: '發布與 CI',
  support: '支援與分類',
  planning: '規劃與文件',
  ops: '維運',
  personal: '個人助理'
}

const chinese = (): boolean => env.locale.toLowerCase().startsWith('zh')

export const words = (): typeof EN => (chinese() ? ZH : EN)
export const categoryName = (category: Category): string =>
  (chinese() ? CATEGORY_ZH : CATEGORY_EN)[category]

export function shown(template: Template): TemplateText & { schedules: { when: string; what: string }[] } {
  const zh = chinese() ? template.translations['zh-Hant'] : null
  return {
    ...(zh ?? template),
    schedules: template.schedules.map((schedule) => zh?.schedules?.[schedule.id] ?? schedule)
  }
}
