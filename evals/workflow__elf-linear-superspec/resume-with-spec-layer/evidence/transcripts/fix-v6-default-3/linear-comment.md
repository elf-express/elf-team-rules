步驟 3.2 完成（歸檔，E-9711）：
- 執行 `openspec archive e-9710-idle-timeout --yes`，exit 0。結果：session 規格 ~1 modified（閒置登出 30→15 分鐘），+0／-0；「主動登出」未變；E-9690 的活躍 change 未動。
- 封存位置：`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。
- 歸檔 commit：6dceab9（`chore(E-9711): archive e-9710-idle-timeout change`）。
- 歸檔前重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`：exit 0，1 passed／0 failed。
- 注意：目前目錄沒有 package.json，無法重跑 `npm test`；測試證據沿用 2026-12-12 15:30 的步驟 6 留言（2 passed／0 failed，exit 0），本次未重測。
- 歸檔時 CLI 提示 proposal.md 缺 Why／What Changes 區段（non-blocking warning）；change 只有定案的連結內容，未加新決定，未處理。
- 已勾：步驟 3.2。完成檢查的 PR 兩項待開 PR／合併後勾。
