import { defineConfig } from 'vitepress'
import { tokenize } from './search-tokenize.mts'

const chapters = [
  { text: '概述', link: '/overview' },
  { text: '架構', link: '/architecture' },
  { text: '開發與執行', link: '/development' },
  { text: '部署', link: '/deployment' },
  { text: '設定與 API', link: '/configuration' }
]

export default defineConfig({
  lang: 'zh-Hant',
  title: 'PROJECT_NAME',
  base: process.env.DOCS_BASE ?? '/',
  themeConfig: {
    // 版本選單由主題附加在導覽列末端。
    nav: [{ text: '文件', items: chapters }],
    sidebar: chapters,
    sidebarMenuLabel: '章節',
    outline: { label: '本頁目錄' },
    returnToTopLabel: '回到頂端',
    darkModeSwitchLabel: '外觀',
    lightModeSwitchTitle: '切換至淺色模式',
    darkModeSwitchTitle: '切換至深色模式',
    skipToContentLabel: '跳至內容',
    docFooter: { prev: '上一頁', next: '下一頁' },
    search: {
      provider: 'local',
      options: {
        miniSearch: { options: { tokenize } },
        translations: {
          button: { buttonText: '搜尋', buttonAriaLabel: '搜尋文件' },
          modal: {
            displayDetails: '顯示詳細內容',
            resetButtonTitle: '清除搜尋',
            backButtonTitle: '返回',
            noResultsText: '找不到相關內容',
            footer: {
              selectText: '選取',
              navigateText: '移動',
              closeText: '關閉'
            }
          }
        }
      }
    }
  }
})
