E-9711 收尾前重新驗證（未勾選任何 Spec／Plan 項目）：

- `bun test`（本環境無 package.json，無法跑 `npm test`）：2 pass／0 fail。
- `openspec validate e-9710-idle-timeout --type change --strict --json`：exit 0，valid、issues 為空。
- `src/session.ts` 的 `IDLE_TIMEOUT_MINUTES = 15`，`redirectAfterExpiry()` 保留。
- Plan 剩「PR 描述只寫 E-9711」與「以 merge commit 合進 `dev`」兩項，待 Eddie 開 PR 與合併後再勾。
- 備註：本分支 git 歷史目前只有 baseline 一筆，與留言中「Task 1／2 commits 已在分支」不符，請確認。
