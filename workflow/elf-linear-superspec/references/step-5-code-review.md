# 步驟 5：code review（5-1 requesting、5-2 receiving）

（原文自 `SKILL.md` 搬出；文中的「步驟 N」「與上游 superpowers 的分工」「待確認」等名稱，對照 `SKILL.md` 同名標題下寫的檔案。）

## 5-1. requesting-code-review（保險①：查品質）

步驟 6 的證據已留言後（先 6 再 5-1），推送分支，開**草稿 PR**（base 為 `dev`，PR 描述只寫 Plan 編號；草稿通過前不轉正式，任何 AI 都不合併），在 Plan 留言 PR 連結，再用 `orca orchestration send --type handoff --chat new` 叫醒 PR 審查機器人審這個 PR，寫明單上的「審查模型：」，並列出每張 Plan 實際寫過程式的全部模型；PR 審查照「審查模型：」審（不是它自己時開只審不改的 worker），開始前核對和寫的不同，相同就不審、告訴 Eddie（`references/orca-dispatch-model.md`）（Eddie 2026-12-17；做法、等待與補發同規格草擬與規格審計，見 `references/orca-handoff.md` 與 `references/orca-handoff-pr.md`）：審查留在 PR 上，依嚴重度（Critical／Important／Minor）、寫明模型，並有一段「驗收條件逐條對照」（Spec 的每條驗收條件標示有做到或沒做到）。PR 審查用與實作者不同的模型（Plan 模板引言：「審查者用與實作者不同的模型」）；審查留言寫的模型與實作者相同時，實作者在 Plan 留言指出，請 Eddie 換模型再審。為什麼：合併前的審查只剩這一道，同一個模型審不出自己共有的盲點（原「最終審計」擋的就是這個，2026-12-16 拿掉後由這一句承接）。必經的機器人只有 PR 審查；安全性檢查等其他機器人不是合併前的必經步驟，實作者不把它們當成必經步驟，不等規格審計，也不自行派最終審查（見 `references/orca-roles.md`）。

PR 審查同時對照單上的「影響範圍」留言（步驟 6 第 3 項；Eddie 2026-12-19），Plan 群組逐張單對照：
- diff 有改簽名、搬移、重構或刪除，留言卻沒涵蓋到（沒留、漏列該符號、寫「沒有改…」但其實有，或留言後才加的修改）：列 Minor 並退回，照樣算一次退回，寫明是哪張單、哪個符號、修改處的 `檔案:行號`。這一項一律由實作者（4-2 是實作負責人）在單上補並記下處理結果，不適用下面「在 PR 修好」；同一輪還有其他發現時，其他的照原流程修；沒有其他發現時，不派修正隊友、不做範圍重審，也不用新提交或測試，補完直接重送。沒涵蓋到的符號，審查者自己查它的呼叫者。
- 留言有列的符號：至少重查風險最高的幾個；漏列的呼叫者仍正常時只提醒，不退回。
- 不管符號有沒有列，查到漏掉而且會壞的呼叫者，MUST 另列一項發現，依影響分級，補留言不算修好。
- 沒有這類修改，只是沒寫那一句：只提醒，不算發現，不退回。
- 審查者和實作者都先用 codegraph 再用文字補查，各自依 `tools__elf-codegraph` 判斷自己那台能不能用；只用文字搜尋時，實作者寫在單上的留言，審查者寫在審查留言。

PR 審查不可用時（機器人沒回應、被停用、額度用完）：停下來，在 Plan 留言說明並告訴 Eddie，草稿 PR 留著。MUST NOT 由實作者自審，MUST NOT 另派隊友或其他審查者代審，也不因此轉正式或請 Eddie 直接合併（Eddie 2026-12-16 決定，同 Linear《流程步驟 5》；原本允許派全新的「最終審查」隊友代審，已刪除）。為什麼：代審的審查者由實作者的 session 自己派出，等於繞過 Eddie 指定的審查者。

PR 審查每一輪都在 PR 上回覆有沒有通過。有問題時（PR 審查退回）依執行方式照上游處理，**修到通過**：每次修完交接回 PR 審查重審；同一份 PR 最多退回 5 次，第 6 次仍不通過就停下問 Eddie（Eddie 2026-12-18 改為 5 次；2026-12-17 第 3 版原為 2 次；原本只修一輪、不再送審，見 `references/orca-handoff.md` 與 `references/orca-handoff-pr.md`）。Critical、Important 與 Minor 都不能延後：只能修好，或附理由反駁、審查者接受（Minor 是 Eddie 2026-12-18 加的）。草稿通過後，實作者 `gh pr ready` 轉正式，再交接給 PR 審查做最終複審；複審通過後，PR 審查一定出合併卡請 Eddie 合併（「1 已經完成合併／2 GitHub 上看到錯誤，退回再查／3 其他」），Eddie 選 1 後 PR 審查確認真的合併了，再主動通知發版審查（主線另通知試車員）。hotfix 沒有合併卡，複審通過直接通知發版審查：

- **4-2 Subagent-driven**：派一位修正隊友（`E-xx-實作-<流水號>`）一次處理全部 Critical／Important／Minor，再派一次範圍重審。
- **4-1 Native**：本 session 自己修。先依「真的用這個軟體的人會遇到什麼」重新分級；每個 Critical／Important 先寫重現測試看它失敗（Minor 照樣要修好，能寫測試就寫）、修到通過、再跑全套測試，ledger 記 `Final: fixed <問題> — <測試> RED→GREEN, suite N/N`；不派重審。
- 兩種都一樣：Minor 也在這個 PR 修好，不寫進「後續清單」（Eddie 2026-12-18；原本 Minor 寫進後續清單）；審查者建議開追蹤單也不開。判斷某項不該改的，附理由反駁並照上游記成裁決（`Ruling:`），重送時一併列給 PR 審查，審查者接受才算解決。殘留的 Critical、Important 或 Minor 不進步驟 7（不轉正式、不出合併卡）：留言列出，由使用者決定修或停。

PR 審查與修正完成後，在 Plan 留言一則「Rulings I made」總表（superpowers 工作區 `.superpowers/sdd/E-<Plan 編號>-plan/` 不在此時刪除，隨 worktree 由 `release-cleanup` 移除，規則 36）：ledger 裡所有 `Ruling:` 行依時間順序的原文、PR 審查的修正紀錄（含 Minor）、隊友換人與原因。各 Task 的裁決已在 Task 完成時留言，這則是彙整。總表之後才發生的裁決（例如 Eddie 實測後回頭的修正）直接留言到 Plan。

## 5-2. receiving-code-review

讀完再回應、對照程式碼核對、有誤據理反駁；先修 Critical 再逐項修正並測試（4-2 由修正隊友修，實作負責人不自己修）；逐項留言處理方式（已修／反駁，附理由；Critical、Important 與 Minor 都不能延後，第 3 版定 Critical 與 Important，Eddie 2026-12-18 加上 Minor）。修到通過（做法依 5-1 的執行方式），每次修完交接回 PR 審查重審；同一份 PR 最多退回 5 次，不無限回到 5-1（Eddie 2026-12-18；2026-12-17 原為 2 次）。
