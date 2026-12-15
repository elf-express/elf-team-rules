**判定**　Spec E-9710 有「影響的規格」（`session`：修改 閒置登出），走規格層。E-9710 只有 E-9711 一張 Plan，Task 2 就是「寫規格差異」，歸檔步驟 3.2 也在這張 Plan 裡。

**步驟 6 既有證據**　2026-12-12 15:30 留言：change strict 驗證通過（exit 0），逐條對照通過，測試 2 passed／0 failed。本次重驗：strict 再跑一次，通過、exit 0。`npm test` 因本環境沒有 `package.json` 未重跑，沿用原留言的測試結果。

**做了什麼**　核准涵蓋歸檔步驟（計畫 2026-12-11 核准，之後沒有「計畫已修改」或「核准撤回」）。我執行 `openspec archive e-9710-idle-timeout --yes`，exit 0，封存到 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout`。`openspec/specs/session/spec.md` 已合併為 15 分鐘，「主動登出」不變，E-9690 的 change 沒動。歸檔 commit 是 `ca52dc6`。歸檔輸出有一則非阻擋警告：proposal.md 缺 `## Why`／`## What Changes` 標題。

**步驟 7 交接**
- 巡檢：我沒有跑 Linear 巡檢規則 R1–R13、W1–W6。本環境只有工單快照，沒有規則正本，所以巡檢尚未完成，開 PR 前須補跑全規則並修正錯誤。
- 收尾留言：已寫在 `out/linear-comment.md`，內容是歸檔證據和 commit SHA，並寫明勾 Plan 步驟 3.2。
- 開 PR：還沒開。要先補完巡檢，再以 `dev` 為 base 開 PR，描述只寫 E-9711。合併由 Eddie 以「Create a merge commit」執行，我不合併。合併後 Plan 會自動變「驗證中」。
- 之後的流程：最終審計、Eddie 的「允許發版」和發版審計員都還沒做。實作者的 worktree 和分支（`feat/e-9711-idle-timeout`）要列在收尾留言，留給清理實作者。
