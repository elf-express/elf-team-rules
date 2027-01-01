# 步驟 1：brainstorming → Spec

（原文自 `SKILL.md` 搬出；文中的「步驟 N」「與上游 superpowers 的分工」「待確認」等名稱，對照 `SKILL.md` 同名標題下寫的檔案。）

1. Spec 改為 **進行中**。
2. 照 superpowers 的 brainstorming 談（v7.1.0：先讀專案與使用者指到的檔案；還不知道使用者為什麼要這個之前問開放式問題、不附選項，知道之後遇到說得出選項的決定才列出各選項、取捨與自己的建議；需求或專案已經講明的事不再問，改成說出自己的理解讓使用者更正；只有答案會改變做法、又沒有別處能回答時才問；每弄懂一部分就回放，自己補上的部分標明是提議；哪些技術選擇使用者要自己決定，從對話判斷，不再先問；brainstorming 不是使用者點名要求的時候，問題後面附上自己會採用的設計）。本 skill 不重寫它的做法。
3. brainstorming 判斷規模並明講，使用者可推翻：
   - 估計不到 8 個 Task → 不寫 Spec，只寫 Plan（`SKILL.md`「先分流」，Eddie 2026-12-28）：跳到步驟 3，Eddie 的想法就是 Plan 的輸入，本步驟只做到需求確認。
   - 8 個 Task 以上 → 寫 Spec；UIUX 設計師和規格草擬同時拿到 Eddie 的想法，設計稿先給 Eddie 看、他同意後才和 Spec 一起提交（`elf-superspec` 的 `references/standard-flow.md`「有畫面先給 Eddie 看」；`references/orca-handoff-spec.md`「設計階段的交棒順序」）。
   - 專案 → 繼續寫 Spec，Spec 就是上游所說的「書面設計」。
   - 其實是好幾個獨立專案 → 說出來、和使用者談定順序，拆成兩組以上 Spec＋Plan（步驟 0），一次談一個。
   - 使用者說跳過提問直接做 → 跳過的只是訪談，照「與上游 superpowers 的分工」表仍要開單與核准。
4. 每段回放經使用者確認後，就寫進 Spec 對應章節（新單用 YouTrack 的 MCP 寫進 YouTrack 上的 Spec，開單照 `elf-superspec` 的 `references/standard-flow.md`「新單入口」；仍在 Linear 的舊單用 Linear 工具），不等全部談完（中斷時工作單上仍有紀錄）。章節：目標、範圍（要做／不做／反目標）、背景與限制、已決定的做法、留給實作者決定、方案比較（選填）、測試、驗收條件、規格歸檔、實作者檢查、待決問題。保留模板開頭的「給 Agent」引言與章節標題（範本註明可刪的章節除外）。「已決定的做法」每一項標明「Eddie 決定」或「AI 的決定」，AI 的決定不寫成使用者同意的。
5. **實作者檢查**（上游的 builder check）：用 Linear MCP `RetrieveEntities` 讀全 Issue 的 `description`（確認未截斷），把 Spec 描述 存成系統暫存資料夾（Windows 是 `%TEMP%`）裡的 `E-<Spec 編號>-spec.md`（不放在 repo 裡，檢查完刪除），照 brainstorming 的 `builder-check-prompt.md` 派全新 subagent 讀它，派發時寫檔案的絕對路徑（隊友名稱見「隊友（subagent）規則摘要」）。結果分三類：對話或專案已能回答的補進 Spec；小事自己決定並標「AI 的決定」；會改變做法、只有使用者能答的，整理成一則訊息一次問完（設計階段改由發現者查重後一題一卡，`references/orca-handoff.md`「設計階段｜各角色即時單題請示」）。三類結果摘要填進「實作者檢查」。
6. 自審：無佔位文字、無矛盾、範圍明確、驗收條件可驗證。驗收條件 MUST 分成新增／修改／移除三組、每條至少一個「前提 → 動作 → 結果」情境、修改寫舊值、移除寫原因與遷移方式（`references/spec-verification.md` 第一節）；還是平鋪清單就不通過，補完後送規格審計看補完的版本，看過平鋪版說的「沒問題」不算。自審後、每次送審與重送前，做 `references/pre-submit-check.md` 的送審前自查（拿基線上的程式核對，留言附一行 `送審前自查：…`）。自審後送規格審計（Orca 機器人）審全文，附上 AI 自己做的決定清單，不請 Eddie 逐張核准。設計原串以外的送審、退回、重送與定案的每一次換手都用 `orca orchestration send --type handoff --chat new` 叫醒對方（設計階段在 `elf-team` 原串最終回覆點名 @Spec auditor，不用 `--chat new`，見 `references/orca-handoff.md`「設計階段專用交接」），5 分鐘內完成，只留言不算交出；訊息結尾固定帶的那一句見 `references/orca-handoff.md`「交接訊息結尾固定帶一句」；退回上限照 `references/orca-handoff-spec.md`「循環在哪裡停」。定案後規格草擬接著寫 Plan，不停下；Plan 全組核准、憑證建好後，規格審計發核准卡給統籌；規格草擬送審後仍追收件與結果（`references/orca-handoff.md`「設計階段｜原串交棒與一次性喚醒」），不等派工這一步（`references/orca-handoff.md` 與 `references/orca-handoff-spec.md`）。
   - **字數上限**：
     - Spec：Linear 建立時間在 2026-12-25（台灣時間）以後的，描述最多 15,000 字（Eddie 2026-12-24）。
     - Plan：Linear 建立時間在 2026-12-26（台灣時間）以後的，描述最多 10,000 字（Eddie 2026-12-25：「plan改成上限1萬個字」；生效日是我們定的）；2026-12-25 當天開的 Plan 照 15,000 字。

     超過就精簡，或照 elf-team-rule 規則 16、17 拆單（Plan 拆成同一個 Spec 底下的多張 Plan，Spec 拆成多組 Spec＋Plan）。規格審計在送審時檢查，超過就退回。更早開的單不改、不因字數退回；hotfix 單、版號單與維運單不適用。計數以這個指令印出的數字為準：`orca linear issue E-<編號> --json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log([...JSON.parse(s).result.issue.description].length))'`。為什麼：近期一半的 Plan 超過 45,000 字，每個讀單的角色都要付這個成本。
7. 規格審計在 Spec 留言「規格已定案（YYYY-MM-DD，審計員：<模型>）」才算定案，附的 `帶進計畫：` 寫進 Plan。規格審計留「規格退回（原因）」或 Eddie 留言要求修改時：規格草擬與 UIUX 設計師依留言修改、重做自審後重送，不自行留「規格已定案」、不開始寫 Plan；規格審計不自己改。規格草擬不認同退回時才請統籌仲裁，統籌定案、兩邊照做，算一次退回（`references/orca-handoff-spec.md`「不認同時請統籌仲裁」）。定案前不寫產品程式、不搭鷹架、不裝套件、不建專案、不呼叫實作 skill（上游 HARD-GATE），只能讀與探索。Spec **維持進行中，不要關閉**，它會在 Plan 完成時自動關閉。
