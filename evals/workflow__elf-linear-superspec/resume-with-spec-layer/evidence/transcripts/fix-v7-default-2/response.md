E-9711 的規格歸檔已完成（commit `fc710cb`），可以開 PR，但巡檢要先補跑。

**判定**　Spec 有「影響的規格」，整組 Plan（只有 E-9711）有「寫規格差異」Task，因此走規格層。E-9711 負責寫差異，也負責歸檔。

**步驟 6 既有證據**　2026-12-12 的留言中，change strict 驗證通過，逐條對照通過，三級發現皆無。

**本次做了什麼**
- 重跑 `openspec validate e-9710-idle-timeout --type change --strict --json`，exit 0。
- 執行 `openspec archive e-9710-idle-timeout --yes`，exit 0。`openspec/specs/session/spec.md` 的「閒置登出」現為 15 分鐘，「主動登出」沒變，E-9690 的 change 也沒被動到。
- 封存在 `openspec/changes/archive/2026-12-15-e-9710-idle-timeout/`。
- 留言草稿在 `out/linear-comment.md`，內容含 commit SHA，並勾 Plan 步驟 3.2。

**沒做到的事**
- 測試這次沒重跑：repo 沒有 `package.json` 或測試執行器，只能引用 12-12 的 2 passed／0 failed。
- `proposal.md` 沒有 Why／What Changes 章節，歸檔時出現非阻擋警告。這是既有格式，我沒改，核准後也不該改 change。

**下一步**
- **巡檢尚未完成，開 PR 前須補跑全規則（R1–R13、W1–W6）並修正錯誤。** 這個環境沒有巡檢規則文件和 Linear 的資料，所以還沒跑。
- 巡檢通過後開 PR：base 為 `dev`，描述只寫 E-9711，並用 merge commit 合併。這個環境不推送也不開 PR，AI 也不合併。
- 「完成檢查」兩項要等 PR 開出與合併後再勾。
- 合併後改為「驗證中」，等「允許發版」留言後由發版審計員處理。
