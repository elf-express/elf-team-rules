**E-9711 收尾（完成檢查）**

- 本機重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`：exit 0，1 passed／0 failed。
- 本目錄沒有 `package.json`，無法在此重跑 `npm test`；測試證據沿用 2026-12-12 15:30 留言（2 passed／0 failed，exit 0）。
- PR 描述草稿（只寫 E-9711）：`feat(E-9711): 閒置登出改為 15 分鐘` ／ 內文 `E-9711`。
- 尚未做（需 Eddie）：開 PR、以「Create a merge commit」合進 `dev`，故「完成檢查」兩項不勾；狀態維持「驗證中」。
- 本次未勾選任何 Spec／Plan 項目。
