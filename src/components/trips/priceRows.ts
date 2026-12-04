import { formatCurrency, num, plural, spokenCurrency } from '../../lib/format';
import type { Booking } from '../../types';

export interface BookingPriceRow {
  key: string;
  label: string;
  amount: string;
  spoken: string;
  strong?: boolean;
}

/** Price breakdown from what the booking stored (nightly rate x nights + cleaning = total). */
export function bookingPriceRows(b: Pick<Booking, 'nights' | 'nightlyRate' | 'cleaningFee' | 'totalAmount' | 'currency' | 'guests'>): BookingPriceRow[] {
  const cur = b.currency || 'BDT';
  const rows: BookingPriceRow[] = [];
  const nights = b.nights ?? 0;
  const rate = num(b.nightlyRate);
  if (nights > 0 && rate > 0) {
    const sub = nights * rate;
    rows.push({
      key: 'nights',
      label: `${formatCurrency(rate, cur)} x ${plural(nights, 'night')}`,
      amount: formatCurrency(sub, cur),
      spoken: `${plural(nights, 'night')} at ${spokenCurrency(rate, cur)}, ${spokenCurrency(sub, cur)}`,
    });
  }
  const cleaning = num(b.cleaningFee);
  if (cleaning > 0) {
    rows.push({ key: 'cleaning', label: 'Cleaning fee', amount: formatCurrency(cleaning, cur), spoken: `Cleaning fee, ${spokenCurrency(cleaning, cur)}` });
  }
  const total = num(b.totalAmount);
  rows.push({ key: 'total', label: 'Total', amount: formatCurrency(total, cur), spoken: `Total, ${spokenCurrency(total, cur)}`, strong: true });
  return rows;
}
