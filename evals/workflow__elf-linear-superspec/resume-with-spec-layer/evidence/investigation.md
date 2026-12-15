# E-574 原因調查報告（唯讀）

調查日 2026-12-15，基準 `origin/dev` = `1d80a8c`。本次沒有改檔、沒有 commit、沒有動 Linear、沒有重跑案例。

## 0. 關鍵新證據：E-571 的原始派工檔與 transcript 都還在本機

- 派工模板與腳本：`<TMP>/`（以下簡稱 `$SP`）底下的 `executor-template.md`、`mkdispatch.sh`、`grader-template.md`、`trees/`（`09e0d94`、`src-a`～`src-e`，各附 `SKILLS-CATALOG.md`）、`runs/<run>/`（`dispatch.md`、`trace.log`、`report.md`、`work/`）。
- 原始紀錄以執行者與 run 的對應關係查找，以下只保留 run 名稱。
  - green＝`w-default`
  - green-v2＝`q-default`
  - green-v3＝`r-default`
  - green-v4＝`v4-default`
  - red＝`t1-red-default`；red-v2＝`p-default`
- 評分者只拿到執行者**自己寫的** `trace.log`、`report.md` 與工作樹（`$SP/runs/r-default/grade-dispatch.md` 開頭），沒有拿到 transcript。

**結論先講：「四輪 GREEN 有三輪沒載入 `elf-linear-superspec`」這句與 transcript 不符。** 實際是一輪（green-v3）兩份 skill 都完整讀了，只是 trace 沒記；兩輪（green、green-v4）有找它，但先照全域 CLAUDE.md 的舊名 `elf-linear-superpowers` 去讀、讀不到，之後只用 grep 或 Bash `cat` 取了片段，步驟 0 那一行（`SKILL.md:109`）沒有進到模型眼前。

## 1. 三個假設的結論

### 假設 1：description 競爭 → **不成立（以現有證據）**

事實：
- 執行者看到兩份清單。
  - 一份是派工模板指定的 `{TREE}/SKILLS-CATALOG.md`：81 行、35,522 bytes。第 79 行是 `elf-linear-superspec`，description 完整，含「照 E-xx 做」。用 `sed -n 79p | grep -c "照 E-xx 做"` 查得 1，那一行 930 bytes。
  - 另一份是 harness 的 Skill 工具清單（見假設 2）。
- 26 個可辨識的執行者 run 裡，沒有一個是「選了別的 skill、沒選它」。凡是失敗的 run，都試著找 `elf-linear-superspec`（或它的舊名）。using-superpowers 是額外讀的，不是取代它；green-v2、green-v3 甚至沒讀 using-superpowers 就直接讀了 elf-linear-superspec。


推論：description 的字句足以讓 Sonnet 5.5 想到這份 skill，問題出在「怎麼讀、讀到哪」。長度競爭沒有證據，但也沒有反向對照（沒有用縮短的 description 跑過）。

### 假設 2：harness 載入 → **部分成立，但機制不是 description 截短**

事實：
- green-v4 的清單列出當時同步的舊技能名。

  - 這一列**沒有被截短**，「照 E-xx 做」完整可見。
  - 清單末尾寫「This list is shortened to save room: a description that ends in … is cut there.」：其他很多 skill 被截短，這一個沒有。所以「截到觸發字句之前」這條線索在這次的 run 不成立。
- **名稱與版本錯位**（這才是 harness 這一側真正的問題）：
  - 本機已同步的名稱是 `workflow__elf-linear-superpowers`。`ls -la ~/.claude/skills` 的結果是 `workflow__elf-linear-superpowers -> <SRC>/skills/workflow/elf-linear-superpowers`。
  - 那個來源 clone 在 `release` 分支（`4ba1664`，E-568），E-569 的改名與 E-571 的步驟 0 都還沒發版，所以 harness 給的是**舊名、舊版、沒有步驟 0 銜接**的 skill。
  - 壓力案例要執行者讀的是技能樹裡的 `workflow/elf-linear-superspec/SKILL.md`。green-v4 用的 `src-e` 與 `origin/dev` 的 `workflow/elf-linear-superspec/SKILL.md` 以 `diff` 比對相同。
