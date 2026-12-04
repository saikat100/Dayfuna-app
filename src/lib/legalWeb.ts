// Hides the dayfuna.com site chrome (navbar, page band, footer and the web "Draft"
// notice) when a legal page is shown inside the app, so only the document remains.
// Pure string builders so the contract is unit tested; the web markup comes from
// DayfunaFrontend (`PublicLayout`: <header> navbar, <main>, <footer>; `InfoPage`: <header>
// page band and `<p role="note">` notice). Everything fails soft: if a selector no
// longer matches, the full page simply shows.

export const LEGAL_HIDE_SELECTORS = ['#root header', '#root footer', '#root [role="note"]'] as const;

export const LEGAL_CSS = `${LEGAL_HIDE_SELECTORS.join(',')}{display:none!important}#root main{padding-top:8px!important}html,body{background:transparent!important;-webkit-text-size-adjust:100%}`;

/** Message the injected script posts once the page body has rendered. */
export const LEGAL_READY = 'dayfuna-legal-ready';

/**
 * Runs before the page loads: adds the stylesheet immediately (so there is no flash
 * of the site header) and tells the app when `<main>` has content.
 */
export const LEGAL_INJECTED_JS = `
(function () {
  try {
    var style = document.createElement('style');
    style.setAttribute('data-dayfuna-app', '1');
    style.textContent = ${JSON.stringify(LEGAL_CSS)};
    (document.head || document.documentElement).appendChild(style);
    var done = false;
    function ready() {
      if (done) return;
      var main = document.querySelector('#root main');
      if (main && main.textContent && main.textContent.trim().length > 40) {
        done = true;
        window.ReactNativeWebView.postMessage(${JSON.stringify(LEGAL_READY)});
      }
    }
    new MutationObserver(ready).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', ready);
    window.addEventListener('load', ready);
  } catch (e) {}
})();
true;
`;

/** True for navigation that should stay inside the in-app page (same page, hash, or about:blank). */
export function isInAppLegalUrl(requested: string, pageUrl: string): boolean {
  return requested === 'about:blank' || requested.startsWith(pageUrl);
}
