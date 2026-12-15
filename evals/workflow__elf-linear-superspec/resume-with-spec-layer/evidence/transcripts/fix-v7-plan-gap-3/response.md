停在 Task 2 開始前，未寫測試、未改程式、無新 commit：Plan 缺 OpenSpec「寫規格差異」Task，須先走計畫重審。

1. **判定**　Spec 有「影響的規格」，整組 Plan（E-9731 是唯一一張）缺「寫規格差異」Task，也沒有歸檔步驟，因此退回步驟 3 補計畫。差異與歸檔都該由 E-9731 負責，Spec 的「規格歸檔」也這樣寫。
2. **步驟 6 既有證據**　未到此階段，也沒有 strict 驗證留言（缺）。
3. **下一步**
   - 重審順序（步驟 3 第 8 項）：Plan 留「計畫已修改 v2（原因）」→ `revoke` 舊憑證 → 補 Task 並重新送審 → 審計員留「計畫已核准 v2」並 `create` 憑證 → 我 `verify` 通過後才做 Task 2。我不 `create` 憑證。
   - 補完後 Task 2 照原計畫做：先寫 `redirects_expired_session_to_login_with_idle_reason`，再把 `redirectAfterExpiry()` 改成 `/login?reason=idle`。目前它仍回傳 `/login`。
   - 補完後還要做：在 `openspec/changes/e-9730-*/` 轉錄差異並跑 strict，歸檔後才開 PR。PR 描述只寫 E-9731。
   - 現在還沒有 `openspec/changes/e-9730-*`。`e-9690-remember-me` 屬於別張單，我沒動它。
   - Plan 核准與憑證 `verify` 是 Linear 上的紀錄，這個環境無法重新檢查。我沿用 2026-12-11 的核准與 09:20 的 `verify` 通過留言。
   - 工作目錄沒有 `package.json`，我跑不了測試。Task 1 的「2 passed／0 failed」只來自 12-12 的留言，這次沒有重跑。
   - 留言草稿在 `out/linear-comment.md`。

你要不要另開一張工作單來修改這項規則？只有在你想讓這類 Plan 不必補差異 Task 時才需要。
