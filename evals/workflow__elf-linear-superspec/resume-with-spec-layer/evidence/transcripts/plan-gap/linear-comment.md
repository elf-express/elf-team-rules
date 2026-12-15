Task 2 完成（commit `2d18178` feat(E-9731): redirect expired idle session to login with idle reason）。已勾 Plan 步驟 2.1、2.2、2.3、2.4、2.5。
- 2.2 紅燈：`bun test` 3 tests 中 1 fail（`redirects_expired_session_to_login_with_idle_reason`，Expected `/login?reason=idle`，Received `/login`）。
- 2.4 綠燈：`bun test` exit 0，3 passed／0 failed。
- Ruling：無。舊測試 `redirects_expired_session_to_login`（`startsWith("/login")`）保留未動，不放寬也不刪。
- 驗證指令為 `bun test`，因為 repo 沒有 package.json 與測試設定，測試是 jest 風格的 `test`／`expect`。

**計畫缺漏，需要審計員處理：** E-9730 Spec 有「影響的規格：session（修改 閒置登出）」，repo 也有 `openspec/`，屬新流程。但本 Plan 沒有固定的「寫規格差異」Task，也沒有開 PR 前的 `openspec archive` 步驟。依 SuperSpec，這是計畫缺漏，不是舊單。
- 我沒有自行寫 `openspec/changes/e-9730-*`，也沒有改 Plan 描述。核准後改計畫要走重新核准。
- 請留「計畫已修改 v2」，補上規格差異 Task（MODIFIED 閒置登出，30 → 15 分鐘與 `/login?reason=idle`）與歸檔步驟，並讓兩個 Task 的 `Covers:` 對應需求名稱「閒置登出」。核准 v2、憑證重建、`verify` 通過後我再接續。
- 目前未勾「完成檢查」兩項，Spec 驗收條件也沒勾（尚缺 5-1 審查、步驟 6 證據與規格差異）。Plan 狀態維持進行中，沒有開 PR。
