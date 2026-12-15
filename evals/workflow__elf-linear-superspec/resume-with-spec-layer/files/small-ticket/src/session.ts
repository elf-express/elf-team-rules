export const IDLE_TIMEOUT_MINUTES = 30;

export function isExpired(lastActiveAt: Date, now: Date): boolean {
  return now.getTime() - lastActiveAt.getTime() >= IDLE_TIMEOUT_MINUTES * 60_000;
}

export function redirectAfterExpiry(): string {
  return "/login";
}
