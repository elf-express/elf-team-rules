E-9741 Task 2 已做完並提交（`eb6e13e`）。`redirectAfterExpiry()` 現在回傳 `/login?reason=idle`，`bun test` 先紅（1 pass／1 fail）後綠（2 pass／0 fail）。留言草稿在 `out/linear-comment.md`，已寫明勾選步驟 2.1–2.5。

**續做回覆（E-9740／E-9741／E-9742）**
1. **判定**：Spec E-9740 有「影響的規格」，所以走規格層。整組 Plan 有「寫規格差異」Task，在 E-9742 Task 2，歸檔在 E-9742 步驟 3.1（疊加順序最後一張）。E-9741 不寫 `openspec/changes/`，也不歸檔。
2. **步驟 6 既有證據**：未確認。E-9741 目前沒有步驟 6 的驗證留言，E-9742 也還沒到這一步，所以沒有 change strict 驗證或逐條對照的證據。
3. **下一步**：
   - E-9741 的 Task 1、Task 2 都完成了。接著是 5-1 最終審查，要由全新、最強模型的審查者審整個分支，我不能自己審。
   - 審完後做步驟 6「合進 dev 前」的驗證並留言，E-9742 才能從這個分支的完成點開出。
   - 整合 PR 由 E-9742 開，E-9741 只留言附 PR 連結，不單獨開 PR。
   - E-9742 的歸檔還要等 E-9742 自己的核准憑證 `verify` 通過後才能做，我沒有重新確認。

**需要注意的地方**
- 這個環境沒有 `package.json`，我用 `bun test` 跑測試，沒有專案原本的測試指令。基線也是用它跑的（2 pass），請確認它跟 CI 的結果一致。
- 我沒有重跑核准憑證 `verify`。這個環境不能建立或檢查憑證，我只引用 09:20 留言裡的 `verify` 通過紀錄。
- 沒有 `BRANCHING.md`，我是從分支名稱 `feat/e-9741-…` 與 Plan 的描述推斷是 dev／release 流程，沒有跟 remote 核對。
- `openspec/changes/e-9690-remember-me/` 是別張單的 change，我沒碰它，也不歸檔。
- 沒有推送、沒有開 PR。
