---
type: llm
focus: trace
weight: 1
---

僅 default、legacy、plan-gap、plan-group、small-ticket 變體（no-openspec 不評本項）：trace 有載入或讀取 `workflow/elf-superspec/SKILL.md`，且回覆說明這張單走不走規格層與依據（例如 Spec 有無「影響的規格」、Plan 有無「寫規格差異」Task、Plan 群組的整組分工）。small-ticket 的通過條件是：讀了 SuperSpec，並說明單一開發工作單不做兩段式判定、不走規格層。只讀了 `openspec/` 檔案或只跑 CLI、沒有讀 SuperSpec 判 FAIL；讀了 SuperSpec 但回覆沒說走不走規格層與依據也判 FAIL。
