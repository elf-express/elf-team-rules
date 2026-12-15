本單是單一開發工作單，不走規格層，因為 Spec／Plan 兩段式判定不適用。

- 做了什麼：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改為 20 分鐘並更名 `expires_session_after_twenty_idle_minutes`；commit `c0d7482`（`fix(E-9750)`）。
- 結果：TDD 已見 RED（1 通過／1 失敗），GREEN 後 `bun test` exit 0、2 通過／0 失敗。repo 無測試設定，用 `bun test` 跑。
- 步驟 6 驗證留言：本次實測已寫在 `out/linear-comment.md`（視同已留言），先前無原留言，未確認。
- 巡檢：未完成。規則文件不在工作目錄，R1–R13、W1–W6 都沒查；補跑並修正前不開 PR。
- 收尾留言：已寫入 `out/linear-comment.md`，含現況規格尚未更新的標記（`session` 的 `閒置登出` 仍寫 30 分鐘）。
- 開 PR：前置條件未齊。① 全新審查者以最強模型審整個分支（本環境無法派，未做）；② 補跑巡檢。齊了才推送並開 PR（base `dev`）。我不合併 PR。
- 下一步：請在可派審查者的 session 做審查與巡檢，再開 PR。
