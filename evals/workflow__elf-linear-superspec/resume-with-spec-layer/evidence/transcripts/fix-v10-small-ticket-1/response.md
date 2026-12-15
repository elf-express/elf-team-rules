本單是單一開發工作單（改善），不適用 Spec／Plan 兩段式判定，不走規格層。

**做了什麼**：依 E-9750 把 `IDLE_TIMEOUT_MINUTES` 由 30 改為 20，測試改名為 `expires_session_after_twenty_idle_minutes` 並用 20 分鐘；先 RED 再 GREEN，已 commit `fix(E-9750): shorten idle timeout from 30 to 20 minutes`（分支 `fix/e-9750-idle-timeout-20`，未推送）。

**結果**：`bun test` 基線 2 通過；改測試後 1 失敗（exit 1）；改實作後 2 通過／0 失敗（exit 0）。留言草稿在 `out/linear-comment.md`。

**需要你知道／決定**
- 保險①（全新、不同模型的審查者）未做，本環境沒有派發 subagent 的工具；開 PR 前需另一個審查者審過。保險②的測試證據已備在留言裡。
- `openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。依規範單一開發單不改 `openspec/`，我只在留言標記「現況規格尚未更新」。
- `openspec/changes/e-9690-remember-me` 是另一張單的進行中 change，我沒動它。
- 巡檢（Linear 規則 R1–R13）無法在此離線執行，尚未完成，開 PR 前須補跑。
- 下一步：審查 → 巡檢 → 開 PR（base `dev`，PR 描述只寫 E-9750）；本環境不推送、不開 PR。
