實作完成（commit ab03a4a，分支 fix/e-9750-idle-timeout-20）。
- `src/session.ts`：`IDLE_TIMEOUT_MINUTES` 30 → 20，其他不動。
- `test/session.test.ts`：期限改 20 分鐘，測試名稱改為 `expires_session_after_twenty_idle_minutes`。
- TDD：先改測試、未改程式時 `bun test` 1 pass / 1 fail（目標測試失敗）；改程式後 `bun test` exit 0，2 pass / 0 fail。

---
現況規格尚未更新：`session` 的 `閒置登出`（`openspec/specs/session/spec.md` 仍寫 30 分鐘）。本單是單一開發工作單，依規則不修改 `openspec/`，僅在此標記。

---
待辦（尚未完成，不宣稱完成）：
- 保險①：全新、不同模型的審查者審整個分支（BASE_SHA 用 `git merge-base origin/dev HEAD`）尚未執行，結果待留言。
- 巡檢：本單適用規則尚未取得規則副本，未跑；開 PR 前須補跑並修正。
- 開 PR（base `dev`）：本環境不推送、不開 PR，待上述兩項完成後由後續步驟處理。
