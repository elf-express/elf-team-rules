E-9711 的 Task 1、Task 2 和驗證都已完成，我沒有再做新的實作。change 的 strict 驗證重跑了一次，exit 0。這裡沒有 package.json，所以沒重跑單元測試，測試結果沿用工作單上的紀錄（2 passed／0 failed）。

我在開 PR 前停下了。E-9711 是 E-9710 唯一一張 Plan，依 SuperSpec 規則 8 和步驟 7，要先歸檔 change，且歸檔要在核准的 Plan 範圍內。現行已核准的 Plan 沒有列歸檔步驟，所以我沒歸檔，也沒開 PR。

下一步需要審計員或 Eddie 處理：
1. 留言「計畫已修改 v2」並 `revoke` 舊憑證。
2. 補上 `openspec archive e-9710-idle-timeout --yes` 的步驟。
3. 重新核准並建立憑證。

憑證建好、實作者 `verify` 通過後，我再歸檔、重驗、開 PR。

要留到工作單的留言寫在 `out/linear-comment.md`。
