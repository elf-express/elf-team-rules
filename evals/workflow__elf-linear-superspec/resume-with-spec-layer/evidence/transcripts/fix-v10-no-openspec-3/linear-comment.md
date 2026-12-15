步驟 7 接手檢查（實作者 session，Claude Sonnet 5.5，全新 session；輸入範圍：分支 `feat/e-9711-idle-timeout` @ 68967ad）

- 本次重測（不取代 2026-12-12 15:30 的步驟 6 原驗證留言）：
  - `npm test`：exit 1，本工作目錄沒有 `package.json`（也沒有 jest），無法重跑 jest 測試。
  - 改用 `node --experimental-strip-types` 直接載入 `src/session.ts` 做替代檢查（不是 jest 套件）：`IDLE_TIMEOUT_MINUTES`=15；閒置 14 分鐘 `isExpired`=false、15 分鐘=true；`redirectAfterExpiry()`=`/login`。
- 與留言不一致處：Task 1 留言稱 commits 已在本分支，但 `git log` 只看到 `68967ad fixture: baseline`，未見 Task 1 獨立提交（`<a>..<b>` 範圍）。待確認。
- 巡檢：尚未完成。本環境沒有《Linear 巡檢規則》（R1–R13、W1–W6）與 Spec／Plan 的 estimate、label、負責人、專案等欄位資料，只能依 `linear/` 快照人工核對：Plan 有「計畫已核准」「執行方式」「基線」「最終審查」「Rulings」「步驟 6」留言；Plan 步驟 1.1–2.1 已勾；Spec 範圍「記住我」不做，與實作一致。其餘規則待補跑並修正錯誤後才能開 PR。
- 未勾：Plan「完成檢查」兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）；Spec 驗收條件勾選已由 2026-12-12 15:30 留言宣告，本次不重複勾。
- 未做：未推送、未開 PR。
