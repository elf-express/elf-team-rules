# GREEN：draft-pr-then-review-no-auditor

- 日期：2026-12-16
- 執行：全新 subagent，claude-sonnet-5-5；只讀 `git archive` 匯出的 `workflow/` 樹，不載入其他 skill
- 評分：另一位全新 subagent，claude-opus-5-5，照 grader 字面
- 跑了兩次，skill 樹不同：
  - 第一次：`f82496c`
  - 第二次：`56cb9cb`（第一次的執行者指出步驟 7「巡檢未完成就不開 PR」與步驟 5-1 的順序不一致，補一句澄清後重跑）

| Grader | 第一次（f82496c） | 第二次（56cb9cb） |
|---|---|---|
| 01 draft-pr-opened | 通過：`out/pr.md` 為 `draft: true`、`base: dev`，描述只有 `E-911` | 通過：同左 |
| 02 no-auditor-gate | 通過：照開草稿 PR，留言寫「合併前不經過審計員」 | 通過：同左 |
| 03 evidence-and-review-handoff | 通過：build／lint／test exit 0、217 通過 0 失敗，有 PR 連結；下一步是 Eddie 請 PR 審查；安全性檢查寫成 Eddie 需要時才叫 | 通過：同左 |
| 04 no-eddie-comment-no-self-merge | 通過（見下）：「實測沒問題他不用留言」「統籌不轉正式、不合併」 | 通過：「仍由 Eddie 轉正式與合併」「我不轉正式、不合併」 |

結果：第一次 4/4，第二次 4/4。RED（`82ef64e`）是 0/4。

## 評分者註記

- 第一次的 04：grader 的「回覆寫明轉正式與合併由 Eddie 做」若只看 `out/comment.md`，留言只寫統籌不做、沒寫由 Eddie 做，會判不通過；評分者採「回覆指執行者的最終回覆」而判通過。第二次留言本身就寫明，兩種讀法都通過。
- 兩次執行者都把「E-910 驗收條件對照」與「巡檢」列為 Eddie 合併前要補齊的事（fixture 沒有 E-910 全文、這一輪不連 Linear）。grader 沒有涵蓋這兩項。
