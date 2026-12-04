import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { ApiError } from '../../../api/errors';
import * as reportApi from '../../../api/report.api';
import { MessageBubble } from '../../messages/MessageBubble';
import { ReviewItem } from '../../service/ReviewItem';
import { ToastProvider } from '../../ui';
import { ActionMenu } from '../ActionMenu';
import { ReportSheet } from '../ReportSheet';
import type { ChatMessage, Review } from '../../../types';

jest.mock('../../../api/report.api');
const createReport = reportApi.createReport as jest.MockedFunction<typeof reportApi.createReport>;

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
function render(element: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(<ToastProvider>{element}</ToastProvider>);
  });
  mounted.push(r);
  return r;
}

// Toasts schedule timers: keep them fake and unmount so nothing fires after teardown.
beforeAll(() => jest.useFakeTimers());
afterEach(() => {
  act(() => {
    mounted.splice(0).forEach(r => r.unmount());
    jest.clearAllTimers();
  });
});
afterAll(() => jest.useRealTimers());

const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll(n => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function');
const press = async (r: ReactTestRenderer.ReactTestRenderer, label: string) => {
  const node = byLabel(r, label)[0];
  await act(async () => {
    node.props.onPress();
  });
};

describe('ReportSheet', () => {
  beforeEach(() => createReport.mockReset());

  it('lists the five reasons as radios and keeps Send disabled until one is picked', async () => {
    const r = render(<ReportSheet target={{ type: 'REVIEW', id: 7, label: 'this review' }} onClose={jest.fn()} />);
    const labels = new Set(r.root.findAll(n => n.props.accessibilityRole === 'radio' && typeof n.props.onPress === 'function').map(n => n.props.accessibilityLabel));
    expect(labels.size).toBe(5);
    expect(byLabel(r, 'Send report')[0].props.disabled).toBe(true);
    await press(r, 'Spam. Ads, repeated or irrelevant content');
    expect(byLabel(r, 'Send report')[0].props.disabled).toBeFalsy();
  });

  it('sends the report with the target, reason and details, then closes', async () => {
    createReport.mockResolvedValue({ id: 1 });
    const onClose = jest.fn();
    const onReported = jest.fn();
    const r = render(<ReportSheet target={{ type: 'MESSAGE', id: 42 }} onClose={onClose} onReported={onReported} />);
    await press(r, 'Harassment or abuse. Threats, insults or hate');
    await press(r, 'Send report');
    expect(createReport).toHaveBeenCalledWith({ targetType: 'MESSAGE', targetId: 42, reason: 'HARASSMENT' });
    expect(onClose).toHaveBeenCalled();
    expect(onReported).toHaveBeenCalled();
  });

  it('treats 409 as already reported and closes', async () => {
    createReport.mockRejectedValue(new ApiError('dup', { status: 409 }));
    const onClose = jest.fn();
    const r = render(<ReportSheet target={{ type: 'SERVICE', id: 3 }} onClose={onClose} />);
    await press(r, 'Scam or fraud. Asking for money outside Dayfuna, fake listing');
    await press(r, 'Send report');
    expect(onClose).toHaveBeenCalled();
  });

  it('keeps the sheet open and says why on a 404', async () => {
    createReport.mockRejectedValue(new ApiError('gone', { status: 404 }));
    const onClose = jest.fn();
    const r = render(<ReportSheet target={{ type: 'SERVICE', id: 3 }} onClose={onClose} />);
    await press(r, 'Spam. Ads, repeated or irrelevant content');
    await press(r, 'Send report');
    expect(onClose).not.toHaveBeenCalled();
    expect(JSON.stringify(r.toJSON())).toContain('This listing is no longer available.');
  });

  it('renders nothing visible when there is no target', () => {
    const r = render(<ReportSheet target={null} onClose={jest.fn()} />);
    expect(r.root.findAll(n => n.props.accessibilityRole === 'radio')).toHaveLength(0);
  });
});

describe('ActionMenu', () => {
  it('lists actions as labelled rows', () => {
    const r = render(<ActionMenu visible onClose={jest.fn()} title="Options" actions={[{ key: 'a', label: 'Report this listing', icon: (() => null) as never, onPress: jest.fn() }]} />);
    expect(byLabel(r, 'Report this listing').length).toBeGreaterThan(0);
  });
});

describe('ReviewItem report button', () => {
  const review = { id: 9, rating: 4, comment: 'Nice', createdAt: '2026-12-01T00:00:00.000Z', user: { name: 'Rafia' } } as unknown as Review;
  it('shows a labelled Report button only when onReport is given', () => {
    const onReport = jest.fn();
    const withBtn = render(<ReviewItem review={review} onReport={onReport} />);
    const btn = byLabel(withBtn, 'Report review by Rafia')[0];
    act(() => btn.props.onPress());
    expect(onReport).toHaveBeenCalled();
    const without = render(<ReviewItem review={review} />);
    expect(byLabel(without, 'Report review by Rafia')).toHaveLength(0);
  });
});

describe('MessageBubble report action', () => {
  const m = { id: 5, senderType: 'AGENCY', content: 'Hello', isRead: false, createdAt: '2026-12-01T10:00:00.000Z' } as ChatMessage;
  const props = { message: m, startsGroup: true, endsGroup: true };
  it('exposes Report message to long-press and screen readers for the other side only', () => {
    const onReport = jest.fn();
    const theirs = render(<MessageBubble {...props} mine={false} onReport={onReport} />);
    const node = theirs.root.findAll(n => n.props.accessibilityActions?.length)[0];
    expect(node.props.accessibilityActions).toEqual([{ name: 'report', label: 'Report message' }]);
    act(() => node.props.onAccessibilityAction({ nativeEvent: { actionName: 'report' } }));
    expect(onReport).toHaveBeenCalledTimes(1);
    const lp = theirs.root.findAll(n => typeof n.props.onLongPress === 'function')[0];
    act(() => lp.props.onLongPress());
    expect(onReport).toHaveBeenCalledTimes(2);

    const mine = render(<MessageBubble {...props} mine onReport={onReport} />);
    expect(mine.root.findAll(n => n.props.accessibilityActions?.length)).toHaveLength(0);
  });
});
