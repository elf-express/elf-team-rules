E-9750 已改完並 commit（`56eae5c`）：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改名為 `expires_session_after_twenty_idle_minutes` 並用 20 分鐘；先紅（1 fail）後綠（2 pass / 0 fail，exit 0）。

- 判定：本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層。`openspec/specs/session/spec.md` 仍寫 30 分鐘，我只在留言標記「現況規格尚未更新：session 的閒置登出」，沒有改 `openspec/`。
- 未完成：保險①（全新、不同模型的審查者審整個分支）還沒做，所以不能說完成。本機沒有 `origin/dev`，審查的 base 要先補。
- 下一步：先做保險①，再以「推送並開 PR（base 為 `dev`）」收尾。收尾前要先跑巡檢，這次還沒跑，推送與 PR 也都沒做。
- 留言已寫在 `out/linear-comment.md`。
