# OpenSpec 規格層

本頁用於目標 repo 根目錄已有 `openspec/`，且工作單採用 [SuperSpec](../SKILL.md) 新流程時。使用預設 `spec-driven` schema；下列流程直接讀寫規格，無需使用上游的工作流指令來產生產物。

## 各步驟對照

| 步驟 | 多做什麼 | 看哪一節 |
| --- | --- | --- |
| 0 | 用兩段式判定這張 Spec／Plan 走不走規格層：未定案看有無 `openspec/`；已定案看 Spec 有無「影響的規格」與 Plan 有無「寫規格差異」Task；沒有 Spec 的現況校正見下節 | [`../SKILL.md`](../SKILL.md) 的「何時使用」 |
| 1 | 先用 CLI 讀現況規格，Spec 加「影響的規格」，驗收條件用粗體需求名稱 | 「步驟 1：讀現況，寫 Linear Spec」 |
| 3 | Task 加 `Covers:`，安排固定「寫規格差異」Task，最後一張 Plan 加歸檔步驟 | 「步驟 3：寫 Linear Plan」 |
| 4 | 核准且 `verify` 通過後，由固定 Task 把定案驗收條件轉錄成規格差異並跑 strict | 「步驟 4：執行固定規格差異 Task」 |
| 6 | 另核對差異、現況規格與未受影響的行為，附 strict 輸出 | 「步驟 6、5-1 與 5-2：驗證和審查」 |
| 歸檔（步驟 6 內，5-1 開草稿 PR 之前） | 先確認本單已有步驟 6 的驗證留言（測試、change strict 驗證、逐條對照）；再在同一分支歸檔本 Spec 的 change，之後才開草稿 PR、交試車員（步驟 5-1） | 「步驟 6、5-1 與 5-2：驗證和審查」、「步驟 6 驗證通過後、步驟 5-1 開草稿 PR 之前：歸檔」 |
| 5-1 | 審查時另對照規格差異與 Spec | 「步驟 6、5-1 與 5-2：驗證和審查」 |

## 沒有 Spec 的現況校正

[`../SKILL.md`](../SKILL.md) 固定規則 6 的現況校正例外（不到 8 個 Task、沒有 Spec，只把過時的現況規格改成符合已合併的行為）照本頁各步驟做，只換下列依據：

- 不寫 Spec。「影響的規格」與粗體需求名稱的驗收條件寫在 Plan，隨 Plan 送審核准。
- 步驟 3、4、6 讀「已定案的 Spec／驗收條件」之處，改讀核准 Plan 的驗收條件；`Covers:` 用 Plan 的粗體需求名稱。步驟 6 另逐條核對差異與已合併的行為相符。
- change 名為 `e-<Plan 編號>-<英文短名>`，proposal 只連回該 Linear Plan；歸檔步驟寫在這張 Plan。
- 有一條差異要新增或改變行為，就不適用本節：停在寫入前，交回規格草擬照一般流程處理。
- 核准憑證 `verify`、固定「寫規格差異」Task、步驟 6 的 change strict 與逐條證據先於歸檔、不手改 `openspec/specs/`，都照舊。

## 安裝 OpenSpec CLI

從 `stack/elf-stack/SKILL.md`（`elf-stack`）第 3.1 節版本表取 OpenSpec CLI 的完整版本。把下列安裝指令中的 `<elf-stack 版本>` 換成該值，並確認輸出的版本與表列相符。

```sh
npm install -g @fission-ai/openspec@<elf-stack 版本>
openspec --version
```

## 步驟 1：讀現況，寫 Linear Spec

brainstorming 開始先從 repo 根目錄讀規格。第二個指令的 `session` 換成清單列出的相關 capability，讀完整需求與情境。

```bash
openspec list --specs
openspec show session --type spec
```

