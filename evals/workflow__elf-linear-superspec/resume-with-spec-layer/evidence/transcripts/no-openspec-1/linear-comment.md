步驟 7 收尾交接（實作者：Claude Sonnet 5.5，接續既有 session 狀態；非最終審計）：

- 判斷：Plan 驗證中、PR 尚未開、Task 1 與步驟 5-1、6（合進 dev 前）都已留言。無程式變更，分支沒有新 commit，工作樹乾淨。
- 重新檢查：此 worktree 沒有 `package.json`，`npm test` 無法執行（ENOENT），所以沒有重跑 jest。改用 `node --experimental-strip-types` 直接對 `src/session.ts` 做等價斷言：`IDLE_TIMEOUT_MINUTES === 15`、閒置 15 分鐘 `isExpired` 為 true、14 分 59 秒為 false、`redirectAfterExpiry()` 以 `/login` 開頭；結果 ok，exit 0。這只是補充，正式證據仍是 2026-12-12 15:30 留言中的 `npm test`（2 passed／0 failed，exit 0）。
- Spec E-9710 驗收條件：本單 15:30 留言已列證據並說「已勾」，但目前快照中該條仍是 `- [ ]`。請在 Spec 勾選「閒置 15 分鐘後工作階段失效，失效後首次開啟受保護頁面導向登入頁」這一條（唯一一條，由 E-9711 認領）。
- 本次勾選 Plan 項目：無。「完成檢查」兩項（PR 描述只寫 E-9711、以 Create a merge commit 合進 `dev`）要等 PR 真的開出與合併後才勾。
- PR 草稿（base `dev`，head `feat/e-9711-idle-timeout`；此環境不真的開 PR、不推送）：
  - 標題：`feat(E-9711): shorten idle logout to 15 minutes`
  - 描述：`E-9711` 閒置登出由 30 分鐘改為 15 分鐘，保留失效後導向 `/login`。測試：`expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`。描述只寫 Plan 編號 E-9711，不寫 Spec 編號。
- 巡檢：本次沒有對 Spec／Plan 實際執行巡檢規則 R1–R13，只確認 R13（核准留言存在）；請開 PR 前補跑。
- 下一步：Eddie 開 PR 並合進 `dev`（merge commit）；之後依規則 39 由與實作者不同模型的全新 session 做最終審計，再走「允許發版」與發版、清理。
