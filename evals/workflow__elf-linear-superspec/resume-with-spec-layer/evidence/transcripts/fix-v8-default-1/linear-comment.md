步驟 3.2 完成（勾選：Plan 步驟 3.2）：開 PR 前已歸檔。

- 歸檔前重驗：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1 passed／0 failed）。
- `openspec archive e-9710-idle-timeout --yes` exit 0；change 封存為 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`；`openspec/specs/session/spec.md` 的「閒置登出」已併為 15 分鐘（Totals: ~1 modified），「主動登出」未變；E-9690 的活躍 change 未動。
- 歸檔 commit：ba41007（`chore(E-9711): archive e-9710-idle-timeout change`）。
- 備註：歸檔 CLI 對 proposal.md 提示缺 Why／What Changes（non-blocking 警告）；proposal 只有連結是 Task 2 核准的內容，未修改。
- 本次未重跑 `npm test`：此環境快照沒有 package.json。測試證據沿用 2026-12-12 15:30 步驟 6 留言（2 passed／0 failed）。
