const measurementId = 'G-CKSFE2JLBJ';
const storageKey = 'prorenoneuf-analytics-consent';
const lifetime = 180 * 24 * 60 * 60 * 1000;
export type Consent = 'granted' | 'denied';
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; 'ga-disable-G-CKSFE2JLBJ'?: boolean };
let loaded = false;

export function readConsent(): Consent | null {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    return value && Date.now() - value.time < lifetime && ['granted', 'denied'].includes(value.choice) ? value.choice : null;
  } catch { return null; }
}

export function applyConsent(choice: Consent) {
  // No Google script or analytics calls on the administration route.
  if (/^\/admin(?:\/|$)/.test(window.location.pathname)) return;
  const target = window as AnalyticsWindow;
  target['ga-disable-G-CKSFE2JLBJ'] = choice !== 'granted';
  if (choice !== 'granted') {
    target.gtag?.('consent', 'update', { analytics_storage: 'denied' });
    // Remove the first-party GA cookies for the host and its parent domain.
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0];
      if (name !== '_ga' && !name.startsWith('_ga_')) continue;
      document.cookie = `${name}=; Max-Age=0; path=/`;
      const parts = window.location.hostname.split('.');
      for (let i = 0; i < parts.length - 1; i++) document.cookie = `${name}=; Max-Age=0; path=/; domain=${parts.slice(i).join('.')}`;
    }
    return;
  }
  target.dataLayer ??= [];
  target.gtag ??= function () { target.dataLayer!.push(arguments); };
  target.gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  if (loaded) return;
  loaded = true;
  target.gtag('js', new Date());
  target.gtag('config', measurementId, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: window.location.origin + window.location.pathname,
    page_referrer: cleanUrl(document.referrer),
  });
  target.gtag('event', 'page_view');
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(script);
}

function cleanUrl(value: string) {
  try { const url = new URL(value); return url.origin + url.pathname; } catch { return ''; }
}

export function saveConsent(choice: Consent) {
  try { localStorage.setItem(storageKey, JSON.stringify({ choice, time: Date.now() })); } catch { /* Consent still applies for this page. */ }
  applyConsent(choice);
}
