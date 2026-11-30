import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const currencyPrefix: Record<string, string> = { BDT: 'BDT', USD: '$', EUR: '€', GBP: '£', INR: '₹' };

// Backend Decimal fields arrive as strings, so coerce defensively.
// Matches the web app: BDT reads "BDT 12,500", USD "$1,250".
export function formatCurrency(amount: number | string, currency = 'BDT'): string {
  const code = (currency || 'BDT').toUpperCase();
  const parsed = typeof amount === 'string' ? parseFloat(amount) : amount;
  const value = Number.isFinite(parsed) ? parsed : 0;
  const hasFraction = Math.abs(value % 1) > 0.004;
  const num = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value);
  const prefix = currencyPrefix[code] ?? code;
  return prefix.length === 1 ? `${prefix}${num}` : `${prefix} ${num}`;
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(
    new Date(date),
  );
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('');
}
