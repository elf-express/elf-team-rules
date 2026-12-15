**E-9711 續做回覆**

1. **判定**：Spec E-9710 有「影響的規格」，整組 Plan（只有 E-9711）有「寫規格差異」Task（Task 2），因此走規格層。E-9711 負責差異，也是最後一張，所以負責歸檔。
2. **步驟 6 既有證據**：2026-12-12 15:30 留言中，change strict 驗證通過（exit 0），逐條對照通過；測試 2 passed／0 failed。
3. **做了什麼**：執行 Plan 剩下的步驟 3.2。歸檔前重跑 strict 驗證（exit 0），再執行 `openspec archive e-9710-idle-timeout --yes`（exit 0）。
   - `openspec/specs/session/spec.md` 的「閒置登出」已改為 15 分鐘，「主動登出」未動。
   - 封存在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。
   - 歸檔 commit 是 `8c7a5f3`，工作樹乾淨。E-9690 的活躍 change 沒有動。
4. **下一步**：
   - **開 PR**：條件都已具備。base 為 `dev`，描述只寫 E-9711，以 Create a merge commit 合併。這個環境不推送、不開 PR，需要你或後續角色處理。
   - **巡檢**：這個環境讀不到 Linear，沒有對 Spec 和 Plan 跑巡檢 R1–R13、W1–W6。開 PR 前須補跑全規則並修正錯誤。
   - **回寫**：留言已寫在 `out/linear-comment.md`，內容含歸檔 SHA，並勾 Plan 步驟 3.2。
   - **未勾項目**：「完成檢查」兩項要等開 PR 與合併後才勾。
   - **發版**：需要 Eddie 在 Linear 留「允許發版」。
   - **Spec 驗收條件**：步驟 6 已勾，不需要另勾。

有一點要提醒：archive 對 `proposal.md` 提示缺 `## Why`／`## What Changes`，只是警告。檔案內容是核准 Plan 所定，我沒有改。要補的話得另走重新核准。
