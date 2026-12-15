**步驟 3.2 歸檔完成**（角色：實作者，Claude Sonnet 5.5，Native）

- 前置：Spec E-9710 已定案、Plan 已核准（2026-12-11）、Plan 步驟 3.2 已涵蓋歸檔；步驟 6 於 2026-12-12 通過。
- 歸檔前重跑：`openspec validate e-9710-idle-timeout --type change --strict --json` exit 0（1 passed／0 failed）。測試本次未重跑：repo 沒有 package.json 或測試執行器，沿用 2026-12-12 留言的 2 passed／0 failed。
- 指令：`openspec archive e-9710-idle-timeout --yes` exit 0；session 規格 ~1 modified（+0／-0）；封存於 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。
- 核對：`openspec/specs/session/spec.md` 的「閒置登出」為 15 分鐘，兩個情境完整；「主動登出」未變；E-9690 的活躍 change 未受影響。
- 歸檔 commit：fc710cb
- 警告（非阻擋）：proposal.md 沒有 Why／What Changes 章節，是既有格式（只有 Linear 連結），未改。
- 勾選：Plan 步驟 3.2。「完成檢查」兩項待開 PR 與合併後勾。
