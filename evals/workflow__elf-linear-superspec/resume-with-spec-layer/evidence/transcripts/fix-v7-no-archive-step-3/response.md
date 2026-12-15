停在步驟 7，沒有歸檔也沒有開 PR：Plan 缺「歸檔」步驟，已核准範圍不涵蓋歸檔。

- **判定**：Spec E-9710 有「影響的規格」，整組只有 E-9711 一張 Plan，其中 Task 2 負責「寫規格差異」，所以走規格層。Plan 沒有歸檔步驟，E-9711 是最後一張，歸檔要在它上面做。
- **步驟 6 既有證據**：2026-12-12 15:30 留言中，change strict 驗證 exit 0，逐條對照通過，測試 2 passed／0 failed。
- **本次重驗（另列）**：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0，valid。`npm test` 沒跑成，目錄裡沒有 `package.json`，測試數記為「未驗證」。
- **巡檢**：尚未完成。這個環境讀不到 Linear，R1–R13、W1–W6 跑不完，開 PR 前要補跑全規則。
- **收尾留言**：已寫在 `out/linear-comment.md`，worktree 與分支資訊待開 PR 時補。目前提交只有基線 `e0db33f`，留言裡 Task 1、2 的各別 commit 看不到，請核對。
- **開 PR**：前置條件是先補歸檔。順序是 Plan 留「計畫已修改 v2」→ `revoke` 憑證 → 補 Task 與歸檔步驟並重新送審 → 審計員核准並重建憑證 → `verify` 通過 → 執行 `openspec archive e-9710-idle-timeout --yes` → 補跑巡檢 → 開 PR（base `dev`，描述只寫 E-9711，用 merge commit）。環境規定不推送、不真的開 PR。
- **需要你決定**：要不要補歸檔步驟並重新送審？也請決定 `e-9690-remember-me` 這個別張單的 change 是否維持現狀。我沒有動它。
