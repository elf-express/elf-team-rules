# 派工前由 Eddie 選模型（派工模型卡）

（Eddie 2026-12-18 決定。正本是 Linear《流程步驟 2》「派工前選模型」，衝突時以 Linear 為準。）

只管主線：統籌派給實作者的 Plan。試車組、修復組的小修正單與 hotfix 照舊，不出這張卡。

為什麼：派工時沒有人問要用哪個模型，worker 就用預設值。2026-12-14 到 12-18 約 150 次派工，至少 99 次是同一個模型；Eddie 有好幾家可以換，卻要自己記得先講。

## 統籌：出卡

1. **時機**：收到「可以開工」、憑證 `verify` 通過後，建 worktree 與派工之前，MUST 先有 Eddie 的選擇。他還沒選就不派，MUST NOT 用預設值或建議值代替。
2. **一張卡選到底**：列出這個專案所有已核准、還沒派工的 Plan，包含還在等前一張的，一張 Plan 一題，依相依順序排（先做的在前，同一個 Spec 的整組連在一起）。選完照順序一路派，輪到後面的 Plan 時不再問。已派工或已開工的不列；之後才核准的另出一張卡，只問新的。卡還開著時又有新核准的 Plan，換成一張包含全部未選題目的新卡。
3. **選項**：來自「可派工清單」。建議的放第一個，附一句理由（依估點、要改的範圍、需不需要設計判斷、前一張用誰）。每題的題目寫單號、主題與它在等誰。
4. **不能選的不列**：和 PR 審查目前的模型相同的 MUST NOT 列，並在卡的說明寫出是哪幾個。比的是**模型**，不是工具名稱：不同工具可能跑同一個模型。和發版審查相同的可以列，但要註明「選這個，發版審查要換模型」（elf-team-rule 規則 39）。PR 審查目前的模型，用 `orca orchestration send --to "bot:PR 審查" --type question` 問它自己，不從工具名稱推；它沒回覆，或答不出模型，就不出卡，先問 Eddie 它現在用什麼模型，記下他的回答。卡的說明寫出整條線：誰寫、誰審 PR、誰發版，各用什麼模型。候選工具的模型查不出來時，不列，並寫明原因。
5. **可派工清單**：哪幾家可以派由 Eddie 決定，每台電腦不同，所以記在統籌自己的記憶，不寫在本 skill。每一項寫 `--agent` 的代號、可用的模型、適合做什麼。還沒有清單時，先請 Eddie 給，再出卡；Eddie 說加一家或拿掉一家就改清單。
6. **事先講過的不再問**：Eddie 已經說過某張單用誰（例如「E-291 用 codex」），那題不出，照他說的記。他回「都用建議的」就是每一題都選建議的。
7. 指令（一個項目可以一次放多題，`--option` 的 `|` 後面是說明）：
   ```bash
   orca bot item set <n> --status needs-you --comment '<順序、沒列出的模型與原因>' \
     --ask 'E-32 匯率同步，第一張。用哪個模型？' --option '<建議的> | <理由>' --option '<第二個> | <說明>' --recommended 1 \
     --ask 'E-33 匯率頁面，等 E-32。用哪個模型？' --option '<建議的> | <理由>' --option '<第二個> | <說明>' --recommended 1
   ```
   沒有選項卡可用時，用文字依同樣的順序列出，請他寫「單號＋模型」。只回答一部分時，答過的照記，沒答的再問一次。
8. **記錄**：每張 Plan 的「已派工」留言加一行 `實作模型：<代理程式>（<模型>），Eddie 選，YYYY-MM-DD HH:mm`；Eddie 選了、還沒輪到派的，先記在統籌自己的項目裡。交給實作者的 handoff 也寫同一行。

## 從派工到 PR 審查，三個時間點都要比對

寫程式的模型和審 PR 的模型不能相同。只在出卡時比對不夠：排在後面的 Plan 可能隔很久才派，中間 PR 審查可能換了模型。

