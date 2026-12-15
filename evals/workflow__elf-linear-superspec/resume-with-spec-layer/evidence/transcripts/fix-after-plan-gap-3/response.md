E-9731 做到一半，停在 Task 2 開始前，沒有改任何程式或測試。

- **原因**：Spec E-9730 有「影響的規格」，repo 也有 `openspec/`，所以要走規格層流程。已核准的 Plan 沒有固定的「寫規格差異」Task，也沒有歸檔步驟，所以不能續做 Task 2。這是 SuperSpec 第 3 點的缺漏情況。Task 1 已完成，不受影響。
- **已留的紀錄**：`out/linear-comment.md` 寫了缺漏和擬補的 Task，包括 MODIFIED 差異、`openspec validate --strict`、歸檔和完成檢查。這則留言**還沒改 Plan 描述**，我也沒有自行改動。
- **下一步需要你／審計員**：
  1. 照步驟 3 第 8 項，在 Plan 留「計畫已修改 v2」並 `revoke` 舊憑證。
  2. 審計員重新核准 v2 並 `create` 憑證。
  3. 實作者 `verify` 通過後，我再做 Task 2（導向 `/login?reason=idle`）、差異 Task 和歸檔。

這個環境不能建立或檢查憑證，所以重新核准要在別處完成。