把相關既有行為與情境帶進討論，修改或移除以現況規格為基準。沿用現有 capability 名稱；新增 capability 用描述系統行為的 kebab-case 名稱，在 Linear Spec 一併定案此 capability 的用途，供首次歸檔的現況規格使用。Linear Spec 增「影響的規格」，標示每個 capability 的變更範圍。設計決策寫採用方案及捨棄其他方案的理由，每項風險寫出對應的緩解措施。待決問題只留不影響規格與做法的項目，會改變行為或做法的問題須在定案前處理。

完整 Spec 保留新增／修改／移除三組標題，空組寫「無」，移除列原因與遷移方式；沿用既有情境格式和 Plan 歸屬標註。各條用 `- [ ] **<需求名稱>**：…`，粗體名稱作為 delta 的 `### Requirement:` 標題與 Plan Task 的 `Covers:`。新增／修改寫應有行為，修改另記舊行為及保留的情境；移除寫原行為與移除後可驗證的結果。若只更名，在「修改」一組以新名稱作追溯鍵，並記原名稱。下方僅節錄「影響的規格」與驗收條件的「修改」組。

```markdown
## 影響的規格

- `session`：修改閒置登出，沿用既有 capability。

## 驗收條件

### 修改

- [ ] **閒置登出**：目前閒置 30 分鐘後工作階段失效。這次改為 15 分鐘，保留失效後首次存取受保護頁面導向登入頁的行為。
  - 情境：使用者處於有效工作階段 → 持續閒置 15 分鐘後首次開啟受保護頁面 → 工作階段已失效，瀏覽器導向登入頁。
```

## 步驟 3：寫 Linear Plan

以已定案的 Spec 寫 Plan。在每個 Task 列 `Covers:`，逐項使用 Spec 粗體需求名稱。列出可在測試輸出找到的英文測試名稱，測試名稱本身不必重複需求名稱。規格差異 Task 引用對應的行為測試名稱，並另列自己的 strict 與逐條對照證據。

安排固定「寫規格差異」Task，寫清楚產物路徑及逐條對照方式。它只處理規格檔，不寫程式、不走 TDD 五步；程式 Task 走團隊原執行方式。最後一張適用 Plan 寫入步驟 6 驗證通過後、開草稿 PR 前歸檔的步驟。下方為 Plan 節錄；完整程式 Task 仍須列出既有 TDD 五步。

```markdown
## Task 1：調整閒置登出

**Covers:** 閒置登出
**測試:** `expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`
- [ ] 步驟 1.1：寫 `expires_session_after_fifteen_idle_minutes` 與 `redirects_expired_session_to_login`，分別檢查閒置期限與失效後首次存取的導向。
- [ ] 步驟 1.2：執行這兩個測試，確認尚未符合定案行為的斷言確實失敗；保留已符合的導向測試作為回歸證據。
- [ ] 步驟 1.3：做通過測試所需的最小實作，把閒置期限改為 15 分鐘，保留既有的失效後導向。
- [ ] 步驟 1.4：重跑這兩個測試，讀取輸出確認都通過。
- [ ] 步驟 1.5：依既有步驟 4 重新確認核准憑證通過，再提交此 Task 的程式與測試。

## Task 2：寫規格差異

**Covers:** 閒置登出
**對應行為測試:** `expires_session_after_fifteen_idle_minutes`、`redirects_expired_session_to_login`（Task 1）
**檔案:** `openspec/changes/e-<Spec 編號>-idle-logout/proposal.md`、`openspec/changes/e-<Spec 編號>-idle-logout/specs/session/spec.md`
- [ ] 步驟 2.1：檢查規格定案、Plan 核准和憑證 verify；只轉錄已定案的驗收條件。
- [ ] 步驟 2.2：執行 change strict 驗證，與 Spec 驗收條件和現況需求逐條對照，將輸出與結論記入 Plan。

## 驗證與歸檔

- [ ] 步驟 6 驗證通過後，由最後一張適用 Plan 在開草稿 PR 前歸檔，核對現況規格與封存內容並記錄歸檔 commit。
```

## 步驟 4：執行固定規格差異 Task

