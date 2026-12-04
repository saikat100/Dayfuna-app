import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { RangeCalendar } from '../../calendar/RangeCalendar';
import { GuestStepper } from '../../booking/GuestStepper';
import { PriceBreakdown, priceRows } from '../../booking/PriceBreakdown';
import { addDays, todayISO } from '../../../lib/dates';
import type { Service } from '../../../types';

jest.mock('@react-navigation/native', () => ({ useNavigation: () => ({ navigate: jest.fn() }) }));

function render(el: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(el);
  });
  return r;
}

const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll(n => typeof n.type === 'string' && n.props.accessibilityLabel === label);

describe('RangeCalendar', () => {
  it('renders the month with taken nights marked and month navigation', () => {
    const today = todayISO();
    const taken = addDays(today, 4);
    const onChange = jest.fn();
    // Pick the first/second in the current month grid by spoken label prefix.
    const r = render(
      <RangeCalendar checkIn={null} checkOut={null} onChange={onChange} unavailable={[{ startDate: taken, endDate: taken, type: 'booking' }]} minNights={1} />,
    );
    const days = r.root.findAll(n => typeof n.type === 'string' && typeof n.props.accessibilityLabel === 'string' && /, (already booked|unavailable)$/.test(n.props.accessibilityLabel));
    expect(days.length).toBeGreaterThan(0);
    expect(r.root.findAll(n => n.props.accessibilityLabel === 'Previous month').length).toBeGreaterThan(0);
  });
});

describe('GuestStepper', () => {
  it('caps at the maximum and exposes a spoken value', () => {
    const onChange = jest.fn();
    const r = render(<GuestStepper value={2} max={2} onChange={onChange} />);
    const more = byLabel(r, 'One more guest')[0];
    expect(more.props.accessibilityState.disabled).toBe(true);
    const fewer = r.root.findAll(n => n.props.accessibilityLabel === 'One fewer guest' && typeof n.props.onPress === 'function')[0];
    act(() => fewer.props.onPress());
    expect(onChange).toHaveBeenCalledWith(1);
    expect(r.root.findAll(n => n.props.accessibilityLabel === 'Guests, 2 guests').length).toBeGreaterThan(0);
  });
});

describe('PriceBreakdown', () => {
  const stay = { price: '4750', cleaningFee: '500', currency: 'BDT', priceType: 'PER_NIGHT' } as unknown as Service;
  it('prices nights x rate plus cleaning', () => {
    const rows = priceRows(stay, 'stay', 2, 1)!;
    expect(rows.map(x => x.amount)).toEqual(['৳9,500', '৳500', '৳10,000']);
    expect(priceRows(stay, 'stay', 0, 1)).toBeNull();
    const r = render(<PriceBreakdown rows={rows} />);
    expect(r.toJSON()).toBeTruthy();
  });
  it('prices per-person packages and skips fixed ones', () => {
    const pkg = { price: '10400', currency: 'BDT', priceType: 'PER_PERSON' } as unknown as Service;
    expect(priceRows(pkg, 'package', 0, 3)!.at(-1)!.amount).toBe('৳31,200');
    expect(priceRows({ ...pkg, priceType: 'FIXED' } as Service, 'package', 0, 3)).toBeNull();
  });
});
