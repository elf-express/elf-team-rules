// Panel words in Orca's UI language. Templates are written in English and carry their own zh-Hant.
import { env } from 'orca'
import type { Category, Template, TemplateText } from './protocol'

const EN = {
  title: 'ELF bot templates',
  search: 'Search templates',
  updateAll: 'Update all',
  updateAllHelp:
    'Updates the skill files of every created bot from its template. It never replaces SOUL.md, and it skips a skill file the bot changed itself: open such a bot and apply its template after the preview. Old files are backed up.',
  updatedAll: (count: number) => `Skill files updated in ${count} bot(s)`,
  soulDiffers: (count: number) => `SOUL.md differs from the template in ${count} bot(s)`,
  soulDiffersHelp: 'Update all does not replace SOUL.md. Open each bot below, look at the preview and apply its template.',
  skippedFiles: (count: number) => `Skipped ${count} skill file(s) the bot changed itself`,
  skippedHelp:
    'These files were left as they are: the bot changed them, or the plugin has no record of writing them. Open each bot, look at the preview and decide whether to apply its template.',
  nothingToUpdate: 'Every created bot already matches its template.',
  notUpdated: 'Not updated',
  checkSettings: 'Check settings',
  checkSettingsHelp: "Compares this computer's Orca and skillshare settings with the team rules. Changes nothing.",
  settingsWrong: 'Settings differ from the team rules',
  settingsRight: (count: number) => `All ${count} settings match the team rules.`,
  settingsUnchecked: 'Could not check',
  settingFix: 'Command that fixes it',
  settingOf: (project: string, message: string) => `${project}: ${message}`,
  orcaNotIgnored:
    "the repo's main checkout does not ignore .orca/. Add a line .orca/ to its .gitignore and merge it; after the release, update the main checkout to that version (merging into dev alone is not enough), then change the worktree location",
  locationWaits: '. Fix the item above first (add .orca/ to .gitignore); the command to fix this is shown after that',
  locationUnchecked:
    ". git could not read this repo (see 'Could not check'); make sure the .gitignore of its main checkout has .orca/, then check again to get the command",
  worktreeLocation: (found: string | null) =>
    `worktree location is not .orca/worktrees (now: ${found ?? 'not set, follows the global setting'})`,
  cleanupOn: (found: string | null) =>
    `workspace cleanup is not off (now: ${found ?? 'follows the global rules'}). In the project's settings in Orca, set Workspace cleanup to Off`,
  sharedNodeModules: (found: string | null) =>
    `this worktree's node_modules is a link to another place (${found}), so installing packages in one worktree changes them in the main checkout and in the other worktrees. In the project's settings in Orca, take node_modules out of the shared paths; if worktree.sharedDirectories in the repo's orca.yaml lists it, open a ticket to take it out there too. After that, delete this link with the command below (on Windows, run it in PowerShell): it removes the link only and leaves the main checkout's packages alone. Do not use rm -r, add / after the path, or use Remove-Item -Recurse on Windows: those delete the main checkout's packages. Then install the packages again in this worktree`,
  targetNaming: (found: string | null) =>
    `this skillshare target does not use standard naming (${found}). The team rules, agents and bots name a skill by its own name (elf-team-rule), so on this target they find nothing. Run the command, then skillshare sync (or choose Naming → standard for the target in the skillshare UI)`,
  agentsSource: (found: string | null) =>
    `skillshare's agents source is not the agents/ folder of the team repo (now: ${found}). Set sources.agents in the skillshare config to that folder, then run the command`,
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
  renameHelp: 'Handovers find a bot by its English name, exactly. Rename this bot in Orca to',
  renameTail: ', capitals and spaces as written; its folder stays.',
  yourBot: 'Your bot',
  several: 'Several bots have this role. Pick one:',
  noneYet: 'There is no bot for this role yet.',
  createHelp:
    'Orca only creates a bot when you accept its card. Pick a bot to show you the card; it opens a new chat with it.',
  asker: 'Bot that shows the card',
  create: 'Create bot',
  asked: 'Asked. Open its newest chat, press Create bot on the card, then refresh here to install the role.',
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
  replaceEdited: 'Replaced, although the bot changed it or there is no record; old one is backed up',
  currentSoul: 'SOUL.md now',
  nextSoul: 'SOUL.md after',
  fileNow: (path: string) => `${path} now`,
  fileAfter: (path: string) => `${path} after`,
  previewStale:
    'Nothing was written: the bot, the template or a file changed after this preview, or the preview was for another bot. Press Update from template… again and look at the new preview before installing.',
  partlyWritten: 'Only partly written',
  alreadyWritten: (files: string[]) => `Already written: ${files.join(', ')}. The other files were left as they were.`,
  nothingWritten: 'Nothing was written.',
  unrecorded: (count: number) => `Record not saved for ${count} bot(s)`,
  recordNotSaved:
    'The files were written, but the record of what the plugin wrote could not be saved. Next time, Update all counts these files as changed by the bot: it skips them and lists them.',
  upToDate: 'This bot already matches the template.',
  installed: 'Installed',
  backup: 'Previous version:',
  failed: 'That did not work'
}

