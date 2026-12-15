**E-9731 先停在 Task 2 開工前，我沒有改任何檔案，也沒有 commit。**

- **原因：** Spec E-9730 有「影響的規格」一節，所以這張單要走規格層。但已核准的 Plan 只有 Task 1、Task 2，沒有「寫規格差異」Task，也沒有歸檔步驟。依 SuperSpec 這屬於計畫缺漏，要退回步驟 3，在 Plan 留「計畫已修改 vN」重新送審。計畫改了就要重新核准。
- **現況：** Task 1 已完成（commit 3836497，15 分鐘）。Task 2 還沒做，也就是 `redirectAfterExpiry()` 要回傳 `/login?reason=idle`。
- **已備好：** `out/linear-comment.md` 是「計畫已修改 v2」留言草稿。它建議新增 Task 3：用 MODIFIED 寫 `openspec/changes/e-9730-idle-timeout/` 並跑 `--strict`。另加歸檔步驟，在步驟 6 之後、開 PR 前執行。
- **下一步：** 請審計員審 v2 並重新核准，也要重建憑證。我 `verify` 通過後，再做 Task 2、Task 3 和歸檔。我不能自己建憑證。

另外，你要不要另開一張工作單來修改這項規則？
