import React from 'react';
import { Text as RNText, useWindowDimensions } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { HeaderShownContext } from '@react-navigation/elements';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DatePair } from '../../booking/DatePair';
import { Screen } from '../Screen';

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: jest.fn(() => ({ width: 430, height: 932, scale: 3, fontScale: 1 })),
}));

function render(el: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(el);
  });
  return r;
}

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAllByType(RNText).map(t => [t.props.children].flat().join(''));

describe('DatePair on narrow and regular phones', () => {
  const mocked = useWindowDimensions as unknown as jest.Mock;
  afterEach(() => mocked.mockReturnValue({ width: 430, height: 932, scale: 3, fontScale: 1 }));

  it('shows the weekday on regular phones', () => {
    const r = render(<DatePair checkIn="2027-04-10" checkOut="2027-04-13" />);
    expect(texts(r)).toContain('Sat, 10 Apr 2027');
  });

  it('drops the weekday on narrow phones so dates are not cut off', () => {
    mocked.mockReturnValue({ width: 375, height: 667, scale: 2, fontScale: 1 });
    const r = render(<DatePair checkIn="2027-04-10" checkOut="2027-04-13" />);
    expect(texts(r)).toContain('10 Apr 2027');
    expect(texts(r).some(t => t.includes('Sat,'))).toBe(false);
  });
});

describe('Screen safe-area edges', () => {
  it('keeps the top edge without a navigation header', () => {
    const r = render(<Screen />);
    expect(r.root.findByType(SafeAreaView).props.edges).toEqual(['top', 'left', 'right', 'bottom']);
  });

  it('drops the top edge under a navigation header (iOS 26 reports the full inset there)', () => {
    const r = render(
      <HeaderShownContext.Provider value>
        <Screen />
      </HeaderShownContext.Provider>,
    );
    expect(r.root.findByType(SafeAreaView).props.edges).toEqual(['left', 'right', 'bottom']);
  });

  it('respects explicit edges', () => {
    const r = render(
      <HeaderShownContext.Provider value>
        <Screen edges={['top']} />
      </HeaderShownContext.Provider>,
    );
    expect(r.root.findByType(SafeAreaView).props.edges).toEqual(['top']);
  });
});
