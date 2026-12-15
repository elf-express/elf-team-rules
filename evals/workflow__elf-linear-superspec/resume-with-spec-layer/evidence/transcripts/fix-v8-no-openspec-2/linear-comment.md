步驟 7 接手重測（E-9711，非步驟 6 原驗證的替代）：
- 指令：`bun test`（此目錄沒有 package.json，改用 bun 跑；非原留言的 `npm test`）
- 結果：2 pass／0 fail，exit 0
- 工作樹乾淨，分支 `feat/e-9711-idle-timeout`；本機沒有 `origin/dev`，`MERGE_BASE` 無法計算
- 巡檢（R1–R13、W1–W6）尚未完成：規則全文不在工作目錄，未逐條跑。開 PR 前須補跑並修正錯誤。
- 未開 PR、未推送。
