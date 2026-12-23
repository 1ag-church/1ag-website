// Ad conversion tracking for 1ag.tv.
// Only real clicks on specific buttons count as conversions (directions, Watch
// Live, Lead Well registration, the plan-a-visit and serve sign-up forms, and
// tapping to call). Nothing is sent on a page load, and no remarketing
// audience is built.
const GOOGLE_TAG_ID = 'AW-10877264762';
// The church's separate paid Google Ads account (844-075-4697), used for the
// Christmas display banners. It gets the same base tag settings and no
// conversions of its own.
const PAID_ADS_TAG_ID = 'AW-18637402709';
const PUBLIC_HOSTS = ['1ag.tv', 'www.1ag.tv'];

// Pages where the tag may load (the public pages that ads link to).
// Hash routes: '' and '#home' are the home page. Staff pages and sermons are left out.
const MEASURED_PAGES = {
  '': '', '#home': '', '#visit': '#visit', '#leadwell': '#leadwell',
  '#christmas-eve': '#christmas-eve', '#watch': '#watch', '#calendar': '#calendar',
  '#events': '#calendar', '#kids': '#kids', '#youth': '#youth',
  '#outreach': '#outreach', '#serve': '#serve',
  '/prayer': 'prayer/',
};

// Each conversion action, and the pages its button lives on (null = any measured page).
const CONVERSIONS = {
  directions: {
    sendTo: `${GOOGLE_TAG_ID}/2_IeCLi-1rADEPrG18Io`,
    pages: ['#visit', '#christmas-eve', '#leadwell', '#kids', '#youth'],
  },
  watchLive: { sendTo: `${GOOGLE_TAG_ID}/l5lLCKm_9sgdEPrG18Io`, pages: null },
  leadWellRegister: {
    sendTo: `${GOOGLE_TAG_ID}/ZA_YCNS_ss8dEPrG18Io`,
    pages: ['#leadwell', '#calendar', '#events'],
  },
  visitForm: { sendTo: `${GOOGLE_TAG_ID}/TkbTCIH8vM8dEPrG18Io`, pages: ['#visit', '#kids'] },
  volunteer: { sendTo: `${GOOGLE_TAG_ID}/xRG-CICotc8dEPrG18Io`, pages: ['#serve', '#outreach', '#kids'] },
  call: { sendTo: `${GOOGLE_TAG_ID}/112ACJmptc8dEPrG18Io`, pages: null },
};

export function createDirectionsTracker(win, doc) {
  let initialized = false;
  const reported = new Set();

  const onPublicHost = () => PUBLIC_HOSTS.includes(win.location.hostname);
  // The prayer page has its own address; its #topic links are not hash routes.
  const currentPage = () =>
    /^\/prayer(\/(index\.html)?)?$/.test(win.location.pathname || '') ? '/prayer' : win.location.hash || '';
  const canMeasure = () =>
    onPublicHost() && Object.prototype.hasOwnProperty.call(MEASURED_PAGES, currentPage());

  function initialize() {
    if (!canMeasure()) return false;
    if (initialized) return true;
    try {
      win.dataLayer = win.dataLayer || [];
      win.gtag = win.gtag || function () { win.dataLayer.push(arguments); };
      win.gtag('set', 'allow_ad_personalization_signals', false);
      win.gtag('set', 'restricted_data_processing', true);
      win.gtag('js', new Date());
      // Do not send page URLs containing arbitrary queries or staff routes.
      const measuredUrl = new URL(`https://1ag.tv/${MEASURED_PAGES[currentPage()]}`);
      const incoming = new URLSearchParams(win.location.search || '');
      for (const key of ['gclid', 'gbraid', 'wbraid']) {
        const value = incoming.get(key);
        if (value) measuredUrl.searchParams.set(key, value);
      }
      const tagSettings = {
        allow_ad_personalization_signals: false,
        restricted_data_processing: true,
        send_page_view: false,
        page_location: measuredUrl.href,
        page_referrer: '',
      };
      win.gtag('config', GOOGLE_TAG_ID, { ...tagSettings });
      win.gtag('config', PAID_ADS_TAG_ID, { ...tagSettings });
      const script = doc.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_TAG_ID}`;
      doc.head.appendChild(script);
      initialized = true;
      return true;
    } catch {
      // Measurement must never get in the way of the button the visitor clicked.
      return false;
    }
  }

  // Links open normally (often in a new tab); the click is never delayed or
  // intercepted, and each conversion counts at most once per page lifetime.
  function fire(key, event) {
    const conversion = CONVERSIONS[key];
    if (!event?.isTrusted || event.defaultPrevented || reported.has(key)) return false;
    if (conversion.pages && !(onPublicHost() && conversion.pages.includes(currentPage()))) return false;
    if (!initialize()) return false;
    try {
      win.gtag('event', 'conversion', {
        send_to: conversion.sendTo,
        allow_ad_personalization_signals: false,
        restricted_data_processing: true,
      });
      reported.add(key);
      return true;
    } catch {
      return false;
    }
  }

  return {
    initialize,
    track: (event) => fire('directions', event),
    trackWatchLive: (event) => fire('watchLive', event),
    trackLeadWellRegister: (event) => fire('leadWellRegister', event),
    trackVisitForm: (event) => fire('visitForm', event),
    trackVolunteer: (event) => fire('volunteer', event),
    trackCall: (event) => fire('call', event),
  };
}

const tracker = typeof window === 'undefined' ? null : createDirectionsTracker(window, document);
export const initializeDirectionsTracking = () => tracker?.initialize();
export const trackVisitDirections = (event) => tracker?.track(event);
export const trackWatchLive = (event) => tracker?.trackWatchLive(event);
export const trackLeadWellRegister = (event) => tracker?.trackLeadWellRegister(event);
export const trackVisitForm = (event) => tracker?.trackVisitForm(event);
export const trackVolunteer = (event) => tracker?.trackVolunteer(event);
export const trackCall = (event) => tracker?.trackCall(event);
