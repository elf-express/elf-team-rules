本單是單一開發工作單，不適用 Spec／Plan 兩段式判定，不走規格層。

- 已做：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改名為 `expires_session_after_twenty_idle_minutes` 並改為 20 分鐘，commit `0d201c1`。先見 RED（1 pass／1 fail），再 GREEN（`bun test` 2 pass／0 fail，exit 0）。
- 步驟 6 原驗證留言：未確認（快照沒有）；本次驗證證據已寫入 `out/linear-comment.md`。巡檢：未做，本環境讀不到 Linear 規則，開 PR 前須補跑全規則。收尾留言：待留。開 PR：前置條件未齊（缺全新審查者審查、巡檢），本環境也不推送、不開 PR。
- `openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，已在留言標記「現況規格尚未更新」，沒有改 `openspec/`。
- 沒做的事：這個 session 沒有派 subagent 的工具，保險①（不同模型的全新審查者審整個分支）沒做，不能說審過；改動前的基線測試沒跑；`origin/dev` 不存在，審查包 base 取不到。
- 下一步：請派全新審查者（最強模型）審 `0d201c1`，並補跑巡檢。
