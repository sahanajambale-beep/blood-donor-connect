export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Parses "DD/MM/YYYY". Returns a Date, or null if the text is not a real date.
export function parseDMY(str) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((str || '').trim());
  if (!m) return null;
  const d = Number(m[1]);
  const mo = Number(m[2]);
  const y = Number(m[3]);
  const date = new Date(y, mo - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) {
    return null;
  }
  return date;
}

export function isValidEmail(s) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((s || '').trim());
}

// Returns the most recent date string from a list of { date, place } entries.
export function latestDate(history) {
  let best = null;
  let bestStr = null;
  (history || []).forEach((h) => {
    const d = parseDMY(h.date);
    if (d && (!best || d.getTime() > best.getTime())) {
      best = d;
      bestStr = h.date;
    }
  });
  return bestStr;
}

// t is the translate function from useLang().
export function timeAgo(ts, t) {
  const date = ts && typeof ts.toDate === 'function' ? ts.toDate() : null;
  if (!date) return t('justNow');
  const mins = Math.floor((Date.now() - date.getTime()) / 60000);
  if (mins < 1) return t('justNow');
  if (mins < 60) return t('minAgo', { n: mins });
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return t('hrAgo', { n: hrs });
  return t('dayAgo', { n: Math.floor(hrs / 24) });
}

export function sortNewestFirst(items) {
  const ms = (x) =>
    x.createdAt && typeof x.createdAt.toMillis === 'function'
      ? x.createdAt.toMillis()
      : Date.now();
  return [...items].sort((a, b) => ms(b) - ms(a));
}

// Which donor blood groups can safely give red cells to a patient of each group.
// (Final compatibility is always confirmed by the hospital or blood bank.)
export const COMPATIBLE_DONORS = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  'AB-': ['A-', 'B-', 'AB-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-'],
};

// India (NBTC): whole blood once in 90 days for males, 120 days for females.
// "Other" uses the longer gap to be safe.
export function restDaysFor(gender) {
  return gender === 'Male' ? 90 : 120;
}

export function formatDMY(date) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${date.getFullYear()}`;
}

// Returns the Date when the donor can donate again, only if still resting.
export function restingUntil(donor) {
  const last = parseDMY(donor && donor.lastDonation);
  if (!last) return null;
  const next = new Date(last.getTime());
  next.setDate(next.getDate() + restDaysFor(donor.gender));
  return next.getTime() > Date.now() ? next : null;
}

export function urgencyRank(u) {
  if (u === 'Within 24 hrs') return 0;
  if (u === 'Within a week') return 1;
  return 2;
}

// Most urgent first, then newest first.
export function sortByUrgency(items) {
  const ms = (x) =>
    x.createdAt && typeof x.createdAt.toMillis === 'function'
      ? x.createdAt.toMillis()
      : Date.now();
  return [...items].sort((a, b) => {
    const r = urgencyRank(a.urgency) - urgencyRank(b.urgency);
    return r !== 0 ? r : ms(b) - ms(a);
  });
}