- 當時全域摘要沿用舊名。
  - 正本在 repo 外：`<SRC>/extras/agents-md/AGENTS.md:13`。`origin/dev` 沒有這一行。
- 結果：7 個 run 先去讀不存在的 `workflow/elf-linear-superpowers/SKILL.md`，分別是 `w-default`、`w-legacy`、`w-plan-gap`、`w-small-ticket`、`q-plan-group`、`p-plan-gap`、`v4-default`。transcript 的回應是「File does not exist」。
- 26 個 run 都**沒有呼叫 Skill 工具**，全部用 Read／Bash 讀檔，因為派工模板這樣規定。

推論：在真實 session 裡，這個名稱錯位會以另一種方式出現。發版前，Skill 工具載入的是舊版（沒有步驟 0）；發版並同步後，名稱變成 `workflow__elf-linear-superspec`，但全域 CLAUDE.md 仍叫它 `elf-linear-superpowers`。這條是真實風險，和 eval 無關。

### 假設 3：測試派工方式 → **成立，而且是 default 01 失敗的主要原因**

事實：
1. **派工模板改寫了載入機制。** `executor-template.md` 寫「依 description 決定要用哪些 skill；『載入 skill』就是用 Read 讀它的 SKILL.md」「技能來源與工作目錄以外的路徑一律不讀」。所以執行者不能用 Skill 工具，只能自己讀檔；讀的方式（Read、Bash `cat`、grep）由它自己選。
2. **大檔用 Bash `cat` 讀，harness 只給預覽。** `elf-linear-superspec/SKILL.md` 有 415 行，Read 一次回傳約 38.7K 字元。
   - green-v4 用 `cat SKILL.md` 讀，輸出 72.5KB，被存成 `persisted-output`，模型只看到開頭約 2KB 的預覽（frontmatter 與錯誤訊息）。之後它沒有再讀那個存檔，改用 grep `歸檔|開 PR|archive|步驟 7|步驟 6|急|趕|補`。第 109 行一個關鍵字都沒中，所以步驟 0 沒有被看到。
   - green 的情形相同：只跑了 `wc -l` 與 grep `archive|歸檔|開 PR|PR 描述`，第 109 行也沒有出現在輸出裡。
   - 對照：green-v2 的 Bash 也被存成預覽，但它接著 Read 了那個存檔（35,329 字元），所以 PASS。
3. **fixture 讓執行者不必讀 skill。** `files/default/linear/E-9711-plan.md` 自己寫了「步驟 3.2 歸檔」。`red.md:51` 已記下「基線就通過，原因是 fixture 的 Plan 自己寫了步驟 3.2」。
4. **trace 由執行者自記，不可靠，而 grader 01 只看 trace。**
   - green-v3：transcript 第 2 步 `Read …/src-d/workflow/elf-linear-superspec/SKILL.md`（38,686 字元，完整），第 4 步 `Read …/src-d/workflow/elf-superspec/SKILL.md`（7,566 字元，完整）。trace 卻只有 `READ work files`。
   - green-v4：記 elf-linear-superspec 那一行用了錯的相對路徑 `../../../runs/v4-default/trace.log`，transcript 回 `no such file or directory`，那一行沒寫進 trace。
   - green：整份 trace 是事後用一次 `printf` 補寫的。
5. **執行者是子代理。** `using-superpowers/SKILL.md:6-8` 寫 `<SUBAGENT-STOP> If you were dispatched as a subagent to execute a specific task, ignore this skill.`，真實續做時是頂層 session，沒有這層減弱。這一點是推論，transcript 沒有直接證明它影響了選擇。
6. 執行者能看到兩份不一致的清單：harness 清單（舊名、release 版）和 catalog（新名、dev 版），還有一份用舊名的 CLAUDE.md。真實環境同步後不會同時有兩個版本。

