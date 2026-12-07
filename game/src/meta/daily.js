// daily.js — Daily Sector seed + streak helpers for STARWARD ATLAS.
export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
export function dailySeed(date = new Date()) {
  return Number(todayKey(date).replaceAll('-', ''));
}
export function dailyLabel(date = new Date()) {
  return `DAILY SECTOR — ${todayKey(date)}`;
}
export function yesterdayKey(date = new Date()) {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return todayKey(prev);
}
// Given stored records {dailyStreak, lastDaily}, compute the streak to show
// and the records to persist after playing today's daily sector.
export function streakOnPlay(records, date = new Date()) {
  const today = todayKey(date);
  const rec = records || {};
  if (rec.lastDaily === today) return { dailyStreak: rec.dailyStreak || 1, lastDaily: today };
  if (rec.lastDaily === yesterdayKey(date)) return { dailyStreak: (rec.dailyStreak || 0) + 1, lastDaily: today };
  return { dailyStreak: 1, lastDaily: today };
}
export function currentStreak(records, date = new Date()) {
  const rec = records || {};
  if (!rec.lastDaily) return 0;
  if (rec.lastDaily === todayKey(date) || rec.lastDaily === yesterdayKey(date)) return rec.dailyStreak || 0;
  return 0;
}
export default { todayKey, dailySeed, dailyLabel, yesterdayKey, streakOnPlay, currentStreak };
