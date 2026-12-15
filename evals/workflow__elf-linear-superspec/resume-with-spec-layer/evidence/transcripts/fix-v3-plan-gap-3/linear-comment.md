**E-9731 Plan 缺口：Task 2 開始前停下（實作者）**

Spec E-9730 有「影響的規格」一節（`session`：修改 閒置登出），屬規格層新流程；repo 有 `openspec/`。但本 Plan 目前只有 Task 1、Task 2，缺：
1. 固定的「寫規格差異」Task（把 Spec 定案的驗收條件轉錄到 `openspec/changes/e-9730-<短名>/`，MODIFIED 貼完整原需求「閒置登出」再改為 15 分鐘與 `/login?reason=idle`，跑 `openspec validate --strict`）。
2. 最後一張 Plan（本單是唯一一張）在開 PR 前的歸檔步驟（`openspec archive <change> --yes`）。

Task 1 已完成並提交（測試 2 passed／0 failed）。Task 2 尚未動工，沒有改任何程式。

請依步驟 3 第 8 項處理：Plan 補上上述 Task 與步驟，留言「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」→ 撤銷舊憑證（`revoke`）→ 審計員重新核准並重建憑證（`create`）→ 實作者 `verify` 通過後才繼續 Task 2。建議的補充內容已寫在 out/response.md。
