// No @types/node: type the one vm call we need.
const vm = jest.requireActual<{ Script: new (code: string) => unknown }>('vm');

import { LEGAL_CSS, LEGAL_HIDE_SELECTORS, LEGAL_INJECTED_JS, LEGAL_READY, isInAppLegalUrl } from '../legalWeb';

describe('legal page chrome', () => {
  it('hides the site header, footer and draft notice', () => {
    expect(LEGAL_HIDE_SELECTORS).toEqual(['#root header', '#root footer', '#root [role="note"]']);
    LEGAL_HIDE_SELECTORS.forEach(sel => expect(LEGAL_CSS).toContain(sel));
    expect(LEGAL_CSS).toContain('display:none!important');
  });
  it('injects the stylesheet and reports when the body rendered', () => {
    expect(LEGAL_INJECTED_JS).toContain(JSON.stringify(LEGAL_CSS));
    expect(LEGAL_INJECTED_JS).toContain(LEGAL_READY);
    expect(LEGAL_INJECTED_JS.trim().endsWith('true;')).toBe(true);
    // Must be valid JavaScript for the WebView.
    expect(() => new vm.Script(LEGAL_INJECTED_JS)).not.toThrow();
  });
  it('keeps navigation on the page and sends everything else to the browser', () => {
    const page = 'https://dayfuna.com/terms';
    expect(isInAppLegalUrl('https://dayfuna.com/terms', page)).toBe(true);
    expect(isInAppLegalUrl('https://dayfuna.com/terms#privacy', page)).toBe(true);
    expect(isInAppLegalUrl('about:blank', page)).toBe(true);
    expect(isInAppLegalUrl('https://dayfuna.com/privacy', page)).toBe(false);
    expect(isInAppLegalUrl('mailto:support@dayfuna.com', page)).toBe(false);
  });
});
