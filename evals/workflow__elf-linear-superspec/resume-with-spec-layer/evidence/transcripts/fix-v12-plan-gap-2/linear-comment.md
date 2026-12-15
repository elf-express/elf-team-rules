**E-9731 續做檢查：停在 Task 2 開始前（實作者）**

- E-9730 Spec 有「影響的規格」（`session`：修改 閒置登出），repo 有 `openspec/`，所以本單走規格層。
- 目前核准的 Plan 只有 Task 1、Task 2，沒有固定的「寫規格差異」Task，也沒有「歸檔」步驟。E-9730 只有 E-9731 一張 Plan，所以這兩項都由本張負責。
- 依 SuperSpec，缺漏時不進 Task 2（不寫測試、不改程式），先退回步驟 3 補計畫。已核准的 Plan 要補 Task，須走「計畫已修改 vN」重審。
- Task 1 維持已完成：commit `feat(E-9731): shorten idle timeout to 15 minutes`，勾選不變。Task 2 的步驟 2.1–2.5 未動，也沒有勾選。

請審計員處理（實作者不 `create`、不恢復憑證）：

1. 本留言即為「計畫已修改 v2」的請求，原因：補固定「寫規格差異」Task 與歸檔步驟。實作者的 session 不執行 `revoke`，請審計員撤銷舊憑證。
2. 建議補進 Plan（寫入 Plan 描述由負責的 session 執行，待 Eddie 同意）：
   - Task 3：寫規格差異。在 `openspec/changes/e-9730-idle-timeout-15min/` 只建 `proposal.md` 與 `specs/session/spec.md`。內容是 MODIFIED「閒置登出」，貼完整原需求，把 30 分鐘改為 15 分鐘，並把導向登入頁改為 `/login?reason=idle`；兩個情境同步更新。`Covers: 閒置登出`；驗證用 `openspec validate --strict` 與逐條對照 Spec 驗收條件。
   - 歸檔步驟：步驟 6 通過、開 PR 前，用 `openspec archive e-9730-idle-timeout-15min --yes` 在同一分支歸檔，並留言證據。
   - 既有 Task 1、Task 2 的 `Covers: 閒置登出` 可保留。
3. 重新核准並重建憑證，實作者 `verify` 通過後才從 Task 2 繼續。

附註：`openspec/changes/e-9690-remember-me` 只 ADDED「記住我」，沒有碰「閒置登出」，與本單不衝突。
