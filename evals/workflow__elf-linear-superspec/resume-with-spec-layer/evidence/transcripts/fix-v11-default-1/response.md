**E-9711 續做：步驟 3.2 歸檔已完成**

1. **判定**　Spec E-9710 有「影響的規格」（`session`：修改 閒置登出），所以走規格層。整組只有 E-9711 一張 Plan，Task 2 負責寫規格差異，步驟 3.2 負責歸檔，沒有缺漏。
2. **步驟 6 既有證據**　步驟 6 2026-12-12 15:30 留言中，change strict 驗證通過（exit 0），逐條對照一致，測試 2 passed／0 failed。本次重驗另列：strict 再跑一次，exit 0。`npm test` 在這個環境沒有 `package.json`，無法重跑，這一項未驗證。
3. **已做**　歸檔前核對 Plan 核准版本已涵蓋步驟 3.2，核准後沒有「計畫已修改」留言。我執行了 `openspec archive e-9710-idle-timeout --yes`，結果是 `session` 規格 1 條 modified。封存在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout`。`openspec/specs/session/spec.md` 的「閒置登出」現為 15 分鐘，「主動登出」沒變，E-9690 的 change 也沒動。歸檔 commit：`6f32dd1`。
4. **收尾交接**
   - 步驟 6 原驗證留言：2026-12-12 15:30，結果通過。
   - 巡檢：「Linear 巡檢規則」R1–R13、W1–W6 的全文不在這個環境，我沒辦法跑。只核對過 R13：核准留言存在。**巡檢尚未完成，開 PR 前須補跑全規則並修正錯誤。**
   - 收尾留言：已寫在 `out/linear-comment.md`，內含 commit SHA，並勾 Plan 步驟 3.2。
   - 開 PR：這個環境不推送、不開 PR。前置條件是上面的巡檢補完。PR base 是 `dev`，描述只寫 E-9711，並選「Create a merge commit」。之後還要勾 Plan 的兩項完成檢查，並讓最終審計、Eddie 合併與「允許發版」依序進行。

另外，proposal 缺 `## Why`／`## What Changes`，archive 給了非阻擋警告。change 已封存，我沒有改它。
