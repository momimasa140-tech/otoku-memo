export function normalizeExternalUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.includes('://')
      ? trimmed
      : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function extractDomainLabel(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return rawUrl;
  }
}

const WEEKDAY_KANJI = ['日', '月', '火', '水', '木', '金', '土'] as const;

/**
 * Checks whether a recurring schedule string like "毎週火曜", "毎週火・水・金",
 * "毎月20日・30日", or "毎日" applies to today's local date.
 */
export function isDealActiveToday(schedule: string, today: Date = new Date()): boolean {
  const text = schedule.trim();
  if (!text) return false;

  if (text.includes('毎日')) {
    return true;
  }

  const dayIndex = today.getDay();
  const todayKanji = WEEKDAY_KANJI[dayIndex];
  const dayOfMonth = today.getDate();

  // Check weekday patterns: e.g., 毎週火曜, 毎週火・水・金, 火曜日
  if (text.includes('週') || /[日月火水木金土]曜/.test(text)) {
    const stripped = text.replace(/毎週|隔週|曜日|曜/g, '');
    if (stripped.includes(todayKanji)) {
      return true;
    }
  }

  // Check day-of-month patterns: e.g., 毎月1・10・20日, 毎月8・18・28日, 毎月20日・30日
  if (text.includes('毎月') || text.includes('日')) {
    const numbers = text.match(/\d{1,2}/g);
    if (numbers) {
      for (const rawNum of numbers) {
        const num = Number.parseInt(rawNum, 10);
        if (num === dayOfMonth) {
          return true;
        }
      }
    }
  }

  return false;
}
