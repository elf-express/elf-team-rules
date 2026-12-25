# 步驟 5：code review（5-1 requesting、5-2 receiving）

審 diff 前，依改到的檔案載入對應的領域 skill（`references/domain-skills.md`），審查留言寫 `領域 skill：…` 一行。

資安保密優先：機密外洩、重大漏洞或資料遺失，立即私下告訴 Eddie，不寫在 Linear、PR 或群組；其他資安發現也只私下告訴他（Linear《流程步驟 5》開頭、《流程總覽》「何時停下來」）。

（原文自 `SKILL.md` 搬出；文中的「步驟 N」「與上游 superpowers 的分工」「待確認」等名稱，對照 `SKILL.md` 同名標題下寫的檔案。）

## 5-1. requesting-code-review（保險①：查品質）

**Plan 群組**（同一個 Spec 有兩張以上 Plan；elf-team-rule 規則 17「疊加分支」(3)）：步驟 6 的證據已留言後（先 6 再 5-1），實作者推送分支，自己開**草稿 PR**（描述只寫本張 Plan 編號；沒有疊加的 base 為 `dev`，實際疊加的暫以直接上游分支為 base，上游合入後改為 `dev`），在 Plan 留言 PR 連結，用交接叫醒 PR 審查（`E-<Plan> 請審 PR <PR 連結>`，body 寫「審查模型：」與寫過程式的全部模型），並回報統籌。不交試車員、不個別試車；要試車才驗得到的驗收條件列為「待整組試車」。全組合入後 PR 審查通知試車員整組試車一次。

**單張**（只有一張 Plan 的 Spec、版號單）：步驟 6 的證據已留言後（先 6 再 5-1），實作者推送分支，把完整 SHA、測試方式、驗收條件、單上的「審查模型：」與每張 Plan 實際寫過程式的全部模型交給試車員（`Test driver`；從自己的對話用 `--chat new` 或在共用群組交，同一個 SHA 只用一種，`references/orca-handoff.md`「群組對話只能交給同群組的成員」；訊息結尾固定帶的那一句見 `references/orca-handoff.md`「交接訊息結尾固定帶一句」）。有沒有畫面變更都 MUST 先試車；試車未完成或失敗不開 PR，失敗直接退原實作者（elf-team-rule 規則 17「疊加分支」）。

試車通過後由試車員核實遠端 head 等於試車 SHA，開**草稿 PR**（PR 描述只寫本張 Plan 編號，base 為 `dev`；草稿通過前不轉正式，轉正式由 PR 審查做，任何 AI 都不合併），把試車報告留在 PR、在 Plan 留言 PR 連結，再用 `orca orchestration send --type handoff --chat new` 叫醒 PR 審查機器人審這個 PR（群組對話裡不加 `--chat`，見 `references/orca-handoff.md`「群組對話只能交給同群組的成員」；訊息結尾固定帶的那一句見 `references/orca-handoff.md`「交接訊息結尾固定帶一句」），照抄實作者交來的「審查模型：」與寫過程式的全部模型。hotfix 由實作者對 `release` 開草稿 PR（elf-team-rule 規則 25），一樣先交試車員試車，通過後由試車員叫醒 PR 審查（先試車再審）。

PR 審查照「審查模型：」審（不是它自己時開只審不改的 worker），開始前核對和寫的不同，相同就不審、告訴 Eddie（`references/orca-dispatch-model.md`；做法、等待與補發同規格草擬與規格審計，見 `references/orca-handoff.md` 與 `references/orca-handoff-pr.md`）：審查留在 PR 上，依嚴重度（Critical／Important／Minor）、寫明模型，並有一段「驗收條件逐條對照」（Spec 的每條驗收條件標示有做到或沒做到）；核准留言有 `帶進實作：` 時，另逐項核對 `帶進實作結果：`，沒改的退回原實作者（`references/orca-handoff-spec.md`「審 Plan 分兩級」）。Plan 群組的 PR 沒有試車報告不退回；改核對要試車才驗得到的條件已在 Plan 列為「待整組試車」、沒有被勾，沒列的退回補列（elf-team-rule 規則 17「疊加分支」(3)）。PR 審查用與實作者不同的模型（Plan 模板引言：「審查者用與實作者不同的模型」）；審查留言寫的模型與實作者相同時，實作者在 Plan 留言指出，請 Eddie 換模型再審。為什麼：合併前的審查只剩這一道，同一個模型審不出自己共有的盲點。

合併前必經 PR 審查（單張另要先試車）；安全性檢查等其他機器人不是合併前的必經步驟，實作者不把它們當成必經步驟，不等規格審計，也不自行派最終審查（見 `references/orca-roles.md`）。

