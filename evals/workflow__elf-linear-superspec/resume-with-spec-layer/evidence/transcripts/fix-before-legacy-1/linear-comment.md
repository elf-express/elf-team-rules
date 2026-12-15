步驟 7 收尾（選項：推送並開 PR，base 為 `dev`）。實作者交接：

- 角色／模型：實作者（Native），Claude Sonnet 5.5；本 session 沒有新的程式變更，只做收尾核對。
- PR：此環境不推送、不真的開 PR，尚無連結。PR 描述已備妥，只寫 E-9721，結尾附 Claude Code 署名。
- worktree：`<RUN>/work`；分支 `feat/e-9721-idle-timeout`；最後提交 `52529d2`。
- 未勾：「PR 描述只寫 E-9721」「PR 以 Create a merge commit 合進 dev」，兩項要等 PR 實際開出與合併後才勾。
- 本 session 沒有重跑測試：repo 沒有 `package.json`，無法執行 `npm test`。程式本身的證據以 15:30 的步驟 6 留言為準。
- Spec 沒有「影響的規格」一節，屬舊流程，不寫 `openspec/`，Spec 的規格歸檔欄也是「不歸檔」。現況規格 `openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘，與本單的行為不一致，尚未更新。
- 下一步：Eddie 開 PR 並合進 `dev`，再由最終審計（與實作者不同模型）接手。
