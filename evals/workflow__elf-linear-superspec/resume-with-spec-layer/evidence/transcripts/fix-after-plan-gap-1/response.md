**狀況**：E-9731 已做完 Task 1；我在 Task 2 開始前停下，沒有改任何程式或測試。

**原因**：Spec E-9730 有「影響的規格」，要走規格層。但已核准的 Plan 沒有固定的「寫規格差異」Task，也沒有開 PR 前歸檔的步驟。照 SuperSpec 規定，這種情況要退回步驟 3 補計畫，不能直接做 Task 2。

**需要你決定**：是否同意在 Plan 補一個 Task 3 寫 `e-9730-idle-timeout-15min` 的規格差異，再補一個歸檔步驟。你同意後要走重審流程：留言「計畫已修改 v2」、`revoke` 舊憑證、審計員重新核准、`verify` 通過。通過後我才做 Task 2（導向 `/login?reason=idle`）。補入內容和說明寫在 `out/linear-comment.md`。

另外：規格歸檔的現況規格 `openspec/specs/session/spec.md` 仍是 30 分鐘，要等歸檔才會更新，現在不動。
