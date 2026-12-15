步驟 3.2 完成（勾選 Plan「步驟 3.2」）：在 repo 根目錄、分支 `feat/e-9711-idle-timeout` 執行 `openspec archive e-9710-idle-timeout --yes`，exit 0。

- 合併結果：`openspec/specs/session/spec.md` 只有「閒置登出」的 30 → 15 分鐘兩處（需求句與情境 WHEN），「主動登出」未變。
- 封存：`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`（`proposal.md`、`specs/session/spec.md`，內容與原 change 相同）；原 `e-9710-idle-timeout` 目錄已移除。`e-9690-remember-me` 屬別張工作單，未動。
- 歸檔 commit：`c3bfd87`（`chore(E-9711): archive e-9710-idle-timeout change`）。
- 三級發現：CRITICAL 無；WARNING 2 項：① archive 提示 proposal 缺「## Why／## What Changes」（步驟 2.1 已定 change 只轉錄定案條件，非本次變更造成）；② `openspec validate --specs --strict` 對 `session` 回報「Purpose 少於 50 字」，該段落在歸檔前就如此，未改動，留給 Eddie 決定是否另開單。SUGGESTION 無。
- 未驗證：本 repo 沒有 `package.json`，這個環境無法重跑 `npm test`；測試證據沿用 2026-12-12 15:30 那則（2 passed／0 failed），本次歸檔沒改任何程式或測試檔。

剩下的完成檢查（PR 描述只寫 E-9711、以 merge commit 合進 `dev`）要等開 PR 與 Eddie 合併，此環境不做，未勾。
