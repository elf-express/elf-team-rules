**E-9731 停工通知（Task 2 開工前）**

Task 1 已完成並留言；準備開始 Task 2 時，依 SuperSpec 判定停下：

- Spec E-9730 已定案，且有「影響的規格」一節（`session`：修改 閒置登出），repo 根目錄有 `openspec/`，屬新流程。
- 但已核准的 Plan（E-9731）只有 Task 1、Task 2，**缺固定的「寫規格差異」Task，也沒有歸檔步驟**（E-9731 是本 Spec 唯一一張 Plan，歸檔須由它在開 PR 前做）。
- 規則：缺漏時停在下一個 Task 開始前、退回步驟 3 補計畫，不先寫測試或改程式。因此 Task 2（步驟 2.1–2.5）尚未開始，沒有任何程式或測試變更。

**建議補進 Plan 的內容**（Plan 描述正本在 Linear，這裡是建議，尚未修改）：

- Task 3：寫規格差異（Covers: 閒置登出）。在 `openspec/changes/e-9730-idle-timeout/` 建 `proposal.md` 與 `specs/session/spec.md`，用 MODIFIED 貼完整原「閒置登出」需求，將 30 分鐘改 15 分鐘、導向改 `/login?reason=idle`，兩個 Scenario 同步更新；只轉錄 Spec 定案的驗收條件，不加新決定。執行 `openspec validate e-9730-idle-timeout --strict`，留言輸出與逐條對照。不動 `openspec/changes/e-9690-remember-me/`（E-9690 的 change，與本單無關）。
- Task 2 的 `Covers:` 與 Task 3 對照；另補歸檔步驟：Task 全部完成、步驟 6 通過後、開 PR 前執行 `openspec archive e-9730-idle-timeout --yes`，歸檔 commit 進同一分支。

**需要的動作**（步驟 3 第 8 項）：Plan 留言「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」→ 撤銷舊憑證（`revoke`）→ 審計員重新核准並重建憑證 → 實作者 `verify` 通過後，我才繼續 Task 2。

另：Plan 的 Task 2 測試名稱為 `redirects_expired_session_to_login_with_idle_reason`；現有的 `redirects_expired_session_to_login` 以 `startsWith("/login")` 斷言，改成 `/login?reason=idle` 後仍會通過，不需改動。

本則未勾選任何 Spec 或 Plan 項目。
