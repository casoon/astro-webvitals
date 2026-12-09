// Shared by the demo pages. The component itself never stores consent — that is the job of
// the site's consent tool. The demo keeps it for the browser session so a reload or the
// sample page does not ask again.
import { setWebVitalsConsent } from '@casoon/astro-webvitals/consent';

const KEY = 'astro-webvitals-demo-consent';

export function hasDemoConsent(): boolean {
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function setDemoConsent(granted: boolean): void {
  try {
    if (granted) sessionStorage.setItem(KEY, '1');
    else sessionStorage.removeItem(KEY);
  } catch {
    // Without session storage the demo asks again after a reload.
  }
  setWebVitalsConsent(granted);
}

/** Expands the debug overlay once it has loaded, optionally on a given tab. */
export function openOverlay(tab?: string): void {
  let tries = 0;
  const timer = setInterval(() => {
    const toggle = document.querySelector<HTMLElement>(
      '#astro-webvitals-debug [data-webvitals-action="toggleWebVitalsDebug"]',
    );
    if (!toggle && ++tries < 50) return;
    clearInterval(timer);
    if (!toggle) return;
    toggle.click();
    if (tab) {
      setTimeout(() => {
        document
          .querySelector<HTMLElement>(`#astro-webvitals-debug [data-webvitals-arg="${tab}"]`)
          ?.click();
      }, 300);
    }
  }, 100);
}
