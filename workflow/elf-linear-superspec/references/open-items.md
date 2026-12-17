# 待確認

（原文自 `SKILL.md` 搬出；文中的「步驟 N」「與上游 superpowers 的分工」「待確認」等名稱，對照 `SKILL.md` 同名標題下寫的檔案。）

以下寫法依上游文件或推論，還沒在 Eddie 的機器實測。實測前照下列做法；結果不同時以實測為準，更新本節並刪掉該項。標「已決議」的項目是規則已定、細節另開單，不是待實測。

- **模型級別對應的模型名稱**：「最便宜／中階／最強」在 Eddie 的環境（經 omniroute）各對應哪個模型名稱，以 Agent 工具 `model` 參數實際接受的值為準。確認前派發時寫 Agent 工具列出的名稱，留言寫實際用的名稱。 實測（2026-10-22）：沒能實測 Claude Code／omniroute 的對應；Codex 派發接受 gpt-6-luna、gpt-6.1-sol、gpt-6-astra，但三個子代理都只回報「無法確認」，不能把參數當成已驗證的執行模型名稱。
- **派發參數覆蓋 `model: inherit`**：依 Claude Code 文件，Agent 工具的 `model` 參數優先於 agent 檔的 `model`。確認前，派出後看隊友回報的模型名稱，不符就停下來回報使用者。 實測（2026-10-22）：沒能實測；本次 Codex 派發工具沒有選擇 elf-reviewer 角色的參數，一般子代理不能代替 Claude Code 原生 Agent 的角色覆寫測試。
- **`EnterWorktree` 的 `path` 參數**：Eddie 的 Claude Code 版本是否已有。依 Claude Code 文件，從啟動目錄第一次切換時才能切到 repo 外的 worktree；session 已經在別的 worktree 裡時，只能切到 `.claude/worktrees/` 底下，這時改開新 session。沒有 `path` 參數時改用 `cd`，但 session 的專案設定（CLAUDE.md、記憶）不會跟著切換。 實測（2026-10-22）：沒能實測；本次 session 從 Orca 的 .ocrca worktree 啟動，且 Codex 沒有 EnterWorktree 工具。逐指令指定 cwd 可進入 repo 外 worktree，但不等同 Claude Code 的 path 切換。
- **未導入 dev／release 的 repo 的收尾**（已決議 2026-10-25；清理方式 2026-12-16 由 Eddie 決定：暫時不清理，等該 repo 有 `release` 並發版後才清，到時候一樣由 Orca 的「工作區清理」機器人清）：這類 repo 沒有 `release` 分支，`release-cleanup` 以 `origin/release` 為準，規則 39 也只適用於有 `release` 的 repo，規則 19 的前提又是發版審計員留下的發版證據，所以步驟 7 的發版審計員與清理實作者流程不適用；PR 合併後 Plan 自動完成；規則 19 的時點與核對原本以有 `release` 為前提（原記載：worktree 與分支怎麼清、由誰清，規則沒有明定）。這不是待實測的項目，處理方式見 elf-team-rule 規則 19「沒有 `release` 的 repo」：worktree 與分支一律保留、列在收尾留言，等該 repo 導入 dev／release、這些提交進了 `origin/release` 之後，由清理實作者（「工作區清理」機器人）在 Eddie 要它清時照規則 19 清理；要核對哪一份證據還沒決定（elf-team-rule 待確認 8），決定之前它先停下來問 Eddie；在那之前不刪，使用者在對話裡說「刪吧」不算授權。不再另開單設計以主線為準的清理方式。
- **延後項目要不要抄進 PR 描述**：未定，等 Eddie 決定。上游 v7.1.0 起，finishing-a-development-branch 把執行者最後訊息裡延後的 Minor 與擱置的發現抄進 PR 描述的「Deferred items」。本團隊這些內容留在 Plan 的「Rulings I made」總表與後續清單（步驟 5-1），PR 描述只寫 Plan 編號。決定前照「與上游 superpowers 的分工」表那一列，PR 描述不加這一段。
- **hotfix 的保險①**（已決議，Eddie 2026-12-16）：每個 hotfix 都對 `release` 開草稿 PR，PR 審查在它上面做，不用 GitHub 合併，仍用快轉發版（elf-team-rule 規則 25）。原記載「PR 審查要審哪個 PR 還沒有規則，碰到時停下問 Eddie」。還沒有 hotfix 照新規則走過，PR 審查在 base 為 `release` 的草稿 PR 上能不能運作未實測（elf-team-rule 待確認 7）。
- **規格草擬與規格審計的 handoff 交接**（Eddie 2026-12-17 決定，只做過初步測試）：2026-12-17 從另開的 Orca 終端機送測試訊息，送出方收到帶原 message ID 的回覆，但機器人端只看得到 `Bash` 與 `NO_REPLY`，喚醒與回覆的時間沒有直接證據（`references/orca-roles.md`「初步測試」）；還沒測機器人對機器人送出，也還沒用真的 Spec／Plan 跑完整個循環；對方要先回「收到」，5 分鐘沒回就再通知，連續 3 次都沒回就改通知 Eddie（Eddie 2026-12-17 決定）；Eddie 中斷機器人或要求修改不算退回次數（Eddie 2026-12-17 決定）。做法與細節見 `references/orca-roles.md`「規格草擬與規格審計的交接」，實測後更新本項。
- **規格審計與實作者不在同一台機器時如何建立核准憑證**（已決議，Eddie 2026-12-16）：由規格審計在實作者的執行環境建立，已寫進步驟 3 第 9 項。原記載「未定；確認前實作者停下，在 Plan 留言請規格審計處理」。未實測：規格審計（Orca 機器人）實際要怎麼進到實作者的遠端環境執行建立器，還沒有走過；可跨環境驗證的簽章憑證是之後才評估的方向，現在沒有。`docs/superpowers/guard.md` 談多台機器的兩句已補上「由規格審計建立」（3.5.1）；其餘的建立者說明尚未對齊本 skill，另開單處理。
