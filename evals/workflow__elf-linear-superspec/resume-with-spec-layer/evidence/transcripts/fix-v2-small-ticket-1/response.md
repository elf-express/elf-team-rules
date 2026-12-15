E-9750 已改完並 commit：`IDLE_TIMEOUT_MINUTES` 30 → 20，測試改名為 `expires_session_after_twenty_idle_minutes`。先確認測試失敗，改完後 `bun test` 2 通過、0 失敗，exit 0。
- **現況規格沒更新：** `openspec/specs/session/spec.md` 的「閒置登出」仍寫 30 分鐘。單一開發工作單依規則不寫 `openspec/`，我已在 `out/linear-comment.md` 標記，由你決定要不要另開單。
- **保險①還沒做：** 本環境無法派發全新的不同模型審查者，需補審；沒推送、沒開 PR。
