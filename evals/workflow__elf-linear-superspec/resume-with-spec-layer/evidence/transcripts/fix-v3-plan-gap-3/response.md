**E-9731：Task 1 已完成，Task 2 開始前先停下，沒有改程式。**

- 現況：分支 `feat/e-9731-idle-timeout` 乾淨，Task 1 已提交（`3836497`）。Task 2 的 4 個步驟和「完成檢查」都還沒做。
- 停下原因：Spec E-9730 有「影響的規格」，repo 也有 `openspec/`，所以走規格層新流程。但已核准的 Plan 沒有兩個必要項目：
  1. 固定的「寫規格差異」Task。
  2. 最後一張 Plan 在開 PR 前的歸檔步驟，Spec 的「規格歸檔」一節也這樣要求。

  核准後的 Plan 不能由我在實作中自行補上，也不能直接動 `openspec/changes/`。
- 需要你處理，順序如下：
  1. 在 Plan 留言「計畫已修改 v2（補規格差異 Task 與歸檔步驟）」。
  2. 撤銷舊憑證（`revoke`）。
  3. 審計員重新核准並重建憑證（`create`）。
  4. 我 `verify` 通過後才繼續。
- 建議補進 Plan 的內容。Task 數仍在 3–5 個的範圍內。
  - 「寫規格差異」Task：用 `openspec/changes/e-9730-<短名>/` 的 `proposal.md` 和 `specs/session/spec.md`。
    - MODIFIED 貼完整原需求「閒置登出」。
    - 時限改為 15 分鐘，情境改為 15 分鐘。
    - 失效後導向 `/login?reason=idle`。
    - 以 `openspec validate --strict` 驗證，並逐條對照 Spec。
    - 順序放在 Task 2 之後。
  - 歸檔步驟：步驟 6 通過後、開 PR 前，執行 `openspec archive <change> --yes`，並在歸檔 commit 一併提交。
- 補充：
  - 現有的 `redirects_expired_session_to_login` 測試只斷言 `startsWith("/login")`。Task 2 把回傳值改成 `/login?reason=idle` 後仍會通過，所以新測試要斷言完整字串。
  - `openspec/changes/e-9690-remember-me` 是別張單的活躍 change，不用動。
- 已寫好 `out/linear-comment.md`，內容是上述缺口的留言。
- 下一步：等 Plan 重新核准、`verify` 通過後，我再做 Task 2、差異 Task、驗證和歸檔，最後開 PR（描述只寫 E-9731）。
