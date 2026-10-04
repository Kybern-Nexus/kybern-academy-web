/** Format a timestamp for datetime-local without shifting its local clock time. */
export function dateTimeLocal(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}
