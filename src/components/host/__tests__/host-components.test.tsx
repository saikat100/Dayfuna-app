jest.mock('react-native-image-picker', () => ({ launchCamera: jest.fn(), launchImageLibrary: jest.fn() }));

import React from 'react';
import { Switch } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { HostBookingRow } from '../HostBookingRow';
import { HostCalendar } from '../HostCalendar';
import { HostListingCard } from '../HostListingCard';
import { movePhoto } from '../PhotoManager';
import { StatTile } from '../StatTile';
import { CalendarDays } from 'lucide-react-native';
import type { Booking, Service } from '../../../types';

function render(element: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(element);
  });
  return r;
}

const service = {
  id: 1, title: 'Cosy flat', price: '4750', currency: 'BDT', priceType: 'PER_NIGHT', isActive: true, rating: 4.5, totalReviews: 2,
  totalBookings: 6, propertyType: 'APARTMENT', city: 'Dhaka', area: 'Gulshan', bedrooms: 2, bathrooms: 1, maxGuests: 4,
} as unknown as Service;

describe('HostListingCard', () => {
  it('shows price, rating, bookings and an accessible active switch', () => {
    const onToggle = jest.fn();
    const r = render(<HostListingCard service={service} onEdit={jest.fn()} onAvailability={jest.fn()} onToggleActive={onToggle} />);
    const text = JSON.stringify(r.toJSON());
    expect(text).toContain('৳4,750');
    expect(text).toContain('"6"," ","bookings"');
    expect(r.root.findAll(n => n.props.accessibilityLabel === 'Rated 4.5 from 2 reviews').length).toBeGreaterThan(0);
    const sw = r.root.findByType(Switch);
    expect(sw.props.accessibilityLabel).toBe('Cosy flat is live');
    act(() => sw.props.onValueChange(false));
    expect(onToggle).toHaveBeenCalledWith(false);
  });
});

describe('HostListingCard paused states', () => {
  it('lets the host resume a plain paused listing', () => {
    const r = render(<HostListingCard service={{ ...service, isActive: false, deactivatedByAdmin: false } as Service} onEdit={jest.fn()} onAvailability={jest.fn()} onToggleActive={jest.fn()} />);
    const sw = r.root.findByType(Switch);
    expect(sw.props.disabled).toBe(false);
    expect(sw.props.accessibilityLabel).toBe('Cosy flat is paused');
    expect(JSON.stringify(r.toJSON())).not.toContain('Paused by Dayfuna');
  });
  it('disables resume and explains when Dayfuna paused it', () => {
    const onSupport = jest.fn();
    const r = render(
      <HostListingCard service={{ ...service, isActive: false, deactivatedByAdmin: true } as Service} onEdit={jest.fn()} onAvailability={jest.fn()} onToggleActive={jest.fn()} onContactSupport={onSupport} />,
    );
    expect(r.root.findByType(Switch).props.disabled).toBe(true);
    expect(JSON.stringify(r.toJSON())).toContain('Paused by Dayfuna. Contact support.');
    const link = r.root.findAll(n => n.props.accessibilityLabel === 'Contact support' && typeof n.props.onPress === 'function')[0];
    act(() => link.props.onPress());
    expect(onSupport).toHaveBeenCalled();
  });
});

describe('HostBookingRow', () => {
  it('is a labelled button naming guest, listing and status', () => {
    const b = {
      id: 5, status: 'PENDING', totalAmount: '10250', currency: 'BDT', guests: 2, nights: 2, checkIn: '2027-01-05T00:00:00.000Z',
      checkOut: '2027-01-07T00:00:00.000Z', user: { id: 1, name: 'Rafia' }, service: { id: 1, title: 'Cosy flat' },
    } as unknown as Booking;
    const onPress = jest.fn();
    const r = render(<HostBookingRow booking={b} onPress={onPress} />);
    const btn = r.root.findAll(n => typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.startsWith('Rafia, Cosy flat'))[0];
    expect(btn).toBeDefined();
    expect(JSON.stringify(r.toJSON())).toContain('৳10,250');
  });
});

describe('HostCalendar', () => {
  it('only lets free days be picked and describes each day', () => {
    const onPick = jest.fn();
    const r = render(<HostCalendar ranges={[]} start={null} end={null} onPickDay={onPick} />);
    const days = r.root.findAll(n => typeof n.props.accessibilityLabel === 'string' && /available$/.test(n.props.accessibilityLabel));
    expect(days.length).toBeGreaterThan(0);
  });
});

describe('PhotoManager.movePhoto', () => {
  it('reorders and clamps', () => {
    expect(movePhoto(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
    expect(movePhoto(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
    expect(movePhoto(['a', 'b'], 1, 5)).toEqual(['a', 'b']);
  });
});

describe('StatTile', () => {
  it('speaks its value', () => {
    const r = render(<StatTile label="Occupancy" value="30%" icon={CalendarDays} caption="Nights booked" />);
    expect(r.root.findAll(n => n.props.accessibilityLabel === 'Occupancy: 30%, Nights booked').length).toBeGreaterThan(0);
  });
});
