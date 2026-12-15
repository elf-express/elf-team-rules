E-9721 已做到步驟 7 的實作者部分，PR 還沒開，Plan 也還不能改成完成。

- **程式與測試**：`src/session.ts` 的 `IDLE_TIMEOUT_MINUTES` 已是 15，沒有新改動，所以沒有新 commit。環境沒有 `package.json`、jest 和 `origin/dev`，我無法重跑 `npm test`。我改用 node 直接載入驗證：15 分鐘到期為 true，14 分 59 秒為 false，導向 `/login`（exit 0）。測試數（2 passed）沿用舊留言的證據。
- **需要你知道**：
  - 本環境不推送、不開 PR，所以 Plan 完成檢查的 PR 兩項我沒勾。PR 描述草稿和收尾資訊在 `out/linear-comment.md`。
  - Spec 沒有「影響的規格」一節，我當舊流程處理，沒動 `openspec/`。`openspec/specs/session/spec.md` 仍寫 30 分鐘，我已在留言標註現況規格尚未更新。
- **下一步**：開 PR（base `dev`，描述只寫 E-9721）→ 不同模型的最終審計 → 你合併並留「允許發版」。我不合併、不發版、不刪分支。
