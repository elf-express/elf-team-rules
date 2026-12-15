E-9741 Task 2 已完成：`redirectAfterExpiry()` 改回傳 `/login?reason=idle`，commit 6b0253e。
測試先失敗（2 pass／1 fail），改完 exit 0、3 pass／0 fail。Plan 勾選與留言草稿在 `out/linear-comment.md`。
下一步：5-1 最終審查（全新審查者、最強模型）、步驟 6 驗證留言後才開整合 PR；未做，故不宣稱完成。

需留意：
- 判定：Spec E-9740 有「影響的規格」，走規格層。E-9741 本身沒有「寫規格差異」Task；差異與歸檔在 E-9742 Task 2 與步驟 3.1（疊加順序最後一張），符合群組分工，本張不寫 `openspec/changes/`。
- 步驟 6 既有證據：未確認，尚未做。change strict 驗證與逐條對照由 E-9742 負責。
- 本環境無法執行核准憑證 `verify`。我依 2026-12-11 的核准留言與 09:20 的 `verify` 通過紀錄接續，Plan 之後沒有「計畫已修改」。
- 沒有 package.json，我用 `bun test` 跑測試，與先前基線的跑法是否一致未確認。
- 巡檢尚未完成，開 PR 前須補跑全規則。E-9742 開分支前需先完成本張的「合進 dev 前」驗證證據。
