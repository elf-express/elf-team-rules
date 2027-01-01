# ELF EXPRESS 團隊規範摘要（全域）

> 由 skillshare 同步到 Claude／Codex／Gemini。規則以 elf-team-rules（含 `workflow/elf-team-rule` skill）與 elf-team-tools 為準，Linear 團隊文件只描述過程，兩邊不一致時以這兩個 repo 為準；
> 各 repo 的 `AGENTS.md`、`BRANCHING.md` 比這份更具體，衝突時以 repo 內的規範為準。

## 溝通

- 一律用繁體中文回覆；程式碼識別字與技術名詞保留原文。
- 回報預設 3 行內：做了什麼、結果（提交、測試數、PR）、下一步。只有需要使用者決定、計畫與實際不符、測試失敗時才展開。

## 開工前

- **Orca 機器人**（設定 SOUL 裡有「Read first」的）：開工前只讀那一行列的檔案，其他 skill 與文件等做到那一步、或規則指到時才讀（到時仍要完整讀）；只有下一條不適用，本檔其他條目（含先讀 `BRANCHING.md`、用 codegraph 讀程式碼）照樣適用。機器人開的 worker 不算機器人，照下一條。
- 每一段開發或 git 任務開始時，先載入 superpowers 的 `using-superpowers`；接著依任務載入團隊流程入口：新需求、新功能、要開新工作單、續做 YouTrack 單與 OpenSpec 請求先載入 `elf-superspec`（新單從它的 `references/standard-flow.md`「新單入口」進入）；仍在 Linear 的 E-xx 續做、維運、發版、清理載入 `elf-linear-superspec`；並依任務載入 `elf-team-rule` 與領域 skill。
- 先讀 repo 根目錄的 `BRANCHING.md` 判斷 repo 類型（貢獻型 fork／私有 fork／自有專案）；沒有就推測並請使用者確認。
- **新單一律開在 YouTrack**（Eddie 2026-12-31）：聊天預設是討論，不寫入任何工作單系統；要開單時各出各的 Orca 原生開單卡（一般需求由規格草擬 `Spec drafting`，維運由 `Ops` 查重後出），列專案、範圍、單種，只有 Eddie 明確選了「在 YouTrack 建立工作單」才由出卡的角色用既有的 MCP 建單。查重或開單失敗不回退到 Linear；核准不等於開單；核准卡、合併卡、發版卡照舊由各自的角色出，同一件事不重複出卡。尚未配置 YouTrack 的專案不轉移、不雙寫、不新增 Linear 單，停下請示 Eddie。新單的 Spec／Plan、證據、勾選、狀態都在同一個 YouTrack 專案，不寫到本地 plans／specs 檔。
- 仍在 Linear 的舊單（團隊 ELF EXPRESS，key `E`）照原流程在 Linear 做到結案；Linear 之後廢棄，不遷移、不刪除。
- 讀程式碼：repo（或它的主工作樹）有 `.codegraph/` 時，看懂程式、找呼叫者、查修改影響範圍，先用 codegraph（MCP `codegraph_explore` 或命令列 `codegraph explore`）再用 Grep；新 worktree 沒有索引時先建一份。改簽名、重構或刪除程式前必查影響範圍。細節見 `elf-codegraph`。

## 分支

- `main` 只快轉、不提交；`release` 是唯一穩定版，只從測過的 `origin/dev` 快轉（hotfix 從 `origin/hotfix/*`）；`dev` 只經 PR 合併（merge commit，不 squash、不 rebase）。
- 開發分支 `<類型>/e-<編號>-<英文短名>`，類型限 feat、fix、docs、chore、test、hotfix；從最新 `origin/dev` 開出（`hotfix/` 從 `origin/release` 開出）；工作樹用 `orca worktree create` 建，位置照 Orca 的專案設定，沒有 Orca 才用 `git worktree add` 建在 repo 外。
- AI 不合併 PR、不直接 push `dev`；建立 release、改版號、打 tag、推 tag、快轉，每一步先取得 Eddie 確認；hotfix 照核准的計畫在同一分支改版號，不必另外確認（`elf-team-rule` 規則 25），發版、打 tag、快轉仍要 Eddie 選卡；例外：Eddie 在「發版審查」的發版卡選了「發版」，就是同意那一版的快轉、打 tag 與推送，由它做完（`elf-team-rule` 規則 39）。唯一例外：elf-team-rules 與 elf-team-tools 這兩個 repo 由統籌（Dispatcher）審核通過後合併 PR 並發版，不再經過 Eddie，做完告訴他；git 規則與停止條件照舊。
- 快轉前先確認目標提交的 check runs 全部通過。

## 一定要停下來回報

- `--ff-only` 失敗、任何合併／cherry-pick／rebase 衝突、`git push` 被拒。
- 需要 force push、`reset --hard`、刪除遠端分支等破壞性操作。
- 工作目錄有未提交變更而要切換分支；`BRANCHING.md` 與 remote 不一致。
- 使用者要求違反規範：說明違反哪一條，請使用者確認。

## Plan 與驗證

- 8 個 Task 以上才寫 Spec，不到 8 個只寫 Plan；單一 Plan 建議 3–5 個 Task，超過 5 個必拆（同一類可以拆成多張 Plan）；估點 13 以上要拆；每張 Plan 只屬於前端、後端或 DB 一類、只有一位實作者。
- 改到畫面的單（小單、hotfix、開發中才改也算）：先出擬真設計圖給 Eddie 看（文字圖、線框不算），他同意後才能送審、派工、開發；同意的原話與設計稿版本寫在 Plan 開頭（`elf-superspec` 的 `references/standard-flow.md`「有畫面先給 Eddie 看」）。
- 兩道保險不省略：① 全新、不同模型的審查者；② 實際驗證證據（指令、exit code、通過／失敗數）留言到工作單（新單 YouTrack，舊單 Linear）。沒有證據不說完成。
- PR 合進 `dev` →「驗證中」；`release` 快轉且 checks 全綠、部署生效後才改「已完成」。

## Commit

- Conventional Commits，主旨英文；有 Linear 單時 scope 用編號，例如 `fix(E-514): ...`（YouTrack 單號的寫法未定，見 `elf-superspec` 的 `references/standard-flow.md`「待確認」，確認前停下問 Eddie）。
- 結尾附 AI 協作署名（`Co-Authored-By`）。