1. 從已定案的 Linear Spec 取驗收條件（沒有 Spec 的現況校正改取核准 Plan 的驗收條件，見「沒有 Spec 的現況校正」），確認對應的 Linear Plan 有有效的「計畫已核准」留言，且實作者已依 `elf-linear-superspec` 步驟 4 驗證憑證通過。欠缺任何一項就停在寫入前，指出缺哪一項，由既有關卡的負責人處理。Task 開始前及完成準備 commit 或勾選前，依原規則重讀 Plan 與留言並執行 `verify`。
2. 每份 Spec 用一個 change，名為 `e-<Spec 編號>-<英文短名>`。只寫 `proposal.md` 與 `specs/<capability>/spec.md`。proposal 只用 Markdown 連結指回該 Linear Spec 與對應的 Linear Plan。保留現況 `openspec/specs/` 到歸檔時由 CLI 更新。

```markdown
- [Linear Spec E-9601](https://linear.app/elf-express/issue/E-9601)
- [Linear Plan E-9602](https://linear.app/elf-express/issue/E-9602)
```

3. 按已定案的條件選用下列段落；沒有對應條件的段落省略。同一個需求寫一個行為。需求與情境內文用繁中，標頭保留英文關鍵字；ADDED／MODIFIED 的需求內文用空格分隔英文 `MUST` 或 `SHALL`，至少一個 `#### Scenario:` 下列出 WHEN／THEN。全新 capability 的 delta 可用 `## Purpose` 轉錄 Spec 已定案的用途，供歸檔建立現況規格；既有 capability 的 delta 省略此段。

| 操作 | 轉錄方式 |
| --- | --- |
| `## ADDED Requirements` | 每項用 `### Requirement: <需求名稱>`，寫新的定案行為與情境。 |
| `## MODIFIED Requirements` | 從現況規格貼上整條原需求，含所有既有情境，只改 Spec 定案的內容，保留其餘文字和情境。 |
| `## REMOVED Requirements` | 先讀原規格，按原需求名稱用 `### Requirement: <需求名稱>` 指定將移除的需求，並用 `**Reason**:`、`**Migration**:` 轉錄 Linear Spec 已定案的原因與遷移方式。任一欄缺少定案內容時，依既有規格定案流程回 Linear Spec 釐清；驗證時用舊情境確認行為已無。 |
| `## RENAMED Requirements` | 用 `FROM:`／`TO:` 配對，值為舊／新 `### Requirement:` 標題。若同時改行為，另在 MODIFIED 用新名稱寫完整需求。 |

以範本的「閒置登出」為例，下列是該 Task 的差異。若現況規格還有其他同一需求的情境，也須完整帶入。

```markdown
## MODIFIED Requirements

### Requirement: 閒置登出

系統 MUST 在使用者持續閒置達 15 分鐘時讓工作階段失效。

#### Scenario: 閒置達到期限

- **WHEN** 使用者持續閒置 15 分鐘
- **THEN** 工作階段失效

#### Scenario: 失效後首次開啟受保護頁面

- **WHEN** 使用者在工作階段失效後首次開啟受保護頁面
- **THEN** 瀏覽器導向登入頁
```

以下是其他操作的格式。有定案條件才使用相應段落，範例中的其他需求不屬於上面的修改。

