# 維運機器人的工作區清理

（規則原文自 `orca-roles.md` 搬出，沒有改內容。正本是 Linear 文件，衝突時以 Linear 為準。）清理的規則全文在 elf-team-rule 的 `references/07-cleanup.md`（規則 19），兩份一起讀。

**維運（`Ops`）機器人**：發版後的清理統一由它擔任清理實作者，實作者與其他 session 不自己清（Eddie 2026-12-24：「另外請將工作區清理跟OPS，合並，兩個人腳色有重復，所以OPS負責工作區清理跟本機還有遠端主機的運維，還有我指定的環境部署」；原本由「工作區清理」機器人擔任，它以 Orca 內建的 Workspace cleanup 範本在 2026-12-16 建立，同日 Eddie 決定清理統一由它做）。只換了執行的人，下面的判斷與做法都沒有改。Eddie 要它清時才清，它不自己判斷後主動清。Eddie 對 `elf-ops.cjs` 自動清理的同意只涵蓋測試容器、資料卷與沙箱，不是清理 worktree 與分支的授權；每 4 小時的自動執行（Eddie 2026-12-22）、每週清單或報告寫「可以清理」也都不算 Eddie 要它清。Orca 內建清理範本自帶一套判斷，與 elf-team-rule 規則 19 不同，對有 Linear 單（分支名稱或目錄名稱含 `e-<編號>`）的 worktree 與分支，一律以規則 19 為準：

| 內建範本的做法（它的 `workspace-hygiene` skill） | 本團隊的規則 | 為什麼 |
|---|---|---|
| PR 已合併就算「完成」，可以列為可刪 | 合進 `dev` 不是清理的時點；要等發版完成、Plan 與 Spec 已完成、發版審計員留下發版證據（規則 19） | 發版出問題時要有現場可查 |
| PR 已關閉也算「完成」 | PR 未合併就關閉多半是已取消的 Plan，AI 不刪、也不給刪除指令，由 Eddie 個案決定（規則 19「已取消的 Plan」） | 沒有發版證據可核對 |
| 兩週沒有變更、沒有開著的 PR 就算「閒置」 | 選了「保留分支」的單、等發版的單、沒有 `release` 的 repo 的單都會長時間沒有變更，不因此清理 | 沒動靜不代表可以刪 |
| 使用者挑了就用 `orca worktree rm` 移除 | 只用 `release-cleanup`（先 `--dry-run`、核對後自己輸入 `yes`），不用其他方式刪；Eddie 挑了也一樣要過規則 19 的時點與核對，條件沒滿足就不刪、回報原因 | `release-cleanup` 會逐項核對是否已進 `origin/release`，並一併處理本機與遠端分支 |

它每週的清單回報可以照常做（只讀不刪）；清單裡有 Linear 單的項目要標明目前能不能依規則 19 清理與原因。Orca 自動建立的 `.ocrca/…` 目錄只要分支或目錄名稱含單號（例：`.ocrca/e-<Spec>-spec`），就是該單的清理對象，沒用到也一樣，一律照規則 19 處理。只有分支與目錄名稱都不含 `e-<編號>` 的 worktree，以及沒有分支的資料夾型工作區，才不在規則 19 的範圍，照 `workspace-hygiene` skill 的檢查（未提交、未推送、還有 agent 或終端在跑）列出，由 Eddie 挑選。原本「工作區清理」機器人的 `workspace-hygiene` skill 已在 Eddie 的機器上改成上表的做法（2026-12-16）；2026-12-24 起這份 skill 與每週清單由維運帶著。機器人的設定存在各台機器的 Orca 資料夾；團隊版本在 elf-team-rules 的 `extras/orca-bots/templates/ops/`（原 `templates/workspace-cleanup/` 已移除）。在另一台機器建立維運時，要用 elf-team-rules 的 `extras/orca-bots/` 插件套用團隊版本（步驟見 `extras/orca-bots/README.md`）。Orca 上原本的 `Workspace cleanup` 機器人插件不再認得，不會更新或刪除它；它記憶裡統籌或 Eddie 要求保留的項目，維運都已經記著（文件維護 2026-12-24 逐條核對），換成維運之後由 Eddie 自己刪掉那個機器人。清理一律由維運做。尚未實測：用這個插件對真實 bot 安裝（含 Windows），以及它照新的 skill 產生清單與拒絕刪除的實際表現；確認前，Eddie 叫它清理時寫明照規則 19。其他還沒確認的事見 elf-team-rule 待確認 9。
