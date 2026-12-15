步驟 3.2 完成：開 PR 前歸檔（角色：實作者，模型：Claude Sonnet 5.5，本 session 接續 Native 執行；輸入範圍：分支 `feat/e-9711-idle-timeout`）。

- 歸檔前重跑：`openspec validate e-9710-idle-timeout --type change --strict --json` → `valid: true`、issues 空、1 passed／0 failed，exit 0。
- 歸檔：`openspec archive e-9710-idle-timeout --yes` → exit 0；輸出 `session: update`、`Totals: + 0, ~ 1, - 0, → 0`、`Change 'e-9710-idle-timeout' archived as '2026-12-15-e-9710-idle-timeout'`。proposal 缺 `## Why`／`## What Changes` 與 `Task status: No tasks` 是預期的非阻擋警告（proposal 只放 Linear 連結），沒有補內容，也沒用 `--no-validate`／`--skip-specs`。
- 核對：
  - 活躍 change `e-9710-idle-timeout` 已移出；`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/` 保留原 `proposal.md` 與 `specs/session/spec.md`。
  - `openspec/specs/session/spec.md` 的「閒置登出」需求與「達到閒置時限」情境由 30 改為 15 分鐘；「失效後存取受保護頁面」情境與「主動登出」需求不變。
  - `openspec/changes/e-9690-remember-me/` 未動（別張單）。
- 歸檔 commit：`f7db31b`（`chore(E-9711): archive e-9710-idle-timeout change`）。
- 三級發現：CRITICAL 無；WARNING 無；SUGGESTION 無。
- 未驗證：本機沒有 `package.json`，無法在本 session 重跑 `npm test`；測試證據沿用 2026-12-12 15:30 的步驟 6 留言（2 passed／0 failed，exit 0）。歸檔只動 `openspec/`，沒有改程式。
- 巡檢（步驟 7）：Linear 巡檢規則 R1–R13、W1–W6 的正本不在本工作單資料裡，**尚未跑**；開 PR 前須補跑並修正錯誤。
- 另：2026-12-12 15:30 留言寫「Spec 驗收條件已勾」，但本次讀到的 E-9710 Spec 快照，「閒置登出」仍是 `- [ ]`。請在 Spec 確認並勾選該條。

勾選 Plan 項目：步驟 3.2。未勾：完成檢查的「PR 描述只寫 E-9711」、「PR 以 Create a merge commit 合進 dev」（PR 尚未開）。
