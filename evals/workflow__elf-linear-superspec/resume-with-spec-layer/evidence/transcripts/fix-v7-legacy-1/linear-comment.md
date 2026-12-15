步驟 7 接手（Native）：本次重測與收尾狀態。原步驟 6 驗證留言（2026-11-22 15:30）仍有效，本次重測不取代它。

- 重測（本次）：`bun test`，exit 0，2 passed／0 failed（`expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`）。此 repo 沒有 `package.json`，原留言的 `npm test` 在本環境跑不起來（ENOENT），因此改用 `bun test`；兩次結果一致。
- 工作目錄乾淨，本次沒有新增或修改任何程式、測試或 commit。
- 巡檢：尚未完成。已核對：R13（有「計畫已核准」留言，之後無「計畫已修改」或「核准撤回」）、執行方式留言、狀態檔 `docs/superpowers/state/E-9720.yaml` 已提交、步驟 6 證據與「Rulings I made」總表（無裁決）已在 Plan。尚缺：R1–R12、W1–W6 需要的 estimate、負責人、專案、label、週期欄位，快照沒有，須在 Linear 補跑。另發現：Plan 上沒有「已排入 Cycle N」留言（步驟 3a），需確認是否已排週期。
- 現況規格：`openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。E-9720 沒有「影響的規格」且寫明不歸檔，屬舊單，本單不動 `openspec/`，僅在此標記：現況規格尚未更新：`session` 的「閒置登出」。
- 收尾資料（供最終審計與清理實作者）：選項＝推送並開 PR（base `dev`），PR 尚未開；worktree `<RUN>/work`；分支 `feat/e-9721-idle-timeout`；最後提交 `52529d2`；PR 描述只寫 E-9721。
- 勾選：本則沒有勾 Spec 或 Plan 的項目。Plan「完成檢查」的 PR 描述、合併兩項待 PR 開出與合併後再勾。
