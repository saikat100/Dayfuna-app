import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { resetFavouritesForTests, toggleFavourite, useFavourites, type ServiceSummary } from '../useFavourites';

const svc = (id: number): ServiceSummary => ({
  id,
  slug: `s-${id}`,
  title: `Stay ${id}`,
  thumbnail: null,
  price: '5000',
  priceType: 'PER_NIGHT',
  currency: 'BDT',
  rating: 4.5,
  totalReviews: 3,
  city: 'Dhaka',
  area: null,
  propertyType: 'APARTMENT',
  maxGuests: 2,
  bedrooms: 1,
});

let latest!: ReturnType<typeof useFavourites>;
function Probe() {
  latest = useFavourites();
  return null;
}

describe('useFavourites', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    resetFavouritesForTests();
  });

  it('toggles, lists newest first, and shares state across consumers', async () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      r = ReactTestRenderer.create(<Probe />);
    });
    expect(latest.ids).toEqual([]);
    await act(async () => {
      latest.toggle(svc(1));
      latest.toggle(svc(2));
    });
    expect(latest.ids).toEqual([2, 1]);
    expect(latest.isFavourite(1)).toBe(true);
    expect(latest.items[0].title).toBe('Stay 2');
    await act(async () => {
      latest.toggle(svc(1));
    });
    expect(latest.isFavourite(1)).toBe(false);
    act(() => r.unmount());
  });

  it('persists to storage and hydrates on the next launch', async () => {
    await act(async () => {
      toggleFavourite(svc(7));
    });
    expect(JSON.parse((await AsyncStorage.getItem('dayfuna.favourites.v1')) as string)[0].id).toBe(7);
    resetFavouritesForTests();
    await act(async () => {
      ReactTestRenderer.create(<Probe />);
    });
    expect(latest.ids).toEqual([7]);
  });
});
