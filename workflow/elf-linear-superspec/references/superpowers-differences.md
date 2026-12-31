# 與上游 superpowers 的分工

（原文自 `SKILL.md` 搬出；文中的「步驟 N」「與上游 superpowers 的分工」「待確認」等名稱，對照 `SKILL.md` 同名標題下寫的檔案。）

本 skill 對齊 obra/superpowers **v7.1.0**（2026-12-11）。superpowers 的流程行為以上游為準，本 skill 只補上游沒有的部分：Linear 紀錄、分支與發版規則、稽核留痕。本 skill 是團隊規範，等同使用者指示；上游 `using-superpowers` 規定使用者指示優先於 skill，所以兩者衝突時以本 skill 為準。**本 skill 覆蓋上游的地方全部列在下表，表外一律照上游做**。本 skill 對上游做法的轉述（四種停止條件、模型級別、5 項自審等）都是摘要，以上游原文為準。

| 上游預設 | 本團隊改為 | 原因 |
|---|---|---|
| brainstorming 把設計寫進 `docs/superpowers/specs/`；writing-plans 把計畫寫進 `docs/superpowers/plans/` | 寫進工作單的 Spec、Plan（新單在 YouTrack，仍在 Linear 的舊單在 Linear）；步驟 4 才匯出本機副本 | 工作單是唯一來源，稽核可追溯 |
| 快速、明確的小事直接做。v7.1.0 起：整個修改放得進一則訊息時，貼出修改、使用者同意就動手，不寫設計文件與計畫；一個檔案就能完成的獨立小工具直接做 | 只要會 commit 到 repo，就走 Spec／Plan（Linear《流程總覽》；hotfix 與修改 `elf-team-rules` 規範技能或 `elf-team-tools` 例外：後者不開單、不送其他各組審，文件維護跟 Eddie 談好後交統籌審核、由統籌合併並發版，Eddie 2026-12-24，Linear《開發流程規範》「修改本規範」），兩道保險不省略；使用者在對話裡同意貼出的修改，不等於開單，也不等於計畫核准 | 每個變更都要有工作單與證據 |
| 使用者說跳過提問直接做時，brainstorming 結束、HARD-GATE 一併解除 | 跳過的只是訪談；仍要開單（Spec／Plan 或單一開發工作單；新單照 `elf-superspec` 的 `references/standard-flow.md`「新單入口」由 Eddie 選卡後開在 YouTrack，「直接做」不算選卡），Spec／Plan 仍要定案、規格審計核准，兩道保險不省略 | 每個變更都要有工作單與證據 |
| 使用者同意的 spike 可以直接做，不寫測試、跳過計畫與審查 | spike 只在拋棄式 worktree 裡做（不用 Plan 的 worktree：spike 的 commit 會混進開發分支；也不為了 spike 建核准憑證），不 commit 進開發分支、不開 PR；要留下成果就另開單 | 拋棄式探索不進 repo |
| 設計核准後下一步只能是 writing-plans；writing-plans 說 worktree 在執行時才建 | Spec 定案後**先寫 Plan**；取得「計畫已核准」留言、核准憑證 `verify` 通過、統籌通過核准卡並留「已派工」、相依條件（`references/step-2-worktree.md` 前置條件 ③：同一個 Spec 有相依的以上一家開草稿 PR 時通知的完整 SHA 為準，沒有相依的直接從 `origin/dev` 開；別的 Spec 會改 repo 的單要已合進 `dev`）確認後，才走步驟 2 建 worktree（分支用 Plan 編號、基線測試留言、Orca 連單、狀態檔） | Guard 在本 Plan 的 worktree 建立前沒有保護對象：主目錄的分支不是 Guard 認得的格式，判斷順序第 5 條一律放行，核准前不在主目錄寫實作檔靠 elf-team-rule 規則 31 與步驟 3 第 1 項，不是靠狀態檔。核准前先建分支與狀態檔，只是讓一條還不確定要不要做的分支先存在，計畫被退回時還要回頭清掉（E-423 審計，2026-10-25） |
| 計畫在對話裡核准 | 規格審計在 Plan 留言「計畫已核准（YYYY-MM-DD，審計員：<模型>）」才算核准 | 對話不留紀錄 |
| using-git-worktrees 優先用原生 worktree 工具 | 不用 `EnterWorktree` 建 worktree（它不經 Orca）；有 Orca 的電腦用 `orca worktree create` 建，位置照 Orca 的專案設定，沒有 Orca 才用 `git worktree add` 建在 repo 外同層（規則 31），再切進去（見步驟 2 第 4 項） | 不碰主目錄 |
| 計畫和實際不符時只有四種情況停下來 | 不改 Spec 或 Plan 就做不下去時，實作者停下、直接交規格草擬改計畫（`references/step-4-execution.md`「計劃與實際不符」）；另加 elf-team-rule 規則 13 列的 git 停止條件（`--ff-only` 失敗、衝突、push 被拒等），一律照規則 13 停下，不適用裁決制 | 規格變更要使用者核准；git 異常一律先回報 |
| 最終審查後殘留的問題，到 finishing-a-development-branch 列選項時才告訴使用者 | 殘留的 Critical 或 Important 不進步驟 7（不轉正式、不請 Eddie 合併）：先在 Plan 留言列出，由使用者決定修或停 | 合併與發版前先處理嚴重問題 |
| subagent-driven-development 收尾前派 subagent 審整個分支 | 改由草稿 PR 上的自動審查、試車員與 PR 審查機器人依序把關；逐 Task 審查照上游 | 合併前必經試車與 PR 審查（步驟 5），實作者不自行派最終審查 |
| finishing-a-development-branch 選單有「本地合併」 | 開發分支只開 PR 合進 `dev`；本地合併只用於規則 18 的上游同步；規則 26 的 hotfix 合回也開 PR | 分支規範 |
| 使用者打字 `discard` 後，finishing-a-development-branch 執行 `git branch -D` 與 `git worktree remove` | `discard` 只改 Linear 狀態（Plan → 已取消，見步驟 7），不刪分支，也不移除 worktree；要刪由 Eddie 個案決定並自己刪，AI 不刪、不給刪除指令（規則 19「已取消的 Plan」） | 刪除不可逆，已取消的 Plan 沒有發版證據可核對（E-391，Eddie 2026-10-25 決定） |
| finishing-a-development-branch 會清理 `.worktrees/`、`worktrees/` 底下的 worktree；v7.1.0 起也清理指示裡宣告的 worktree 目錄 | 本單的 worktree 不由 finishing-a-development-branch 清理，一律等發版後由清理實作者用 `release-cleanup` 清（規則 19）。上游 Step 2 對未提交檔案的檢查照做：步驟 7 開始時在本單的 worktree 跑 `git status --porcelain -uall`，有輸出就把檔案清單列進收尾留言並問使用者怎麼處理，不刪、不 `git clean`、不 `git stash` | 清理時點與關卡由規則 19 決定；Orca 專案設定的工作樹位置（團隊專案是 `.orca/worktrees`）與沒有 Orca 時的 repo 外同層都是本 skill 宣告的 worktree 位置，上游新版會把它當成可清理的目錄 |
| finishing-a-development-branch 開 PR 時，把執行者最後訊息裡延後的 Minor 與擱置的發現抄進 PR 描述的「Deferred items」（v7.1.0） | 暫不抄：PR 描述只寫 Plan 編號，延後項目留在 Plan 的「Rulings I made」總表與後續清單（步驟 5-1）；審查的 minor 在本單修好，不延後（Eddie 2026-12-28）。要不要改成照上游，等 Eddie 決定（見「待確認」） | 現行規定是 PR 描述只寫 Plan 編號（步驟 7 表格）；Linear 是紀錄的唯一來源 |
| subagent-driven-development 收尾段在最終審查後用 `rm -rf <工作區>` 刪除工作區 | 不刪：`.superpowers/sdd/E-<Plan 編號>-plan/` 保留，隨 worktree 由清理實作者的 `release-cleanup` 移除（規則 36）；PR 審查後只在 Plan 留言「Rulings I made」總表 | 發版前還可能回頭修正（步驟 6、PR 審查後），ledger 要留著；session 自己刪除沒有第二個角色核對（E-425，Eddie 2026-10-28 決定） |
| 裁決（Ruling）記在 ledger，收尾時在對話回報 | 每個 Task 完成時把該 Task 的裁決原文留言到 Plan；PR 審查後再留一則「Rulings I made」總表 | ledger 不進版控、會隨 worktree 由 `release-cleanup` 移除；session 中斷時 Linear 仍有紀錄 |
| 上游 OpenSpec（含通用入口 `openspec`）可建 change 或執行 tasks | 有、無 `openspec/` 的 repo 都由 SuperSpec（`elf-superspec`）依團隊工作單分流；通用入口 `openspec` MUST NOT 主導 propose／apply。進行中的舊工作單照原流程續做 | 上游入口同步到各工具；依工作單分流才能保留核准關卡與 TDD（E-373 決定 6、E-94、E-516） |
| `code-review-skill` 寫著可用於 PR review、code review | 審查（4-2、5-1、步驟 7）一律照既有步驟：全新審查者、指定模型、結果留言；`code-review-skill` MUST NOT 取代它們，用它自己審也不算審過。它只當審查者查各語言重點的參考：直接讀 `reference/<語言>.md`，MUST NOT 載入這個 skill。它和團隊規範衝突時以團隊規範為準；資料夾裡的 `.hive/` 是上游工具的 agent 協定，不是本團隊流程，一律不照做 | 描述範圍很廣，誤觸時會少掉全新審查者與留言，而且不會報錯；`allowed-tools` 宣告 `Bash`、`WebFetch`，載入後這兩個工具免確認；`.hive/PROTOCOL.md` 叫 agent 不要用自己的 subagent，與派全新審查者衝突（E-99） |

另有幾項是團隊另加的限制，上游沒有規定、也不衝突：單一 Plan 的 Task 建議 3–5 個、超過 5 個必拆（elf-team-rule 規則 16）；工作量大時在同一個 Spec 底下增加 Plan（規則 17）；超出 Spec 的需求不裁決（見步驟 4）；並行的問題調查同時最多兩條線；階段 Guard（E-377，Claude Code 的 hook）在核准失效（「計畫已修改 vN」或「核准撤回」使憑證被 `revoke`）或本機還沒有憑證時，擋檔案工具寫 repo 裡 `docs/superpowers/` 以外的檔案，靠步驟 2 的狀態檔與步驟 3 第 9 項的核准憑證運作（憑證由留下核准的規格審計依 Linear 核准留言用建立器建立，實作者只 `verify`；Linear 留言是唯一正本、憑證只是快取），說明見 elf-team-rules 的 `docs/superpowers/guard.md`。

更新 superpowers（`skillshare update _superpowers`）前先讀上游 `RELEASE-NOTES.md`；行為有變動就交文件維護（`Docs upkeep`）同步本 skill 與團隊範本（不開單，Linear《開發流程規範》「修改本規範」），同步後更新本節的版本。
