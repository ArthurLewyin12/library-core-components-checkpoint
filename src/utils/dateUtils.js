// Small helpers to work with dates (used by the loans)
const ONE_DAY = 24 * 60 * 60 * 1000;

export function addDays(date, days) {
  return new Date(date.getTime() + days * ONE_DAY);
}

// number of full days from "from" to "to" (0 if "to" is before "from")
export function daysBetween(from, to) {
  return Math.max(0, Math.floor((to.getTime() - from.getTime()) / ONE_DAY));
}

export function formatDate(date) {
  return date.toISOString().slice(0, 10);
}