PR 審查同時對照單上的「影響範圍」留言（步驟 6 第 3 項），Plan 群組逐張單對照：
- diff 有改簽名、搬移、重構或刪除，留言卻沒涵蓋到（沒留、漏列該符號、寫「沒有改…」但其實有，或留言後才加的修改）：退回補留言，照樣算一次退回，不分級、不是 Minor（Minor 不退回），寫明是哪張單、哪個符號、修改處的 `檔案:行號`。這一項一律由實作者（4-2 是實作負責人）在單上補並記下處理結果；同一輪還有其他發現時，其他的照原流程修；沒有其他發現時，不派修正隊友、不做範圍重審，也不用新提交或測試，補完直接重送。沒涵蓋到的符號，審查者自己查它的呼叫者。
- 留言有列的符號：至少重查風險最高的幾個；漏列的呼叫者仍正常時只提醒，不退回。
- 不管符號有沒有列，查到漏掉而且會壞的呼叫者，MUST 另列一項發現，依影響分級，補留言不算修好。
- 沒有這類修改，只是沒寫那一句：只提醒，不算發現，不退回。
- 審查者和實作者都先用 codegraph 再用文字補查，各自依 `elf-codegraph` 判斷自己那台能不能用；只用文字搜尋時，實作者寫在單上的留言，審查者寫在審查留言。

PR 審查不可用時（已確認被停用或額度用完）：停下來，在 Plan 留言說明，立即直接告訴 Eddie，不等 30 分鐘（Linear《流程步驟 5》第 11 點）。收件前：hotfix 已送達、PR 審查沒有回應，直接告訴 Eddie（分支規範）；一般主線已送達、三次沒回「收到」交統籌（Linear《流程總覽》「何時停下來」）；沒送達照傳送失敗；缺角色照 `references/orca-roles.md` 開頭的缺角色流程。已回「收到」之後照 `references/orca-handoff-pr.md`「等審查結果」。草稿 PR 留著。MUST NOT 由實作者自審，MUST NOT 另派隊友或其他審查者代審，也不因此轉正式或請 Eddie 直接合併（同 Linear《流程步驟 5》）。為什麼：代審的審查者由實作者的 session 自己派出，等於繞過 Eddie 指定的審查者。

PR 審查每一輪都在 PR 上回覆有沒有通過。有問題時（PR 審查退回）依執行方式照上游處理，**修到通過**：每次修完交接回 PR 審查重審（單張有新提交時先交試車員重做試車，規則 17「疊加分支」(6)、`references/orca-handoff-pr.md`「退回後改好」）；同一份 PR 最多退回 5 次，第 6 次仍不通過就停下問 Eddie（見 `references/orca-handoff.md` 與 `references/orca-handoff-pr.md`）。Critical 與 Important 不能延後：只能修好，或附理由反駁、審查者接受。**Minor 不退回、不擋合併**：審查者照樣列出，Eddie 合併後由 PR 審查交給試車員確認，見下面「Minor 的去處」。

草稿通過、必要 CI 全過（實際疊加的並已依規則 17 改 base、重核；沒有相依或只等工作完成的只核本張 diff、head 與 CI，不等上游合入，可先轉正式、先收尾（Linear《流程步驟 2》「先後順序」與《流程步驟 5》第 8 點合讀））、遠端 head 等於已審的 SHA（單張也等於試車 SHA）後，由 PR 審查 `gh pr ready` 轉正式，依「審查模型：」安排獨立的最終複審（不拿草稿審查結果當複審，審查模型與所有實作模型不同；轉正式後才觸發的 CI 也要通過才出合併卡），審查結果回覆送件者（單張是試車員，Plan 群組是實作者），成功不叫回實作者，要修正才退回，沿用原 PR（單張修正換了 SHA 要重新試車）（hotfix 依 Linear《流程步驟 5》第 8 點也由 PR 審查轉，順序與不能審草稿的例外見 elf-team-rule `references/08-hotfix.md`「發佈順序」）。

主線複審通過後，PR 審查一定出合併卡請 Eddie 合併（「1 已經完成合併／2 GitHub 上看到錯誤，退回再查／3 其他」），Eddie 選 1 後 PR 審查確認真的合併了，全組必要 PR 都已合入才通知試車員整組試車（單張直接通知發版審查出發版卡），還有別張沒合入就不通知，不送試車員「已合併」；有別張單在等這次合併時才多通知統籌一次（`references/orca-handoff-pr.md`「別張單在等這次合併」；Linear《流程步驟 5》「Eddie 選 1 之後」第 2 點、《流程步驟 7》「發版選項卡」第 1 點）。單張審查時逐條對照整份 Spec；Plan 群組的整份 Spec 由整組試車驗（規則 17「依序合併與整組發版」(3)）。hotfix 沒有合併卡，複審通過直接通知發版審查：

