const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function getLocalTodayISO(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidISODate(value: string): boolean {
  const trimmed = value.trim();
  const match = ISO_DATE_RE.exec(trimmed);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

function parseUTC(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDaysISO(isoDate: string, days: number): string {
  if (!isValidISODate(isoDate)) {
    throw new Error(`Invalid ISO date: ${isoDate}`);
  }
  const date = parseUTC(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function diffDaysISO(fromISO: string, toISO: string): number {
  if (!isValidISODate(fromISO) || !isValidISODate(toISO)) {
    return 0;
  }
  const fromMs = parseUTC(fromISO).getTime();
  const toMs = parseUTC(toISO).getTime();
  return Math.round((toMs - fromMs) / 86_400_000);
}

/**
 * "This week" means the last 7 days, including today and the 6 days before it.
 */
export function getThisWeekBounds(todayISO: string): { start: string; end: string } {
  return {
    start: addDaysISO(todayISO, -6),
    end: todayISO,
  };
}

export function getThisMonthBounds(todayISO: string): { start: string; end: string } {
  const prefix = todayISO.slice(0, 7);
  return {
    start: `${prefix}-01`,
    end: todayISO,
  };
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatDisplayDate(isoDate: string): string {
  if (!isValidISODate(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  return `${d} ${SHORT_MONTHS[m - 1]} ${y}`;
}

export function formatShortDay(isoDate: string): string {
  if (!isValidISODate(isoDate)) return isoDate;
  const dt = parseUTC(isoDate);
  return `${SHORT_DAYS[dt.getUTCDay()]} ${dt.getUTCDate()}`;
}
