const TZ = "Africa/Nairobi";

export function formatDateTime(value: Date | string) {
  return new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeStyle: "short", timeZone: TZ }).format(
    new Date(value)
  );
}

export function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeZone: TZ }).format(new Date(value));
}

/** Date → "YYYY-MM-DD" in East Africa Time, for <input type="date">. */
export function toDateInput(value: Date | null | undefined) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(value);
}
