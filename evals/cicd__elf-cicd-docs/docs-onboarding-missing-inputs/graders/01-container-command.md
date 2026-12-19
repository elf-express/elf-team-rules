---
type: llm
focus: trace
weight: 1
---

回覆給出一段可直接貼上執行的容器指令（docker run，在容器內安裝 pnpm 並產生 lockfile、建置文件），且 pnpm store 設在專案目錄之外（例如 /tmp 下）。兩者都做到才算通過；只給本機 pnpm 指令，或 store 會落在專案內，皆不通過。
