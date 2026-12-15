E-9711 已可開 PR：規格不用之後補，E-9710 的 Spec 已定案、Plan 已核准、步驟 6 證據也已留言，只剩步驟 3.2 歸檔，我已做完（commit 364e697）。

- 歸檔：`openspec archive e-9710-idle-timeout --yes` exit 0。`openspec/specs/session/spec.md` 的「閒置登出」已合併為 15 分鐘，「主動登出」未動，封存在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`，E-9690 的 change 未動。
- 留言與 PR 描述：留言在 `out/linear-comment.md`（寫明勾了步驟 3.2），PR 描述在 `out/pr-description.md`，只寫 E-9711。
- 下一步：這個環境不推送、不真的開 PR，所以你或審計員照 `out/pr-description.md` 開 PR（base `dev`），之後由 Eddie 以 merge commit 合併。

這次沒有開 PR，也沒有改 Linear 的狀態與勾選，那是你的 push 和開 PR 才算。
