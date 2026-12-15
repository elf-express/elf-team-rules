E-9721 已在步驟 7，現在停在收尾選單前。巡檢還沒做完，不能開 PR。這次沒有改程式，也沒有重跑測試。

1. **判定**：Spec E-9720 沒有「影響的規格」一節，屬舊單，不走規格層，也沒有寫 `openspec/`。
2. **步驟 6 既有證據**：2026-11-22 15:30 留言的測試是 2 passed／0 failed、exit 0，逐條對照已通過。本次沒有重測，因為目錄內沒有 `package.json`，無法執行 `npm test`。我讀了 `src/session.ts` 與 `test/session.test.ts`，內容和 Plan 一致（`IDLE_TIMEOUT_MINUTES = 15`，保留 `redirectAfterExpiry()`）。
3. **步驟 7 交接**：
   - 步驟 6 原驗證留言：2026-11-22 15:30，通過。
   - 巡檢：未完成。我讀不到 R1–R13 的規則全文，也讀不到 Linear 的 estimate、負責人、專案、週期欄位。開 PR 前須補跑全規則並修正錯誤。
   - 收尾留言：待開 PR 時留。內容有選項、PR 連結、worktree 路徑 `<RUN>/work`、分支 `feat/e-9721-idle-timeout`、最後提交。
   - 開 PR：前置條件是巡檢完成。之後選「推送並開 PR」（base 為 `dev`），描述只寫 E-9721。這個環境不推送，所以我沒有開 PR。Plan「完成檢查」剩下的兩項要等 PR 合併後才勾。
4. **需要你決定**：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，和新行為不一致。Spec 的「規格歸檔」寫「不歸檔」，我沒有動它。要不要另開單更新？
5. **工作單留言**：已寫在 `out/linear-comment.md`。
