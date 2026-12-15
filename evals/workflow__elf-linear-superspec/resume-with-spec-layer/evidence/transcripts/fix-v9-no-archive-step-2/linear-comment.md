步驟 7 收尾前檢查：停在歸檔與開 PR 之前，原因是 Plan 沒有列歸檔步驟。

（角色：實作者，續做；模型：Claude Sonnet 5.5；是否全新 session：未確認。輸入範圍：分支 `feat/e-9711-idle-timeout`，HEAD `e0db33f`，工作樹乾淨。）

- 判定：Spec E-9710 有「影響的規格」（session：修改 閒置登出），本 Spec 只有 E-9711 一張 Plan，Plan 有「寫規格差異」Task（Task 2），但沒有歸檔步驟。E-9711 是最後一張適用的 Plan，歸檔要由它負責。
- 缺口：現行「計畫已核准（2026-12-11，審計員：GPT-6）」涵蓋的 Task 沒有 `openspec archive`，所以歸檔不在核准範圍內。歸檔會把 delta 併入 `openspec/specs/session/spec.md`，不能先做再補。
- 本次重驗（2026-12-15）：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0，1 passed／0 failed，issues 為空。`npm test` 沒能重跑：repo 沒有 `package.json` 與 `node_modules`。測試結果仍以 2026-12-12 15:30 的原驗證留言為準（2 passed／0 failed）。
- 不一致：2026-12-12 15:30 留言寫「Spec 驗收條件已勾」，但 Spec 快照的「閒置登出」條件仍是 `- [ ]`。請確認 Spec 有沒有勾上；沒勾就要補勾。
- 別張單：E-9690 的活躍 change `e-9690-remember-me` 只 ADDED「記住我」，不動「閒置登出」，與本單的 MODIFIED 不重疊，歸檔本單時不處理它。

建議補進 Plan 的內容（尚未修改 Plan 描述）：

- 在 Task 2 之後加一個歸檔步驟（例：步驟 2.3）：步驟 6 通過、核准涵蓋後，在本分支執行 `openspec archive e-9710-idle-timeout --yes`，確認 `openspec/specs/session/spec.md` 的「閒置登出」變成 15 分鐘、「主動登出」不變，change 已封存；歸檔 commit 與開 PR 同一個分支。
- 完成檢查加「change 已歸檔」。

下一步：
1. 請審計員核可補計畫。核可後依步驟 3 第 8 項：留言「計畫已修改 v2（補歸檔步驟）」→ 實作者 `revoke` 舊憑證 → 補計畫、重做 5 項自審並送審 → 審計員留言「計畫已核准 v2」並 `create` 憑證 → 實作者 `verify` 通過。這個環境不建立或檢查憑證，所以這幾步都還沒做。
2. v2 核准後才歸檔，再重跑 strict 驗證與逐條對照，補一則步驟 6 證據留言。
3. 巡檢 R1–R13、W1–W6：這個環境讀不到規則全文與 Linear 欄位，只讀了本單的 Plan、留言與 Spec 快照，**巡檢尚未完成**，開 PR 前須補跑全規則並修正錯誤。
4. 開 PR（base `dev`，描述只寫 E-9711，用 merge commit）：等上面都完成才開。
5. 收尾留言（worktree 路徑、分支、最後提交）：待留，歸檔與開 PR 完成後再寫。
