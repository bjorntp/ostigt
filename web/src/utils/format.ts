const dateFormat = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'medium' });
const priceFormat = new Intl.NumberFormat('sv-SE', { style: 'currency', currency: 'SEK' });

/** Parses "2026-11-29" as local midnight, so it never shifts a day because of the time zone. */
export function parseLocalDate(iso: string): Date {
  const [year = 0, month = 1, day = 1] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Formats a date as "YYYY-MM-DD" in local time. */
export function toIsoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

export function formatDate(date: Date): string {
  return dateFormat.format(date);
}

export function formatRating(rating: number | null): string {
  return rating == null ? '–' : rating.toFixed(1);
}

export function formatPrice(price: number): string {
  return priceFormat.format(price);
}

/** Accepts "89", "89.5" or "89,50". Returns null for an empty string. */
export function parsePrice(value: string): number | null {
  const trimmed = value.trim();
  return trimmed === '' ? null : Number(trimmed.replace(',', '.'));
}

export function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}
