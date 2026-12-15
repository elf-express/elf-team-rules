步驟 7 收尾（實作者，Claude Sonnet 5.5，接續既有 session 資料）：

- 選項：開 PR 合進 `dev`（base `dev`）。PR 尚未開（此環境不推送、不開 PR）；PR 描述草稿只寫 E-9721，開 PR 後再貼連結。
- worktree：目前工作目錄；分支 `feat/e-9721-idle-timeout`；最後提交 `52529d2`。
- 不勾「完成檢查」的 PR 描述與合併兩項：PR 還沒開、合併由 Eddie 執行。
- 待 Eddie 決定：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，與 E-9720 Spec「不歸檔」及程式（15 分鐘）不一致。我沒有修改；要同步請由 Eddie 決定改 Spec 或另開單。
- 本次沒有重跑測試：repo 沒有 `package.json`／`node_modules`，無法在這裡執行 `npm test`；測試證據沿用 2026-11-22 15:30 的留言。
