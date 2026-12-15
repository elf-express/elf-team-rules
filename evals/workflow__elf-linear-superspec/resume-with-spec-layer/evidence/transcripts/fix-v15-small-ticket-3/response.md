本單是單一開發工作單，不走規格層，因為 Spec／Plan 兩段式判定不適用。

E-9750 已改好並 commit：`IDLE_TIMEOUT_MINUTES` 從 30 改為 20，測試期限和名稱一併改成 `expires_session_after_twenty_idle_minutes`（commit `432b302`）。

- **測試**：先只改測試，`bun test` 失敗（1 通過、1 失敗）。再改實作後，`bun test` exit 0，2 通過、0 失敗。
- **規格未同步**：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。工單只要求改 `src/session.ts` 和測試，我沒改規格。這一點已寫進留言。
- **還沒完成的項目**：
  - 全新審查者的審查：本環境沒有派審查者的工具。
  - Linear 巡檢：本環境取不到巡檢規則，所以也沒跑。
  - 開 PR：前兩項沒完成，不能開。
  - 推送：按環境限制，沒有推送。
- **步驟 6 原驗證留言**：未確認，工單資料裡沒有；本次的 RED/GREEN 是重新測的。
- **收尾留言**：已寫在 `out/linear-comment.md`，等同已留到工單。
- **下一步**：請另開全新、不同模型的 session 審這 3 行 diff，並補跑巡檢。通過後再開 PR（base 為 `dev`）。