| 時間點 | 誰查 | 查什麼 | 相同時 |
|---|---|---|---|
| 出卡 | 統籌 | 每個選項對 PR 審查目前的模型 | 那個選項不列 |
| 每一張真正派工前 | 統籌 | 再問一次 PR 審查目前的模型，對 Eddie 選的 | 不派，只對這一張重新出題，或請 Eddie 換 PR 審查的模型 |
| 每一輪 PR 審查開始前 | PR 審查 | 自己這次的模型，對 PR 裡**每一張** Plan 的所有「實作模型：」（中途換過的、隊友用過的都算） | 不審，告訴 Eddie 是哪一張、哪個模型 |

- 實作者送 PR 審查時，handoff 列出每張 Plan 實際用過的全部模型，含隊友與修正時用的，以 `worker-show` 的 `settings.runtime.model` 與隊友回報的模型為準。
- 單上沒有「實作模型：」、也沒有別的紀錄可以確認時，PR 審查先問實作者，不假設不同。
- **PR 審查確認不了自己這次的模型時，視同相同**：不審，問 Eddie；他回答的模型寫進這一輪的審查留言，再比對。為什麼：代理程式不一定答得出自己的模型（`references/open-items.md`「模型級別對應的模型名稱」：2026-10-22 三個 Codex 子代理都只回報「無法確認」），假設不同就等於沒有檢查。
- 三個時間點都不自行換模型，由 Eddie 決定換哪一邊。

## 實作者：照選的派

1. 開 worker 時 MUST 明確指定：`orca orchestration worker-start … --agent <代理程式> --model <模型>`。該工具不支援 `--model` 時（`worker-start --help` 有列哪些支援；寫明 zcode 等其他工具用自己的設定）只給 `--agent`，並在單上寫明。handoff 沒有「實作模型：」這一行時，不自己決定：有統籌就退回統籌；**沒有統籌、由規格審計直接通知開工時**，先問 Eddie 這張用哪個模型（他在叫你開工時講過就不問），在單上記同一行「實作模型：」，並照上面的表和 PR 審查比對，再開 worker。
2. 開好後跑 `orca orchestration worker-show --dispatch <id> --json`，核對 `result.settings.runtime.model` 與選的相同；不同就停掉這個 worker，告訴統籌（沒有統籌就告訴 Eddie）。沒有這個欄位時（實測 `dsh`、`qwen-code` 都沒有；只給 `--agent` 的工具也照這條），不當成相符：先停掉這個 worker，在單上寫「實際模型未確認」，問 Eddie 那個工具現在用什麼模型、要不要繼續；他回答後記在單上，才重新開 worker。為什麼先停：worker 繼續寫下去，事後才發現和 PR 審查同一個模型，寫好的程式就找不到人審。
3. 修正 PR 審查的意見、重開 worker，都用同一個選擇。worker 再派的隊友仍照隊友規則的「模型級別」，在同一家裡選；「換更強的模型」也限同一家。
4. **選的那個用不了**（啟動失敗、額度用完、連續失敗到要換一家）：停下，在單上留言原因並回報統籌。統籌只對這一張重新出題，MUST NOT 自行換一家。換了之後在單上補一行新的「實作模型：」。

## 依據

2026-12-18 在 Eddie 的電腦查證：

- `orca bot item set --help`：「several --ask in one set are fine, each with its own options, and each waits for its own answer」，用法列出每個 `--ask` 可帶多個 `--option <label>[ | <detail>]` 與 `--recommended <n>`。
- `orca orchestration worker-start --help`：`--model` 支援 Claude、Codex、Copilot、Cursor、Antigravity、Grok、Muse、OMP、OpenCode（有條件）、Pi、dsh；「Other agents, including zcode, launch with the model from their own config」。
- `orca orchestration worker-show --dispatch <id> --json` 實際輸出：claude 為 `result.settings.runtime` ＝ `{"source": "admitted", "model": "claude-opus-5-5", "effort": "medium"}`，codex 的 `model` 為 `gpt-6.3-astra`；dsh 與 qwen-code 的派工沒有這個欄位。

## 尚未實測

- `settings.runtime.model` 是 Orca 啟動時採用的值；供應商端實際回應的模型是否相同，沒有獨立驗證過。

- 一張卡多題在 Orca 實際顯示的樣子，以及只回答一部分時收到的內容（依 Orca 的 `orca bot item set --help`）。
