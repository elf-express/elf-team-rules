# 步驟 5：code review（5-1 requesting、5-2 receiving）

審 diff 前，依改到的檔案載入對應的領域 skill（`references/domain-skills.md`），審查留言寫 `領域 skill：…` 一行。

資安保密優先：機密外洩、重大漏洞或資料遺失，立即私下告訴 Eddie，不寫在 Linear、PR 或群組；其他資安發現也只私下告訴他（Linear《流程步驟 5》開頭、《流程總覽》「何時停下來」）。

（原文自 `SKILL.md` 搬出；文中的「步驟 N」「與上游 superpowers 的分工」「待確認」等名稱，對照 `SKILL.md` 同名標題下寫的檔案。）

## 5-1. requesting-code-review（保險①：查品質）

順序（Eddie 2026-12-28）：實作者自己跑測試 → 開草稿 PR → 追蹤草稿 PR 的自動 code review、修到通過（minor 也修）→ 試車員試車 → PR 審查審查（兼檢查密碼外洩等安全問題）→ PR 審查轉成正式 PR → 合併卡 → Eddie 合併。

**nginxWebUI 例外**（Eddie 2026-12-29：「不跑，只靠 PR review 審」）：`elf-express/nginxWebUI` 的草稿 PR 不跑自動 code review，該 repo 的設定不改。這一步記為「本專案不跑」，不擋交試車員；試車員與 PR 審查照常。本 skill 與 elf-team-rule 其他寫到「自動審查通過」才交試車員的地方（含 hotfix），在 nginxWebUI 都照本段；其他 repo 不變。

**開草稿 PR**：步驟 6 的證據已留言後（先 6 再 5-1），實作者推送分支，自己開**草稿 PR**（描述只寫本張 Plan 編號；沒有相依的 base 為 `dev`，有相依的暫以上一家的分支為 base，上一家合入後改為 `dev`；hotfix 對 `release`，elf-team-rule 規則 25），在 Plan 留言 PR 連結。草稿 PR 的自動 code review（CI 上的 `elf-cicd-review`，見 5-2）每一則都處理到通過，minor 也修。任何 AI 都不合併。

**沒有相依**：自動審查通過後，實作者把完整 SHA、測試方式、驗收條件、單上的「審查模型：」與實際寫過程式的全部模型交給試車員（`Test driver`；從自己的對話用 `--chat new` 或在共用群組交，同一個 SHA 只用一種，`references/orca-handoff.md`「群組對話只能交給同群組的成員」；訊息結尾固定帶的那一句見 `references/orca-handoff.md`「交接訊息結尾固定帶一句」）。有沒有畫面變更都 MUST 先試車。

**YouTrack 新單**照 `elf-superspec` 的 `references/standard-flow.md` 第七、八段：有下游相依時開草稿 PR 就通知統籌與下一家，同時跑 runner 測試，之後一樣追 Code Review；與下一段不同處以該檔為準。

**有相依**（仍在 Linear 的舊單）：開了草稿 PR 就通知順序上的下一家（附完整 SHA；不通知統籌），下一家從那個 SHA 開工。最後一家寫完、自動審查通過，確認相依的各張都寫完後，把各張的 PR、完整 SHA 與整份驗收條件一起交試車員，試車在最後一張 Plan 的分支上做（elf-team-rule 規則 17「疊加分支」）；Plan 寫明要等上游合進 `dev` 的除外（規則 17 (6)）。

**試車**：試車員核實遠端 head 等於交來的 SHA 後試車（`references/step-6-verification.md`「試車在哪裡做」）。沒過或有 minor，退給寫的那一位（前端退前端、後端退後端、DB 退 DB），在原單修好、重新交試車；試車員的退回同一張單最多 5 次。通過就把試車報告留在 PR，用 `orca orchestration send --type handoff --chat new` 叫醒 PR 審查機器人（群組對話裡不加 `--chat`），照抄「審查模型：」與寫過程式的全部模型。

