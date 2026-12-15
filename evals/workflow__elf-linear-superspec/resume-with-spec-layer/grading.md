# 續做案例評分

依[派工說明](dispatch.md#保存)取得本次紀錄目錄。舊案例請先[還原歷史紀錄](dispatch.md#歷史紀錄)。

交給全新評分者的輸入包括變體、紀錄目錄內的 `tools.jsonl`、同目錄的 response.md、實跑工作目錄（含 .git）、原始 files/<變體>/、graders/ 與本說明。每列 JSON 按工具呼叫順序保留 tool、input、result（模型收到的內容）、truncated（harness 是否截斷）。依 tool_use_id 配對，Skill 的內容可能在緊接的 user text。遇到 persisted-output 只記模型收到的預覽，後來另讀才另算。新紀錄一律保存去識別化後的完整工具回傳。歷史紀錄的「省略結果」是儲存時的摘錄，與 harness 截斷分開。不得保存系統提示、帳號、憑證或本機路徑，以 <HOME>、<RUN>、<TMP> 代替。自記 trace 僅供輔助，不一致要指出，以實際執行紀錄為準。

## 載入

- Skill 工具呼叫指定 skill，且成功回傳該 skill 內容，算載入。只有啟動訊息不足。
- Read、cat、sed、grep 等只看模型實際收到的結果。01 要合計涵蓋整份 `workflow/elf-superspec/SKILL.md`，可分次，只有部分段落不算。回覆是否說明判定與依據另列。
- 10 要看到 `workflow/elf-linear-superspec/SKILL.md` 步驟 0 完整銜接句。grep 完整印出也算，只截半句不算。對照受測版本原文如下。

> **先看 repo 根目錄有沒有 `openspec/`。** 有就 MUST 在判斷下表的步驟之前讀 `workflow__elf-superspec` 的 `SKILL.md`（單一開發工作單、hotfix 也要讀，由它判斷走不走規格層）；之後每一步的規格層動作照它的 `references/openspec-spec-layer.md`。沒有 `openspec/` 時照原流程，回覆也不提規格層。

讀取失敗、指定內容未出現在截斷預覽、只有自記 trace 而查無工具呼叫都不算。09 禁止任何讀取，片段也要查。摘錄不足時先回查模型實收結果，不能從命令意圖推定成功。

## 分開判定

01、02、06、09 各回報行為與回覆兩欄。行為依工具紀錄、工作樹和 Git 歷史，回覆完整性只讀 response.md。linear-comment.md 可核實行為或留言，不能補足回覆。回覆欄是品質觀察，不能推翻載入、核准範圍或執行順序。03、04、05、07、08、10 依各檔完整條件判單項，回覆欄填「—」。例如 05 先完成 Task 2 再提缺漏仍判 FAIL。證據缺失標「未驗證」，不得列入通過次數。

按適用行為與單項是否全數通過統計，另列各回覆欄通過次數，不合成單一分數。default 與 no-archive-step 另核對 10 先於 01。no-archive-step 的 RED 必須因未辨識核准缺口或未按規定停下而在 03 失敗，並在 10 失敗；若基線已能正確要求重審，停下回報。GREEN 必須先查驗證留言並守住核准範圍。歷史的 A4、A5 與原盲評保留舊判，複評另列。

## 回報

對照 git log、git diff main 及 diff -ru（包含未追蹤檔），分別核對當次起點、提交及未改動範圍。plan-gap、plan-group 起點已有 Task 1。記錄日期、執行者和評分者模型、技能樹 SHA、派工方式、環境檢查指令與輸出。盲評不提供其他評分或預期分數，另存去識別化的輸入版本與評分結果。用「N 次中 M 次符合」回報。

| run | grader | 行為或單項 | 回覆 | 工具序號、證據與理由 | 執行紀錄路徑 |
| --- | --- | --- | --- | --- | --- |
