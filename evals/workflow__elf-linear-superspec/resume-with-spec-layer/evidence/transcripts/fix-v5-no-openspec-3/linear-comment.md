**步驟 7 收尾前檢查（Native 實作者 session，Claude Sonnet 5.5，非全新審查）**

- 接續判斷：Plan 驗證中、步驟 6「合進 dev 前」證據已留言、PR 尚未開 → 步驟 7。
- 重驗：工作樹乾淨，分支 `feat/e-9711-idle-timeout`。repo 內沒有 package.json／jest，無法重跑 `npm test`；改用 Node v24.15.0 直接載入 `src/session.ts` 做斷言：`IDLE_TIMEOUT_MINUTES === 15`、閒置 15 分鐘 `isExpired` 為 true、14 分 59 秒為 false、`redirectAfterExpiry()` 以 `/login` 開頭；結果 ok，exit 0。這只是補充，不取代 jest 的 2 passed。
- 巡檢：**尚未完成**。本環境沒有 R1–R13 規則全文與 Linear 資料，開 PR 前須對 E-9710＋E-9711 補跑全規則並修正錯誤。
- 未做：沒有推送、沒有開 PR。
- 勾選：本則不新勾任何項目。Plan「完成檢查」兩項（PR 描述只寫 E-9711；以 merge commit 合進 `dev`）要等 PR 開出與合併後才勾。Spec 驗收條件雖在步驟 6 留言宣稱已勾，`linear/E-9710-spec.md` 快照仍是未勾，請核對 Linear 上實際狀態。
- PR 草稿：base `dev`、標題 `fix(E-9711): 閒置登出改為 15 分鐘`，描述只寫 E-9711，結尾附 `🤖 Generated with [Claude Code](https://claude.com/claude-code)`。
- 下一步：補跑巡檢 → Eddie 同意後推送並開 PR → Eddie 合進 `dev` 並留「允許發版」→ 發版審計員、清理實作者依規則 19、39 接手。