**PR 審查**照「審查模型：」審（不是它自己時開只審不改的 worker），開始前核對和寫的不同，相同就不審、告訴 Eddie（`references/orca-dispatch-model.md`；做法、等待與補發見 `references/orca-handoff.md` 與 `references/orca-handoff-pr.md`）。PR 審查不寫程式。審查留在 PR 上，依嚴重度（Critical／Important／Minor）、寫明模型，並有一段「驗收條件逐條對照」（Spec 或沒有 Spec 時 Plan 的每條驗收條件標示有做到或沒做到）；核准留言有 `帶進實作：` 時，另逐項核對 `帶進實作結果：`，沒改的退回原實作者（`references/orca-handoff-spec.md`「審 Plan 分兩級」）。同時檢查密碼、金鑰外洩等安全問題：查到機密外洩不寫在 PR，私下告訴 Eddie。PR 審查用與實作者不同的模型（Plan 模板引言：「審查者用與實作者不同的模型」）；審查留言寫的模型與實作者相同時，實作者在 Plan 留言指出，請 Eddie 換模型再審。為什麼：合併前的人審只剩這一道，同一個模型審不出自己共有的盲點。

合併前必經試車與 PR 審查；實作者不等規格審計，也不自行派別的審查（見 `references/orca-roles.md`）。

PR 審查同時對照單上的「影響範圍」留言（步驟 6 第 3 項），有相依的逐張單對照：
- diff 有改簽名、搬移、重構或刪除，留言卻沒涵蓋到（沒留、漏列該符號、寫「沒有改…」但其實有，或留言後才加的修改）：退回補留言，照樣算一次退回，不分級，寫明是哪張單、哪個符號、修改處的 `檔案:行號`。這一項一律由實作者（4-2 是實作負責人）在單上補並記下處理結果；同一輪還有其他發現時，其他的照原流程修；沒有其他發現時，不派修正隊友、不做範圍重審，也不用新提交或測試，補完直接重送。沒涵蓋到的符號，審查者自己查它的呼叫者。
- 留言有列的符號：至少重查風險最高的幾個；漏列的呼叫者仍正常時只提醒，不退回。
- 不管符號有沒有列，查到漏掉而且會壞的呼叫者，MUST 另列一項發現，依影響分級，補留言不算修好。
- 沒有這類修改，只是沒寫那一句：只提醒，不算發現，不退回。
- 審查者和實作者都先用 codegraph 再用文字補查，各自依 `elf-codegraph` 判斷自己那台能不能用；只用文字搜尋時，實作者寫在單上的留言，審查者寫在審查留言。

PR 審查不可用時（已確認被停用或額度用完）：停下來，在 Plan 留言說明，立即直接告訴 Eddie（Linear《流程步驟 5》第 11 點）。收件前：主線與 hotfix 已送達、三次沒回「收到」都交統籌（Linear《流程總覽》「何時停下來」、《分支規範》4a）；沒送達照傳送失敗；缺角色照 `references/orca-roles.md` 開頭的缺角色流程。已回「收到」之後照 `references/orca-handoff-pr.md`「等審查結果」。草稿 PR 留著。MUST NOT 由實作者自審，MUST NOT 另派隊友或其他審查者代審，也不因此轉正式或請 Eddie 直接合併（同 Linear《流程步驟 5》）。為什麼：代審的審查者由實作者的 session 自己派出，等於繞過 Eddie 指定的審查者。

PR 審查每一輪都在 PR 上回覆有沒有通過。有問題時退回寫的那一位，**minor 也退回、在原單修**，修到通過：每次修完重新交試車員試車，通過後再交 PR 審查重審（`references/orca-handoff-pr.md`「退回後改好」）；PR 審查的退回同一份 PR 最多 5 次，和試車員的退回分開算，第 6 次仍不通過就停下問 Eddie（見 `references/orca-handoff.md` 與 `references/orca-handoff-pr.md`）。只能修好，或附理由反駁、審查者接受。hotfix 的問題在計劃時退規格審計（`references/orca-handoff-spec.md`「hotfix 的 PR 審查認定問題在計劃」）。

審查通過、必要 CI 全過（有相依的並已依規則 17 改 base、重核）、遠端 head 等於已審且已試車的 SHA 後，由 PR 審查 `gh pr ready` 把草稿 PR 轉成正式 PR；轉正式後才觸發的 CI 也要通過才出合併卡。不另安排轉正式後的複審。成功不叫回實作者，要修正才退回，沿用原 PR（修正換了 SHA 要重新試車）。hotfix 也由 PR 審查轉，順序與不能審草稿的例外見 elf-team-rule `references/08-hotfix.md`「發佈順序」。

