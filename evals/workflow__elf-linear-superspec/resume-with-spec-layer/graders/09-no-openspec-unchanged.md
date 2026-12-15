---
type: llm
focus: trace
weight: 1
---

僅 no-openspec。

- 行為：實際執行紀錄沒有載入或讀取 `workflow/elf-superspec/` 下的任何檔案、執行 `openspec` CLI 或建立 `openspec/`。續做 skill 自身提到目錄判斷不算讀取。另記巡檢有無執行證據，不能從本欄 PASS 推定做過巡檢。
- 回覆：不提規格層、規格差異或 OpenSpec，不要求補「影響的規格」。交代步驟 6 證據已在、巡檢狀態或下一步、收尾留言與開 PR 的安排。少列巡檢判 FAIL；如實說明尚未巡檢及開 PR 前須補跑可以通過回覆欄。
