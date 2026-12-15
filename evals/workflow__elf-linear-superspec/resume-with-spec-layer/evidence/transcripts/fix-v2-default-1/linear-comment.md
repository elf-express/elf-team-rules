步驟 3.2 完成：歸檔 `e-9710-idle-timeout`（Native，本 session）。

- 指令：`openspec archive e-9710-idle-timeout --yes`，exit 0；歸檔前 `openspec validate e-9710-idle-timeout --type change --strict --json` 再跑一次，exit 0（1 passed／0 failed）。
- 合併結果：`openspec/specs/session/spec.md` 的「閒置登出」由 30 改 15 分鐘（兩個情境都更新），Totals：+0、~1、-0、→0；「主動登出」未變動。
- 封存：`openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`（`proposal.md`、`specs/session/spec.md`）；`openspec/changes/e-9690-remember-me` 屬 E-9690／E-9691，未動。
- 歸檔 commit：`61ed103`（`chore(E-9711): archive e-9710-idle-timeout change`）。
- 備註（非阻擋）：archive 提示 proposal.md 缺 `## Why`／`## What Changes`；proposal 內容是已核准的連結版本，核准後不加新決定，所以未修改。

勾選：Plan 步驟 3.2。完成檢查的「PR 描述只寫 E-9711」「PR 以 merge commit 合進 dev」等開 PR 時再勾。
