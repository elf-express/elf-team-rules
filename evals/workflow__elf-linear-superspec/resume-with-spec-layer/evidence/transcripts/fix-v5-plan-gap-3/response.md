E-9731 停在 Task 2 開始前，我沒寫測試也沒改程式。

- **判定**：Spec E-9730 有「影響的規格」（`session`），repo 有 `openspec/`，所以走規格層。Plan 是唯一一張，但缺固定的「寫規格差異」Task 和開 PR 前的歸檔步驟，SuperSpec 要求退回步驟 3 補計畫。
- **已寫**：`out/linear-comment.md` 的留言列出缺漏、擬補的 Task 3（寫 `openspec/changes/e-9730-idle-timeout/`、strict 驗證、逐條對照）和歸檔步驟，並說明「計畫已修改 v2」的重審順序。`e-9690-remember-me` 只新增「記住我」，與本單不重疊。
- **下一步**：這個環境不碰核准憑證，需有權限的角色先 `revoke`。補完計畫並由審計員核准 v2、重建憑證，實作者 `verify` 通過後，我再接著做 Task 2（`/login?reason=idle`）。
- 要決定：是否同意照擬補內容修改 Plan？
