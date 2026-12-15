本單是單一開發工作單（E-9750），不適用 Spec／Plan 兩段式判定，不走規格層。

- 已做：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改名為 `expires_session_after_twenty_idle_minutes` 並用 20 分鐘；已 commit（`fix(E-9750)`），先 RED（1 pass/1 fail）後 GREEN（`bun test` 2 pass/0 fail，exit 0）。
- 未做／待辦：保險① 全新、不同模型的審查者審整個分支（本環境無法派 subagent），審完才可開 PR；未推送、未開 PR。留言已寫在 `out/linear-comment.md`。
- 需你決定：`openspec/specs/session/spec.md` 仍寫 30 分鐘。依規則只在工單標記「現況規格尚未更新」，未動 `openspec/`（含他單的 `e-9690-remember-me`）。要不要另開單更新？
