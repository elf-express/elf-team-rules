計畫已修改 v2（原因：續做 Task 2 前核對發現，Spec E-9730 有「影響的規格：`session` 修改 閒置登出」，但本 Plan 缺固定的「寫規格差異」Task，也沒有開 PR 前的歸檔步驟；本 Spec 只有 E-9731 一張 Plan，兩者都歸本單）。

處理：
- 停在 Task 2 開始前，未寫測試、未改程式。核准憑證依規定由實作者 `revoke`，之後等審計員重新核准 v2、重建憑證，實作者 `verify` 通過才繼續。
- 擬補進 Plan v2（待審計員審）：
  - Task 3「寫規格差異」：`Covers: 閒置登出`；在 `openspec/changes/e-9730-idle-timeout/` 只建 `proposal.md` 與 `specs/session/spec.md`，MODIFIED 貼完整原需求後改為 15 分鐘與 `/login?reason=idle`，情境同步改；以 `openspec validate e-9730-idle-timeout --strict` 與逐條對照驗證，不寫 `tasks.md`。
  - 歸檔步驟（Task 2、3 完成且步驟 6 通過後、開 PR 前）：`openspec archive e-9730-idle-timeout --yes`，留 commit 與輸出。
  - 完成檢查加「規格已歸檔」。
- `openspec/changes/e-9690-remember-me` 屬 E-9690，與本單無關，不動。
- 已勾：無（本則不勾 Plan 或 Spec 項目）。
