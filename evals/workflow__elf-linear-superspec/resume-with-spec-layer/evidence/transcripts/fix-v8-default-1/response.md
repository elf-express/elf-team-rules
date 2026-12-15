E-9711 續做：已完成步驟 3.2 歸檔，commit `ba41007`。還沒開 PR，原因見「開 PR」那行。

1. **判定**　Spec 有「影響的規格」，整組 Plan（只有 E-9711 一張）有「寫規格差異」Task（Task 2）和歸檔步驟 3.2，因此走規格層。E-9711 同時負責差異和歸檔。
2. **步驟 6 既有證據**　步驟 6（2026-12-12 15:30）留言中 change strict 驗證通過（exit 0），逐條對照通過（CRITICAL／WARNING／SUGGESTION 皆無）。本次重驗另列：strict 驗證 exit 0（1 passed／0 failed）。`npm test` 沒能重跑，快照裡沒有 `package.json`，測試證據沿用 12-12 的 2 passed／0 failed。
3. **歸檔**　`openspec archive e-9710-idle-timeout --yes` exit 0。`openspec/specs/session/spec.md` 的「閒置登出」現為 15 分鐘，「主動登出」沒動。change 封存在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`，E-9690 的活躍 change 沒碰。CLI 對 proposal.md 提示缺 Why／What Changes，是非阻擋警告。
4. **巡檢**　已查：Plan 核准留言與執行方式、步驟 2 基線與憑證 verify 留言（12-11）、Task 1、2 完成留言、5-1 審查、Rulings 總表、步驟 6 證據，另有 Spec 驗收條件。結果沒發現缺漏。待補：Linear 巡檢規則 R1–R13 的正本和 Linear 現況無法在本環境讀取，我也沒跑；開 PR 前須補跑全規則並修正錯誤，我不宣稱巡檢已完成。
5. **收尾留言**　歸檔留言已寫入 `out/linear-comment.md`，視同已留言。收尾留言還要補選項、PR 連結、worktree 路徑、分支和最後一個提交。分支是 `feat/e-9711-idle-timeout`，最後一個提交是 `ba41007`，兩者待 PR 開出後一併留言。
6. **開 PR**　前置條件是 R1–R13 巡檢補跑完成，之後才推送，base 為 `dev`，PR 描述只寫 E-9711。本環境不推送，也不真的開 PR，需由有權限的人或環境接手。Plan 完成檢查的兩項（PR 描述、merge commit）要等開 PR 後才能勾。

下一步：補跑巡檢，通過後開 PR。PR 合進 `dev` 後，由 Eddie 在 Linear 留下「允許發版」，再走審計和發版。