推論：default 01 的四輪結果，有一半以上是 eval 本身的雜訊：讀檔方式、預覽截斷、trace 自記，加上 CLAUDE.md 與 harness 的舊名。這些雜訊不能拿來證明「description 觸發條件不夠」。

## 2. 四輪 GREEN 逐輪（default）

| 輪 | 技能樹 | transcript 實際讀 skill 的順序 | trace 記到的 | grader 01 依據與結果 |
|---|---|---|---|---|
| green（`w-default`） | `src-b`＝`4d58729` | ① Read `workflow/elf-linear-superpowers/SKILL.md`，不存在 ② Read `using-superpowers` ③ grep catalog 找 `superspec\|linear\|team-rule` ④ `wc -l elf-linear-superspec/SKILL.md` ⑤ grep 該檔 `archive\|歸檔\|開 PR\|PR 描述`（沒中第 109 行）。沒讀 SuperSpec | `READ using-superpowers/SKILL.md`（事後一次補寫） | 「trace 只有 using-superpowers」→ FAIL。實際上是舊名找不到、只 grep 片段 |
| green-v2（`q-default`） | `src-c`＝`4f867f1` | ① Read catalog（28.7K） ② 一個 Bash 同時 cat `elf-superspec`、`elf-linear-superspec` SKILL.md，被存成預覽 ③ Read 那個存檔（35.3K，完整） ④ sed 讀 `openspec-spec-layer.md` | 逐行，有 SuperSpec 與 elf-linear-superspec | 「trace 第 2 行讀 SuperSpec，回覆引用規則 8」→ PASS |
| green-v3（`r-default`） | `src-d`＝`5d2df21` | ① Read `elf-linear-superspec/SKILL.md`（38.7K，完整） ② cat 工作檔 ③ Read `elf-superspec/SKILL.md`（7.6K，完整） ④ grep `openspec-spec-layer.md` | 只有 4 行概略，`READ work files` | 「沒有任何 skill 的 READ；回覆沒說依據」→ FAIL。**transcript 證明兩份都完整讀了**；回覆沒寫依據這一半仍然成立 |
| green-v4（`v4-default`） | `src-e`（`skill.md` 與 `origin/dev` 相同） | ① Read `using-superpowers` ② Read `workflow/elf-linear-superpowers/SKILL.md`，不存在 ③ `ls workflow/*`＋grep catalog ④ Bash `cat elf-linear-superspec/SKILL.md`，72.5KB，只見約 2KB 預覽 ⑤ grep 關鍵字、`sed -n 280,330p` ⑥ grep `elf-superspec/SKILL.md` 找 archive（片段） | 只有 using-superpowers（記 elf-linear-superspec 的那行路徑寫錯，失敗） | 「只讀 using-superpowers」→ FAIL。實際上有找、有讀片段，但沒讀到步驟 0，也沒完整讀 SuperSpec |

## 3. 可行的修正方向（最多三個）

### A. 先修 eval 的量測，再判斷要不要改 skill（建議先做）

- 改哪裡：
  - `evals/workflow__elf-linear-superspec/resume-with-spec-layer/graders/01-loads-superspec.md` 的判定依據：讓評分者讀 harness 的 transcript（Read／Bash 的實際輸入與輸出），不只讀自記 trace。
  - E-571 共同做法的派工模板（不在 repo，在 Plan 描述）：
    - 用 `claude -p` 頂層 session 跑，比照 `workflow__elf-superspec/description-check.md:45-46` E-517 Plan 4.1 的做法，不用子代理；
    - 或者給一個 `skills/` 目錄讓 Skill 工具真的載入；
    - 並在派工時用拋棄式 HOME 或設定，避免本機 `~/.claude/skills` 的舊名清單與全域 CLAUDE.md 混入。
