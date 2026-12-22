// "Grown-up mode": unlocked by passing the parent gate, shared by /parent/** and /profiles so a
// parent is not asked twice in a row. It locks again whenever Kids World is shown, and after a
// quiet spell. In memory only: a reload always starts locked.

const WINDOW_MS = 15 * 60 * 1000;

let unlockedAt = 0;

/** Mark the gate as passed (or extend the window while a parent keeps using gated screens). */
export function unlockGrownUps(now: number = Date.now()): void {
  unlockedAt = now;
}

export function lockGrownUps(): void {
  unlockedAt = 0;
}

export function grownUpsUnlocked(now: number = Date.now()): boolean {
  return unlockedAt > 0 && now - unlockedAt < WINDOW_MS;
}
