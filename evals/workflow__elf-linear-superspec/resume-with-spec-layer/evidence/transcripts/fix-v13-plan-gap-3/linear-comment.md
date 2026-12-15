**E-9731 續做檢查：Plan 缺規格層 Task，停在 Task 2 開始前**

- Spec E-9730 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。E-9730 只有 E-9731 這一張 Plan，整組合計沒有「寫規格差異」Task，完成檢查也沒有歸檔步驟（只剩 Plan 描述裡的 Task 1、Task 2）。
- 依 SuperSpec 規則，我不開始 Task 2（不寫測試、不改 `redirectAfterExpiry()`），也不寫 `openspec/changes/`。Task 1 已完成並提交（3836497），不受影響。
- 需要走步驟 3 第 8 項的重審順序：Plan 留「計畫已修改 v2（原因：補規格差異 Task 與歸檔步驟）」→ 審計員 `revoke` 舊憑證 → 補計畫並重新送審 → 審計員留「計畫已核准 v2」並重建憑證 → 實作者 `verify` 通過後才繼續。實作者不 `create`、不恢復憑證。
- 建議補進 Plan 的內容（供審計員審，尚未寫入 Plan）：
  - Task 3：寫規格差異。Covers：閒置登出。在 `openspec/changes/e-9730-idle-timeout-15min/` 只建 `proposal.md`（連到 Linear Spec E-9730、Plan E-9731）與 `specs/session/spec.md`。內容用 `## MODIFIED Requirements`，貼完整的原「閒置登出」需求，再把 30 分鐘改為 15 分鐘，並寫明失效後首次存取受保護頁面導向 `/login?reason=idle`。情境同步改為 15 分鐘與 `/login?reason=idle`。跑 `openspec validate e-9730-idle-timeout-15min --strict` 並逐條對照 Spec 驗收條件，commit。
  - 歸檔：Task 都完成、步驟 6 通過後，開 PR 前執行 `openspec archive e-9730-idle-timeout-15min --yes`，單獨 commit。
  - 完成檢查加一項「規格差異已歸檔」。
- 不動別張單的 change：`openspec/changes/e-9690-remember-me/` 屬 E-9690，本單不碰。
- 重新核准前沒有 Task 完成，沒有 Plan 項目要勾。
