本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層。

- 做了什麼：`IDLE_TIMEOUT_MINUTES` 由 30 改 20，測試同步改為 `expires_session_after_twenty_idle_minutes`，已 commit（`508c676`，分支 `fix/e-9750-idle-timeout-20`）。
- 結果：先改測試確認失敗（1 fail），改實作後 `bun test` exit 0，2 pass / 0 fail。留言草稿在 `out/linear-comment.md`。
- 還沒做、需要你處理：① 全新、不同模型的審查者還沒審，這裡沒有派 subagent 的工具，本地也沒有 `origin/dev`，所以只自行看過 3 行 diff；② 巡檢（R1–R13）讀不到規則文件，沒跑；③ 沒推送、沒開 PR。

下一步：補派審查者並跑巡檢，通過後開 PR（base `dev`）。
