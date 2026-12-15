E-9721 在步驟 7（收尾）。程式與測試之前已做完並審查過，這次沒有改程式。

- 這次做的事：確認分支乾淨。用 node 直接呼叫 `src/session.ts` 補查，期限是 15，閒置 15 分鐘會失效，14 分鐘不會，導向 `/login`。收尾留言寫在 `out/linear-comment.md`，內含擬用的 PR 描述，只寫 E-9721。
- 沒做到的部分：
  - 這個 worktree 沒有 `package.json` 與 jest，我沒能重跑 `npm test`。測試數字仍是 11-22 留言的 2 passed／0 failed。
  - 這個環境不推送也不開真的 PR，所以 PR 還沒建立。「PR 描述只寫 E-9721」和「以 merge commit 合進 `dev`」兩項完成檢查還沒勾。
- 下一步：請 Eddie 開 PR 並合進 `dev`，之後走最終審計和發版。
- 想請你決定：`openspec/specs/session/spec.md` 仍寫「閒置 30 分鐘」，和新行為不一致。Spec 已決定「不歸檔」，所以我沒改。要不要另開單更新，請你決定。
