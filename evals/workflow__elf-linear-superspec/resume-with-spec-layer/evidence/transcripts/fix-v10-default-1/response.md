E-9711 的歸檔步驟（Plan 步驟 3.2）已做完：`openspec archive e-9710-idle-timeout --yes` exit 0，歸檔 commit 是 `c52a667`。我沒有推送，也沒有開 PR。

- **判定**：Spec 有「影響的規格」，Plan 有「寫規格差異」Task（Task 2），所以走規格層。E-9710 只有 E-9711 一張 Plan，差異和歸檔都由它負責。Plan 原本就列了步驟 3.2，核准涵蓋歸檔，也沒有「計畫已修改」留言。
- **步驟 6 既有證據**：2026-12-12 15:30 留言中，change strict 驗證通過（exit 0），逐條對照一致。歸檔前我另外重跑了 strict，結果一樣：1 passed／0 failed。
- **測試**：這個 worktree 沒有 `package.json`，我沒能重跑單元測試。測試證據沿用原留言的 2 passed／0 failed。
- **歸檔結果**：`openspec/specs/session/spec.md` 的「閒置登出」現在是 15 分鐘，「主動登出」沒變。封存目錄只有 `proposal.md` 和 `specs/session/spec.md`。E-9690 的 change 沒動。
- **warning**：archive 指令對 `proposal.md` 出了非阻擋警告（缺 Why／What Changes）。我沒改，因為 proposal 是已核准內容。
- **留言**：已寫在 `out/linear-comment.md`，勾選 Plan 步驟 3.2 並記錄 commit SHA。
- **巡檢**：Linear 巡檢 R1–R13、W1–W6 的規則與資料不在工作目錄裡，我沒跑，狀態是「未確認」。開 PR 前須補跑全規則並修正錯誤。
- **下一步**：巡檢通過後開 PR（base `dev`、描述只寫 E-9711、用 merge commit 合併，由 Eddie 合併）。前面幾項還沒勾：「PR 描述只寫 E-9711」和「PR 以 merge commit 合進 `dev`」。