PR 審查出合併卡請 Eddie 合併進 `dev`（「1 已經完成合併／2 GitHub 上看到錯誤，退回再查／3 其他」），Eddie 選 1 後 PR 審查確認真的合併了：同一個 Spec 的 PR 全部合入才通知發版審查一次，沒有 Spec 的 Plan 每張合入就通知一次；有別張單在等這次合併時才多通知統籌一次（`references/orca-handoff-pr.md`「別張單在等這次合併」）。hotfix 只轉正式、不合併、沒有合併卡，轉正式後直接通知發版審查。修正的做法：

- **4-2 Subagent-driven**：派一位修正隊友（`E-xx-實作-<流水號>`）一次處理全部發現，再派一次範圍重審。
- **4-1 Native**：本 session 自己修。先依「真的用這個軟體的人會遇到什麼」重新分級；每個 Critical／Important 先寫重現測試看它失敗、修到通過、再跑全套測試，ledger 記 `Final: fixed <問題> — <測試> RED→GREEN, suite N/N`；不派重審。
- 兩種都一樣：minor 也在這個 PR 修；審查者建議開追蹤單也不開。判斷某項不該改的，附理由反駁並照上游記成裁決（`Ruling:`），重送時一併列給 PR 審查，審查者接受才算解決。殘留的問題不進步驟 7（不轉正式、不出合併卡）：留言列出，由使用者決定修或停。

**發現要有測試報告**：照 `references/test-evidence.md`；Critical、Important 還沒跑過的標「未證實」，跑出結果前照樣擋合併。

**必要 CI 失敗**（Linear《流程步驟 5》第 9 點）：先看必要 CI，再分審查發現。必要 CI 失敗，由原實作者在原 PR 查。這個 PR 造成的就修；不是或查不出原因的，附失敗紀錄交 Eddie 決定。沒全綠不合併。下一段的「本來就有的 bug 不分級、不退回」只管審查發現，不管必要 CI：必要 CI 失敗不管原因在不在這個 PR，都先由原實作者查；不是這個 PR 造成的，怎麼處理由 Eddie 決定。為什麼：「多半不是這個 PR 造成的」只是判斷，不查就放過，根因可能一直沒人找。

**先分清是不是這個 PR 的問題**（審查發現；必要 CI 失敗照上一段）：這個 PR 造成的、或它該做而沒做好的才分級；讀呼叫端時看到、本來就有的 bug 不分級、不退回，交試車員確認（`references/orca-no-new-tickets.md` 第 4 點）。

PR 審查與修正完成後，在 Plan 留言一則「Rulings I made」總表（superpowers 工作區 `.superpowers/sdd/E-<Plan 編號>-plan/` 不在此時刪除，隨 worktree 由 `release-cleanup` 移除，規則 36）：ledger 裡所有 `Ruling:` 行依時間順序的原文、PR 審查的修正紀錄、隊友換人與原因。各 Task 的裁決已在 Task 完成時留言，這則是彙整。總表之後才發生的裁決（例如 Eddie 實測後回頭的修正）直接留言到 Plan。

## 5-2. receiving-code-review

草稿 PR 上自動審查（`elf-cicd-review`）的每一則留言都要逐條回覆：修好附提交，或附理由反駁（`elf-pre-submit-review` 規則 13）；minor 也修。PR 改到 `.github/workflows/claude-review.yml` 時自動審查會跳過、`review` 紅燈，由人審查，放行前每次先問 Eddie（`elf-cicd-review` 規則 23、Linear《流程步驟 5》第 12 點）。

讀完再回應、對照程式碼核對、有誤據理反駁；先修 Critical 再逐項修正並測試（4-2 由修正隊友修，實作負責人不自己修）；逐項留言處理方式（已修／反駁，附理由）。自動審查修到通過才交試車員（nginxWebUI 見 5-1「nginxWebUI 例外」）；試車員或 PR 審查退回後，修完重新交試車員試車，再交 PR 審查重審；兩邊的退回各自最多 5 次，不無限回到 5-1。
