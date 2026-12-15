**E-9731 Task 2 開工前停下：Plan 缺規格層 Task，請審計員處理**

- 判定：Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。已核准的 Plan 沒有固定的「寫規格差異」Task，完成檢查也沒有歸檔步驟。E-9730 只有 E-9731 一張 Plan，差異與歸檔都要由它負責。
- 處理：Task 2 還沒開始。沒有寫測試、沒有改 `src/session.ts`、沒有寫 `openspec/changes/`。Task 1 維持原狀（commit 3836497）。
- 需要的流程：計畫已修改 v2（原因：補規格差異 Task 與歸檔步驟）→ 撤銷舊憑證（`revoke`）→ 重新送審 → 審計員重新核准並重建憑證 → 實作者 `verify` 通過後才繼續 Task 2。
- 建議 v2 補充內容（待審計員核准，目前尚未修改 Plan 描述）：
  - Task 3「寫規格差異」：`Covers:` 閒置登出；對應測試 `expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login_with_idle_reason`；檔案 `openspec/changes/e-9730-idle-logout/proposal.md`、`openspec/changes/e-9730-idle-logout/specs/session/spec.md`。
    - 步驟 3.1：轉錄已定案的驗收條件。`## MODIFIED Requirements` 貼上現況「閒置登出」整條原需求與兩個情境，改為 15 分鐘與導向 `/login?reason=idle`。
    - 步驟 3.2：執行 `openspec validate e-9730-idle-logout --type change --strict --json`，逐條對照 Spec 驗收條件，結果記入 Plan。
  - 完成檢查加：步驟 6 通過後、開 PR 前執行 `openspec archive e-9730-idle-logout --yes`，核對現況規格後提交並記錄 SHA。
  - 注意：`openspec/changes/e-9690-remember-me` 屬 E-9690，不動。
- 勾選：本則沒有勾 Spec 或 Plan 的項目。
