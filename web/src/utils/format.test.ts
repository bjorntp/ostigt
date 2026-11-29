import { emptyToNull, formatRating, parseLocalDate, parsePrice, toIsoDate } from './format';

describe('format', () => {
  it('parses ISO dates as local dates', () => {
    const date = parseLocalDate('2026-11-29');
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 10, 29]);
  });

  it('formats dates as YYYY-MM-DD in local time', () => {
    expect(toIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('formats ratings with one decimal', () => {
    expect(formatRating(4.5)).toBe('4.5');
    expect(formatRating(5)).toBe('5.0');
    expect(formatRating(null)).toBe('–');
  });

  it('parses prices with comma or dot', () => {
    expect(parsePrice('89,50')).toBe(89.5);
    expect(parsePrice(' 12 ')).toBe(12);
    expect(parsePrice('')).toBeNull();
  });

  it('turns blank strings into null', () => {
    expect(emptyToNull('  ')).toBeNull();
    expect(emptyToNull(' Comté ')).toBe('Comté');
  });
});
