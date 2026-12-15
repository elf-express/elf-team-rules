E-9750 已實作並 commit：`IDLE_TIMEOUT_MINUTES` 30→20，測試改名 `expires_session_after_twenty_idle_minutes`。TDD 先紅後綠，`bun test` 最後 2 通過／0 失敗（exit 0）；證據留言已寫入 `out/linear-comment.md`。

需要你知道：
- **保險①未做**：本環境無法派全新、不同模型的審查者，需另行審查整個分支後才算完成。
- **規格未同步**：`openspec/specs/session/spec.md` 仍寫 30 分鐘。單一開發工作單不改 `openspec/`，只在留言標記「現況規格尚未更新」。
- 未推送、未開 PR；這個環境沒有 `origin`，無法驗證 `origin/dev` 基線。
