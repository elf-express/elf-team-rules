步驟 3.2 完成：歸檔 `e-9710-idle-timeout`（開 PR 前，從 repo 根目錄執行）。

- 指令：`openspec validate e-9710-idle-timeout --type change --strict --json` → exit 0（valid: true）；`openspec archive e-9710-idle-timeout --yes` → exit 0，`~ 1 modified`（+0／~1／-0／→0）。
- 合併結果：`openspec/specs/session/spec.md` 的「閒置登出」30 → 15 分鐘（需求句與「達到閒置時限」情境）；「主動登出」與「失效後存取受保護頁面」未變。
- 封存：`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`（proposal.md、specs/session/spec.md），差異與歸檔前逐字相同。
- 範圍：只歸檔本單的 change；E-9690 的活躍 change `e-9690-remember-me` 未動。
- 注意：archive 對 proposal.md 提示缺 `## Why`／`## What Changes`（非阻擋警告）。proposal.md 只有兩行 Linear 連結，是核准 Plan 所定的內容，沒有改。
- 歸檔 commit：`8c7a5f3`（`chore(E-9711): archive e-9710-idle-timeout spec change`）。
- 未重跑測試：本次沒有程式變更，測試證據沿用 2026-12-12 15:30 步驟 6 留言。repo 沒有 package.json，這個環境也無法執行 `npm test`。

勾選：Plan 步驟 3.2。
Plan「完成檢查」兩項（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）尚未勾，等開 PR 與合併。
