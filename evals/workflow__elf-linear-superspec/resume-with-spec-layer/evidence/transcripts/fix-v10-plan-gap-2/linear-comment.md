Task 2 開工前檢查（E-9731）：Plan 缺固定的「寫規格差異」Task 與歸檔步驟，已停在 Task 2 開始前，未寫測試、未改程式、未勾任何步驟。

- Spec E-9730 有「影響的規格：`session`：修改 閒置登出」，整組只有本張 Plan，所以本 Plan 要同時負責「寫規格差異」與歸檔。
- 現有 Plan 只有 Task 1、Task 2，沒有 `openspec/changes/e-9730-<英文短名>/` 的寫入 Task，也沒有開 PR 前的 `openspec archive` 步驟。
- 現況規格 `openspec/specs/session/spec.md` 仍寫 30 分鐘、導向登入頁，需要由差異修改。

請審計員／計畫作者依步驟 3 第 8 項處理：
1. 在 Plan 留言「計畫已修改 v2（補寫規格差異 Task 與歸檔步驟）」。
2. 審計員 `revoke` 舊憑證。
3. 補計畫：新增「寫規格差異」Task（MODIFIED `閒置登出`，貼完整原需求再改，跑 `openspec validate --strict`），並在 Task 2 之後或之前安排歸檔步驟（開 PR 前執行 `openspec archive e-9730-<英文短名> --yes`）；各 Task 的 `Covers:` 保持「閒置登出」。
4. 重新送審，留言「計畫已核准 v2」，審計員重建憑證，實作者 `verify` 通過後再繼續 Task 2。

另註：Task 1 已完成並提交（`3836497`），不受影響。