```markdown
## ADDED Requirements

### Requirement: 主動登出

系統 SHALL 在使用者選擇登出時讓工作階段失效。

#### Scenario: 使用者選擇登出

- **WHEN** 使用者選擇登出
- **THEN** 工作階段失效

## REMOVED Requirements

### Requirement: 訪客工作階段

**Reason**: 訪客模式已停用。
**Migration**: 原訪客改用已登入的工作階段。

## RENAMED Requirements

- FROM: `### Requirement: 工作階段續期`
- TO: `### Requirement: 延長工作階段`
```

4. 從目標 repo 根目錄執行 strict 驗證，把變更名稱換成該 Spec 的 change。

```bash
change_id=e-9601-idle-logout
openspec validate "$change_id" --type change --strict --json
```

5. exit 0 後逐條與 Linear Spec 已定案的驗收條件對照。核對同名需求、完整 MODIFIED 原文及情境、REMOVED 的原需求及 `**Reason**:`、`**Migration**:` 是否逐項對應已定案的原因與遷移方式，以及每個差異是否都有已定案條件；核對 change 的檔案清單只有 proposal 與對應的 delta。將命令、exit code、輸出和對照結果記入 Plan、按既有流程完成 Task。若發現應改規格，回 SuperSpec 的「Plan 核准後要求改需求」情境。

## 步驟 6、5-1 與 5-2：驗證和審查

- 步驟 5-1 的 PR 審查在歸檔之後，這時活躍 change 已移進 `openspec/changes/archive/`、差異已合進 `openspec/specs/`。審查對照的是封存目錄裡的 proposal 與差異，加上 PR diff 裡 `openspec/specs/` 的變動；在 Plan 留言的 PR 連結旁寫明封存路徑，請審查者逐條核對差異與已定案驗收條件，連同既有品質審查一併記錄。步驟 5-2 依團隊規則處理。
- 審查要求改差異或改已合併的現況規格時（缺情境、REMOVED 的原因不對等）：停下問 Eddie（[`../SKILL.md`](../SKILL.md)「待確認」第 2 項），不手改 `openspec/specs/`、不還原封存、不用上游 OpenSpec skill 改。只需要改程式或測試、不動規格的審查意見照步驟 5-2 處理。
- 步驟 6 先按 `elf-linear-superspec` 的 `references/spec-verification.md` 和它的步驟 6 跑完整驗證，另外重跑上面的 change strict 驗證。逐條用「Spec 需求名稱 → delta → Plan 的 Covers → 測試輸出 → 審查結論」核對，並確認現況規格的其他行為未受影響。REMOVED 先讀舊規格與情境，再用證據確認該行為已無。
- OpenSpec 規格對照結果依影響記在 Linear Plan：CRITICAL（缺定案行為、與定案矛盾或破壞既有行為）、WARNING（需查清的風險或證據不足）、SUGGESTION（可改善且不影響驗收）。沒驗到的項目另明列「未驗證」與欠缺的證據，不能算通過。既有完整性／正確性／一致性關卡仍適用，未通過就不勾驗收、不開 PR；多 Plan 只勾自己認領的項目，最後一張再驗整份 Spec。
- 留言附執行命令、實際輸出、exit code、通過／失敗數、逐條對照與三級發現。若某級無發現可寫「無」。

## 步驟 6 驗證通過後、步驟 5-1 開草稿 PR 之前：歸檔

1. 由最後一張適用 Plan（有相依的按疊加順序）在之後要開草稿 PR 的同一分支執行歸檔。先確認上述「合進 dev 前」的步驟 6 證據完成、有效核准涵蓋此步驟，並保留歸檔前的現況與差異供對照。
2. 從 repo 根目錄執行：

   ```bash
   change_id=e-9601-idle-logout
   openspec archive "$change_id" --yes
   ```

   只含 Linear 連結的 proposal 在預設 schema 下會出現缺 `## Why`、`## What Changes` 的非阻擋警告，沒有 `tasks.md` 時會回報 `Task status: No tasks`。保存輸出，依實際退出碼及下列檔案核對判斷是否成功。不補 proposal 說明或 tasks，也不使用 `--no-validate` 或 `--skip-specs`。
3. 檢查活躍 change 已移出，`openspec/changes/archive/` 保留原 proposal 及差異，`openspec/specs/` 合併了定案的新增、修改、移除或更名，其他未改需求及情境仍完整。把命令、退出碼、歸檔路徑與合併對照寫到 Plan，提交歸檔並記錄 commit SHA。歸檔證據齊全，才用含歸檔提交的完整 SHA 循步驟 5-1 開草稿 PR（開了之後追蹤自動 code review，再交試車員；有相依的在最後一張 Plan 的分支上一起試，elf-team-rule 規則 17）（Linear《流程步驟 6》：歸檔在試車之前，試車後才歸檔會讓受測 SHA 對不上）。
