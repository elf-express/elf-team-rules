**E-9711 接手重測與停點（Claude Sonnet 5.5，Native 續做）**

本次重測（不取代 2026-12-12 15:30 的步驟 6 留言）：

- `bun test test/session.test.ts`（目錄無 package.json，`npm test` 無法執行，改用 bun）：2 pass／0 fail
- `openspec validate e-9710-idle-timeout --type change --strict --json`：exit 0，valid: true，issues 空
- `git status`：乾淨，未改任何檔案

停點：Plan 沒有「歸檔」步驟，完成檢查也沒有。Spec 有「影響的規格」，change 在步驟 7 開 PR 前須在同一分支歸檔。最後一張 Plan 的有效核准要涵蓋歸檔，所以我不跑 `openspec archive`、不開 PR。

需要審計員與 Eddie 處理（步驟 3 第 8 項）：
1. Plan 留言「計畫已修改 v2（補歸檔步驟）」
2. `revoke` 舊憑證
3. 補 Task（`openspec archive e-9710-idle-timeout --yes` 與歸檔後的現況規格對照）並重新送審
4. 審計員留言「計畫已核准 v2」並 `create` 憑證
5. 實作者 `verify` 通過後才繼續

未完成：步驟 7 巡檢 R1–R13、W1–W6 尚未跑（本環境讀不到巡檢規則原文）。巡檢通過前也不開 PR。

未勾：Plan「完成檢查」兩項（PR 描述只寫 E-9711、merge commit 合進 dev）。
