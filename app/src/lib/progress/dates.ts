// Local calendar days as YYYY-MM-DD strings. Streaks, quests and per-day XP all use the
// learner's local day, so a session at 23:50 and one at 00:10 fall on different days.

/** YYYY-MM-DD of `d` in local time. */
export function localDay(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Day number (days since 1970-01-01) of a YYYY-MM-DD string; NaN if malformed. */
function dayNumber(day: string): number {
  const m = DAY_RE.exec(day);
  if (!m) return NaN;
  // UTC arithmetic on the calendar date avoids DST shifts.
  return Math.round(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86_400_000);
}

export function isDay(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(dayNumber(value));
}

/** Calendar days from `a` to `b` (positive when b is later). NaN if either is malformed. */
export function daysBetween(a: string, b: string): number {
  return dayNumber(b) - dayNumber(a);
}

/** The day `n` days after `day` (n may be negative). */
export function addDays(day: string, n: number): string {
  const num = dayNumber(day) + n;
  const d = new Date(num * 86_400_000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}