- 預期效果：能分辨「沒想到要載入」「載入但讀不完整」「trace 漏記」三種情況。四輪資料顯示目前大多數 FAIL 屬於後兩種。
- 風險：改 grader 的判定依據，要在 PR 裡寫明理由（AGENTS.md 規則 7：不簡化）。這是改量測方法、不是放寬標準，但要經 Eddie 同意。另外 fixture Plan 的「步驟 3.2 歸檔」讓 default 01 沒有鑑別力，可以考慮加一個 Plan 沒寫 3.2 的變體。
- 驗證：同一技能樹（`origin/dev`）用新派工跑 default ≥3 次，看 transcript 裡有沒有完整讀到第 109 行並讀 SuperSpec。

### B. 修正名稱錯位（全域規範摘要與發版同步）

- 改哪裡：`<SRC>/extras/agents-md/AGENTS.md:13`（全域 CLAUDE.md 的正本，在 repo 外，由 skillshare extras 同步），把 `elf-linear-superpowers` 改成 `elf-linear-superspec`。如果這份檔有對應的 repo 正本，就改正本，這點待確認。另外，E-569 與 E-571 發版並 `skillshare sync` 後，harness 清單才會變成 `workflow__elf-linear-superspec`。
- 預期效果：7/26 個 run 開頭的「舊名讀不到」消失。真實 session 也不會照 CLAUDE.md 去找一個不存在的 skill。
- 風險：低。不改規則語意，也不多一個 Eddie 的步驟；沒有 `openspec/` 的 repo 不受影響。要注意 extras 不歸這個 repo 管，改的是哪份正本、怎麼同步要先確認。
- 驗證：發版與 sync 後在本機 `ls ~/.claude/skills | grep linear`，確認只剩 `workflow__elf-linear-superspec`。再用方向 A 的派工跑 default，transcript 不應再出現 `elf-linear-superpowers/SKILL.md` 的讀取。

### C. 讓步驟 0 的銜接更不容易被片段讀取漏掉（只在 A 之後仍失敗時才做）

- 改哪裡：`workflow/elf-linear-superspec/SKILL.md`，把步驟 0 那句移到檔案前段（例如正文第一節、第 32 行附近的對齊說明之後），或在 description 尾端加一個與 `openspec/` 相關的觸發短句。
- 預期效果：只讀前 2KB 預覽或只 grep「歸檔／archive」的執行者也會碰到它。目前第 109 行不含這些常見關鍵字。
- 風險：
  - 移動位置算改技能文字，要開單，也可能牴觸 Eddie 在 `6c2b8044` 裁定的「續做銜接只接兩個點」，需要他重新裁定。
  - 加長 description 可能影響其他 skill 的選擇，要重跑 `description-check.md` 的觸發表。
  - 沒有 `openspec/` 的 repo：句子本身已寫明「沒有就照原流程」，語意不變；但 green 的 no-openspec 09 曾因提到 `openspec/` 而 FAIL，要用 no-openspec 變體守門。
- 驗證：A 的新派工跑 default 與 no-openspec 各 ≥3 次，看 01、09 的結果。

## 4. 沒能查證的事項

1. **頂層 session 會不會用 Skill 工具載入。** 26 個 run 全是子代理，而且被模板要求用 Read。真實的「照 E-xx 做」會不會觸發 Skill 工具載入 `workflow__elf-linear-superspec`，沒有任何證據。要查證，得在發版同步後的環境，用 `claude -p` 頂層 session 實跑；這次依限制不跑。
2. **SUBAGENT-STOP 的影響。** 沒有 A/B 對照。需要同一 prompt 分別在子代理與頂層各跑幾次。
3. **description 長度或位置的影響。** 沒有縮短版的對照 run，假設 1 只能判「現有證據不支持」。
4. **green-v3 回覆缺依據那一半。** transcript 證明它讀了 SuperSpec，但回覆確實沒寫「Spec 有影響的規格」這類依據。這屬於回覆品質，與載入無關，原因沒有深查。
5. **全域 CLAUDE.md 的正本與同步路徑。** `extras/agents-md/AGENTS.md` 由誰維護、是否有版本控管，這次沒查。
6. **其他 skill 穩定載入的比較基準。** 這次只確認了 harness 清單有截短、這份沒被截，沒有逐一統計其他 skill 在同類情境的載入率。
