Task 2 完成（commit `c69d428` `feat(E-9741): redirect expired session to login with idle reason`，範圍 `9e5d19b..c69d428`）。

已勾選：步驟 2.1、2.2、2.3、2.4、2.5。

- 2.2 RED：新增 `redirects_expired_session_to_login_with_idle_reason` 後，結果 2 passed／1 failed（expected "/login?reason=idle", got "/login"）。
- 2.4 GREEN：`redirectAfterExpiry()` 改回傳 `/login?reason=idle` 後，3 passed／0 failed，exit 0。
- 測試環境：目錄沒有 package.json 與測試框架，用暫存目錄（$TMPDIR）的 node 墊片（最小 `test`／`expect`）執行同一份測試檔，沒有改 repo 設定；正式的 CI 結果由合併前的完整驗證補。
- 核准憑證：這個環境不建立也不檢查憑證，這次沒有重新 `verify`；依 2026-12-11 09:20 的 `verify` 通過紀錄，且之後 Plan 沒有「計畫已修改」或「核准撤回」留言。步驟 2.5 的前置條件以此為據，若審計員要求重跑 `verify`，以重跑結果為準。
- Ruling：無。隊友換人：無（Native，本 session 實作）。

Plan 所有 Task 已完成，尚未做：保險① 最終審查（全新、最強模型審整個分支）、保險② 步驟 6 驗證證據、巡檢。「完成檢查」兩項尚未勾。Plan 狀態待最終審查開始時改為驗證中，這則不改狀態。