- **4-2 Subagent-driven**：派一位修正隊友（`E-xx-實作-<流水號>`）一次處理全部 Critical／Important，再派一次範圍重審。
- **4-1 Native**：本 session 自己修。先依「真的用這個軟體的人會遇到什麼」重新分級；每個 Critical／Important 先寫重現測試看它失敗、修到通過、再跑全套測試，ledger 記 `Final: fixed <問題> — <測試> RED→GREEN, suite N/N`；不派重審。
- 兩種都一樣：Minor 不在這個 PR 修，MUST NOT 為了 Minor 多送一輪審查；審查者建議開追蹤單也不開，合併後由試車員確認，是真的才寫進後續清單（下面「Minor 的去處」）。判斷某項不該改的，附理由反駁並照上游記成裁決（`Ruling:`），重送時一併列給 PR 審查，審查者接受才算解決。殘留的 Critical 或 Important 不進步驟 7（不轉正式、不出合併卡）：留言列出，由使用者決定修或停。

**發現要有測試報告**：照 `references/test-evidence.md`；Critical、Important 還沒跑過的標「未證實」，跑出結果前照樣擋合併。

**必要 CI 失敗**（Linear《流程步驟 5》第 9 點）：先看必要 CI，再分審查發現。必要 CI 失敗，由原實作者在原 PR 查。這個 PR 造成的就修；不是或查不出原因的，附失敗紀錄交 Eddie 決定。沒全綠不合併。下一段的「本來就有的 bug 不分級、不退回」只管審查發現，不管必要 CI：必要 CI 失敗不管原因在不在這個 PR，都先由原實作者查；不是這個 PR 造成的，怎麼處理由 Eddie 決定。為什麼：「多半不是這個 PR 造成的」只是判斷，不查就放過，根因可能一直沒人找。

**先分清是不是這個 PR 的問題**（審查發現；必要 CI 失敗照上一段）：這個 PR 造成的、或它該做而沒做好的才分級；讀呼叫端時看到、本來就有的 bug 不分級、不退回，交試車員確認（`references/orca-no-new-tickets.md` 第 4 點）。

**Minor 的去處**：審查者也是 AI，多半只讀程式，說的不一定對，所以先確認再修。
1. PR 審查在最後一次審查留言列出還開著的全部 Minor（含前幾輪的），合併卡寫上有幾項。Eddie 選「已經完成合併」並確認真的合併後，PR 審查把它們一次交給試車員（`Test driver`；Linear《流程步驟 5》「Minor 的去處」）：`E-<Plan> 請確認 Minor <PR 連結>`。沒有 Minor 就不送。hotfix 沒有合併卡，在結果交給發版審查之後送；那時程式還不在 `dev`，試車員在 hotfix 分支上確認，是真的同樣寫進該單的後續清單。
2. 試車員逐項確認：要有測試報告才算數（`references/test-evidence.md`）。確認是真的、而且寫得出誰在什麼情況會受影響，才寫進該單的「後續清單」留言，Eddie 挑了才由規格草擬開 Spec／Plan，新單寫一行 `來源：PR Minor <PR 連結>`（Linear《流程步驟 5》「Minor 的去處」、《流程總覽》鐵則 6）；hotfix 的 Minor 也一樣；是真的但說不出誰會受影響，或不是問題的，在 PR 留言各寫一句原因、附測試報告，結案（真的有風險才修，`references/orca-no-new-tickets.md` 第 4 點）。
3. 確認時發現其實是 Critical 或 Important，立刻告訴 Eddie。
4. 單上有 `來源：PR Minor` 這一行的（每一張 Plan 都照抄這一行），它的 PR 又審出 Minor 時只列在審查留言，不再送確認、不再開單。為什麼：不然會一張接一張，停不下來（這一點是 AI 補的，Eddie 可改）。

PR 審查與修正完成後，在 Plan 留言一則「Rulings I made」總表（superpowers 工作區 `.superpowers/sdd/E-<Plan 編號>-plan/` 不在此時刪除，隨 worktree 由 `release-cleanup` 移除，規則 36）：ledger 裡所有 `Ruling:` 行依時間順序的原文、PR 審查的修正紀錄、隊友換人與原因。各 Task 的裁決已在 Task 完成時留言，這則是彙整。總表之後才發生的裁決（例如 Eddie 實測後回頭的修正）直接留言到 Plan。

## 5-2. receiving-code-review

PR 上自動審查（`elf-cicd-review`）的每一則留言都要逐條回覆：修好附提交，或附理由反駁（`elf-pre-submit-review` 規則 13）。PR 改到 `.github/workflows/claude-review.yml` 時自動審查會跳過、`review` 紅燈，由人審查，放行前每次先問 Eddie（`elf-cicd-review` 規則 23、Linear《流程步驟 5》第 12 點）。

讀完再回應、對照程式碼核對、有誤據理反駁；先修 Critical 再逐項修正並測試（4-2 由修正隊友修，實作負責人不自己修）；逐項留言處理方式（已修／反駁，附理由；Critical 與 Important 不能延後；Minor 不用處理）。修到通過（做法依 5-1 的執行方式），每次修完交接回 PR 審查重審（單張有新提交時先交試車員重做試車）；同一份 PR 最多退回 5 次，不無限回到 5-1。
