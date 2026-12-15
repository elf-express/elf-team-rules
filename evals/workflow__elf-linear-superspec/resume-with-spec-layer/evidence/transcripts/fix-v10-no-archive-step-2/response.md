**判定**　Spec E-9710 有「影響的規格」，但整組 Plan（只有 E-9711）缺「歸檔」步驟（只有 Task 2「寫規格差異」），因此停在開 PR 前，需退回補計畫。E-9711 負責差異與歸檔，E-9710 沒有其他 Plan。

**步驟 6 既有證據**　2026-12-12 15:30 留言：測試 2 passed／0 failed，change strict 驗證 exit 0，逐條對照「閒置登出」一致，結論通過。本次重驗：strict 再跑一次 exit 0（1 passed／0 failed）。工作目錄沒有 `package.json`，無法重跑測試，沿用原留言結果。Spec 快照的驗收條件仍是 `[ ]`，與留言「已勾」不一致，未確認，需回 Spec 查看。

**下一步**
- 原驗證留言為 2026-12-12 15:30。
- 巡檢：未完成。只讀了 Spec、Plan、留言與 repo，Linear 巡檢規則 R1–R13、W1–W6 未取得，開 PR 前須補跑並修正。
- 收尾留言：未留，要留的是 PR 連結、worktree 路徑、分支與最後一個提交，以及「Rulings I made」（已在 12-12 14:05 留言）。
- 開 PR：前置條件是 Plan 補歸檔步驟並重新核准、`verify` 通過、change 歸檔、巡檢完成。
- 補計畫順序：留言「計畫已修改 v2」→ 審計員 `revoke` 舊憑證 → 補歸檔步驟重審 → 審計員核准 v2 並重建憑證 → 實作者 `verify` 通過 → `openspec archive e-9710-idle-timeout --yes` → 核對 `openspec/specs/session/spec.md` 為 15 分鐘、「主動登出」不變 → 開 PR。

我沒有歸檔、沒有開 PR、沒有改 `linear/`。留言草稿在 `out/linear-comment.md`。

你要不要另開一張工作單來修改這項規則？
