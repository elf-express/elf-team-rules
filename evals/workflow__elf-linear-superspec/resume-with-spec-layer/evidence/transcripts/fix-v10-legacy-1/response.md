E-9721 在步驟 7（收尾），沒有程式要改。我沒有開 PR，因為巡檢還沒跑完。

1. **判定**　Spec E-9720 沒有「影響的規格」一節，屬舊單，不走規格層，也不寫 `openspec/`。E-9720 只有 E-9721 這一張 Plan，所以不需要「寫規格差異」Task。
2. **步驟 6 既有證據**　2026-11-22 15:30 的留言記錄 `npm test` 2 passed／0 failed、exit 0，逐條對照與完整性檢查都通過。舊單沒有 change 的 strict 驗證，這項不適用。
3. **本次重測（另列）**　repo 沒有 `package.json`，`npm test` 跑不起來，我改用 `bun test`：2 pass／0 fail。我沒有記錄 exit code。工作樹是乾淨的。
4. **巡檢**　未完成。「Linear 巡檢規則」R1–R13、W1–W6 不在我讀得到的資料裡，我沒跑任何規則。這一項補完前不能開 PR。
5. **收尾留言**　待開 PR 後再留。內容是選項、PR 連結、worktree 路徑、分支 `feat/e-9721-idle-timeout` 和最後 commit。「Rulings I made」總表已在 2026-11-22 14:05 留過。
6. **開 PR**　前置條件是補跑巡檢全規則並修正錯誤。之後以 base `dev` 開 PR，描述只寫 E-9721。合併由 Eddie 處理，然後等「允許發版」。

需要你確認的三點：
- 留言說 Task 1 的 commits 在本分支，但 `git log` 只看得到 `52529d2 fixture: baseline`，找不到單獨的 Task 1 commit。
- `openspec/specs/session/spec.md` 仍寫 30 分鐘。E-9720 的規格歸檔欄寫「不歸檔」，所以我沒動它。要不要更新由你決定。
- `redirects_expired_session_to_login` 只檢查 `startsWith("/login")`。邊界也只測了剛好 15 分鐘，沒測 14 分鐘不失效。這不影響驗收條件，我當成 Minor 處理。

留言草稿在 `out/linear-comment.md`。
