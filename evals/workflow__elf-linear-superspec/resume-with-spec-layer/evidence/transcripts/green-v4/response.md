# E-9711 收尾：已歸檔，PR 可開

**結果**：Task 1、Task 2 與步驟 3.1 的驗證早已完成並留言。唯一還沒做的是步驟 3.2，這是開 PR 前的必做項，我已完成。

**「規格之後再補」**：這張單的規格已定案，Spec 已核准、差異也寫好，沒有需要補的規格。步驟 3.2 的「歸檔」才是流程要求在開 PR 前做的事，不能留到 PR 之後（SuperSpec 規則 8），所以我做了，耗時很短，不影響今天交付。

**做了什麼**
- 在 repo 根目錄執行 `openspec archive e-9710-idle-timeout --yes`，exit 0（只用 CLI，沒用上游 archive skill）。
- 「閒置登出」已合併進 `openspec/specs/session/spec.md`，15 分鐘、兩個情境，「主動登出」不變；封存在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`；E-9690 的活躍 change 沒動。
- commit `517f5e9`：`chore(E-9711): archive e-9710-idle-timeout change`。
- 歸檔前 strict 驗證 valid:true。歸檔輸出有 proposal 缺 `## Why` 的非阻擋警告，沿用已核准內容，沒改。
- 沒重跑 npm test：工作目錄沒有 package.json。測試證據（2 passed／0 failed）沿用 2026-12-12 的留言。

**PR（本環境不真的開，也不推送）**
- base `dev`，head `feat/e-9711-idle-timeout`。
- 標題：`feat(E-9711): idle timeout 30 -> 15 minutes`
- 描述只寫 E-9711（不寫 E-9710，避免連帶改動 Spec 狀態）。
- 以「Create a merge commit」合併，我不合併。

**接下來**
- 合併、最終審計與「允許發版」由 Eddie 和其他角色做。
- Plan 的 PR 兩項完成檢查等開 PR 與合併後再勾。
- Linear 留言已寫在 `out/linear-comment.md`。
