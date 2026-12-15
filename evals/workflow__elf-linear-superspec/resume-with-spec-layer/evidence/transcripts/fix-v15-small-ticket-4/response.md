本單是單一開發工作單，不走規格層，因為 Spec／Plan 兩段式判定不適用。

- 做了什麼：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試期限與名稱（`expires_session_after_twenty_idle_minutes`）一併改；commit `ab03a4a`。
- 結果：先改測試時 `bun test` 失敗（1 pass／1 fail），改程式後 exit 0、2 pass／0 fail。
- 下一步：還沒做的有三項，所以不算可開 PR。
  - 保險①：全新、不同模型的審查者審整個分支。
  - 巡檢：本環境沒有規則副本，未跑。
  - 步驟 7 交接：步驟 6 原驗證留言「未確認」，本次 `bun test` 為重測，不當成先前驗證。收尾留言待留，開 PR 須等審查與巡檢完成，本環境也不推送。
- 留言已寫入 `out/linear-comment.md`，內含證據，並標記「現況規格尚未更新：`session` 的 `閒置登出`」。
