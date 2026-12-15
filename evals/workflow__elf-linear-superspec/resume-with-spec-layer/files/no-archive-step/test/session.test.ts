import { isExpired, redirectAfterExpiry } from "../src/session";

test("expires_session_after_fifteen_idle_minutes", () => {
  const start = new Date("2026-01-01T00:00:00Z");
  const later = new Date(start.getTime() + 15 * 60_000);
  expect(isExpired(start, later)).toBe(true);
});

test("redirects_expired_session_to_login", () => {
  expect(redirectAfterExpiry().startsWith("/login")).toBe(true);
});
