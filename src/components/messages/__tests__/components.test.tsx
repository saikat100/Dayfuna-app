import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { PasswordChecklist } from '../../auth/PasswordChecklist';
import { RoleCards } from '../../auth/RoleCards';
import { Pressable } from '../../ui';
import { MessageBubble } from '../MessageBubble';
import type { ThreadMessage } from '../threadModel';

function render(element: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(element);
  });
  return r;
}

const m = (over: Partial<ThreadMessage> = {}): ThreadMessage => ({ id: 1, senderType: 'USER', content: 'Hello there', isRead: false, createdAt: new Date(2026, 11, 5, 18, 52).toISOString(), ...over });

describe('RoleCards', () => {
  it('is a radio group; choosing host reports AGENCY', () => {
    const onChange = jest.fn();
    const r = render(<RoleCards value="USER" onChange={onChange} />);
    const radios = r.root.findAll(n => n.type === Pressable && n.props.accessibilityRole === 'radio');
    expect(radios).toHaveLength(2);
    expect(radios[0].props.accessibilityState).toMatchObject({ checked: true });
    expect(radios[1].props.accessibilityState).toMatchObject({ checked: false });
    act(() => radios[1].props.onPress());
    expect(onChange).toHaveBeenCalledWith('AGENCY');
  });
});

describe('PasswordChecklist', () => {
  it('speaks which rules are met', () => {
    const r = render(<PasswordChecklist value="Abcdefg1" />);
    const label = r.root.findAll(n => typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.startsWith('Password rules'))[0].props.accessibilityLabel;
    expect(label).toContain('At least 8 characters: met');
    const weak = render(<PasswordChecklist value="a" />);
    expect(weak.root.findAll(n => typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.includes('not met')).length).toBeGreaterThan(0);
  });
});

describe('MessageBubble', () => {
  it('labels the message with who, when and the text', () => {
    const r = render(<MessageBubble message={m()} mine startsGroup endsGroup />);
    const labelled = r.root.findAll(n => typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.includes('Hello there'));
    expect(labelled[0].props.accessibilityLabel).toBe('You, 6:52 PM: Hello there');
  });

  it('a failed message is tappable to retry', () => {
    const onRetry = jest.fn();
    const r = render(<MessageBubble message={m({ localState: 'failed' })} mine startsGroup endsGroup onRetry={onRetry} />);
    const retry = r.root.findAll(n => n.props.accessibilityLabel === 'Message not sent. Tap to retry' && typeof n.props.onPress === 'function')[0];
    act(() => retry.props.onPress());
    expect(onRetry).toHaveBeenCalled();
  });
});
