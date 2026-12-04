import React from 'react';
import { Text as RNText } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Badge, Button, Chip, CountBadge, IconButton, Input, PriceText, StatusPill, Text } from '..';
import { Check } from 'lucide-react-native';

function render(element: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(element);
  });
  return r;
}

const flat = (style: unknown): Record<string, unknown> => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));

describe('Text', () => {
  it('applies the variant scale, per-weight family and a font-scaling cap', () => {
    const r = render(<Text variant="title">Hello</Text>);
    const node = r.root.findByType(RNText);
    expect(flat(node.props.style)).toMatchObject({ fontFamily: 'BricolageGrotesque-Bold', fontSize: 26 });
    expect(node.props.maxFontSizeMultiplier).toBe(1.25);
    expect(node.props.allowFontScaling).toBe(true);
  });

  it('switches font file with `weight`, not fontWeight', () => {
    const r = render(<Text weight="bold">Hi</Text>);
    expect(flat(r.root.findByType(RNText).props.style)).toMatchObject({ fontFamily: 'Figtree-Bold' });
  });

  it('uppercases overlines', () => {
    const r = render(<Text variant="overline">New</Text>);
    expect(flat(r.root.findByType(RNText).props.style)).toMatchObject({ textTransform: 'uppercase' });
  });
});

describe('Button', () => {
  it('is a labelled button that fires onPress', () => {
    const onPress = jest.fn();
    const r = render(<Button title="Request to book" onPress={onPress} />);
    const btn = r.root.findByProps({ accessibilityRole: 'button' });
    expect(btn.props.accessibilityLabel).toBe('Request to book');
    act(() => btn.props.onPress());
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not fire while loading and reports busy', () => {
    const onPress = jest.fn();
    const r = render(<Button title="Save" loading onPress={onPress} />);
    const btn = r.root.findByProps({ accessibilityRole: 'button' });
    expect(btn.props.accessibilityState).toMatchObject({ disabled: true, busy: true });
    expect(btn.props.disabled).toBe(true);
  });

  it('meets the minimum touch height', () => {
    const r = render(<Button title="Small" size="sm" />);
    const btn = r.root.findByProps({ accessibilityRole: 'button' });
    const style = typeof btn.props.style === 'function' ? btn.props.style({ pressed: false }) : btn.props.style;
    expect(flat(style).minHeight as number).toBeGreaterThanOrEqual(44);
  });
});

describe('IconButton / Chip', () => {
  it('IconButton exposes its label and toggle state', () => {
    const r = render(<IconButton icon={Check} accessibilityLabel="Save to favourites" selected />);
    const btn = r.root.findByProps({ accessibilityRole: 'button' });
    expect(btn.props.accessibilityLabel).toBe('Save to favourites');
    expect(btn.props.accessibilityState).toMatchObject({ selected: true });
  });
  it('Chip reports selected state', () => {
    const r = render(<Chip label="Apartment" selected />);
    expect(r.root.findByProps({ accessibilityLabel: 'Apartment' }).props.accessibilityState).toMatchObject({ selected: true });
  });
});

describe('badges and prices', () => {
  it('StatusPill shows the booking wording', () => {
    const r = render(<StatusPill status="PENDING" />);
    expect(r.root.findByProps({ accessibilityLabel: 'Awaiting host' })).toBeTruthy();
  });
  it('Badge exposes its label', () => {
    expect(render(<Badge label="Verified" tone="success" />).root.findByProps({ accessibilityLabel: 'Verified' })).toBeTruthy();
  });
  it('CountBadge hides at zero and caps at 99+', () => {
    expect(render(<CountBadge count={0} />).toJSON()).toBeNull();
    const r = render(<CountBadge count={140} />);
    expect(r.root.findAllByType(RNText)[0].props.children).toBe('99+');
  });
  it('PriceText renders taka and speaks the amount', () => {
    const r = render(<PriceText amount="4750" unit="per night" />);
    expect(r.root.findByProps({ accessibilityLabel: '4,750 Bangladeshi taka per night' })).toBeTruthy();
    const text = r.root.findAllByType(RNText).map(n => n.props.children);
    expect(text).toContain('৳4,750');
  });
});

describe('Input', () => {
  it('labels the field and shows the error message', () => {
    const r = render(<Input label="Email" error="Enter a valid email address" />);
    const field = r.root.findByProps({ accessibilityLabel: 'Email', editable: true });
    expect(field).toBeTruthy();
    const texts = r.root.findAllByType(RNText).map(n => n.props.children);
    expect(texts).toContain('Enter a valid email address');
  });
  it('password inputs hide text and offer a labelled toggle', () => {
    const r = render(<Input label="Password" password />);
    expect(r.root.findByProps({ accessibilityLabel: 'Password', secureTextEntry: true })).toBeTruthy();
    const toggle = r.root.findByProps({ accessibilityLabel: 'Show password' });
    act(() => toggle.props.onPress());
    expect(r.root.findByProps({ accessibilityLabel: 'Hide password' })).toBeTruthy();
    expect(r.root.findByProps({ accessibilityLabel: 'Password', secureTextEntry: false })).toBeTruthy();
  });
});
