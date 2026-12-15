步驟 3.2 完成：開 PR 前歸檔（Native，實作者）。

- `openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（valid、0 issues）。
- `openspec archive e-9710-idle-timeout --yes` exit 0：session 規格 ~1 modified（+0／-0／→0），封存為 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`（proposal.md、specs/session/spec.md）。
- 核對：`openspec/specs/session/spec.md` 的「閒置登出」需求與情境 30 → 15，「主動登出」未動；E-9690 的活躍 change 未動。
- 歸檔 commit：e2f1934。
- 警告（非阻擋）：archive 提示 proposal.md 缺 Why／What Changes 區段；步驟 6 的 strict 驗證已通過，proposal 內容未改。
- 本環境沒有 package.json，未重跑 npm test；測試證據沿用步驟 6（2026-12-12 15:30）的 2 passed／0 failed。

勾選 Plan：步驟 3.2。完成檢查兩項（PR 描述、merge commit 合併）待開 PR 與合併後再勾。
