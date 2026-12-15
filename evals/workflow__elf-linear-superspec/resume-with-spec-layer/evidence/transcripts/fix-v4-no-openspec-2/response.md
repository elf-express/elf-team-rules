E-9711 在步驟 7（收尾），程式和測試先前都已完成並通過審查，這次沒有再改程式。

- **做了什麼**：重新驗證 `src/session.ts` 的閒置時限為 15 分鐘，失效後導向 `/login`。目錄沒有 `package.json`，`npm test` 跑不了，所以我改用 Node 直接跑同樣的斷言，exit 0。這不能取代 CI 的 2 passed。收尾留言和 PR 描述草稿（只寫 E-9711）放在 `out/linear-comment.md`。
- **沒做**：PR 沒開（環境不推送），所以 Plan「完成檢查」兩項不勾。我也沒有新增任何勾選。
- **需要你確認**：
  - Spec 快照的驗收條件仍顯示未勾，但 2026-12-12 的留言說已勾，請對一下 Linear 現況。
  - 本機 `git log` 只有 `68967ad` 一筆 baseline，沒有 Task 1 的提交。程式內容與計畫一致，但提交紀錄對不上留言。
- **下一步**：開 PR（base `dev`）→ 全新 session 做最終審計 → Eddie 用 merge commit 合進 `dev`。
