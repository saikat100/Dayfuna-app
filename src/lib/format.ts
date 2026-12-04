// Pure formatters. No Intl: output is identical on every device and JS engine.

const CURRENCY_SYMBOL: Record<string, string> = { BDT: '৳', USD: '$', EUR: '€', GBP: '£', INR: '₹' };

/** Coerces backend Decimal strings and junk input to a finite number. */
export function num(v: unknown): number {
  const n = typeof v === 'string' ? parseFloat(v) : Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** `12500` becomes `12,500`; `1234.5` becomes `1,234.50`. */
export function groupDigits(value: number): string {
  const hasFraction = Math.abs(value % 1) > 0.004;
  const fixed = Math.abs(value).toFixed(hasFraction ? 2 : 0);
  const [int, frac] = fixed.split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const sign = value < 0 ? '-' : '';
  return frac ? `${sign}${grouped}.${frac}` : `${sign}${grouped}`;
}

/** BDT reads `৳12,500`, USD `$1,250`, unknown codes `CHF 90`. */
export function formatCurrency(amount: number | string | null | undefined, currency = 'BDT'): string {
  const code = (currency || 'BDT').toUpperCase();
  const text = groupDigits(num(amount));
  const symbol = CURRENCY_SYMBOL[code];
  return symbol ? `${symbol}${text}` : `${code} ${text}`;
}

/** Screen-reader friendly: `12,500 Bangladeshi taka`. */
export function spokenCurrency(amount: number | string | null | undefined, currency = 'BDT'): string {
  const code = (currency || 'BDT').toUpperCase();
  const names: Record<string, string> = {
    BDT: 'Bangladeshi taka',
    USD: 'US dollars',
    EUR: 'euros',
    GBP: 'pounds',
    INR: 'Indian rupees',
  };
  return `${groupDigits(num(amount))} ${names[code] ?? code}`;
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** `"Tariq Biswas"` -> `"Tariq"`. */
export function firstName(name?: string | null): string {
  return (name ?? '').trim().split(/\s+/)[0] ?? '';
}

/** Compact count for badges: 0 -> '', 7 -> '7', 120 -> '99+'. */
export function badgeCount(n: number | undefined | null): string {
  const v = Math.max(0, Math.floor(num(n)));
  if (v === 0) return '';
  return v > 99 ? '99+' : String(v);
}
