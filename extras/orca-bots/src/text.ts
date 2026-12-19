// Panel words in Orca's UI language. Templates are written in English and carry their own zh-Hant.
import { env } from 'orca'
import type { Category, Template, TemplateText } from './protocol'

const EN = {
  title: 'ELF bot templates',
  search: 'Search templates',
  updateAll: 'Update all',
  updateAllHelp: 'Checks every created bot and updates the ones that differ from the template. Old files are backed up.',
  updatedAll: 'Updated',
  nothingToUpdate: 'Every created bot already matches its template.',
  notUpdated: 'Not updated',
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
  teamSkill: 'Team skill, loaded when a step needs it',
  openLink: 'Open the share link',
  ready: 'Created',
  outdated: 'Update available',
  missing: 'Not created',
  renameBadge: 'Rename it',
  renameHelp: 'This bot still has the English name from the card. Handovers and the missing-role check look for the team name, so rename it in Orca to',
  renameTail: ' (its folder stays).',
  yourBot: 'Your bot',
  several: 'Several bots have this role. Pick one:',
  noneYet: 'There is no bot for this role yet.',
  createHelp:
    'Orca only creates a bot when you accept its card. Pick a bot to show you the card; it opens a new chat with it.',
  asker: 'Bot that shows the card',
  create: 'Create bot',
  asked: 'Asked. Open its newest chat, press Create bot on the card, then refresh here to install the role. The card uses the English name so the bot folder gets a readable name; rename the bot afterwards, and the folder stays.',
  noBot: 'This computer has no bot yet. Create the first one with + next to Bots in the sidebar.',
  picture: 'Show the picture file',
  pictureHelp: 'A plugin cannot set a bot picture. Drop this file on the picture in the bot settings.',
  refresh: 'Refresh',
  preview: 'Update from template…',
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
  updateAll: '一鍵更新',
  updateAllHelp: '檢查每個已建立的機器人，只更新和範本不同的；舊檔會備份。',
  updatedAll: '已更新',
  nothingToUpdate: '已建立的機器人都和範本一致，不用更新。',
  notUpdated: '沒有更新',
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
  teamSkill: '團隊 skill，做到那一步才載入',
  openLink: '開啟分享連結',
  ready: '已建立',
  outdated: '可更新',
  missing: '尚未建立',
  renameBadge: '名稱未改',
  renameHelp: '這個機器人還是卡片上的英文名稱。交棒和缺角色檢查照團隊名稱找人，沒改會找不到。到 Orca 把名稱改成',
  renameTail: '，資料夾不會變。',
  yourBot: '你的機器人',
  several: '有好幾個機器人是這個角色，請選一個：',
  noneYet: '這個角色還沒有機器人。',
  createHelp: 'Orca 規定要由你按卡片才會建立機器人。選一個機器人替你出卡，它會開一個新對話。',
  asker: '由哪個機器人出卡',
  create: '建立機器人',
  asked: '已送出。到它最新的對話，在卡片上按建立，再回來按重新整理，安裝角色內容。卡片用英文名稱，資料夾才有看得懂的名字；建立後再把名稱改成中文，資料夾不會跟著改。',
  noBot: '這台電腦還沒有機器人。請先用側欄「機器人」旁的 + 建立第一個。',
  picture: '顯示頭像檔案',
  pictureHelp: '插件不能替機器人設定頭像。請把這個檔案拖到機器人設定的頭像上。',
  refresh: '重新整理',
  preview: '套用範本…',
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