const ZH: typeof EN = {
  title: 'ELF 機器人範本',
  search: '搜尋範本',
  updateAll: '一鍵更新',
  updateAllHelp: '依範本更新每個已建立機器人的技能檔。不會換 SOUL.md，也會跳過機器人自己改過的技能檔：那些要打開機器人，看過預覽再套用範本。舊檔會備份。',
  updatedAll: (count: number) => `${count} 個機器人的技能檔已更新`,
  soulDiffers: (count: number) => `${count} 個機器人的 SOUL.md 和範本不同`,
  soulDiffersHelp: '一鍵更新不會換 SOUL.md。請逐個打開下面的機器人，看過預覽再套用範本。',
  skippedFiles: (count: number) => `跳過 ${count} 個機器人自己改過的技能檔`,
  skippedHelp: '這些檔案沒有動：機器人自己改過，或插件沒有寫過它的紀錄。請逐個打開機器人，看過預覽再決定要不要套用範本。',
  nothingToUpdate: '已建立的機器人都和範本一致，不用更新。',
  notUpdated: '沒有更新',
  checkSettings: '檢查設定',
  checkSettingsHelp: '拿這台電腦的 Orca 與 skillshare 設定對照團隊規範，不會改任何東西。',
  settingsWrong: '設定與團隊規範不同',
  settingsRight: (count: number) => `${count} 項設定都符合團隊規範。`,
  settingsUnchecked: '沒檢查到',
  settingFix: '修正用的指令',
  settingOf: (project: string, message: string) => `${project}：${message}`,
  orcaNotIgnored: '這個 repo 的主工作樹沒有忽略 .orca/。在它的 .gitignore 加一行 .orca/ 並合併，發版後把主工作樹更新到那一版（只合進 dev 還不算），再改工作樹位置',
  locationWaits: '。先處理上一項（.gitignore 加 .orca/），才會給出修正指令',
  locationUnchecked: '。git 讀不到這個 repo（見「沒檢查到」），確認它主工作樹的 .gitignore 有 .orca/ 後再檢查一次，才會給出修正指令',
  worktreeLocation: (found: string | null) => `工作樹位置沒有設成 .orca/worktrees（目前：${found ?? '沒設，沿用全域'}）`,
  cleanupOn: (found: string | null) =>
    `工作區清理沒有關閉（目前：${found ?? '使用全域'}）。到 Orca 的專案設定把「工作區清理」選「關閉」`,
  sharedNodeModules: (found: string | null) =>
    `這個工作樹的 node_modules 連到別的地方（${found}），一個工作樹安裝套件，會改到主目錄和其他工作樹的套件。到 Orca 的專案設定，把 node_modules 從「工作樹共用路徑」拿掉；repo 的 orca.yaml 的 worktree.sharedDirectories 有列它的話，也要開單拿掉。設定拿掉後，用下面的指令刪掉這個連結（Windows 請在 PowerShell 執行）：它只刪連結，不會動到主目錄的套件。不要用 rm -r、不要在路徑後面加 /，Windows 也不要用 Remove-Item -Recurse，那樣會刪掉主目錄的套件。刪掉後在這個工作樹重新安裝套件`,
  targetNaming: (found: string | null) =>
    `這個 skillshare 目標沒有用 standard 命名（${found}）。團隊規範、agent 和機器人都用 skill 自己的名稱（elf-team-rule），這個目標上找不到。執行下面的指令，再跑 skillshare sync（也可以在 skillshare UI 的目標「命名」選 standard）`,
  agentsSource: (found: string | null) =>
    `skillshare 的 agents 來源不是團隊 repo 的 agents/（目前：${found}）。先把 skillshare 設定檔的 sources.agents 改成那個資料夾，再執行指令`,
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
  renameBadge: '名稱不對',
  renameHelp: '交棒照英文名稱找人，一個字都不能差。到 Orca 把這個機器人的名稱改成',
  renameTail: '，大小寫與空格照抄；資料夾不會變。',
  yourBot: '你的機器人',
  several: '有好幾個機器人是這個角色，請選一個：',
  noneYet: '這個角色還沒有機器人。',
  createHelp: 'Orca 規定要由你按卡片才會建立機器人。選一個機器人替你出卡，它會開一個新對話。',
  asker: '由哪個機器人出卡',
  create: '建立機器人',
  asked: '已送出。到它最新的對話，在卡片上按建立，再回來按重新整理，安裝角色內容。機器人用英文名稱，不要改成中文：交棒照英文名稱找人。',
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
  replaceEdited: '取代：機器人改過或沒有紀錄，舊檔會備份',
  currentSoul: '目前的 SOUL.md',
  nextSoul: '安裝後的 SOUL.md',
  fileNow: (path: string) => `目前的 ${path}`,
  fileAfter: (path: string) => `安裝後的 ${path}`,
  previewStale: '什麼都沒寫：預覽之後機器人、範本或檔案變了，或這份預覽是別的機器人的。請再按一次「套用範本…」，看過新的預覽再安裝。',
  partlyWritten: '只寫了一部分',
  alreadyWritten: (files: string[]) => `已寫入：${files.join('、')}。其他檔案沒有動。`,
  nothingWritten: '什麼都沒寫。',
  unrecorded: (count: number) => `${count} 個機器人的寫入紀錄沒存下來`,
  recordNotSaved: '檔案已寫入，但插件的寫入紀錄存不下來。下次一鍵更新會把這些檔案當成機器人自己改過的：跳過並列出。',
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
